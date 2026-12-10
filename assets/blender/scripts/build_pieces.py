#!/usr/bin/env python3
"""Build stylized bevelled-voxel chess pieces for US/IR/RU/CN in Blender 5.3.
Own models only (license-safe). Headless: blender -b -P build_pieces.py
"""
import bpy, bmesh, math, os, json, struct
from mathutils import Vector, Color

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPORT = os.path.join(ROOT, "export")
GLB = os.path.join(ROOT, "glb")
SRC = os.path.join(ROOT, "source")
os.makedirs(EXPORT, exist_ok=True)
os.makedirs(GLB, exist_ok=True)
os.makedirs(SRC, exist_ok=True)

# Game scale: U=.032 voxel unit. Base feet at ~0. Base height ~0.1, piece ~1.0-1.35.
# Front faces +Y in Blender export? Game uses +Z as front. glTF Y-up: we model with +Y front then rotate on export, OR model +Z front.
# three.js GLTFLoader converts glTF Y-up to three.js Y-up. Game front is +Z. Model with Blender +Y as forward, export with +Y forward → becomes -Z in three... 
# Safer: model in Blender with +Z as front (same as game), apply rotation so glTF keeps it.

NATIONS = {
    "us": {
        "camo": [(0.70, 0.64, 0.49), (0.55, 0.48, 0.34), (0.80, 0.74, 0.60), (0.42, 0.42, 0.29), (0.35, 0.27, 0.18)],
        "boot": (0.54, 0.44, 0.32), "gear": (0.48, 0.42, 0.29), "helm": (0.62, 0.55, 0.38),
        "skin": (0.91, 0.74, 0.60), "hair": (0.29, 0.20, 0.12),
        "trim": [(0.70, 0.13, 0.20), (0.95, 0.95, 0.95), (0.24, 0.23, 0.43)],
        "metal": (0.55, 0.56, 0.55), "accent": (0.84, 0.69, 0.28),
        "vehicle": (0.72, 0.64, 0.49), "finish": {"base": (0.33, 0.35, 0.21), "base_rm": (0.48, 0.10), "accent": (0.80, 0.60, 0.30), "accent_rm": (0.30, 0.85), "helm_rm": (0.50, 0.12), "name": "satin olive + brass"},
        "style": "us",
    },
    "ir": {
        "camo": [(0.34, 0.41, 0.24), (0.24, 0.31, 0.17), (0.46, 0.50, 0.30), (0.15, 0.15, 0.10), (0.36, 0.29, 0.18)],
        "boot": (0.12, 0.11, 0.10), "gear": (0.24, 0.29, 0.17), "helm": (0.27, 0.33, 0.18),
        "skin": (0.77, 0.60, 0.45), "hair": (0.11, 0.09, 0.08),
        "trim": [(0.14, 0.62, 0.25), (0.96, 0.96, 0.96), (0.85, 0.00, 0.00)],
        "metal": (0.45, 0.46, 0.42), "accent": (0.84, 0.69, 0.28),
        "vehicle": (0.33, 0.41, 0.24), "finish": {"base": (0.05, 0.36, 0.17), "base_rm": (0.20, 0.05), "accent": (0.92, 0.74, 0.26), "accent_rm": (0.22, 0.90), "helm_rm": (0.30, 0.08), "name": "green enamel + gold"},
        "style": "ir",
    },
    "ru": {
        "camo": [(0.42, 0.45, 0.31), (0.30, 0.35, 0.22), (0.55, 0.55, 0.40), (0.24, 0.22, 0.16), (0.35, 0.31, 0.24)],
        "boot": (0.11, 0.11, 0.10), "gear": (0.34, 0.38, 0.25), "helm": (0.37, 0.41, 0.29),
        "skin": (0.94, 0.78, 0.66), "hair": (0.43, 0.31, 0.20),
        "trim": [(0.96, 0.96, 0.96), (0.12, 0.31, 0.75), (0.84, 0.17, 0.12)],
        "metal": (0.50, 0.50, 0.48), "accent": (0.84, 0.69, 0.28),
        "vehicle": (0.36, 0.40, 0.25), "finish": {"base": (0.20, 0.21, 0.23), "base_rm": (0.34, 0.82), "accent": (0.66, 0.67, 0.69), "accent_rm": (0.24, 0.90), "helm_rm": (0.40, 0.70), "name": "gunmetal"},
        "style": "ru",
    },
    "cn": {
        "camo": [(0.36, 0.42, 0.23), (0.47, 0.51, 0.31), (0.24, 0.28, 0.16), (0.55, 0.53, 0.35), (0.17, 0.19, 0.12)],
        "boot": (0.16, 0.15, 0.13), "gear": (0.29, 0.34, 0.19), "helm": (0.33, 0.38, 0.23),
        "skin": (0.91, 0.74, 0.60), "hair": (0.08, 0.07, 0.06),
        "trim": [(0.87, 0.16, 0.06), (1.00, 0.87, 0.00), (0.87, 0.16, 0.06)],
        "metal": (0.48, 0.48, 0.45), "accent": (0.84, 0.69, 0.28),
        "vehicle": (0.34, 0.39, 0.23), "finish": {"base": (0.52, 0.05, 0.04), "base_rm": (0.16, 0.04), "accent": (0.95, 0.76, 0.20), "accent_rm": (0.22, 0.90), "helm_rm": (0.26, 0.06), "name": "red lacquer + gold"},
        "style": "cn",
    },
}

TYPES = ("p", "n", "b", "q", "k", "r")
# Approximate neck heights in game units (matching models.js * U)
NECK = {"p": 0.90, "n": 0.99, "b": 0.95, "q": 1.02, "k": 1.05, "r": 0.0}


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, metallic=0.08, roughness=0.55, emission=None):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        # Blender 5.x uses "Metallic" / "Roughness"
        for key, val in (("Metallic", metallic), ("Roughness", roughness)):
            if key in bsdf.inputs:
                bsdf.inputs[key].default_value = val
        if emission and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = 0.15
    return mat


def add_cube(name, loc, size, mat=None):
    # size = (sx, sy, sz) half-extents? Use full size like smoke test scale
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if mat:
        if obj.data.materials:
            obj.data.materials[0] = mat
        else:
            obj.data.materials.append(mat)
    return obj


def join_objs(parts, name):
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name
    # origin to geometry bottom
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
    # move so feet sit on z=0 (Blender Z-up)
    mw = obj.matrix_world
    min_z = min((mw @ Vector(c)).z for c in obj.bound_box)
    obj.location.z -= min_z
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    return obj


def bevel(obj, width=0.018, segments=2):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(28)
    bpy.ops.object.modifier_apply(modifier="Bevel")


def bake_ao_vertex_colors(obj, samples=32):
    """Approximate AO into vertex colors by neighbour occlusion (fast, offline-safe)."""
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    # ensure color layer
    if not bm.loops.layers.color:
        color_layer = bm.loops.layers.color.new("Col")
    else:
        color_layer = bm.loops.layers.color[0]
    # build adjacency by proximity
    verts = list(bm.verts)
    for v in verts:
        v.tag = False
    # simple AO: darken by how many nearby verts sit above / around
    # use face normals: more concave = darker
    for f in bm.faces:
        # average face AO from surrounding
        ao = 1.0
        # count how many faces share edges with outward-facing angle
        for e in f.edges:
            linked = e.link_faces
            if len(linked) == 2:
                n0, n1 = linked[0].normal, linked[1].normal
                d = max(-1.0, min(1.0, n0.dot(n1)))
                # acute angle between faces → cavity
                if d < 0.3:
                    ao *= 0.82
                elif d < 0.7:
                    ao *= 0.92
        # top faces brighter, underside darker
        up = max(0.0, f.normal.z)
        down = max(0.0, -f.normal.z)
        ao *= 0.78 + 0.22 * up
        ao *= 1.0 - 0.18 * down
        ao = max(0.35, min(1.0, ao))
        for loop in f.loops:
            # keep albedo in RGB if already set via material — store AO as greyscale multiply later
            loop[color_layer] = (ao, ao, ao, 1.0)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()



def bake_ao_preserving_materials(obj):
    """AO * per-face material base colour into a Blender 5 Color Attribute (CORNER)."""
    mesh = obj.data
    cols = []
    for mat in mesh.materials:
        rgb = (0.55, 0.55, 0.55)
        if mat and mat.use_nodes:
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if bsdf and "Base Color" in bsdf.inputs:
                c = bsdf.inputs["Base Color"].default_value
                rgb = (float(c[0]), float(c[1]), float(c[2]))
        elif mat:
            c = mat.diffuse_color
            rgb = (float(c[0]), float(c[1]), float(c[2]))
        cols.append(rgb)
    if not cols:
        cols = [(0.55, 0.55, 0.55)]
    # Ensure triangulated mesh for consistent loops
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    # Remove old color attrs, create BYTE_COLOR CORNER named Col
    while mesh.color_attributes:
        mesh.color_attributes.remove(mesh.color_attributes[0])
    attr = mesh.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="CORNER")
    mesh.color_attributes.active_color = attr
    # Compute per-polygon AO then write per-loop
    # Build face adjacency AO
    polys = mesh.polygons
    loops = mesh.loops
    # edge key -> faces
    from collections import defaultdict
    e2f = defaultdict(list)
    for fi, p in enumerate(polys):
        vs = list(p.vertices)
        for i in range(len(vs)):
            a, b = vs[i], vs[(i + 1) % len(vs)]
            e2f[tuple(sorted((a, b)))].append(fi)
    normals = [p.normal.copy() for p in polys]
    for fi, p in enumerate(polys):
        mi = min(p.material_index, len(cols) - 1)
        r, g, b = cols[mi]
        ao = 1.0
        vs = list(p.vertices)
        for i in range(len(vs)):
            va, vb = vs[i], vs[(i + 1) % len(vs)]
            linked = e2f[tuple(sorted((va, vb)))]
            if len(linked) == 2:
                other = linked[0] if linked[1] == fi else linked[1]
                d = max(-1.0, min(1.0, normals[fi].dot(normals[other])))
                if d < 0.3:
                    ao *= 0.82
                elif d < 0.7:
                    ao *= 0.92
        up = max(0.0, normals[fi].z)
        down = max(0.0, -normals[fi].z)
        ao *= 0.78 + 0.22 * up
        ao *= 1.0 - 0.18 * down
        ao = max(0.42, min(1.0, ao))
        col = (r * ao, g * ao, b * ao, 1.0)
        for li in range(p.loop_start, p.loop_start + p.loop_total):
            attr.data[li].color = col
    mesh.update()

def multiply_vc_by_albedo(obj, albedo):
    """Tint vertex colors by albedo * AO."""
    mesh = obj.data
    if not mesh.color_attributes:
        return
    attr = mesh.color_attributes[0]
    r, g, b = albedo
    # COLOR_POINT or CORNER
    data = attr.data
    for i in range(len(data)):
        c = data[i].color
        ao = c[0]
        data[i].color = (r * ao, g * ao, b * ao, 1.0)


def set_vc_from_mat(obj, albedo):
    bake_ao_vertex_colors(obj)
    multiply_vc_by_albedo(obj, albedo)


def plinth(parts, mats, nat, r=0.29):
    """National-trim base matching game plinth proportions."""
    steel = mats["steel"]
    trim = mats["trim"]
    gold = mats["gold"]
    fin = mats["finish"]
    # 11.0 remodel: lacquered slab with a chamfer step, an accent-metal collar and corner studs
    parts.append(add_cube("base0", (0, 0, 0.035), (r * 2.12, r * 2.12, 0.07), fin))
    parts.append(add_cube("base0b", (0, 0, 0.074), (r * 2.02, r * 2.02, 0.012), gold))
    parts.append(add_cube("base1", (0, 0, 0.105), (r * 1.92, r * 1.92, 0.05), fin))
    parts.append(add_cube("collar", (0, 0, 0.134), (r * 1.30, r * 1.30, 0.012), gold))
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(add_cube(f"stud{sx}{sy}", (sx * r * 0.88, sy * r * 0.88, 0.132), (0.035, 0.035, 0.016), gold))
    # national ring segments (front +Y in blender = game +Z after our orient)
    # thin trim blocks on rim
    for i, ang in enumerate((0, 120, 240)):
        rad = math.radians(ang)
        x, y = math.cos(rad) * r * 0.92, math.sin(rad) * r * 0.92
        c = nat["trim"][i % 3]
        m = make_mat(f"trim_{i}", c, 0.2, 0.4)
        parts.append(add_cube(f"ring{i}", (x, y, 0.12), (0.10, 0.10, 0.04), m))
    # front plaque
    parts.append(add_cube("plaque", (0, r * 0.95, 0.08), (0.18, 0.04, 0.06), mats["gun"]))
    parts.append(add_cube("plL", (-0.08, r * 0.98, 0.10), (0.03, 0.02, 0.03), gold))
    parts.append(add_cube("plR", (0.08, r * 0.98, 0.10), (0.03, 0.02, 0.03), gold))


def humanoid(parts, mats, nat, role="p", fem=False):
    """Stylized voxel soldier standing on the plinth."""
    camo = mats["camo"]
    skin = mats["skin"]
    boot = mats["boot"]
    gear = mats["gear"]
    helm = mats["helm"]
    hair = mats["hair"]
    gun = mats["gun"]
    gold = mats["gold"]
    w = 0.11 if fem else 0.13
    # legs
    for sx in (-1, 1):
        parts.append(add_cube(f"boot{sx}", (sx * 0.07, 0.02, 0.18), (0.08, 0.12, 0.10), boot))
        parts.append(add_cube(f"leg{sx}", (sx * 0.07, 0.0, 0.38), (0.07, 0.09, 0.28), camo))
    # torso
    parts.append(add_cube("hips", (0, 0, 0.58), (w * 2.2, 0.16, 0.10), camo))
    parts.append(add_cube("torso", (0, 0, 0.78), (w * 2.4, 0.18, 0.32), camo))
    parts.append(add_cube("chest", (0, 0.02, 0.90), (w * 2.2, 0.16, 0.14), gear))
    # arms
    for sx in (-1, 1):
        parts.append(add_cube(f"arm{sx}", (sx * (w + 0.08), 0.02, 0.78), (0.07, 0.08, 0.28), camo))
        parts.append(add_cube(f"hand{sx}", (sx * (w + 0.08), 0.06, 0.60), (0.06, 0.06, 0.06), skin))
    # neck + head
    parts.append(add_cube("neck", (0, 0, 1.00), (0.07, 0.07, 0.08), skin))
    parts.append(add_cube("head", (0, 0.01, 1.16), (0.14, 0.15, 0.16), skin))
    # hair / helmet by role & nation
    st = nat["style"]
    if role in ("p", "n", "b"):
        parts.append(add_cube("helm", (0, 0.0, 1.28), (0.16, 0.17, 0.10), helm))
        parts.append(add_cube("brim", (0, 0.06, 1.22), (0.15, 0.08, 0.04), helm))
        if st == "us":
            parts.append(add_cube("nvg", (0, 0.12, 1.30), (0.06, 0.05, 0.04), gun))
        elif st == "cn":
            parts.append(add_cube("star", (0, 0.12, 1.30), (0.04, 0.03, 0.03), make_mat("star", nat["trim"][0], 0.3, 0.35)))
        elif st == "ru":
            parts.append(add_cube("gog", (0, 0.12, 1.26), (0.10, 0.04, 0.04), make_mat("gog", (0.35, 0.48, 0.55), 0.4, 0.25)))
        elif st == "ir":
            parts.append(add_cube("scarf", (0, -0.02, 1.08), (0.16, 0.14, 0.08), gear))
    elif role == "q":
        # officer beret / peaked
        parts.append(add_cube("beret", (0.02, 0.0, 1.30), (0.16, 0.16, 0.06), make_mat("beret", nat["trim"][2] if st != "us" else (0.14, 0.19, 0.29), 0.05, 0.7)))
        parts.append(add_cube("badge", (-0.04, 0.10, 1.30), (0.03, 0.02, 0.03), gold))
        # flagpole
        parts.append(add_cube("pole", (0.22, 0.08, 0.70), (0.025, 0.025, 1.0), mats["steel"]))
        parts.append(add_cube("ball", (0.22, 0.08, 1.22), (0.04, 0.04, 0.04), gold))
    elif role == "k":
        parts.append(add_cube("peak", (0, 0.0, 1.30), (0.16, 0.16, 0.08), make_mat("crown", (0.12, 0.14, 0.20) if st == "us" else nat["camo"][1], 0.15, 0.45)))
        parts.append(add_cube("visor", (0, 0.12, 1.24), (0.14, 0.08, 0.03), gun))
        parts.append(add_cube("emblem", (0, 0.12, 1.32), (0.04, 0.03, 0.04), gold))
        # sabre
        parts.append(add_cube("hilt", (0.18, 0.0, 0.70), (0.04, 0.04, 0.08), gold))
        parts.append(add_cube("blade", (0.18, 0.0, 0.45), (0.02, 0.02, 0.40), mats["steel"]))
    # rifle for infantry
    if role in ("p", "b"):
        parts.append(add_cube("rifle", (0.18, 0.12, 0.72), (0.03, 0.28, 0.05), gun))
        parts.append(add_cube("stock", (0.18, -0.04, 0.70), (0.04, 0.08, 0.06), boot))


def horse_and_rider(parts, mats, nat):
    horse = make_mat("horse", (0.23, 0.14, 0.09) if nat["style"] == "us" else
                     (0.54, 0.29, 0.13) if nat["style"] == "ir" else
                     (0.61, 0.61, 0.59) if nat["style"] == "ru" else (0.89, 0.85, 0.80), 0.05, 0.65)
    mane = mats["hair"]
    # horse body
    parts.append(add_cube("hbody", (0, 0.05, 0.48), (0.18, 0.42, 0.28), horse))
    parts.append(add_cube("hneck", (0, 0.28, 0.72), (0.12, 0.16, 0.22), horse))
    parts.append(add_cube("hhead", (0, 0.40, 0.88), (0.10, 0.18, 0.12), horse))
    parts.append(add_cube("mane", (0, 0.22, 0.82), (0.06, 0.20, 0.10), mane))
    for sx in (-1, 1):
        for z, y in ((0.22, -0.12), (0.22, 0.18), (0.22, -0.12), (0.22, 0.18)):
            pass
        parts.append(add_cube(f"legf{sx}", (sx * 0.08, 0.18, 0.22), (0.06, 0.08, 0.28), horse))
        parts.append(add_cube(f"legb{sx}", (sx * 0.08, -0.16, 0.22), (0.06, 0.08, 0.28), horse))
    # saddle blanket
    blanket = make_mat("blanket", nat["trim"][0] if nat["style"] != "us" else (0.14, 0.19, 0.29), 0.1, 0.6)
    parts.append(add_cube("saddle", (0, 0.02, 0.64), (0.20, 0.22, 0.06), blanket))
    # rider (smaller, seated)
    camo, skin, helm = mats["camo"], mats["skin"], mats["helm"]
    parts.append(add_cube("rtorso", (0, 0.0, 0.82), (0.18, 0.14, 0.22), camo))
    parts.append(add_cube("rhead", (0, 0.04, 1.02), (0.12, 0.12, 0.14), skin))
    parts.append(add_cube("rhelm", (0, 0.02, 1.12), (0.14, 0.14, 0.08), helm))
    parts.append(add_cube("rarmL", (-0.14, 0.06, 0.80), (0.06, 0.06, 0.16), camo))
    parts.append(add_cube("rarmR", (0.14, 0.06, 0.80), (0.06, 0.06, 0.16), camo))


def vehicle_rook(parts, mats, nat):
    """Nation-flavoured AFV / TEL silhouette."""
    veh, veh2, gun, steel, gold = mats["vehicle"], mats["vehicle2"], mats["gun"], mats["steel"], mats["gold"]
    st = nat["style"]
    # hull
    parts.append(add_cube("hull", (0, 0, 0.32), (0.42, 0.70, 0.28), veh))
    parts.append(add_cube("deck", (0, 0, 0.50), (0.38, 0.62, 0.10), veh2))
    # tracks
    for sx in (-1, 1):
        parts.append(add_cube(f"track{sx}", (sx * 0.22, 0, 0.18), (0.10, 0.72, 0.16), gun))
        for i, y in enumerate((-0.24, -0.08, 0.08, 0.24)):
            parts.append(add_cube(f"wheel{sx}{i}", (sx * 0.22, y, 0.14), (0.08, 0.08, 0.10), steel))
    # turret / cab by nation
    if st == "us":
        # Humvee-ish cab + turret
        parts.append(add_cube("cab", (0, 0.12, 0.68), (0.34, 0.36, 0.28), veh))
        parts.append(add_cube("glass", (0, 0.28, 0.72), (0.28, 0.04, 0.12), make_mat("glass", (0.42, 0.53, 0.60), 0.6, 0.15)))
        parts.append(add_cube("turret", (0, -0.08, 0.78), (0.22, 0.22, 0.16), veh2))
        parts.append(add_cube("barrel", (0, 0.20, 0.82), (0.04, 0.36, 0.04), gun))
        parts.append(add_cube("star", (0, 0.35, 0.52), (0.10, 0.02, 0.10), make_mat("wstar", (0.95, 0.95, 0.95), 0.1, 0.5)))
    elif st == "ir":
        parts.append(add_cube("cab", (0, 0.18, 0.70), (0.34, 0.30, 0.30), veh))
        parts.append(add_cube("canister", (0, -0.18, 0.78), (0.28, 0.36, 0.28), steel))
        parts.append(add_cube("missile", (0, -0.18, 1.05), (0.10, 0.50, 0.10), make_mat("mis", (0.75, 0.72, 0.55), 0.3, 0.4)))
        parts.append(add_cube("stripe", (0, 0.32, 0.70), (0.34, 0.03, 0.06), make_mat("tr", nat["trim"][0], 0.2, 0.4)))
    elif st == "ru":
        parts.append(add_cube("turret", (0, 0.0, 0.72), (0.32, 0.36, 0.24), veh))
        parts.append(add_cube("barrel", (0, 0.40, 0.76), (0.05, 0.50, 0.05), gun))
        parts.append(add_cube("era", (0, -0.05, 0.86), (0.34, 0.28, 0.06), veh2))
        parts.append(add_cube("rstar", (0, 0.20, 0.90), (0.08, 0.02, 0.08), make_mat("rs", nat["trim"][2], 0.2, 0.4)))
    else:  # cn
        parts.append(add_cube("turret", (0, 0.0, 0.70), (0.30, 0.34, 0.22), veh))
        parts.append(add_cube("barrel", (0, 0.38, 0.74), (0.045, 0.48, 0.045), gun))
        parts.append(add_cube("cage", (0, -0.22, 0.78), (0.28, 0.08, 0.20), steel))
        parts.append(add_cube("cstar", (0, 0.18, 0.86), (0.07, 0.02, 0.07), make_mat("cs", nat["trim"][0], 0.25, 0.35)))
    # antenna
    parts.append(add_cube("ant", (-0.16, -0.20, 0.95), (0.02, 0.02, 0.40), steel))
    parts.append(add_cube("anttip", (-0.16, -0.20, 1.16), (0.03, 0.03, 0.03), gold))


def build_mats(nat, key):
    cam = nat["camo"][0]
    return {
        "camo": make_mat(f"{key}_camo", cam, 0.06, 0.72),
        "camo2": make_mat(f"{key}_camo2", nat["camo"][1], 0.06, 0.72),
        "skin": make_mat(f"{key}_skin", nat["skin"], 0.02, 0.55),
        "boot": make_mat(f"{key}_boot", nat["boot"], 0.05, 0.8),
        "gear": make_mat(f"{key}_gear", nat["gear"], 0.1, 0.65),
        "helm": make_mat(f"{key}_helm", nat["helm"], nat["finish"]["helm_rm"][1], nat["finish"]["helm_rm"][0]),
        "hair": make_mat(f"{key}_hair", nat["hair"], 0.02, 0.7),
        "steel": make_mat(f"{key}_steel", (0.55, 0.57, 0.58), 0.55, 0.35),
        "gun": make_mat(f"{key}_gun", (0.12, 0.13, 0.13), 0.7, 0.4),
        "gold": make_mat(f"{key}_gold", nat["finish"]["accent"], nat["finish"]["accent_rm"][1], nat["finish"]["accent_rm"][0]),
        # 11.0: per-nation gloss style for the plinth (satin olive / green enamel / gunmetal / red lacquer)
        "finish": make_mat(f"{key}_finish", nat["finish"]["base"], nat["finish"]["base_rm"][1], nat["finish"]["base_rm"][0]),
        "trim": make_mat(f"{key}_trim", nat["trim"][0], 0.2, 0.45),
        "vehicle": make_mat(f"{key}_veh", nat["vehicle"], 0.25, 0.55),
        "vehicle2": make_mat(f"{key}_veh2", tuple(max(0, c - 0.08) for c in nat["vehicle"]), 0.3, 0.5),
    }


def orient_for_game(obj):
    """Blender Z-up, +Y forward → three.js Y-up +Z forward via glTF.
    glTF is Y-up; Blender exporter converts Z-up to Y-up by rotating -90° around X.
    So Blender +Y (forward) becomes glTF -Z, and three.js keeps that as -Z.
    Game wants +Z front. Rotate object +180° around Z in Blender so +Y becomes -Y,
    after export -Y→+Z. Wait: Blender export: X→X, Z→Y, Y→-Z.
    Want game +Z = Blender -Y. So model with face toward -Y, OR rotate 180° Z after building facing +Y.
    Our models face +Y. Rotate 180° around Z → face -Y → export → +Z. Good."""
    obj.rotation_euler[2] = math.pi
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)


def build_piece(nation_key, ptype):
    clear_scene()
    nat = NATIONS[nation_key]
    mats = build_mats(nat, f"{nation_key}_{ptype}")
    parts = []
    plinth(parts, mats, nat, r=0.32 if ptype in ("n", "r") else 0.29)
    if ptype == "r":
        vehicle_rook(parts, mats, nat)
    elif ptype == "n":
        horse_and_rider(parts, mats, nat)
    elif ptype == "q":
        humanoid(parts, mats, nat, role="q", fem=True)
    elif ptype == "k":
        humanoid(parts, mats, nat, role="k")
    elif ptype == "b":
        humanoid(parts, mats, nat, role="b")
    else:
        humanoid(parts, mats, nat, role="p")

    name = f"{nation_key}_{ptype}"
    obj = join_objs(parts, name)
    # 11.0 polish: four-segment rounded bevels (was 2) for smoother highlights on the gloss finishes
    bevel(obj, width=0.018 if ptype != "r" else 0.015, segments=4)
    # Bake AO into FLOAT_COLOR (keeps multi-material slots for glTF PBR too)
    bake_ao_preserving_materials(obj)
    # Multiply each Principled base colour toward a slightly AO-aware look is already in VC;
    # keep material slots so glTF exports real PBR channels per part.
    orient_for_game(obj)

    # Save .blend source
    blend_path = os.path.join(SRC, f"{name}.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)

    # Export GLB (uncompressed; meshopt later)
    raw = os.path.join(EXPORT, f"{name}.glb")
    if obj.data.color_attributes:
        obj.data.color_attributes.active_color = obj.data.color_attributes[0]
    bpy.ops.export_scene.gltf(
        filepath=raw,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_vertex_color="NAME",
        export_vertex_color_name="Col",
        export_all_vertex_colors=False,
        export_materials="EXPORT",
        export_yup=True,
    )
    meta = {
        "name": name,
        "nation": nation_key,
        "type": ptype,
        "neck": NECK[ptype],
        "verts": len(obj.data.vertices),
        "faces": len(obj.data.polygons),
        "bytes_raw": os.path.getsize(raw),
    }
    return meta


def main():
    report = []
    for nk in NATIONS:
        for t in TYPES:
            print(f"=== BUILD {nk}_{t} ===")
            meta = build_piece(nk, t)
            report.append(meta)
            print("OK", meta)
    with open(os.path.join(ROOT, "build_report.json"), "w") as f:
        json.dump(report, f, indent=2)
    print("DONE", len(report), "pieces")


if __name__ == "__main__":
    main()
