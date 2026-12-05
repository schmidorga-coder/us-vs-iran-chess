# US vs IRAN · Voxel Chess

**A cinematic 3D chess game for the browser: voxel armies of the US, Iran, Russia and China fight on 36 battlefields, shipped as a single offline HTML file.**

You play real chess against Stockfish, or as a team in a four-player match, or push a campaign across a World War globe, while voiced commanders watch the board. The models are built in Blender 5.3, the game renders with three.js r187 (WebGL), and everything, including the voices, music and Stockfish, runs offline in one file.

![Main menu](docs/screenshots/menu.jpg)

| | |
|---|---|
| ![Desert board](docs/screenshots/1v1-desert.jpg) | ![Arctic board](docs/screenshots/1v1-arctic.jpg) |
| ![Cyber board](docs/screenshots/1v1-cyber.jpg) | ![Volcano board](docs/screenshots/1v1-volcano.jpg) |

*Screenshots are real captures of the 10.40 series (software-rendered, so they look softer than on a GPU).*

## Features
- **1v1 chess against Stockfish** (Stockfish 10, asm.js, runs in a worker) with levels, hints, undo, premoves, a post-game coach review and an Analysis Board with a live evaluation bar.
- **Four Fronts (2v2 and free-for-all)** on a four-player cross board. Russia and China are played by an original four-player search engine, written for this project, with its own playing styles.
- **World War and campaign modes:** a strategy globe, campaigns and story chapters with branching endings, plus Daily Puzzle, Academy drills, Puzzle Rush, Opening Lab, Rival Gauntlet, Classic Games and Board Vision trainers.
- **Rule sets and tools:** six rule sets, a Board Editor and a mod loader (`.usirmod` files).
- **Blender 5.3 voxel assets:** 154 glTF models (pieces, boards, props, commanders, a war-room HQ and distant scenery), authored from the Python scripts in `assets/blender/scripts/`, compressed with meshopt and embedded in the build. A "Classic voxel" fallback is available in Settings → Graphics.
- **three.js r187 / WebGL:** PBR materials, post-processing, 36 themed battlefields, shared piece materials (about 260 draw calls per frame in a 1v1 match, down from about 900 in 10.39).
- **Commander voices:** pre-rendered offline lines for 12 nations, the story, radio and news. Several commanders speak their own language (Persian, Russian, Chinese); the rest speak English. See `THIRD_PARTY_LICENSES.md` for voice licences.
- **Online play:** direct peer-to-peer duels over WebRTC (copy and paste a code, no server needed), plus an optional Node.js server for ranked matches, room codes and a leaderboard in `server/`.
- **Offline single-file build:** `game.html` contains the code, models, fonts, voices and engine. No account, no network needed.
- **Windows installer:** an NSIS setup that installs `game.html` with Start menu entries and an uninstaller.
- **English and German** throughout.

## Play
- **Windows installer:** download `US-Iran-Chess-Setup-10.45.0.exe` from [Releases](../../releases). The installer is not yet code-signed, so Windows SmartScreen may warn you. Signing through [SignPath Foundation](https://signpath.org/) is being set up; see the [Code signing policy](CODE_SIGNING.md).
- **Any OS:** download `game.html` from Releases (or from this repository) and open it in a current Chrome, Edge or Firefox with WebGL enabled. Nothing is installed.

## Build from source
Requires Node.js 18 or newer.
```bash
npm ci               # three@0.187.0 (pinned), chess.js, esbuild, playwright
npm run build        # node build-game.mjs → writes game.html (and latest.json)
```
The committed `game.html` is exactly what `npm run build` produces from this tree.

Windows installer (needs [NSIS](https://nsis.sourceforge.io), `makensis` on the PATH):
```bash
sh tools/build-installer.sh      # → dist/US-Iran-Chess-Setup-<version>.exe
```

Ranked/room server (optional, see `server/README.md`):
```bash
node server/server.mjs           # listens on 127.0.0.1:8787
```

### Tests
The browser suites drive the real game with Playwright and software rendering (SwiftShader). Run them from the repository root, one at a time:
```bash
npx playwright install chromium   # once
node test-game108.mjs             # chess rule edge cases through the real game
node test-game75.mjs              # any other suite
```
There are 136 `test-*.mjs` files. Some of the older ones were written for earlier builds and may need updating.

### Rebuilding the Blender assets (optional)
See `assets/blender/README.md`. You need Blender 5.3 and `@gltf-transform/cli`; the `.blend` sources are in `assets/blender/source/`.

## Project structure
| Path | What it is |
|---|---|
| `src/` | game source: `game.js` (main), `models.js`, `four2.js` (four-player engine), `campaign.js`, `story*.mjs`, `changelog.js` (the in-game Updates screen), `i18n-de.mjs` (German), generated voice and Blender data files |
| `ui/`, `shell-game.html` | menu HTML/CSS and the page shell that `build-game.mjs` inlines into `game.html` |
| `assets/blender/` | Blender scripts, `.blend` sources and compressed `.glb` models |
| `assets/fonts/` | Oswald and Barlow Condensed (SIL OFL) |
| `tools/` | release, installer, asset packing and voice generation scripts |
| `installer/` | NSIS installer script and artwork |
| `server/` | optional ranked / room server for online play |
| `test-*.mjs` | Playwright test suites |
| `docs/screenshots/` | screenshots used in this README |
| `PRESSKIT.md`, `ROADMAP-10.md` | press kit text and the historical roadmap |

## Built with Grok
This game was designed and developed by Stefan Andres together with **Grok Bot**, an AI agent ([@grokbot-stefan](https://github.com/grokbot-stefan)). Grok Bot wrote the code, built the Blender assets and scripts, generated the voice lines and wrote the tests under the author's direction. The author decided what to build, played and reviewed the builds, and approved every release.

## Deutsch
**US vs IRAN · Voxel-Schach** ist ein 3D-Schachspiel für den Browser mit Voxel-Armeen der USA, des Iran, Russlands und Chinas. Es läuft komplett offline in einer einzigen HTML-Datei (`game.html`) und nutzt three.js r187 (WebGL), Stockfish als Gegner und in Blender 5.3 gebaute Modelle.

- **Spielen:** Unter [Releases](../../releases) den Windows-Installer `US-Iran-Chess-Setup-10.45.0.exe` herunterladen, oder `game.html` in Chrome, Edge oder Firefox öffnen. Der Installer ist noch nicht code-signiert; die [Code-Signing-Richtlinie](CODE_SIGNING.md) beschreibt die geplante Signierung durch die SignPath Foundation.
- **Modi:** 1v1 gegen Stockfish, 2v2 „Four Fronts“ mit Russland und China als KI, Weltkrieg-Kampagne, Story, Akademie, Rätsel und mehr. Online per WebRTC direkt zwischen zwei Browsern, optional mit eigenem Server.
- **Selbst bauen:** `npm ci` und danach `npm run build` erzeugt `game.html`.
- **Sprache:** Das Spiel gibt es auf Englisch und Deutsch.
- **Lizenz:** GPL-3.0 oder neuer (wegen Stockfish), siehe `LICENSE` und `THIRD_PARTY_LICENSES.md`.
- **Mit Grok gebaut:** Entwickelt von Stefan Andres zusammen mit Grok Bot, einem KI-Agenten.


## Code signing policy

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

Windows installers published so far are not yet signed. Once SignPath Foundation approves the project, only installers built by the GitHub Actions workflow in this repository will be submitted for signing, and each signing request will be approved by the maintainer. Team roles, the privacy statement and the details of what is signed are in [`CODE_SIGNING.md`](CODE_SIGNING.md).

## License
Copyright (C) 2026 Stefan Andres.

This program is free software: you can redistribute it and/or modify it under the terms of the **GNU General Public License v3.0 or (at your option) any later version**; see [`LICENSE`](LICENSE). The game bundles Stockfish (GPL-3.0), so the whole distributed work is GPL. Third-party components, voices and fonts are listed in [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md).

US vs IRAN is a work of fiction. No real persons or events are depicted.

## Credits
- Author: Stefan Andres ([@schmidorga-coder](https://github.com/schmidorga-coder))
- Co-developer: Grok Bot ([@grokbot-stefan](https://github.com/grokbot-stefan)), the AI agent that writes the code, assets and tests
- Chess engine: [Stockfish](https://stockfishchess.org) via [stockfish.js](https://github.com/nmrugg/stockfish.js)
- Rules library: [chess.js](https://github.com/jhlywa/chess.js)
- Rendering: [three.js](https://threejs.org)
- Voices: [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) and [Piper](https://github.com/rhasspy/piper-voices) CC0 voices
- Fonts: Oswald and Barlow Condensed (SIL OFL 1.1)
