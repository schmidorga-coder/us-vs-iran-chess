#!/usr/bin/env python3
"""Blender 5.3 RC HQ (Command Base) kit, 10.38. Own models only, metres, game axes (x right, y up, z toward camera).
Pieces are exported one GLB each (world_hq_<name>_v0.glb) and placed by the game at the station coordinates.
Usage: blender -b -P build_hq.py
"""
import bpy, os, sys, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_world import Kit, ROOT

def floor_tile():
    k = Kit()
    k.cuboid(0, -.06, 0, .98, .12, .98, 0x8f877a)
    for sx in (-1, 1):  # recessed seams + bolts give the plate a cast-concrete read
        k.cuboid(sx * .44, .002, 0, .03, .01, .86, 0x5a564e)
        for sz in (-1, 1):
            k.cuboid(sx * .4, .006, sz * .4, .05, .02, .05, 0x6a665e)
    return k.finish("hq_floor_v0", bevel=.018)

def shell():
    k = Kit(); W, D = 16, 12
    for x in range(-7, 8, 3):  # ribbed pilasters on the back wall
        k.cuboid(x, 1.5, -D / 2 + .12, .5, 3, .32, 0x2c2c28); k.cuboid(x, .12, -D / 2 + .2, .62, .24, .44, 0x24241f)
        k.cuboid(x, 2.85, -D / 2 + .2, .62, .2, .44, 0x24241f)
    for z in (-4.5, -1.5, 1.5, 4.5):  # side pilasters
        for sx in (-1, 1):
            k.cuboid(sx * (W / 2 - .12), 1.5, z, .32, 3, .5, 0x2a2a26)
    # no ceiling beams: the HQ camera looks down from above the ceiling line
    k.cuboid(0, .07, -D / 2 + .05, W, .14, .1, 0x6a5a3a)  # skirting
    for sx in (-1, 1):
        k.cuboid(sx * (W / 2 - .05), .07, 0, .1, .14, D, 0x5a4a32)
    for x in (-5.2, 5.2):  # window slit frames high on the back wall
        k.cuboid(x, 2.55, -D / 2 + .04, 1.5, .1, .08, 0x1a1a18); k.cuboid(x, 2.25, -D / 2 + .04, 1.5, .1, .08, 0x1a1a18)
        k.cuboid(x, 2.4, -D / 2 + .02, 1.4, .2, .04, 0xd8e8ff, "g")
    return k.finish("hq_shell_v0", bevel=.02)

def exit_door():
    # low blast-door threshold: the camera sits behind the exit, so nothing here rises above knee height
    k = Kit()
    k.cuboid(0, .03, 0, 2.6, .06, .5, 0x3a3020); k.cuboid(0, .065, .0, 2.2, .02, .08, 0x5ad070, "g")
    for x in (-1.25, 1.25):
        k.cuboid(x, .22, 0, .26, .44, .34, 0x3a4038); k.cuboid(x, .46, 0, .3, .05, .38, 0xc9a040); k.cuboid(x, .3, .18, .12, .06, .02, 0x5ad070, "g")
    for i in range(-4, 5):
        k.cuboid(i * .24, .065, -.2, .12, .01, .06, 0xd8b030)
    return k.finish("hq_exit_v0", bevel=.012)

def wardrobe():
    k = Kit(); w = 2.8
    k.cuboid(0, 1.1, -.62, w, 2.2, .1, 0x4a3a2a)  # back
    for x in (-w / 2, w / 2):
        k.cuboid(x, 1.1, -.35, .08, 2.2, .6, 0x3a2c1e)
    k.cuboid(0, 2.22, -.35, w + .1, .08, .64, 0x3a2c1e); k.cuboid(0, .06, -.35, w + .1, .12, .64, 0x2a2016)
    k.cuboid(0, 1.85, -.35, w - .1, .03, .03, 0xc9a040)  # hanger rail
    rnd = random.Random(4)
    for i in range(7):  # hanging uniforms
        x = -1.1 + i * .36 + (.08 if i > 3 else 0)
        if -0.9 < x < -0.1: continue
        c = rnd.choice([0x4a5a3a, 0x3a4a5a, 0x5a4a3a, 0x2a2a2a])
        k.cuboid(x, 1.82, -.35, .02, .06, .02, 0xc9a040); k.cuboid(x, 1.4, -.35, .05, .8, .42, c); k.cuboid(x, 1.72, -.35, .07, .12, .46, c)
    k.cuboid(-.5, .05, .05, .9, .1, .9, 0x2a2620); k.cuboid(-.5, .12, .05, .8, .04, .8, 0x6a5a3a)  # mannequin plinth
    k.cuboid(.6, .3, .05, .5, .6, .5, 0x2a2620); k.cuboid(.6, .61, .05, .56, .04, .56, 0xc9a040)  # sample pedestal
    k.cuboid(1.2, 1.3, -.56, .3, .5, .02, 0xd8d0b8)  # mirror frame
    k.cuboid(1.2, 1.3, -.55, .24, .44, .02, 0x9ab0c0)
    return k.finish("hq_wardrobe_v0", bevel=.012)

def radio_desk():
    k = Kit()
    k.cuboid(0, .8, 0, 1.6, .08, .7, 0x3a2e20)
    for x in (-.7, .7):
        k.cuboid(x, .4, 0, .08, .8, .6, 0x2a2016)
    k.cuboid(0, .3, -.28, 1.3, .5, .04, 0x2a2016)
    k.cuboid(0, 1.04, -.1, .7, .4, .35, 0x3a4030); k.cuboid(0, 1.04, .08, .62, .32, .02, 0x2a3024)
    for i, c in enumerate((0xff4a3a, 0x5aff7a, 0xffcf5a)):
        k.cuboid(-.2 + i * .15, 1.1, .09, .08, .08, .02, c, "g")
    for x in (-.22, .05, .22):
        k.cuboid(x, .97, .1, .06, .06, .04, 0x1a1a1a)
    k.cuboid(.3, 1.5, -.18, .02, .55, .02, 0x8a8a8a)  # antenna
    k.cuboid(-.45, .87, .15, .3, .05, .22, 0xd8c79a)  # logbook
    k.cuboid(.5, .9, .12, .16, .14, .1, 0x2a2a2a); k.cuboid(.5, .99, .12, .05, .04, .05, 0x1a1a1a)  # headset
    return k.finish("hq_radio_v0", bevel=.01)

def crate(v):
    k = Kit(); c = [0x6a5232, 0x5a6038][v]
    k.cuboid(0, .5, 0, 1, 1, 1, c)
    for a in (-1, 1):  # framing slats
        k.cuboid(a * .47, .5, .51, .08, 1, .03, 0x4a3820); k.cuboid(0, .5 + a * .45, .51, 1, .08, .03, 0x4a3820)
        k.cuboid(.51, .5, a * .47, .03, 1, .08, 0x4a3820); k.cuboid(-.51, .5, a * .47, .03, 1, .08, 0x4a3820)
        k.cuboid(a * .47, 1.01, 0, .08, .03, 1, 0x4a3820)
    k.cuboid(0, .5, .52, .9, .07, .02, 0x4a3820, rot=0)
    k.cuboid(0, .6, .53, .35, .12, .01, 0xe8e0c8)  # stencil plate
    return k.finish(f"hq_crate_v{v}", bevel=.02)

def sandbags():
    k = Kit(); rnd = random.Random(8)
    for row in range(2):
        for i in range(5 - row):
            x = -1.2 + i * .62 + row * .31
            k.cuboid(x, .14 + row * .27, 0, .58, .26, .34, rnd.choice([0x8a7a56, 0x7e7050, 0x96855e]))
            k.cuboid(x - .29, .14 + row * .27, 0, .04, .2, .28, 0x6a5e42)
    return k.finish("hq_sandbags_v0", bevel=.06)

def stanchion():
    k = Kit()
    k.prism(0, 0, 0, .05, [(math.cos(i / 12 * math.tau) * .18, math.sin(i / 12 * math.tau) * .18) for i in range(12)], 0xb08a30)
    k.prism(0, 0, .05, 1.0, [(math.cos(i / 10 * math.tau) * .035, math.sin(i / 10 * math.tau) * .035) for i in range(10)], 0xc9a040)
    k.prism(0, 0, 1.0, 1.1, [(math.cos(i / 12 * math.tau) * .07, math.sin(i / 12 * math.tau) * .07) for i in range(12)], 0xe8c060)
    return k.finish("hq_stanchion_v0", bevel=.01)

def main():
    rep = [floor_tile(), shell(), exit_door(), wardrobe(), radio_desk(), crate(0), crate(1), sandbags(), stanchion()]
    for r in rep: print("built", r)
    with open(os.path.join(ROOT, "build_report_hq.json"), "w") as f: json.dump(rep, f, indent=1)
    print("DONE", len(rep))

def fresh(fn):
    def w(*a):
        bpy.ops.wm.read_factory_settings(use_empty=True); return fn(*a)
    return w

for _n in ("floor_tile", "shell", "exit_door", "wardrobe", "radio_desk", "crate", "sandbags", "stanchion"):
    globals()[_n] = fresh(globals()[_n])
main()
