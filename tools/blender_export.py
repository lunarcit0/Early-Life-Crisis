"""Blender background exporter; not intended for regular Python."""
import bpy, sys, re
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:];dest, fallback_dir, key=Path(args[0]),Path(args[1]),args[2]
root=Path(bpy.data.filepath).parent
# Recover separately downloaded facade maps using the names embedded in the blend file.
for img in list(bpy.data.images):
 if img.source!='FILE' or img.packed_file: continue
 raw=Path(bpy.path.abspath(img.filepath));
 if raw.is_file(): continue
 stem=raw.stem
 matches=list(root.rglob(stem+'.*'))+list(fallback_dir.glob(stem+'.*'))
 if not matches: matches=list(fallback_dir.glob(stem.replace('_2k','_4k')+'.*'))
 if matches:
  img.filepath=str(matches[0]);img.reload()
 else: print('WARNING missing image:',img.name,img.filepath)
# Cap texture size to 2048 pixels (1024 for the heavily instanced tree).
cap=1024 if key=='tree' else 2048
for img in list(bpy.data.images):
 try:
  if img.source not in {'FILE','GENERATED'}:continue
  w,h=img.size
  if max(w,h)>cap:
   ratio=cap/max(w,h);img.scale(max(1,int(w*ratio)),max(1,int(h*ratio)))
  if img.source=='FILE' and img.size[0]>0: img.pack()
 except Exception as e:print('Texture warning:',img.name,e)
# Select meshes, armatures, and necessary parents, excluding cameras/lights.
bpy.ops.object.select_all(action='DESELECT')
scene=bpy.context.scene
for obj in scene.objects:
 if obj.type in {'MESH','ARMATURE','EMPTY','CURVE'} and not obj.hide_render:
  try:obj.hide_set(False);obj.select_set(True)
  except RuntimeError:pass
# Very dense scanned vegetation/rocks can overwhelm a browser; reduce only unrigged meshes.
if key in {'tree','rocks','boulder','hydrant'}:
 for obj in bpy.context.selected_objects:
  if obj.type=='MESH' and len(obj.data.polygons)>35000 and not any(m.type=='ARMATURE' for m in obj.modifiers):
   mod=obj.modifiers.new('Web simplification','DECIMATE');mod.ratio=max(.06,min(1,35000/len(obj.data.polygons)))
# Export GLB with embedded textures and any existing animations.
result=bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',use_selection=True,export_apply=True,export_animations=True)
if 'FINISHED' not in result:raise RuntimeError('GLB export failed')
print('EXPORTED',dest)
