import test from 'node:test';
import assert from 'node:assert/strict';
import {cell,field,home,party,seats,point,dist} from './dist/shrine/thresher-board.mjs';
import {start,restore,issue,preview,targets,describe,objective,objectiveTiles,threat,sealed,wet,foeAt,risk,reach} from './dist/shrine/thresher-rules.mjs';
import {createProfile} from './dist/shrine/jobs.mjs';
import {vesnaArt} from './dist/shrine/vesna-art.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';

const solo=[
 'move.H9 lightning.H8 end',
 'move.G8 lightning.H8 end',
 'move.D8 ember.D5 end',
 'move.D6 strike.D5 end',
 'move.F5 lightning.F6 end',
 'move.G5 lightning.H5 end',
 'move.I4 ember.K5 end',
 'move.I2 strike.H2 end',
 'strike.H2 move.H2 end',
 'move.I3 strike.H3 end',
 'strike.H3 move.H2 end',
 'strike.H3 move.G3 end',
 'strike.H3 move.I2 end',
 'move.I3 strike.H3',
];
const company=[
 'move.H9 lightning.H8 move-archer.E9 art-archer.D5 move-mage.K9 end',
 'move.G8 lightning.H8 move-archer.D7 art-archer.D5 move-mage.L7 art-mage.L5 end',
 'move.G7 lightning.H8 move-archer.D4 art-mage.L5 move-mage.L4 end',
 'frost.H6 move.G4 move-archer.F3 art-archer.H2 move-mage.J3 art-mage.H2 end',
 'move.G3 lightning.H2 art-archer.H2 end',
 'strike.H3 art-archer.H3 move-archer.E4 move-mage.J4 move.H2 end',
 'strike.H3 art-archer.H3 move.I3 end',
 'art-archer.H3 strike.H3',
];
const member=(s,id)=>s.foes.find(v=>v.id===id);
const squad=(...party)=>start({...createProfile(),party});
function drive(at='F5',hp=34,phase=false){
 const s=start();
 s.at=at;s.turn=8;s.intent={part:'heart',at,rays:phase};
 for(const f of s.foes)f.hp=f.id==='heart'?hp:0;
 return restore(s);
}
function play(s,cmd){
 const [key,id]=cmd.split('.');
 const original=structuredClone(s),hint=preview(s,key,id),step=issue(s,key,id);
 assert.ok(hint&&step,'legal '+cmd+' on turn '+s.turn);
 assert.deepEqual(s,original);
 assert.deepEqual(restore(JSON.stringify(step.state)),step.state,'round trip '+cmd);
 const enemy=key==='end'||step.state.result?null:issue(step.state,'end');
 const final=enemy?.state??step.state;
 const effects=[...step.events,...(enemy?.events??[])];
 const loss=id=>effects.flatMap(e=>e.damage).filter(d=>d.id===id).reduce((n,d)=>n+d.amount,0);
 assert.equal(hint.lethal,final.result==='loss');
 assert.equal(hint.remainingHp,final.hp);
 assert.equal(hint.risk,loss('mara'));
 for(const a of s.allies){
  const ally=hint.allyRisk.find(r=>r.id===a.id);
  assert.equal(ally?.amount??0,loss(a.id));
  if(ally)assert.equal(ally.lethal,!final.allies.find(b=>b.id===a.id).hp);
 }
 for(const e of step.events){
  assert.ok(e.text.trim()&&!/undefined| · $/.test(e.text));
  assert.ok(cell(e.from)&&cell(e.to)&&e.tiles.every(id=>cell(id)));
  assert.deepEqual(e.hits,e.damage.map(v=>v.id));
  assert.ok(e.frame?.boss&&e.frame.thresher);
 }
 return {...step,hint};
}

test('the 110-cell court connects every dry landing and each warning has a walking escape, also in a storm',()=>{
 assert.equal(field.length,110);
 assert.equal(field.length,new Set(field.map(c=>c.id)).size);
 for(const a of field){
  assert.ok(point(a.id).every(Number.isFinite));
  for(const b of a.links){
   assert.ok(cell(b).links.includes(a.id));
   assert.equal(dist(a.id,b),1);assert.ok(Math.abs(a.level-cell(b).level)<=1);
  }
 }
 for(const turn of [1,4]){
  const s=start();s.turn=turn;
  const clear=id=>!wet(s,id)&&!foeAt(s,id);
  const seen=new Set([home]);
  for(const id of seen)for(const b of cell(id).links)if(clear(b))seen.add(b);
  assert.equal(seen.size,field.filter(c=>clear(c.id)).length);
  for(const id of Object.values(seats))assert.ok(cell(id).links.some(a=>seen.has(a)));
  for(const part of ['hammer','censer','halo','heart','eighth']){
   if(part==='heart')for(const f of s.foes)if(f.id!=='heart')f.hp=0;
   for(const {id} of field){
    if(!clear(id))continue;
    s.at=id;s.intent={part:part==='eighth'?'heart':part,at:id,rays:part==='eighth'};
    const w=threat(s);
    assert.ok(w.tiles.includes(id)||part==='halo'&&cell(id).kind==='^');
    assert.ok(!w.tiles.includes(id)||Object.keys(targets(s,'move')).some(x=>!w.tiles.includes(x)),part+' traps '+id);
   }
  }
 }
});

for(const [team,route] of [[[],solo],[['archer','mage'],company]])test(
 'a basic Warden '+(team.length?'with Ivo and Sela':'alone')+' can survive all four attacks unhurt in '+route.length+' turns',()=>{
  let s=squad(...team);
  assert.equal(s.at,home);assert.deepEqual(s.allies.map(a=>a.at),team.length?party:[]);
  const broken=[],strikes=[];
  for(const cmd of route.join(' ').split(' ')){
   const result=play(s,cmd);
   s=result.state;
   for(const e of result.events){
    broken.push(...e.defeated);
    assert.ok(!e.damage.some(d=>d.id==='mara'||team.includes(d.id)));
    if(e.part)strikes.push(e.kind);
   }
  }
  assert.equal(s.turn,route.length);assert.equal(s.result,'win');
  assert.deepEqual(broken,['hammer','censer','halo','heart']);
  assert.deepEqual([...new Set(strikes)],['slam','incense','toll','judgment','ruin']);
  assert.equal(strikes.filter(k=>k==='ruin').length,1);
  assert.deepEqual(objectiveTiles(s),[]);assert.equal(threat(s),null);
  for(const key of ['end','strike','move','dodge','art-archer'])assert.equal(issue(s,key),null);
 });

test('the old channel carries a shock until an ice plug cuts the circuit',()=>{
 const s=start(),first=play(s,'lightning.H8');
 assert.deepEqual(first.events[0].hits,['hammer','censer']);
 assert.ok(!first.events[0].tiles.includes('H3'));
 s.turn=4;s.at='F7';
 assert.deepEqual(play(s,'lightning.F6').events[0].hits,['hammer','censer','halo']);
 s.ice.H6=6;
 assert.deepEqual(play(s,'lightning.F6').events[0].hits,['hammer']);
 s.ice={};s.at='H6';s.hp=4;
 const shock=play(s,'lightning.F6');
 assert.equal(shock.state.result,'loss');assert.equal(shock.hint.lethal,true);
 const open=drive('F5');open.turn=4;
 assert.deepEqual(play(open,'lightning.F6').events[0].hits,['heart']);
});
test('a plugged intake stops the fan and a tempered sickle can be parried, countered, burned or bashed',()=>{
 const s=start();s.at='F5';s.intent={part:'halo',at:s.at,rays:false};
 const ice=play(s,'frost.H5');
 assert.equal(threat(ice.state),null);assert.match(ice.hint.note,/fan stopped/);
 assert.equal(play(ice.state,'end').events.length,0);
 const hit=start();hit.at='D6';hit.intent.at='D6';
 assert.equal(play(hit,'parry').hint.risk,0);
 assert.equal(play(hit,'counter').hint.risk,5);
 assert.equal(play(hit,'bash.D5').state.staggered,true);
 member(hit,'hammer').hp=3;hit.fire.D5=3;
 const burn=play(hit,'end');
 assert.match(burn.hint.note,/Reaping Hook stopped/);
 assert.deepEqual(burn.hint.tiles,[]);assert.equal(burn.hint.risk,0);
 assert.equal(play(hit,'frost.D5').hint.risk,11);
});

test('Chaff Fire melts ice into steam, spares an iced ally and leaves dry chaff burning',()=>{
 const s=squad('guard','healer');
 s.intent={part:'censer',at:'G10',rays:false};s.at='G11';
 s.ice.G10=3;
 const w=threat(s),step=play(s,'end');
 assert.ok(w.tiles.every(id=>Math.abs(cell(id).x+1)%3===0));
 assert.ok(!step.hint.allyRisk.length&&step.state.steam.G10&&!step.state.ice.G10);
 assert.ok(step.state.fire.G11&&step.state.fire.D4);
 assert.equal(step.hint.risk,8);
 assert.equal(play(s,'frost.G11').hint.risk,0);
});
test('Last Measure never changes a warning mid-turn, even after reloading below half strength',()=>{
 const s=drive('G3',18);
 const first=threat(s);assert.equal(first.pattern,'Crosscut');
 const wounded=play(s,'strike.H3').state;
 assert.deepEqual(threat(wounded),first);
 assert.equal(sealed(wounded),false);assert.match(objective(wounded),/Drive/);
 const escaped=play(wounded,'move.H2').state;
 assert.equal(risk(escaped),0);
 const next=play(escaped,'end').state;
 assert.equal(threat(next).pattern,'Eight rays');assert.ok(threat(next).tiles.includes('G3'));
 next.steam.H2=next.turn+2;
 assert.equal(risk(next),0);assert.equal(play(next,'lantern').hint.risk,14);
});
test('the two Loafbridge recruits keep distinct reach and cannot strike through the last lock',()=>{
 const s=squad('smith','scout');
 assert.equal(reach(s,'move-scout'),5);assert.equal(reach(s,'art-scout'),2);
 for(const f of s.foes)if(f.id!=='heart')f.hp=f.id==='halo'?7:0;
 s.allies[0].at='G2';s.allies[1].at='J2';
 assert.equal(play(s,'art-scout.H2').events[0].damage[0].amount,4);
 const smash=play(s,'art-smith.H2');
 assert.deepEqual(smash.events[0].hits,['halo']);
 assert.equal(member(smash.state,'heart').hp,34);
 assert.deepEqual(objectiveTiles(smash.state),['H3']);
});
test('Vesna answers the living party and a single volley cannot break through the locks',()=>{
 const s=squad('smith','scout');
 s.hp-=6;s.allies[0].hp-=2;s.allies[1].hp=0;
 for(const f of s.foes)if(f.id!=='heart')f.hp=1;
 const volley=()=>{
  const e={damage:[]};
  vesnaArt(s,e,(state,event,id,n)=>{
   const f=member(state,id),amount=Math.min(f.hp,n);
   f.hp-=amount;event.damage.push({id,amount,at:f.at});
  });
  return e;
 };
 const first=volley();
 assert.equal(s.ward,true);assert.equal(sealed(s),false);
 assert.deepEqual(first.restored.map(({id,amount})=>[id,amount]),[['mara',5],['smith',2]]);
 assert.deepEqual(first.damage.map(d=>d.id),['hammer','censer','halo']);
 assert.equal(member(s,'heart').hp,34);assert.ok(!first.tiles.includes('H3'));
 assert.deepEqual(volley().damage,[{id:'heart',at:'H3',amount:4}]);
});
test('saves cannot cross the basilica boundary or inject positions, invincible parts or a false victory',()=>{
 assert.deepEqual(restore(bell.start()),start());
 assert.deepEqual(restore('broken'),start());
 const s=start();s.result='win';
 member(s,'heart').hp=0;member(s,'censer').hp=999;
 member(s,'hammer').name='forged';member(s,'halo').at='Z300';
 assert.deepEqual(restore(s),start());
 assert.deepEqual(restore({...s,at:'H2'}),start());
 assert.deepEqual(restore({...s,foes:[]}),start());
 for(const key of ['__proto__','bad','art-wrong','move-unknown','rally-extra'])assert.equal(issue(start(),key),null);
 assert.equal(describe(start(),'not-a-cell'),'');
});
