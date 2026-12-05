#!/usr/bin/env python3
"""Blender 5.3 RC: commander meshes on the game's 39-bone skeleton (one GLB per nation),
a commander chair, and a rigged war-room officer with idle/react actions.
Own models only. Headless: /opt/blender-5.3/blender -b -P build_commanders.py
Commander parts are named  <bone>__<slot>__<n>  ; the game binds each part rigidly to <bone>
and colours it by <slot> from the nation/outfit palette, so HQ outfits keep working.
"""
import bpy, bmesh, math, os, json
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
EXPORT = os.path.join(ROOT, "export"); SRC = os.path.join(ROOT, "source")
os.makedirs(EXPORT, exist_ok=True); os.makedirs(SRC, exist_ok=True)
RIG = json.load(open(os.path.join(HERE, "cmd_rig.json")))
BIND = RIG["bind"]; LOOKS = RIG["looks"]

def g2b(x, y, z):  # game (x right-left, y up, z forward) -> Blender (x, -z, y)
    return (x, -z, y)

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

MATS = {}
def mat(name, col=(1, 1, 1), metal=0.05, rough=0.7, emit=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = 1.5
    MATS[name] = m; return m

def box(name, c, s, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c)
    o = bpy.context.active_object; o.name = name; o.scale = s; o.rotation_euler = rot
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    o.data.materials.append(m); return o

def bevel(o, w):
    md = o.modifiers.new("b", "BEVEL"); md.width = w; md.segments = 2; md.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="b")

def ao(o):
    me = o.data
    while me.color_attributes: me.color_attributes.remove(me.color_attributes[0])
    a = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    base = [1, 1, 1]
    if me.materials and me.materials[0]:
        c = me.materials[0].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value; base = [c[0], c[1], c[2]]
    for p in me.polygons:
        n = p.normal; k = 0.8 + 0.2 * max(0, n.z); k *= 1 - 0.15 * max(0, -n.z)
        for li in p.loop_indices: a.data[li].color = (base[0] * k, base[1] * k, base[2] * k, 1)

CNT = [0]
def part(bone, slot, off, size, rot=(0, 0, 0)):
    """off/size in game metres relative to the bone bind position."""
    bx, by, bz = BIND[bone]
    c = g2b(bx + off[0], by + off[1], bz + off[2]); s = (size[0], size[2], size[1])
    CNT[0] += 1
    o = box(f"{bone}__{slot}__{CNT[0]}", c, s, mat(slot), (rot[0], -rot[2], rot[1]))
    bevel(o, min(size) * 0.22); ao(o); return o

def commander(nat):
    L = LOOKS[nat]; clear(); MATS.clear(); CNT[0] = 0
    part("hips", "tr", (0, 0, 0), (.32, .15, .25))
    part("spine", "jk", (0, .08, .01), (.34, .19, .24)); part("spine", "dark", (0, -.005, .01), (.35, .04, .25)); part("spine", "gold", (0, -.005, .13), (.045, .03, .012))
    part("chest", "jk", (0, .12, 0), (.40, .27, .25)); part("chest", "jk2", (0, .255, 0), (.15, .05, .15))
    part("chest", "jk2", (0, .09, .124), (.014, .2, .008))
    for k in range(3): part("chest", "gold", (0, .16 - k * .075, .128), (.016, .016, .01))
    for k in range(3): part("chest", f"rib{k}", (.045 + k * .027, .17, .124), (.026, .013, .008))
    for sd in (1, -1):
        part("chest", "jk2", (sd * .07, .115, .124), (.065, .024, .012)); part("chest", "jk2", (sd * .045, .215, .11), (.05, .075, .012), (-.35, 0, sd * .5))
    for sd, S in ((1, "L"), (-1, "R")):
        part("thigh" + S, "tr", (0, -.2, 0), (.14, .42, .15)); part("shin" + S, "tr", (0, -.2, 0), (.11, .42, .12))
        part("foot" + S, "dark", (0, -.04, .05), (.11, .07, .23))
        part("clav" + S, "jk2", (sd * .13, .03, -.01), (.13, .06, .13))
        part("upper" + S, "jk", (0, -.14, 0), (.1, .29, .1)); part("fore" + S, "jk", (0, -.11, 0), (.085, .23, .08))
        part("fore" + S, "jk2", (0, -.225, 0), (.09, .035, .085))
        part("hand" + S, "skin", (0, -.045, 0), (.07, .085, .035))
        part("idx" + S, "skin", (0, -.018, 0), (.018, .036, .018)); part("idx2" + S, "skin", (0, -.015, 0), (.016, .028, .016))
        part("fing" + S, "skin", (-sd * .01, -.018, 0), (.04, .036, .018)); part("fing2" + S, "skin", (-sd * .01, -.015, 0), (.036, .028, .016))
        part("thumb" + S, "skin", (sd * .012, -.018, .004), (.018, .03, .018))
        part("eye" + S, "white", (0, 0, .011), (.028, .02, .008)); part("eye" + S, "iris", (0, 0, .015), (.012, .014, .006))
        part("lid" + S, "skin", (0, .012, .008), (.032, .01, .014)); part("brow" + S, "brow", (0, 0, 0), (.036, .01, .012))
        part("mc" + S, "lip", (0, 0, .004), (.008, .005, .006))
        part("head", "skin", (sd * .102, .085, -.005), (.02, .045, .035))
        if L["shades"]: part("head", "lens", (sd * .035, .088, .104), (.036, .022, .008))
        if L["glasses"]: part("head", "lens", (sd * .035, .087, .103), (.036, .026, .006))
    part("neck", "skin", (0, .04, 0), (.09, .11, .09))
    part("head", "skin", (0, .1, 0), (.19, .22, .2)); part("head", "skin", (0, .074, .105), (.03, .045, .03))
    part("jaw", "skin", (0, -.005, .012), (.15, .06, .14)); part("jaw", "lip", (0, .006, .083), (.05, .009, .008))
    if L["beard"]: part("jaw", "beard", (0, -.02, .03), (.16, .08, .13)); part("head", "beard", (0, .055, .102), (.07, .015, .012))
    if L["mus"]: part("head", "mus", (0, .056, .103), (.07, .016, .012))
    h = L["hat"]
    if h == "patrol": part("head", "hatC", (0, .19, -.004), (.2, .08, .2)); part("head", "jk2", (0, .152, .1), (.14, .01, .07))
    elif h == "beret": part("head", "hatC", (.01, .2, -.006), (.22, .05, .22), (0, 0, .2)); part("head", "gold", (-.05, .2, .1), (.02, .024, .008))
    elif h == "peaked":
        w = .3 if L["big"] else .25
        part("head", "hatC", (0, .215, 0), (w, .07, w)); part("head", "band", (0, .175, 0), (.21, .035, .21))
        part("head", "dark", (0, .158, .1), (.18, .012, .08)); part("head", "gold", (0, .185, .108), (.026, .026, .01))
    else: part("head", "hair", (0, .2, -.01), (.2, .05, .2))
    if h != "patrol" and h != "peaked": part("head", "hair", (0, .14, -.09), (.2, .1, .04))
    out = os.path.join(EXPORT, f"cmd_{nat}.glb")
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SRC, f"cmd_{nat}.blend"))
    bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_vertex_color="NAME", export_vertex_color_name="Col", export_all_vertex_colors=False, export_yup=True, export_apply=True)
    return {"name": f"cmd_{nat}", "parts": CNT[0], "bytes_raw": os.path.getsize(out)}

def chair():
    """Same layout as Cmd.mkChair (k=1): seat, back, top rail, legs, arm rests. Slots seat/frame are tinted in game."""
    clear(); MATS.clear()
    seat, frame = mat("seat"), mat("frame", metal=0.2, rough=0.6)
    def add(x, y, z, w, h, d, m, n):
        o = box(n, g2b(x, y, z), (w, d, h), m); bevel(o, min(w, h, d) * 0.25); ao(o)
    add(0, -.03, .01, .52, .06, .42, seat, "seat_pan"); add(0, .02, .03, .48, .03, .38, seat, "seat_cushion")
    add(0, .34, -.19, .52, .62, .06, seat, "back"); add(0, .36, -.16, .44, .5, .02, seat, "back_pad")
    add(0, .64, -.19, .56, .06, .08, frame, "rail")
    for x in (-.23, .23):
        for z in (-.16, .19): add(x, -.27, z, .05, .45, .05, frame, f"leg{x}{z}")
    for x in (-.27, .27): add(x, .17, 0, .05, .04, .36, frame, f"arm{x}"); add(x, .07, .14, .04, .16, .04, frame, f"armpost{x}")
    for x in (-.2, 0, .2): add(x, .62, -.15, .03, .03, .03, mat("stud", (.85, .68, .28), .85, .3), f"stud{x}")
    out = os.path.join(EXPORT, "cmd_chair.glb")
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SRC, "cmd_chair.blend"))
    bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_vertex_color="NAME", export_vertex_color_name="Col", export_all_vertex_colors=False, export_yup=True, export_apply=True)
    return {"name": "cmd_chair", "bytes_raw": os.path.getsize(out)}

def officer():
    """Rigged war-room officer (~2.05 m): armature + rigid vertex groups + actions idle / react."""
    clear(); MATS.clear()
    u, sk, bt, cap = mat("uniform", (.16, .23, .3), .2, .65), mat("skin", (.77, .66, .51), .02, .6), mat("boot", (.1, .1, .1), .1, .8), mat("cap", (.14, .2, .27), .2, .6)
    gold, scr = mat("gold", (.85, .68, .28), .85, .3), mat("tablet", (.05, .3, .4), .3, .3, emit=(.2, .8, 1))
    bpy.ops.object.armature_add(location=(0, 0, 0)); arm = bpy.context.active_object; arm.name = "OfficerRig"
    bpy.ops.object.mode_set(mode="EDIT"); eb = arm.data.edit_bones; r = eb[0]; r.name = "root"; r.head = (0, 0, 0); r.tail = (0, 0, .3)
    def bone(n, h, t, p):
        b = eb.new(n); b.head = h; b.tail = t; b.parent = eb[p]; return b
    bone("spine", (0, 0, .95), (0, 0, 1.3), "root"); bone("head", (0, 0, 1.45), (0, 0, 1.75), "spine")
    bone("armL", (.2, 0, 1.3), (.2, 0, .85), "spine"); bone("armR", (-.2, 0, 1.3), (-.2, 0, .85), "spine")
    bone("legL", (.08, 0, .9), (.08, 0, .05), "root"); bone("legR", (-.08, 0, .9), (-.08, 0, .05), "root")
    bpy.ops.object.mode_set(mode="OBJECT")
    parts = []
    def P(n, c, s, m, g):
        o = box(n, c, s, m); bevel(o, min(s) * .2); ao(o); vg = o.vertex_groups.new(name=g); vg.add(list(range(len(o.data.vertices))), 1.0, "REPLACE"); parts.append(o)
    for sd, g in ((1, "legL"), (-1, "legR")): P("leg" + g, (sd * .08, 0, .47), (.13, .15, .86), u, g); P("boot" + g, (sd * .08, -.04, .06), (.14, .24, .12), bt, g)
    P("torso", (0, 0, 1.12), (.38, .24, .56), u, "spine"); P("belt", (0, 0, .9), (.4, .26, .06), bt, "spine"); P("badge", (.1, -.125, 1.28), (.05, .01, .05), gold, "spine")
    for sd, g in ((1, "armL"), (-1, "armR")):
        P("arm" + g, (sd * .25, 0, 1.08), (.11, .12, .48), u, g); P("hand" + g, (sd * .25, 0, .8), (.09, .09, .1), sk, g)
    P("tablet", (-.25, -.12, .86), (.16, .02, .22), scr, "armR")
    P("neck", (0, 0, 1.45), (.12, .12, .1), sk, "head"); P("headbox", (0, 0, 1.62), (.3, .3, .3), sk, "head")
    P("cap", (0, 0, 1.8), (.34, .34, .1), cap, "head"); P("visor", (0, -.2, 1.76), (.3, .12, .03), bt, "head")
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); body = bpy.context.active_object; body.name = "Officer"
    mdf = body.modifiers.new("arm", "ARMATURE"); mdf.object = arm; body.parent = arm
    # actions
    arm.animation_data_create()
    def act(name, keys):
        a = bpy.data.actions.new(name); arm.animation_data.action = a
        for f, poses in keys:
            for bn, rot in poses.items():
                pb = arm.pose.bones[bn]; pb.rotation_mode = "XYZ"; pb.rotation_euler = rot; pb.keyframe_insert("rotation_euler", frame=f)
        a.use_fake_user = True
        tr = arm.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, int(keys[0][0]), a)
        arm.animation_data.action = None
    z = (0, 0, 0)
    act("idle", [(1, {"spine": z, "head": (0, 0, -.25), "armR": (.35, 0, 0), "armL": z}),
                 (40, {"spine": (.04, 0, 0), "head": (0, 0, .25), "armR": (.45, 0, 0), "armL": (.05, 0, 0)}),
                 (80, {"spine": z, "head": (0, 0, -.25), "armR": (.35, 0, 0), "armL": z})])
    act("react", [(1, {"spine": z, "head": z, "armR": (.35, 0, 0), "armL": z}),
                  (10, {"spine": (-.12, 0, 0), "head": (-.3, 0, 0), "armR": (1.6, 0, .2), "armL": (2.4, 0, -.3)}),
                  (25, {"spine": (-.08, 0, 0), "head": (-.2, 0, .3), "armR": (1.3, 0, .2), "armL": (2.6, 0, -.3)}),
                  (45, {"spine": z, "head": z, "armR": (.35, 0, 0), "armL": z})])
    out = os.path.join(EXPORT, "officer.glb")
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SRC, "officer.blend"))
    bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_vertex_color="NAME", export_vertex_color_name="Col", export_all_vertex_colors=False,
                              export_yup=True, export_animations=True, export_animation_mode="NLA_TRACKS", export_skins=True)
    return {"name": "officer", "bytes_raw": os.path.getsize(out)}

rep = [commander(n) for n in LOOKS] + [chair(), officer()]
json.dump(rep, open(os.path.join(ROOT, "build_report_commanders.json"), "w"), indent=1)
print("DONE", len(rep))
