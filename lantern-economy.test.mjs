import test from 'node:test';
import assert from 'node:assert/strict';
import {crew,goods,offers,inventory,buy,sell,hire,party,purseFor} from './dist/lantern/economy.mjs';
import {openBook,formation,restore,award} from './dist/lantern/book.mjs';
import {progress,keyFor,wins} from './dist/lantern/progress.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {unit,squad} from './dist/lantern/roster.mjs';
import {chapters,contracts} from './dist/lantern/story.mjs';

function local(){
 const data=new Map();
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
}
function trade(tx){
 assert.ok(tx.ok,tx.reason);return tx.next;
}
function command(g,s,order,to){
 const result=g.apply(s,order,to);
 assert.ok(result.ok,[s.id,order,to,result.reason].join(' '));
 return result;
}
function loadout(ids){
 let p={silver:400};
 for(const g of goods)for(let i=0;i<g.limit;i++)p=trade(buy(p,g.id,g.act));
 for(const c of crew)p=trade(hire(p,c.id,c.act));
 return trade(party(p,ids));
}
function battle(book,id,orderFor=nextOrder){
 const g=rules(survey(id)),start=formation(book.profile,id),log=[];
 let s=g.start(start);
 assert.ok(book.checkpoint(id,start,log,s));
 for(let i=0;i<160&&!s.result;i++){
  const {order,to}=orderFor(s,g);
  s=command(g,s,order,to).state;
  log.push([order,to??null]);
  assert.ok(book.checkpoint(id,start,log,s));
 }
 assert.ok(s.result,id);
 return {s,start,log};
}

test('Chalk Hollow and Ferry Steps sell local kit, take returns and enforce stock limits',()=>{
 const p=Object.freeze({silver:48});
 assert.deepEqual(offers(p,4).goods.map(g=>g.id),['flask','grip']);
 assert.deepEqual(offers(p,5).goods.map(g=>g.id),['flask','lens','boots']);
 const grip=trade(buy(p,'grip',4)),pack=trade(buy(grip,'flask',5));
 assert.equal(pack.silver,4);
 assert.equal(grip.goods.flask,0);
 assert.equal(offers(pack,5).goods.find(g=>g.id==='grip').local,false);
 const sold=trade(sell(pack,'grip',5));
 assert.equal(sold.silver,18);
 assert.equal(offers(sold,5).goods.some(g=>g.id==='grip'),false);
 const full=trade(buy(sold,'flask',4));
 assert.equal(full.goods.flask,2);
 for(const bad of [buy(p,'lens',4),buy(p,'grip',5),sell(p,'boots',5),buy(p,'flask',3),
  buy(grip,'grip',4),buy(pack,'flask',4),sell(sold,'grip',4),buy({...full,silver:100},'flask',5),
  buy(p,'toString',4),sell(p,'constructor',4),hire(p,'pilot',5),hire(p,'medic',4)]){
  assert.equal(bad.ok,false);assert.ok(bad.reason);
 }
 assert.deepEqual(p,{silver:48});
});

test('Two hired specialists can travel, rest or swap at either inn without being hired twice',()=>{
 let p={silver:200};
 for(const c of crew)p=trade(hire(p,c.id,c.act));
 assert.equal(p.silver,16);
 assert.deepEqual(p.party,['mason','signaller']);
 assert.equal(offers(p,4).crew.length,4);
 assert.equal(offers(p,5).crew.find(c=>c.id==='mason').active,true);
 assert.equal(offers(p,4).crew.find(c=>c.id==='medic').local,false);
 for(const bad of [party({},['pilot']),party(p,['mason','mason']),party(p,['pilot','medic','mason']),
  party(p,['boss']),party(p,null),hire({...p,silver:200},'pilot',5)])assert.equal(bad.ok,false);
 const rested=trade(party(p,[])),sent=trade(party(rested,['pilot','mason']));
 assert.deepEqual(rested.roster,p.roster);
 assert.deepEqual(rested.party,[]);
 assert.deepEqual(sent.party,['pilot','mason']);
 assert.equal(sent.silver,p.silver);
});

test('Party assignment and journal normalization reject invalid crew, goods and currency',()=>{
 const p=inventory({silver:-4,goods:{grip:9,lens:-2,boots:NaN,flask:3,ghost:6},
  roster:['medic','ghost','pilot','pilot','mason'],party:['ghost','signaller','pilot','pilot','medic','mason']});
 assert.deepEqual(p,{silver:0,goods:{grip:1,lens:0,boots:0,flask:2},
  roster:['medic','pilot','mason'],party:['pilot','medic']});
 assert.equal(inventory({silver:0,cleared:['firebird']}).silver,0);
 assert.equal(inventory({silver:Infinity}).silver,0);
 assert.equal(purseFor('unknown'),0);
 assert.equal(award({silver:4},{id:'unknown',result:'win'}).silver,4);
});

test('An older journal earns its known wins once, including on reload of an old manual slot',()=>{
 const memory=local(),old=openBook(1,{memory});
 const g=rules(survey('quarry')),initial=old.profile;
 assert.ok(old.checkpoint('quarry',initial,[['guard',null]],command(g,g.start(initial),'guard').state));
 const key=keyFor(1),raw=JSON.parse(memory.getItem(key));
 raw.profile.cleared=['firebird','quarry','firebird','other'];
 for(const item of ['silver','roster','party','goods']){
  delete raw.profile[item];delete raw.battles.quarry.formation[item];
 }
 memory.setItem(key,JSON.stringify(raw));memory.setItem(key+'.slot.2',JSON.stringify(raw));
 const book=openBook(1,{memory});
 assert.equal(book.profile.silver,48+40+28);
 assert.deepEqual(restore(book.current.battles.quarry,g),command(g,g.start(initial),'guard').state);
 assert.ok(book.write(trade(hire(book.profile,'mason',4))));
 assert.equal(openBook(1,{memory}).profile.silver,80);
 assert.ok(book.load(1));assert.equal(book.profile.silver,116);
 assert.ok(book.save(2));assert.ok(book.load(2));assert.equal(book.profile.silver,116);
});

test('Kit changes legal paths and shots, preview and resolved damage, while keeping spells unchanged',()=>{
 const g=rules(survey('quarry')),p=loadout(['mason','signaller']);
 const plain=g.start(),ready=g.start(p);
 assert.equal(unit(ready,'mara').max,unit(plain,'mara').max+4);
 assert.equal(unit(ready,'mara').hp,46);
 function hit(s,move,target,n){
  const at=command(g,s,'move',move).state;
  assert.equal(g.preview(at,'strike',target).damage,n);
  assert.equal(command(g,at,'strike',target).events[0].hits[0].damage,n);
 }
 hit(plain,'C7','C6',11);hit(ready,'C7','C6',12);
 assert.equal(g.preview(command(g,ready,'move','C7').state,'ember','C6').damage,12);
 const a=command(g,plain,'guard').state,b=command(g,ready,'guard').state;
 assert.equal(g.targets(a,'move').includes('H9'),false);
 const far=command(g,b,'move','H9').state;
 assert.equal(unit(far,'ivo').at,'H9');
 assert.equal(unit(command(g,far,'undo').state,'ivo').at,unit(b,'ivo').at);
 const short=command(g,a,'move','B9').state;
 assert.equal(g.targets(short,'strike').includes('G7'),false);
 hit(b,'B9','G7',7);
 hit(command(g,a,'guard').state,'D9','C6',7);
 hit(command(g,b,'guard').state,'D9','C6',8);
});

test('Spare flasks give two extra legal healing orders, refill on departure and never duplicate',()=>{
 const g=rules(survey('quarry')),p=trade(buy(trade(buy({},'flask',4)),'flask',5));
 let s=g.start(p),spent=0;
 for(let i=0;i<25&&s.supplies&&!s.result;i++){
  const to=g.targets(s,'tonic')[0],a=command(g,s,to?'tonic':'end',to);
  if(to){
   assert.ok(a.events[0].hits[0].damage<0);spent++;
   assert.equal(a.state.supplies,s.supplies-1);
  }
  s=a.state;
 }
 assert.equal(spent,4);
 assert.deepEqual(g.targets(s,'tonic'),[]);
 assert.equal(g.start(p).supplies,4);
 assert.equal(g.start(trade(sell(p,'flask',5))).supplies,3);
 assert.equal(g.start().supplies,2);
});

test('Support stacks once with the plume and ferries and leaves enemy strength untouched',()=>{
 const g=rules(survey('daybreak'));
 const p=formation({...loadout(['medic','pilot']),cleared:['firebird','seedvault'],
  pursuit:{rescued:2},relics:{sela:'firebird'}},'daybreak');
 const s=g.start(p);
 assert.deepEqual(squad(s).map(u=>[u.hp,u.max,u.focus]),[[48,48,4],[40,40,4],[45,45,4]]);
 assert.deepEqual(g.start(p),s);
 assert.deepEqual(s.units.filter(u=>u.side==='enemy'),g.start().units.filter(u=>u.side==='enemy'));
 assert.deepEqual(squad(g.start(trade(party(p,[])))).map(u=>[u.hp,u.focus]),[[48,3],[37,3],[42,3]]);
});

for(const v of [1,2]){
 test('Edition '+v+' can outfit the company from both village requests without advancing the main pursuit',()=>{
  const memory=local(),book=openBook(v,{memory});
  assert.ok(book.write(trade(hire(book.profile,'mason',4))));
  assert.equal(book.profile.silver,12);
  assert.equal(battle(book,'kiln').s.result,'win');
  assert.equal(book.profile.silver,67);
  assert.ok(book.finish('kiln'));
  assert.ok(book.write(trade(hire(book.profile,'pilot',5))));
  assert.equal(book.profile.silver,11);
  const ferry=battle(book,'mooring');
  assert.equal(ferry.s.result,'win');
  assert.deepEqual(ferry.s.party,['mason','pilot']);
  assert.equal(book.profile.silver,66);
  assert.ok(book.finish('mooring'));assert.ok(book.save(2));
  assert.ok(book.write(trade(buy(book.profile,'boots',5))));
  assert.equal(book.profile.silver,32);
  assert.equal(battle(book,'mooring').s.result,'win');
  const again=openBook(v,{memory});
  assert.equal(again.profile.silver,56);
  assert.deepEqual(progress(v,memory).cleared,['kiln','mooring']);
  assert.deepEqual(again.profile.pursuit,{phoenix:false,rampart:[],seedvault:[],rescued:0});
  assert.deepEqual(progress(3-v,memory).cleared,[]);
  assert.ok(again.load(2));assert.equal(again.profile.silver,66);
  assert.equal(again.profile.goods.boots,0);
 });
 test('Edition '+v+' keeps the deployed kit while buying, selling, reassigning and reloading',()=>{
  const memory=local(),book=openBook(v,{memory}),id='quarry',g=rules(survey(id));
  assert.ok(book.write(trade(buy(book.profile,'flask',4))));
  const start=formation(book.profile,id),s=command(g,g.start(start),'guard').state;
  assert.ok(book.checkpoint(id,start,[['guard',null]],s));assert.ok(book.save(0));
  assert.ok(book.write(trade(sell(book.profile,'flask',5))));
  assert.ok(book.write(trade(hire(book.profile,'mason',4))));
  const saved=openBook(v,{memory});
  assert.deepEqual(restore(saved.current.battles[id],g),s);
  assert.equal(s.supplies,3);assert.equal(unit(s,'mara').max,42);
  assert.equal(g.start(saved.profile).supplies,2);assert.equal(unit(g.start(saved.profile),'mara').max,46);
  assert.equal(saved.profile.silver,4);
  assert.ok(saved.save(1));assert.ok(saved.load(0));
  assert.equal(saved.profile.silver,32);assert.deepEqual(saved.profile.roster,[]);
  assert.ok(saved.load(1));assert.equal(saved.profile.silver,4);
  const other=openBook(3-v,{memory});
  assert.equal(other.profile.silver,48);assert.deepEqual(other.profile.roster,[]);
  assert.deepEqual(other.current.battles,{});
 });
 test('Edition '+v+' pays after victory only, survives reload, and awards the rematch rate on replay',()=>{
  const memory=local(),book=openBook(v,{memory});
  assert.equal(battle(book,'quarry',()=>({order:'guard'})).s.result,'loss');
  assert.equal(book.profile.silver,48);
  const {s,start,log}=battle(book,'quarry');
  assert.equal(s.result,'win');assert.equal(book.profile.silver,76);
  const reload=openBook(v,{memory});
  assert.equal(reload.current.ending,'quarry');
  assert.ok(reload.checkpoint('quarry',start,log,s));assert.equal(reload.profile.silver,76);
  assert.ok(reload.finish('quarry'));
  assert.ok(reload.write(trade(hire(reload.profile,'mason',4))));
  assert.ok(reload.write(trade(buy(reload.profile,'grip',4))));
  assert.equal(battle(reload,'quarry').s.result,'win');assert.equal(reload.profile.silver,24);
  assert.deepEqual(progress(v,memory).cleared,['quarry']);
 });
}

test('Contracts have a separate purse and do not lengthen the seven-chapter campaign',()=>{
 assert.equal(chapters.length,7);
 assert.deepEqual(wins(['mooring','kiln','quarry','kiln','unknown']),['quarry','kiln','mooring']);
 for(const {id} of contracts){
  assert.equal(purseFor(id),55);assert.equal(purseFor(id,true),24);
 }
 for(const {id} of chapters){
  const boss=['firebird','rampart','seedvault','daybreak'].includes(id);
  assert.equal(purseFor(id),boss?40:28);assert.equal(purseFor(id,true),boss?16:12);
 }
});
