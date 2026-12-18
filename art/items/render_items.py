"""Paket (.bin) modellerini oyundaki donusumleriyle dizip Cycles ile render eder.
python3 -I render_items.py <cikti.png> <satir_y> name=path ... [--row name=path ...]
"""
import bpy, sys, math, struct, os
from mathutils import Vector, Matrix
args = sys.argv[1:]
OUT = args.pop(0)
rows = [[]]
for a in args:
    if a == '--row': rows.append([]); continue
    n, rest = a.split('=', 1); path, cnt = rest.rsplit(':', 1); rows[-1].append((n, path, int(cnt)))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
mat = bpy.data.materials.new('vc'); mat.use_nodes = True
nt = mat.node_tree; bsdf = nt.nodes['Principled BSDF']
vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
nt.links.new(vc.outputs[0], bsdf.inputs[0]); bsdf.inputs['Roughness'].default_value = .55


def load(name, path, n, ox, oy):
    b = open(path, 'rb').read()
    rest = (len(b) - n * 12) // 6 * 6
    idx = struct.unpack('<%dH' % (rest // 2), b[n * 12:n * 12 + rest])
    verts, cols = [], []
    for i in range(n):
        x, y, z, nx, ny, nz, r, g, bb = struct.unpack('<hhhbbbBBB', b[i * 12:i * 12 + 12])
        p = Vector((x / 3000, y / 3000, z / 3000))  # oyun koordinati (Y yukari)
        if name in ('Shield', 'Dash', 'Triple'):  # qs(): translate(0,-1,0) + rotateX(-.89), sonra y=1.11, olcek .87
            p = Matrix.Rotation(-.89, 3, 'X') @ (p - Vector((0, 1, 0))); p = p * .87 + Vector((0, 1.11, 0))
        elif name == 'Amber':
            p = (p - Vector((0, .58, 0))) * 1.12 + Vector((0, .63, 0))
        elif name == 'Wool':
            p = p * 1.28 + Vector((0, .29 * 1.28 + .19, 0))
        verts.append((p.x + ox, -p.z + oy, p.y)); cols.append((r / 255, g / 255, bb / 255, 1))
    tris = [idx[i:i + 3] for i in range(0, len(idx), 3)]
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], tris); me.update()
    ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
    for poly in me.polygons:
        for li, vi in zip(poly.loop_indices, poly.vertices): ca.data[li].color_srgb = cols[vi]
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)


for r, row in enumerate(rows):
    for i, (name, path, cnt) in enumerate(row):
        load(name, path, cnt, (i - (len(row) - 1) / 2) * 2.6, -r * 3.0)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (.9, .78, .62, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .6
bpy.ops.mesh.primitive_plane_add(size=80); g = bpy.context.object
m = bpy.data.materials.new('g'); m.use_nodes = True
m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.82, .55, .33, 1)
m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .95; g.data.materials.append(m)
sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 3.6; sun.angle = .09; sun.color = (1, .93, .82)
so = bpy.data.objects.new('s', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(40), 0, math.radians(-30))
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True
sc.render.resolution_x = 1600; sc.render.resolution_y = 500 + 380 * (len(rows) - 1)
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 13.5
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
cy = -(len(rows) - 1) * 1.5
tgt = Vector((0, cy, .6))
co.location = tgt + Vector((0, -math.cos(.89), math.sin(.89))) * 20
co.rotation_euler = (tgt - co.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
