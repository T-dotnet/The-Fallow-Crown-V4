import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {group,dot,shift,sub} from './dist/shrine/forge.mjs';
import {point} from './dist/shrine/glassfen-board.mjs';
import {createProfile} from './dist/shrine/jobs.mjs';
import {start,issue} from './dist/shrine/rules.mjs';
import {autoOrder} from './dist/shrine/autoplay.mjs';
import {eventCues,cueSeconds} from './dist/shrine/audio.mjs';
import {timeFor,samplePose,place,axes} from './dist/shrine/director.mjs';
import {battleSeconds} from './dist/shrine/timing.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {makeHarvest} from './dist/shrine/harvest.mjs';
import {colossus} from './dist/shrine/thresher-rig.mjs';

const ready={...createProfile(),trophies:['bell','thresh']};
const base={look:[0,.61,0],span:14,yaw:-.35,pitch:.48};
function cast(){
 const u={energy:{value:new Vector3()},spell:{value:new Vector3()},hit:{value:0},night:{value:0},sea:{value:.03}};
 const art={actors:group(),hidden:group(),u,paint:new MeshBasicMaterial()};
 return {art,units:{mara:soldier('mara',art)}};
}
function inside(view,p,aspect){
 const {right,up}=axes(view.yaw,view.pitch),q=sub(p,view.look);
 assert.ok(Math.abs(dot(q,right))<.482*view.span);
 assert.ok(Math.abs(dot(q,up))<.482*view.span/aspect);
}
function record(art,root){
 assert.ok(root.visible);
 const values=[];
 root.traverseVisible(node=>values.push(...node.matrixWorld.elements));
 for(const mesh of art.hidden.children.filter(o=>o.name.startsWith('Choir ·'))){
  const {attributes:a,drawRange:r}=mesh.geometry;
  assert.ok(r.count<a.position.count-6);
  for(const attr of Object.values(a)){
   const current=attr.array.subarray(0,r.count*attr.itemSize);
   assert.ok(current.every(Number.isFinite));
  }
  values.push(r.count,...a.position.array.subarray(0,48));
 }
 assert.ok(values.length>600&&values.every(Number.isFinite));
 return values;
}

test('Thresher · the sweep lands with both bronze accents at either speed',()=>{
 const e={kind:'harvest',defeated:['halo']};
 assert.equal(timeFor(e),5.4);
 for(const seconds of [5.4,battleSeconds(e,5.4,{fast:true}),5.4*.65]){
  const sounds=eventCues(e,seconds);
  assert.deepEqual(sounds.map(c=>c.key),['lantern','beacon','bash','break']);
  for(const c of sounds.slice(1,3)){
   const when=c.delay+(.46*cueSeconds[c.key]-c.offset)/c.rate;
   assert.ok(Math.abs(when-seconds*.46)<1e-7);
  }
  assert.equal(sounds[3].delay,seconds*.46);
 }
 for(const seconds of [.255,.36])assert.deepEqual(eventCues(e,seconds).map(c=>c.key),['select']);
});

test('Thresher · V1 casts the seal from a Warden and replays it without spending a second charge',()=>{
 const {art,units}=cast(),{mara}=units;
 const s=start(ready),[e]=issue(s,'harvest',s.at).events;
 const initial=structuredClone(s),show=makeHarvest(art,{point,foot:place},units);
 show.update(s,e,.46,2,true,base);
 assert.equal(show.root.children.length,0);
 function snap(t,ratio){
  const poses=samplePose(s,e,t),view=show.camera(s,e,t,ratio,base);
  mara.root.position.set(...poses.mara.pos);mara.root.rotation.y=poses.mara.yaw;
  animate(mara,t*5.4,e,t,poses.mara);
  art.u.night.value=0;
  show.update(s,e,t,t*5.4,false,view);
  if(t===.46)for(const h of e.damage)inside(view,shift(point(h.at),0,.96),ratio);
  const wrist=mara.sword.getWorldPosition(new Vector3());
  return [wrist.y,...record(art,show.root)];
 }
 for(const ratio of [390/844,16/9,844/390]){
  const raised=snap(.196,ratio),strike=snap(.46,ratio);
  assert.ok(raised[0]>strike[0]+.12);
  snap(.678,ratio);
  assert.deepEqual(snap(.46,ratio),strike);
 }
 assert.equal(show.camera(s,e,1,1.66,base),base);
 show.update(s,null,.216,3,false,base);
 assert.ok(!show.root.visible);
 assert.ok(!art.hidden.children.some(o=>o.name.startsWith('Choir ·')&&o.visible));
 assert.deepEqual(s,initial);
 let state=start({...createProfile(),trophies:['thresh']});
 while(!state.acted&&state.turn===1){
  const next=autoOrder(state);
  if(next.id==='harvest')return;
  if(next.id==='end'||state.moved)break;
  state=issue(state,next.id,next.tile).state;
 }
 assert.fail('Auto ignored the unlocked mill on open ground');
});

test('Thresher · a second mill strikes the three exposed anchors on V2, never the sealed drive',async()=>{
 const prior={location:globalThis.location,document:globalThis.document};
 let makeSummons,board,rules,shotEvent;
 try{
  globalThis.location={search:'?battle=thresh'};
  globalThis.document={documentElement:{dataset:{encounter:'campaign'}}};
  ({makeSummons}=await import('./dist/v2/effects-summons.mjs'));
  ({board,rules}=await import('./dist/v2/edition.mjs'));
  ({shotEvent}=await import('./dist/v2/effects-motion.mjs'));
 }finally{
  for(const key in prior)if(prior[key]===undefined)delete globalThis[key];else globalThis[key]=prior[key];
 }
 const {art,units}=cast(),s=rules.start(ready),giant=colossus(art);
 const name='Summon · Gilded Thresher';
 await makeSummons(art,units,rules.start(createProfile()),giant);
 assert.ok(!art.actors.getObjectByName(name));
 const seen=new Set();
 const show=await makeSummons(art,units,s,{anchor(id){seen.add(id);return giant.anchor(id)}});
 const root=art.actors.getObjectByName(name);
 const actor=s.units.find(u=>u.id==='mara');
 const e=rules.apply(s,'harvest',actor.at).events[0];
 assert.equal(board.id,'thresh');assert.equal(shotEvent(e).kind,'harvest');
 assert.equal(shotEvent({...e,order:'storm'}).kind,'lightning');
 const before=structuredClone(e);
 show.update(s,e,.46,2,true,base);
 assert.equal(root.children.length,0);
 for(const ratio of [390/844,16/9]){
  const view=show.camera(s,e,.46,ratio,base);
  show.update(s,e,.46,2,false,view);
  const face=root.getObjectByName('falcon').getWorldPosition(new Vector3());
  assert.ok(face.distanceTo(new Vector3(...giant.anchor('halo')))>4);
  inside(view,face.toArray(),ratio);
  for(const h of e.hits)inside(view,giant.anchor(h.id),ratio);
  record(art,root);
 }
 assert.deepEqual([...seen].sort(),['censer','halo','hammer']);
 show.update(s,null,1,3,false,base);
 assert.equal(root.visible,false);
 assert.deepEqual(e,before);
});
