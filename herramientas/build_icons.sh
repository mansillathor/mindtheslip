#!/bin/bash
# Draws the icons of the web (public/) and of the Android app from icono.html with an invisible Chrome.
cd "$(dirname "$0")" || exit 1
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
draw() { "$CHROME" --headless=new --user-data-dir="$(mktemp -d)" --hide-scrollbars --default-background-color=00000000 --force-device-scale-factor=1 --window-size="$2,$2" --screenshot="$PWD/../public/$1" "file://$PWD/icono.html#$3" 2>/dev/null; }
draw icon-512.png 512 78vmin
# Android cuts the edges of this one.
draw icon-maskable-512.png 512 58vmin
sips -z 192 192 ../public/icon-512.png --out ../public/icon-192.png >/dev/null
sips -z 180 180 ../public/icon-512.png --out ../public/icon-180.png >/dev/null

# The Android app: whole icons, and the drawing alone, which Android puts on the background colour and cuts to its shape.
RES=../android/app/src/main/res
draw icon-app.png 1024 48vmin,clear
for size in mdpi:48:108 hdpi:72:162 xhdpi:96:216 xxhdpi:144:324 xxxhdpi:192:432; do
  IFS=: read -r name whole alone <<< "$size"
  sips -z "$whole" "$whole" ../public/icon-512.png --out "$RES/mipmap-$name/ic_launcher.png" >/dev/null
  sips -z "$whole" "$whole" ../public/icon-512.png --out "$RES/mipmap-$name/ic_launcher_round.png" >/dev/null
  sips -z "$alone" "$alone" ../public/icon-app.png --out "$RES/mipmap-$name/ic_launcher_foreground.png" >/dev/null
done
rm ../public/icon-app.png
