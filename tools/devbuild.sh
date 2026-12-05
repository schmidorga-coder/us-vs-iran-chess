#!/bin/sh
# build into game-dev.html without touching the committed game.html / latest.json
cd "$(dirname "$0")/.." && OUT=game-dev.html node build-game.mjs
