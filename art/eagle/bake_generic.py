"""Kutup ayisi GLB -> Rushpaca kare kare kose verisi (kurt ile ayni bicim).
python3 -I bake_bear.py ayi.glb cikti_klasoru
Cikti: bear.json (names, palette, indices, swatches, clips, count) + her klip icin .bin (Int16, *2e-4).
Eksenler: oyun Y yukari, +Z ileri  <-  Blender Z yukari, -Y ileri.
"""
import sys, os, json, hashlib, math
import numpy as np
import bpy

SRC, OUT = sys.argv[1], sys.argv[2]
SCALE = float(os.environ.get("SCALE", "1.0"))
PREFIX = os.environ.get("PREFIX", "Eagle")
CLIPS = os.environ.get("CLIPS", "Fly,Glide,Dive,Hit").split(",")
LIFT = os.environ.get("LIFT", "0") == "1"
YOFF = float(os.environ.get("YOFF", "0"))
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
sc = bpy.context.scene
arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
me = max([o for o in bpy.data.objects if o.type == "MESH" and not o.name.startswith("Icosphere")], key=lambda o: len(o.data.vertices))
fps = sc.render.fps / sc.render.fps_base

names = [s.material.name for s in me.material_slots]

# ust uste duran (dikis) koseleri birlestir: veri boyutu kurtla ayni seviyeye iner
import bmesh
bm = bmesh.new()
bm.from_mesh(me.data)
before = len(bm.verts)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
bm.to_mesh(me.data)
bm.free()
me.data.update()
print("WELD", before, "->", len(me.data.vertices))


def hexcol(m):
    c = m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value
    out = ""
    for x in c[:3]:
        x = 12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055
        out += "%02x" % max(0, min(255, round(x * 255)))
    return out


palette = [hexcol(s.material) for s in me.material_slots]

# topoloji: her (kose, malzeme) cifti tek oyun kosesi olur
dg = bpy.context.evaluated_depsgraph_get()
base = me.evaluated_get(dg).to_mesh()
base.calc_loop_triangles()
key_index, src_vert, swatches, indices = {}, [], [], []
for tri in base.loop_triangles:
    mi = tri.material_index
    for vi in tri.vertices:
        k = (vi, mi)
        if k not in key_index:
            key_index[k] = len(src_vert)
            src_vert.append(vi)
            swatches.append(mi)
        indices.append(key_index[k])
# Blender ucgen yonu, Y<->Z degisiminde ters doner: sirayi cevir
indices = [x for i in range(0, len(indices), 3) for x in (indices[i], indices[i + 2], indices[i + 1])]
src_vert = np.array(src_vert)
me.evaluated_get(dg).to_mesh_clear()


def frame_positions():
    dg = bpy.context.evaluated_depsgraph_get()
    m = me.evaluated_get(dg).to_mesh()
    co = np.empty(len(m.vertices) * 3, dtype=np.float64)
    m.vertices.foreach_get("co", co)
    me.evaluated_get(dg).to_mesh_clear()
    co = co.reshape(-1, 3)
    M = np.array(me.matrix_world)
    co = co @ M[:3, :3].T + M[:3, 3]
    g = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1) * SCALE
    return g


# soketler: burun ucu, bas tepesi, govde ortasi (rest pozda en yakin koseler)
arm.animation_data_create()
for _t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(_t)
arm.animation_data.action = None
sc.frame_set(0)
rest = frame_positions()
nose = int(np.argmax(rest[:, 2]))
headtop = int(np.argmax(rest[:, 1] - 0.0 * rest[:, 2] + (rest[:, 2] > rest[:, 2].max() - 1.2) * 10))
mid = int(np.argmin(np.linalg.norm(rest - rest.mean(0), axis=1)))
sockets = [nose, headtop, mid]

clips = {}
for name in CLIPS:
    act = [a for a in bpy.data.actions if a.name == name or a.name.endswith("|" + name)][0]
    arm.animation_data.action = act
    try:
        if act.slots:
            arm.animation_data.action_slot = act.slots[0]
    except Exception:
        pass
    f0, f1 = [int(round(x)) for x in act.frame_range]
    frames = []
    step = int(os.environ.get("STEP_" + name, "1"))
    fl = list(range(f0, f1 + 1, step))
    if fl[-1] != f1:
        fl.append(f1)
    for f in fl:
        sc.frame_set(f)
        p = frame_positions()
        lift = max(0.0, -p[src_vert][:, 1].min()) if LIFT else YOFF
        p = p + np.array([0, lift, 0])
        allp = np.concatenate([p[src_vert], p[sockets]], 0)
        frames.append(allp)
    data = np.round(np.stack(frames, 0) / 2e-4)
    assert np.abs(data).max() < 32767, "olcek cok buyuk"
    raw = data.astype("<i2").tobytes()
    h = hashlib.sha1(raw).hexdigest()[:8]
    fn = f"{PREFIX}{name}-{h}.bin"
    open(os.path.join(OUT, fn), "wb").write(raw)
    clips[name] = {"time": (f1 - f0) / fps, "count": len(frames), "file": fn}
    ext = np.stack(frames)[:, :len(src_vert)]
    print("CLIP", name, len(frames), "time", round((f1 - f0) / fps, 3), "min", ext.min((0, 1)).round(2), "max", ext.max((0, 1)).round(2))

out = {"names": names, "palette": palette, "indices": indices, "swatches": swatches,
       "clips": clips, "count": int(len(src_vert))}
json.dump(out, open(os.path.join(OUT, "bear.json"), "w"))
print("VERTS", len(src_vert), "TRIS", len(indices) // 3, "palette", palette)
