"""Statik dort ayakli modele iskelet + animasyon: Idle, Gallop, Idle_HitReact_Left (ayidaki klip adlari).
python3 -I rig_quad.py girdi.glb cikti.glb [hiz carpani]
Model: bas -Y yonunde, ayaklar z=0, x merkezde (redesign.py ciktisi).
Agirliklar geometriyle verilir: bacaklar ayak sutunlarina, govde y ekseni boyunca zincire.
"""
import sys, math
import bpy
from mathutils import Vector

SRC, DST = sys.argv[1], sys.argv[2]
SPEED = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
me = max([o for o in bpy.data.objects if o.type == "MESH"], key=lambda o: len(o.data.vertices))
for o in list(bpy.data.objects):
    if o.type == "MESH" and o != me: bpy.data.objects.remove(o, do_unlink=True)
me.data.transform(me.matrix_world); me.matrix_world.identity()
me.parent = None
V = [v.co.copy() for v in me.data.vertices]
mn = Vector([min(c[i] for c in V) for i in range(3)]); mx = Vector([max(c[i] for c in V) for i in range(3)])
H = mx.z - mn.z; L = mx.y - mn.y


def ss(a, b, x):
    t = max(0., min(1., (x - a) / (b - a))) if b != a else float(x >= b)
    return t * t * (3 - 2 * t)


# --- ayaklar: z alt %7'deki koseler, x isaretine ve on/arka yariya gore 4 kume
low = [c for c in V if c.z < mn.z + .07 * H]
ymid = (min(c.y for c in low) + max(c.y for c in low)) / 2
feet = {}
for name, sx, front in (("FL", 1, True), ("FR", -1, True), ("BL", 1, False), ("BR", -1, False)):
    g = [c for c in low if (c.x * sx > 0) and ((c.y < ymid) == front)]
    feet[name] = sum(g, Vector()) / len(g)
yF = (feet["FL"].y + feet["FR"].y) / 2; yB = (feet["BL"].y + feet["BR"].y) / 2
# govde ortasi yuksekligi: bacaklarin arasindaki kesitte govdenin alt-ust ortasi
mid = [c for c in V if yF < c.y < yB and abs(c.x) < .3 * (mx.x - mn.x)]
belly = min(c.z for c in mid if c.z > .3 * H) if mid else .45 * H
back = max(c.z for c in mid)
zb = (belly + back) / 2
legtop = belly + .1 * H
head_tip = min(V, key=lambda c: c.y if c.z > .3 * H else 9)
tail_end = max(V, key=lambda c: c.y)

# --- iskelet
arm_data = bpy.data.armatures.new("Rig"); arm = bpy.data.objects.new("Rig", arm_data)
bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones


def bone(name, h, t, parent=None):
    b = eb.new(name); b.head = h; b.tail = t; b.roll = 0
    if parent: b.parent = eb[parent]
    return b


bone("Root", Vector((0, (yF + yB) / 2, 0)), Vector((0, (yF + yB) / 2 - .2 * L, 0)))
bone("Hips", Vector((0, yB, zb)), Vector((0, (yF + yB) / 2, zb)), "Root")
bone("Spine", Vector((0, (yF + yB) / 2, zb)), Vector((0, yF, zb + .03 * H)), "Hips")
neck_end = Vector((0, head_tip.y + .22 * L, head_tip.z + .02 * H))
bone("Neck", Vector((0, yF, zb + .03 * H)), neck_end, "Spine")
bone("Head", neck_end, Vector((0, head_tip.y, head_tip.z)), "Neck")
eb["Neck"].use_connect = False
tb = Vector((0, yB + .05 * L, zb + .12 * H))
bone("Tail", tb, Vector((0, max(tail_end.y, tb.y + .1 * L), max(tail_end.z, .3 * H))), "Hips")
for n, f in feet.items():
    par = "Spine" if n[0] == "F" else "Hips"
    top = Vector((f.x, f.y, legtop)); knee = Vector((f.x, f.y, legtop * .5))
    bone(n + "_Up", top, knee, par)
    bone(n + "_Lo", knee, Vector((f.x, f.y, mn.z + .01)), n + "_Up").use_connect = True
bpy.ops.object.mode_set(mode="OBJECT")

# --- agirliklar
groups = {b.name: me.vertex_groups.new(name=b.name) for b in arm_data.bones if b.name != "Root"}
chain = [(head_tip.y + .1 * L, "Head"), (neck_end.y + .04 * L, "Neck"), (yF, "Spine"), (yB - .05 * L, "Hips")]
for i, c in enumerate(V):
    w = {}
    # bacak payi: ayak sutununa yakin ve govdenin altinda
    best, bd = None, 9
    for n, f in feet.items():
        dxy = math.hypot(c.x - f.x, c.y - f.y)
        if (c.x * f.x > 0 or abs(c.x) < .02) and dxy < bd: best, bd = n, dxy
    leg = 0
    if best and bd < .16 * L:
        leg = 1 - ss(legtop - .12 * H, legtop + .06 * H, c.z)
    if leg > 0:
        knee_z = legtop * .5
        lo = 1 - ss(knee_z - .06 * H, knee_z + .06 * H, c.z)
        w[best + "_Lo"] = leg * lo; w[best + "_Up"] = leg * (1 - lo)
    body = 1 - leg
    if body > 0:
        # kuyruk
        if c.y > tb.y and c.z > .3 * H and abs(c.x) < .25 * (mx.x - mn.x):
            t = ss(tb.y, tb.y + .08 * L, c.y); w["Tail"] = body * t; body *= (1 - t)
        # zincir: y boyunca dogrusal karisim
        ys = [y for y, _ in chain]
        if c.y <= ys[0]: w["Head"] = w.get("Head", 0) + body
        elif c.y >= ys[-1]: w["Hips"] = w.get("Hips", 0) + body
        else:
            for (y0, n0), (y1, n1) in zip(chain, chain[1:]):
                if y0 <= c.y <= y1:
                    t = (c.y - y0) / (y1 - y0)
                    # basin ustu (bas yuksekligindeki koseler) basa daha cok baglansin
                    if n0 == "Head" and c.z > neck_end.z - .05 * H: t *= .5
                    w[n0] = w.get(n0, 0) + body * (1 - t); w[n1] = w.get(n1, 0) + body * t
                    break
    for n, x in w.items():
        if x > .001: groups[n].add([i], x, "REPLACE")
me.parent = arm
mod = me.modifiers.new("Armature", "ARMATURE"); mod.object = arm

# --- animasyonlar (24 fps)
sc = bpy.context.scene; sc.render.fps = 24
arm.animation_data_create()
pb = arm.pose.bones
for p in pb: p.rotation_mode = "XYZ"


def key_all(frame):
    for p in pb:
        p.keyframe_insert("rotation_euler", frame=frame)
        if p.name == "Root": p.keyframe_insert("location", frame=frame)


def reset():
    for p in pb: p.rotation_euler = (0, 0, 0); p.location = (0, 0, 0)


def make(name, frames, pose, cyclic=True):
    act = bpy.data.actions.new(name); arm.animation_data.action = act
    for f in range(frames + 1):
        reset(); pose(f / frames); key_all(f)
    act.use_fake_user = True
    return act


TAU = math.tau
# Kemik yerel ekseni: bacak asagi bakar; yerel X donusu bacagi one/arkaya savurur (+ = ayak one).
def gallop(t):
    a = TAU * t
    for n, ph, amp in (("FL", 0, .62), ("FR", .35, .62), ("BL", math.pi + .25, .55), ("BR", math.pi + .6, .55)):
        s = math.sin(a + ph)
        pb[n + "_Up"].rotation_euler.x = -amp * s * SPEED ** .3
        bend = max(0, math.sin(a + ph + math.pi / 2))
        pb[n + "_Lo"].rotation_euler.x = (.9 if n[0] == "F" else -.75) * bend
    pb["Hips"].rotation_euler.x = .09 * math.sin(a + .8)
    pb["Spine"].rotation_euler.x = -.07 * math.sin(a + .8)
    pb["Neck"].rotation_euler.x = .1 * math.sin(a + 1.6)
    pb["Head"].rotation_euler.x = -.08 * math.sin(a + 1.6)
    pb["Tail"].rotation_euler.x = .35 * math.sin(a + 2.2)
    pb["Tail"].rotation_euler.z = .18 * math.sin(a / 2 * 2)
    pb["Root"].location = (0, 0, .045 * H * abs(math.sin(a)))


def idle(t):
    a = TAU * t
    pb["Spine"].rotation_euler.x = .02 * math.sin(a)
    pb["Neck"].rotation_euler.x = .03 * math.sin(a + 1)
    pb["Head"].rotation_euler.z = .12 * math.sin(a)
    pb["Head"].rotation_euler.x = .04 * math.sin(2 * a)
    pb["Tail"].rotation_euler.z = .3 * math.sin(a * 2)
    pb["Tail"].rotation_euler.x = .08 * math.sin(a)


def hit(t):
    k = math.sin(math.pi * min(1, t * 1.6)) * (1 - t) ** .5
    pb["Hips"].rotation_euler.x = -.12 * k
    pb["Spine"].rotation_euler.z = .18 * k
    pb["Neck"].rotation_euler.x = -.25 * k
    pb["Head"].rotation_euler.z = -.3 * k
    pb["Tail"].rotation_euler.x = -.4 * k
    for n in ("FL", "FR"): pb[n + "_Up"].rotation_euler.x = .25 * k
    pb["Root"].location = (0, 0, .03 * H * k)


make("Idle", 48, idle)
make("Gallop", max(10, round(16 / SPEED)), gallop)
make("Idle_HitReact_Left", 14, hit, cyclic=False)
arm.animation_data.action = bpy.data.actions["Gallop"]
# NLA: her klip ayri izde -> glTF hepsini disa aktarir
for act in bpy.data.actions:
    tr = arm.animation_data.nla_tracks.new(); tr.name = act.name
    tr.strips.new(act.name, 0, act)
arm.animation_data.action = None
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=DST, export_format="GLB", export_animations=True, export_animation_mode="NLA_TRACKS", export_materials="EXPORT")
print("RIG", DST, "feet", {k: [round(x, 2) for x in v] for k, v in feet.items()}, "zb", round(zb, 2), "legtop", round(legtop, 2))
