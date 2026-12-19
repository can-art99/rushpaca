"""GLB -> Rushpaca packed static model (.bin): n*12 bytes verts (int16 pos/3000, int8 normal, rgb) + uint16 indices.
python3 -I pack.py in.glb out.bin HEIGHT [colormap 'old=new,...'] ; model scaled so its height = HEIGHT, base at y=0, centered x/z, +Z forward."""
import sys, struct, numpy as np, bpy, bmesh, math
src, out, H = sys.argv[1], sys.argv[2], float(sys.argv[3])
remap = dict(kv.split('=') for kv in sys.argv[4].split(',')) if len(sys.argv) > 4 and sys.argv[4] else {}
ROT = float(sys.argv[5]) if len(sys.argv) > 5 else 0
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
tris = []; cols = []; IMG = {}
def mat_color(mat, uv):
    if mat is None: return (.8, .8, .8)
    b = mat.node_tree.nodes.get('Principled BSDF') if mat.node_tree else None
    if b is None: return (.8, .8, .8)
    inp = b.inputs['Base Color']
    if inp.links and inp.links[0].from_node.type == 'TEX_IMAGE':
        img = inp.links[0].from_node.image
        if img.name not in IMG:
            IMG[img.name] = np.array(img.pixels[:]).reshape(img.size[1], img.size[0], 4)
        a = IMG[img.name]; u, v = uv[0] % 1, uv[1] % 1
        px = a[min(a.shape[0]-1, int(v * a.shape[0])), min(a.shape[1]-1, int(u * a.shape[1]))]
        return tuple(px[:3])
    return tuple(inp.default_value[:3])
for o in [o for o in bpy.data.objects if o.type == 'MESH']:
    dg = bpy.context.evaluated_depsgraph_get()
    me = o.evaluated_get(dg).to_mesh()
    me.transform(o.matrix_world)
    me.calc_loop_triangles()
    uvl = me.uv_layers.active
    for t in me.loop_triangles:
        P = [tuple(me.vertices[i].co) for i in t.vertices]
        uv = np.mean([tuple(uvl.data[l].uv) for l in t.loops], axis=0) if uvl else (0, 0)
        mat = o.material_slots[t.material_index].material if o.material_slots else None
        c = mat_color(mat, uv)
        tris.append(P); cols.append(c)
T = np.array(tris)  # blender Z up, -Y forward -> game: x, z_b -> y, -y_b -> z
G = np.stack([T[..., 0], T[..., 2], -T[..., 1]], -1)
if ROT:
    a = math.radians(ROT); c, s = math.cos(a), math.sin(a)
    x, z = G[..., 0].copy(), G[..., 2].copy(); G[..., 0] = c * x + s * z; G[..., 2] = -s * x + c * z
mn, mx = G.reshape(-1, 3).min(0), G.reshape(-1, 3).max(0)
G = (G - [(mn[0] + mx[0]) / 2, mn[1], (mn[2] + mx[2]) / 2]) * (H / (mx[1] - mn[1]))
C = np.array(cols)
# srgb conversion (blender linear -> display)
C = np.where(C <= .0031308, C * 12.92, 1.055 * np.power(np.clip(C, 0, 1), 1 / 2.4) - .055)
for k, v in remap.items():
    kk = np.array([int(k[i:i+2], 16) / 255 for i in (0, 2, 4)]); vv = np.array([int(v[i:i+2], 16) / 255 for i in (0, 2, 4)])
    m = np.abs(C - kk).max(1) < .06; C[m] = vv
N = np.cross(G[:, 1] - G[:, 0], G[:, 2] - G[:, 0]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
n = len(G) * 3
assert n < 65535 and np.abs(G).max() * 3000 < 32767, (n, np.abs(G).max())
buf = bytearray()
for i in range(len(G)):
    for j in range(3):
        p = np.round(G[i, j] * 3000).astype(int); nn = np.round(N[i] * 127).astype(int); cc = np.round(np.clip(C[i], 0, 1) * 255).astype(int)
        buf += struct.pack('<hhhbbbBBB', *p, *nn, *cc)
buf += struct.pack('<%dH' % n, *range(n))
open(out, 'wb').write(buf)
np.save(out + '.npy', np.concatenate([G.reshape(-1, 3), np.repeat(C, 3, 0)], 1))
print(out, 'verts', n, 'size', [round(x, 2) for x in (G.reshape(-1,3).max(0) - G.reshape(-1,3).min(0))], 'colors', sorted({'%02x%02x%02x' % tuple((c * 255).astype(int)) for c in C})[:12])
