"""Sydney Opera House, Myeongdong Cathedral and an Itaewon shop module -> public/models/landmark_*.glb.

1 unit = 1 m, origin = base centre. Blender +Y is the direction of travel (glTF -Z), +X is right of travel.
blender -b --factory-startup --python-exit-code 1 --python scripts/blender/make_landmarks.py
"""
import math
from pathlib import Path

import bpy
from mathutils import Vector as V

ROOT = Path(__file__).resolve().parents[2]
MATS = {}


def mat(name, hexa, rough=0.8, glow=0.0):
    if name not in MATS:
        m = MATS[name] = bpy.data.materials.new(name)
        m.use_nodes = True
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        rgb = [(int(hexa[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)]
        b.inputs["Base Color"].default_value = (*rgb, 1)
        b.inputs["Roughness"].default_value = rough
        if glow:
            b.inputs["Emission Color"].default_value = (*rgb, 1)
            b.inputs["Emission Strength"].default_value = glow
        m.diffuse_color = (*rgb, 1)
    return MATS[name]


def mesh(verts, faces, m, smooth=False):
    me = bpy.data.meshes.new("m")
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.materials.append(m)
    for p in me.polygons:
        p.use_smooth = smooth
    o = bpy.data.objects.new("m", me)
    bpy.context.collection.objects.link(o)
    return o


def box(x, y, z, w, d, h, m):
    v = [(x + sx * w / 2, y + sy * d / 2, z + sz * h) for sz in (0, 1) for sy in (-1, 1) for sx in (-1, 1)]
    return mesh(v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m)


def cone(x, y, z0, z1, r0, r1, m, sides=8):
    ring = lambda r, z: [(x + r * math.cos((k + 0.5) * 2 * math.pi / sides), y + r * math.sin((k + 0.5) * 2 * math.pi / sides), z) for k in range(sides)]
    faces = [(k, (k + 1) % sides, sides + (k + 1) % sides, sides + k) for k in range(sides)]
    return mesh(ring(r0, z0) + ring(r1, z1), faces + [tuple(range(sides - 1, -1, -1)), tuple(range(sides, 2 * sides))], m)


def gable(x, y, z, w, d, h, m):
    """Pitched roof, ridge along Y."""
    v = [(x - w / 2, y - d / 2, z), (x + w / 2, y - d / 2, z), (x, y - d / 2, z + h),
         (x - w / 2, y + d / 2, z), (x + w / 2, y + d / 2, z), (x, y + d / 2, z + h)]
    return mesh(v, [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)], m)


def arch_window(c, right, w, h, m):
    """Flat pointed-arch panel; c = bottom centre, right = in-plane horizontal axis."""
    c, r, up = V(c), V(right).normalized() * (w / 2), V((0, 0, 1))
    pts = [c - r, c + r, c + r + up * h * 0.68, c + r * 0.55 + up * h * 0.88, c + up * h,
           c - r * 0.55 + up * h * 0.88, c - r + up * h * 0.68]
    return mesh(pts, [tuple(range(7))], m)


def shell(y0, x0, w, length, h, m, glass, back=False):
    """One Opera House sail: two bulged triangular halves and a glazed mouth."""
    s = -1 if back else 1
    tip, rear = V((x0, y0 + s * length, h)), V((x0, y0, 0))
    mouths = []
    for side in (-1, 1):
        corner = V((x0 + side * w / 2, y0 + s * length * 0.55, 0))
        mouths.append(corner)
        n = 7
        out = V((side, -0.35 * s, 0.55)).normalized()
        idx, verts, faces = {}, [], []
        for i in range(n + 1):
            for j in range(n + 1 - i):
                a, b = i / n, j / n
                c = 1 - a - b
                idx[i, j] = len(verts)
                verts.append(tip * a + rear * b + corner * c + out * (w * 0.55) * (a * b + b * c + c * a))
        for i in range(n):
            for j in range(n - i):
                faces.append((idx[i, j], idx[i + 1, j], idx[i, j + 1]))
                if i + j < n - 1:
                    faces.append((idx[i + 1, j], idx[i + 1, j + 1], idx[i, j + 1]))
        mesh(verts, faces, m, smooth=True)
    inset = V((0, -s * length * 0.06, 0))
    mesh([tip * 0.94 + rear * 0.06 + inset, mouths[0] + inset, mouths[1] + inset], [(0, 1, 2)], glass)


def opera():
    white, ivory = mat("Sail_White", "f4f1e8", 0.45), mat("Sail_Ivory", "e6e0d0", 0.5)
    glass, stone = mat("Glass_Dark", "33475c", 0.25), mat("Podium", "b98f72")
    box(0, 0, 0, 40, 62, 2.5, stone)
    box(0, 2, 2.5, 34, 52, 2.0, stone)
    for i in range(5):  # front steps
        box(0, -31 - i * 0.9, 0, 26, 0.9, 2.5 - i * 0.5, mat("Step", "cbb29c"))
    for x0, scale in ((-8.5, 1.0), (8.5, 0.82)):
        before = set(bpy.data.objects)
        shell(-6, x0, 14 * scale, 17 * scale, 22 * scale, white, glass)
        shell(2, x0, 12 * scale, 14 * scale, 17 * scale, ivory, glass)
        shell(10, x0, 10 * scale, 12 * scale, 12 * scale, white, glass)
        shell(-6, x0, 11 * scale, 11 * scale, 12 * scale, ivory, glass, back=True)
        for o in set(bpy.data.objects) - before:
            for v in o.data.vertices:
                v.co.z += 4.5


def cathedral():
    brick, trim = mat("Brick", "a4523d"), mat("Trim", "e3d8c6")
    roof, glass = mat("Slate", "46505a"), mat("Stained", "2b3f63", 0.3)
    brick2 = mat("Brick_Dark", "8b4434")
    box(0, 0, 0, 24, 46, 1.2, mat("Plaza", "bdb4a4"))
    box(0, 4, 1.2, 12, 34, 14, brick)                       # nave
    gable(0, 4, 15.2, 13, 34.6, 8, roof)
    for s in (-1, 1):                                       # aisles, buttresses, windows
        box(s * 8, 5, 1.2, 4, 30, 8, brick)
        gable(s * 8, 5, 9.2, 4.6, 30.4, 2.6, roof)
        for k in range(6):
            y = -7 + k * 5
            box(s * 10.25, y - 2.4, 1.2, 0.8, 0.9, 8.6, brick2)
            cone(s * 10.25, y - 2.4, 9.8, 11.6, 0.6, 0.02, trim, 4)
            arch_window((s * 10.03, y, 2.8), (0, -s, 0), 1.8, 5, glass)
            arch_window((s * 6.03, y, 10.6), (0, -s, 0), 1.4, 3.6, glass)
    box(0, -14.5, 1.2, 8, 7, 30, brick)                     # central tower on the approach face
    for z in (11, 21, 31.2):
        box(0, -14.5, z, 8.6, 7.6, 0.6, trim)
    arch_window((0, -18.03, 1.2), (1, 0, 0), 3.4, 6.4, mat("Door", "3d2a20"))
    arch_window((0, -18.05, 12.4), (1, 0, 0), 2.8, 7.2, glass)
    for side, c in (((1, 0, 0), (0, -18.03, 23)), ((0, 1, 0), (4.03, -14.5, 23)), ((0, -1, 0), (-4.03, -14.5, 23))):
        arch_window(c, side, 2.4, 6.6, mat("Louvre", "2a2320"))
    face = [(1.6 * math.cos(k * math.pi / 8), -18.08, 28.8 + 1.6 * math.sin(k * math.pi / 8)) for k in range(16)]
    mesh(face, [tuple(range(16))], trim)                    # clock
    box(0, -18.12, 28.7, 0.18, 0.04, 1.25, roof)
    box(0.45, -18.12, 28.72, 1.0, 0.04, 0.18, roof)
    cone(0, -14.5, 31.8, 36, 4.4, 3.2, brick)
    cone(0, -14.5, 36, 52, 3.4, 0.1, roof)
    box(0, -14.5, 52, 0.25, 0.25, 3.2, trim)
    box(0, -14.5, 53.8, 1.5, 0.25, 0.25, trim)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cone(sx * 3.8, -14.5 + sy * 3.3, 31.8, 37.5, 0.8, 0.02, trim, 4)
        box(sx * 7.2, -13.5, 1.2, 4.6, 5, 15, brick)        # flanking turrets
        arch_window((sx * 7.2, -16.03, 4), (1, 0, 0), 1.8, 6, glass)
        cone(sx * 7.2, -13.5, 16.2, 23, 2.9, 0.05, roof)


def shop():
    """Faces -X (the road is on its left). Replaces one 4 x 4.6 unit of the Itaewon shop row."""
    wall, frame = mat("Shop_Teal", "2f7f78"), mat("Shop_Frame", "2b2b30")
    glass, cream = mat("Shop_Glass", "f2c87a", 0.25, 0.6), mat("Cream", "efe4d0")
    coral, mustard = mat("Coral", "e86f5a"), mat("Mustard", "f2b84b")
    box(0, 0, 0, 4, 4.6, 3.1, cream)
    box(0, 0, 3.1, 4.2, 4.8, 3.2, wall)
    box(0, 0, 6.3, 4.4, 5.0, 0.25, cream)
    for y, w in ((-1.15, 1.9), (0.95, 1.5)):                # storefront
        box(-2.03, y, 0.35, 0.08, w + 0.14, 2.14, frame)
        box(-2.08, y, 0.42, 0.04, w, 2.0, glass)
    box(-2.06, 2.0, 0, 0.08, 0.5, 2.4, mat("Door_Blue", "31548c"))
    for i in range(8):                                      # striped awning
        y = -2.1 + i * 0.6
        o = box(0, 0, 0, 1.25, 0.6, 0.08, coral if i % 2 else cream)
        for v in o.data.vertices:
            v.co.z += 2.62 - (-v.co.x) * 0.32
            v.co.x -= 2.6
            v.co.y += y
    for y in (-1.35, 0, 1.35):                              # upper windows
        box(-2.13, y, 3.8, 0.06, 1.05, 1.75, frame)
        box(-2.17, y, 3.9, 0.04, 0.9, 1.55, glass)
        box(-2.3, y, 3.65, 0.35, 1.2, 0.14, mustard)
        for k in (-1, 0, 1):
            cone(-2.3, y + k * 0.35, 3.79, 4.1, 0.13, 0.2, mat("Plant", "4c7a45"), 6)
    box(-2.2, -1.4, 2.85, 0.12, 1.7, 0.6, mat("Sign_Pink", "ff5d86", 0.5, 1.2))
    box(-1.6, 0.9, 6.55, 0.2, 2.4, 1.1, mat("Sign_Gold", "ffd23f", 0.5, 1.0))
    box(-1.72, 0.9, 6.9, 0.05, 1.8, 0.35, frame)
    cone(0.9, -1.2, 6.55, 7.9, 0.6, 0.6, mustard, 10)       # rooftop water tank
    for y in (-2.45, 2.45):
        box(0, y, 6.55, 4.3, 0.06, 0.7, frame)


def build(name, make, clear_x=None):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
    make()
    objs = [o for o in bpy.data.objects if o.type == "MESH"]
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = f"Landmark_{name}"
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.data.calc_loop_triangles()
    tris, pts = len(o.data.loop_triangles), [v.co for v in o.data.vertices]
    out = ROOT / f"public/models/landmark_{name}.glb"
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", use_selection=True, export_yup=True)
    assert tris <= 20000 and out.stat().st_size <= 3 * 1024 * 1024 and abs(min(p.z for p in pts)) < 1e-3, (name, tris)
    size = [max(p[i] for p in pts) - min(p[i] for p in pts) for i in range(3)]
    print("RESULT", name, tris, "tris", [round(s, 1) for s in size], out.stat().st_size)

    sc = bpy.context.scene
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    sun = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN"))
    sun.data.energy, sun.rotation_euler = 3, (0.9, -0.3, -0.6)
    sc.collection.objects.link(sun)
    sc.world = bpy.data.worlds.new("w")
    sc.world.use_nodes = True
    bg = next(n for n in sc.world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.55, 0.42, 0.34, 1)
    sc.render.resolution_x = sc.render.resolution_y = 600
    mid = V((0, 0, size[2] * 0.45))
    eye = V((-1.0, -1.1, 0.45)).normalized() * max(size) * 1.9
    cam.location = mid + eye
    cam.rotation_euler = (-eye).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = str(ROOT / f"renders/landmarks/{name}.png")
    bpy.ops.render.render(write_still=True)


for name, make in (("opera_house", opera), ("myeongdong_cathedral", cathedral), ("itaewon_shop", shop)):
    build(name, make)
