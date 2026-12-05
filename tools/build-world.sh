#!/usr/bin/env bash
# Build Blender world kit set (distant|props|all), meshopt it, pack into src/blender-world-data.mjs
set -e; cd "$(dirname "$0")/.."
/opt/blender-5.3/blender -b -P assets/blender/scripts/build_world.py -- "${1:-all}" > /tmp/build-world.log 2>&1 || { tail -30 /tmp/build-world.log; exit 1; }
grep -q DONE /tmp/build-world.log || { tail -30 /tmp/build-world.log; exit 1; }
for f in $(ls assets/blender/export | grep "^world_"); do node tools/strip-normals.mjs assets/blender/export/$f /tmp/sn_$f && npx gltf-transform optimize /tmp/sn_$f assets/blender/glb/$f --compress meshopt --palette false --join false --flatten false --instance false --simplify false >/tmp/o.log 2>&1 || { tail -3 /tmp/o.log; exit 1; }; done
node tools/pack-blender-world.mjs
