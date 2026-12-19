"""Frame-accurate edit list for The Company. Endpoints are exclusive."""
from pathlib import Path
import os

DIR=Path(__file__).resolve().parent
REPO=DIR.parents[2]
ART=REPO/'dist/shrine/art'
VENDOR=ART.parent/'vendor'
OUT=Path(os.environ.get('FILM_DIR','/tmp/films'))
WORK=OUT/'company'
BELL=Path(os.environ.get('BELL_CAPTURE','/tmp/fg-bell-film'))
W,H,FPS=1280,720,24
LENGTH=72
END=LENGTH*FPS
CUTS=[
 ('toll',54),('quay',72),('market',36),
 ('ivo',30),('ivo-joined',30),('ana',24),('ana-joined',36),
 ('march-forecast',36),('advance',24),
 ('archer',60),('arrow-forecast',24),('arrow',42),('ambush',30),
 ('healer',60),('mend-forecast',24),('mend',42),
 ('advance-sela',30),('mage',60),('frost-forecast',24),('frost',54),
 ('guard',78),('ward-forecast',24),('oath',123),('home',63),
 ('basilica',72),('arena',35),('approach',21),('counter',54),
 ('bolt-forecast',25),('bolt',51),('incense',52),
 ('fist',46),('halo',49),('censer',59),('judgment',57),
 ('crown',127)
]
START={}
DURATION=dict(CUTS)
i=0
for name,length in CUTS:
    START[name]=i
    i+=length
assert i==END
def at(name,offset=0):
    return START[name]/FPS + offset
# The source recording is also 24 fps. Do not select the exposed heart
# strike or ruin. Frame 501 is the last safe frame of the boss fight.
# Hold the last toll frame during its fade. The outgoing frame is 336,
# leaving frame 337 and the sound of the halo strike for the third act.
BELL_CLIPS=dict(toll=284,arena=0,approach=35,counter=56,
                **{'bolt-forecast':110},bolt=135,incense=186,
                fist=238,halo=337,censer=386,judgment=445)
SOURCE_LENGTH={**DURATION,'toll':53}
def source_frame(name,i):
    assert 0<=i<DURATION[name]
    return BELL_CLIPS[name]+min(i,SOURCE_LENGTH[name]-1)
def event_clip(source):
    return next((name for name,start in BELL_CLIPS.items()
                 if start<=source<start+SOURCE_LENGTH[name]),None)
for name in BELL_CLIPS:
    for frame in range(DURATION[name]):
        index=source_frame(name,frame)
        assert index<502 and event_clip(index)==name,('Overlapping footage or sound',name,index)
if __name__=='__main__':
    for name,length in CUTS:
        print(f'{name:17s} {START[name]:4d}  {at(name):6.2f}  {length/FPS:6.2f}')
