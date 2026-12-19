import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cell,seats} from './dist/shrine/basilica-board.mjs';
import {available,createProfile,equip,reward} from './dist/shrine/jobs.mjs';
import {purseVictory,trade} from './dist/shrine/provisions.mjs';
import {createVault,freshBook,resumeUrl} from './dist/shrine/vault.mjs';
import {start,restore,issue,preview,targets,describe,objective,objectiveTiles,threat,sealed} from './dist/shrine/boss-rules.mjs';

// The director selects one board when imported, just as on the game route.
// Keep the test local to this file's Node worker.
const previous=globalThis.location;
globalThis.location={search:'?battle=bell'};
const {headings,direction,samplePose,timeFor}=await import('./dist/shrine/director.mjs');
const {bellScene,bellView}=await import('./dist/shrine/bell-director.mjs');
const {mapId}=await import('./dist/shrine/board.mjs');
if(previous===undefined)delete globalThis.location;
else globalThis.location=previous;

const company=(a='archer',b='mage')=>trade(trade(createProfile(),'hire',a),'hire',b);
const part=(s,id)=>s.foes.find(v=>v.id===id);
const route=[
 'move.E6 art-archer.C4 move-mage.I6 art-mage.I4 lightning.F5 end',
 'move.H6 art-archer.C4 art-mage.I4 lightning.F5 end',
 'move.H3 lightning.F2 move-archer.D5 art-archer.F2 move-mage.I3 art-mage.F3 end',
 'move.G3 strike.F3 move-archer.D3 art-archer.F3 end',
 'art-archer.F3'
].join(' ').split(' ');

function open(at='E3'){
 const s=start();
 for(const f of s.foes)if(f.id!=='heart')f.hp=0;
 s.at=at;s.turn=8;s.intent={part:'heart',at};
 return restore(s);
}

function check(s,cmd){
 const [key,id]=cmd.split('.');
 const before=structuredClone(s);
 const info=preview(s,key,id),step=issue(s,key,id);
 assert.ok(info&&step,'Expected legal '+cmd+' on turn '+s.turn);
 assert.deepEqual(s,before,'Mutated source during '+cmd);
 const follow=key==='end'||step.state.result?null:issue(step.state,'end');
 const final=follow?.state??step.state;
 const all=[...step.events,...(follow?.events??[])];
 const loss=id=>all.flatMap(e=>e.damage).filter(d=>d.id===id).reduce((n,d)=>n+d.amount,0);
 assert.equal(info.risk,loss('mara'),cmd);
 assert.equal(info.lethal,final.result==='loss',cmd);
 assert.equal(info.remainingHp,final.hp,cmd);
 assert.equal(info.warning.includes('Lethal'),info.lethal,cmd);
 for(const a of s.allies){
  const ally=info.allyRisk.find(r=>r.id===a.id);
  assert.equal(ally?.amount??0,loss(a.id),cmd+' / '+a.id);
  if(ally)assert.equal(ally.lethal,!final.allies.find(b=>b.id===a.id).hp);
 }
 assert.equal(step.events.filter(e=>e.kind==='ruin').length,Number(step.state.result==='win'));
 for(const e of step.events){
  assert.ok(e.text.trim()&&!/undefined| · $/.test(e.text),cmd+' / '+e.kind);
  assert.ok(timeFor(e)>0&&Number.isFinite(timeFor(e)));
  assert.ok(cell(e.from)&&cell(e.to)&&e.tiles.every(t=>cell(t)));
  assert.deepEqual(e.hits,e.damage.map(v=>v.id));
  assert.ok(e.frame?.boss);
 }
 assert.deepEqual(restore(JSON.stringify(step.state)),step.state,'Changed on reload after '+cmd);
 return {...step,info};
}

test('a recruited party clears all four parts with one collapse and no stalled turns or camera poses',()=>{
 assert.equal(mapId,'bell');
 let s=start(company()),heads=headings(),idle=0;
 const breaks=[];
 const giant={anchor(id){
  const tile=cell(seats[id==='face'?'halo':id]);
  return [tile.x,tile.y+2,tile.z];
 }};
 const wide=bellView({yaw:-.39,tilt:.61,zoom:1,pan:[0,0,0]},390,844,
  {top:88,left:0,right:0,bottom:175},s.at);
 for(const cmd of route){
  const step=check(s,cmd);
  let frame=s;
  for(const e of step.events){
   for(const t of [0,.45,1]){
    const poses=samplePose(frame,e,t,heads);
    for(const {pos,yaw} of Object.values(poses))assert.ok([...pos,yaw].every(Number.isFinite));
    const view=bellScene(giant,wide,frame,e,poses,t,390/844,1,false);
    assert.ok([...view.look,view.span,view.yaw,view.pitch].every(Number.isFinite),e.kind);
   }
   heads=direction(e,heads);
   assert.ok(Object.values(heads).every(Number.isFinite));
   frame=e.frame;breaks.push(...e.defeated);
  }
  if(!step.events.length){assert.equal(cmd,'end');idle++}
  if(cmd==='end')assert.equal(step.state.turn,s.turn+1);
  s=step.state;
  if(cmd==='art-archer.F2'){
   assert.match(step.info.note,/Drowned Toll stopped/);
   assert.match(step.info.note,/Heart exposed/);
   assert.ok(!threat(s)&&!sealed(s));
   assert.deepEqual(objectiveTiles(s),['F3']);
   assert.match(objective(s),/Exposed Heart.*F3/);
  }
 }
 assert.ok(idle>0,'An interrupted attack should advance even with no cutscene');
 assert.deepEqual(breaks,['hammer','censer','halo','heart']);
 assert.equal(s.turn,5);assert.equal(s.result,'win');
 assert.deepEqual(objectiveTiles(s),[]);
 assert.equal(issue(s,'end'),null);assert.equal(issue(s,'art-archer','F3'),null);
});

test('fire can preempt a warning and extinguishing the same arm restores its real footprint',()=>{
 const s=start();s.at='D4';s.intent.at=s.at;s.fire.C4=3;part(s,'hammer').hp=3;
 const burned=check(s,'end');
 assert.match(burned.info.note,/Stonefall stopped/);
 assert.deepEqual(burned.info.tiles,[]);
 assert.equal(burned.info.risk,0);
 assert.deepEqual(objectiveTiles(burned.state),['I4','F2']);
 const doused=check(s,'frost.C4');
 assert.equal(doused.info.risk,9);
 const actual=check(doused.state,'end');
 assert.deepEqual(actual.info.tiles,threat(s).tiles);assert.equal(actual.info.note,'Stonefall');
 const heart=open();heart.fire={F3:10,E3:10};heart.hp=2;part(heart,'heart').hp=3;
 const finish=check(heart,'end');
 assert.deepEqual(finish.events.map(e=>e.kind),['burn','ruin']);
 assert.equal(finish.state.result,'win');assert.equal(finish.info.remainingHp,2);
 assert.deepEqual(finish.info.tiles,[]);
});

test('movement and action forecasts distinguish healing, immediate death and a lethal enemy turn',()=>{
 const s=start();s.hp=5;
 const danger=check(s,'move.E8');
 assert.equal(danger.info.lethal,true);assert.equal(danger.info.remainingHp,0);
 assert.equal(danger.state.result,null);
 const font=check(s,'move.F7');
 assert.equal(font.info.risk,9);assert.equal(font.info.remainingHp,4);assert.equal(font.info.lethal,false);
 const rescued=check(s,'rally');assert.equal(rescued.info.remainingHp,4);
 const safe=check(s,'move.E6');assert.equal(safe.info.remainingHp,5);
 const flood={...s,at:'F5'};
 const bolt=check(flood,'lightning.F5');assert.equal(bolt.state.result,'loss');
 assert.equal(bolt.info.lethal,true);assert.equal(bolt.info.remainingHp,0);
 const saint=start({...createProfile(),job:'saint'});saint.hp=17;
 assert.equal(check(saint,'end').info.remainingHp,9);
});

test('the Reliquary emits no phantom burn and Vesperbrand reports only its own share of healing',()=>{
 let p=reward(createProfile(),{kind:'win',boss:true});
 p=equip(equip(p,'weapon','vesper'),'shield','reliquary');
 const s=start({...p,trait:'mercy'});s.hp=15;s.fire.F8=3;
 assert.match(describe(s),/protected/);
 const end=check(s,'end');assert.deepEqual(end.events.map(e=>e.kind),['slam']);
 assert.equal(end.info.risk,6);
 const near={...s,at:'D4',fire:{},intent:{part:'hammer',at:'D4'}};
 part(near,'hammer').hp=4;
 const hit=check(near,'strike.C4');
 assert.equal(hit.state.hp,21);assert.equal(hit.events[0].heal,6);
 assert.match(hit.info.note,/Vesperbrand \+2 HP/);assert.match(hit.info.note,/Last Rites \+4 HP/);
 assert.doesNotMatch(hit.info.note,/\+6 HP/);
 const capped=check({...near,hp:33},'strike.C4');
 assert.equal(capped.state.hp,35);assert.match(capped.info.note,/Last Rites \+2 HP/);
 assert.doesNotMatch(capped.info.note,/Vesperbrand/);
});

test('an ally ward protects Mara while allied damage and healing remain independent',()=>{
 const s=start(company('guard','healer'));s.hp=20;
 const ward=check(s,'art-guard.F8');
 assert.equal(ward.info.remainingHp,20);assert.equal(ward.state.ward,true);
 const healed=check(ward.state,'art-healer.F8');
 assert.equal(healed.info.remainingHp,26);assert.equal(healed.state.allies[1].charges,2);
 const first=check(healed.state,'end');
 assert.ok(first.events.some(e=>e.warded));assert.equal(first.state.ward,false);
 const frost=check(first.state,'frost.F8');
 assert.equal(frost.info.risk,0);
 assert.deepEqual(frost.info.allyRisk.map(r=>[r.id,r.amount]),[['healer',7]]);
 const second=check(frost.state,'end');
 assert.equal(second.state.allies[1].hp,8);
 const aid=check(second.state,'art-healer.G7');
 assert.equal(aid.state.allies[1].hp,14);
});

test('a last-seal counter survives on Last Rites and Judgment waits for the following round',()=>{
 const s=start({...createProfile(),trait:'mercy'});s.hp=3;
 part(s,'hammer').hp=7;part(s,'censer').hp=part(s,'halo').hp=0;
 const guard=check(s,'counter');
 assert.equal(guard.info.risk,4);assert.equal(guard.info.remainingHp,3);
 assert.equal(guard.info.lethal,false);
 const response=check(guard.state,'end');
 assert.deepEqual(response.events.map(e=>e.kind),['counter']);
 assert.deepEqual(response.info.tiles,threat(s).tiles);
 assert.match(response.events[0].text,/Heart exposed/);
 assert.doesNotMatch(response.events[0].text,/stopped/);
 assert.equal(threat(response.state).kind,'judgment');
 assert.equal(check(response.state,'end').info.lethal,true);
 const smoke={...response.state,steam:{F8:4}};
 assert.equal(check(smoke,'end').info.remainingHp,3);
 assert.equal(check(smoke,'lantern').info.lethal,true);
});

test('Sela can insulate the flooded party before Lightning, including a companion at lethal HP',()=>{
 const s=start(company());s.turn=4;s.at='F4';s.intent={part:'halo',at:s.at};
 s.allies[0].at='E5';s.allies[0].hp=4;s.allies[1].at='G5';
 const bolt=check(s,'lightning.F5');
 assert.equal(bolt.info.risk,12);
 assert.deepEqual(bolt.info.allyRisk.map(r=>[r.id,r.amount,r.lethal]),
  [['archer',4,true],['mage',5,false]]);
 assert.deepEqual(targets(bolt.state,'art-archer'),{});
 assert.deepEqual(targets(bolt.state,'move-archer'),{});
 const frozen=check(s,'art-mage.F5');
 assert.deepEqual(Object.keys(frozen.state.ice).sort(),['E5','F4','F5','G5']);
 assert.equal(issue(frozen.state,'lightning','F5'),null);
 assert.deepEqual(check(frozen.state,'lightning.C4').info.allyRisk,[]);
 assert.equal(frozen.state.allies[1].charges,2);
});

test('a won party battle persists both relics and the one-time first-clear reward through a slot load',()=>{
 let p=company(),s=start(p);
 const base=p.silver;
 assert.ok(!available(p,'vesper')&&!available(p,'reliquary'));
 for(const cmd of route){
  const step=issue(s,...cmd.split('.'));
  s=step.state;p=step.events.reduce(reward,p);
  p={...p,bag:{...s.bag}};
  assert.deepEqual(p.trophies,[]);
 }
 assert.equal(s.result,'win');
 p=purseVictory(reward(p,{kind:s.result,boss:s.boss}),'bell');
 assert.equal(p.silver,base+50);assert.deepEqual(p.trophies,['bell']);
 p=equip(equip(p,'weapon','vesper'),'shield','reliquary');
 const data=new Map(),vault=createVault({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
 const book={...freshBook(),profile:p,map:'bell',where:'battle',battles:{bell:{s,heads:headings()}}};
 assert.ok(vault.put(book,'2'));
 for(let i=0;i<2;i++){
  const restored=vault.load('2');
  assert.equal(resumeUrl(restored),'./glassfen-3d.html?battle=bell');
  assert.deepEqual(restored.profile,p);assert.deepEqual(restore(restored.battles.bell),s);
  assert.equal(issue(restore(restored.battles.bell),'end'),null);
  assert.equal(restored.profile.weapon,'vesper');assert.equal(restored.profile.shield,'reliquary');
 }
 const repeat=purseVictory(reward(p,{kind:'win',boss:true}),'bell');
 assert.deepEqual(repeat.trophies,['bell']);assert.equal(repeat.silver,p.silver+32);
});
