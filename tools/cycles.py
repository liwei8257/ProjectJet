"""Render the exact GLB and perspective camera exported by the lab."""
import bpy
from pathlib import Path
from mathutils import Vector
import sys
root=Path(__file__).resolve().parents[1]
out=root/'public'/'bench'
out.mkdir(parents=True,exist_ok=True)
ids=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else range(5)
for i in ids:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(root/'artifacts'/'bench'/f'{i}.glb'))
    s=bpy.context.scene
    s.camera=next(o for o in s.objects if o.type=='CAMERA')
    s.render.resolution_x,s.render.resolution_y=1280,800
    s.render.resolution_percentage=100
    s.render.engine='CYCLES'
    s.cycles.samples=12
    s.cycles.use_denoising=True
    s.cycles.max_bounces=6
    s.world=bpy.data.worlds.new('Studio')
    s.world.color=(.31,.34,.38)
    for loc,power,size in [((-4,-3,5),1000,3),((3,2,4),580,2),((0,-4,2),130,5)]:
        bpy.ops.object.light_add(type='AREA',location=loc)
        light=bpy.context.object
        light.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
        light.data.energy=power
        light.data.size=size
    s.render.filepath=str(out/f'{i}.png')
    bpy.ops.render.render(write_still=True)
