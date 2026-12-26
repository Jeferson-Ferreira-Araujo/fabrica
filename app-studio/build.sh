#!/bin/bash
set -euo pipefail

studio_dir=$(dirname "$(realpath "$0")")
project_dir="$studio_dir/../papuz-play"
sdk=${ANDROID_TOOLS:-/tmp/android}
java_home=${JAVA_HOME:-/tmp/papuz-jdk21}

cp "$1/index.html" "$project_dir/app/src/main/assets/index.html"
cp "$1/app.js" "$project_dir/app/src/main/assets/app.js"
grep -E '^EXPO_PUBLIC_SUPABASE_(URL|KEY)=' "$studio_dir/../sintonia/.env.local" > "$project_dir/app/src/main/assets/public.properties"

export JAVA_HOME="$java_home"
export PATH="$JAVA_HOME/bin:$PATH"
export ANDROID_HOME="$sdk"
export ANDROID_SDK_ROOT="$sdk"
export ANDROID_USER_HOME="${ANDROID_USER_HOME:-/tmp/papuz-android-user}"
export GRADLE_USER_HOME="${GRADLE_USER_HOME:-/tmp/papuz-gradle-home}"
export PAPUZ_VERSION_CODE="$2"
export PAPUZ_VERSION_NAME="$3"
export PAPUZ_ADMOB_TEST_MODE=true
export STUDIO_KEYS="${STUDIO_KEYS:-$studio_dir/../.studio-keys}"
unset PAPUZ_UPLOAD_STORE_PASSWORD PAPUZ_UPLOAD_KEY_PASSWORD || true

node "$project_dir/run-gradle.mjs" \
  /tmp/android/gradle-9.6.0/bin/gradle \
  --project-dir "$project_dir" --no-daemon assembleStudio

cp "$project_dir/app/build/outputs/apk/studio/app-studio.apk" "$1/Papuz-$3.apk"
