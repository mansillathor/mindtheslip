#!/bin/bash
# Draws the icons of public/ from icono.html with an invisible Chrome.
cd "$(dirname "$0")" || exit 1
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
draw() { "$CHROME" --headless=new --user-data-dir="$(mktemp -d)" --hide-scrollbars --force-device-scale-factor=1 --window-size="$2,$2" --screenshot="$PWD/../public/$1" "file://$PWD/icono.html#$3" 2>/dev/null; }
draw icon-512.png 512 78vmin
# Android cuts the edges of this one.
draw icon-maskable-512.png 512 58vmin
sips -z 192 192 ../public/icon-512.png --out ../public/icon-192.png >/dev/null
sips -z 180 180 ../public/icon-512.png --out ../public/icon-180.png >/dev/null
