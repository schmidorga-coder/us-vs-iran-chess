# Third-party components and licences

The project's own code and assets are licensed under **GPL-3.0-or-later** (see `LICENSE`). Every component below is compatible with that choice.

## Shipped inside `game.html` / the installer

| Component | Version | Licence | Where / notes |
|---|---|---|---|
| [three.js](https://github.com/mrdoob/three.js) incl. `examples/jsm` (GLTFLoader, EffectComposer, GTAO/Bloom/Bokeh/SMAA passes, OrbitControls, `meshopt_decoder`) | r187 (`three@0.187.0`) | MIT | bundled by esbuild |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) decoder (bundled with three.js examples) | as in three r187 | MIT | decodes the compressed `.glb` models |
| [chess.js](https://github.com/jhlywa/chess.js) | 1.4.x | BSD-2-Clause | move generation and rules, bundled by esbuild; copyright (c) Jeff Hlywa |
| [Stockfish](https://github.com/official-stockfish/Stockfish) via [stockfish.js](https://github.com/nmrugg/stockfish.js) (asm.js build, `src/sf.asm.txt`) | Stockfish 10 | **GPL-3.0** | 1v1 engine, hints, analysis board, coach. See "Stockfish and the GPL" below |
| Oswald (The Oswald Project Authors) and Barlow Condensed (The Barlow Project Authors) | – | SIL Open Font License 1.1 | embedded as base64 woff2; licence texts in `assets/fonts/OFL-*.txt` |
| Commander and story voice lines | – | see "Voices" | pre-rendered offline, embedded as Opus |
| 3D models, boards, props, commanders, HQ, scenery | – | GPL-3.0-or-later (own work) | authored in Blender 5.3 from the scripts in `assets/blender/scripts/` |
| Music, sound effects, flags, emblems | – | GPL-3.0-or-later (own work) | synthesised at runtime with the Web Audio API and drawn procedurally; no audio samples or flag image files are bundled |
| [Lichess puzzle database](https://database.lichess.org/#puzzles) (274 puzzles in `src/tactics-pack.mjs`, Lichess puzzle ids kept) | – | CC0 1.0 (public domain dedication) | Tactics Pack in the Academy; no attribution required, credited anyway |

## Stockfish and the GPL
Stockfish is free software under the GNU General Public License v3. The game ships Stockfish 10 as an asm.js build of **stockfish.js** inside the same `game.html`, so the whole distributed work is released under GPL-3.0-or-later.

* Full licence text: `LICENSE` in this repository (also shipped alongside every release).
* Complete corresponding source of the game: this repository (`src/sf.asm.txt` is the engine build as imported, `src/game.js` contains the glue code).
* Upstream engine source: https://github.com/official-stockfish/Stockfish (Stockfish 10 = tag `sf_10`), authors: Tord Romstad, Marco Costalba, Joona Kiiski, Gary Linscott and the Stockfish developers. The asm.js port: https://github.com/nmrugg/stockfish.js by Nathan Rugg.
* To the best of our knowledge the engine build is used as published by stockfish.js; no engine changes were made in this repository.

## Voices
Voice lines are generated offline by the scripts in `tools/gen-*-voice.py`; only the resulting audio is embedded in the game.

| Voice source | Licence |
|---|---|
| [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) model and voices (US, China, Israel, UK, North Korea, France, Turkey, India, Saudi Arabia, Brazil commanders, narrators, news, radio, coach) | Apache-2.0 |
| [Piper voices](https://huggingface.co/rhasspy/piper-voices) `fa_IR-amir-medium` (Iran commander) and `ru_RU-denis-medium` (Russia commander) | CC0 (dataset licence from each voice's model card) |

Voices whose licences were not clearly safe (for example Piper `he_IL-saspeech`, non-commercial, and `ko_KR-kss`, CC BY-NC-SA) were checked and rejected. Generator tooling (`kokoro-onnx`, `misaki`, Piper, ffmpeg) runs offline on the developer machine and is not part of the shipped game.

## Build and development tools (not shipped)
| Tool | Licence |
|---|---|
| [esbuild](https://github.com/evanw/esbuild) | MIT |
| [Playwright](https://github.com/microsoft/playwright) (tests, screenshots) | Apache-2.0 |
| [Blender](https://www.blender.org) 5.3 (asset authoring; the models are our own work, Blender's licence does not apply to its output) | GPL-2.0-or-later |
| [mcp-for-blender / blender-mcp](https://github.com/ahujasid/blender-mcp) 2.2.7 (Blender automation add-on; not included in this repository) | MIT |
| [glTF-Transform](https://gltf-transform.dev) (meshopt compression of the `.glb` files) | MIT |
| [NSIS](https://nsis.sourceforge.io) (Windows installer) | zlib/libpng |

## Online server (`server/`)
A small Node.js relay for ranked matches. It depends only on chess.js (BSD-2-Clause) and Node's standard library.

## Fiction notice
US vs IRAN is a work of fiction. No real persons or events are depicted. All commanders, nations' stories and campaigns are invented.
