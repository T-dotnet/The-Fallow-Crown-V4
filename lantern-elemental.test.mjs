import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {board} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {makeFoes,poseFoe} from './dist/lantern/foes.mjs';
import {makeCrown} from './dist/lantern/crown.mjs';
import {makeElemental} from './dist/lantern/elemental.mjs';

const view={yaw:-.326,pitch:.768,span:14};
const stage=()=>{
 const u={spell:{value:new Vector3()},energy:{value:new Vector3()},hit:{value:.272},
  sea:{value:.032},detailTier:{value:1},clockTime:{value:0}};
 return {u,hidden:new Group(),solids:new Group(),actors:new Group(),paint:new ShaderMaterial({uniforms:u})};
};
const paths={quarry:'F8 F9 E8 G8 F8 F9',rimeway:'F7 C4 H7 D4 I4 K3',stormlift:'J8 G5 I8 J5 J8 K5'};
const names={quarry:['Hammer','Prism','Gore','Rockfall'],rimeway:['Hook','Hail','Bite','thaw'],
 stormlift:['Discharge','Sky lance','Arc','Lightning']};
// Move and guard in normal play. Keep both hits and misses. In the vault,
// waiting through the fifth tide also exercises the largest possible flood.
function events(b){
 const r=rules(b),out=[];
 let s=r.start();
 function play(order,to){
  const next=r.apply(s,order,to);
  assert.ok(next.ok,b.id+' '+next.reason);
  for(const e of next.events){
   if(['sweep','decree','hook','attack','surge','thaw'].includes(e.kind))out.push({s,e});
   s=e.frame;
  }
  s=next.state;
 }
 for(const q of paths[b.id]?.split(' ')??Array(b.id==='seedvault'?15:3)){
  if(s.result)break;
  if(q)play('move',q);
  play('guard');
 }
 // A few actions share a motion. Keep the largest pattern for each
 // actor and one successful pull as well as a miss.
 const cases=new Map();
 for(const clip of out){
  const {e}=clip,key=e.actor+' '+e.kind+' '+(e.kind==='hook'&&e.hits.length>0);
  if(!cases.has(key)||e.tiles.length>cases.get(key).e.tiles.length)cases.set(key,clip);
 }
 return [...cases.values()];
}
function check(art){
 const sizes=[];
 for(const m of art.hidden.children){
  const {attributes,drawRange:{count}}=m.geometry;
  assert.ok(count>=0&&count<attributes.position.count);
  assert.equal(count%3,0);
  assert.equal(m.visible,count!==0);
  const a=[];
  for(const {array,itemSize} of Object.values(attributes)){
   const slice=array.slice(0,count*itemSize);
   assert.ok(slice.every(Number.isFinite));
   a.push(slice);
  }
  sizes.push(a);
 }
 assert.equal(art.u.hit.value,.272,'shared impact value changed');
 const light=[...art.u.spell.value.toArray(),...art.u.energy.value.toArray()];
 assert.ok(light.every(Number.isFinite));
 return {sizes,light};
}
const distance=(p,q)=>new Vector3(...p).distanceTo(new Vector3(...q));
function coverage(art,b,e){
 const m=art.hidden.children[1],{attributes:{position},drawRange:{count}}=m.geometry;
 for(const id of e.tiles){
  const [x,y,z]=b.point(id);
  let found=false;
  for(let i=0;i<count;i++){
   if(Math.abs(position.getY(i)-Math.max(y,.032))<.107&&
      Math.hypot(position.getX(i)-x,position.getZ(i)-z)<.47){found=true;break}
  }
  assert.ok(found,b.id+' '+(e.name||e.kind)+' misses tile '+id);
 }
}
for(const id of [...Object.keys(paths),...finalIds]){
 test(id+' · enemy strokes follow the living rig and the actual damage pattern',async()=>{
  const b=paths[id]?board(id):finalBoard(id),art=stage();
  const clips=events(b),initial=clips[0].s;
  const units=await makeFoes(art,b,initial);
  const king=b.boss?await makeCrown(art,b):null;
  if(king)king.root.position.set(...b.point(b.spawn.boss));
  const fx=makeElemental(art,b,units);
  const sample=(s,e,t,reduce=false,time=2.3)=>{
   // The ordinary hero pass clears the previous lamp before this pass.
   art.u.energy.value.set(0,0,0);
   art.u.spell.value.set(0,1,0);
   if(king)king.pose(3,{view,part:e.actor,attack:t,reduce});
   const model=units[e.actor];
   if(model){
    model.root.position.set(...b.point(e.from));model.root.rotation.y=b.aim(e.from,e.to);
    poseFoe(model,3,{attack:t,reduce});
   }
   fx.update(s,e,t,time,reduce,view);
   return check(art);
  };
  const attacks=new Set();
  let largest=0,peak=0,compact=0;
  for(const {s,e} of clips){
   const name=e.name||e.kind;
   attacks.add(name);largest=Math.max(largest,e.tiles.length);
   const sig=e.actor+' '+name;
   const wind=sample(s,e,.163);
   if(e.actor!=='field'){
    const boss=e.actor==='boss';
    const pin=king&&(boss?king.root.getObjectByName('Master key'):
     king.root.getObjectByName(e.actor+' support').getObjectByName('Hot strike seal'));
    const expected=king?pin.localToWorld(boss?new Vector3(.067,-.55,.078):new Vector3(0,0,.037)).toArray():units[e.actor].contact();
    assert.ok(distance(wind.light,expected)<1e-5,sig+' launch misses the rig');
   }
   const hit=sample(s,e,.46);
   peak=Math.max(peak,art.hidden.children.reduce((n,m)=>n+m.geometry.drawRange.count,0));
   assert.equal(hit.sizes.length,2);
   assert.ok(art.u.energy.value.length()>.54,sig+' impact unlit');
   coverage(art,b,e);
   for(const t of [.297,.407,.504,.596,.763,.884,.978]){
    sample(s,e,t);
    peak=Math.max(peak,art.hidden.children.reduce((n,m)=>n+m.geometry.drawRange.count,0));
   }
   assert.deepEqual(sample(s,e,.46,false,32.71),hit,sig+' changes after seeking');
   art.u.detailTier.value=0;
   sample(s,e,.46);
   coverage(art,b,e);
   compact=Math.max(compact,art.hidden.children.reduce((n,m)=>n+m.geometry.drawRange.count,0));
   art.u.detailTier.value=1;
   assert.deepEqual(sample(s,e,.261,true),sample(s,e,.671,true),sig+' moves in reduced motion');
   coverage(art,b,e);
   assert.equal(art.u.energy.value.length(),0);
   sample(s,e,1);
   assert.ok(art.hidden.children.every(m=>!m.visible));
  }
  for(const move of names[id]||[])assert.ok(attacks.has(move),id+' missing '+move);
  if(king)for(const key of ['boss','left','right'])assert.ok(clips.some(({e})=>e.actor===key));
  if(id==='seedvault')assert.ok(largest>=70);
  assert.ok(peak<7500&&compact<6000,id+' heavy stream '+peak+'/'+compact);
  fx.dispose();king?.dispose();
  assert.equal(art.hidden.children.length,0);
 });
}

test('Hook follows the victim in three dimensions and releases the chain on the next order',()=>{
 const b=board('rimeway'),art=stage();
 const {s,e}=events(b).find(({e})=>e.kind==='hook'&&e.hits[0]?.to!==e.hits[0]?.at);
 const h=e.hits[0],root=new Group();
 const fx=makeElemental(art,b,{[h.id]:{root}});
 root.position.set(...b.point(h.to));
 root.position.y+=.261;
 fx.update(s,e,.54,3,false,view);
 assert.ok(distance(art.u.spell.value.toArray(),[root.position.x,root.position.y+.752,root.position.z])<.001);
 const neutral=new Vector3(.3,.2,.6);
 for(const next of [null,...['attack','guard','summon','strike','ember','use','burn','move','win'].map(kind=>({...e,actor:'mara',kind}))]){
  art.u.energy.value.copy(neutral);
  fx.update(s,next,.46,3,false,view);
  assert.ok(art.hidden.children.every(m=>!m.visible&&m.geometry.drawRange.count===0));
  assert.deepEqual(art.u.energy.value,neutral);
 }
 fx.dispose();
});

test('Bird spells stay entirely on the phoenix rig',()=>{
 const b=board('firebird'),art=stage(),r=rules(b),s=r.start();
 const fx=makeElemental(art,b,{});
 for(const kind of ['attack','sweep','decree','peck','dive','launch','gust','shatter','hatch']){
  fx.update(s,{kind,actor:'boss',tiles:[b.home]},.46,1,false,view);
 }
 assert.equal(art.hidden.children.length,0);
 fx.dispose();
});
