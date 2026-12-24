from pathlib import Path
import json,hashlib,subprocess,concurrent.futures
from urllib.parse import quote
base=Path('library-media')
groups=dict(Films='mp4 mov webm',Audio='mp3 wav',Artwork='webp png jpg svg jpeg',Captions='vtt',Fonts='woff2',Pages='html',Documents='md pdf csv txt')
def item(p):
 k=next((k for k,v in groups.items() if p.suffix[1:].lower() in v.split()),'Code')
 thumb=''
 if k=='Films' or (k=='Artwork' and p.stat().st_size>180000 and 'checkpoints' not in p.parts):
  t=base/(hashlib.sha1((str(p)+str(p.stat().st_mtime_ns)).encode()).hexdigest()[:16]+'.jpg')
  if not t.exists():
   subprocess.run(['ffmpeg','-loglevel','error','-threads','1']+(['-ss','15' if str(p).startswith('outputs/v4/Reel/') else '2'] if k=='Films' else [])+['-i',str(p),'-frames:v','1','-vf','scale=640:480:force_original_aspect_ratio=decrease','-q:v','4',str(t)])
  if t.exists():thumb=str(t)
 return [str(p),k,thumb,quote(str(p))]
files=[p for root in ['outputs','art','dist','.'] for p in (Path(root).rglob('*') if root!='.' else Path('.').glob('*.md')) if p.is_file() and not p.name.startswith('.')]
with concurrent.futures.ThreadPoolExecutor(4) as pool:
 rows=list(pool.map(item,sorted(files,key=lambda p:(not str(p).startswith('outputs/v4/'),len(p.parts),str(p)))))
(base/'index.js').write_text('const files='+json.dumps(rows)+';')
print(len(rows))
