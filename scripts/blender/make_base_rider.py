"""Neutral adult base body + rig (MPFB2), seated on the proxy bike, with a one-revolution Pedal clip.

blender -b --python-exit-code 1 --python scripts/blender/make_base_rider.py
Needs the MPFB extension enabled (so no --factory-startup) and the MakeHuman system asset pack installed.
Writes assets/source/rider_base.blend (full mesh, 53 bones) and
assets/glb/_test/rider_base.glb (decimated, finger bones merged), then reimports and checks it.
No face photo or likeness is used.
"""
import json
import math
import os
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from bl_ext.blender_org.mpfb.services.humanservice import HumanService
from bl_ext.blender_org.mpfb.services.targetservice import TargetService

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from export_glb import export

ROOT = Path(__file__).resolve().parents[2]
BLEND = ROOT / "assets/source/rider_base.blend"
GLB = ROOT / "assets/glb/_test/rider_base.glb"
FRAMES = 30  # one crank revolution at 30 fps
WEB_TRIS = 7900
HEIGHT_M, HEIGHT_MACRO = 1.69, 0.5232  # found by sweeping; MPFB ignores changes under ~0.015 from 0.5
ASSETS = Path(os.path.expanduser("~/Library/Application Support/Blender/5.2/extensions/.user/blender_org/mpfb/data")
              if sys.platform == "darwin" else os.environ.get("MPFB_DATA", ""))
PROXIES = ("male1591", "female1605", "proxy741")
WEB_MESH = "decimate"  # chosen from the printed comparison
FINGERS = ("thumb_", "index_", "middle_", "ring_", "pinky_")

# Contact points from docs/ASSET_PIPELINE.md, in Blender space (nose +Y, left -X).
HIP = Vector((0, -0.28, 1.02))  # candidate; the web app still uses 0.92
CRANK, CRANK_R, PEDAL_X = Vector((0, -0.1, 0.34)), 0.17, 0.16
GRIP = Vector((0.24, 0.5, 1.0))


def update():
    bpy.context.view_layer.update()


def build_body(proxies=()):
    macro = TargetService.get_default_macro_info_dict()
    macro.update(gender=0.6, cupsize=0.2, height=HEIGHT_MACRO)  # age 0.5 = young adult (~25)
    body = HumanService.create_human(macro_detail_dict=macro)
    rig = HumanService.add_builtin_rig(body, "game_engine")
    # proxies reference basemesh vertex indices, so fit them before helpers are deleted
    low = {}
    for name in proxies:
        before = set(bpy.data.objects)
        HumanService.add_mhclo_asset(str(ASSETS / f"proxymeshes/{name}/{name}.proxy"), body, asset_type="Proxymeshes",
                                     subdiv_levels=0, material_type="NONE")
        low[name], = set(bpy.data.objects) - before
    for o in (body, *low.values()):
        for m in list(o.modifiers):
            if m.type not in ("ARMATURE", "MASK"):
                o.modifiers.remove(m)
    rig.rotation_euler.z = math.pi  # MPFB faces -Y; the project faces +Y
    update()
    bpy.ops.object.select_all(action="DESELECT")
    for o in (body, rig, *low.values()):
        o.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    TargetService.bake_targets(body)
    keep = body.vertex_groups["body"].index
    drop = {v.index for v in body.data.vertices if not any(g.group == keep and g.weight > 0.5 for g in v.groups)}
    for m in [m for m in body.modifiers if m.type == "MASK"]:
        body.modifiers.remove(m)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="DESELECT")
    bpy.ops.object.mode_set(mode="OBJECT")
    for i in drop:
        body.data.vertices[i].select = True
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.delete(type="VERT")
    bpy.ops.object.mode_set(mode="OBJECT")
    body.name = body.data.name = "Rider_Body"
    rig.name = rig.data.name = "Rider_Rig"
    paint(body, rig)
    for name, o in low.items():
        for m in [m for m in o.modifiers if m.type == "MASK"]:
            o.modifiers.remove(m)
        paint(o, rig)
        o.name = name
    return body, rig, low


def paint(body, rig):
    # flat mannequin colours; the dark "base suit" keeps the placeholder clothed
    body.data.materials.clear()
    for name, rgb in (("Skin_Neutral", (0.45, 0.36, 0.31)), ("Base_Suit", (0.05, 0.055, 0.065))):
        if name in bpy.data.materials:
            body.data.materials.append(bpy.data.materials[name])
            continue
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        bsdf.inputs["Base Color"].default_value = (*rgb, 1)
        bsdf.inputs["Roughness"].default_value = 0.9
        mat.diffuse_color = (*rgb, 1)
        body.data.materials.append(mat)
    groups = {g.index: g.name for g in body.vertex_groups}
    suit_bones = ("pelvis", "spine_", "clavicle_", "thigh_")
    for poly in body.data.polygons:
        owners = [max(body.data.vertices[i].groups, key=lambda g: g.weight if groups[g.group] in rig.data.bones else 0)
                  for i in poly.vertices]
        poly.material_index = int(sum(groups[g.group].startswith(suit_bones) for g in owners) * 2 > len(owners))


def turn(rig, name, angle):
    """Rotate a pose bone about the world X axis through its head."""
    pb = rig.pose.bones[name]
    h = pb.head.copy()
    pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(angle, 4, "X") @ Matrix.Translation(-h) @ pb.matrix
    update()


def aim(rig, name, direction):
    pb = rig.pose.bones[name]
    h = pb.head.copy()
    q = (pb.tail - pb.head).rotation_difference(direction)
    pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ pb.matrix
    update()


def two_bone(rig, upper, lower, target, pole):
    a = rig.pose.bones[upper].head.copy()
    l1, l2 = rig.data.bones[upper].length, rig.data.bones[lower].length
    d = min((target - a).length, (l1 + l2) * 0.999)
    u = (target - a).normalized()
    x = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    v = (pole - u * pole.dot(u)).normalized()
    mid = a + u * x + v * math.sqrt(max(l1 * l1 - x * x, 0))
    aim(rig, upper, mid - a)
    aim(rig, lower, target - rig.pose.bones[lower].head)


def pose_torso(rig, lean):
    for pb in rig.pose.bones:
        pb.matrix_basis = Matrix()
    update()
    pelvis = rig.pose.bones["pelvis"]
    hips = (rig.data.bones["thigh_l"].head_local + rig.data.bones["thigh_r"].head_local) / 2
    pelvis.matrix = (Matrix.Translation(HIP) @ Matrix.Rotation(-lean * 0.45, 4, "X")
                     @ Matrix.Translation(-hips) @ pelvis.bone.matrix_local)
    update()
    for name, share in (("spine_01", 0.2), ("spine_02", 0.2), ("spine_03", 0.15), ("neck_01", -0.45), ("head", -0.3)):
        turn(rig, name, -lean * share)


HAND_DIR = Vector((0, 1, -0.35)).normalized()


def wrist_target(sx):
    return Vector((GRIP.x * sx, GRIP.y, GRIP.z + 0.025)) - HAND_DIR * 0.075


def solve_lean(rig):
    """Forward lean at which the elbows are slightly bent when holding the grips."""
    arm = rig.data.bones["upperarm_l"].length + rig.data.bones["lowerarm_l"].length
    best = None
    for deg in range(20, 71):
        pose_torso(rig, math.radians(deg))
        err = abs((wrist_target(-1) - rig.pose.bones["upperarm_l"].head).length - arm * 0.96)
        if best is None or err < best[0]:
            best = (err, deg)
    return best[1]


def pedal_pos(side, angle):
    """Same circle as src/scene/Rider.tsx: angle 0 = left pedal back, right pedal front."""
    a = angle if side == "l" else angle + math.pi
    return Vector((PEDAL_X * (-1 if side == "l" else 1),
                   CRANK.y - math.cos(a) * CRANK_R, CRANK.z - math.sin(a) * CRANK_R))


def interior(rig, upper, lower):
    a, b = rig.pose.bones[upper], rig.pose.bones[lower]
    return math.degrees((a.head - b.head).angle(b.tail - b.head))


def pose_limbs(rig, angle, stats):
    rest = rig.data.bones
    for side, sx in (("l", -1), ("r", 1)):
        pedal = pedal_pos(side, angle)
        ankle = pedal + Vector((0, -0.12, 0.085))
        two_bone(rig, f"thigh_{side}", f"calf_{side}", ankle, Vector((sx * 0.05, 1, 0)))
        aim(rig, f"foot_{side}", rest[f"foot_{side}"].tail_local - rest[f"foot_{side}"].head_local)
        two_bone(rig, f"upperarm_{side}", f"lowerarm_{side}", wrist_target(sx), Vector((sx * 0.6, -0.2, -1)))
        aim(rig, f"hand_{side}", HAND_DIR)
        stats["ankle_err"] = max(stats["ankle_err"], (rig.pose.bones[f"foot_{side}"].head - ankle).length)
        stats["wrist_err"] = max(stats["wrist_err"], (rig.pose.bones[f"hand_{side}"].head - wrist_target(sx)).length)
        stats["knee"].append(interior(rig, f"thigh_{side}", f"calf_{side}"))
        stats["elbow"].append(interior(rig, f"upperarm_{side}", f"lowerarm_{side}"))


def animate(rig):
    lean = solve_lean(rig)
    pose_torso(rig, math.radians(lean))
    stats = {"lean_deg": lean, "ankle_err": 0, "wrist_err": 0, "knee": [], "elbow": []}
    ad = rig.animation_data_create()
    action = bpy.data.actions.new("Pedal")
    ad.action = action
    for pb in rig.pose.bones:
        pb.rotation_mode = "QUATERNION"
    previous = {}
    for f in range(FRAMES + 1):
        pose_limbs(rig, -2 * math.pi * (f % FRAMES) / FRAMES, stats)
        for pb in rig.pose.bones:
            q = pb.rotation_quaternion.copy()
            if pb.name in previous:
                q.make_compatible(previous[pb.name])
                pb.rotation_quaternion = q
            previous[pb.name] = q
            pb.keyframe_insert("rotation_quaternion", frame=f)
        rig.pose.bones["pelvis"].keyframe_insert("location", frame=f)
    ad.action = None
    track = ad.nla_tracks.new()
    track.name = "Pedal"
    track.strips.new("Pedal", 0, action)
    bpy.context.scene.frame_set(0)
    s = rig.pose.bones["upperarm_l"].head
    stats["knee"] = (round(min(stats["knee"])), round(max(stats["knee"])))
    stats["elbow"] = (round(min(stats["elbow"])), round(max(stats["elbow"])))
    stats["shoulder_yz"] = (round(s.y, 3), round(s.z, 3))
    stats["ankle_err"], stats["wrist_err"] = round(stats["ankle_err"], 4), round(stats["wrist_err"], 4)
    return stats


def add_bike_reference(seat_top):
    """Proxy bike for looking at the pose; never exported with the rider."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ROOT / "assets/glb/_test/proxy.glb"))
    new = set(bpy.data.objects) - before
    col = bpy.data.collections.new("Bike_Ref (do not export)")
    bpy.context.scene.collection.children.link(col)
    for o in list(new):
        if o.type == "ARMATURE" or o.name.startswith(("Mannequin", "Icosphere")):
            new.remove(o)
            bpy.data.objects.remove(o)
    for o in new:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
    for name, a, b in (("Ref_Bar", (-0.28, 0.5, 1.0), (0.28, 0.5, 1.0)), ("Ref_Saddle", (0, -0.4, seat_top - 0.02), (0, -0.2, seat_top - 0.02)),
                       ("Ref_SeatTube", (0, -0.1, 0.34), (0, -0.3, seat_top - 0.02)), ("Ref_HeadTube", (0, 0.62, 0.36), (0, 0.5, 1.0))):
        a, b = Vector(a), Vector(b)
        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.02, depth=(b - a).length, location=(a + b) / 2,
                                            rotation=(b - a).to_track_quat("Z", "Y").to_euler())
        o = bpy.context.object
        o.name = name
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
    bpy.context.scene.frame_set(0)
    return col


def triangles(o):
    o.data.calc_loop_triangles()
    return len(o.data.loop_triangles)


def merge_fingers(body, rig):
    """Merge finger weights into the hands and drop non-bone vertex groups."""
    for side in "lr":
        hand = body.vertex_groups[f"hand_{side}"]
        fingers = {g.index for g in body.vertex_groups if g.name.startswith(FINGERS) and g.name.endswith("_" + side)}
        for v in body.data.vertices:
            w = sum(g.weight for g in v.groups if g.group in fingers)
            if w:
                hand.add([v.index], w, "ADD")
    for g in [g for g in body.vertex_groups if g.name not in rig.data.bones or g.name.startswith(FINGERS)]:
        body.vertex_groups.remove(g)


def drop_finger_bones(rig):
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    for b in [b for b in rig.data.edit_bones if b.name.startswith(FINGERS)]:
        rig.data.edit_bones.remove(b)
    bpy.ops.object.mode_set(mode="OBJECT")


def decimate(body, tris):
    bpy.context.view_layer.objects.active = body
    mod = body.modifiers.new("Decimate", "DECIMATE")
    mod.ratio = tris / triangles(body)
    bpy.ops.object.modifier_move_to_index(modifier=mod.name, index=0)
    bpy.ops.object.modifier_apply(modifier=mod.name)


def surface(o):
    """Posed world-space vertices and triangles."""
    ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = ev.to_mesh()
    me.calc_loop_triangles()
    return ([ev.matrix_world @ v.co for v in me.vertices], [tuple(t.vertices) for t in me.loop_triangles])


JOINTS = {"knee": "calf_", "hip": "thigh_", "elbow": "lowerarm_", "shoulder": "upperarm_"}


def deviation(full, low, rig, frames):
    """mm from the full mesh surface to the low mesh surface, within 10 cm of each joint: (p95, max)."""
    found = {j: [] for j in JOINTS}
    for f in frames:
        bpy.context.scene.frame_set(f)
        update()
        tree = BVHTree.FromPolygons(*surface(low))
        verts = surface(full)[0]
        for joint, bone in JOINTS.items():
            centres = [rig.pose.bones[bone + side].head.copy() for side in "lr"]
            found[joint] += [tree.find_nearest(v)[3] * 1000 for v in verts if any((v - c).length < 0.1 for c in centres)]
    return {j: (round(sorted(d)[int(len(d) * 0.95)], 1), round(max(d), 1)) for j, d in found.items()}


def seat_height(body, rig):
    """Lowest pelvis-weighted point over the saddle, across the crank turn (thighs pass beside it)."""
    groups = {g.index: g.name for g in body.vertex_groups}
    own = [v.index for v in body.data.vertices if groups[max(
        (g for g in v.groups if groups[g.group] in rig.data.bones), key=lambda g: g.weight).group] == "pelvis"]
    low = []
    for f in range(FRAMES):
        bpy.context.scene.frame_set(f)
        update()
        pts = surface(body)[0]
        low.append(min(pts[i].z for i in own if abs(pts[i].x) < 0.04 and -0.36 < pts[i].y < -0.24))
    bpy.context.scene.frame_set(0)
    return round(min(low), 3)


def bounds(o, frame):
    bpy.context.scene.frame_set(frame)
    update()
    ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = ev.to_mesh()
    pts = [ev.matrix_world @ v.co for v in me.vertices]
    return [f(p[i] for p in pts) for f in (min, max) for i in range(3)]


def read_gltf(path):
    data = path.read_bytes()
    return json.loads(data[20:20 + struct.unpack_from("<I", data, 12)[0]])


def main():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    bpy.context.scene.render.fps = FRAMES
    bpy.context.scene.frame_start, bpy.context.scene.frame_end = 0, FRAMES - 1
    body, rig, low = build_body(PROXIES)
    full = {"tris": triangles(body), "verts": len(body.data.vertices), "bones": len(rig.data.bones),
            "height_m": round(max(v.co.z for v in body.data.vertices) - min(v.co.z for v in body.data.vertices), 3)}
    stats = animate(rig)
    full["height_m"] = round(full["height_m"], 3)
    assert abs(full["height_m"] - HEIGHT_M) < 0.003, full
    stats["seat_contact_z"] = seat_height(body, rig)

    col = add_bike_reference(stats["seat_contact_z"])
    images = [i.name for i in bpy.data.images if i.name not in ("Render Result", "Viewer Node")]
    assert not images, images
    for o in low.values():
        o.hide_set(True)
        o.hide_render = True
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND), compress=True)

    for o in list(col.objects):
        bpy.data.objects.remove(o)
    for o in low.values():
        o.hide_set(False)
        o.hide_render = False
    # compare candidate meshes against the full mesh before anything is merged
    dec = body.copy()
    dec.data = body.data.copy()
    dec.name = "decimate"
    bpy.context.scene.collection.objects.link(dec)
    decimate(dec, WEB_TRIS)
    candidates = {"decimate": dec, **low}
    for o in candidates.values():
        merge_fingers(o, rig)
    drop_finger_bones(rig)
    compare = {name: {"tris": triangles(o), "posed": deviation(body, o, rig, range(0, FRAMES, 3))}
               for name, o in candidates.items()}
    for pb in rig.pose.bones:
        pb.matrix_basis = Matrix()
    rig.animation_data.use_nla = False
    for name, o in candidates.items():
        compare[name]["rest"] = deviation(body, o, rig, [0])
    rig.animation_data.use_nla = True
    chosen = candidates.pop(WEB_MESH)
    for o in (body, *candidates.values()):
        bpy.data.objects.remove(o)
    body = chosen
    body.name = body.data.name = "Rider_Body"
    web = {"mesh": WEB_MESH, "tris": triangles(body), "bones": len(rig.data.bones)}
    before = {f: bounds(body, f) for f in (0, 8, 15, 23)}
    bpy.context.scene.frame_set(0)
    export(GLB)

    g = read_gltf(GLB)
    assert [a["name"] for a in g["animations"]] == ["Pedal"]
    times = [g["accessors"][s["input"]] for s in g["animations"][0]["samplers"]]
    assert min(t["min"][0] for t in times) == 0 and abs(max(t["max"][0] for t in times) - 1) < 1e-4  # one rev = 1 s
    assert len(g["skins"]) == 1 and len(g["skins"][0]["joints"]) == web["bones"], len(g["skins"][0]["joints"])
    assert not g.get("images")
    web["glb_bytes"] = GLB.stat().st_size

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = FRAMES
    assert bpy.ops.import_scene.gltf(filepath=str(GLB)) == {"FINISHED"}
    body2 = bpy.data.objects["Rider_Body"]
    rig2 = body2.find_armature()
    assert triangles(body2) == web["tris"] and len(rig2.data.bones) == web["bones"]
    drift = max(abs(a - b) for f, box in before.items() for a, b in zip(box, bounds(body2, f)))
    assert drift < 0.002, drift
    web["reimport_drift_mm"] = round(drift * 1000, 3)
    print("RESULT", json.dumps({"full": full, "pose": stats, "compare": compare, "web": web, "blend_bytes": BLEND.stat().st_size}))


if __name__ == "__main__":
    main()
