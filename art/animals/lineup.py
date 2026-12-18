"""Hayvanlari yan yana dizip iki acidan render eder: yandan ve oyun kamerasi (yukaridan egik)."""
import bpy, sys, math
def EV(o):
    dg = bpy.context.evaluated_depsgraph_get(); return o.evaluated_get(dg).to_mesh().vertices
from mathutils import Vector, Matrix
OUT = sys.argv[1]
SIDE = sys.argv[2] == "side"
items = sys.argv[3:]  # ad=yol[:yukseklik]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
x = 0
gap = 0.7
placed = []
for it in items:
    name, path = it.split("=", 1)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.name.startswith("Icosphere"): bpy.data.objects.remove(o, do_unlink=True)
    new = [o for o in bpy.data.objects if o not in before]
    roots = [o for o in new if o.parent is None]
    bpy.context.view_layer.update()
    ms = [o for o in new if o.type == "MESH"]
    pts = [o.matrix_world @ v.co for o in ms for v in EV(o)]
    mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
    if name == "Ayi":  # referans: oyundaki ayi, ayni olcege getir
        s = 2.9 / (mx.y - mn.y)
        for r in roots: r.matrix_world = Matrix.Scale(s, 4) @ Matrix.Translation(Vector((-(mn.x + mx.x) / 2, -(mn.y + mx.y) / 2, -mn.z))) @ r.matrix_world
        bpy.context.view_layer.update()
        pts = [o.matrix_world @ v.co for o in ms for v in EV(o)]
        mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
    if SIDE:
        R = Matrix.Translation(Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, 0))) @ Matrix.Rotation(-math.pi / 2, 4, "Z") @ Matrix.Translation(-Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, 0)))
        for r in roots: r.matrix_world = R @ r.matrix_world
        bpy.context.view_layer.update()
        pts = [o.matrix_world @ v.co for o in ms for v in EV(o)]
        mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
    w = mx.x - mn.x
    dx = x - mn.x
    for r in roots: r.matrix_world = Matrix.Translation(Vector((dx, -(mn.y + mx.y) / 2, 0))) @ r.matrix_world
    placed.append((name, x + w / 2))
    x += w + gap
    for m in bpy.data.materials:
        if m.use_nodes and "Principled BSDF" in m.node_tree.nodes:
            m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .8
W = x - gap
cx = W / 2
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (.95, .8, .62, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .55
bpy.ops.mesh.primitive_plane_add(size=200, location=(cx, 0, 0)); g = bpy.context.object
gm = bpy.data.materials.new("g"); gm.use_nodes = True
gm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.78, .55, .33, 1)
gm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .95; g.data.materials.append(gm)
sun = bpy.data.lights.new("s", "SUN"); sun.energy = 3.4; sun.angle = .08; sun.color = (1, .94, .84)
so = bpy.data.objects.new("s", sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(38), 0, math.radians(-35))
sc.render.engine = "CYCLES"; sc.cycles.samples = 40; sc.cycles.use_denoising = True
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Punchy"
cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
sc.render.resolution_x = 2000
cam.ortho_scale = W + 1
tgt = Vector((cx, 0, 1.1))
d = Vector((.35, -1, 1.15)).normalized() if not SIDE else Vector((0, -1, .22)).normalized()
co.location = tgt + d * 40; co.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
sc.render.resolution_y = int(2000 * (3.6 if not SIDE else 4.0) / (W + 1))
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
print("PLACED", placed)
