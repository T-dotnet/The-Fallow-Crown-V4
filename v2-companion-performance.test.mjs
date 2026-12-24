import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {animate} from './dist/shrine/motion.mjs';
import {company} from './dist/v2/company.mjs';
import {recruit} from './dist/varda/cast.mjs';
import {perform} from './dist/v2/performance.mjs';

// Varda uses the complete company, including both pairs of same-role allies.
const prior=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'varda'}}};
const {rules,board}=await import('./dist/v2/edition.mjs');
const {actors}=await import('./dist/varda/scene-cast.mjs');
const {motion}=await import('./dist/v2/terrain-motion.mjs');
if(prior===undefined)delete globalThis.document;
else globalThis.document=prior;

const art={actors:new Group(),u:{sea:{value:.038}}};
const other=['guard','healer','scout','smith'].map(id=>({id,side:'hero'}));
const heroes={...company(art),...company(art,{units:other}),
 torch:recruit('torch',art),marshal:recruit('marshal',art)};
const clock=2.15;
function snapshot(a){
 a.root.updateMatrixWorld(true);
 return [a.neck,a.sword,a.guard,a.rig,...a.arms.map(l=>l.hand),...a.legs.map(l=>l.foot)]
  .filter(Boolean).flatMap(o=>o.matrixWorld.toArray());
}
function frame(a,e,t,options={}){
 a.root.position.set(0,0,0);a.root.rotation.set(0,0,0);
 animate(a,clock,e,t,{perform,...options});
 return snapshot(a);
}
const delta=(a,b)=>a.reduce((m,x,i)=>Math.max(m,Math.abs(x-b[i])),0);
const point=(a,y)=>new Vector3(0,y,0).applyMatrix4(a.sword.matrixWorld);
const unit=(s,id)=>s.units.find(u=>u.id===id);
function companyState(party){
 const s=rules.start({party,job:'founder'});
 for(const u of s.units)if(u.side==='hero')u.hp-=5;
 return s;
}
function order(s,actor,id,to){
 const q=rules.apply({...s,active:actor},id,to);
 assert.ok(q.ok,actor+' '+id+' '+q.reason);
 return q.events[0];
}
function stage(s,e,t){
 const units=s.units.filter(u=>u.side==='hero');
 actors(board,heroes,{...s,units},e,t,clock,false,art);
 return Object.fromEntries(units.map(u=>[u.id,snapshot(heroes[u.id])]));
}

test('Every recruit performs their own attack in the live resolver and can seek back to its wind-up',()=>{
 for(const [one,two,id] of [
  ['guard','healer','bash'],['healer','guard','strike'],['smith','scout','hammer'],['scout','smith','hook'],
  ['archer','mage','pin'],['mage','archer','storm'],['torch','marshal','ember'],['marshal','torch','hook']
 ]){
  const s=companyState([one,two]),actor=s.units[1].id;
  unit(s,'mire').at='F8';
  const e=order(s,actor,id,'F8'),at=t=>stage(s,e,t)[actor];
  const rest=stage(s,null,1)[actor],lift=at(.21);
  assert.ok(delta(rest,at(0))<1e-7,actor+' entry');
  assert.ok(delta(lift,rest)>.04,actor+' wind-up');
  assert.ok(delta(at(.46),lift)>.1,actor+' release');
  assert.ok(delta(at(.69),at(1))>.04,actor+' follow-through');
  assert.ok(delta(lift,at(.21))<1e-7,actor+' deterministic');
 }
});

test('Field Dressing, Ferryman’s Oath and Vesna reach just the intended recipients',()=>{
 for(const party of [['healer','torch'],['guard','marshal'],['smith','scout'],['archer','mage']]){
  const s=companyState(party),base=stage(s,null,1);
  const spell=order(s,'mara','vesna',unit(s,'mara').at);
  const helped=stage(s,spell,.645),after=stage(s,spell,1);
  for(const {id} of s.units.slice(1,3)){
   assert.equal(spell.hits.find(h=>h.id===id).heal,5);
   assert.ok(delta(base[id],helped[id])>.04,id+' receives a heal');
   assert.ok(delta(base[id],after[id])<1e-7,id+' recovers');
  }
  if(party.includes('healer'))for(const actor of party){
   const other=party.find(id=>id!==actor),e=order(s,actor,'dressing',unit(s,'mara').at);
   const at=stage(s,e,.64);
   assert.ok(delta(base.mara,at.mara)>.04);
   assert.ok(delta(base[other],at[other])<1e-7,other+' does not mirror the other medic');
   assert.ok(delta(base.mara,stage(s,e,1).mara)<1e-7);
  }
  if(party.includes('guard')){
   const oath=order(s,'guard','oath',unit(s,'marshal').at);
   const at=stage(s,oath,.65);
   assert.ok(delta(at.marshal,base.marshal)>.04);
   assert.ok(delta(at.mara,base.mara)<1e-7);
  }
 }
});

test('Turn boundaries preserve head, weapon, hands and feet through Guard, ward, evade and riposte',()=>{
 for(const [id,a] of Object.entries(heroes)){
  const free=frame(a,null,1),brace={bearingGuard:true,guard:'parry'},held=frame(a,null,1,brace);
  assert.ok(delta(held,free)>.08);
  const attack={kind:({archer:'arrow',mage:'frost',healer:'lantern',scout:'spear'})[a.id]||'strike',actor:a.id};
  const cases=[
   [{kind:'guard',actor:a.id,guard:'parry'},{bearingGuard:false},free,held],
   [{kind:'guard',actor:'other',guard:'parry'},{bearingGuard:false},free,free],
   [attack,{bearingGuard:true,riposte:true},held,held],
   [{kind:'tide'},brace,held,free],
   [{kind:'guard',actor:'other',guard:'parry'},brace,held,held],
   // Acts IV and V mark the clip before a guard runs out.
   [{kind:'sweep',actor:'other'},{...brace,lowering:true},held,free],
   [{kind:'guard',actor:a.id,guard:'parry'},{bearingGuard:false,lowering:true},free,free]
  ];
  for(const kind of ['parry','dodge']){
   const e={kind,actor:a.id};
   cases.push([e,brace,held,held],[e,{bearingGuard:false},free,free]);
  }
  for(const [e,opt,start,end] of cases){
   const name=id+' '+e.kind;
   assert.ok(delta(frame(a,e,0,opt),start)<1e-7,name+' starts');
   assert.ok(delta(frame(a,e,.001,opt),start)<.002,name+' enters gently');
   assert.ok(delta(frame(a,e,.999,opt),end)<.002,name+' settles');
   assert.ok(delta(frame(a,e,1,opt),end)<1e-7,name+' ends');
  }
 }
 const s=companyState(['guard','healer']);
 for(const u of s.units)if(u.side==='hero')u.guard=true;
 const tide={kind:'tide',hits:[],tiles:[],tide:2};
 const q=motion(s,tide);
 const end=stage(s,tide,1),fresh=stage(q,null,1);
 for(const id of Object.keys(end))assert.ok(delta(end[id],fresh[id])<1e-7,id+' tide reset');
});

test('The watch hook and the ice hook both catch across tiles and stairs at the scheduled impact',()=>{
 for(const a of [heroes.marshal,heroes.scout]){
  const e={actor:a.id,order:'hook',kind:'spear'};
  for(const distance of [1,Math.SQRT2,2])for(const height of [-.76,-.52,0,.52,.76]){
   frame(a,e,.46,{distance,height});
   const tip=point(a,a.sword.userData.tipY);
   const tolerance=distance===Math.SQRT2&&Math.abs(height)>.7?.008:.002;
   assert.ok(tip.distanceTo(new Vector3(.003,.89+height,distance))<tolerance,a.root.name+' '+tip.toArray());
  }
 }
});

test('Tovin plants his oar without sliding its foot and Borin lifts his hammer clear in recovery',()=>{
 const a=heroes.guard,b=heroes.smith;
 const feet=[.21,.32,.46,.58].map(t=>{
  frame(a,{actor:a.id,kind:'sanctuary',order:'oath'},t);
  return point(a,-.402);
 });
 for(const p of feet)assert.ok(p.y>=0&&p.y<.018&&p.distanceTo(feet[0])<.008,p.toArray().join(','));
 const g=b.sword.geometry.attributes.position;
 for(const height of [-.52,0,.52])for(const t of [.57,.6,.62,.63,.65,.68,.71]){
  frame(b,{actor:b.id,kind:'strike',order:'hammer'},t,{height});
  const m=b.sword.matrixWorld.elements;
  let low=Infinity;
  for(let i=0;i<g.count;i++)low=Math.min(low,m[1]*g.getX(i)+m[5]*g.getY(i)+m[9]*g.getZ(i)+m[13]);
  assert.ok(low>=0,'hammer '+height+' '+t+' '+low);
 }
});
