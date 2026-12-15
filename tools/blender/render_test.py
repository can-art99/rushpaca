"""Isolated, CPU-only previews. Does not write to any game directory."""
from pathlib import Path
import hashlib
import json
import math
import struct
import sys

import bpy
import numpy as np
from mathutils import Vector

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "blender-output"
SOURCE = HERE / "input" / "LAMA_Reference_Hybrid_V2.glb"
OUT.mkdir(exist_ok=True)
sys.path.insert(0, str(HERE))


def check_glb(path, required=()):
    with path.open("rb") as stream:
        magic, version, size, length, tag = struct.unpack("<4sIII4s", stream.read(20))
        assert (magic, version, size, tag) == (b"glTF", 2, path.stat().st_size, b"JSON")
        data = json.loads(stream.read(length))
        binary, kind = struct.unpack("<I4s", stream.read(8))
        assert kind == b"BIN\0" and stream.tell() + binary == size
    assert data["meshes"] and data["nodes"]
    for view in data["bufferViews"]:
        assert view.get("byteOffset", 0) + view["byteLength"] <= binary
    clips = {}
    for animation in data.get("animations", []):
        samplers = animation["samplers"]
        assert samplers and animation["channels"]
        ends = [data["accessors"][s["input"]]["max"][0] for s in samplers]
        clips[animation["name"]] = round(max(ends), 4)
        assert max(ends) > 0
    assert not set(required).difference(clips), (required, list(clips))
    return {"meshes":len(data["meshes"]), "bytes":size, "clips_seconds":clips,
            "sha256":hashlib.sha256(path.read_bytes()).hexdigest()}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 24
    return scene


def output_glb(scene, name, required):
    scene.frame_set(1)
    path = OUT / (name + ".glb")
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB",
        export_animation_mode="NLA_TRACKS", export_animations=True,
        export_frame_range=False, export_apply=False, export_cameras=False, export_lights=False)
    return check_glb(path, required)


def material(name, color, rough=.67, alpha=1, metal=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value = (*color, 1)
    node.inputs["Roughness"].default_value = rough
    node.inputs["Metallic"].default_value = metal
    node.inputs["Alpha"].default_value = alpha
    if alpha < 1:
        mat.blend_method = "BLEND"
    return mat


def aim(obj, at):
    obj.rotation_euler = (Vector(at)-obj.location).to_track_quat("-Z", "Y").to_euler()


def studio(scene, center, width, ground, dark=False):
    # Debian/Ubuntu builds can lack OIDN even if Cycles exposes use_denoising.
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 20
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 3
    scene.cycles.transparent_max_bounces = 8
    scene.render.resolution_x = 768
    scene.render.resolution_y = 768
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "AgX"
    bpy.ops.mesh.primitive_plane_add(size=width*100, location=(0,0,ground))
    floor = bpy.context.object
    floor.name = "Preview only"
    floor.data.materials.append(material("Ground", (.034,.06,.081) if dark else (.42,.225,.088)))
    scene.world = bpy.data.worlds.new("Studio")
    scene.world.use_nodes = True
    light = scene.world.node_tree.nodes.get("Background")
    light.inputs[0].default_value = (.68,.82,1,1)
    light.inputs[1].default_value = .45
    for offset, watts, color, radius in [
            ((-1,-1,1.05), 91, (1,.84,.65), .79),
            ((1,0,1), 22, (.68,.88,1), 1.3),
            ((-.5,1.6,1.4), 86, (1,.72,.38), .61)]:
        bpy.ops.object.light_add(type="AREA", location=center + Vector(offset)*width)
        obj = bpy.context.object
        obj.data.energy = watts*width*width
        obj.data.color = color
        obj.data.shape = "DISK"
        obj.data.size = width*radius
        aim(obj, center)
    bpy.ops.object.camera_add()
    cam = bpy.context.object
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = width
    scene.camera = cam
    return cam


def render(scene, name, center, direction):
    cam = scene.camera
    cam.location = center + Vector(direction).normalized() * cam.data.ortho_scale*3
    aim(cam, center)
    path = OUT / (name + ".png")
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(str(path), check_existing=False)
    w,h = img.size
    px = np.empty(w*h*4, dtype=np.float32)
    img.pixels.foreach_get(px)
    rgb = px.reshape(-1,4)[:,:3]
    assert (w,h)==(scene.render.resolution_x,scene.render.resolution_y)
    assert np.isfinite(rgb).all() and rgb.std()>.015 and np.ptp(rgb)>.09, name
    bpy.data.images.remove(img)
    report["renders"][name] = [w,h]


def bind_track(obj, label):
    ad = obj.animation_data
    action = ad.action
    for fcurve in action.fcurves:
        for point in fcurve.keyframe_points:
            point.interpolation = "LINEAR"
    track = ad.nla_tracks.new()
    track.name = label
    track.strips.new(label, 1, action)
    ad.action = None


def character():
    scene = reset()
    if SOURCE.is_file():
        info = check_glb(SOURCE, ["Idle","Walk","Run","Spit","FartBoost","Idle_HitReact_Left"])
        bpy.ops.import_scene.gltf(filepath=str(SOURCE))
        rig = next(o for o in scene.objects if o.type == "ARMATURE")
        assert all(bpy.data.objects.get(n) for n in ["SpitOrigin","FartOrigin"])
        tracks = rig.animation_data.nla_tracks
        rig.animation_data.action = tracks["Idle"].strips[0].action
        required = info["clips_seconds"].keys()
        report["mode"] = "hybrid"
    else:
        # A diagnostic from the public base mesh, never presented as the actual character.
        pos, idx = json.loads((ROOT / "src/meshes.json").read_text())["Llama"]
        verts = [(pos[i]/10000, -pos[i+2]/10000, pos[i+1]/10000) for i in range(0,len(pos),3)]
        mesh = bpy.data.meshes.new("Public mesh fixture")
        mesh.from_pydata(verts, [], [tuple(idx[i:i+3]) for i in range(0,len(idx),3)])
        mesh.update()
        obj = bpy.data.objects.new("Fixture", mesh)
        scene.collection.objects.link(obj)
        obj.data.materials.append(material("Caramel",(.52,.26,.086)))
        for frame in (1,7,13,19,25):
            obj.rotation_euler.z = (frame-1)*math.pi/12
            obj.keyframe_insert(data_path="rotation_euler",frame=frame)
        bind_track(obj,"Turntable")
        required = ["Turntable"]
        report["mode"] = "public_mesh_fixture"
    scene.frame_set(1)
    report["assets"]["model"] = output_glb(scene, "model", required)
    if SOURCE.is_file():
        rig.animation_data.action = tracks["Idle"].strips[0].action
    scene.frame_set(1)
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for obj in scene.objects:
        if obj.type=="MESH" and obj.visible_get() and not obj.hide_render:
            e = obj.evaluated_get(dg)
            pts.extend(e.matrix_world @ v.co for v in e.data.vertices)
    low = Vector(tuple(min(p[i] for p in pts) for i in range(3)))
    high = Vector(tuple(max(p[i] for p in pts) for i in range(3)))
    center = (low+high)*.5
    width = max(high-low)*1.28
    studio(scene,center,width,low.z-.004)
    for name, direction in [("view_01",(3,-2.9,1.15)),("view_02",(-3,2,1.1)),("game_view",(2,3,6))]:
        if SOURCE.is_file() and name=="game_view":
            rig.animation_data.action = tracks["Run"].strips[0].action
            scene.frame_set(5)
        render(scene,name,center,direction)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"studio.blend"),compress=True)


def verify_round_trip(name):
    scene = reset()
    bpy.ops.import_scene.gltf(filepath=str(OUT/(name+".glb")))
    expected = report["assets"][name]["clips_seconds"]
    motions = {}
    for obj in scene.objects:
        if obj.animation_data:
            for track in obj.animation_data.nla_tracks:
                act = track.strips[0].action
                span = max((np.ptp([p.co.y for p in fc.keyframe_points])
                            for fc in act.fcurves if len(fc.keyframe_points)>1), default=0.)
                motions[track.name] = max(motions.get(track.name,0), float(span))
    assert all(motions.get(k,0)>1e-6 for k in expected), (name,expected,motions)
    assert any(o.type=="MESH" and len(o.data.polygons)>0 for o in scene.objects)
    if name=="model" and report["mode"]=="hybrid":
        assert any(o.type=="ARMATURE" for o in scene.objects)
        assert all(bpy.data.objects.get(n) for n in ["SpitOrigin","FartOrigin"])
    report["assets"][name]["motion_verified"] = sorted(motions)


report = {"mode":None,"blender":bpy.app.version_string,"numpy":np.__version__,"assets":{},"renders":{}}
character()
from vfx import generate
generate(reset,output_glb,bind_track,material,studio,render,report)
for asset in report["assets"]:
    verify_round_trip(asset)
(OUT/"report.json").write_text(json.dumps(report,indent=2))
print("RUSHPACA VERIFIED",json.dumps(report))
