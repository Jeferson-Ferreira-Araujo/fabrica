package com.jadeveloper.sintonia;
import android.app.Activity;
import android.os.Bundle;
import android.net.Uri;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.Manifest;
import android.webkit.*;
import java.io.IOException;

public class MainActivity extends Activity {
    private static final String SITE = "https://appassets.androidplatform.net/";
    private WebView browser;
    private ValueCallback<Uri[]> selected;
    private PermissionRequest microphone;
    private ScreenCaptureCallback screenshotCallback;
    private void authorizeMic() {
        if (microphone == null) return;
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
            microphone.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        } else microphone.deny();
        microphone = null;
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results) {
        super.onRequestPermissionsResult(code,permissions,results);
        if (code == 23) authorizeMic();
    }
    @Override protected void onActivityResult(int code,int result,Intent data) {
        super.onActivityResult(code,result,data);
        if(code == 22 && selected != null) {
            Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
            selected.onReceiveValue(uri != null && "content".equals(uri.getScheme()) ? new Uri[]{uri} : null);
            selected = null;
        }
    }

    @Override protected void onPause() {
        if(android.os.Build.VERSION.SDK_INT>=34 && screenshotCallback!=null) {
            unregisterScreenCaptureCallback(screenshotCallback);
            screenshotCallback=null;
        }
        if (browser != null) browser.evaluateJavascript("window.dispatchEvent(new Event('sintoniaPause'))", null);
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if(android.os.Build.VERSION.SDK_INT>=34 && screenshotCallback==null) {
            screenshotCallback=new ScreenCaptureCallback() {
                @Override public void onScreenCaptured() {
                    if(browser!=null) browser.post(() -> browser.evaluateJavascript("window.dispatchEvent(new Event('papuz-screenshot'))", null));
                }
            };
            registerScreenCaptureCallback(getMainExecutor(),screenshotCallback);
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if(android.os.Build.VERSION.SDK_INT>=33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},17);
        browser = new WebView(this);
        browser.setOnLongClickListener(view -> true);
        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        browser.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !url.equals(SITE);
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, String url) {
                if (!url.startsWith(SITE)) return null;
                boolean script = url.equals(SITE + "app.js");
                try {
                    return new WebResourceResponse(script ? "application/javascript" : "text/html",
                        "UTF-8", getAssets().open(script ? "app.js" : "index.html"));
                } catch (IOException missing) {
                    return new WebResourceResponse("text/plain", "UTF-8", null);
                }
            }
        });
        browser.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (!SITE.equals(view.getUrl())) return false;
                if(selected!=null) selected.onReceiveValue(null);
                selected=callback;
                Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"image/*","video/mp4","audio/*"});
                try { startActivityForResult(intent,22); }
                catch(android.content.ActivityNotFoundException e){selected=null;callback.onReceiveValue(null);}
                return true;
            }
            @Override public void onPermissionRequest(PermissionRequest request) {
                if(!"appassets.androidplatform.net".equals(request.getOrigin().getHost()) ||
                    !java.util.Arrays.asList(request.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)){
                    request.deny();return;
                }
                microphone=request;
                if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED) authorizeMic();
                else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},23);
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request) {
                if(microphone==request) microphone=null;
            }
        });
        setContentView(browser);
        browser.addJavascriptInterface(new Alerts.Bridge(this),"SintoniaAndroid");
        browser.loadUrl(SITE);
    }
}
