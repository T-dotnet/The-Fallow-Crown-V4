import test from 'node:test';
import assert from 'node:assert/strict';
import {focusTrack,lensView} from './dist/v4/scene/focus.mjs';
import {groundPoint} from './dist/v3/lens/camera.mjs';
import {manualBeat} from './dist/v2/action-camera.mjs';
import {aperture,tiltWeight} from './dist/v4/scene/optics.mjs';
import {glassfen,outline,quarry} from './dist/v4/scene/profile.mjs';

const tiles={A:[-2,.4,1],B:[2,1.8,-1],C:[3,.45,3],D:[3,.45,2]};
const board={cell:id=>tiles[id],point:id=>tiles[id]};
const state={active:'ivo',units:[
 {id:'ivo',at:'A',hp:12},{id:'thorn',at:'B',hp:3},{id:'mara',at:'C',hp:9},
 {id:'gone',at:'D',hp:0}
]};
const clip={event:{actor:'ivo',kind:'arrow',from:'A',to:'B',hits:[{at:'B',id:'thorn',to:'D'}]},progress:.55};
const base={look:[.17,1.42,-.1],pitch:.603,yaw:-.367,span:22};
const wide={mode:'gentle',width:2200,height:1366,board,state,base};
const zoom=factor=>({...base,span:base.span/factor});

const weather={event:{kind:'weather'},progress:.25};
function continuous(band){
 assert.ok(band&&band.radius>0&&band.feather>0);
 assert.ok([band.radius,band.feather,...band.plane].every(Number.isFinite));
 assert.deepEqual(band.guards,[]);
 return band;
}

test('Briefings keep every edge in focus, then restore the combat lens',()=>{
 for(const model of [glassfen,quarry]){
  const track=focusTrack(),opts={...wide,model};
  const before=track(base,opts);
  const band=continuous(track(base,{...opts,briefing:true}).focusBand);
  assert.equal(band.tilt,0);
  const [a,b,mid,half]=band.plane;
  for(const corner of outline(0,0,model)){
   const [x,z]=groundPoint(corner,base);
   assert.ok(Math.abs(x*a+z*b-mid)<=half+1e-8);
  }
  assert.deepEqual(track(base,opts),before);
  assert.equal(track(base,{...opts,briefing:true,reduce:true}).focusBand,null);
 }
});

test('Gentle keeps a single board-wide focus band while planning, during weather and when an order ends',()=>{
 const track=focusTrack();
 const view=track(base,wide);
 assert.equal(continuous(view.focusBand).radius,6.6);
 assert.deepEqual(view.look,base.look);
 assert.equal(view.pitch,base.pitch);
 for(const factor of [1,1.16,1.59,1.6,1.61,1.9,2.2,3]){
  const camera=zoom(factor);
  for(const extra of [{},{clip:weather},{clip,cinema:false}]){
   const band=continuous(lensView(camera,{...wide,...extra}).focusBand);
   assert.equal(band.radius,6.6);
  }
  continuous(track(camera,{...wide,clip}).focusBand);
  continuous(track(camera,{...wide,clip:null}).focusBand);
 }
 assert.deepEqual(track(base,wide),view);
});

test('Gentle moves continuously from B to B+ through 1.6× and back without dropping the focal plane',()=>{
 const track=focusTrack(),opts={...wide,clip};
 const shot=factor=>continuous(track(zoom(factor),opts).focusBand);
 const start=shot(1),burst=shot(2.2);
 assert.equal(start.radius,6.6);
 assert.ok(Math.abs(burst.radius-7.92)<1e-9);
 assert.equal(shot(3).radius,burst.radius);
 let previous=start.radius;
 const samples=[start];
 for(let i=1;i<=120;i++){
  const forward=shot(1+i/100);
  assert.ok(forward.radius>=previous-1e-9&&forward.radius-previous<.1);
  previous=forward.radius;
  samples.push(forward);
 }
 for(let i=120;i>=0;i--)assert.deepEqual(shot(1+i/100),samples[i]);
 for(const factor of [2.2,1.9,1.6,1.16]){
  const values=band=>[...band.plane,band.feather,band.radius,band.tilt];
  const before=values(shot(factor+1e-5)),at=values(shot(factor)),after=values(shot(factor-1e-5));
  for(const other of [before,after])
   assert.ok(other.every((v,i)=>Math.abs(v-at[i])<.002),'discontinuity at '+factor+'×');
 }
 const [r,f,mid,half]=burst.plane;
 for(const key of ['A','B','D']){
  const [x,z]=groundPoint(tiles[key],base);
  assert.ok(Math.abs(r*x+f*z-mid)<half,key);
 }
});

test('A held Auto camera keeps its Gentle band through a silent beat and a pause',()=>{
 const track=focusTrack(),opts={...wide,auto:true};
 const held=zoom(2.2);
 const band=continuous(track(held,{...opts,clip}).focusBand);
 assert.ok(Math.abs(band.radius-7.92)<1e-9);
 for(const beat of [weather,null,null]){
  const view={...held,look:[...held.look]};
  assert.deepEqual(track(view,{...opts,clip:beat}).focusBand,band);
 }
 assert.deepEqual(track(base,opts).focusBand,lensView(base,wide).focusBand);
});

test('V4 follows a settling shot across silent beats and drops the subject when tracking ends',()=>{
 for(const mode of ['gentle','action']){
  const track=focusTrack(),opts={...wide,mode,tracking:true};
  const close=zoom(2.2),settling={...zoom(2.06),yaw:base.yaw+.1};
  continuous(track(close,{...opts,clip}).focusBand);
  // Gentle holds its subjects. Action is sharp until the next order.
  const expected=mode==='gentle'?lensView(settling,{...opts,clip}).focusBand:null;
  for(const silent of [weather,null]){
   assert.deepEqual(track(settling,{...opts,clip:silent}).focusBand,expected);
  }
  const idle=lensView(settling,{...opts,tracking:false}).focusBand;
  if(mode==='gentle')assert.notDeepEqual(idle,expected);
  assert.deepEqual(track(settling,{...opts,tracking:false}).focusBand,idle);
  assert.deepEqual(track(settling,opts).focusBand,idle);
  track(close,{...opts,clip});
  assert.deepEqual(track(settling,{...opts,board:{...board}}).focusBand,idle);
 }
});

test('Only a tracked guard gets an action close-up, and a tactical move keeps the resting lens',()=>{
 const track=focusTrack(),opts={...wide,mode:'action',zoom:2.2};
 const guard={event:{kind:'guard',actor:'ivo',from:'A',to:'A'},progress:.5};
 const move={event:{...guard.event,kind:'move',to:'B'},progress:.5};
 continuous(track(zoom(2),{...opts,tracking:true,clip:guard}).focusBand);
 for(const action of [guard,move])
  assert.equal(track(base,{...opts,tracking:false,clip:action}).focusBand,null);
});

test('Connected Gentle orders blend the two focus fields through the same tilt, but cuts start fresh',()=>{
 const move={actor:'ivo',kind:'move',from:'D',to:'A',path:['D','A']};
 const mode='gentle';
 for(const factor of [1.75,2.4]){
  const track=focusTrack(),view=zoom(factor);
  const draw=(event,progress,v=view)=>continuous(track(v,{...wide,mode,tracking:true,
   clip:event?{event,progress}:null}).focusBand);
  const old=draw(move,1);
  assert.deepEqual(draw(null),old);
  const first=draw(clip.event,0);
  assert.deepEqual(first.prior,old.plane);
  assert.notDeepEqual(first.plane,old.plane);
  assert.equal(first.hold,1);
  assert.equal(first.radius,old.radius);
  assert.equal(first.feather,old.feather);
  const tilt=band=>(band.tilt??0)*band.plane[1];
  assert.ok(Math.abs(tilt(first)-tilt(old))<1e-9);
  if(factor<2.2)assert.ok(tilt(first)>0);
  const mid=draw(clip.event,.105);
  assert.deepEqual(mid.prior,old.plane);
  assert.ok(Math.abs(mid.hold-.5)<1e-9);
  const end=draw(clip.event,.21);
  assert.equal(end.prior,undefined);
  assert.deepEqual(end.plane,first.plane);
  assert.deepEqual(draw(null),end);
  assert.equal(draw(move,0,{...view,look:[6,2,-4]}).prior,undefined);
 }
});

test('Action in Auto rises and clears with each order without a jump',()=>{
 const track=focusTrack(),view=zoom(2.4),opts={...wide,mode:'action',auto:true,tracking:true};
 const radius=(event,progress,extra)=>track(view,{...opts,...extra,
  clip:event?{event,progress}:null}).focusBand?.radius??0;
 const move={actor:'ivo',kind:'move',from:'D',to:'A',path:['D','A']};
 for(const event of [clip.event,{...clip.event,kind:'strike'}]){
  let previous=radius(event,0),peak=0;
  assert.equal(previous,0);
  for(let i=1;i<=100;i++){
   const next=radius(event,i/100);
   assert.ok(Math.abs(next-previous)<1.5,'jump at '+i);
   peak=Math.max(peak,previous=next);
  }
  assert.ok(peak>7.9);
  assert.equal(previous,0);
  for(const silent of [null,weather.event])assert.equal(radius(silent,.5),0);
 }
 // A walk is the way to an action, and can be over too quickly to fade.
 for(const event of [move,{...move,kind:'enemy-move'}])assert.equal(radius(event,.5),0);
 // The next order starts on its own subjects.
 radius(move,.5);
 assert.equal(track(view,{...opts,clip:{event:clip.event,progress:.1}}).focusBand.prior,undefined);
});

test('A V4 manual attack from high zoom returns exactly to its resting lens',()=>{
 for(const mode of ['gentle','action']){
  const start=zoom(2.4);
  const opts={...wide,mode,base:start,zoom:2.4,manual:true,tracking:false};
  const resting=lensView(start,opts).focusBand;
  const shot=t=>lensView(manualBeat(start,tiles.A,tiles.B,t,-.5,1.6),{
   ...opts,clip:{event:clip.event,progress:t}
  }).focusBand;
  assert.deepEqual(shot(0),resting);
  assert.deepEqual(shot(1),resting);
  continuous(shot(.5));
  if(mode==='action'){
   assert.ok(shot(.09).radius<shot(.23).radius);
   assert.ok(shot(.91).radius<shot(.78).radius);
  }else for(const t of [.01,.09,.23,.78,.91,.99])continuous(shot(t));
 }
});

test('V4 retains the directed final close-up of a defeated Heroic boss',()=>{
 const win={event:{kind:'win',actor:'boss',from:'B',to:'B'},progress:.5};
 const opts={...wide,mode:'action',clip:win,board:{...board,heroic:true},tracking:false};
 continuous(focusTrack()(zoom(2.3),opts).focusBand);
 assert.equal(lensView(zoom(2.3),{...opts,board}).focusBand,null);
});

test('A summon can rise above its caster without turning Gentle off',()=>{
 for(const procession of ['oath','vesna']){
  const track=focusTrack();
  const start=track(base,wide).focusBand;
  for(const factor of [1,1.35,1.6,2.2,1.6,1.35,1]){
   const band=continuous(track({...zoom(factor),procession},{...wide,clip}).focusBand);
   assert.ok(band.radius>=start.radius);
   if(factor===1)assert.deepEqual(band,start);
   if(factor===2.2)assert.ok(Math.abs(band.plane[2])<1e-6);
  }
  assert.deepEqual(track(base,wide).focusBand,start);
 }
});

test('Action stays clear until a directed shot passes 1.6× and then eases to the same B+ cap',()=>{
 const opts={...wide,mode:'action'};
 for(const factor of [1,1.6,1.9,2.2,3]){
  for(const extra of [{},{clip:weather},{clip,cinema:false}])
   assert.equal(lensView(zoom(factor),{...opts,...extra}).focusBand,null);
 }
 const shot=z=>lensView(zoom(z),{...opts,clip}).focusBand;
 assert.equal(shot(1),null);
 assert.equal(shot(1.6),null);
 assert.ok(continuous(shot(1.6001)).radius<.01);
 assert.ok(continuous(shot(1.9)).radius<6.6);
 assert.ok(Math.abs(continuous(shot(2.2)).radius-7.92)<1e-9);
 assert.equal(shot(2.2).radius,shot(3).radius);
});

test('Sharp, Low, reduced motion and approach shots keep defocus off at every zoom',()=>{
 for(const mode of ['gentle','action'])for(const factor of [1,1.6,2.2]){
  for(const extra of [{reduce:true},{approach:true},{mode:'sharp'},{mode:'low'}]){
   assert.equal(lensView(zoom(factor),{...wide,mode,clip,...extra}).focusBand,null);
  }
 }
});

test('V4 aperture tracks raster density without shrinking on Retina or enlarging under adaptive sampling',()=>{
 for(const px of [.68,1,1.6,2,2.35]){
  const high={detailed:true,px,mode:'high'};
  assert.equal(aperture(9,high,false,true),6.6*px);
  assert.equal(aperture(9,high,false),7.92*px);
  assert.equal(aperture(9,high,true),3.52*px);
  assert.equal(aperture(9,{...high,detailed:false},true),1.4);
  assert.equal(aperture(1,high,false,true),px);
 }
});

test('Gentle keeps the same clear centre and reaches both tray edges through pan, rotation and portrait framing',()=>{
 for(const model of [glassfen,quarry])for(const yaw of [-.367,0,.79,1.57,2.3,Math.PI]){
  for(const [width,height,pitch] of [[390,844,.8],[844,390,.55],[1440,900,.603]]){
   const view={...base,yaw,pitch,look:[1.9,2.55,-1.6]};
   const band=continuous(lensView(view,{...wide,model,width,height}).focusBand);
   assert.equal(band.tilt,tiltWeight);
   const [r,f,mid,half]=band.plane;
   const distance=p=>{
    const [x,z]=groundPoint(p,view);
    const up=(p[1]-view.look[1])*Math.cos(pitch)-z*Math.sin(pitch);
    return r*x+f*(z*(1-tiltWeight)-tiltWeight*up/Math.sin(pitch))-mid;
   };
   const [x,z]=model.centre;
   assert.ok(Math.abs(distance([x,1.26,z]))<1e-6);
   const edges=outline(0,1.26,model).map(distance);
   // The full falloff may land exactly on the outermost corner.
   assert.ok(Math.min(...edges)<=-half-band.feather+1e-9);
   assert.ok(Math.max(...edges)>=half+band.feather-1e-9);
   assert.ok(band.radius>1.4);
  }
 }
});

test('A larger tray retains soft focus without swallowing small figures at its edge',()=>{
 const broad={...base,span:36};
 const soft=lensView(broad,{...wide,width:1440,height:900,base:broad}).focusBand;
 assert.ok(soft.radius>2&&soft.radius<.1*1440/broad.span);
});
