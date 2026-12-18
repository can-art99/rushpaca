"""Kartal klipleri: Fly (modelin kendi kanat cirpmasi), Glide (suzulme), Dive (pike), Hit (vurulma).
python3 -I eagle_anim.py girdi.glb cikti.glb
Yeni klipler Fly'in kanatlarin yatay oldugu karesinden baslar; kemikler dunya eksenlerinde dondurulur
(bas -Y, sol kanat +X, yukari +Z)."""
import sys, math
import bpy
from mathutils import Matrix, Vector

SRC, DST = sys.argv[1], sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
for o in list(bpy.data.objects):
    if o.name.startswith("Icosphere"): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene; sc.render.fps = 24
arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
fly = bpy.data.actions[0]; fly.name = "Fly"
ad = arm.animation_data
for t in list(ad.nla_tracks): ad.nla_tracks.remove(t)
ad.action = fly
pb = arm.pose.bones
W = arm.matrix_world


def upd(): bpy.context.view_layer.update()


def wpos(name, tail=False):
    p = pb[name]; return W @ (p.tail if tail else p.head)


# kanatlarin en yatay oldugu kare
best, bf = 9, 0
for f in range(int(fly.frame_range[0]), int(fly.frame_range[1]) + 1):
    sc.frame_set(f); upd()
    dz = abs((wpos("Wing.002.L", True) - wpos("Wing.L")).z)
    if dz < best: best, bf = dz, f
sc.frame_set(bf); upd()
base = {p.name: p.matrix_basis.copy() for p in pb}
ad.action = None


def reset():
    for p in pb: p.matrix_basis = base[p.name]
    upd()


def wrot(name, axis, ang):
    p = pb[name]; M = W @ p.matrix; h = M.translation.copy()
    p.matrix = W.inverted() @ (Matrix.Translation(h) @ Matrix.Rotation(ang, 4, axis) @ Matrix.Translation(-h) @ M)
    upd()


def body(axis, ang):
    wrot("spine.003", axis, ang)


def key(f):
    for p in pb:
        p.keyframe_insert("rotation_quaternion", frame=f); p.keyframe_insert("location", frame=f)


def make(name, frames, pose):
    act = bpy.data.actions.new(name); ad.action = act
    for f in range(frames + 1):
        reset(); pose(f / frames); key(f)
    act.use_fake_user = True
    return act


TAU = math.tau


def glide(t):
    a = TAU * t
    body("Y", .12 * math.sin(a))                 # hafif yatis (daire cizerken)
    body("X", .03 * math.sin(2 * a))
    for s, sg in (("L", 1), ("R", -1)):
        wrot("Wing." + s, "Y", -sg * (.06 + .05 * math.sin(2 * a)))   # kanat ucu hafif kalkik
        wrot("Wing.002." + s, "Y", -sg * .08 * math.sin(2 * a + 1))
    wrot("head", "Z", .2 * math.sin(a))


def dive(t):
    k = min(1, t / .35); k = k * k * (3 - 2 * k)
    body("X", .75 * k)                            # bas asagi
    for s, sg in (("L", 1), ("R", -1)):
        wrot("Wing." + s, "Z", sg * 1.05 * k)     # kanatlar geriye sup
        wrot("Wing." + s, "Y", sg * .35 * k)      # ve govdeye yaslanir
        wrot("Wing.001." + s, "Z", sg * .9 * k)
        wrot("thigh." + s, "X", -.6 * k)          # pencerler one
    jitter = .02 * math.sin(TAU * t * 6) * k
    body("Y", jitter)


def hit(t):
    k = math.sin(math.pi * min(1, t * 1.4)) * (1 - t) ** .6
    body("Y", .5 * k); body("X", -.25 * k)
    for s, sg in (("L", 1), ("R", -1)):
        wrot("Wing." + s, "Y", -sg * .5 * k)
    wrot("head", "X", -.4 * k)


make("Glide", 48, glide)
make("Dive", 24, dive)
make("Hit", 16, hit)
ad.action = None
for act in bpy.data.actions:
    tr = ad.nla_tracks.new(); tr.name = act.name; tr.strips.new(act.name, int(act.frame_range[0]), act)
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=DST, export_format="GLB", export_animations=True, export_animation_mode="NLA_TRACKS", export_materials="EXPORT")
print("EAGLE", "glide base frame", bf, [a.name for a in bpy.data.actions])
