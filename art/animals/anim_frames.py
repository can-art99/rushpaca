"""Animasyonlu GLB'den bir klibin karelerini yandan render eder (kontrol ve onizleme icin).
python3 -I anim_frames.py girdi.glb klip cikti_klasoru kare_sayisi [view=side|game] [res]"""
import bpy, sys, math, os
from mathutils import Vector
SRC, CLIP, OUTD, N = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
VIEW = sys.argv[5] if len(sys.argv) > 5 else "side"
RES = int(sys.argv[6]) if len(sys.argv) > 6 else 360
os.makedirs(OUTD, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
for o in list(bpy.data.objects):
    if o.name.startswith("Icosphere"): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
act = [a for a in bpy.data.actions if a.name.endswith(CLIP)][0]
if arm.animation_data is None: arm.animation_data_create()
for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
arm.animation_data.action = act
try:
    arm.animation_data.action_slot = act.slots[0]
except Exception: pass
f0, f1 = act.frame_range
ms = [o for o in bpy.data.objects if o.type == "MESH"]
sc.frame_set(int(f0)); bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
pts = [o.matrix_world @ v.co for o in ms for v in o.evaluated_get(dg).to_mesh().vertices]
mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
c = (mn + mx) / 2; size = max(mx - mn)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (.95, .8, .62, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .55
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); g = bpy.context.object
gm = bpy.data.materials.new("g"); gm.use_nodes = True
gm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.78, .55, .33, 1); g.data.materials.append(gm)
sun = bpy.data.lights.new("s", "SUN"); sun.energy = 3.4; sun.angle = .08
so = bpy.data.objects.new("s", sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(38), 0, math.radians(-35))
sc.render.engine = "CYCLES"; sc.cycles.samples = 12; sc.cycles.use_denoising = True
sc.view_settings.view_transform = "AgX"
cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = size * 1.35
co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
d = Vector((1, 0, .12)) if VIEW == "side" else Vector((.4, -1, 1.25))
d.normalize(); tgt = Vector((c.x, c.y, c.z))
co.location = tgt + d * 30; co.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
sc.render.resolution_x = RES; sc.render.resolution_y = RES
for i in range(N):
    f = f0 + (f1 - f0) * i / N
    sc.frame_set(int(f), subframe=f - int(f))
    sc.render.filepath = f"{OUTD}/{i:03d}.png"; bpy.ops.render.render(write_still=True)
print("FRAMES", N, f0, f1)
