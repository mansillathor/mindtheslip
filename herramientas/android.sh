#!/bin/bash
# Builds the web and puts it in the Android app. The app ends in android/app/build/outputs/apk/debug/.
cd "$(dirname "$0")/.." || exit 1
export JAVA_HOME="${JAVA_HOME:-$(/usr/libexec/java_home -v 21)}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
npm run build && npx cap sync android && cd android && ./gradlew "${1:-assembleDebug}"
