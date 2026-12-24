"""Install a standalone, read-only snapshot of the visual library on macOS."""
import ctypes,json,os,plistlib,shutil,socket,subprocess,tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
home=Path.home()
dest=home/'Library/Application Support/The Fallow Crown Gallery'
label='local.fallowcrown.gallery'
plist=home/'Library/LaunchAgents'/(label+'.plist')
domain='gui/'+str(os.getuid())
if dest.exists() or plist.exists():
    raise SystemExit('Gallery already installed')
with socket.socket() as sock:
    sock.bind(('127.0.0.1',8006))
clone=ctypes.CDLL(None,use_errno=True).clonefile
rows=json.loads((root/'library-media/index.js').read_text()[12:-1])
paths={'Gallery.html','library-media/style.css','library-media/index.js','library-media/gallery.js'}
for p,_,thumb,_ in rows:
    paths.add(p)
    if thumb: paths.add(thumb)
with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
    stage=Path(tmp)/'gallery'
    public=stage/'public'
    for name in sorted(paths):
        src=root/name
        if Path(name).is_absolute() or '..' in Path(name).parts or src.resolve()!=src or not src.is_file():
            raise ValueError(name)
        target=public/name
        target.parent.mkdir(parents=True,exist_ok=True)
        if clone(os.fsencode(src),os.fsencode(target),0):
            raise OSError(ctypes.get_errno(),name)
    catalog=(root/'Fallow-Crown-Library.html').read_text().replace(root.as_uri()+'/', '/')
    (public/'Fallow-Crown-Library.html').write_text(catalog)
    (stage/'offline').mkdir()
    for src,out in [('offline/serve.py','offline/serve.py'),('serve-v4.py','gallery_media.py'),('serve-gallery.py','server.py')]:
        shutil.copyfile(root/'tools'/src,stage/out)
    stage.rename(dest)
with plist.open('xb') as f:
    plistlib.dump(dict(Label=label,RunAtLoad=True,KeepAlive=True,ThrottleInterval=3,
        ProgramArguments=['/usr/bin/python3','-B',str(dest/'server.py')],WorkingDirectory=str(dest)),f)
subprocess.run(['launchctl','bootstrap',domain,str(plist)],check=True)
print('Installed',len(paths),'files')
