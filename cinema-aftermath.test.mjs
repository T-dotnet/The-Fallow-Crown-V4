import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {chapters} from './dist/shrine/chronicle.mjs';
import {reelById} from './dist/shrine/cinema-catalog.mjs';
import {aftermathFilms} from './dist/shrine/cinema-aftermath.mjs';
import {takes} from './dist/shrine/aftermath-timing.mjs';
import {makeCast} from './dist/shrine/cinema-cast.mjs';
import {cameraAt} from './dist/shrine/cinema-stage.mjs';
import * as fen from './dist/shrine/glassfen-board.mjs';
import {roadBoard} from './dist/shrine/road-board.mjs';
import {axes} from './dist/shrine/director.mjs';

const codas=chapters.filter(c=>c.id!=='bell');
test('the six Act I victories keep their original three speakers and takes without replacing the Bell',()=>{
 assert.deepEqual(Object.keys(aftermathFilms),codas.map(c=>c.id+'-out'));
 for(const c of codas){
  const reel=reelById(c.id+'-out');
  assert.equal(reel.shots.length,3,c.id);
  assert.deepEqual(reel.shots.map(s=>s.caption),c.closing);
  assert.deepEqual(reel.shots.map(s=>s.duration),takes[reel.id]);
  assert.ok(reel.shots.some(s=>Math.max(s.from[2],s.to[2])>3.5),c.id+' establishing view');
  assert.ok(reel.shots.some(s=>Math.min(s.from[2],s.to[2])<1.7),c.id+' detail');
 }
});

test('Eighteen Houses holds Sera at Mara’s scale with her eyes up and the feather below the title',async()=>{
 const reel=reelById('archive-out'),[read,reply]=reel.shots;
 const art={actors:new T.Group(),paint:new T.MeshBasicMaterial()};
 const {crew,update,mark}=await makeCast(art,reel,roadBoard('archive'));
 const head=crew.scribe.neck.children.find(m=>m.isMesh);
 const vertices=head.geometry.attributes.position;
 const tip=new T.Vector3();
 for(let i=0;i<vertices.count;i++)if(vertices.getY(i)>tip.y)tip.fromBufferAttribute(vertices,i);
 assert.ok(tip.y>.33,'Sera wears her quill');
 for(const t of [.9,1]){
  const poses=update(read,t,read.start+t*read.duration+2.18);
  const position=key=>poses[key]?.pos??mark(key);
  const feather=head.localToWorld(tip.clone());
  const face=head.getWorldDirection(new T.Vector3());
  for(const [w,h] of [[390,844],[1055,979],[1440,810],[844,390],[667,375]]){
   const view=cameraAt(read,t,w/h,position,h<506);
   const cut=cameraAt(reply,0,w/h,position,h<506);
   const {up,toward}=axes(view.yaw,view.pitch);
   const y=.5-feather.clone().sub(new T.Vector3(...view.look)).dot(new T.Vector3(...up))*w/h/view.span;
   assert.ok(y>.12,'quill too high at '+w+'×'+h);
   assert.ok(face.dot(new T.Vector3(...toward))>.92,'Sera is looking down');
   assert.ok(Math.abs(view.span/cut.span-1)<.15,'camera changes scale across the cut');
  }
 }
});

test('Act I victory close-ups keep the speaker’s moving face above captions, including on a seek',async()=>{
 const paint=new T.MeshBasicMaterial();
 const V=xyz=>new T.Vector3(...xyz);
 const speakers={Tovin:'guard',Sera:'scribe',Mara:'mara'};
 for(const {id} of codas){
  const reel=reelById(id+'-out'),board=id==='glassfen'?fen:roadBoard(id);
  const art={actors:new T.Group(),paint};
  const {crew,update,mark}=await makeCast(art,reel,board);
  if(crew.scribe)assert.equal(crew.scribe.speaker,'Sera');
  const framed=new Set();
  for(const shot of [...reel.shots].reverse()){
   const who=speakers[shot.caption.speaker];
   if(!who||shot.from[0]!==who&&shot.to[0]!==who)continue;
   framed.add(who);
   const actor=crew[who];
   for(const t of [1,.53,.18,0]){
    // Ford opens on the orders themselves before revealing the reader.
    if(id==='ford'&&shot.index===0&&t<.53)continue;
    const poses=update(shot,t,shot.start+t*shot.duration+2.18);
    const eye=actor.neck.localToWorld(V([0,.112,.099]));
    const face=V([0,0,1]).applyQuaternion(actor.neck.getWorldQuaternion(new T.Quaternion()));
    for(const [w,h] of [[390,844],[1055,979],[1440,810],[844,390]]){
     const view=cameraAt(shot,t,w/h,key=>poses[key]?.pos??mark(key),h<506);
     const {up,right,toward}=axes(view.yaw,view.pitch);
     const subject=eye.clone().sub(V(view.look));
     const x=.5+subject.dot(V(right))/view.span,y=.5-subject.dot(V(up))*w/h/view.span;
     const label=reel.id+' shot '+shot.index+' at '+w+'×'+h+' t='+t;
     assert.equal(actor.root.visible,true,label);
     assert.ok(x>.1&&x<.9&&y>.1&&y<.67,label+' face at '+x+', '+y);
     assert.ok(face.dot(V(toward))>.31,label+' turned away');
     assert.ok(subject.dot(V(toward))+.15<(shot.clip??Math.max(.66,view.width*.465)),label+' near plane');
    }
   }
  }
  assert.deepEqual(framed,new Set(Object.keys(crew)));
 }
});
