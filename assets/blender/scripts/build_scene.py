#!/usr/bin/env python3
"""Build Blender 5.3 RC board kit, theme prop kits, and war-room set.
Own models only. Headless: /opt/blender-5.3/blender -b -P build_scene.py
"""
import bpy, bmesh, math, os, json
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPORT = os.path.join(ROOT, "export")
GLB = os.path.join(ROOT, "glb")
SRC = os.path.join(ROOT, "source")
os.makedirs(EXPORT, exist_ok=True)
os.makedirs(GLB, exist_ok=True)
os.makedirs(SRC, exist_ok=True)

# Prop families covering all 36 themes (mapped in JS)
PROP_FAMILIES = {
    "desert": ["sandbag", "crate", "barrel", "palm", "tent", "rock", "mast"],
    "arctic": ["rock", "pine", "igloo", "ice", "dish"],
    "jungle": ["tree", "rock", "ruin", "fern", "column"],
    "urban": ["barrier", "cone", "lamp", "crate", "rubble"],
    "naval": ["cone", "lamp", "crate", "block"],
    "space": ["rock", "dish", "dome", "antenna"],
    "lava": ["rock", "spike", "crystal", "lamp"],
    "night": ["lamp", "crate", "fence", "tower"],
    "sakura": ["tree_pink", "lamp", "lantern", "rock"],
    "cyber": ["lamp_neon", "block", "pyramid"],
    "classic": ["lamp", "column", "candle"],
    "snow": ["tree", "rock", "snowman", "lamp"],
}


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, metallic=0.08, roughness=0.55, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        for key, val in (("Metallic", metallic), ("Roughness", roughness)):
            if key in bsdf.inputs:
                bsdf.inputs[key].default_value = val
        if emission and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
    mat.diffuse_color = (*color, 1.0)
    return mat


def add_cube(name, loc, size, mat=None):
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


def add_cyl(name, loc, r, h, mat=None, segs=12):
    bpy.ops.mesh.primitive_cylinder_add(vertices=segs, radius=r, depth=h, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    if mat:
        obj.data.materials.append(mat)
    return obj


def join_objs(parts, name, origin_bottom=True):
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
    if origin_bottom:
        mw = obj.matrix_world
        min_z = min((mw @ Vector(c)).z for c in obj.bound_box)
        obj.location.z -= min_z
        bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    return obj


def bevel(obj, width=0.02, segments=2, angle=28):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(angle)
    bpy.ops.object.modifier_apply(modifier="Bevel")


def bake_ao_preserving_materials(obj):
    mesh = obj.data
    # collect material colours
    mat_cols = []
    for mat in mesh.materials:
        rgb = (0.55, 0.55, 0.55)
        if mat and mat.use_nodes:
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if bsdf:
                c = bsdf.inputs["Base Color"].default_value
                rgb = (c[0], c[1], c[2])
        elif mat:
            c = mat.diffuse_color
            rgb = (c[0], c[1], c[2])
        mat_cols.append(rgb)

    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    if not bm.loops.layers.color:
        color_layer = bm.loops.layers.color.new("Col")
    else:
        color_layer = bm.loops.layers.color[0]

    for f in bm.faces:
        ao = 1.0
        for e in f.edges:
            linked = e.link_faces
            if len(linked) == 2:
                d = max(-1.0, min(1.0, linked[0].normal.dot(linked[1].normal)))
                if d < 0.3:
                    ao *= 0.84
                elif d < 0.7:
                    ao *= 0.93
        up = max(0.0, f.normal.z)
        down = max(0.0, -f.normal.z)
        ao *= 0.80 + 0.20 * up
        ao *= 1.0 - 0.16 * down
        ao = max(0.38, min(1.0, ao))
        mi = f.material_index if f.material_index < len(mat_cols) else 0
        r, g, b = mat_cols[mi] if mat_cols else (0.55, 0.55, 0.55)
        for loop in f.loops:
            loop[color_layer] = (r * ao, g * ao, b * ao, 1.0)
    bm.to_mesh(mesh)
    bm.free()

    # FLOAT_COLOR corner attr for export
    while mesh.color_attributes:
        mesh.color_attributes.remove(mesh.color_attributes[0])
    attr = mesh.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="CORNER")
    mesh.color_attributes.active_color = attr
    # copy from bmesh layer we wrote — re-read via loops
    bm2 = bmesh.new()
    bm2.from_mesh(mesh)
    # rebuild colours from materials again into FLOAT attr
    # Use poly material + simple AO from normals
    for fi, f in enumerate(mesh.polygons):
        mi = f.material_index if f.material_index < len(mat_cols) else 0
        r, g, b = mat_cols[mi] if mat_cols else (0.55, 0.55, 0.55)
        n = f.normal
        ao = 0.80 + 0.20 * max(0.0, n.z)
        ao *= 1.0 - 0.14 * max(0.0, -n.z)
        ao = max(0.4, min(1.0, ao))
        for li in f.loop_indices:
            attr.data[li].color = (r * ao, g * ao, b * ao, 1.0)
    bm2.free()
    mesh.update()


def export_glb(obj, name):
    blend_path = os.path.join(SRC, f"{name}.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    raw = os.path.join(EXPORT, f"{name}.glb")
    if obj.data.color_attributes:
        obj.data.color_attributes.active_color = obj.data.color_attributes[0]
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(
        filepath=raw,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_vertex_color="NAME",
        export_vertex_color_name="Col",
        export_all_vertex_colors=False,
        export_materials="EXPORT",
        export_yup=True,
    )
    return {
        "name": name,
        "verts": len(obj.data.vertices),
        "faces": len(obj.data.polygons),
        "bytes_raw": os.path.getsize(raw),
    }


def finish(parts, name, bevel_w=0.018):
    obj = join_objs(parts, name)
    bevel(obj, width=bevel_w, segments=2)
    bake_ao_preserving_materials(obj)
    # white materials so vertex colours show
    for mat in obj.data.materials:
        if mat and mat.use_nodes:
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if bsdf:
                bsdf.inputs["Base Color"].default_value = (1, 1, 1, 1)
    return export_glb(obj, name)


# ---------- BOARD KIT ----------
def build_board_tile():
    """Unit bevelled tile ~1×1×0.14, origin at centre bottom. Recoloured in-game."""
    clear_scene()
    sand = make_mat("tile", (0.78, 0.70, 0.52), 0.05, 0.78)
    parts = [add_cube("body", (0, 0, 0.07), (0.96, 0.96, 0.14), sand)]
    # micro bevel rim lip
    rim = make_mat("rim", (0.62, 0.55, 0.40), 0.08, 0.7)
    parts.append(add_cube("lip", (0, 0, 0.145), (0.98, 0.98, 0.02), rim))
    return finish(parts, "board_tile", bevel_w=0.022)


def build_board_frame():
    """Frame ring piece: one side of an 8-board frame (length ~11.6)."""
    clear_scene()
    wood = make_mat("wood", (0.35, 0.25, 0.16), 0.05, 0.9)
    accent = make_mat("accent", (0.78, 0.62, 0.25), 0.7, 0.35)
    parts = []
    # outer beam
    parts.append(add_cube("beam", (0, 0, 0.35), (11.6, 1.8, 0.7), wood))
    # inner gold strip
    parts.append(add_cube("gold", (0, -0.72, 0.72), (8.3, 0.08, 0.05), accent))
    # outer accent rail
    parts.append(add_cube("rail", (0, 0.85, 0.72), (11.6, 0.18, 0.12), accent))
    # 11.0 richer frame: a wider skirt at the foot, a stepped outer moulding,
    # an inner bead along the squares and a row of raised marquetry panels on top
    parts.append(add_cube("skirt", (0, 0.06, 0.06), (11.6, 1.98, 0.12), wood))
    parts.append(add_cube("mould", (0, 0.70, 0.66), (11.6, 0.22, 0.12), wood))
    parts.append(add_cube("bead", (0, -0.84, 0.70), (8.3, 0.10, 0.06), accent))
    for i in range(7):
        x = (i - 3) * 1.22
        parts.append(add_cube(f"panel{i}", (x, 0.02, 0.715), (1.0, 0.82, 0.03), wood))
        parts.append(add_cube(f"stud{i}", (x + 0.61, 0.02, 0.715), (0.08, 0.08, 0.05), accent))
    return finish(parts, "board_frame", bevel_w=0.025)


def build_board_slab():
    clear_scene()
    slab = make_mat("slab", (0.29, 0.22, 0.15), 0.02, 1.0)
    parts = [add_cube("slab", (0, 0, 0.175), (8.0, 8.0, 0.35), slab)]
    return finish(parts, "board_slab", bevel_w=0.03)


def build_board_corner():
    clear_scene()
    wood = make_mat("wood", (0.32, 0.22, 0.14), 0.05, 0.9)
    gold = make_mat("gold", (0.80, 0.64, 0.28), 0.85, 0.28)
    parts = [
        add_cube("c", (0, 0, 0.35), (1.8, 1.8, 0.7), wood),
        add_cube("g", (0, 0, 0.72), (1.5, 1.5, 0.08), gold),
        # 11.0: skirt plus a stepped boss
        add_cube("sk", (0, 0, 0.06), (1.98, 1.98, 0.12), wood),
        add_cube("b1", (0, 0, 0.78), (1.0, 1.0, 0.06), wood),
        add_cube("b2", (0, 0, 0.83), (0.55, 0.55, 0.05), gold),
    ]
    return finish(parts, "board_corner", bevel_w=0.03)


# ---------- PROPS ----------
def prop_sandbag():
    cloth = make_mat("bag", (0.72, 0.63, 0.45), 0.02, 0.85)
    parts = []
    for i, (x, y, z) in enumerate([(-0.2, 0, 0.1), (0.2, 0, 0.1), (0, 0.15, 0.28), (-0.15, -0.1, 0.28), (0.15, -0.1, 0.28)]):
        parts.append(add_cube(f"b{i}", (x, y, z), (0.36, 0.22, 0.18), cloth))
    return parts


def prop_crate():
    wood = make_mat("crate", (0.45, 0.32, 0.18), 0.05, 0.75)
    dark = make_mat("band", (0.25, 0.18, 0.10), 0.1, 0.6)
    parts = [add_cube("body", (0, 0, 0.28), (0.55, 0.55, 0.55), wood)]
    parts.append(add_cube("b1", (0, 0, 0.28), (0.58, 0.08, 0.58), dark))
    parts.append(add_cube("b2", (0, 0, 0.28), (0.08, 0.58, 0.58), dark))
    return parts


def prop_barrel():
    metal = make_mat("barrel", (0.28, 0.35, 0.22), 0.45, 0.45)
    ring = make_mat("ring", (0.15, 0.15, 0.15), 0.6, 0.4)
    parts = [add_cyl("body", (0, 0, 0.35), 0.22, 0.7, metal)]
    parts.append(add_cyl("r1", (0, 0, 0.15), 0.235, 0.05, ring))
    parts.append(add_cyl("r2", (0, 0, 0.55), 0.235, 0.05, ring))
    return parts


def prop_palm():
    trunk = make_mat("trunk", (0.40, 0.28, 0.14), 0.02, 0.8)
    leaf = make_mat("leaf", (0.25, 0.48, 0.18), 0.02, 0.7)
    parts = [add_cyl("t", (0, 0, 0.7), 0.08, 1.4, trunk, 8)]
    for i in range(6):
        a = i * math.pi / 3
        parts.append(add_cube(f"l{i}", (math.cos(a) * 0.35, math.sin(a) * 0.35, 1.45), (0.55, 0.12, 0.04), leaf))
    return parts


def prop_tent():
    canvas = make_mat("tent", (0.55, 0.50, 0.32), 0.02, 0.85)
    pole = make_mat("pole", (0.35, 0.30, 0.22), 0.1, 0.6)
    parts = [
        add_cube("base", (0, 0, 0.05), (1.2, 0.9, 0.1), canvas),
        add_cube("roof", (0, 0, 0.55), (1.0, 0.7, 0.9), canvas),
        add_cyl("p", (0, 0, 0.9), 0.03, 0.4, pole, 6),
    ]
    return parts


def prop_rock(col=(0.45, 0.42, 0.38)):
    stone = make_mat("rock", col, 0.05, 0.9)
    parts = []
    for i, (x, y, z, s) in enumerate([(0, 0, 0.2, 0.5), (0.25, 0.1, 0.15, 0.35), (-0.2, -0.15, 0.18, 0.4)]):
        parts.append(add_cube(f"r{i}", (x, y, z), (s, s * 0.85, s * 0.7), stone))
    return parts


def prop_mast():
    metal = make_mat("mast", (0.35, 0.35, 0.32), 0.5, 0.4)
    red = make_mat("tip", (0.8, 0.12, 0.1), 0.2, 0.4)
    parts = [
        add_cyl("pole", (0, 0, 1.0), 0.04, 2.0, metal, 8),
        add_cube("base", (0, 0, 0.1), (0.35, 0.35, 0.2), metal),
        add_cube("tip", (0, 0, 2.05), (0.1, 0.1, 0.08), red),
    ]
    return parts


def prop_pine():
    trunk = make_mat("trunk", (0.32, 0.22, 0.12), 0.02, 0.8)
    needle = make_mat("needles", (0.18, 0.35, 0.22), 0.02, 0.75)
    parts = [add_cyl("t", (0, 0, 0.4), 0.07, 0.8, trunk, 8)]
    for i, h in enumerate([0.9, 1.2, 1.5]):
        s = 0.55 - i * 0.12
        parts.append(add_cube(f"n{i}", (0, 0, h), (s, s, 0.35), needle))
    return parts


def prop_igloo():
    snow = make_mat("snow", (0.90, 0.93, 0.96), 0.02, 0.55)
    parts = [add_cube("dome", (0, 0, 0.35), (0.8, 0.8, 0.7), snow)]
    parts.append(add_cube("door", (0, 0.45, 0.2), (0.28, 0.2, 0.4), snow))
    return parts


def prop_ice():
    ice = make_mat("ice", (0.75, 0.88, 0.95), 0.15, 0.25)
    parts = [add_cube("i", (0, 0, 0.4), (0.5, 0.35, 0.8), ice)]
    parts.append(add_cube("i2", (0.2, -0.1, 0.25), (0.3, 0.25, 0.5), ice))
    return parts


def prop_dish():
    metal = make_mat("dish", (0.75, 0.78, 0.82), 0.7, 0.3)
    parts = [
        add_cyl("pole", (0, 0, 0.4), 0.05, 0.8, metal, 8),
        add_cube("dish", (0, -0.15, 0.95), (0.7, 0.08, 0.7), metal),
        add_cube("tip", (0, -0.25, 0.95), (0.08, 0.15, 0.08), make_mat("red", (0.8, 0.15, 0.1), 0.2, 0.4)),
    ]
    return parts


def prop_tree(leaf_col=(0.22, 0.45, 0.18)):
    trunk = make_mat("trunk", (0.35, 0.22, 0.12), 0.02, 0.8)
    leaf = make_mat("leaf", leaf_col, 0.02, 0.7)
    parts = [add_cyl("t", (0, 0, 0.55), 0.08, 1.1, trunk, 8)]
    for i in range(5):
        a = i * 1.3
        parts.append(add_cube(f"l{i}", (math.cos(a) * 0.25, math.sin(a) * 0.25, 1.15 + (i % 2) * 0.15), (0.45, 0.45, 0.35), leaf))
    return parts


def prop_tree_pink():
    return prop_tree((0.92, 0.65, 0.75))


def prop_ruin():
    stone = make_mat("ruin", (0.55, 0.52, 0.42), 0.05, 0.85)
    parts = [
        add_cube("w1", (-0.3, 0, 0.4), (0.2, 0.6, 0.8), stone),
        add_cube("w2", (0.3, 0.1, 0.3), (0.2, 0.5, 0.6), stone),
        add_cube("top", (0, 0, 0.75), (0.7, 0.3, 0.15), stone),
    ]
    return parts


def prop_fern():
    leaf = make_mat("fern", (0.25, 0.5, 0.2), 0.02, 0.7)
    parts = []
    for i in range(4):
        a = i * math.pi / 2
        parts.append(add_cube(f"f{i}", (math.cos(a) * 0.15, math.sin(a) * 0.15, 0.25), (0.35, 0.08, 0.45), leaf))
    return parts


def prop_column():
    marble = make_mat("col", (0.85, 0.82, 0.75), 0.1, 0.45)
    parts = [
        add_cyl("shaft", (0, 0, 0.6), 0.12, 1.2, marble, 10),
        add_cube("base", (0, 0, 0.08), (0.32, 0.32, 0.16), marble),
        add_cube("cap", (0, 0, 1.25), (0.3, 0.3, 0.12), marble),
    ]
    return parts


def prop_barrier():
    conc = make_mat("conc", (0.55, 0.54, 0.50), 0.05, 0.9)
    parts = [add_cube("b", (0, 0, 0.25), (1.0, 0.35, 0.5), conc)]
    return parts


def prop_cone():
    orange = make_mat("cone", (0.90, 0.38, 0.10), 0.05, 0.6)
    white = make_mat("w", (0.92, 0.92, 0.92), 0.05, 0.5)
    parts = [
        add_cube("c0", (0, 0, 0.08), (0.28, 0.28, 0.16), orange),
        add_cube("c1", (0, 0, 0.28), (0.2, 0.2, 0.24), orange),
        add_cube("c2", (0, 0, 0.48), (0.14, 0.14, 0.16), white),
        add_cube("c3", (0, 0, 0.62), (0.1, 0.1, 0.12), orange),
    ]
    return parts


def prop_lamp(emissive=None):
    metal = make_mat("pole", (0.2, 0.2, 0.2), 0.5, 0.4)
    bulb_col = emissive or (0.95, 0.85, 0.55)
    bulb = make_mat("bulb", bulb_col, 0.1, 0.3, emission=bulb_col, emission_strength=2.0)
    parts = [
        add_cyl("pole", (0, 0, 0.7), 0.04, 1.4, metal, 8),
        add_cube("base", (0, 0, 0.05), (0.25, 0.25, 0.1), metal),
        add_cube("head", (0, 0, 1.45), (0.18, 0.18, 0.12), bulb),
    ]
    return parts


def prop_lamp_neon():
    return prop_lamp((0.15, 0.9, 1.0))


def prop_rubble():
    stone = make_mat("rub", (0.4, 0.38, 0.35), 0.05, 0.9)
    parts = []
    for i, (x, y, z, s) in enumerate([(0, 0, 0.12, 0.3), (0.2, 0.15, 0.1, 0.22), (-0.18, 0.1, 0.08, 0.2), (0.05, -0.2, 0.15, 0.25)]):
        parts.append(add_cube(f"r{i}", (x, y, z), (s, s, s * 0.7), stone))
    return parts


def prop_block():
    conc = make_mat("blk", (0.45, 0.45, 0.42), 0.1, 0.8)
    parts = [add_cube("b", (0, 0, 0.3), (0.6, 0.5, 0.6), conc)]
    return parts


def prop_dome():
    glass = make_mat("dome", (0.7, 0.85, 0.95), 0.2, 0.2, emission=(0.4, 0.6, 0.8), emission_strength=0.3)
    base = make_mat("base", (0.55, 0.55, 0.58), 0.4, 0.4)
    parts = [
        add_cube("base", (0, 0, 0.1), (0.7, 0.7, 0.2), base),
        add_cube("dome", (0, 0, 0.45), (0.6, 0.6, 0.5), glass),
    ]
    return parts


def prop_antenna():
    metal = make_mat("ant", (0.6, 0.62, 0.65), 0.7, 0.3)
    parts = [
        add_cyl("pole", (0, 0, 0.7), 0.03, 1.4, metal, 6),
        add_cube("dish", (0, -0.1, 1.3), (0.4, 0.05, 0.4), metal),
    ]
    return parts


def prop_spike():
    dark = make_mat("spk", (0.18, 0.14, 0.14), 0.1, 0.85)
    parts = [add_cube("s", (0, 0, 0.45), (0.18, 0.18, 0.9), dark)]
    return parts


def prop_crystal():
    cry = make_mat("cry", (1.0, 0.4, 0.12), 0.3, 0.25, emission=(1.0, 0.35, 0.08), emission_strength=1.5)
    parts = [add_cube("c", (0, 0, 0.35), (0.18, 0.18, 0.7), cry)]
    parts.append(add_cube("c2", (0.12, 0.05, 0.25), (0.12, 0.12, 0.5), cry))
    return parts


def prop_fence():
    metal = make_mat("fence", (0.25, 0.28, 0.22), 0.4, 0.5)
    parts = []
    for x in (-0.4, 0, 0.4):
        parts.append(add_cyl(f"p{x}", (x, 0, 0.4), 0.03, 0.8, metal, 6))
    parts.append(add_cube("bar", (0, 0, 0.55), (0.9, 0.04, 0.04), metal))
    parts.append(add_cube("bar2", (0, 0, 0.3), (0.9, 0.04, 0.04), metal))
    return parts


def prop_tower():
    metal = make_mat("tow", (0.3, 0.32, 0.28), 0.35, 0.5)
    parts = [
        add_cube("base", (0, 0, 0.15), (0.5, 0.5, 0.3), metal),
        add_cube("shaft", (0, 0, 0.7), (0.25, 0.25, 0.9), metal),
        add_cube("top", (0, 0, 1.2), (0.4, 0.4, 0.2), metal),
    ]
    return parts


def prop_lantern():
    wood = make_mat("wood", (0.4, 0.22, 0.12), 0.05, 0.7)
    glow = make_mat("glow", (1.0, 0.85, 0.5), 0.1, 0.3, emission=(1.0, 0.8, 0.4), emission_strength=2.5)
    parts = [
        add_cyl("pole", (0, 0, 0.5), 0.04, 1.0, wood, 6),
        add_cube("lan", (0, 0, 1.1), (0.2, 0.2, 0.25), glow),
    ]
    return parts


def prop_pyramid():
    neon = make_mat("pyr", (0.1, 0.05, 0.2), 0.2, 0.4, emission=(1.0, 0.15, 0.75), emission_strength=1.2)
    parts = [
        add_cube("p0", (0, 0, 0.2), (0.8, 0.8, 0.4), neon),
        add_cube("p1", (0, 0, 0.5), (0.55, 0.55, 0.35), neon),
        add_cube("p2", (0, 0, 0.75), (0.3, 0.3, 0.25), neon),
    ]
    return parts


def prop_candle():
    wax = make_mat("wax", (0.92, 0.88, 0.75), 0.02, 0.5)
    flame = make_mat("fl", (1.0, 0.7, 0.2), 0.0, 0.3, emission=(1.0, 0.6, 0.15), emission_strength=3.0)
    parts = [
        add_cyl("c", (0, 0, 0.2), 0.06, 0.4, wax, 8),
        add_cube("f", (0, 0, 0.45), (0.05, 0.05, 0.1), flame),
    ]
    return parts


def prop_snowman():
    snow = make_mat("snow", (0.92, 0.94, 0.97), 0.02, 0.55)
    parts = [
        add_cube("b", (0, 0, 0.25), (0.45, 0.45, 0.45), snow),
        add_cube("m", (0, 0, 0.6), (0.35, 0.35, 0.35), snow),
        add_cube("h", (0, 0, 0.88), (0.25, 0.25, 0.25), snow),
    ]
    return parts


PROP_BUILDERS = {
    "sandbag": prop_sandbag, "crate": prop_crate, "barrel": prop_barrel, "palm": prop_palm,
    "tent": prop_tent, "rock": prop_rock, "mast": prop_mast, "pine": prop_pine,
    "igloo": prop_igloo, "ice": prop_ice, "dish": prop_dish, "tree": prop_tree,
    "tree_pink": prop_tree_pink, "ruin": prop_ruin, "fern": prop_fern, "column": prop_column,
    "barrier": prop_barrier, "cone": prop_cone, "lamp": prop_lamp, "lamp_neon": prop_lamp_neon,
    "rubble": prop_rubble, "block": prop_block, "dome": prop_dome, "antenna": prop_antenna,
    "spike": prop_spike, "crystal": prop_crystal, "fence": prop_fence, "tower": prop_tower,
    "lantern": prop_lantern, "pyramid": prop_pyramid, "candle": prop_candle, "snowman": prop_snowman,
}


def build_prop_family(fam, names):
    """One GLB with all props of a family as separate root children (named)."""
    clear_scene()
    roots = []
    for i, n in enumerate(names):
        builder = PROP_BUILDERS.get(n)
        if not builder:
            continue
        parts = builder()
        obj = join_objs(parts, n, origin_bottom=True)
        bevel(obj, width=0.014, segments=2)
        bake_ao_preserving_materials(obj)
        for mat in obj.data.materials:
            if mat and mat.use_nodes:
                bsdf = mat.node_tree.nodes.get("Principled BSDF")
                if bsdf:
                    # keep emissive; set base white for VC
                    bsdf.inputs["Base Color"].default_value = (1, 1, 1, 1)
        # space them so they don't overlap in the blend (export as separate objects)
        obj.location.x = i * 3.0
        bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
        # re-zero: store offset in name empties — actually export each separately is cleaner
        roots.append(obj)

    # Re-export as ONE file with multiple meshes: reset each to origin via empty parents
    # Simpler: export the whole scene with objects named prop_<name>
    for obj in roots:
        # move back near origin along a line for the blend, but keep separate
        pass

    name = f"props_{fam}"
    blend_path = os.path.join(SRC, f"{name}.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    raw = os.path.join(EXPORT, f"{name}.glb")
    bpy.ops.object.select_all(action="SELECT")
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
    return {"name": name, "props": names, "bytes_raw": os.path.getsize(raw)}


# ---------- WAR ROOM ----------
def build_warroom():
    clear_scene()
    floor_a = make_mat("fl_a", (0.12, 0.14, 0.16), 0.15, 0.75)
    floor_b = make_mat("fl_b", (0.15, 0.17, 0.20), 0.15, 0.75)
    wall = make_mat("wall", (0.14, 0.15, 0.17), 0.1, 0.8)
    wall2 = make_mat("wall2", (0.18, 0.19, 0.22), 0.1, 0.75)
    beam = make_mat("beam", (0.16, 0.17, 0.19), 0.2, 0.7)
    table = make_mat("table", (0.10, 0.11, 0.13), 0.25, 0.55)
    rim = make_mat("trim", (0.28, 0.24, 0.16), 0.35, 0.45)
    console = make_mat("con", (0.16, 0.18, 0.20), 0.3, 0.5)
    screen = make_mat("scr", (0.05, 0.06, 0.07), 0.4, 0.4)
    gold = make_mat("gold", (0.85, 0.68, 0.28), 0.8, 0.3)

    parts = []
    # grated floor tiles
    for x in range(-11, 12):
        for z in range(-11, 12):
            m = floor_a if ((x + z) & 1) else floor_b
            parts.append(add_cube(f"f_{x}_{z}", (x, z, -0.5), (0.96, 0.96, 1.0), m))
    # three walls (back + sides); leave front open for camera
    for i in range(-11, 12):
        for y in range(0, 8):
            c = wall2 if (i % 3 == 0 or y == 0) else wall
            parts.append(add_cube(f"wb_{i}_{y}", (i, -11.5, y + 0.5), (1, 1, 1), c))
            parts.append(add_cube(f"wl_{i}_{y}", (-11.5, i, y + 0.5), (1, 1, 1), c))
            parts.append(add_cube(f"wr_{i}_{y}", (11.5, i, y + 0.5), (1, 1, 1), c))
    # ceiling beams
    for x in range(-11, 12, 3):
        parts.append(add_cube(f"bx_{x}", (x, 0, 8.2), (0.5, 23, 0.4), beam))
    for z in range(-11, 12, 4):
        parts.append(add_cube(f"bz_{z}", (0, z, 8.6), (23, 0.4, 0.3), beam))
    # command table (octagon-ish)
    for x in range(-4, 5):
        for z in range(-3, 4):
            if abs(x) + abs(z) > 6:
                continue
            is_rim = abs(x) == 4 or abs(z) == 3 or abs(x) + abs(z) == 6
            parts.append(add_cube(f"t_{x}_{z}", (x * 0.75, z * 0.75, 0.45), (0.72, 0.72, 0.9), rim if is_rim else table))
    # side consoles
    for s in (-1, 1):
        for zi, z in enumerate(range(-8, 9, 2)):
            parts.append(add_cube(f"con_{s}_{zi}", (s * 9.6, z, 0.55), (1.4, 1.8, 1.1), console))
            parts.append(add_cube(f"panel_{s}_{zi}", (s * 9.2, z, 1.25), (0.5, 1.6, 0.5), console))
    # wall screen frames (planes stay in code for live canvas)
    for x in (-6.5, 0, 6.5):
        parts.append(add_cube(f"sfr_{x}", (x, -11.05, 4.6), (5.9, 0.15, 3.45), screen))
        parts.append(add_cube(f"sfg_{x}", (x, -11.0, 4.6), (5.7, 0.05, 3.25), gold))

    # join in chunks to avoid blender memory blow — join all
    # Too many cubes: merge in batches
    print("warroom parts", len(parts))
    # Batch join
    batch = []
    objs = []
    for i, p in enumerate(parts):
        batch.append(p)
        if len(batch) >= 80 or i == len(parts) - 1:
            objs.append(join_objs(batch, f"wr_chunk_{len(objs)}", origin_bottom=False))
            batch = []
    final = join_objs(objs, "warroom", origin_bottom=False)
    # light bevel on warroom (large mesh)
    try:
        bevel(final, width=0.012, segments=1, angle=40)
    except Exception as e:
        print("bevel skip", e)
    bake_ao_preserving_materials(final)
    for mat in final.data.materials:
        if mat and mat.use_nodes:
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if bsdf:
                bsdf.inputs["Base Color"].default_value = (1, 1, 1, 1)
    return export_glb(final, "warroom")


def main():
    report = []
    print("=== board_tile ===")
    report.append(build_board_tile())
    print("=== board_frame ===")
    report.append(build_board_frame())
    print("=== board_slab ===")
    report.append(build_board_slab())
    print("=== board_corner ===")
    report.append(build_board_corner())
    for fam, names in PROP_FAMILIES.items():
        print(f"=== props_{fam} ===")
        report.append(build_prop_family(fam, names))
    print("=== warroom ===")
    report.append(build_warroom())
    with open(os.path.join(ROOT, "build_report_scene.json"), "w") as f:
        json.dump(report, f, indent=2)
    print("DONE", len(report))


if __name__ == "__main__":
    main()
