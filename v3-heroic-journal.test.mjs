import {test} from 'node:test';
import assert from 'node:assert/strict';
import {openBook,formation,restore} from './dist/lantern/book.mjs';
import {progress,keyFor} from './dist/lantern/progress.mjs';
import {lanternBookmark,resumePoint} from './dist/lantern/bookmark.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {heroicEntry,heroicReturn} from './dist/v3/heroic/route.mjs';
import {legend} from './dist/v3/heroic/legend.mjs';
import {equipReward} from './dist/v3/heroic/rewards.mjs';

function setUp(t,id){
 const old=globalThis.document;
 globalThis.document={documentElement:{dataset:{edition:'v3',campaign:'true'}}};
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
 const table=new Map();
 const memory={setItem:(k,v)=>table.set(k,v),getItem:k=>table.get(k)??null};
 const open=(heroic=false)=>openBook(2,{memory,heroic});
 const book=open();
 if(id)assert.ok(book.write({...book.profile,cleared:[id]}));
 return {memory,open};
}

function deploy(book,id,heroic){
 const start=formation(book.profile,id,2),road=survey(id,heroic),r=rules(road);
 const orders=[];
 let s=r.start(start);
 assert.ok(book.checkpoint(id,start,[],s));
 function play(maximum=100){
  while(!s.result&&orders.length<maximum){
   const {order,to}=nextOrder(s,r),out=r.apply(s,order,to);
   assert.ok(out.ok,order+' '+to);
   s=out.state;
   orders.push([order,to??null]);
   assert.ok(book.checkpoint(id,start,orders,s));
  }
  return s;
 }
 return {start,r,play,orders};
}

test('A direct Heroic URL cannot bypass the win, reveal the ending or replace Standard in another edition',t=>{
 const {open}=setUp(t);
 const id='quarry',route={cleared:[id],heroic:{pending:[],cleared:[]}};
 const q=new URLSearchParams('heroic=1&screen=battle');
 assert.equal(heroicEntry(q,id,route,false),null);
 assert.equal(heroicEntry(q,id,{cleared:[]},true).page,'map');
 assert.equal(heroicEntry(q,'firebird',{cleared:['firebird']},true).page,'map');
 assert.equal(heroicEntry(q,id,route,true).page,'scene');
 assert.equal(heroicEntry(q,id,{...route,heroic:{pending:[id]}},true).page,'battle');
 q.set('screen','ending');
 assert.equal(heroicEntry(q,id,route,true).page,'map');
 assert.equal(open(true).visit('scene',id),false);
 assert.equal(open(true).checkpoint(id,{},[],{id,heroic:true}),false);
 assert.ok(!open().profile.heroic);
});

for(const id of Object.keys(legend))test(id+' · finish, refit and replay Heroic independently of a held Standard battle',t=>{
 const {memory,open}=setUp(t,id);
 const standard=open();
 const field=deploy(standard,id,false);
 field.play(2);
 const previous=structuredClone(standard.current.battles[id]);
 const book=open(true),startSilver=book.profile.silver;
 assert.ok(book.visit('scene',id));
 assert.deepEqual(resumePoint(book.raw),{id,screen:'scene',heroic:true});
 const fight=deploy(book,id,true);
 const middle=fight.play(5);
 const partial=open(true).current.battles[id];
 assert.deepEqual(restore(partial,fight.r),middle);
 assert.deepEqual(open().current.battles[id],previous);
 assert.deepEqual(progress(2,memory).heroic.pending,[id]);
 assert.deepEqual(heroicReturn(progress(2,memory).heroic,id),['battle',id]);
 assert.match(lanternBookmark(2,memory).href,/heroic=1/);
 assert.ok(book.save(1,id));
 const result=fight.play();
 assert.equal(result.result,'win');
 assert.deepEqual(book.profile.heroic.cleared,[id]);
 assert.equal(book.profile.silver,startSilver);
 assert.deepEqual(book.profile.cleared,[id]);
 assert.equal(book.current.ending,id);
 assert.equal(book.raw.ending,'');
 assert.equal(heroicReturn(progress(2,memory).heroic,id)[0],'ending');
 assert.deepEqual(resumePoint(book.raw),{id,screen:'ending',heroic:true});
 assert.ok(book.checkpoint(id,fight.start,fight.orders,result));
 assert.deepEqual(book.profile.heroic.cleared,[id]);
 assert.deepEqual(book.raw.battles[id],previous);
 assert.ok(book.save(0,id));
 assert.ok(book.finish(id));
 assert.equal(book.raw.heroic.ending,'');
 assert.ok(book.write({...book.profile,heroic:equipReward(book.profile.heroic,'mara','weapon',id)}));
 const kit=formation(open().profile,id,2);
 const wearer=fight.r.start(kit).units.find(u=>u.id==='mara');
 assert.equal(wearer.heroic.weapon,id);
 assert.ok(fight.r.start(kit).calls.includes(legend[id].order));
 document.documentElement.dataset={edition:'v2'};
 assert.equal(formation(open().profile,id,2).heroic,undefined);
 assert.ok(!lanternBookmark(2,memory).href.includes('heroic='));
 assert.ok(!progress(2,memory).heroic);
 assert.deepEqual(open().current.battles[id],previous);
 document.documentElement.dataset={edition:'v3',campaign:'true'};
 assert.ok(book.load(1));
 assert.equal(book.profile.heroic,undefined);
 assert.deepEqual(restore(book.current.battles[id],fight.r),middle);
 assert.ok(book.load(0));
 assert.deepEqual(book.profile.heroic.cleared,[id]);
 assert.equal(book.current.ending,id);
 assert.ok(book.finish(id));
 const rematch=deploy(book,id,true);
 assert.equal(rematch.play().result,'win');
 assert.deepEqual(book.profile.heroic.cleared,[id]);
 assert.equal(book.profile.silver,startSilver);
});

test('Bad optional records cannot unlock trophies or invalidate Standard slots',t=>{
 const id='stormlift',{memory,open}=setUp(t,id);
 const initial=open().current;
 memory.setItem(keyFor(2),JSON.stringify({...initial,profile:{...initial.profile,
  heroic:{cleared:['rimeway','fake'],gear:{mara:{gem:'rimeway'}}}},heroic:{current:true,active:'rimeway',ending:'rimeway',
  battles:{rimeway:{orders:[]},stormlift:{formation:{},orders:[['fake','not a place']]}}}}));
 const book=open();
 assert.deepEqual(book.profile.cleared,[id]);
 assert.deepEqual(book.profile.heroic,{cleared:[],gear:{}});
 assert.deepEqual(book.current.heroic.battles,{});
 assert.equal(book.current.heroic.ending,'');
 assert.ok(!resumePoint(book.current).heroic);
});
