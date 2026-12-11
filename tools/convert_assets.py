#!/usr/bin/env python3
"""Run with normal Python 3; calls an installed Blender in background per asset."""
import argparse, os, shutil, subprocess, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
MODELS={
 'modular_urban_apartments_facade_4k(1).blend':'facade', 'phil.blend':'phil',
 'island_tree_03_4k.blend.zip':'tree','dandelion_01_4k.blend.zip':'dandelion',
 'namaqualand_boulder_02_4k.blend.zip':'boulder','namaqualand_rocks_01_4k.blend.zip':'rocks',
 'rollershutter_window_01_4k.blend.zip':'shutter_window','rollershutter_door_4k.blend.zip':'shutter_door',
 'dining_table_4k.blend.zip':'table','covered_car_4k.blend.zip':'covered_car',
 'street_lamp_01_4k.blend.zip':'lamp','security_camera_02_4k.blend.zip':'camera',
 'fire_hydrant_4k.blend.zip':'hydrant','korean_public_payphone_01_4k.blend.zip':'payphone'}

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('asset_folder',type=Path);p.add_argument('--blender');p.add_argument('--force',action='store_true');args=p.parse_args()
 blender=args.blender or os.getenv('BLENDER_PATH') or shutil.which('blender') or '/Applications/Blender.app/Contents/MacOS/Blender'
 if not Path(blender).is_file() and not shutil.which(blender): p.error('Install Blender (a version compatible with the source .blend files), or specify --blender PATH.')
 out=ROOT/'public'/'assets';out.mkdir(parents=True,exist_ok=True);fail=[];missing=[]
 for name,key in MODELS.items():
  dest=out/(key+'.glb')
  if dest.exists() and not args.force: print('Already converted:',key);continue
  candidates=list(args.asset_folder.rglob(name));
  if not candidates and key=='facade': candidates=list(args.asset_folder.rglob('modular_urban_apartments_facade_4k.blend'))
  if not candidates: print('Missing:',name);missing.append(key);continue
  src=candidates[0]
  with tempfile.TemporaryDirectory(prefix='urban-convert-') as tmp:
   tmp=Path(tmp)
   if src.suffix=='.zip':
    with zipfile.ZipFile(src) as z:
     for entry in z.infolist():
      target=(tmp/entry.filename).resolve()
      if not target.is_relative_to(tmp.resolve()): raise RuntimeError('Unsafe archive entry: '+entry.filename)
     z.extractall(tmp)
    files=list(tmp.rglob('*.blend'))
    if not files: fail.append(key);continue
    blend=files[0]
   else: blend=src
   print('\nConverting',key,flush=True)
   result=subprocess.run([str(blender),'-b',str(blend),'--python',str(ROOT/'tools'/'blender_export.py'),'--',str(dest),str(out),key],check=False)
   if result.returncode or not dest.exists(): fail.append(key)
 print('\nMissing sources:',', '.join(missing) or 'none');print('Failed exports:',', '.join(fail) or 'none')
 if fail: raise SystemExit(1)
if __name__=='__main__': main()
