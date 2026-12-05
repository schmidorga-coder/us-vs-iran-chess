#!/usr/bin/env python3
"""Blender 5.3 RC world kit: distant scenery (10.37) and per-theme world props (10.39).
Own models only. Modelled in the game's voxel units (1 = one voxel, centred on integer coords);
the game scales each model by the same `unit` its procedural voxel twin uses, so footprints match.
Material slots: 'm' (colour baked in COLOR_0 with AO), 'tint' (AO only, game multiplies by the theme colour),
'g' (emissive; game renders it with the unlit glow material).
Usage: blender -b -P build_world.py -- [set]   set = distant | props | all
"""
import bpy, bmesh, math, os, sys, json, random
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPORT = os.path.join(ROOT, "export"); SRC = os.path.join(ROOT, "source")
os.makedirs(EXPORT, exist_ok=True); os.makedirs(SRC, exist_ok=True)

def lin(h):
    def c(v):
        v /= 255.0
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (c((h >> 16) & 255), c((h >> 8) & 255), c(h & 255))

class Kit:
    """Collects bevelled cuboids/prisms in game voxel coords (x right, y up, z toward camera)."""
    def __init__(self):
        self.bm = bmesh.new(); self.cols = self.bm.loops.layers.float_color.new("Col"); self.slot = []
    def _face_cols(self, faces, col, slot):
        rgb = (1, 1, 1) if slot == "tint" else lin(col)
        for f in faces:
            f.material_index = {"m": 0, "tint": 1, "g": 2}[slot]
            for l in f.loops:
                l[self.cols] = (*rgb, 1.0)
    def box(self, x0, y0, z0, x1, y1, z1, col=0x888888, slot="m"):
        """Inclusive voxel box like Vox.box (cube spans x0-.5 .. x1+.5)."""
        ax, bx = min(x0, x1) - .5, max(x0, x1) + .5
        ay, by = min(y0, y1) - .5, max(y0, y1) + .5
        az, bz = min(z0, z1) - .5, max(z0, z1) + .5
        return self.cuboid((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, bx - ax, by - ay, bz - az, col, slot)
    def cuboid(self, cx, cy, cz, sx, sy, sz, col=0x888888, slot="m", rot=0.0):
        r = bmesh.ops.create_cube(self.bm, size=1.0)
        vs = r["verts"]
        ca, sa = math.cos(rot), math.sin(rot)
        for v in vs:
            x, y, z = v.co.x * sx, v.co.z * sy, v.co.y * sz  # local game xyz
            x, z = x * ca - z * sa, x * sa + z * ca
            v.co = Vector((cx + x, -(cz + z), cy + y))  # game -> blender
        faces = list({f for v in vs for f in v.link_faces})
        self._face_cols(faces, col, slot)
        return faces
    def prism(self, cx, cz, y0, y1, pts, col, slot="m"):
        """Extruded polygon (pts in game xz around cx,cz) from y0 to y1."""
        bot = [self.bm.verts.new(Vector((cx + px, -(cz + pz), y0))) for px, pz in pts]
        top = [self.bm.verts.new(Vector((cx + px, -(cz + pz), y1))) for px, pz in pts]
        faces = [self.bm.faces.new(list(reversed(bot))), self.bm.faces.new(top)]
        n = len(pts)
        for i in range(n):
            j = (i + 1) % n
            faces.append(self.bm.faces.new([bot[i], bot[j], top[j], top[i]]))
        self._face_cols(faces, col, slot)
        return faces
    def ring(self, cx, cz, y0, y1, r0, r1, seg, col, slot="m", jitter=None):
        """Annulus (thick ring) — used for volcano crater terraces."""
        ob, ot, ib, it = [], [], [], []
        for i in range(seg):
            a = i / seg * math.tau; k = jitter(a) if jitter else 1.0
            for lst, rr, y in ((ob, r1 * k, y0), (ot, r1 * k, y1), (ib, r0 * k, y0), (it, r0 * k, y1)):
                lst.append(self.bm.verts.new(Vector((cx + math.cos(a) * rr, -(cz + math.sin(a) * rr), y))))
        faces = []
        for i in range(seg):
            j = (i + 1) % seg
            faces += [self.bm.faces.new([ot[i], ot[j], it[j], it[i]]), self.bm.faces.new([ob[i], ob[j], ot[j], ot[i]]),
                      self.bm.faces.new([it[i], it[j], ib[j], ib[i]]), self.bm.faces.new([ib[i], ib[j], ob[j], ob[i]])]
        self._face_cols(faces, col, slot)
        return faces
    def finish(self, name, bevel=0.14, ao=True):
        bm = self.bm
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        for s in ("m", "tint", "g"):
            mat = bpy.data.materials.new(s); mat.use_nodes = True
            b = mat.node_tree.nodes.get("Principled BSDF"); b.inputs["Base Color"].default_value = (1, 1, 1, 1)
            b.inputs["Roughness"].default_value = {"m": .85, "tint": .9, "g": .5}[s]  # distinct so glTF dedup keeps slots apart
            if s == "g" and "Emission Strength" in b.inputs:
                b.inputs["Emission Color"].default_value = (1, 1, 1, 1); b.inputs["Emission Strength"].default_value = 1.0
            me.materials.append(mat)
        ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
        bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        if bevel:
            m = ob.modifiers.new("Bevel", "BEVEL"); m.width = bevel; m.segments = 2; m.limit_method = "ANGLE"; m.angle_limit = math.radians(40)
            m.harden_normals = False
            bpy.ops.object.modifier_apply(modifier="Bevel")
        me = ob.data
        if ao:
            # sky-visibility AO: up faces bright, down faces dark, low parts slightly darker, crease darkening from bevel faces
            zs = [v.co.z for v in me.vertices]; z0, z1 = min(zs), max(zs); hz = max(1e-3, z1 - z0)
            attr = me.color_attributes.get("Col")
            for p in me.polygons:
                n = p.normal
                a = 0.78 + 0.22 * max(0.0, n.z) - 0.18 * max(0.0, -n.z)
                for li in p.loop_indices:
                    vz = me.vertices[me.loops[li].vertex_index].co.z
                    k = a * (0.82 + 0.18 * min(1.0, (vz - z0) / min(hz, 6.0)))
                    c = attr.data[li].color
                    attr.data[li].color = (c[0] * k, c[1] * k, c[2] * k, 1.0)
        # drop unused material slots so the GLB only carries used primitives
        used = {p.material_index for p in me.polygons}
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SRC, f"world_{name}.blend"))
        raw = os.path.join(EXPORT, f"world_{name}.glb")
        bpy.ops.export_scene.gltf(filepath=raw, export_format="GLB", use_selection=True, export_apply=True, export_normals=True,
                                  export_texcoords=False, export_vertex_color="NAME", export_vertex_color_name="Col",
                                  export_all_vertex_colors=False, export_materials="EXPORT", export_yup=True)
        bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
        return {"name": name, "slots": sorted(used), "bytes_raw": os.path.getsize(raw)}

def noise(seed):
    rnd = random.Random(seed); ph = [rnd.random() * 6.28 for _ in range(6)]
    return lambda a: 1 + .08 * math.sin(a * 3 + ph[0]) + .06 * math.sin(a * 5 + ph[1]) + .04 * math.sin(a * 9 + ph[2])

# ---------------- distant scenery (10.37) ----------------
def mountain(v):
    k = Kit(); rnd = random.Random(11 + v); s = [20, 24, 27][v]; nz = noise(5 + v * 7)
    peak = s * 1.3; step = 1.6; y = -1.0; lvl = 0
    while y < peak:
        rr = max(1.2, (peak - y) / 1.3)
        top = y + step
        slot, col = ("tint", 0) if top < peak * .78 else ("m", 0xdde4ec if top < peak * .93 else 0xffffff)
        seg = max(8, int(rr * 1.6))
        k.prism(rnd.uniform(-.4, .4), rnd.uniform(-.4, .4), y, top, [(math.cos(i / seg * math.tau) * rr * nz(i / seg * math.tau + lvl * .3), math.sin(i / seg * math.tau) * rr * nz(i / seg * math.tau + lvl * .3)) for i in range(seg)], col, slot)
        y = top; lvl += 1
    # ridges / boulders
    for i in range(10):
        a = rnd.random() * math.tau; d = rnd.uniform(.35, .8) * s; h = (s - d) * 1.3
        k.cuboid(math.cos(a) * d, h * .5 - .5, math.sin(a) * d, rnd.uniform(2, 4), h * .5 + 1, rnd.uniform(2, 4), 0, "tint", rot=a)
    return k.finish(f"mountain_v{v}", bevel=.35)

def volcano(v):
    k = Kit(); s = 26; nz = noise(31); peak = (s - 4) * 1.2; y = -1.0; lvl = 0
    while y < peak:
        r1 = max(5.0, (s * 1.2 - (y + 1)) / 1.2); top = min(peak, y + 1.5)
        k.ring(0, 0, y, top, 4.2 if top > peak - 6 else 0.01, r1, max(16, int(r1 * 1.6)), 0x3a2e30 if lvl % 2 else 0x4a3a3a, jitter=lambda a, l=lvl: nz(a + l * .2))
        y = top; lvl += 1
    for i in range(5):  # lava rivers down the flanks
        a = i / 5 * math.tau + .3
        for t in range(12):
            d = 4.5 + t * 1.75; h = (s - d) * 1.2 - .6
            k.cuboid(math.cos(a) * d, h, math.sin(a) * d, 1.1, .5, 1.9, 0xff5a10, "g", rot=a)
    k.prism(0, 0, peak - 1.6, peak - .9, [(math.cos(i / 16 * math.tau) * 4.1, math.sin(i / 16 * math.tau) * 4.1) for i in range(16)], 0xffa020, "g")
    return k.finish("volcano_v0", bevel=.3)

def pyramid(v):
    k = Kit(); rnd = random.Random(3)
    for y in range(12):
        w = 12 - y; k.box(-w, y, -w, w, y, w, 0x8a8a6a if y % 2 else 0x7a7a5a)
    for y in range(0, 11, 2):  # stair cut on the camera face
        k.box(-1, y, 12 - y, 1, y, 12 - y + .2, 0x9a9474)
    for i in range(40):
        y = rnd.randint(0, 9); k.cuboid(rnd.uniform(-12 + y, 12 - y), y + .55, 12 - y + .05, rnd.uniform(.8, 2), .25, 1, 0x3a7a2a)
    k.box(-1, 12, -1, 1, 12, 1, 0x6a6a52)
    return k.finish("pyramid_v0", bevel=.12)

def pyramidneon(v):
    k = Kit()
    for y in range(14):
        w = 14 - y; k.box(-w + .5, y, -w + .5, w - .5, y, w - .5, 0x0a0a16)
        for (x0, z0, x1, z1, c) in ((-w, -w, w, -w, 0x20f0ff), (-w, w, w, w, 0x20f0ff), (-w, -w, -w, w, 0xff2ad0), (w, -w, w, w, 0xff2ad0)):
            k.cuboid((x0 + x1) / 2, y + .35, (z0 + z1) / 2, abs(x1 - x0) + .3, .3, abs(z1 - z0) + .3, c, "g")
    return k.finish("pyramidneon_v0", bevel=.06)

def building(v):
    k = Kit(); rnd = random.Random(40 + v)
    w, d, h = [(4, 4, 18), (3, 5, 12), (5, 3, 22)][v]; c = [0x8a8076, 0x7a7470, 0x9a8a7a][v]
    k.box(-w, 0, -d, w, h - 1, d, c)
    k.box(-w + 1, h, -d + 1, w - 1, h + 2, d - 1, c)  # setback
    for y in range(2, h - 1, 4):  # window bands with frames
        k.box(-w - .15, y, -d - .15, w + .15, y + .1, d + .15, 0x4a4440)
        for x in range(-w + 1, w, 2):
            for z_face in (d + .55, -d - .55):
                g = rnd.random() < .2
                k.cuboid(x, y + 1.3, z_face, 1.1, 1.4, .2, 0xffa040 if g else 0x1a1a1e, "g" if g else "m")
        for z in range(-d + 1, d, 2):
            for x_face in (w + .55, -w - .55):
                g = rnd.random() < .2
                k.cuboid(x_face, y + 1.3, z, .2, 1.4, 1.1, 0xffa040 if g else 0x1a1a1e, "g" if g else "m")
    k.box(-1, h + 3, -1, 0, h + 3, 0, 0x5a5a5e); k.box(0, h + 3, 0, 0, h + 7, 0, 0x8a8a90)
    if v != 1:  # ruin bite out of a corner
        k.box(w - 1, h - 4, d - 1, w, h - 1, d, 0x4a4440)
    return k.finish(f"building_v{v}", bevel=.12)

def neontower(v):
    k = Kit(); w, h = [(2, 24), (3, 34), (4, 16)][v]; c = [0xff2ad0, 0x20f0ff, 0x9a4aff][v]
    k.box(-w, 0, -w, w, h, w, 0x0a0a16); k.box(-w + 1, h + 1, -w + 1, w - 1, h + 3, w - 1, 0x101020)
    for y in range(0, h + 1, 3):
        k.cuboid(0, y + .5, 0, 2 * w + 1.5, .35, 2 * w + 1.5, c, "g")
    for sx in (-1, 1):
        for sz in (-1, 1):
            k.cuboid(sx * (w + .6), h / 2, sz * (w + .6), .4, h + 1, .4, c, "g")
    k.cuboid(0, h + 6, 0, .3, 6, .3, c, "g")
    return k.finish(f"neontower_v{v}", bevel=.08)

def wheels(k, pts, r=.9, y=.4):
    for x, z in pts:
        k.cuboid(x, y, z, 1.6, 1.6, .8, 0x111111); k.cuboid(x, y, z + (.42 if z > 0 else -.42), .7, .7, .1, 0x5a5a5a)

def car(v):
    k = Kit(); burnt = v == 0; c = 0x2a2624 if burnt else [0x8a2a22, 0x2a4a7a][v - 1]
    k.box(-4, 1, -2, 4, 2, 2, c); k.box(-2, 3, -2, 2, 4, 2, c)
    k.cuboid(0, 3.9, 2.55, 3.6, 1.3, .1, 0x1a1a1e); k.cuboid(0, 3.9, -2.55, 3.6, 1.3, .1, 0x1a1a1e); k.cuboid(2.55, 3.9, 0, .1, 1.3, 3.8, 0x1a1a1e)
    k.cuboid(4.55, 1.8, 1.4, .1, .5, .7, 0xffe8a0, "m" if burnt else "g"); k.cuboid(4.55, 1.8, -1.4, .1, .5, .7, 0xffe8a0, "m" if burnt else "g")
    wheels(k, [(-3, -2.2), (3, -2.2), (-3, 2.2), (3, 2.2)])
    if burnt:
        k.cuboid(0, 4.7, 0, 1.2, .5, 1.2, 0xff6a1a, "g"); k.cuboid(-.5, 4.1, .8, .8, .3, .8, 0xffa040, "g")
    return k.finish(f"car_v{v}", bevel=.12)

def tank(v):
    k = Kit()
    k.box(-6, 1, -3, 6, 3, 3, 0x4a4a3a); k.box(-5, 4, -2, 2, 4, 2, 0x4a4a3a); k.box(-3, 5, -2, 3, 5, 2, 0x52523f)
    k.cuboid(6.5, 5.5, 0, 8, .7, .7, 0x3a3a2c); k.cuboid(10.6, 5.5, 0, .9, 1, 1, 0x2a2a20)
    for z in (-3.4, 3.4):
        k.cuboid(0, .6, z, 13.2, 1.6, 1.2, 0x222222)
        for x in range(-5, 6, 2):
            k.cuboid(x, .55, z + (.65 if z > 0 else -.65), 1.2, 1.2, .1, 0x4a4a4a)
    k.cuboid(-2, 6.2, 1, 1, .6, 1, 0x3a3a2c)
    return k.finish("tank_v0", bevel=.12)

def rover(v):
    k = Kit()
    k.box(-4, 2, -3, 4, 3, 3, 0xd8d8d0); k.box(-2, 4, -2, 1, 5, 2, 0xc0c4cc); k.box(2, 4, 0, 2, 7, 0, 0x8a8a8a)
    k.cuboid(2, 8.2, 0, 1, .8, 1, 0x40ff80, "g"); k.cuboid(-1, 6.2, 0, 5, .2, 3.2, 0x1a2a6a)
    for x, z in [(-3, -4), (0, -4), (3, -4), (-3, 4), (0, 4), (3, 4)]:
        k.cuboid(x, .9, z, 1.6, 1.8, 1, 0x333333); k.cuboid(x, 2, z * .82, .3, .3, 1.6, 0x8a8a8a)
    return k.finish("rover_v0", bevel=.1)

def jeep(v):
    k = Kit()
    k.box(-4, 1, -2, 4, 2, 2, 0x6a6a3a); k.box(-1, 3, -2, 2, 4, 2, 0x5a5a32); k.box(4, 1, -1, 5, 2, 1, 0x3a3a2a)
    k.cuboid(.5, 4, 0, 3.6, 1.6, 4.2, 0x5a5a32); k.cuboid(2.5, 3.9, 0, .1, 1.3, 3.6, 0x1a1a1e)
    k.cuboid(-4.5, 2.5, 0, .4, 1.8, 1.8, 0x3a3a2a)  # spare wheel
    wheels(k, [(-3, -2.4), (3, -2.4), (-3, 2.4), (3, 2.4)], y=.2)
    return k.finish("jeep_v0", bevel=.1)

def heli(v):
    k = Kit()
    k.box(-4, 0, -1, 3, 2, 1, 0x3a4030); k.cuboid(3.8, 1.2, 0, 1.6, 1.6, 2.2, 0x2a3a3a)
    k.cuboid(3.6, 1.6, 0, 1.2, 1.0, 2.3, 0x1a2a2a)
    k.box(4, 1, 0, 10, 1, 0, 0x3a4030); k.box(10, 1, 0, 10, 3, 0, 0x3a4030); k.cuboid(10, 3, .3, .2, 2.4, .2, 0x222222)
    k.box(-3, 3, 0, 0, 3, 0, 0x222222)
    for z in (-1.8, 1.8):
        k.cuboid(-.5, -1, z, 6, .25, .25, 0x222222); k.cuboid(-2, -.5, z, .2, 1, .2, 0x222222); k.cuboid(1, -.5, z, .2, 1, .2, 0x222222)
    k.cuboid(-1, .2, 1.6, 1.2, .6, .2, 0xff3020, "g")
    return k.finish("heli_v0", bevel=.08)

def lander(v):
    k = Kit()
    k.prism(0, 0, 1.5, 5.5, [(math.cos(i / 8 * math.tau) * 2.6, math.sin(i / 8 * math.tau) * 2.6) for i in range(8)], 0xd8d8d0)
    k.prism(0, 0, 5.5, 7.5, [(math.cos(i / 8 * math.tau) * 1.4, math.sin(i / 8 * math.tau) * 1.4) for i in range(8)], 0xc8a040)
    for x, z in [(-3, -3), (3, -3), (-3, 3), (3, 3)]:
        k.cuboid(x * .85, 1.3, z * .85, .4, 2.8, .4, 0x8a8a8a, rot=.785); k.cuboid(x, -.3, z, 1.4, .3, 1.4, 0x8a8a8a)
    k.cuboid(0, 3.5, 2.7, 1.2, 1.2, .2, 0x58d0ff, "g")
    return k.finish("lander_v0", bevel=.1)

def terrain_cell(v):
    # unit column (1 x 1 x 1, top at y=0); the game stretches it vertically so the chamfer is only on the top rim
    k = Kit(); bm = k.bm; c, ch, cv = .5, .07, .012
    pts_b = [(-c, -c), (c, -c), (c, c), (-c, c)]
    bot = [bm.verts.new(Vector((x, -z, -1))) for x, z in pts_b]
    mid = [bm.verts.new(Vector((x, -z, -cv))) for x, z in pts_b]
    top = [bm.verts.new(Vector((x * (1 - ch * 2), -z * (1 - ch * 2), 0))) for x, z in pts_b]
    fs = [bm.faces.new(list(reversed(bot))), bm.faces.new(top)]
    for i in range(4):
        j = (i + 1) % 4; fs.append(bm.faces.new([bot[i], bot[j], mid[j], mid[i]])); fs.append(bm.faces.new([mid[i], mid[j], top[j], top[i]]))
    k._face_cols(fs, 0, "tint")
    attr_k = k.cols
    for f in fs:  # rim slightly lit, sides darker: reads as bevelled voxels from the board
        nz = f.normal.z if f.normal.length else 0
    return k.finish("terrain_cell_v0", bevel=0, ao=True)

DISTANT = {"mountain": (mountain, 3), "volcano": (volcano, 1), "pyramid": (pyramid, 1), "pyramidneon": (pyramidneon, 1),
           "building": (building, 3), "neontower": (neontower, 3), "car": (car, 3), "tank": (tank, 1), "rover": (rover, 1),
           "jeep": (jeep, 1), "heli": (heli, 1), "lander": (lander, 1), "terrain_cell": (terrain_cell, 1)}

# ---------------- per-theme world props (10.39), voxel units, same footprints as themes.js P() ----------------
def _circ(r, n=12, k=1.0):
    return [(math.cos(i / n * math.tau) * r * k, math.sin(i / n * math.tau) * r * k) for i in range(n)]

def p_tent(v):
    k = Kit()
    for y in range(5):
        k.box(-5 + y, y, -4, 5 - y, y, 4, 0, "tint")
    k.box(-1, 0, 4.2, 1, 2, 4.2, 0x2a2418); k.cuboid(0, 5.2, 0, .3, 1.2, .3, 0x4a3a28)
    for z in (-4.6, 4.6):
        k.cuboid(-5.8, .2, z, .3, .4, .3, 0x5a4a32); k.cuboid(5.8, .2, z, .3, .4, .3, 0x5a4a32)
    return k.finish(f"tent_v{v}", bevel=.15)

def p_bunker(v):
    k = Kit()
    k.box(-5, 0, -4, 5, 2, 4, 0x8a8478); k.box(-6, 3, -5, 6, 3, 5, 0xa09888); k.box(-3, 1.5, 4.2, 3, 1.9, 4.2, 0x1a1a1a)
    for x in (-4, 0, 4):
        k.cuboid(x, 4.1, 0, 1.6, .4, 1.6, 0x7a7468)
    for x in range(-5, 6, 2):
        k.cuboid(x, .6, 5.2, 1.6, 1.2, .9, 0x8a7a56)
    return k.finish(f"bunker_v{v}", bevel=.18)

def p_tower(v):
    k = Kit()
    for x, z in [(-2, -2), (2, -2), (-2, 2), (2, 2)]:
        k.box(x, 0, z, x, 11, z, 0x5a4632)
    for y in (3, 7):
        k.cuboid(0, y, -2, 4.6, .3, .3, 0x4a3a28, rot=0); k.cuboid(0, y, 2, 4.6, .3, .3, 0x4a3a28)
    k.box(-3, 12, -3, 3, 12, 3, 0x6a5440); k.box(-3, 13, -3, 3, 14, -3, 0x5a4632); k.box(-3, 13, 3, 3, 14, 3, 0x5a4632)
    k.box(-3, 13, -3, -3, 14, 3, 0x5a4632); k.box(3, 13, -3, 3, 14, 3, 0x5a4632)
    k.prism(0, 0, 16.5, 18.5, [(-4, -4), (4, -4), (4, 4), (-4, 4)], 0x4a3a28)
    for x, z in [(-3, -3), (3, -3), (-3, 3), (3, 3)]:
        k.box(x, 15, z, x, 16, z, 0x5a4632)
    k.cuboid(2.5, 15.2, 2.5, .6, .6, .6, 0xffe0a0, "g")
    return k.finish(f"tower_v{v}", bevel=.12)

def _leaf_ball(k, cx, cy, cz, r, col, rnd, slot="m"):
    for i in range(7):
        a = rnd.random() * math.tau; e = rnd.uniform(-.4, .8); d = r * .55
        k.cuboid(cx + math.cos(a) * d * math.cos(e), cy + math.sin(e) * d, cz + math.sin(a) * d * math.cos(e), r * rnd.uniform(.8, 1.1), r * rnd.uniform(.6, .9), r * rnd.uniform(.8, 1.1), col, slot, rot=a)
    k.cuboid(cx, cy, cz, r * 1.2, r, r * 1.2, col, slot)

def p_palm(v):
    k = Kit(); rnd = random.Random(20 + v); h = [11, 13, 15][v]; x = 0.0
    for y in range(h):
        x += .18 * math.sin(y * .4 + v); k.cuboid(x, y + .5, 0, 1.1 - y * .02, 1.0, 1.1 - y * .02, 0x6a5232 if y % 2 else 0x7a6040)
    for i in range(7):
        a = i / 7 * math.tau + v
        for t in range(5):
            d = 1 + t * 1.1; k.cuboid(x + math.cos(a) * d, h + .6 - t * t * .14, math.sin(a) * d, 1.4, .3, .8, 0x3a7a2a if t % 2 else 0x4a8a32, rot=-a)
    k.cuboid(x, h + .2, 0, 1.2, .8, 1.2, 0x5a4020)
    return k.finish(f"palm_v{v}", bevel=.08)

def p_pine(v):
    k = Kit(); rnd = random.Random(30 + v); snow = v >= 2; h = [13, 16, 14, 17][v]
    k.box(0, 0, 0, 0, 3, 0, 0x4a3220)
    y = 3.0; lvl = 0
    while y < h:
        r = max(.6, (h - y) * .42); k.prism(0, 0, y - .5, y + 1.0, _circ(r, 8), 0x2a5a32 if lvl % 2 else 0x245028)
        if snow:
            k.prism(0, 0, y + 1.0, y + 1.25, _circ(r * .82, 8), 0xf4f8ff)
        y += 1.6; lvl += 1
    k.cuboid(0, h + .4, 0, .6, 1.2, .6, 0xf4f8ff if snow else 0x2a5a32)
    return k.finish(f"pine_v{v}", bevel=.08)

def p_jtree(v):
    k = Kit(); rnd = random.Random(40 + v); h = [14, 18, 20][v]
    k.box(0, 0, 0, 1, h, 1, 0x5a4028); k.box(-1, 0, -1, 2, 1, 2, 0x5a4028)
    for a in range(4):
        aa = a * 1.57 + .4; k.cuboid(.5 + math.cos(aa) * 1.6, .6, .5 + math.sin(aa) * 1.6, 2.4, 1.2, .5, 0x4a3420, rot=aa)
    for t in range(3):
        _leaf_ball(k, .5 + rnd.uniform(-2, 2), h - t * 2.2, .5 + rnd.uniform(-2, 2), 3.2 - t * .4, [0x2a6a2a, 0x3a7a2a, 0x22582a][t], rnd)
    for i in range(4):
        k.cuboid(.5 + rnd.uniform(-3, 3), h - 4 - rnd.random() * 3, .5 + rnd.uniform(-3, 3), .25, 3, .25, 0x3a5a22)
    return k.finish(f"jtree_v{v}", bevel=.12)

def p_sakura(v):
    k = Kit(); rnd = random.Random(50 + v); h = [8, 10][v % 2]; x = 0.0
    for y in range(h):
        if y == 4: x += 1
        k.box(x, y, 0, x, y, 0, 0x4a2a22)
    k.cuboid(x - 1.5, 4.5, 0, 2.5, .6, .6, 0x4a2a22, rot=.3)
    for i in range(3):
        _leaf_ball(k, x + rnd.uniform(-2, 2), h + rnd.uniform(-.5, 1), rnd.uniform(-1.5, 1.5), 3.8, [0xf0a0c0, 0xffb8d0, 0xe890b0][i], rnd)
    for i in range(10):
        k.cuboid(rnd.uniform(-5, 5), -.4, rnd.uniform(-5, 5), .5, .1, .5, 0xffc0d8)
    return k.finish(f"sakura_v{v}", bevel=.1)

def p_tree(v):
    k = Kit(); h = [18, 20, 16][v]
    k.box(0, 0, 0, 0, 2, 0, 0x4a3220)
    y = 2.0; lvl = 0
    while y < h:
        r = max(.5, (h - y) * .4); k.prism(0, 0, y - .5, y + .9, _circ(r, 10, 1 + .06 * math.sin(lvl)), [0x2e6a2e, 0x3a7a34, 0x285a28][lvl % 3]); y += 1.4; lvl += 1
    return k.finish(f"tree_v{v}", bevel=.1)

def p_fern(v):
    k = Kit()
    for a in range(5):
        aa = a * 1.26 + v * .4
        for t in range(4):
            d = .8 + t * .9; k.cuboid(math.cos(aa) * d, .4 + t * .5 - t * t * .12, math.sin(aa) * d, 1.2, .25, .6, 0x3a7a2a if t % 2 else 0x4a8a3a, rot=-aa)
    k.cuboid(0, .3, 0, .8, .6, .8, 0x2a5a22)
    return k.finish(f"fern_v{v}", bevel=.08)

def p_rock(v):
    k = Kit(); rnd = random.Random(60 + v); s = [2.4, 3.2, 4.0][v]
    k.prism(0, 0, -.5, s * .8, _circ(s, 7, 1), 0, "tint")
    k.prism(rnd.uniform(-.4, .4), rnd.uniform(-.4, .4), s * .8, s * 1.3, _circ(s * .62, 6), 0, "tint")
    for i in range(3):
        a = rnd.random() * math.tau; k.prism(math.cos(a) * s * 1.1, math.sin(a) * s * 1.1, -.5, s * .35, _circ(s * .35, 5), 0, "tint")
    return k.finish(f"rock_v{v}", bevel=.25)

def p_iceberg(v):
    k = Kit(); rnd = random.Random(70 + v); s = [5, 6.5, 8][v]; y = -.5; lvl = 0
    while s > 1:
        k.prism(rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), y, y + 1.6, _circ(s, 7, 1 + .1 * math.sin(lvl * 2)), 0xeaf4ff if lvl % 2 else 0xd4e8f8)
        y += 1.6; s *= .72; lvl += 1
    k.prism(0, 0, -.9, -.4, _circ([5, 6.5, 8][v] * 1.1, 9), 0x9ac8e8)
    return k.finish(f"iceberg_v{v}", bevel=.2)

def p_igloo(v):
    k = Kit()
    for y in range(5):
        r = math.sqrt(max(.1, 4.6 ** 2 - y ** 2)); k.prism(0, 0, y - .5, y + .5, _circ(r, 12), 0xf4f8ff if y % 2 else 0xe4eef8)
    k.box(-1, 0, 4, 1, 2, 6, 0xeaf2fa); k.box(0, 0, 6.2, 0, 1, 6.2, 0x2a3a4a)
    return k.finish(f"igloo_v{v}", bevel=.12)

def p_ruin(v):
    k = Kit(); rnd = random.Random(80 + v); w = [5, 6, 7][v]
    for x in range(-w, w + 1):
        h = max(0, round(4 - abs(x) * .5 + rnd.random() * 3))
        for y in range(h + 1):
            if rnd.random() > .08: k.box(x, y, 0, x, y, 0, 0, "tint")
    for i in range(5):
        k.cuboid(rnd.uniform(-w, w), 0, rnd.uniform(1.5, 3), rnd.uniform(.8, 1.4), .9, rnd.uniform(.8, 1.4), 0, "tint", rot=rnd.random())
    k.box(-w, 0, -1, w, 0, -1, 0, "tint")
    return k.finish(f"ruin_v{v}", bevel=.14)

def p_column(v):
    k = Kit(); rnd = random.Random(90 + v); h = [10, 8, 10][v]
    k.box(-1.4, 0, -1.4, 1.4, 0, 1.4, 0, "tint"); k.prism(0, 0, .5, h + .5, _circ(1.05, 12), 0, "tint")
    for i in range(12):
        a = i / 12 * math.tau; k.cuboid(math.cos(a) * 1.05, h / 2 + .5, math.sin(a) * 1.05, .2, h - .2, .2, 0, "tint", rot=-a)
    if v != 1: k.box(-1.5, h + 1, -1.5, 1.5, h + 1, 1.5, 0, "tint")
    else: k.cuboid(1.6, .3, 1, 1.8, .9, 1.8, 0, "tint", rot=.5)
    return k.finish(f"column_v{v}", bevel=.1)

def p_rubble(v):
    k = Kit(); rnd = random.Random(100 + v)
    for i in range(14):
        c = rnd.choice([0x7a7268, 0x8a8278, 0x5a544c, 0x6a5a48])
        k.cuboid(rnd.uniform(-4, 4), rnd.uniform(0, 1.2), rnd.uniform(-4, 4), rnd.uniform(.8, 2), rnd.uniform(.5, 1.4), rnd.uniform(.8, 2), c, rot=rnd.random() * 3)
    k.cuboid(1, 1.4, 0, 4, .25, .25, 0x5a3a2a, rot=.4)  # rebar
    return k.finish(f"rubble_v{v}", bevel=.12)

def p_barrier(v):
    k = Kit()
    k.prism(0, 0, -.5, .4, [(-4.6, -.9), (4.6, -.9), (4.6, .9), (-4.6, .9)], 0xb8b0a0)
    k.prism(0, 0, .4, 2.5, [(-4.6, -.4), (4.6, -.4), (4.6, .4), (-4.6, .4)], 0xd8d0c0)
    for x in (-3.4, -1.1, 1.1, 3.4):
        k.cuboid(x, 1.6, .42, 1.1, .8, .04, 0xc84028)
    return k.finish(f"barrier_v{v}", bevel=.12)

def p_lamp(v):
    k = Kit()
    k.prism(0, 0, -.5, .2, _circ(.8, 8), 0x2a2a2e); k.prism(0, 0, .2, 12, _circ(.32, 8), 0x2a2a2e)
    k.cuboid(1.1, 12.3, 0, 2.4, .35, .5, 0x2a2a2e); k.cuboid(2.1, 11.7, 0, 1, .5, .8, 0x3a3a3e)
    k.cuboid(2.1, 11.35, 0, .8, .2, .6, 0xffd890, "g")
    return k.finish(f"lamp_v{v}", bevel=.06)

def p_fence(v):
    k = Kit()
    for x in range(-6, 7, 3):
        k.box(x, 0, 0, x, 4, 0, 0x5a5a5e); k.cuboid(x, 4.8, 0, .5, .3, .5, 0x4a4a4e)
    for y in (1.5, 3, 4.3):
        k.cuboid(0, y, 0, 13, .15, .15, 0x7a7a80)
    for x in range(-6, 6):
        k.cuboid(x + .5, 2.5, 0, .08, 4, .08, 0x8a8a90, rot=0)
    return k.finish(f"fence_v{v}", bevel=.04)

def p_container(v):
    k = Kit(); c = [0x8a3a22, 0x2a5a7a, 0x6a7a3a, 0xb88a2a][v]
    k.box(-6, 0, -2, 6, 4, 2, c)
    for x in range(-6, 7):
        k.cuboid(x, 2.5, 2.55, .35, 4.6, .1, c); k.cuboid(x, 2.5, -2.55, .35, 4.6, .1, c)
    for x in (-6.5, 6.5):
        for y in (-.2, 5.2):
            for z in (-2.3, 2.3):
                k.cuboid(x, y, z, .6, .6, .6, 0x3a3a3a)
    k.cuboid(6.55, 2.5, 0, .1, 4.2, 4, 0x2a2a2a); k.cuboid(6.62, 2.5, -.8, .08, 3.8, .12, 0x9a9a9a); k.cuboid(6.62, 2.5, .8, .08, 3.8, .12, 0x9a9a9a)
    return k.finish(f"container_v{v}", bevel=.08)

def p_dome(v):
    k = Kit(); s = [5.5, 7, 6][v]
    for y in range(int(s) + 1):
        r = math.sqrt(max(.2, s * s - y * y)); k.prism(0, 0, y - .5, y + .5, _circ(r, 16), 0xc8ccd4 if y % 2 else 0xd8dce4)
    k.box(-1, 0, round(s), 1, 2, round(s) + 1, 0xb8bcc4); k.cuboid(0, 1.5, s + 1.6, 1.2, 1.6, .1, 0x58d0ff, "g")
    k.cuboid(0, s + .8, 0, .6, .6, .6, 0xff4a3a, "g")
    return k.finish(f"dome_v{v}", bevel=.1)

def p_antenna(v):
    k = Kit()
    k.prism(0, 0, -.5, 16, _circ(.35, 6), 0xc8ccd4)
    for y in range(2, 16, 3):
        k.cuboid(0, y, 0, 2.2 - y * .1, .15, .15, 0xa8acb4); k.cuboid(0, y, 0, .15, .15, 2.2 - y * .1, 0xa8acb4)
    k.ring(0, 0, 15, 15.4, 2.8, 4.4, 16, 0xd8dce4)
    k.cuboid(0, 16.5, 0, .5, .5, .5, 0xff3020, "g")
    return k.finish(f"antenna_v{v}", bevel=.05)

def p_flag(v):
    k = Kit()
    k.prism(0, 0, -.5, 10.5, _circ(.25, 8), 0xdddddd); k.cuboid(0, 10.7, 0, .5, .4, .5, 0xc9a040)
    for x in range(1, 7):
        y = 8.5 + .25 * math.sin(x * 1.1)
        for row in range(4):
            col = 0x2a3a8a if (x <= 3 and row >= 2) else (0xc82a2a if row % 2 == 0 else 0xffffff)
            k.cuboid(x, y - 1.5 + row * .9 + .4, 0, 1.02, .9, .2, col)
    return k.finish(f"flag_v{v}", bevel=.04)

def p_solar(v):
    k = Kit()
    k.box(0, 0, 0, 0, 2, 0, 0x8a8a8a)
    k.cuboid(0, 3, 0, 9.2, .3, 5.2, 0x8a9ab8, rot=0)
    for x in range(-4, 5, 2):
        for z in (-1.3, 1.3):
            k.cuboid(x, 3.18, z, 1.8, .1, 2.4, 0x1a2a6a)
    return k.finish(f"solar_v{v}", bevel=.04)

def p_spike(v):
    k = Kit(); h = [6, 9, 12][v]
    for y in range(h):
        r = max(.35, (h - y) / h * 2.3); k.prism(0, 0, y - .5, y + .5, _circ(r, 6, 1), 0, "tint")
    return k.finish(f"spike_v{v}", bevel=.1)

def p_crystal(v):
    k = Kit(); rnd = random.Random(110 + v)
    for i in range(3 + v):
        a = rnd.random() * math.tau; d = 0 if i == 0 else rnd.uniform(.8, 1.6); h = [6, 8, 9][v] * (1 if i == 0 else .6)
        cx, cz = math.cos(a) * d, math.sin(a) * d
        k.prism(cx, cz, -.5, h - 1.2, _circ(.7 if i == 0 else .45, 6), 0xffffff, "g")
        k.prism(cx, cz, h - 1.2, h, _circ(.25, 6), 0xffffff, "g")
    k.prism(0, 0, -.5, .2, _circ(1.8, 7), 0x2a2430)
    return k.finish(f"crystal_v{v}", bevel=.05)

def p_pagoda(v):
    k = Kit()
    for f in range(4):
        y0 = f * 5; w = 6 - f
        k.box(-w + 1, y0, -w + 1, w - 1, y0 + 3, w - 1, 0xe8dcc8)
        k.box(-w + 2, y0 + 1, w - 1, w - 2, y0 + 2, w - 1, 0x8a2a22)
        k.prism(0, 0, y0 + 3.6, y0 + 4.5, [(-w - 1.5, -w - 1.5), (w + 1.5, -w - 1.5), (w + 1.5, w + 1.5), (-w - 1.5, w + 1.5)], 0x2a1a1a)
        for sx in (-1, 1):
            for sz in (-1, 1):
                k.cuboid(sx * (w + 1.3), y0 + 4.9, sz * (w + 1.3), .7, .8, .7, 0x2a1a1a)
        k.cuboid(0, y0 + 2, w - .4, 1, 1, .2, 0xffc060, "g")
    k.prism(0, 0, 20, 24.5, _circ(.35, 8), 0xc8a040)
    for y in (21, 22, 23):
        k.prism(0, 0, y, y + .25, _circ(.8, 8), 0xc8a040)
    return k.finish(f"pagoda_v{v}", bevel=.12)

def p_lantern(v):
    k = Kit()
    k.prism(0, 0, -.5, 1.5, _circ(.6, 8), 0x7a7a72); k.box(-1, 2, -1, 1, 2, 1, 0x8a8a80)
    k.box(-1, 3, -1, 1, 4, 1, 0xffb050, "g")
    for sx in (-1, 1):
        for sz in (-1, 1):
            k.cuboid(sx * 1.1, 4, sz * 1.1, .3, 2, .3, 0x6a6a60)
    k.prism(0, 0, 5, 5.8, [(-2.3, -2.3), (2.3, -2.3), (2.3, 2.3), (-2.3, 2.3)], 0x6a6a60); k.box(0, 6, 0, 0, 6, 0, 0x6a6a60)
    return k.finish(f"lantern_v{v}", bevel=.08)

def p_torii(v):
    k = Kit()
    for x in (-6, 6):
        k.prism(x, 0, -.5, 11.5, _circ(.6, 10), 0xc82a1a); k.prism(x, 0, -.5, .6, _circ(.85, 10), 0x1a1a1a)
    k.cuboid(0, 12.1, 0, 18, .9, 1.4, 0x1a1a1a); k.cuboid(0, 11.4, 0, 16.4, .7, 1.1, 0xc82a1a); k.cuboid(0, 9.9, 0, 14.4, .7, .9, 0xc82a1a)
    k.cuboid(0, 10.7, 0, .9, 1.2, .5, 0x1a1a1a); k.cuboid(-8.6, 12.6, 0, 1, .4, 1.4, 0x1a1a1a, rot=0); k.cuboid(8.6, 12.6, 0, 1, .4, 1.4, 0x1a1a1a)
    return k.finish(f"torii_v{v}", bevel=.1)

def p_shelf(v):
    k = Kit(); rnd = random.Random(120 + v)
    k.box(-6, 0, 0, 6, 18, 0, 0x3a2212); k.box(-6.5, 0, 0, -6.5, 18, 1.5, 0x4a2c18); k.box(6.5, 0, 0, 6.5, 18, 1.5, 0x4a2c18)
    for y in range(1, 18, 4):
        k.cuboid(0, y - .4, 1, 13, .4, 2, 0x4a2c18)
        x = -5.6
        while x < 5.6:
            w = rnd.uniform(.4, .8); h = rnd.uniform(2, 3.2)
            if rnd.random() < .85: k.cuboid(x + w / 2, y + h / 2 - .2, 1, w, h, 1.6, rnd.choice([0x6a1e1a, 0x1e3a5a, 0x2a4a2a, 0x5a4a1a, 0x7a6a4a]))
            x += w + .05
    k.cuboid(0, 18.6, .6, 14, .5, 2.4, 0x4a2c18)
    return k.finish(f"shelf_v{v}", bevel=.06)

def p_candle(v):
    k = Kit()
    k.prism(0, 0, -.5, .2, _circ(1.2, 10), 0xc8a040); k.prism(0, 0, .2, 8, _circ(.3, 8), 0xc8a040)
    k.cuboid(0, 8, 0, 4.6, .3, .3, 0xc8a040)
    for x in (-2, 0, 2):
        k.prism(x, 0, 8.2, 8.6, _circ(.5, 8), 0xc8a040); k.prism(x, 0, 8.6, 10, _circ(.3, 8), 0xf4ecd8); k.cuboid(x, 10.5, 0, .3, .7, .3, 0xffc060, "g")
    return k.finish(f"candle_v{v}", bevel=.04)

def p_globe(v):
    k = Kit()
    k.prism(0, 0, -.5, .3, _circ(1.6, 10), 0x5a3a1a); k.prism(0, 0, .3, 4, _circ(.3, 8), 0x5a3a1a)
    for y in range(-3, 4):
        r = math.sqrt(max(.2, 3.3 ** 2 - y * y)); k.prism(0, 0, 7 + y - .5, 7 + y + .5, _circ(r, 14), 0x2a5a9a if y % 2 else 0x3a6aaa)
    for a, c in ((0, 0x3f8a3a), (1.8, 0x3f8a3a), (3.6, 0xb89a5a), (5.0, 0x3f8a3a)):
        k.cuboid(math.cos(a) * 3, 7 + math.sin(a * 2), math.sin(a) * 3, 1.6, 1.4, 1.6, c, rot=-a)
    k.ring(0, 0, 6.9, 7.1, 3.7, 4.1, 20, 0xc9a040)
    return k.finish(f"globe_v{v}", bevel=.05)

def p_armchair(v):
    k = Kit()
    k.box(-3, 0, -3, 3, 3, 3, 0x6a1a1a); k.box(-3, 4, -3, 3, 8, -2, 0x6a1a1a); k.box(-3, 4, -3, -3, 5, 3, 0x5a1414); k.box(3, 4, -3, 3, 5, 3, 0x5a1414)
    k.cuboid(0, 3.9, .3, 5, .8, 5, 0x7a2222)
    for x in (-2, 0, 2):
        k.cuboid(x, 6.5, -1.4, .3, .3, .1, 0xc9a040)
    for x, z in [(-2.8, -2.8), (2.8, -2.8), (-2.8, 2.8), (2.8, 2.8)]:
        k.cuboid(x, -.3, z, .6, .6, .6, 0x2a1a10)
    return k.finish(f"armchair_v{v}", bevel=.15)

def p_house(v):
    k = Kit(); c = [0xb84a3a, 0x6a4a3a, 0xe8d8b8, 0x3a5a7a][v]
    k.box(-4, 0, -3, 4, 5, 3, c)
    for y in range(5):
        k.box(-5, 6 + y, -4 + y, 5, 6 + y, 4 - y, 0xffffff if y == 4 else (0xf4f8ff if y % 2 else 0xe0eaf4))
    k.box(2, 6, 0, 2, 10, 0, 0x6a3a2a)
    for x in (-2.5, 2.5):
        k.cuboid(x, 3, 3.6, 1.8, 1.8, .2, 0xffc060, "g"); k.cuboid(x, 3, 3.7, 2.2, .2, .2, 0xf4f0e8); k.cuboid(x, 3, 3.7, .2, 2.2, .2, 0xf4f0e8)
    k.box(-1, 0, 4, 0, 3, 4, 0x4a2a1a); k.cuboid(-.5, -.3, 5, 2.6, .4, 1.4, 0x8a8a80)
    return k.finish(f"house_v{v}", bevel=.1)

def p_snowman(v):
    k = Kit()
    for y, s in ((2, 2.3), (6, 1.9), (9.3, 1.3)):
        for yy in range(-int(s), int(s) + 1):
            r = math.sqrt(max(.2, s * s - yy * yy)); k.prism(0, 0, y + yy - .5, y + yy + .5, _circ(r, 10), 0xffffff)
    k.cuboid(0, 9.2, 1.6, .4, .4, 1.4, 0xff8a20); k.prism(0, 0, 10.4, 10.8, _circ(1.6, 10), 0x1a1a1a); k.prism(0, 0, 10.8, 12.4, _circ(1.0, 10), 0x1a1a1a)
    k.ring(0, 0, 7.4, 8.1, 1.5, 2.0, 12, 0xc82a2a); k.cuboid(1.2, 6.5, 1.8, .6, 1.6, .3, 0xc82a2a)
    for y in (5, 6, 7):
        k.cuboid(0, y, 1.9, .3, .3, .2, 0x1a1a1a)
    for sx in (-1, 1):
        k.cuboid(sx * 2.6, 6.8, 0, 2.4, .2, .2, 0x4a3220, rot=0)
    return k.finish(f"snowman_v{v}", bevel=.06)

PROPS = {"tent": (p_tent, 3), "bunker": (p_bunker, 1), "tower": (p_tower, 1), "palm": (p_palm, 3), "pine": (p_pine, 4), "jtree": (p_jtree, 3),
         "sakura": (p_sakura, 2), "tree": (p_tree, 3), "fern": (p_fern, 2), "rock": (p_rock, 3), "iceberg": (p_iceberg, 3), "igloo": (p_igloo, 1),
         "ruin": (p_ruin, 3), "column": (p_column, 3), "rubble": (p_rubble, 2), "barrier": (p_barrier, 1), "lamp": (p_lamp, 1), "fence": (p_fence, 1),
         "container": (p_container, 4), "dome": (p_dome, 3), "antenna": (p_antenna, 1), "flag": (p_flag, 1), "solar": (p_solar, 1), "spike": (p_spike, 3),
         "crystal": (p_crystal, 3), "pagoda": (p_pagoda, 1), "lantern": (p_lantern, 1), "torii": (p_torii, 1), "shelf": (p_shelf, 2), "candle": (p_candle, 1),
         "globe": (p_globe, 1), "armchair": (p_armchair, 1), "house": (p_house, 4), "snowman": (p_snowman, 1)}

def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    which = argv[0] if argv else "all"
    sets = {"distant": DISTANT, "props": PROPS, "all": {**DISTANT, **PROPS}}[which]
    rep = []
    for name, (fn, nv) in sets.items():
        for v in range(nv):
            bpy.ops.wm.read_factory_settings(use_empty=True)
            r = fn(v); r["kind"] = name; rep.append(r); print("built", r)
    with open(os.path.join(ROOT, f"build_report_world_{which}.json"), "w") as f:
        json.dump(rep, f, indent=1)
    print("DONE", len(rep))

if __name__ == "__main__":
    main()
