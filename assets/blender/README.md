# Blender piece assets (10.34+)

Own models only (license-safe). Built with **Blender 5.3.0 Release Candidate** (`/opt/blender-5.3/blender`).

## Layout
- `scripts/build_pieces.py` — headless generator (bevelled stylised voxels, AO bake, PBR)
- `source/*.blend` — per-piece Blender sources (US/IR/RU/CN × p/n/b/q/k/r)
- `export/` — raw glTF exports (gitignored; rebuildable)
- `glb/*.glb` — meshopt-compressed (shipped, embedded via `tools/pack-blender-pieces.mjs` → `src/blender-pieces-data.mjs`)

## Rebuild
```bash
/opt/blender-5.3/blender -b -P assets/blender/scripts/build_pieces.py
mkdir -p assets/blender/glb
for f in assets/blender/export/*.glb; do
  npx gltf-transform optimize "$f" "assets/blender/glb/$(basename "$f")" --compress meshopt --palette false
done
node tools/pack-blender-pieces.mjs
node build-game.mjs
```

## In-game
Settings → Graphics → Piece models: **Blender** (default) or **Classic voxel**. Embedded offline (~1.6 MB meshopt → ~2.1 MB base64 in the build).

## Next slices
Boards, war-room sets, and commander figures still use procedural voxels; replace those in later releases the same way.

## Scene kit (10.35+)
- `scripts/build_scene.py` — board tile/frame/slab/corner, 12 prop families, war-room bunker
- `glb/board_*.glb`, `glb/props_*.glb`, `glb/warroom.glb` — meshopt
- Packed by `tools/pack-blender-scene.mjs` → `src/blender-scene-data.mjs`

```bash
/opt/blender-5.3/blender -b -P assets/blender/scripts/build_scene.py
for f in board_tile board_frame board_slab board_corner warroom \
  props_desert props_arctic props_jungle props_urban props_naval \
  props_space props_lava props_night props_sakura props_cyber \
  props_classic props_snow; do
  npx gltf-transform optimize "assets/blender/export/$f.glb" "assets/blender/glb/$f.glb" --compress meshopt --palette false
done
node tools/pack-blender-scene.mjs
node build-game.mjs
```
