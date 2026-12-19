import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {soldier} from './dist/shrine/figures.mjs';
import {recruit} from './dist/shrine/companions.mjs';
import {enemy} from './dist/v2/foes.mjs';
import {start,apply} from './dist/v2/rules.mjs';
import {point,cell} from './dist/v2/board.mjs';
import {motion} from './dist/v2/terrain-motion.mjs';
import {makeEffects} from './dist/v2/effects.mjs';
import {shotEvent,response,pose,release,impact} from './dist/v2/effects-motion.mjs';
import {flights} from './dist/v2/effects-arms.mjs';
import {flight} from './dist/v2/effects-trails.mjs';
import {currentEdges} from './dist/v2/effects-spells.mjs';

const value=v=>({value:v});
const art={actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
 u:{energy:value(new T.Vector3()),spell:value(new T.Vector3()),hit:value(0),sea:value(.02),wake:value(new T.Vector2())}};
const f=makeEffects(art),view={pitch:.33,yaw:-.31};
const first='move F7, guard, move J7, pin J3, move D6, frost D3, end';
const second=first+', select sela, move D5, ring D4, select ivo, move J5, ring J4, move F5, strike F4, end';
const win=second+', bash F4, select ivo, strike F4, select sela, storm F4, end, strike F4, select ivo, strike F4, select sela, strike F4';
const counter='end, move F7, guard, move J7, guard, move D7, repair D6, end, move F5, guard, repair J6, move J5, move D5, ring D4, end';
const steam='select sela, frost H9, select ivo, ember H9, end';
function* route(commands){
 let s=start();
 for(const cmd of commands.split(', ')){
  const q=apply(s,...cmd.split(' '));assert.ok(q.ok,cmd+' '+q.reason);
  for(const e of q.events){yield {s,e};s=motion(s,e)}
  s=q.state;
 }
}
const all=[win,counter,steam,'end, rally H10','select ivo, ember G8, end'].flatMap(cmds=>[...route(cmds)]);
const sample=(kind,actor)=>all.find(({e})=>e.kind===kind&&(!actor||e.actor===actor));
function draw({s,e},t,units={},reduce=false,v=view){
 art.u.sea.value=s.tide===2?.19:.02;
 f.update(s,units,v,{event:e,progress:t},reduce);
}
function packed(){
 return [f.ink,f.light].map(batch=>Array.from(batch.mesh.geometry.attributes.position.array.slice(0,batch.vertices*3)));
}
test('The Sunken Choir victory and alternate parry routes fit two finite streams',()=>{
 const shown=new Set();
 for(const clip of all){
  const k=clip.e.kind;
  for(const t of [0,.284,.39,.453,.47,.534,.633,.807,.918,1]){
   draw(clip,t);
   for(const batch of [f.ink,f.light]){
    const g=batch.mesh.geometry;
    if(batch.vertices)shown.add(k);
    assert.ok(batch.vertices<g.attributes.position.count-6,k+' within budget');
    assert.equal(batch.vertices%3,0);
    assert.equal(g.drawRange.count,batch.vertices);
    for(const a of Object.values(g.attributes)){
     assert.ok(a.array.subarray(0,a.itemSize*batch.vertices).every(Number.isFinite),k+' '+t+' finite');
    }
   }
   assert.ok([...art.u.energy.value,...art.u.spell.value,art.u.hit.value].every(Number.isFinite));
  }
 }
 assert.equal(art.hidden.children.length,2);
 for(const k of ['guard','bash','strike','pin','frost','parry','ring','repair','break','volley','slam','cleave',
  'rally','storm','fire','ember','win','interrupt','tide'])assert.ok(shown.has(k),k);
});
test('Seeking, skipping and reduced motion leave no stale spell lights or geometry',()=>{
 const clip=sample('storm');
 draw(clip,.492);const frame=packed(),tint=art.u.energy.value.toArray();
 assert.ok(tint[2]>1);
 draw(sample('ring'),.466);
 draw(clip,.492);assert.deepEqual(packed(),frame);
 for(const event of all){
  draw(event,.49,{},true);
  assert.deepEqual(packed(),[[],[]]);
  assert.equal(art.u.hit.value,0);assert.equal(art.u.energy.value.length(),0);
 }
 draw(sample('slam'),.482);f.update(start(),{},view,null,false);
 assert.equal(art.u.energy.value.length(),0);
 assert.ok(!f.ink.mesh.visible&&!f.light.mesh.visible);
});
test('Ivo and both Cantors deliver physical arrows to their marked tiles at the damage beat',()=>{
 for(const {e} of all.filter(({e})=>['volley','fire','pin','ember'].includes(e.kind)||e.actor==='ivo'&&e.kind==='strike')){
  const marks=flights(e,.02),from=point(e.from),tiles=e.kind==='volley'?e.tiles:[e.to];
  assert.equal(marks.length,tiles.length);
  assert.equal(release(e),e.actor==='ivo'?.345:.371);
  assert.equal(shotEvent(e).kind,'arrow');
  marks.forEach((p,i)=>{
   const [x,y,z]=point(tiles[i]);
   assert.ok(Math.hypot(x-p[0],z-p[2])<.33);
   assert.ok(p[1]>y);
   const v=(impact-release(e))/(impact-release(e));
   assert.ok(flight(from,p,v,.62).every((x,j)=>Math.abs(x-p[j])<1e-8));
   assert.ok(flight(from,p,.5,.62)[1]>(p[1]+from[1])*.5);
  });
 }
});
test('Steam dodges, guards, interrupted shots and parry ripostes use the model-specific animation channels',()=>{
 const dodge=all.find(({e})=>e.hits.some(h=>h.dodged)).e;
 const id=dodge.hits.find(h=>h.dodged).id;
 assert.equal(response({id},dodge,shotEvent(dodge)).kind,'dodge');
 const incoming=sample('cleave').e;
 assert.equal(response({id:'mara'},incoming,shotEvent(incoming)).kind,'parry');
 assert.equal(shotEvent(sample('parry').e).kind,'strike');
 assert.equal(shotEvent(sample('pin').e).actor,'archer');
 assert.equal(shotEvent(sample('storm').e).actor,'mage');
 assert.equal(shotEvent(sample('strike','sela').e).kind,'frost');
});
test('An electrical arc follows each conductive edge once, with no diagonal hops over ice',()=>{
 const s=start();
 s.tide=2;s.units.find(u=>u.id==='knight').at='H7';
 s.units.find(u=>u.id==='sela').at='E9';s.active='sela';s.ice={F8:1,G8:1};
 const q=apply(s,'storm','E8');assert.ok(q.ok,q.reason);
 const e=q.events[0],edges=currentEdges(e);
 assert.ok(edges.length>40);assert.equal(edges.length,e.tiles.length-1);
 assert.ok(!e.tiles.includes('F8')&&!e.tiles.includes('G8'));
 for(const [a,b] of edges)assert.ok(cell(a).edges.includes(b));
 draw({s,e},.624);
 assert.ok(f.light.vertices<24566);
});
let cast;
function actors(){
 return cast??={mara:soldier('mara',art),ivo:recruit('archer',art),sela:recruit('mage',art),knight:enemy(art,'knight'),
  west:enemy(art,'cantor'),east:enemy(art,'cantor')};
}
test('Blade trails and the riposte follow the animated weapon tip even when seeking backwards',()=>{
 const units=actors();
 for(const kind of ['strike','parry','cleave','slam']){
  const {s,e}=sample(kind,kind==='strike'?'mara':undefined);
  const a=units[e.actor],blade=a.blade||a.sword,length=a.blade?-1.273:.844;
  const trace=pose(units,s,e,.582,2.15,false,art.u);
  assert.ok(trace?.points?.length>8);
  const time=.21+7*.035;
  const again=pose(units,s,e,time,2.15,false,art.u);
  assert.equal(again,trace);
  const tip=blade.localToWorld(new T.Vector3(0,length,0));
  const result=new T.Vector3(...again.points[7].edge);
  assert.ok(tip.distanceTo(result)<1e-6,kind+' reaches the same edge');
  assert.ok(new T.Vector3(...again.points[0].edge).distanceTo(result)>.14);
  f.update(s,units,view,{event:e,progress:time},false,trace);
  assert.ok(f.light.vertices>0);
 }
});
test('Shield seals break on contact and restore on reset. Shafts leave both types of bow.',()=>{
 const units=actors();
 const frame=(clip,t)=>{
  const launch=pose(units,clip.s,clip.e,t,2.351,false,art.u);
  f.update(clip.s,units,view,{event:clip.e,progress:t},false,launch);
  assert.ok(packed().flat().every(Number.isFinite));
 };
 for(const [i,clip] of [...route(win)].filter(({e})=>e.kind==='ring').entries()){
  frame(clip,impact-.0001);assert.equal(units.knight.seals[i].visible,true);
  frame(clip,impact);assert.equal(units.knight.seals[i].visible,false);
 }
 for(const kind of ['pin','volley','fire','ember']){
  const clip=sample(kind),releaseAt=release(clip.e);
  frame(clip,releaseAt-.0001);
  const a=units[clip.e.actor],shaft=a.nocked||a.shaft;
  assert.ok(shaft.visible);
  const tip=shaft.localToWorld(new T.Vector3(0,0,a.shaft?.788:.636));
  frame(clip,releaseAt);assert.ok(!shaft.visible);
  const position=f.ink.mesh.geometry.attributes.position;
  assert.ok(tip.distanceTo(new T.Vector3().fromBufferAttribute(position,6))<.003,'no jump at bow release');
  assert.ok(f.ink.vertices>0);
 }
 for(const clip of [sample('frost'),sample('cleave'),sample('parry'),sample('slam'),sample('storm')]){
  frame(clip,.488);assert.ok(f.light.vertices>0);
 }
 const death=all.find(({e})=>e.hits.some(h=>h.id==='knight'&&h.dead));
 frame(death,.98);assert.ok(units.knight.body.position.y<.34);
 pose(units,start(),null,1,3.31,false,art.u);
 assert.ok(units.knight.seals.every(disk=>disk.visible));
 assert.ok(units.knight.body.position.y>.8);
});
