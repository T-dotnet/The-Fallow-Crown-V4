import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Vector4,BufferGeometry,Float32BufferAttribute} from './dist/shrine/vendor/three.module.min.js';
import {createDirector,lineTrack,blinkAt} from './dist/v5/film/acting.mjs';
import {articulation} from './dist/v5/film/lines.mjs';
import {mouths,tones} from './dist/v5/film/mouths.mjs';
import {brightness,envelope} from './tools/films/mouths.mjs';
import {filmClock,filmScale} from './dist/v5/film/cadence.mjs';
import {clothNormals} from './dist/v5/film/cloth.mjs';
import {atmosphere} from './dist/v5/film/atmosphere.mjs';
import {breathe} from './dist/v5/film/camera.mjs';
import {reelById} from './dist/shrine/cinema-catalog.mjs';
import {scenePlan} from './dist/lantern/cutscene.mjs';
import {heroicPlan} from './dist/v3/heroic/film.mjs';

function player(name,x){
 const root=new Group(),torso=new Group(),neck=new Group();
 root.position.x=x;root.add(torso);torso.add(neck);neck.position.y=1.1;
 const arms=[-1,1].map(sign=>{
  const shoulder=new Group(),elbow=new Group(),hand=new Group();
  shoulder.position.set(.17*sign,.38,0);elbow.position.y=hand.position.y=-.24;
  torso.add(shoulder);shoulder.add(elbow);elbow.add(hand);
  return {shoulder,elbow,hand,sign};
 });
 return {name,actor:{root,torso,neck,arms,face:new Vector4(0,0,0,0)}};
}
function sample({actor}){
 const {torso,neck,arms,face}=actor;
 return [...[torso,neck,...arms.flatMap(a=>[a.shoulder,a.elbow,a.hand])].flatMap(o=>o.quaternion.toArray()),...face.toArray()];
}

test('V5 paints every moving refresh and paces stills and legacy players on their own grid',()=>{
 for(const rate of [30,60,90,120,144]){
  const due=filmClock(true,12);
  for(let i=0;i<2*rate;i++)assert.ok(due(i*1000/rate,false));
 }
 for(const rate of [12,16]){
  const due=filmClock(true,rate);
  let count=0;
  for(let i=0;i<120;i++)if(due(i*1000/60,true))count++;
  assert.equal(count,2*rate);
  assert.ok(due(2001,false));
 }
 const legacy=filmClock(false,12);
 assert.ok(legacy(0,false));
 assert.equal(legacy(1000/120,false),false);
 assert.ok(legacy(1000/60,false));
});

test('recorded dialogue animates just the speaker, and a seek restores the same full pose',()=>{
 const reel=reelById('glassfen-in'),shot=reel.shots[2],mara=player('Mara',0),watch=player('Fen Warden',2);
 const cast=[mara,watch];
 const director=createDirector({cast,shots:reel.shots,voice:s=>({key:'dialogue/'+reel.id,offset:s.start})});
 const pose=at=>{
  director.apply(shot,at/shot.duration,shot.start+at);
  return cast.flatMap(sample);
 };
 const rest=pose(0),frame=pose(.6);
 assert.ok(mara.actor.face.w>.25);assert.equal(watch.actor.face.w,0);
 assert.notDeepEqual(frame.slice(0,8),rest.slice(0,8));
 assert.notDeepEqual(frame.slice(8,20),rest.slice(8,20));
 assert.notDeepEqual(frame.slice(36,44),rest.slice(36,44));
 assert.deepEqual(frame,pose(.6));
 pose(2.5);
 assert.deepEqual(frame,pose(.6));
 pose(shot.duration);
 assert.equal(mara.actor.face.w,0);
});

test('hand-authored contact, hidden actors and reduced motion stay stable',()=>{
 const plan=scenePlan('quarry'),shot=plan.shots.find(s=>s.speaker==='Mara');
 const mara=player('Mara',0),petar=player('Petar',1),cast=[mara,petar];
 const director=createDirector({shots:plan.shots,cast,voice:lineTrack});
 const original=sample(mara),held=sample(petar);
 petar.actor.root.visible=false;
 for(let i=0;i<60;i++){
  director.apply(shot,i/60,shot.start+i/60*shot.duration,{authored:()=> 'contact'});
  assert.deepEqual(sample(mara).slice(0,-4),original.slice(0,-4));
  assert.deepEqual(sample(petar),held);
 }
 director.apply(shot,.5,2.47,{reduce:true});
 assert.deepEqual(sample(mara),original);
});

test('a change of vocal colour rounds or widens the lips without changing the level',()=>{
 const signal=Float32Array.from({length:8000},(_,i)=>Math.sin(i*Math.PI*(i<4000?.06:.38)));
 const opening=envelope(signal),tone=brightness(signal,opening);
 assert.ok(Number(tone[1])<4&&Number(tone[12])>4);
 assert.equal(tone,brightness(signal.map(v=>v*.25),opening));
 assert.deepEqual(Object.keys(tones),Object.keys(mouths));
 for(const [key,track] of Object.entries(tones)){
  assert.match(track,/^[0-8]+$/,key);
  assert.ok(track.length<=Math.ceil(mouths[key].length/2));
  assert.equal(articulation(key,mouths[key].length/30+.3).spread,0);
 }
});

test('eyes find the speaker before the head and stay still with reduced motion',()=>{
 const mara=player('Mara',0),watch=player('Fen Warden',2);
 const face=mara.actor.face;
 face.focusAndLips=new Vector3();
 const shot={index:0,speaker:'Fen Warden',line:'No farther.',duration:4};
 const director=createDirector({cast:[mara,watch],shots:[shot]});
 const at=(t,reduce=false)=>{
  director.apply(shot,t/4,t,{reduce});
  return [face.focusAndLips.x,mara.actor.neck.rotation.y];
 };
 const [eye,head]=at(.14),[held,facing]=at(.7);
 assert.ok(eye>held&&eye>.5);
 assert.ok(facing>head+.22);
 assert.deepEqual(at(.14),[eye,head]);
 at(1,true);
 assert.deepEqual(face.focusAndLips.toArray(),[0,0,0]);
});

test('individual Lantern and Heroic clips use their own clocks and ease into silence',()=>{
 for(const plan of [scenePlan('rimeway'),heroicPlan('quarry',false)]){
  const shot=plan.shots[1],{key,offset}=lineTrack(shot);
  assert.equal(offset,0);
  const levels=Array.from({length:Math.ceil(shot.duration*60)},(_,i)=>articulation(key,i/60).level);
  assert.ok(Math.max(...levels)>.45,key);
  assert.equal(levels.at(-1),0);
  for(let i=1;i<levels.length;i++)assert.ok(Math.abs(levels[i]-levels[i-1])<.2);
 }
 assert.equal(articulation('missing',.4).level,0);

});

test('a moving close-up stays continuous, returns to its mark and respects reduced motion',()=>{
 const shot=reelById('glassfen-in').shots[2];
 const view={look:[1,2,3],span:1.55,yaw:.7,pitch:.1};
 const frame=(local,reduce=false)=>breathe(view,{shot,time:shot.start+local,local,reduce});
 assert.equal(frame(1,true),view);
 assert.deepEqual(frame(shot.duration),breathe(view,{time:shot.end,local:shot.duration}));
 let last=frame(0);
 for(let i=1;i<shot.duration*60;i++){
  const curr=frame(i/60);
  assert.ok(Math.abs(curr.yaw-last.yaw)<.002);
  assert.ok(Math.abs(curr.span-last.span)<.003);
  last=curr;
 }
 assert.deepEqual(view.look,[1,2,3]);
});

test('Auto buffers only change between shots after sustained pressure or recovery',()=>{
 const scale=filmScale();
 const render=(ms,n=90)=>{for(let i=0;i<n;i++)scale.sample(ms)};
 render(550);render(0);render(33,8);
 assert.equal(scale.cut(),false);
 render(1000/30);
 assert.equal(scale.value,1);
 assert.ok(scale.cut());
 assert.equal(scale.value,.84);
 render(50);scale.cut();
 render(40);scale.cut();
 assert.equal(scale.value,.68);
 render(1000/60);assert.equal(scale.cut(),false);
 render(1000/60);assert.ok(scale.cut());
 assert.equal(scale.value,.84);
});

test('blinks are brief, smooth, repeatable and staggered across speakers',()=>{
 const sample=name=>Array.from({length:6*60},(_,i)=>blinkAt(name,i/60));
 const a=sample('Mara'),b=sample('Tovin');
 assert.deepEqual(sample('Mara'),a);
 for(const values of [a,b]){
  assert.ok(Math.max(...values)>.95);
  assert.ok(values.filter(v=>v>0).length<27);
  for(let i=1;i<values.length;i++)assert.ok(Math.abs(values[i]-values[i-1])<.37);
 }
 assert.equal(a.some((v,i)=>v>.8&&b[i]>.8),false);
});

test('moving scarves keep exactly the same light on both sides and on folded triangles',()=>{
 const points=Array.from({length:2700},(_,i)=>Math.sin(i*17.1)*i/2700);
 points.fill(0,0,9);
 const mesh=new BufferGeometry();
 mesh.setAttribute('position',new Float32BufferAttribute(points,3));
 mesh.computeVertexNormals();
 const normal=mesh.attributes.normal,old=normal.array.slice();
 normal.array.fill(NaN);
 clothNormals(mesh);
 assert.deepEqual(normal.array,old);
 assert.equal(mesh.attributes.normal,normal);
 mesh.setIndex([0,5,4,0,4,7]);
 const baseline=mesh.clone();
 baseline.computeVertexNormals();
 clothNormals(mesh);
 assert.deepEqual(normal.array,baseline.attributes.normal.array);
});

test('illustrated motion seeks and rotates with the player without layout reads on each frame',t=>{
 const old=globalThis.document;
 t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old});
 let calls=[],reads=0,layer;
 const ink=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{
  get:(obj,id)=>obj[id]??((...args)=>calls.push([id,...args]))
 });
 const picture={get clientWidth(){reads++;return this.w},w:844,clientHeight:390,append(el){layer=el}};
 globalThis.document={createElement:()=>({style:{},getContext:()=>ink,remove(){layer=null}})};
 const air=atmosphere(picture);
 const frame=(time,place)=>{calls=[];air.draw(time,place);return calls};
 for(const place of ['glassfen','mooring','rimeway','orchard','firebird']){
  const first=frame(2,place);
  assert.notDeepEqual(first,frame(2.2,place));
  assert.deepEqual(frame(2,place),first);
  assert.ok(first.flat().every(item=>typeof item!=='number'||Number.isFinite(item)));
 }
 assert.equal(reads,1);
 assert.ok(layer.width>layer.height);
 picture.w=390;picture.clientHeight=844;
 air.resize();
 assert.ok(layer.width<layer.height);
 assert.equal(reads,2);
 air.remove();assert.equal(layer,null);
 globalThis.document.createElement=()=>({getContext:()=>null});
 assert.equal(atmosphere(picture),null);
});

test('the sword hand stays on the short arc across the entire Glassfen reply',async t=>{
 const old=globalThis.document;
 t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old});
 globalThis.document={documentElement:{dataset:{cinema:'v5'}}};
 const [{makeCast},fen,{MeshBasicMaterial}]=await Promise.all([
  import('./dist/shrine/cinema-cast.mjs'),import('./dist/shrine/glassfen-board.mjs'),import('./dist/shrine/vendor/three.module.min.js')]);
 const reel=reelById('glassfen-in'),shot=reel.shots[2];
 const {crew,update}=await makeCast({actors:new Group(),paint:new MeshBasicMaterial()},reel,fen);
 const {arms,sword}=crew.mara;
 let previous;
 for(let i=0;i<=Math.ceil(60*shot.duration);i++){
  const p=Math.min(1,i/(60*shot.duration));
  update(shot,p,shot.start+shot.duration*p+2.18);
  assert.ok(sword.visible);
  const grip=arms[1].hand.quaternion;
  if(previous)assert.ok(grip.angleTo(previous)<.1,'sudden grip change at frame '+i);
  previous=grip.clone();
 }
});
test('Mara lifts the foundation hammer without jumping between grips',async t=>{
 const old=globalThis.document;
 t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old});
 globalThis.document={documentElement:{dataset:{cinema:'v5'}}};
 const [{filmArt},{company},{animate},{survey},{openingAction},{filmState}]=await Promise.all([
  import('./tools/qa/lantern-openings.mjs'),import('./dist/v2/company.mjs'),import('./dist/shrine/motion.mjs'),
  import('./dist/lantern/survey.mjs'),import('./dist/lantern/film-opening.mjs'),import('./dist/lantern/film-stage.mjs')]);
 const art=filmArt(),plan=scenePlan('daybreak'),board=survey('daybreak'),shot=plan.shots[8];
 const units=filmState(board,plan,{}).units.filter(u=>u.id==='mara').map(u=>({...u,loadout:null}));
 const leads=company(art,{units}),pose=openingAction(art,board,leads);
 const {root,arms}=leads.mara,hammer=root.getObjectByName('Mara’s foundation hammer');
 const at=p=>{
  animate(leads.mara,shot.start+shot.duration*p+.81,null,1,{perform:pose(shot,p,false)});
  assert.equal(hammer.visible,true);
  return arms[1].hand.quaternion.clone();
 };
 let last=at(0);
 for(let i=1;i<=shot.duration*60;i++){
  const grip=at(i/(shot.duration*60));
  assert.ok(grip.angleTo(last)<.1,'wrist jump at frame '+i);
  last=grip;
 }
 at(.14);
 assert.deepEqual(at(1).toArray(),last.toArray());
});
