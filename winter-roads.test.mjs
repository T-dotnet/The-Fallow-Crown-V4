import {test} from 'node:test';
import assert from 'node:assert/strict';
import {winterBoard,winterIds} from './dist/shrine/winter-boards.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {winterStory,winterContracts} from './dist/shrine/winter-index.mjs';
import {winterRoutes} from './tools/winter-routes.mjs';
import {roadIds,roadBoard} from './dist/shrine/road-board.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {sky} from './dist/shrine/weather.mjs';
import {createProfile,reward} from './dist/shrine/jobs.mjs';
import {trade,purseVictory} from './dist/shrine/provisions.mjs';
import {createVault,freshBook,resumeUrl} from './dist/shrine/vault.mjs';
import {reversal} from './dist/shrine/reversal.mjs';

const hire=(p,...ids)=>ids.reduce((p,id)=>trade(p,'hire',id),p);
const north=()=>purseVictory(reward(createProfile(),{kind:'win',boss:true}),'bell');
const hurt=(events,id)=>events.flatMap(e=>e.damage).reduce((n,d)=>n+(d.id===id?d.amount:0),0);
const actors=s=>[s,...s.allies,...s.foes].filter(u=>u.hp);
const tiles=(b,at,accept=()=>true)=>{
 const seen=new Set([at]);
 for(const x of seen)for(const y of b.cell(x).links)if(accept(y))seen.add(y);
 return seen;
};
function step(s,key,tile){
 const answer=winterRules(s.road).issue(s,key,tile);
 assert.ok(answer,[s.road,s.turn,s.at,key,tile].join(' '));
 return answer.state;
}
function route(id,commands,profile=null){
 let s=winterRules(id).start(profile);
 for(const command of commands.split(' '))s=step(s,...command.split('.'));
 return s;
}

test('The winter route has ten distinct islands and leaves the five original roads alone',()=>{
 assert.deepEqual(winterIds,[...winterStory.filter(id=>id!=='thresh'),...winterContracts]);
 assert.deepEqual(roadIds,['ford','ferry','archive','kiln','gate']);
 assert.equal(new Set(winterIds.map(id=>winterBoard(id).plan.join('\n'))).size,10);
 assert.equal(new Set(winterIds.flatMap(id=>winterRules(id).start().foes.map(f=>f.name))).size,30);
 for(const id of winterIds){
  assert.throws(()=>roadBoard(id),RangeError);assert.throws(()=>roadRules(id),RangeError);
 }
 for(const id of [...roadIds,'constructor','__proto__','glassfen','bell','thresh']){
  assert.throws(()=>winterBoard(id),RangeError);assert.throws(()=>winterRules(id),RangeError);
 }
});

for(const id of winterIds){
 const api=winterRules(id),b=winterBoard(id);
 test(id+' · connected terraces, dry approaches and safe exits through a thaw',()=>{
  assert.equal(winterBoard(id),b);assert.equal(winterRules(id),api);
  assert.ok(b.width>=14&&b.height>=11&&b.field.length>=100);
  assert.ok(b.plan.every(row=>row.length===b.width));
  assert.equal(b.field.filter(tile=>tile.kind==='+').length,1);
  assert.deepEqual(tiles(b,b.home),new Set(b.field.map(t=>t.id)));
  const dry=at=>b.cell(at).kind!=='~';
  assert.deepEqual(tiles(b,b.home,dry),new Set(b.field.map(t=>t.id).filter(dry)));
  for(const [lo,hi] of b.stairs){
   assert.equal(b.dist(lo,hi),1);assert.ok([1,2].includes(b.elevation(hi,lo)));
   assert.ok(b.cell(lo).links.includes(hi)&&b.cell(hi).links.includes(lo));
  }
  for(const t of b.field){
   assert.equal(t.id,b.coords(t.col,t.row));assert.equal(b.cell(t.id),t);
   assert.deepEqual(b.point(t.id),[t.x,t.y,t.z]);assert.equal(t.kind,b.plan[t.row][t.col]);
   assert.ok(t.name&&Number.isFinite(t.y));
   assert.equal(t.level===0,['=','~'].includes(t.kind));
   for(const at of t.links){
    assert.equal(b.dist(t.id,at),1);assert.ok(b.cell(at).links.includes(t.id));
    if(b.elevation(at,t.id)&&Math.max(b.cell(at).level,t.level)>1)assert.ok(b.stair(at,t.id));
   }
  }
  for(const at of b.goals)assert.ok(['*','!'].includes(b.cell(at).kind));
  for(const at of b.bridges)assert.ok(b.cell(at).level>=3);
  const initial=api.start();
  for(let turn=1;turn<=16;turn++){
   const s={...initial,turn,ice:{}},w=api.weather(s);
   assert.equal(w,sky(s));
   assert.equal(w.next,api.weather({...s,turn:turn+w.remaining}).weather);
   assert.equal(api.weather(api.restore(s)),w);
   for(const at of b.causeway)assert.equal(api.wet(s,at),w.storm);
   for(const at of b.bridges)assert.equal(api.wet(s,at),false);
  }
  // With no ice or magic, a stranded unit can wade one tile at a time
  // until a dry tile can be reached even if the storm persists.
  for(const storm of [true,false]){
   const s={...initial,foes:[],ice:{},charge:{}};
   while(s.turn<16&&api.weather(s).storm!==storm)s.turn++;
   assert.equal(api.weather(s).storm,storm);
   const safe=new Set(b.field.filter(t=>!api.wet(s,t.id)).map(t=>t.id)),wet=new Map();
   for(const {id:at} of b.field)if(!safe.has(at)){
    const moves=api.targets({...s,at},'move');
    for(const [to,path] of Object.entries(moves))if(api.wet(s,to))assert.deepEqual(path,[at,to]);
    wet.set(at,Object.keys(moves));
   }
   for(let size=-1;size!==safe.size;){
    size=safe.size;
    for(const [at,moves] of wet)if(moves.some(to=>safe.has(to)))safe.add(at);
   }
   assert.equal(safe.size,b.field.length);
  }
 });
 test(id+' · every hire can leave the formation, and inaction loses the battle',()=>{
  for(const pair of [['smith','scout'],['scout','smith'],['archer','mage'],['guard','healer']]){
   const s=api.start(hire(north(),...pair));
   assert.equal(s.at,b.home);assert.deepEqual(s.allies.map(a=>a.id),pair);
   assert.deepEqual(s.allies.map(a=>a.at),b.party);
   assert.deepEqual(s.foes.map(f=>f.at),Object.values(b.spawns));
   assert.equal(new Set(actors(s).map(a=>a.at)).size,6);
   for(const u of actors(s)){
    assert.ok(!api.wet(s,u.at)&&!s.fire[u.at]&&!b.goals.includes(u.at));
    if(s.foes.includes(u))continue;
    const key=u===s?'move':'move-'+u.id;
    assert.equal(api.reach(s,key),u.id==='scout'?5:3);
    const moves=api.targets(s,key);
    assert.ok(Object.keys(moves).length>0);
    for(const [to,path] of Object.entries(moves)){
     assert.ok(!actors(s).some(a=>a.at===to));
     assert.equal(path[0],u.at);assert.equal(path.at(-1),to);
     assert.ok(path.length-1<=api.reach(s,key));
    }
   }
  }
  let s=api.start(createProfile());
  for(let n=0;n<20&&!s.result;n++){
   const preview=api.preview(s,'end');s=step(s,'end');
   assert.equal(preview.lethal,s.result==='loss');assert.deepEqual(api.restore(s),s);
  }
  assert.equal(s.result,'loss');assert.equal(api.issue(s,'end'),null);
  assert.deepEqual(api.targets(s,'move'),{});assert.equal(api.threat(s),null);
  assert.deepEqual(api.restore({...s,result:'win'}),s);
  for(const bad of [{...s,road:'gate'},{...s,boss:true},{...s,foes:[]},{...s,at:'constructor'}]){
   assert.deepEqual(api.restore(bad),api.start());
  }
 });
}

// Resolve each order exactly as the tactical screen does. The expected
// result comes from a legal run, never from a forged map, turn, HP or gear.
function check(api,b,s,command){
 const [key,to]=command.split('.'),label=[b.id,s.turn,s.at,command].join(' ');
 const before=structuredClone(s);
 const preview=api.preview(s,key,to),answer=api.issue(s,key,to);
 assert.ok(answer&&preview,label);
 assert.deepEqual(answer,api.issue(s,key,to),label);
 assert.deepEqual(s,before,label);
 const {state,events}=answer;
 const reply=key==='end'||state.result?null:api.issue(state,'end');
 const chain=events.concat(reply?.events??[]),outcome=reply?.state??state;
 assert.equal(preview.risk,hurt(chain,'mara'),label);
 assert.equal(preview.remainingHp,outcome.hp,label);
 assert.equal(preview.lethal,outcome.result==='loss',label);
 for(const a of s.allies){
  const risk=preview.allyRisk.find(r=>r.id===a.id);
  assert.equal(risk?.amount??0,hurt(chain,a.id),label);
  assert.equal(risk?.lethal??false,chain.some(e=>e.defeated.includes(a.id)),label);
 }
 if(key==='beacon')assert.equal(preview.title,api.actionLabel(s));
 for(const e of events){
  assert.equal(e.frame.road,b.id);
  assert.ok([e.from,e.to,...e.tiles].every(at=>b.cell(at)),label);
  assert.deepEqual(e.hits,e.damage.map(d=>d.id));
  const live=actors(e.frame);
  assert.equal(new Set(live.map(u=>u.at)).size,live.length,label);
  if(e.kind!=='jump'&&e.path)for(let i=1;i<e.path.length;i++){
   assert.ok(b.cell(e.path[i-1]).links.includes(e.path[i]),label);
  }
  if(e.push)assert.ok(b.cell(e.push.from).links.includes(e.push.to),label);
 }
 const warning=api.threat(state);
 if(warning)assert.ok(warning.tiles.length&&warning.tiles.every(id=>b.cell(id))&&warning.name&&warning.note);
 assert.deepEqual(api.restore(JSON.stringify({s:state})),state,label);
 return answer;
}

for(const id of winterIds){
 test(id+' · solo with no profile, then with the starting Warden and a reload after each order',()=>{
  const api=winterRules(id),b=winterBoard(id),commands=winterRoutes[id].solo;
  const bare=route(id,commands);
  assert.equal(bare.result,'win');assert.ok(bare.hp>0);
  let s=api.start(createProfile());
  for(const command of commands.split(' '))s=api.restore(check(api,b,s,command).state);
  assert.equal(s.result,'win');assert.equal(s.turn,bare.turn);assert.ok(s.hp>0);
  assert.equal(api.objective(s).trim(),api.objective(s));assert.doesNotMatch(api.objective(s),/undefined|  /);
  assert.deepEqual(api.objectiveTiles(s),[]);assert.equal(api.threat(s),null);
  assert.equal(api.issue(s,'end'),null);assert.equal(api.preview(s,'end'),null);assert.equal(api.risk(s),0);
 });
}

test('Borin and Zora survive ten wins, rotating four manual slots and verifying undo after every move',()=>{
 const memory=new Map(),vault=createVault({getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)});
 let book=freshBook(),serial=0;
 book.profile=hire(north(),'smith','scout');
 assert.deepEqual(book.profile.party,['smith','scout']);
 for(const id of winterIds){
  const api=winterRules(id),b=winterBoard(id);
  let s=api.start(book.profile);
  const arts=new Set(),moved=new Set();
  for(const command of winterRoutes[id].company.split(' ')){
   const [key,to]=command.split('.'),profile=book.profile;
   const {state,events}=check(api,b,s,command);
   if(key.startsWith('art-'))arts.add(key.slice(4));
   const walk=key==='move'||key.startsWith('move-')||key==='jump';
   const undo=walk&&!state.result?{s,key,to,heads:{mara:0},profile}:null;
   if(undo)moved.add(key);
   book.profile=events.reduce(reward,profile);
   if(state.result)book.profile=purseVictory(reward(book.profile,{kind:state.result}),id);
   book.where='battle';book.map=id;
   book.battles[id]={s:state,heads:{mara:1},...(undo?{undo}:{})};
   const slot=String(1+serial++%4);
   assert.ok(vault.put(book,slot));book=vault.load(slot);
   assert.equal(resumeUrl(book),'./glassfen-3d.html?battle='+id);
   const loaded=book.battles[id];
   s=api.configure(api.restore(loaded),book.profile);
   assert.deepEqual(s,state);
   const vm={s,heads:loaded.heads,profile:book.profile};
   assert.deepEqual(reversal(loaded.undo,vm,api),undo);
   if(undo)assert.equal(reversal(loaded.undo,{...vm,s:step(s,'end')},api),null);
  }
  assert.equal(s.result,'win');assert.ok(s.hp>0&&s.allies.every(a=>a.hp>0));
  assert.deepEqual(arts,new Set(['smith','scout']));
  assert.ok(['move','move-smith','move-scout'].every(key=>moved.has(key)));
  assert.equal(book.profile.cleared.at(-1),id);
 }
 const last=vault.get();
 for(const id of winterIds)assert.equal(winterRules(id).restore(last.battles[id]).result,'win');
});

test('Stores and caravan warnings predict where the patrol will end its move',()=>{
 const scales=winterRules('scales'),cart=winterRules('saltroad');
 const first=step(scales.start(),'end'),second=step(first,'end');
 assert.deepEqual(scales.threat(first).tiles,['K7']);
 assert.equal(second.stock,2);assert.deepEqual(scales.threat(second).tiles,['E7','K7']);
 assert.match(scales.preview(second,'end').warning,/Last sack/);
 const lost=step(second,'end');
 assert.equal(lost.stock,0);assert.ok(lost.hp>0);assert.equal(lost.result,'loss');
 const start=step(cart.start(),'end'),blocked=step(start,'end');
 assert.deepEqual(cart.threat(start).tiles,['D7']);
 assert.equal(blocked.wagon,start.wagon);assert.equal(cart.threat(blocked),null);
 assert.equal(step(blocked,'end').wagon,4);
 assert.equal(cart.restore({...start,wagon:999,halts:3,result:'win'}).halts,0);
});

test('Either irrigation wheel quenches the front and only then unlocks the harvest',()=>{
 const api=winterRules('furrow'),s=api.start();
 assert.equal(api.issue({...s,at:'H2'},'beacon'),null);
 const next=step(s,'end');
 for(const id of api.threat(s).tiles)assert.ok(next.fire[id]);
 for(const at of ['C5','N5']){
  const opened=step({...s,at},'beacon');
  assert.equal(opened.wheel,at);assert.deepEqual(opened.fire,{});
  for(const id of Object.keys(s.fire))assert.ok(opened.steam[id]);
  assert.deepEqual(api.objectiveTiles(opened),['H2']);
  assert.equal(api.threat(opened),null);assert.deepEqual(api.restore(opened),opened);
 }
});

test('Frost saves a thinning floe, and loading after the thaw cannot resurrect it',()=>{
 const api=winterRules('weir'),s=route('weir','end move.D7');
 assert.ok(api.threat(s).tiles.includes('E6'));
 const thaw=step(s,'end'),frozen=step(step(s,'frost','E6'),'end');
 assert.ok(api.wet(thaw,'E6'));assert.equal(api.wet(frozen,'E6'),false);
 assert.ok(thaw.ice.G4);assert.deepEqual(api.restore(thaw),thaw);
 assert.deepEqual(api.restore(frozen),frozen);
});

test('Mill spray hits both sides, ice blocks it, and throwing the brake ends the hazard',()=>{
 const api=winterRules('mill'),s=api.start();
 const turn=api.issue(s,'end'),jet=turn.events.find(e=>e.weather==='Boiling spray');
 assert.deepEqual(jet.tiles,api.threat(s).tiles);assert.ok(jet.hits.includes('mire'));
 for(const f of s.foes)f.hp=0;
 const exposed={...s,at:'J6'};
 assert.equal(api.preview(exposed,'end').risk,4);
 assert.equal(api.preview(exposed,'frost','J6').risk,0);
 const stopped=step({...s,at:'D2'},'beacon');
 assert.equal(stopped.result,'win');assert.equal(api.threat(stopped),null);
});

test('The keeper and archer hold the keys. Fog and steam screen the high span',()=>{
 for(const id of ['orchard','rope']){
  const api=winterRules(id),s=api.start(),b=winterBoard(id);
  const locked={...s,at:b.goal};
  assert.equal(api.issue(locked,'beacon'),null);
  locked.foes[id==='rope'?1:0].hp=0;
  assert.equal(step(locked,'beacon').result,'win');
 }
 const api=winterRules('rope'),s=api.start();
 s.at='F3';s.foes[0].hp=s.foes[2].hp=0;
 assert.equal(api.risk(s),0);assert.equal(api.risk({...s,turn:3}),5);
 assert.equal(api.risk({...s,turn:3,steam:{H3:4}}),0);
});

test('Each paper is unique, hives can still be saved on turn eight, and a cold signal can be relit',()=>{
 const court=winterRules('letter'),one=step({...court.start(),at:'M3'},'beacon');
 assert.deepEqual(court.restore({...one,papers:['M3','M3','__proto__']}).papers,['M3']);
 assert.deepEqual(court.objectiveTiles(one),['C3']);
 const last=route('honey',winterRoutes.honey.solo.split(' ').slice(0,-1).join(' '));
 assert.equal(last.turn,8);assert.equal(step(last,'beacon').result,'win');
 assert.equal(step(last,'end').result,'loss');
 const api=winterRules('gorge'),s=api.start();
 for(const f of s.foes)f.hp=0;
 let fire=step({...s,at:'D4'},'beacon');
 for(let i=0;i<5;i++)fire=step(fire,'end');
 assert.equal(step({...fire,at:'L4'},'beacon').result,'win');
 assert.match(api.preview(fire,'end').warning,/go out/);
 const ashes=step(fire,'end');
 assert.deepEqual(ashes.lit,[]);assert.deepEqual(api.restore(ashes),ashes);
 assert.deepEqual(step(ashes,'beacon').lit,['D4']);
});
