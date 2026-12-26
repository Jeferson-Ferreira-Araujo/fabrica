package com.jadeveloper.sintonia;

import android.app.*;
import android.app.job.*;
import android.content.*;
import android.webkit.JavascriptInterface;
import java.net.*;
import java.io.*;
import org.json.JSONObject;

public class Alerts extends JobService {
    private static final String CHANNEL = "sintonia";
    static void notifyUser(Context context) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel(CHANNEL,"Convites e mensagens",NotificationManager.IMPORTANCE_HIGH));
        if (!manager.areNotificationsEnabled()) return;
        Intent intent = new Intent(context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        manager.notify(17,new Notification.Builder(context,CHANNEL)
            .setSmallIcon(android.R.drawable.ic_dialog_email)
            .setContentTitle("Papuz")
            .setContentText("Novo convite ou mensagem em Conversas")
            .setContentIntent(PendingIntent.getActivity(context,0,intent,PendingIntent.FLAG_IMMUTABLE))
            .setAutoCancel(true).build());
    }
    public static class Bridge {
        private final Context context;
        private final SharedPreferences prefs;
        public Bridge(Context context) {
            this.context=context.getApplicationContext();
            prefs=context.getSharedPreferences(CHANNEL,0);
        }
        @JavascriptInterface public void sync(String id,String events) {
            if(!id.matches("[0-9a-f-]{36}")) return;
            JobScheduler scheduler=context.getSystemService(JobScheduler.class);
            if(scheduler.getPendingJob(77)==null) {
                scheduler.schedule(new JobInfo.Builder(77,new ComponentName(context,Alerts.class))
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(900000L).build());
            }
            String last=prefs.getString("events","");
            if(!events.equals(last) && !events.isEmpty()) notifyUser(context);
            prefs.edit().putString("ticket",id).putString("events",events).apply();
        }
    }
    @Override public boolean onStartJob(JobParameters params) {
        new Thread(()->{
            try {
                SharedPreferences prefs=getSharedPreferences(CHANNEL,0);
                java.util.Properties config=new java.util.Properties();
                try(InputStream input=getAssets().open("public.properties")){config.load(input);}
                URL url=new URL(config.getProperty("EXPO_PUBLIC_SUPABASE_URL")+"/rest/v1/rpc/sintonia_chat");
                HttpURLConnection connection=(HttpURLConnection)url.openConnection();
                connection.setConnectTimeout(8000);
                connection.setReadTimeout(8000);
                connection.setRequestProperty("apikey",config.getProperty("EXPO_PUBLIC_SUPABASE_KEY"));
                connection.setRequestProperty("Content-Type","application/json");
                connection.setDoOutput(true);
                JSONObject request=new JSONObject().put("ticket",prefs.getString("ticket","")).put("op","alerts");
                try(OutputStream out=connection.getOutputStream()){out.write(request.toString().getBytes("UTF-8"));}
                try(BufferedReader input=new BufferedReader(new InputStreamReader(connection.getInputStream()))){
                    JSONObject response=new JSONObject(input.readLine());
                    if(!response.isNull("latest")){
                        String latest=response.getString("latest");
                        if(!latest.equals(prefs.getString("latest","")))notifyUser(this);
                        prefs.edit().putString("latest",latest).apply();
                    }
                }
            } catch(Exception ignored) {
                // Retry on the next scheduled check.
            } finally {jobFinished(params,false);}
        }).start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){return false;}
}
