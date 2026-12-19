import test from 'node:test';
import assert from 'node:assert/strict';
import {rules} from './dist/varda/combat.mjs';
import {board} from './dist/varda/maps.mjs';
import {spoils} from './dist/varda/plunder.mjs';
import {emit,hurt,immune} from './dist/v2/acts/arts.mjs';

const unit=(s,id=s.active)=>s.units.find(v=>v.id===id);
const intent=(s,id='mire')=>s.intents.find(i=>i.actor===id);
const empty={hide:0,horn:0,blade:0,shield:0,silver:0};
const orders=['sunder','steal','skin'];

// Check previews against actual transactions, including any subsequent
// enemy activation. Neither may change the original battle or its undo.
function play(r,state,line){
 let s=state,out;
 for(const token of line.split(' ')){
  const [id,to]=token.split(':'),before=structuredClone(s);
  const q=r.preview(s,id,to);
  assert.ok(q.ok,token+' · '+q.reason);
  assert.deepEqual(s,before);
  out=r.apply(s,id,to);
  assert.deepEqual(out,q);
  assert.deepEqual(s,before);
  if(orders.includes(id)){
   const e=out.events[0];
   assert.equal(e.kind,{sunder:'bash',steal:'strike',skin:'ring'}[id]);
   assert.equal(e.actor,s.active);
   assert.equal(e.order,id);
   assert.equal(out.target,e.target);
   assert.equal(out.tile,to);
   assert.equal(e.to,to);
   assert.deepEqual(out.loot,e.loot);
   assert.equal(out.state.undo,null);
   assert.deepEqual(out.state.bag,s.bag);
  }
  s=out.state;
 }
 return out;
}
function reject(r,s,id,to){
 assert.ok(!r.targets(s,id).includes(to));
 const old=structuredClone(s),q=r.apply(s,id,to);
 assert.equal(q.ok,false);
 assert.deepEqual(q.events,[]);
 assert.deepEqual(q.state,old);
 assert.deepEqual(s,old);
}

for(const edition of ['1','2']){
 const v2=edition==='2';
 test('V'+edition+' · every Varda hero has three adjacent field arts without Focus',()=>{
  const r=rules(board('feast'),edition);
  for(const party of [['archer','mage'],['smith','scout'],['healer','guard'],['marshal','torch']]){
   const s=r.start({party});
   assert.deepEqual(s.loot,empty);
   assert.match(spoils(unit(s,'extra')),/12 silver/);
   const heroes=s.units.filter(v=>v.side==='hero');
   assert.equal(heroes.length,3);
   for(const hero of heroes){
    hero.focus=0;
    const arts=r.options(s,hero.id).filter(o=>orders.includes(o.id));
    assert.deepEqual(arts.map(o=>o.id),orders);
    assert.ok(arts.every(o=>o.group==='art'&&o.cost===0&&o.range===1));
    if(v2)assert.deepEqual(arts.map(o=>o.ap),[2,2,1]);
   }
  }
 });

 test('V'+edition+' · break the shield, cancel the pike and steal 12 silver once',()=>{
  const r=rules(board('feast'),edition);
  const begin=r.start(),pos=play(r,begin,'move:G4').state;
  reject(r,pos,'steal','F4');
  const out=play(r,pos,'sunder:F4'),s=out.state;
  assert.equal(out.target,'mire');
  assert.equal(out.events[0].hits[0].damage,4);
  assert.match(out.summary,/\+3/);
  assert.ok(out.events.some(e=>e.kind==='interrupt'&&e.actor==='mire'));
  assert.equal(unit(s,'mire').shieldState,'broken');
  assert.match(spoils(unit(s,'mire')),/Broken shield/);
  assert.ok(!Object.values(r.danger(s)).flat().some(i=>i.actor==='mire'));
  assert.deepEqual(s.loot,empty);
  assert.deepEqual(out.loot,{});
  assert.equal(unit(s,'mara').focus,unit(pos).focus);
  const next=play(r,s,v2?'guard guard move:H3':'end move:H3').state;
  const coin=play(r,next,'steal:I3');
  assert.equal(coin.target,'extra');
  assert.deepEqual(coin.loot,{silver:12});
  assert.deepEqual(coin.state.loot,{...empty,silver:12});
  assert.match(coin.summary,/12 silver/);
  assert.equal(unit(coin.state,'extra').purse,0);
  assert.match(spoils(unit(coin.state,'extra')),/Empty/);
  unit(coin.state).at='I4';
  reject(r,coin.state,'steal','I3');
  assert.deepEqual(r.start().loot,empty);
 });

 test('V'+edition+' · Ivo takes the shield, then Mara disarms the queued and future pike attacks',()=>{
  const r=rules(board('dye'),edition);
  const at=play(r,r.start(),'move:D5 bash:D4 move:C4').state;
  const first=play(r,at,'steal:D4');
  assert.equal(first.events[0].actor,'ivo');
  assert.equal(first.target,'mire');
  assert.deepEqual(first.loot,{shield:1});
  assert.match(first.summary,/Guard shield.*\+2/);
  assert.equal(unit(first.state,'mire').hp,unit(at,'mire').hp);
  assert.equal(unit(first.state,'mire').shieldState,'stolen');
  const next=play(r,first.state,v2?'guard':'guard end').state;
  const blade=play(r,next,'steal:D4'),s=blade.state;
  assert.deepEqual(blade.loot,{blade:1});
  assert.deepEqual(s.loot,{...empty,shield:1,blade:1});
  assert.match(blade.summary,/Watch sword.*−3/);
  assert.equal(unit(s,'mire').disarmed,true);
  assert.match(spoils(unit(s,'mire')),/Disarmed/);
  assert.equal(unit(s,'mire').power,unit(next,'mire').power-3);
  assert.equal(intent(s).power,intent(next).power-3);
  assert.equal(unit(s,'mire').hp,unit(next,'mire').hp);
  const third=play(r,s,v2?'end end end':'end').state;
  assert.equal(intent(third).power,5);
  unit(third).at='D5';unit(third,'mire').at='D4';
  reject(r,third,'steal','D4');
  reject(r,third,'sunder','D4');
 });

 test('V'+edition+' · standing on a downed ram permits one hide and horn',()=>{
  const r=rules(board('salvage'),edition);
  const path=v2?'move:H7 strike:H6 strike:H6 guard storm:H6 guard move:H6':
   'move:H7 strike:H6 strike:H6 select:sela storm:H6 end move:H6';
  const at=play(r,r.start(),path).state;
  assert.equal(unit(at).at,'H6');
  assert.equal(unit(at,'thorn').hp,0);
  assert.match(spoils(unit(at,'thorn')),/1 hide and 1 horn/);
  const out=play(r,at,'skin:H6'),s=out.state;
  assert.equal(out.target,'thorn');
  assert.deepEqual(out.loot,{hide:1,horn:1});
  assert.deepEqual(s.loot,{...empty,hide:1,horn:1});
  assert.equal(unit(s,'thorn').skinned,true);
  assert.match(spoils(unit(s,'thorn')),/Hide taken/);
  if(v2)assert.equal(unit(s).ap,1);
  else assert.ok(unit(s,'mara').acted);
  reject(r,s,'skin','H6');
 });

 test('V'+edition+' · theft requires damage or interruption and never targets the marshal or civilians',()=>{
  const r=rules(board('feast'),edition),s=r.start();
  unit(s).at='G4';unit(s).focus=0;
  const guard=unit(s,'mire');
  reject(r,s,'steal',guard.at);
  for(const condition of ['wound','interrupt']){
   const attempt=structuredClone(s);
   if(condition==='wound')unit(attempt,'mire').hp--;
   else intent(attempt).interrupted=true;
   const taken=play(r,attempt,'steal:F4').state;
   assert.equal(taken.loot.shield,1);
   assert.equal(intent(taken).interrupted,condition==='interrupt');
   assert.equal(unit(taken).focus,0);
   if(v2)assert.equal(unit(taken).ap,1);
   else assert.ok(unit(taken).acted&&!unit(taken).moved);
   reject(r,taken,'steal','F4');
  }
  guard.shieldState='broken';
  assert.deepEqual(play(r,s,'steal:F4').loot,{blade:1});
  for(const key of ['safe','yielded']){
   guard[key]=true;
   reject(r,s,'steal',guard.at);
   assert.equal(spoils(guard),'');
   guard[key]=false;
  }
  const bridge=board('lastkey'),finale=rules(bridge,edition),escort=finale.start();
  for(const id of ['boss','patient1','patient2']){
   const v=unit(escort,id);
   unit(escort).at=bridge.cell(v.at).links[0];
   v.hp--;v.purse=12;v.shieldState='intact';
   for(const order of orders)reject(finale,escort,order,v.at);
   assert.equal(spoils(v),'');
  }
 });

 test('V'+edition+' · a fallen hound grants one hide beside its square, including beneath a living guard',()=>{
  const r=rules(board('feast'),edition),s=r.start(),beast=unit(s,'thorn');
  beast.at='F4';unit(s).at='G4';
  reject(r,s,'skin','F4');
  beast.hp=0;
  const out=play(r,s,'skin:F4');
  assert.deepEqual(out.loot,{hide:1});
  assert.equal(out.target,'thorn');
  assert.equal(unit(out.state,'mire').hp,unit(s,'mire').hp);
  assert.equal(unit(out.state,'mire').shieldState,'intact');
  if(v2)assert.equal(unit(out.state).ap,2);
  else assert.ok(unit(out.state).acted&&!unit(out.state).moved);
  for(const key of ['safe','yielded','skinned']){
   beast[key]=true;
   reject(r,s,'skin','F4');
   beast[key]=false;
  }
  unit(s).at='G5';
  reject(r,s,'skin','F4');
 });

 test('V'+edition+' · a killing strike opens collection only to heroes with an order left',()=>{
  const r=rules(board('feast'),edition),s=r.start(),beast=unit(s,'thorn');
  unit(s).at='G4';beast.at='H4';beast.hp=1;
  const dead=play(r,s,'strike:H4').state;
  assert.equal(unit(dead,'thorn').hp,0);
  assert.equal(unit(dead).id,'mara');
  if(!v2)return reject(r,dead,'skin','H4');
  assert.equal(unit(dead).ap,1);
  const collected=play(r,dead,'skin:H4').state;
  assert.equal(collected.loot.hide,1);
  assert.equal(collected.active,'ivo');
  assert.equal(unit(collected,'mara').ap,0);
 });
}

test('A missing shield cancels frontal protection and exposes only direct hits',()=>{
 const b=board('feast'),r=rules(b,'1');
 for(const [state,amount] of [['intact',7],['broken',13],['stolen',12]]){
  const s=r.start(),v=unit(s,'mire');
  unit(s).at='G4';v.face=b.aim(v.at,unit(s).at);v.shieldState=state;
  const hit=play(r,s,'strike:F4').events[0].hits[0];
  assert.equal(hit.damage,amount);
  assert.equal(hit.guarded,state==='intact');
  for(const order of ['burn','prism','spill']){
   const e=emit([],order==='burn'?'burn':'ring',order==='burn'?null:unit(s),v.at,[v.at],order);
   e.order=order;
   assert.equal(hurt(s,e,v,3).damage,3);
  }
 }
});

test('Crafted protection applies to the right attacks and the mantle also stops Indigo fumes',()=>{
 const r=rules(board('dye'),'1');
 for(const [shield,arrow,pike,poison] of [['sun',7,7,2],['watchshield',6,6,2],['ringguard',4,7,2],['fenhide',7,7,0]]){
  const s=r.start({shield}),u=unit(s);
  assert.equal(u.ward,shield==='ringguard');
  assert.equal(u.max,shield==='fenhide'?40:36);
  for(const [actor,expected] of [['extra',arrow],['mire',pike]]){
   const hit=()=>{
    const events=[];
    r.turns.resolve(s,events,{actor,to:u.at,tiles:[u.at],path:[],kind:actor==='extra'?'volley':'cleave',
     power:8,label:'Indigo sting',order:'venom'});
    return events[0].hits[0];
   };
   if(u.ward)assert.ok(hit().warded);
   assert.equal(hit().damage,expected);
   assert.equal(u.poison,poison);
  }
  const vat=r.start({shield});
  unit(vat).at='C3';vat.intents=[];
  const after=play(r,vat,'end').state;
  assert.equal(unit(vat).hp-unit(after).hp,shield==='fenhide'?0:3);
 }
});

test('Older encounters do not inherit the Varda equipment rules',()=>{
 const r=rules(board('feast'),'1'),s=r.start();
 delete s.loot;
 const hero=unit(s),guard=unit(s,'mire');
 hero.loadout.shield='fenhide';
 assert.equal(immune(hero,s),false);
 assert.equal(immune(hero),false);
 guard.shieldState='broken';
 const strike=emit([],'strike',hero,guard.at,[guard.at],'Strike');
 assert.equal(hurt(s,strike,guard,8,{shield:true}).damage,5);
 for(const gear of ['ringguard','watchshield']){
  hero.loadout.shield=gear;
  const arrow=emit([],'volley',guard,hero.at,[hero.at],'Arrow');
  assert.equal(hurt(s,arrow,hero,8,{ranged:true}).damage,7);
 }
});
