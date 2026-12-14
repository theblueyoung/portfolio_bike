"""Low-poly Geunjeongmun gate (landmark_geunjeongmun.glb). 1 unit = 1 m, origin = road centre on the ground.

The road runs along Blender +Y (glTF -Z) through the middle bay: nothing below 5 m within |x| < 4.8.
blender -b --factory-startup --python-exit-code 1 --python scripts/blender/make_geunjeongmun.py
"""
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/models/landmark_geunjeongmun.glb"
CLEAR_X, CLEAR_Z = 4.8, 5.0


def mat(name, hexa, rough=0.85):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    rgb = [(int(hexa[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    m.diffuse_color = (*rgb, 1)
    return m


def mesh(name, verts, faces, m):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(m)
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o


def box(x, y, z, w, d, h, m):
    """Box centred on x, y with its bottom at z."""
    v = [(x + sx * w / 2, y + sy * d / 2, z + sz * h) for sz in (0, 1) for sy in (-1, 1) for sx in (-1, 1)]
    return mesh("box", v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m)


def post(x, y, z0, z1, r, m, sides=8):
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=r, depth=z1 - z0, location=(x, y, (z0 + z1) / 2))
    o = bpy.context.object
    o.data.materials.append(m)
    return o


def bar(a, b, t, m):
    """Square bar from a to b (roof ridges)."""
    a, b = Vector(a), Vector(b)
    o = box(0, 0, -t / 2, t, t, t, m)
    d = b - a
    for v in o.data.vertices:
        v.co.z = (d.length if v.co.z > 0 else 0)
    o.location, o.rotation_euler = a, d.to_track_quat("Z", "Y").to_euler()
    return o


def roof(z, hw, hd, rise, ridge, lift, tile, white, under, n=8):
    """Hipped roof: eaves curl up at the corners, concave slope, white-plastered ridges."""
    def ring(t):  # t = 0 at the eave, 1 at the ridge
        w, d = hw + (ridge - hw) * t, hd * (1 - t) + 0.25 * t
        h = z + rise * t ** 1.55
        pts = []
        corners = [(-w, -d), (w, -d), (w, d), (-w, d)]
        for i in range(4):
            (ax, ay), (bx, by) = corners[i], corners[(i + 1) % 4]
            for k in range(n):
                s = k / n
                curl = lift * (1 - t) ** 2 * abs(2 * s - 1) ** 3
                pts.append((ax + (bx - ax) * s, ay + (by - ay) * s, h + curl))
        return pts

    rings = [ring(t) for t in (0, 0.22, 0.48, 0.74, 1)]
    m = len(rings[0])
    verts = [p for r in rings for p in r]
    faces = [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i)
             for j in range(len(rings) - 1) for i in range(m)]
    mesh("roof", verts, faces, tile)
    eave = [(x, y, h - 0.45) for x, y, h in rings[0]]  # fascia + soffit
    mesh("fascia", rings[0] + eave, [(i, m + i, m + (i + 1) % m, (i + 1) % m) for i in range(m)], under)
    mesh("soffit", eave, [tuple(reversed(range(m)))], under)
    for c in range(4):  # hip ridges
        path = [r[c * n] for r in rings]
        for a, b in zip(path, path[1:]):
            bar((a[0], a[1], a[2] + 0.2), (b[0], b[1], b[2] + 0.2), 0.45, white)
    box(0, 0, z + rise - 0.1, ridge * 2 + 0.8, 0.7, 0.8, white)
    for s in (-1, 1):  # ridge end ornaments
        box(s * (ridge + 0.3), 0, z + rise + 0.6, 0.6, 0.8, 1.0, tile)


bpy.ops.wm.read_factory_settings(use_empty=True)
stone = mat("Gate_Stone", "c4bcac")
red = mat("Gate_Red", "ac4234")
green = mat("Gate_Dancheong", "2f6f60")
blue = mat("Gate_Blue", "2c5578")
tile = mat("Gate_Tile", "4a545e")
under = mat("Gate_Eave_Under", "214c40")   # darker than the tiles so the two storeys separate
white = mat("Gate_Ridge", "e6e0d2")
gold = mat("Gate_Gold", "c79a3e", 0.5)

for s in (-1, 1):
    box(s * 10.2, 0, 0, 10.4, 10.6, 0.7, stone)            # platform halves, road stays open
    box(s * 10.2, 0, 0.7, 9.8, 9.8, 0.35, stone)
    for x in (5.6, 9.9, 14.4):
        for y in (-3.4, 0, 3.4):
            post(s * x, y, 1.05, 6.6, 0.42, red)
            box(s * x, y, 1.05, 1.2, 1.2, 0.3, stone)
    for y in (-3.4, 3.4):                                   # lattice panels in the side bays
        for x in (7.75, 12.15):
            box(s * x, y, 1.05, 3.5, 0.2, 1.1, red)
            for i in range(-3, 4):
                box(s * x + i * 0.46, y, 2.15, 0.12, 0.14, 2.6, red)
            box(s * x, y, 4.75, 3.5, 0.24, 0.35, green)
    # corridor wall (haenggak) with its own small tiled roof
    box(s * 17, 0, 0, 4.2, 2.2, 3.0, white)
    for x in (15.3, 17, 18.7):
        post(s * x, -1.25, 0, 3.0, 0.2, red)
        post(s * x, 1.25, 0, 3.0, 0.2, red)
    box(s * 17, 0, 3.0, 4.6, 3.0, 0.35, green)
    box(s * 17, 0, 3.35, 4.8, 3.6, 0.3, tile)
    box(s * 17, 0, 3.65, 4.8, 2.0, 0.35, tile)
    box(s * 17, 0, 4.0, 4.8, 0.5, 0.3, white)

for y in (-3.4, 3.4):                                       # beams and bracket band over all bays
    box(0, y, 5.9, 29.8, 0.7, 0.7, green)
    box(0, y, 6.6, 30.2, 0.9, 0.35, blue)
    for i in range(-16, 17):
        box(i * 0.92, y * 1.12, 6.95, 0.45, 0.8, 0.55, green)
        box(i * 0.92, y * 1.22, 7.15, 0.3, 0.5, 0.3, gold)
box(0, 0, 7.4, 29.6, 6.6, 0.3, red)
roof(7.9, 18.2, 6.8, 3.0, 12.5, 1.1, tile, white, under)

box(0, 0, 10.0, 21.6, 4.8, 2.6, red)                        # upper storey
for i in range(-5, 6):
    for y in (-2.45, 2.45):
        post(i * 2.1, y, 10.0, 12.6, 0.2, red, 6)
        if i < 5:
            box(i * 2.1 + 1.05, y, 11.1, 1.5, 0.12, 1.1, green)
box(0, 0, 12.6, 22.4, 5.6, 0.55, blue)
for i in range(-12, 13):
    for y in (-2.9, 2.9):
        box(i * 0.92, y, 13.15, 0.45, 0.6, 0.45, green)
roof(13.9, 14.0, 5.4, 3.8, 8.0, 1.2, tile, white, under)
box(0, -3.0, 10.9, 3.6, 0.25, 1.5, gold)                    # name board (no lettering)
box(0, -3.15, 11.05, 3.2, 0.1, 1.2, tile)

objs = [o for o in bpy.data.objects if o.type == "MESH"]
for o in bpy.data.objects:
    o.select_set(o in objs)
bpy.context.view_layer.objects.active = objs[0]
bpy.ops.object.join()
gate = bpy.context.object
gate.name = "Landmark_Geunjeongmun"
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
gate.data.calc_loop_triangles()
pts = [v.co for v in gate.data.vertices]
tris = len(gate.data.loop_triangles)
blocking = [p for p in pts if abs(p.x) < CLEAR_X and p.z < CLEAR_Z]
assert not blocking, f"road clearance broken: {blocking[:3]}"
assert tris <= 20000 and abs(min(p.z for p in pts)) < 1e-3, tris
OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", use_selection=True, export_yup=True)
assert OUT.stat().st_size <= 3 * 1024 * 1024
print("RESULT", tris, "tris", "width", round(max(p.x for p in pts) - min(p.x for p in pts), 1),
      "height", round(max(p.z for p in pts), 1), OUT.stat().st_size, "bytes")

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
sc.render.resolution_x, sc.render.resolution_y = 900, 600
for name, eye in (("front", (0, -46, 7)), ("angle", (30, -36, 16))):
    cam.location, cam.data.lens = eye, 40
    cam.rotation_euler = (Vector((0, 0, 8)) - Vector(eye)).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = str(ROOT / f"renders/landmarks/gate_{name}.png")
    bpy.ops.render.render(write_still=True)
