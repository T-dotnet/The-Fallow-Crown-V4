import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {dungeonBoard,taskOf,trials} from './dist/dungeon/generator.mjs';
import {bossFloors,bosses,creatures,courtiers,boons,stacks,lastFloor,themeOf} from './dist/dungeon/bestiary.mjs';
import {openRun,openFloor,heldFloor,singleFloor,bench,listed,hall,offers,clean,drawer} from './dist/dungeon/run.mjs';
import {hired,campaignParty,everyone,lastTeam,pick,chosen} from './dist/dungeon/crew.mjs';
import {formation} from './dist/lantern/book.mjs';
import {mountHall,mountFloor} from './dist/dungeon/hall.mjs';
import {list} from './dist/dungeon/shelf.mjs';
import {trials as record} from './dist/trials/record.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';

const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const company={turnOrder:'party',weatherVersion:1,spiritVersion:1};
function fight(run,limit=600){
 const board=run.board(),engine=rules(board),start=run.formation(),log=[];
 let s=engine.start(structuredClone(start));
 while(!s.result&&log.length<limit){
  const o=nextOrder(s,engine),a=engine.apply(s,o.order,o.to);
  assert.ok(a.ok,board.dungeon.task+' '+o.order+' '+a.reason);
  log.push([o.order,o.to??null]);s=a.state;
 }
 return {s,log,start,engine};
}

test('Every floor is walkable, everyone has room and every control can be reached',()=>{
 for(let seed=1;seed<=60;seed++)for(let floor=1;floor<=lastFloor;floor++){
  const b=dungeonBoard(seed*7919,floor),seen=new Set([b.home]),name=seed+' floor '+floor;
  for(const q of seen)for(const next of b.cell(q).links)seen.add(next);
  assert.equal(seen.size,b.cells.length,name);
  const places=Object.values(b.spawn);
  assert.equal(new Set(places).size,places.length,name);
  for(const q of [...places,...b.controls])assert.ok(seen.has(q),name+' '+q);
 }
});
test('Bosses wait on floors 5, 10 and 15, and the last has three forms',()=>{
 assert.deepEqual(bossFloors,[5,10,15]);
 for(let floor=1;floor<=lastFloor;floor++){
  const {trial,task,theme}=dungeonBoard(42,floor).dungeon;
  assert.equal(!!trial,bossFloors.includes(floor));
  assert.equal(task==='boss',!!trial);
  assert.equal(theme,themeOf(floor).id);
 }
 assert.equal(bosses[15].forms.length,3);
 const total=b=>b.forms?b.forms.reduce((n,f)=>n+f.hp,0):b.hp;
 assert.ok(total(bosses[15])>total(bosses[10])&&total(bosses[10])>total(bosses[5]));
});
test('Each stretch mixes battles with puzzles, and seeds change the halls',()=>{
 const layouts=new Set();
 for(let seed=1;seed<=40;seed++){
  for(const first of [1,6,11]){
   const tasks=[0,1,2,3].map(i=>taskOf(seed,first+i));
   assert.ok(tasks.includes('rout')&&new Set(tasks).size===4,tasks.join());
   assert.ok(tasks.every(t=>trials.includes(t)));
  }
  const b=dungeonBoard(seed,3);
  layouts.add(b.cells.map(c=>c.id+c.level).join()+Object.values(b.spawn));
 }
 assert.equal(layouts.size,40);
});
test('A seed always builds the same hall',()=>{
 const print=b=>JSON.stringify([b.cells.map(c=>[c.id,c.level,c.glyph]),b.spawn,b.controls,b.dungeon]);
 const first=print(dungeonBoard(918273,7));
 for(let i=0;i<80;i++)dungeonBoard(i,1+i%15);
 assert.equal(print(dungeonBoard(918273,7)),first);
});
test('Every creature and boss has its own body, attack and portrait',async()=>{
 const all=[...creatures,...courtiers];
 assert.equal(new Set(all.map(c=>c.body)).size,all.length);
 assert.equal(new Set(all.map(c=>c.technique)).size,all.length);
 const figures=[...all.map(c=>c.body),'othrak','cindermane','shroud','throne','king'];
 for(const id of [...figures,...bossFloors.map(n=>'floor-'+n)])assert.ok(existsSync('./dist/dungeon/portraits/'+id+'.webp'),id);
 const {strikes}=await import('./dist/dungeon/strikes.mjs');
 for(const c of all)assert.equal(typeof strikes[c.technique],'function',c.technique);
 for(const b of Object.values(bosses))for(const f of b.forms||[b])for(const n of [f.attack,f.blow||b.blow])assert.equal(typeof strikes[n],'function',n);
});
test('A run can be played from the first stair to the mega boss',()=>{
 const memory=store(),run=openRun({memory}),tasks=new Set();
 assert.ok(run.begin(company,{seed:2*104729}));
 assert.equal(run.run.lamps,1);
 for(let guard=0;guard<60&&!['won','lost'].includes(run.run.stage);guard++){
  if(run.run.stage==='boon'){
   const gifts=offers(run.run);
   assert.equal(new Set(gifts.map(g=>g.id)).size,3);
   assert.equal(run.choose('nothing'),false);
   assert.ok(run.choose(Object.values(run.run.hp).some(hp=>hp<28)?'rest':gifts[0].id));
   continue;
  }
  assert.ok(run.enter());
  const {s,log,start}=fight(run);
  assert.ok(s.result,'floor '+run.run.floor+' ends');
  tasks.add(run.board().dungeon.task);
  assert.ok(run.checkpoint(start,log,s));
 }
 assert.equal(run.run.stage,'won');
 assert.ok(tasks.size>=4);
 assert.deepEqual(record(memory).dungeon,{best:15,runs:1,clears:1});
});
test('Wounds and gifts carry over, and an interrupted battle replays exactly',()=>{
 const memory=store(),run=openRun({memory});
 run.begin(company,{seed:77});run.enter();
 const {s,log,start,engine}=fight(run,8);
 run.checkpoint(start,log,s);
 const back=openRun({memory}).run.record;
 let again=engine.start(structuredClone(back.formation));
 for(const [order,to] of back.orders)again=engine.apply(again,order,to).state;
 assert.deepEqual(again,s);
 const data=JSON.parse(memory.getItem(drawer));
 memory.setItem(drawer,JSON.stringify({...data,stage:'camp',record:null,floor:3,hp:{mara:12,ivo:9,sela:7},vigour:{mara:49,ivo:36,sela:35},boons:['marrow','boots']}));
 const next=openRun({memory}),opened=rules(next.board()).start(next.formation());
 const plain=rules(next.board()).start({...next.formation(),dungeon:{...next.formation().dungeon,hp:{},boons:[]}});
 const hero=(state,i)=>state.units.filter(u=>u.side==='hero')[i];
 assert.deepEqual([0,1,2].map(i=>hero(opened,i).hp),[12,9,7]);
 assert.deepEqual([0,1,2].map(i=>hero(opened,i).max-hero(plain,i).max),[5,5,5]);
});
test('A lamp buys one retry, then the run ends',()=>{
 const memory=store(),run=openRun({memory});
 run.begin(company,{seed:5});
 const lose=()=>{run.enter();const start=run.formation(),s=rules(run.board()).start(start);return run.checkpoint(start,[],{...s,result:'loss'})};
 assert.ok(lose());assert.deepEqual([run.run.stage,run.run.lamps,run.run.floor],['camp',0,1]);
 assert.ok(lose());assert.equal(run.run.stage,'lost');
 assert.equal(record(memory).dungeon.runs,1);
 assert.equal(run.abandon(),false);
});
test('Gifts stop at their limits and damaged saves are refused',()=>{
 for(let seed=0;seed<80;seed++){
  const run={seed,floor:6,boons:Object.entries(stacks).flatMap(([id,n])=>Array(n).fill(id)),spent:[],supplies:9};
  assert.ok(offers(run).every(b=>!(b.id in stacks)&&b.id!=='echo'&&b.id!=='flask'));
 }
 for(const b of boons)assert.ok(b.name&&b.text&&b.mark);
 for(const bad of [null,[],{},{version:1,seed:'x',company:{}},{version:2,seed:1,company:{}}])assert.equal(clean(bad),null);
 const mended=clean({version:1,seed:1,company:{},floor:99,stage:'?',boons:['marrow','<x>'],hp:{mara:-4,ivo:1e9},lamps:-1});
 assert.deepEqual([mended.floor,mended.stage,mended.boons,mended.hp,mended.lamps],[15,'camp',['marrow'],{mara:0,ivo:500},0]);
});
test('Hard deepens a run in the same way as the campaign',()=>{
 const foes=hard=>{const run=openRun({memory:store()});run.begin(company,{seed:9,hard});return rules(run.board()).start(run.formation()).units.filter(u=>u.side==='enemy').map(u=>u.max)};
 assert.deepEqual(foes(true),foes(false).map(n=>Math.ceil(n*1.75)));
});

test('The chapter list names all fifteen floors, and each one opens alone and can be won',()=>{
 assert.deepEqual(list.map(c=>c.id),Array.from({length:lastFloor},(_,i)=>'floor-'+(i+1)));
 assert.deepEqual(list.filter(c=>c.boss).map(c=>c.floor),bossFloors);
 for(const c of list){
  for(const url of [c.mapArt,c.print])assert.ok(existsSync(new URL('./dist'+url,import.meta.url)),url);
  assert.equal(hall(new URLSearchParams({floor:c.floor})).chapter.title,c.title);
  const memory=store(),single=openFloor(c.floor,company,{memory});
  const {s,log,start,engine}=fight({board:()=>dungeonBoard(listed,c.floor),formation:()=>single.formation()});
  assert.equal(s.result,'win',c.title);
  // Leaving halfway holds the floor. Winning ticks it off and lets it go.
  const half=log.slice(0,2).reduce((s,[id,at])=>engine.apply(s,id,at).state,engine.start(structuredClone(start)));
  assert.ok(single.checkpoint(start,log.slice(0,2),half));
  assert.deepEqual(openFloor(c.floor,company,{memory}).record.orders,log.slice(0,2));
  assert.equal(openFloor(c.floor%15+1,company,{memory}).record,null);
  assert.ok(single.checkpoint(start,log,s));
  assert.equal(heldFloor(memory),null);assert.deepEqual(record(memory).floors,[c.floor]);
  // The run in progress and its record are left alone.
  assert.equal(memory.getItem(drawer),null);assert.equal(record(memory).dungeon.runs,0);
 }
});
test('A single floor ignores a damaged save and an unknown number',()=>{
 for(const n of [null,'','0','16','2.5','x'])assert.equal(singleFloor(n),0);
 for(const text of ['{','null','{"version":1,"floor":3}','{"version":1,"floor":99,"record":{"formation":{},"orders":[]}}']){
  const memory=store();memory.setItem(bench,text);assert.equal(heldFloor(memory),null);
 }
});

test('A run takes the companions chosen at the stairs and leaves the campaign party alone',()=>{
 const profile={travellers:['archer','mage','guard','healer'],fielded:['archer','mage']},before=structuredClone(profile);
 assert.deepEqual(hired(profile).map(c=>c.recruit),profile.travellers);
 const start=campaignParty(profile);
 assert.deepEqual(start,{party:['archer','mage'],at:0});
 // The last two tapped are the two who come, each in the place they took.
 const swapped=pick(start,'guard');
 assert.deepEqual(swapped,{party:['guard','mage'],at:1});
 assert.deepEqual(pick(swapped,'healer'),{party:['guard','healer'],at:0});
 // A second tap sends someone back, and the empty place fills first.
 const short=pick(swapped,'guard'),alone=pick(short,'mage');
 assert.deepEqual(short,{party:[null,'mage'],at:0});
 assert.deepEqual(pick(short,'archer'),{party:['archer','mage'],at:1});
 assert.deepEqual(alone.party,[null,null]);
 assert.deepEqual(chosen(pick(alone,'healer')),['healer']);
 for(const [team,size] of [[swapped,3],[short,2],[alone,1]]){
  const run=openRun({memory:store()});
  assert.ok(run.begin(formation({...profile,fielded:chosen(team)},'dungeon',2),{seed:11}));
  const heroes=rules(run.board()).start(run.formation()).units.filter(u=>u.side==='hero');
  assert.deepEqual(heroes.slice(1).map(u=>u.recruit),chosen(team));assert.equal(heroes.length,size);
  run.enter();assert.ok(fight(run).s.result);
 }
 // A name that was never hired is dropped, whatever the page sends.
 assert.deepEqual(formation({...profile,fielded:['marshal','mage']},'dungeon',2).fielded,['mage']);
 assert.deepEqual(profile,before);
});
test('The stairs offer hired companions and send the chosen ones down',async()=>{
 const listeners={},root={innerHTML:'',addEventListener:(type,f)=>listeners[type]=f,querySelector:()=>null};
 globalThis.document??={};
 const memory=store(),dungeon=openRun({memory}),sent=[];
 const press=dataset=>listeners.click({target:{closest:()=>({dataset})}});
 const profile={travellers:['archer','mage','guard'],fielded:['mage']};
 mountHall(root,{dungeon,open:true,title:'/',hard:false,profile,enter(){},
  begin(options){sent.push(options);return dungeon.begin(formation({...profile,fielded:options.party},'dungeon',2),{seed:3})}});
 // The first page only leads on to the company. Nothing starts until it is chosen.
 assert.doesNotMatch(root.innerHTML,/data-pick/);
 await press({do:'crew'});
 const cards=()=>Object.fromEntries([...root.innerHTML.matchAll(/data-pick="(\w+)" aria-pressed="(\w+)"/g)].map(m=>[m[1],m[2]==='true']));
 assert.deepEqual(cards(),{archer:false,mage:true,guard:false});
 assert.match(root.innerHTML,/>Mara and Sela</);
 await press({pick:'guard'});
 assert.deepEqual(cards(),{archer:false,mage:true,guard:true});
 assert.match(root.innerHTML,/>Mara, Sela and Tovin</);
 await press({do:'back'});assert.doesNotMatch(root.innerHTML,/data-pick/);
 await press({do:'crew'});
 assert.deepEqual(cards(),{archer:false,mage:true,guard:true});
 await press({pick:'mage'});
 assert.match(root.innerHTML,/>Mara and Tovin</);
 assert.equal(dungeon.run,null);
 await press({do:'begin'});
 assert.deepEqual(sent,[{hard:false,party:['guard']}]);
 // Only the two who came are listed. An empty place is not another Mara.
 assert.equal(root.innerHTML.match(/<ul class="dg-party".*?<\/ul>/)[0].match(/<li>/g).length,2);
});
test('A floor from the chapter list asks for a team, offers everyone and remembers it',async()=>{
 const listeners={},root={innerHTML:'',addEventListener:(type,f)=>listeners[type]=f,querySelector:()=>null};
 globalThis.document??={};
 const memory=store(),sent=[],own={travellers:['archer','mage'],fielded:['archer','mage']},profile=everyone(own);
 const press=dataset=>listeners.click({target:{closest:()=>({dataset})}});
 mountFloor(root,{floor:3,profile,back:'/',memory,enter:party=>sent.push(party)});
 assert.equal(root.innerHTML.match(/data-pick=/g).length,8);
 assert.match(root.innerHTML,/Enter floor 3/);
 press({pick:'torch'});press({pick:'marshal'});press({do:'begin'});
 assert.deepEqual(sent,[['torch','marshal']]);
 assert.deepEqual(lastTeam(profile,memory).party,['torch','marshal']);
 const single=openFloor(3,formation({...profile,fielded:sent[0]},'dungeon',2),{memory});
 const heroes=rules(dungeonBoard(listed,3)).start(single.formation()).units.filter(u=>u.side==='hero');
 assert.deepEqual(heroes.slice(1).map(u=>u.recruit),['torch','marshal']);
 for(const bad of ['{','null','["nobody"]']){
  memory.setItem('fallow.dungeon.team.1',bad);
  assert.ok(chosen(lastTeam(profile,memory)).every(id=>profile.travellers.includes(id)));
 }
 // The campaign still knows only the two it hired.
 assert.deepEqual(own.travellers,['archer','mage']);
});
