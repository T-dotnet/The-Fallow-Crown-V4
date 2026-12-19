import test from 'node:test';
import assert from 'node:assert/strict';
import {weather,elemental,trackWet,soaked,outlook,registerWeather} from './dist/v3/weather.mjs';
import {campaignIds} from './dist/v2/acts/boards.mjs';
import * as fen from './dist/v2/glassfen/rules.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {journal as record} from './dist/v2/acts/progress.mjs';
import {snapshot,replaceCampaign} from './dist/v2/menu/records.mjs';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {rules as civicRules} from './dist/varda/combat.mjs';
import {board,ids} from './dist/varda/maps.mjs';
import {openBook,formation,restore} from './dist/lantern/book.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';

const pages=(t,edition)=>{
 const doc=globalThis.document;
 globalThis.document={documentElement:{dataset:{edition,campaign:edition==='v3'?'true':'false'}}};
 t.after(()=>{if(doc)globalThis.document=doc;else delete globalThis.document});
};
function storage(){
 const data=new Map();
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
}
test('A complete forecast names the next real change on every road, city and endgame map',()=>{
 const places=['glassfen',...campaignIds,...ids,'quarry','rimeway','stormlift','firebird','kiln','rampart','seedvault','daybreak','mooring'];
 assert.equal(places.length,37);
 for(const id of places)for(let round=1;round<=17;round++){
  const s={weatherVersion:1,round},b={id};
  const {now,next,inRounds,description,nextDescription}=outlook(s,b);
  assert.ok(description&&nextDescription&&inRounds>0&&inRounds<=4,id);
  assert.notEqual(now,next,id);
  for(let turn=0;turn<inRounds;turn++)assert.equal(weather({...s,round:round+turn},b),now,id);
  assert.equal(weather({...s,round:round+inRounds},b),next,id);
 }
});
test('Weather follows tactical rounds. A wet exit matters until the next round ends.',()=>{
 const u={at:'A1',hp:4},s={units:[u],weatherVersion:1,round:1},b={id:'glassfen'},wet=(_,p)=>p==='A1';
 assert.deepEqual([1,2,3,4,5].map(round=>weather({...s,round},b)),['clear','rain','storm','clear','heat']);
 assert.ok(elemental(s,b,'frost',u,wet).freeze);
 trackWet(s,b,wet);u.at='A2';s.round=2;s.sky='clear';
 assert.ok(soaked(s,b,u,wet));
 assert.equal(elemental(s,b,'ember',u,wet).bonus,-2);
 assert.equal(elemental(s,b,'storm',u,wet).bonus,2);
 assert.ok(elemental(s,b,'hook',u,wet).freeze);
 s.round=3;trackWet(s,b,wet);
 assert.equal(soaked(s,b,u,wet),false);
 assert.equal(elemental(s,b,'frost',u,wet).freeze,false);
 s.sky='snow';s.ice={A2:2};
 assert.equal(elemental(s,b,'whiteout',u,wet).bonus,4);
 s.sky='heat';s.fire={A2:1};
 assert.equal(elemental(s,b,'pyre',u,wet).bonus,4);
 for(const sky of ['rain','storm']){
  s.sky=sky;
  for(const order of ['ember','pyre'])assert.ok(elemental(s,b,order,u,wet).blocked);
  assert.equal(elemental(s,b,'storm',u,wet).bonus,sky==='rain'?2:4);
  assert.equal(elemental(s,b,'strike',u,wet).bonus,0);
 }
});
test('The independent summon theatre cannot change cast previews through the story weather',t=>{
 pages(t,'v3');document.documentElement.dataset.gallery='summons';
 assert.equal(weather(registerWeather({round:2},{},{}),{}),'');
});
for(const version of [2,3]){
 const edition='v'+version,other=version===3?'v2':'v3',on=version===3;
 const verify=(original,replayed,b)=>{
  assert.equal(!!weather(original,b),on);
  assert.equal(weather(replayed,b),weather(original,b));
  // A legacy replay in the new campaign can explicitly suppress a weather front.
  const comparable=s=>{const out=structuredClone(s);if(!on)delete out.weatherVersion;return out};
  assert.deepEqual(comparable(replayed),comparable(original));
 };
 test(edition+' formation on an early board retains its sky across a manual slot and edition change',t=>{
  pages(t,edition);
  const memory=storage(),r=initiative(fen),open=()=>record('glassfen',r,memory,{company:true});
  const log=open(),s=log.restore(),out=r.apply(s,'guard');
  assert.ok(out.ok&&log.record('guard',null,out.state,out.events));
  const saved=snapshot(memory);
  pages(t,other);
  assert.ok(replaceCampaign(saved,memory));
  const again=open();verify(out.state,again.restore(),{});
  assert.ok(again.resumed&&again.reset());
  assert.equal(!!weather(open().restore(),{}),!on);
 });
 test(edition+' company holds the same sky through a Varda save, load and replay',t=>{
  pages(t,edition);
  const memory=storage(),open=()=>openCampaign('?v=2&screen=battle&battle=feast',memory);
  const b=board('feast'),r=civicRules(b,'2'),ctx=open(),log=journal(ctx,r),s=log.restore();
  const out=r.apply(s,'guard');
  assert.ok(out.ok&&log.record('guard',null,out.state,out.events)&&ctx.copy('1'));
  pages(t,other);
  const next=open();assert.ok(next.load('1'));
  verify(out.state,journal(open(),r).restore(),b);
 });
 test(edition+' formation carries its weather through late battle history and manual copies',t=>{
  pages(t,edition);
  const memory=storage(),open=()=>openBook(2,{memory}),book=open();
  const id='rimeway',b=survey(id),r=rules(b),start=formation(book.profile,id,2);
  const out=r.apply(r.start(start),'guard');
  assert.ok(out.ok&&book.checkpoint(id,start,[['guard',null]],out.state)&&book.save(1));
  pages(t,other);
  const next=open();assert.ok(next.load(1));
  verify(out.state,restore(next.current.battles[id],r),b);
  assert.equal(!!weather(r.start(formation(next.profile,id,2)),b),!on);
 });
}
