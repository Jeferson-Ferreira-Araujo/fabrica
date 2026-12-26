#!/usr/bin/env bash
set -euo pipefail

studio_dir="$(cd "$(dirname "$0")" && pwd)"
cd "$studio_dir/../desafios"
export JAVA_HOME="${JAVA_HOME:-/tmp/papuz-jdk21}"
export PATH="$JAVA_HOME/bin:$PATH"
export ANDROID_HOME="${ANDROID_TOOLS:-/tmp/android}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export ANDROID_USER_HOME="${ANDROID_USER_HOME:-/tmp/desafios-android-home}"
export GRADLE_USER_HOME="${GRADLE_USER_HOME:-/tmp/desafios-gradle-home}"
export STUDIO_VERSION_CODE="$2" STUDIO_VERSION_NAME="$3"
export EXPO_PUBLIC_ENV=preview EXPO_NO_TELEMETRY=1
export __UNSAFE_EXPO_HOME_DIRECTORY="${__UNSAFE_EXPO_HOME_DIRECTORY:-/tmp/desafios-expo-home}"
unset STUDIO_WEB_BASE

./node_modules/.bin/expo prebuild --platform android --no-install
node "$studio_dir/../papuz-play/run-gradle.mjs" ./android/gradlew -p android --no-daemon --console=plain assembleRelease
cp android/app/build/outputs/apk/release/app-release.apk "$1/Desafios-$3.apk"
