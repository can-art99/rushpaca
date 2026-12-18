"""Anne alpaka: kilim ortuyu iskelete baglar, gereken klipleri ayiklar."""
import sys, bpy
from mathutils import Vector
from mathutils.geometry import intersect_point_line
SRC, DST = sys.argv[1], sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC)
for o in list(bpy.data.objects):
    if o.name.startswith("Icosphere"): bpy.data.objects.remove(o, do_unlink=True)
arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
k = bpy.data.objects["Kilim"]
k.data.transform(k.matrix_world); k.matrix_world.identity()
ad = arm.animation_data; ad.action = None
for t in list(ad.nla_tracks): ad.nla_tracks.remove(t)
bpy.context.scene.frame_set(0); bpy.context.view_layer.update()
names = ["Back", "Torso", "Torso2"]
segs = {n: (arm.matrix_world @ arm.data.bones[n].head_local, arm.matrix_world @ arm.data.bones[n].tail_local) for n in names}
gs = {n: k.vertex_groups.new(name=n) for n in names}
for v in k.data.vertices:
    ds = []
    for n, (a, b) in segs.items():
        p, t = intersect_point_line(v.co, a, b); t = max(0, min(1, t)); q = a + (b - a) * t
        ds.append(((v.co - q).length + 1e-4, n))
    ds.sort(); (d0, n0), (d1, n1) = ds[0], ds[1]
    w0 = (1 / d0) / (1 / d0 + 1 / d1)
    gs[n0].add([v.index], w0, "REPLACE"); gs[n1].add([v.index], 1 - w0, "REPLACE")
k.parent = arm; k.matrix_parent_inverse = arm.matrix_world.inverted(); m = k.modifiers.new("Armature", "ARMATURE"); m.object = arm
keep = ["Idle", "Walk", "Gallop", "Eating", "Idle_Headlow", "Idle_HitReact_Left"]
for a in list(bpy.data.actions):
    if a.name not in keep: bpy.data.actions.remove(a)
for n in keep:
    a = bpy.data.actions[n]; tr = ad.nla_tracks.new(); tr.name = n; tr.strips.new(n, int(a.frame_range[0]), a)
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=DST, export_format="GLB", export_animations=True, export_animation_mode="NLA_TRACKS", export_materials="EXPORT")
print("ALPACA", [a.name for a in bpy.data.actions])
