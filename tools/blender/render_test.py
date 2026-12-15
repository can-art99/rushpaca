"""Rushpaca headless Blender smoke test. Does not write game assets."""
import json
from pathlib import Path
import bpy
from mathutils import Vector

root = Path.cwd()
out = root / "blender-output"
out.mkdir(exist_ok=True)
source = root / "tools/blender/input/LAMA_Reference_Hybrid_V2.glb"
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
if source.is_file():
    bpy.ops.import_scene.gltf(filepath=str(source))
    mode = "hybrid_glb"
else:
    # Existing game geometry is enough to verify cloud Blender without new binary assets.
    positions, indices = json.loads((root / "src/meshes.json").read_text())["Llama"]
    verts = [(positions[i]/10000, -positions[i+2]/10000, positions[i+1]/10000)
             for i in range(0, len(positions), 3)]
    faces = [tuple(indices[i:i+3]) for i in range(0, len(indices), 3)]
    mesh = bpy.data.meshes.new("Existing llama base mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new("Existing llama base mesh (not final mascot)", mesh)
    scene.collection.objects.link(obj)
    mat = bpy.data.materials.new("Caramel")
    mat.diffuse_color = (.52,.30,.15,1)
    obj.data.materials.append(mat)
    mode = "repository_base_mesh_smoke_test"
meshes = [o for o in scene.objects if o.type == "MESH"]
if not meshes:
    raise RuntimeError("No mesh")
scene.frame_set(1)
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
points = [obj.evaluated_get(dg).matrix_world @ Vector(c)
          for obj in meshes for c in obj.evaluated_get(dg).bound_box]
lo = Vector(tuple(min(p[i] for p in points) for i in range(3)))
hi = Vector(tuple(max(p[i] for p in points) for i in range(3)))
center = (lo + hi) / 2
size = max((hi-lo).length, .1)
bpy.ops.export_scene.gltf(filepath=str(out/"model.glb"), export_format="GLB")
report = {"mode":mode, "blender":bpy.app.version_string,
          "meshes":len(meshes), "actions":[a.name for a in bpy.data.actions]}
(out/"report.json").write_text(json.dumps(report, indent=2))
def aim(o, target):
    o.rotation_euler = (target-o.location).to_track_quat("-Z","Y").to_euler()
bpy.ops.mesh.primitive_plane_add(size=size*80, location=(center.x,center.y,lo.z-size*.015))
floor = bpy.context.object
floor.name = "Studio floor (render only)"
mat = bpy.data.materials.new("Sand")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (.48,.28,.14,1)
bsdf.inputs["Roughness"].default_value = .85
floor.data.materials.append(mat)
world = bpy.data.worlds.new("Studio")
world.use_nodes = True
world.node_tree.nodes.get("Background").inputs[0].default_value = (.6,.7,.85,1)
world.node_tree.nodes.get("Background").inputs[1].default_value = .35
scene.world = world
for pos, power in [((3,-4,5),250),((-4,-2,3),100),((0,4,4),220)]:
    bpy.ops.object.light_add(type="AREA",location=center+Vector(pos)*size)
    light = bpy.context.object
    light.data.energy = power*size*size
    light.data.shape = "DISK"
    light.data.size = 2.5*size
    aim(light,center)
bpy.ops.object.camera_add()
cam = bpy.context.object
cam.data.type = "ORTHO"
cam.data.ortho_scale = size*1.25
scene.camera = cam
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.resolution_x = 768
scene.render.resolution_y = 768
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
for name,direction in [("view_01",(3,-4,2)),("view_02",(-3,4,2)),("game_view",(3,-4,7))]:
    cam.location = center+Vector(direction).normalized()*size*3
    aim(cam,center)
    scene.render.filepath = str(out/(name+".png"))
    bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/"studio.blend"))
print(json.dumps(report))
