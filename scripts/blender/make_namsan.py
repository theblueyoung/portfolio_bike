"""Low-poly N Seoul Tower (landmark_namsan_tower.glb). 1 unit = 1 m, origin at base centre.

blender -b --factory-startup --python-exit-code 1 --python scripts/blender/make_namsan.py
The web shows it at scale 0.45; the model itself stays at full 236 m.
"""
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/models/landmark_namsan_tower.glb"


def mat(name, hexa, rough=0.8, metal=0.0, glow=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    rgb = [(int(hexa[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if glow:
        b.inputs["Emission Color"].default_value = (*rgb, 1)
        b.inputs["Emission Strength"].default_value = glow
    m.diffuse_color = (*rgb, 1)
    return m


def band(z0, z1, r0, r1, m, sides=24):
    """One frustum from z0 to z1."""
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=r0, radius2=r1, depth=z1 - z0, location=(0, 0, (z0 + z1) / 2))
    o = bpy.context.object
    o.data.materials.append(m)
    return o


bpy.ops.wm.read_factory_settings(use_empty=True)
stone = mat("Tower_Stone", "b7ada0")
concrete = mat("Tower_Concrete", "d9d3c8")
glass = mat("Tower_Glass", "2e4053", 0.25, 0.3)
white = mat("Tower_White", "f1eee8", 0.6)
red = mat("Tower_Red", "c4493d", 0.6)
lamp = mat("Tower_Lamp", "ffd9a0", 0.5, glow=1.5)

band(0, 1.2, 25, 24, stone, 8)        # low ground ring (hides the seam with terrain)
band(0, 5, 20, 19, stone, 8)          # plaza plinth
band(5, 15, 15, 14, glass, 8)
band(15, 18, 17, 16, concrete, 8)
band(18, 128, 7.2, 4.6, concrete, 12)  # shaft
band(128, 137, 4.6, 11, concrete)      # flare under the decks
for z, r in ((137, 12.5), (146, 13.5), (155, 12.0)):  # three glazed decks
    band(z, z + 2, r + 1.2, r + 1.2, white)
    band(z + 2, z + 6.6, r, r - 0.6, glass)
    band(z + 6.6, z + 9, r + 0.6, r - 0.4, white)
    band(z + 6.2, z + 6.7, r + 0.8, r + 0.8, lamp)
band(164, 171, 9, 6, concrete)
band(171, 176, 6.5, 6.5, white, 16)
z, r = 176, 2.6                        # antenna mast, red and white
for i in range(8):
    band(z, z + 7.5, r, r - 0.22, red if i % 2 == 0 else white, 8)
    z, r = z + 7.5, r - 0.24
    if i in (1, 3):
        band(z - 0.8, z, r + 2.2, r + 2.2, white, 12)

objs = [o for o in bpy.data.objects if o.type == "MESH"]
for o in objs:
    o.select_set(True)
bpy.context.view_layer.objects.active = objs[0]
bpy.ops.object.join()
tower = bpy.context.object
tower.name = "Landmark_Namsan_Tower"
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", use_selection=True, export_yup=True)

tower.data.calc_loop_triangles()
tris, height = len(tower.data.loop_triangles), max(v.co.z for v in tower.data.vertices)
assert tris <= 20000 and OUT.stat().st_size <= 3 * 1024 * 1024 and abs(min(v.co.z for v in tower.data.vertices)) < 1e-3
print("RESULT", tris, "tris", round(height, 1), "m", OUT.stat().st_size, "bytes")

# review renders: whole tower and deck close-up
sc = bpy.context.scene
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
sc.camera = cam
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.data.energy, sun.rotation_euler = 3, (0.9, 0.3, 0.6)
sc.collection.objects.link(sun)
sc.world = bpy.data.worlds.new("w")
sc.world.use_nodes = True
bg = next(n for n in sc.world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = (0.55, 0.42, 0.34, 1)
sc.render.resolution_x, sc.render.resolution_y = 600, 900
from mathutils import Vector
for name, eye, target, lens in (("full", (220, -360, 90), (0, 0, 118), 56), ("deck", (70, -110, 130), (0, 0, 156), 80)):
    cam.location, cam.data.lens = eye, lens
    cam.rotation_euler = (Vector(target) - Vector(eye)).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = str(ROOT / f"renders/landmarks/namsan_{name}.png")
    bpy.ops.render.render(write_still=True)
