"""The cut list with a start frame for every shot. 96 BPM: 15 frames a beat."""
import json,os
from pathlib import Path
HERE=Path(__file__).resolve().parent
REPO=HERE.parents[2]
WORK=Path(os.environ.get('DESCENT','/tmp/films/descent'))
CUT=json.loads((HERE/'cut.json').read_text())
FPS,BEAT,BAR=24,15,60
at=0
SHOTS={}
for s in CUT['shots']:
    s['start']=at;at+=s['n'];SHOTS[s['key']]=s
FRAMES=at
LENGTH=FRAMES/FPS
def when(key,offset=0):return (SHOTS[key]['start']+offset)/FPS
if __name__=='__main__':
    for s in CUT['shots']:print(f"{s['start']/FPS:6.2f}  {s['start']/BAR:5.2f}  {s['n']:4d}  {s['key']}")
    print(FRAMES,LENGTH)
