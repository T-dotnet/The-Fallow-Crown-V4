import {test} from 'node:test';
import assert from 'node:assert/strict';
import {jobs,allGear} from './dist/shrine/jobs.mjs';
import {candidates,supplies} from './dist/shrine/provisions.mjs';
import * as fen from './dist/v2/glassfen/rules.mjs';
import * as crossing from './dist/v2/glassfen/board.mjs';
import {campaignIds,campaignBoard} from './dist/v2/acts/boards.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {perkText,skillText,gearText,signatureCost,companionInfo,supplyText} from './dist/v2/acts/kit.mjs';

const get=(s,id='mara')=>s.units.find(u=>u.id===id);
const profile=(fields={})=>({...freshCompany(),party:[],learned:[fields.trait,fields.active].filter(Boolean),...fields});
const start=fields=>fen.start(profile(fields));
const option=(s,id,r=fen)=>r.options(s).find(o=>o.id===id);
function apply(s,id,to,r=fen){
 const before=structuredClone(s),forecast=r.preview(s,id,to),out=r.apply(s,id,to);
 assert.ok(out.ok,id+' '+(to||'')+' · '+out.reason);
 assert.deepEqual(out,forecast);
 assert.deepEqual(s,before);
 return out;
}
const play=(s,id,to,r)=>apply(s,id,to,r).state;
const wound=(out,id)=>out.events.flatMap(e=>e.hits).find(h=>h.id===id)?.damage;
function hostile(s,{ranged=false,poison=false,at=get(s).at,power=10}={}){
 const f=get(s,ranged?'extra':'thorn');
 if(ranged)f.effect=poison?'venom':'shaft';
 else f.at='C6';
 s.intents=[{actor:f.id,from:f.at,kind:ranged?'volley':'slam',label:'Attack',
  to:at,tiles:[at],power,interrupted:false}];
 return s;
}

test('The V2 guide describes every job, skill, weapon, shield, remedy and recruit',()=>{
 for(const job of jobs){
  assert.ok(perkText(job.id));
  for(const art of job.skills){
   assert.ok(skillText(art.id));
   if(art.type==='active')assert.equal(signatureCost(art.id),option(start({job:job.id}),art.id).cost);
  }
 }
 for(const item of allGear)assert.ok(gearText(item.id)&&!gearText(item.id).includes('Lightning'),item.id);
 for(const item of supplies)assert.equal(option(start(),item.id).group,'bag');
 for(const item of supplies)assert.ok(option(start(),item.id).description.includes(supplyText(item.id)));
 for(const ally of candidates){
  const info=companionInfo(ally.id),s=start({party:[ally.id]});
  const actor=get(s,info.id);
  assert.equal(actor.recruit,ally.id);
  for(const key of ['name','move','range','power','hp'])assert.equal(actor[key],info[key]);
  for(const art of info.arts){
   const listed=fen.options(s,actor.id).find(o=>o.id===art.id);
   assert.equal(listed.cost,art.cost);assert.equal(listed.range,art.range);
  }
 }
});

test('All crossings and giants accept solo, reversed starter and custom formations in party order',()=>{
 for(const id of ['glassfen',...campaignIds]){
  const board=id==='glassfen'?crossing:campaignBoard(id);
  const r=initiative(id==='glassfen'?fen:board.boss?bossRules(board):roadRules(board));
  const legacy=r.start();
  assert.deepEqual(legacy.units.slice(0,3).map(u=>u.id),['mara','ivo','sela']);
  assert.ok(!legacy.timeline&&!legacy.bag&&!get(legacy).loadout);
  assert.deepEqual(r.options(legacy).filter(o=>o.group==='art').map(o=>o.id),['bash','rally']);
  for(const party of [[],['healer'],['mage','archer'],['guard','healer'],['scout','smith']]){
   const p=profile({party}),s=r.start(p);
   const deployed=s.units.filter(u=>u.side==='hero');
   assert.deepEqual(deployed.map(u=>u.at),[board.spawn.mara,board.spawn.ivo,board.spawn.sela].slice(0,party.length+1));
   assert.deepEqual(deployed.slice(1).map(u=>u.recruit),party);
   assert.deepEqual(s.timeline.filter(k=>get(s,k).side==='hero'),deployed.map(u=>u.id));
   p.bag.tonic=0;p.weapon='sickle';
   assert.equal(s.bag.tonic,1);assert.equal(get(s).loadout.weapon,'sword');
   assert.ok(r.apply(s,'guard').ok,id);
  }
 }
});

test('Only a trained secondary appears, with an independent cap and Focus cost',()=>{
 let s=start({active:'sunburst',trait:'vault',learned:[]});
 assert.ok(!option(s,'sunburst')&&!option(s,'jump'));
 s=start({job:'duelist',active:'lunge'});
 assert.equal(get(s).move,6);assert.equal(fen.options(s).filter(o=>o.id==='lunge').length,1);
 s=start({active:'sunburst',weapon:'sceptre',trait:'reservoir'});
 get(s,'thorn').at='C6';get(s,'extra').at='D6';
 assert.equal(get(s).maxFocus,4);
 const out=apply(s,'sunburst','C6');
 assert.equal(out.events[0].order,'sunburst');assert.deepEqual(out.state.fire,{});
 assert.equal(wound(out,'thorn'),8);assert.equal(wound(out,'extra'),6);
 assert.equal(get(out.state).focus,1);assert.deepEqual(get(out.state).uses,{rally:2,sunburst:1});
 const next=out.state;next.intents=[];
 const second=play(play(next,'end'),'salt');
 const spent=play(second,'sunburst','C6');spent.intents=[];
 const later=play(spent,'end');
 assert.equal(option(later,'sunburst').uses,0);
 assert.match(option(later,'sunburst').reason,/uses/);
});

test('Leap spends movement, crosses a blocked step and restores both AP and gear on undo',()=>{
 const r=initiative(fen),s=r.start(profile({trait:'vault',weapon:'lance'}));
 get(s,'thorn').at='C6';
 assert.ok(!r.targets(s,'move').includes('D6'));
 const leap=apply(s,'jump','D6',r);
 assert.equal(leap.events[0].order,'jump');
 assert.deepEqual(leap.events[0].path,['B6','D6']);
 assert.equal(get(leap.state).ap,2);assert.equal(get(leap.state).travelled,true);
 assert.ok(!r.targets(leap.state,'move').length);
 assert.deepEqual(play(leap.state,'undo',undefined,r),s);
 s.broken=['E6'];get(s).at='D6';
 assert.ok(!r.targets(s,'jump').includes('E6')&&r.targets(s,'jump').includes('F6'));
});

test('Lunge requires a free landing, cuts from the new tile and spends an action',()=>{
 const s=start({job:'duelist',weapon:'sickle'});s.intents=[];
 get(s,'thorn').at='D6';get(s,'extra').at='C6';
 assert.ok(!fen.apply(s,'lunge','D6').ok);
 get(s,'extra').at='D3';
 const out=apply(s,'lunge','D6');
 assert.deepEqual(out.events.map(e=>[e.kind,e.order]),[['move','lunge'],['strike','lunge']]);
 assert.equal(out.events[0].aim,'D6');
 assert.equal(out.events[1].from,'C6');assert.equal(wound(out,'thorn'),13);
 const mara=get(out.state);
 assert.equal(mara.at,'C6');assert.ok(mara.acted&&!mara.moved&&mara.travelled);
 assert.equal(mara.uses.lunge,1);
});

test('Strike respects weapon conditions, Last Rites, Vesperbrand and Aftertone',()=>{
 function strike(weapon,{walk=false,injured=false,trait,ward=false,light=0,kill=false}={}){
  let s=start({weapon,trait});
  const target=get(s,'thorn');target.at=walk?'D6':'C6';
  if(injured)target.hp--;if(kill)target.hp=2;
  Object.assign(get(s),{ward,light,hp:20});
  if(walk)s=play(s,'move','C6');
  return apply(s,'strike',target.at);
 }
 for(const [weapon,n] of [['sword',8],['sabre',10],['vesper',10],['hook',8],['mallet',13],['sickle',11],['lance',8],['nightstar',8]]){
  assert.equal(wound(strike(weapon),'thorn'),n,weapon);
 }
 assert.equal(wound(strike('hook',{injured:true}),'thorn'),12);
 assert.equal(wound(strike('nightstar',{light:1,trait:'aftertone',ward:true}),'thorn'),14);
 // The drop from C6 to D6 also grants the ordinary downhill bonus.
 assert.equal(wound(strike('mallet',{walk:true}),'thorn'),10);
 assert.equal(wound(strike('lance',{walk:true}),'thorn'),14);
 assert.equal(get(strike('vesper',{trait:'mercy',kill:true}).state).hp,26);
});

test('Bellfounder and forged shields add to Bash and a guarding counter',()=>{
 for(const [shield,bonus] of [['sun',0],['chime',3],['sheaf',1]]){
  const s=hostile(start({job:'founder',shield}));
  const out=apply(s,'bash','C6');
  assert.equal(wound(out,'thorn'),9+bonus);
  assert.ok(out.state.intents[0].interrupted);
 }
 for(const [trait,shield,power] of [['','sun',5],['riposte','sun',9],['vengeance','briar',14]]){
  const s=hostile(start({trait,shield}));
  const counter=apply(play(s,'guard'),'end');
  assert.equal(wound(counter,'thorn'),power);
 }
});

test('Melee, missile, light, ice, health and movement protection apply before guarding',()=>{
 function incoming(fields,{ranged=false,guard=false,walk=false,ice=false,light=0,hp=36}={}){
  let s=start(fields);
  if(walk)s=play(s,'move','B5');
  const u=get(s);u.light=light;u.hp=hp;
  if(ice)s.ice[u.at]=2;
  hostile(s,{ranged});
  return wound(apply(guard?play(s,'guard'):s,'end'),'mara');
 }
 assert.equal(incoming({}),9);
 assert.equal(incoming({job:'cantor'}),10);
 assert.equal(incoming({shield:'kite'}),7);
 assert.equal(incoming({shield:'kite'},{ranged:true}),9);
 assert.equal(incoming({shield:'mirror'},{ranged:true}),7);
 assert.equal(incoming({shield:'sheaf',trait:'watchlight'},{light:1}),5);
 assert.equal(incoming({shield:'rime'},{ice:true}),5);
 assert.equal(incoming({shield:'reliquary'},{hp:17}),6);
 assert.equal(incoming({shield:'reliquary'},{hp:18}),9);
 assert.equal(incoming({shield:'pavise'},{guard:true}),3);
 assert.equal(incoming({shield:'pavise'},{walk:true,guard:true}),4);
 for(const fields of [{trait:'fireproof'},{shield:'reliquary'}]){
  const s=start(fields);s.intents=[];s.fire.B6=2;
  assert.equal(get(play(s,'end')).hp,36);
 }
});

test('Lantern and Vigil extend elemental range, Saint renews only a living Mara',()=>{
 let s=start({job:'cantor',trait:'longlight'});
 assert.equal(option(s,'storm').range,6);
 s=play(s,'lantern');
 assert.equal(get(s).light,5);assert.equal(option(s,'storm').range,7);
 assert.equal(option(s,'frost').range,6);
 s.intents=[];s=play(s,'end');
 assert.equal(get(s).light,4);assert.ok(!option(s,'lantern').enabled);
 s=start({job:'saint',party:['guard']});s.intents=[];get(s).hp=23;
 const turn=apply(s,'end');
 assert.equal(get(turn.state).hp,25);assert.equal(turn.events.at(-1).order,'recovery');
 get(s).hp=1;s.fire.B6=2;
 const after=play(s,'end');
 assert.equal(get(after).hp,0);assert.equal(after.active,'guard');
 assert.ok(!fen.targets(after,'oath').includes('B6'));
});

test('Storm, Tempest, Deep Freeze and Grounding use the actual connected water',()=>{
 function pools(fields){
  const s=start(fields);get(s).at='E5';get(s,'thorn').at='H5';get(s,'extra').at='G4';
  return s;
 }
 const s=pools({job:'storm',weapon:'quill'});
 const out=apply(s,'storm','F5');
 assert.equal(wound(out,'thorn'),15);assert.equal(wound(out,'extra'),15);assert.equal(wound(out,'mara'),5);
 for(const fields of [{shield:'rime'},{trait:'grounded'}]){
  assert.equal(wound(apply(pools(fields),'storm','F5'),'mara'),0);
 }
 const cold=play(pools({trait:'deepfreeze'}),'frost','F5');
 assert.equal(cold.ice.H5,2);assert.equal(cold.ice.G4,2);
 assert.ok(!play(pools({}),'frost','F5').ice.H5);
 const all=apply(s,'tempest');
 assert.equal(wound(all,'thorn'),10);assert.equal(wound(all,'mire'),6);
 assert.equal(get(all.state).uses.tempest,0);
 const dry=start({job:'storm',weapon:'quill'});
 get(dry,'thorn').at='C6';
 assert.equal(wound(apply(dry,'storm','C6'),'thorn'),13);
});

test('Tovin wards a living ally once, and Ana can heal and cleanse the wounded',()=>{
 let s=hostile(start({party:['guard','healer']}));
 const who=get(s);who.hp=20;who.poison=2;
 s=play(s,'select','healer');
 assert.deepEqual(fen.targets(s,'dressing'),['B6']);
 const dressing=apply(s,'dressing','B6');
 assert.equal(dressing.events[0].order,'dressing');assert.equal(get(dressing.state).hp,26);
 assert.equal(get(dressing.state).poison,0);
 s=play(dressing.state,'select','guard');
 const ward=apply(s,'oath','B6');
 assert.equal(ward.events[0].order,'oath');assert.ok(get(ward.state).ward);
 s=play(ward.state,'end');
 assert.equal(get(s).hp,26);assert.ok(!get(s).ward);
 const wounded=play(hostile(s),'end');
 assert.equal(get(wounded).hp,17);
 const recovery=apply(start({job:'saint'}),'sanctuary');
 assert.ok(get(recovery.state).ward);
});

test('Borin splashes nearby foes and Zora interrupts the warned attack at reach two',()=>{
 let s=start({party:['smith','scout']});
 get(s,'smith').at='C6';get(s,'scout').at='F6';
 get(s,'extra').at='D6';get(s,'thorn').at='E6';
 s=play(s,'select','smith');
 const blow=apply(s,'hammer','D6');
 assert.equal(blow.events[0].order,'hammer');
 assert.equal(wound(blow,'extra'),7);assert.equal(wound(blow,'thorn'),3);
 s=play(blow.state,'select','scout');
 const hook=apply(s,'hook','D6');
 assert.equal(hook.events[0].order,'hook');
 assert.equal(get(hook.state,'scout').move,6);
 assert.equal(wound(hook,'extra'),4);
 assert.ok(hook.state.intents.find(i=>i.actor==='extra').interrupted);
});

test('Venom drains Focus and ticks twice unless purified, warded, guarded or cured',()=>{
 const shot=fields=>hostile(start(fields),{ranged:true,poison:true});
 const out=apply(shot(),'end');
 assert.equal(out.events[0].hits[0].focus,-1);
 assert.equal(out.events[1].order,'venom');assert.equal(get(out.state).poison,1);
 const s=out.state;s.intents=[];
 const healed=play(s,'balm');
 assert.equal(get(healed).poison,0);
 assert.equal(get(play(healed,'end')).hp,get(healed).hp);
 const next=play(s,'end');
 assert.equal(get(next).hp,get(s).hp-2);assert.equal(get(next).poison,0);
 const cleansed=play(s,'rally',get(s).at);
 assert.equal(get(cleansed).poison,0);
 for(const fields of [{trait:'purity'},{shield:'comb'}]){
  const safe=apply(shot(fields),'end');
  assert.equal(safe.events[0].hits[0].focus,undefined);
  assert.equal(get(safe.state).poison,0);
 }
 const guarded=play(shot(),'guard');
 assert.equal(get(play(guarded,'end')).poison,0);
 const warded=shot();get(warded).ward=true;
 const shielded=play(warded,'end');
 assert.equal(get(shielded).poison,0);assert.equal(get(shielded).hp,36);
});

for(const id of ['glassfen','bell','thresh']){
 test(id+' · supplies are self-only and free once per round, with reversible later moves',()=>{
  const r=initiative(id==='glassfen'?fen:bossRules(campaignBoard(id)));
  const p=profile(),s=r.start(p),mara=get(s);
  assert.ok(!r.apply(s,'tonic').ok&&!r.apply(s,'salt').ok);
  mara.hp=16;mara.focus=1;
  assert.deepEqual(r.targets(s,'tonic'),[mara.at]);
  assert.equal(r.apply(s,'tonic','X0').state,s);
  const drink=apply(s,'tonic',mara.at,r);
  assert.equal(drink.events[0].order,'tonic');assert.equal(get(drink.state).hp,26);
  assert.equal(get(drink.state).ap,3);assert.ok(!get(drink.state).acted&&!get(drink.state).moved);
  assert.equal(drink.state.bag.tonic,0);assert.equal(p.bag.tonic,1);
  assert.ok(drink.state.bagUsed&&!r.apply(drink.state,'salt').ok);
  const moved=play(drink.state,'move',r.targets(drink.state,'move')[0],r);
  const undone=play(moved,'undo',undefined,r);
  assert.deepEqual(undone,drink.state);
  const next=play(undone,'end',undefined,r);
  assert.equal(next.round,2);assert.ok(!next.bagUsed&&!r.apply(next,'tonic').ok);
  const filled=play(next,'salt',undefined,r);
  assert.equal(get(filled).focus,3);assert.equal(filled.bag.salt,0);
 });
}

for(const id of ['bell','thresh']){
 const board=campaignBoard(id),r=bossRules(board);
 test(id+' · Vesna strikes only unsealed parts and restores each living ally in one transaction',()=>{
  const s=r.start(profile({job:'founder',party:['guard','scout']}));
  get(s).hp=12;get(s,'guard').hp=0;get(s,'scout').hp=10;
  const heart=get(s,'heart');const limbs=['hammer','halo','censer'];
  for(const key of limbs)get(s,key).hp=4;
  const out=apply(s,'vesna',undefined,r),e=out.events[0];
  assert.equal(e.kind,'storm');assert.equal(e.order,'vesna');
  assert.equal(e.hits.length,5);assert.ok(e.hits.every(h=>h.damage===4||h.heal===7));
  assert.ok(!e.hits.some(h=>h.id==='heart'||h.id==='guard'));
  assert.ok(limbs.every(key=>!get(out.state,key).hp));
  assert.ok(!out.state.sealed);assert.equal(get(out.state,'heart').hp,heart.max);
  assert.ok(get(out.state).ward);assert.equal(get(out.state).uses.vesna,0);
  const spell=r.start(profile({job:'storm',active:'sunburst'}));
  get(spell).at=board.cell(board.goal).links.find(p=>!spell.units.some(v=>v.at===p));
  assert.ok(!r.targets(spell,'sunburst').includes(board.goal));
  assert.ok(!r.targets(spell,'storm').includes(board.goal));
  const burst=apply(spell,'sunburst',board.seats.halo,r);
  assert.equal(get(burst.state,'heart').hp,heart.max);
  const storm=apply(spell,'tempest',undefined,r);
  assert.equal(get(storm.state,'heart').hp,heart.max);
  assert.ok(storm.events[0].hits.every(h=>limbs.includes(h.id)));
 });
 test(id+' · a new companion remains playable when Mara falls',()=>{
  const rules=initiative(r);
  const s=rules.start(profile({party:['smith']}));
  get(s).hp=1;
  const next=play(s,'end',undefined,rules);
  assert.equal(get(next).hp,0);
  assert.equal(next.active,'smith');
  assert.ok(rules.targets(next,'move').length);
  assert.ok(!rules.apply(next,'rally').ok&&!rules.apply(next,'tonic').ok);
 });
}
