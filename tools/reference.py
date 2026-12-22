"""P1 background render, independent of Blender startup files."""
from pathlib import Path
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 4
scene.cycles.use_denoising = False
scene.render.resolution_x = 640
scene.render.resolution_y = 360
scene.render.resolution_percentage = 100
bpy.ops.mesh.primitive_cube_add()
cube = bpy.context.object
bpy.ops.object.camera_add(location=(4, -6, 3))
scene.camera = bpy.context.object
scene.camera.rotation_euler = (-scene.camera.location).to_track_quat('-Z', 'Y').to_euler()
bpy.ops.object.light_add(type='AREA', location=(2, -3, 5))
bpy.context.object.data.energy = 800
output = Path(__file__).resolve().parents[1] / 'artifacts' / 'blender.png'
output.parent.mkdir(exist_ok=True)
bpy.ops.object.select_all(action='DESELECT')
cube.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(output.with_suffix('.glb')), use_selection=True)
scene.render.filepath = str(output)
bpy.ops.render.render(write_still=True)
