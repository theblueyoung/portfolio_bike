"""Build a proxy bike + mannequin, export GLB, check it in glTF space, reimport, compare.

blender -b --factory-startup --python-exit-code 1 --python scripts/blender/test_roundtrip.py
This is a pipeline test, not a character design. Dimensions follow src/scene/Rider.tsx.
"""
import json
import math
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
sys.dont_write_bytecode = True
from export_glb import export

ROOT = Path(__file__).resolve().parents[2]
BLEND = ROOT / "assets/source/_test/proxy.blend"
GLB = ROOT / "assets/glb/_test/proxy.glb"
FPS = 30  # one crank revolution = 30 frames = 1.0 s


def obj(name, parent=None, at=(0, 0, 0)):
    """Name the primitive just added and place its origin at `at` (world space)."""
    o = bpy.context.object
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    o.name = o.data.name = name
    o.location = Vector(at) - (parent.matrix_world.translation if parent else Vector())
    o.parent = parent
    bpy.context.view_layer.update()
    return o


def empty(name):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    return o


def build():
    bike = empty("Bike_Root")  # origin: ground, midway between the axles
    for name, y in (("Wheel_F", 0.62), ("Wheel_R", -0.62)):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.33, minor_radius=0.03,
                                         major_segments=24, minor_segments=6,
                                         rotation=(0, math.pi / 2, 0))
        obj(name, bike, (0, y, 0.36))
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.04, depth=0.3, rotation=(0, math.pi / 2, 0))
    crank = obj("Crank", bike, (0, -0.1, 0.34))
    for name, x, y in (("Pedal_L", -0.16, -0.27), ("Pedal_R", 0.16, 0.07)):  # rest: left back, right front
        bpy.ops.mesh.primitive_cube_add(size=1, scale=(0.12, 0.2, 0.03))
        obj(name, crank, (x, y, 0.34))

    rig = bpy.data.objects.new("Rider_Rig", bpy.data.armatures.new("Rider_Rig"))
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    hips = rig.data.edit_bones.new("Hips")
    hips.head, hips.tail = (0, -0.28, 0.92), (0, -0.05, 1.15)
    spine = rig.data.edit_bones.new("Spine")
    spine.head, spine.tail, spine.parent = hips.tail, (0, 0.15, 1.45), hips
    bpy.ops.object.mode_set(mode="OBJECT")

    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.13, depth=0.6, location=(0, -0.07, 1.18))
    body = bpy.context.object
    body.name = body.data.name = "Mannequin"
    bpy.ops.object.transform_apply(location=True)
    for bone, keep in (("Hips", lambda v: v.co.z < 1.18), ("Spine", lambda v: v.co.z >= 1.18)):
        body.vertex_groups.new(name=bone).add([v.index for v in body.data.vertices if keep(v)], 1.0, "REPLACE")
    body.parent = rig
    body.modifiers.new("Armature", "ARMATURE").object = rig

    ad = rig.animation_data_create()
    bone = rig.pose.bones["Spine"]
    bone.rotation_mode = "XYZ"
    for clip, amp in (("Idle", 0.02), ("Pedal", 0.08)):
        action = bpy.data.actions.new(clip)
        ad.action = action
        for frame, v in ((0, 0.0), (FPS // 4, amp), (FPS * 3 // 4, -amp), (FPS, 0.0)):
            bone.rotation_euler.z = v
            bone.keyframe_insert("rotation_euler", frame=frame)
        ad.action = None
        ad.nla_tracks.new().name = clip
        ad.nla_tracks[clip].strips.new(clip, 0, action)
    bone.rotation_euler.z = 0


MESHES = ("Wheel_F", "Wheel_R", "Crank", "Pedal_L", "Pedal_R", "Mannequin")


def snapshot():
    """World-space bounding box per mesh and total triangle count."""
    bpy.context.scene.frame_set(0)
    boxes, tris = {}, 0
    for name in MESHES:
        o = bpy.data.objects[name]
        pts = [o.matrix_world @ v.co for v in o.data.vertices]
        boxes[name] = [f(p[i] for p in pts) for f in (min, max) for i in range(3)]
        o.data.calc_loop_triangles()
        tris += len(o.data.loop_triangles)
    return boxes, tris


def check_gltf():
    data = GLB.read_bytes()
    assert data[:4] == b"glTF"
    length = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20:20 + length])
    nodes = {n["name"]: n for n in g["nodes"]}
    assert {"Bike_Root", "Rider_Rig", "Hips", "Spine", *MESHES} <= set(nodes), sorted(nodes)
    for name, z in (("Wheel_F", -0.62), ("Wheel_R", 0.62)):  # glTF: Y up, forward -Z
        t = nodes[name]["translation"]
        assert math.dist(t, (0, 0.36, z)) < 1e-4, (name, t)
    for n in g["nodes"]:
        assert all(abs(s - 1) < 1e-4 for s in n.get("scale", (1, 1, 1))), n["name"]
    clips = sorted(a["name"] for a in g["animations"])
    assert clips == ["Idle", "Pedal"], clips
    assert len(g["skins"]) == 1
    for a in g["animations"]:
        times = [g["accessors"][s["input"]] for s in a["samplers"]]
        assert min(x["min"][0] for x in times) == 0 and abs(max(x["max"][0] for x in times) - 1) < 1e-4, a["name"]


bpy.context.scene.render.fps = FPS
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
build()
before, tris = snapshot()
BLEND.parent.mkdir(parents=True, exist_ok=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND), compress=True)
export(GLB)
check_gltf()

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = FPS
assert bpy.ops.import_scene.gltf(filepath=str(GLB)) == {"FINISHED"}
after, tris_after = snapshot()
assert tris == tris_after, (tris, tris_after)
for name in MESHES:
    assert max(abs(a - b) for a, b in zip(before[name], after[name])) < 1e-3, (name, before[name], after[name])
assert {"Idle", "Pedal"} <= {t.name for t in bpy.data.objects["Rider_Rig"].animation_data.nla_tracks}
assert bpy.data.objects["Mannequin"].find_armature()
print(f"ROUNDTRIP OK tris={tris} glb_bytes={GLB.stat().st_size} blend_bytes={BLEND.stat().st_size}")
