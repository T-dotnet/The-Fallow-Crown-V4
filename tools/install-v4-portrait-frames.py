"""Refresh the local V4 portrait and Company UI files, retaining a rollback copy."""
from pathlib import Path
import os, shutil, tempfile
root=Path.home()/'Library/Application Support/The Fallow Crown V4'
game=root/'game/dist'
source=Path('dist')
assert (game/'v4/company/stone.html').is_file()
paths=[*('v4/company/'+x for x in ['stone.html','stone.mjs','character.mjs','character.css','folio.css','stage.css','folios.mjs']),
       'v4/ui/bands.css','v4/ui/manuscript.css','v4/ui/rail.css','v4/ui/battle-portrait.mjs',
       'v3/command/field.mjs','v3/glassfen/hud.mjs',
       *('v4/art/battle-portraits/'+x+'.png' for x in ['archer','mage','guard']),
       *('v4/art/battle-portraits/'+x+'.webp' for x in ['healer','smith','scout','torch','marshal'])]
backup=Path(tempfile.mkdtemp(prefix='before-portrait-frames-',dir=root))
with tempfile.TemporaryDirectory(dir=root) as tmp:
 stage=Path(tmp)
 changes=[]
 for f in paths+['v4/icon.css']:
  old=game/f
  assert not old.is_symlink()
  if f=='v4/icon.css':
   data=old.read_text()
   for imp in ['@import url("./ui/manuscript.css");','@import url("./ui/bands.css");']:
    if imp not in data:data=imp+'\n'+data
   data=data.encode()
  else:data=(source/f).read_bytes()
  if old.exists() and old.read_bytes()==data:continue
  if old.exists():
   (backup/f).parent.mkdir(parents=True,exist_ok=True)
   shutil.copy2(old,backup/f)
  (stage/f).parent.mkdir(parents=True,exist_ok=True)
  (stage/f).write_bytes(data)
  changes.append(f)
 (backup/'new-files.txt').write_text('\n'.join(f for f in changes if not (game/f).exists()))
 for f in changes:
  (game/f).parent.mkdir(parents=True,exist_ok=True)
  os.replace(stage/f,game/f)
print('Backup',backup,'Updated',len(changes),'files')
