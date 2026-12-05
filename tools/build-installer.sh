#!/bin/sh
# Rebuild game.html, then the Windows installer -> dist/US-Iran-Chess-Setup-<version>.exe (needs: apt install nsis)
set -e; cd "$(dirname "$0")/.."
node build-game.mjs
V=$(grep -o "v:'[0-9.]*'" src/changelog.js | head -1 | cut -d"'" -f2)
mkdir -p dist; makensis -V2 -DVERSION="$V" installer/US-Iran-Chess.nsi; ls -l dist/US-Iran-Chess-Setup-$V.exe
