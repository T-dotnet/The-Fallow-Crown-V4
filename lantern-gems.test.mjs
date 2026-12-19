import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize,fit,inventory,elementOf,attackElement,damage,opposite,gems,heroes,sockets,examples,gemArt} from './dist/lantern/gems.mjs';

const districts=['quarry','rimeway','stormlift','firebird'];
const elements=['earth','ice','storm','fire'];
const blank={mara:{weapon:null,armor:null},ivo:{weapon:null,armor:null},sela:{weapon:null,armor:null}};

test('The case starts with one of each stone and each clear grants exactly its named twin once',()=>{
 assert.deepEqual(inventory().map(g=>g.element),elements);
 assert.equal(new Set(gems.map(g=>g.name)).size,8);
 for(const [i,d] of districts.entries()){
  const id=elements[i]+'2';
  assert.equal(elementOf(id),elements[i]);
  assert.deepEqual(inventory([d,d,'unknown']).slice(4).map(g=>g.id),[id]);
  assert.deepEqual(fit(null,'mara','weapon',id),blank);
  assert.equal(fit(null,'mara','weapon',id,new Set([d])).mara.weapon,id);
 }
 assert.equal(inventory(districts).length,8);
 assert.equal(elementOf('fire3'),null);
});

test('Repairs reject foreign or repeated stones, preserve free sockets and never mutate the source',()=>{
 for(const bad of [undefined,null,'fire1',{mara:{weapon:'not a gem',armor:'earth2'}}])
  assert.deepEqual(normalize(bad),blank);
 const damaged=Object.freeze({mara:Object.freeze({weapon:'fire1',armor:'fire1'}),
  ivo:Object.freeze({weapon:'fire1',armor:'fire2'}),extra:{armor:'ice1'}});
 assert.deepEqual(normalize(damaged,districts),{...blank,mara:{weapon:'fire1',armor:null},ivo:{weapon:null,armor:'fire2'}});
 const a=normalize(damaged);
 assert.deepEqual(normalize(a),a);
 assert.deepEqual(fit(a,'mara','weapon','fire2'),a);
 assert.deepEqual(fit(a,'mara','weapon',null),blank);
 assert.deepEqual(fit(a,'__proto__','weapon','ice1'),a);
 assert.deepEqual(fit(a,'sela','unrecognized','ice1'),a);
});

test('Moving a fitted stone leaves exactly one socket filled with it, with no hidden swaps',()=>{
 const six=heroes.flatMap(h=>sockets.map(s=>[h,s]));
 const filled=six.reduce((p,[h,s],i)=>fit(p,h,s,gems[i].id,districts),null);
 const before=JSON.stringify(filled);
 for(const [from,old] of six)for(const [to,slot] of six){
  const id=filled[from][old],next=fit(filled,to,slot,id,districts);
  assert.equal(next[to][slot],id);
  assert.equal(six.filter(([h,s])=>next[h][s]===id).length,1);
  if(to!==from||slot!==old)assert.equal(next[from][old],null);
  assert.deepEqual(normalize(next,districts),next);
 }
 assert.equal(JSON.stringify(filled),before);
});

test('All four weapons imbue basic hits, amplify matching arts and respect both opposing pairs',()=>{
 for(const e of elements){
  const target=({affinity:e}),weak={affinity:opposite[e]},attacker={weapon:e+'1'};
  assert.equal(opposite[opposite[e]],e);
  assert.equal(attackElement(null,attacker),e);
  assert.equal(damage(20,'basic',attacker),30);
  assert.equal(damage(20,null,attacker,target),15);
  assert.equal(damage(20,e,attacker,weak),45);
  assert.equal(damage(20,e,{},weak),30);
  assert.equal(damage(20,e,{},target),10);
  assert.equal(damage(20,'physical',attacker,target),20);
  assert.equal(damage(20,null,{},target),20);
  for(const incoming of elements){
   const defended={armor:e+'2'};
   assert.equal(damage(20,incoming,attacker),incoming===e?30:20);
   assert.equal(damage(20,incoming,{},defended),incoming===e?10:20);
  }
 }
 assert.equal(damage(5,'ice',{weapon:'ice1'},{affinity:'fire'}),11);
 assert.equal(damage(-1,'fire'),0);
});

test('The jeweller shows the exact old and new hit, including any resistance lost by replacing armour',()=>{
 const before=Object.freeze({weapon:'earth1',armor:'fire1'});
 assert.deepEqual(examples(before,'armor','ice1'),[
  {label:'Ice hit',now:20,then:10},{label:'Fire hit',now:10,then:20}
 ]);
 for(const {id,element} of gems){
  const after=fit({mara:before},'mara','weapon',id,districts).mara;
  const rows=examples(before,'weapon',id);
  for(const [i,affinity] of [null,element,opposite[element]].entries()){
   assert.equal(rows[i].now,damage(20,'basic',before,{affinity}));
   assert.equal(rows[i].then,damage(20,'basic',after,{affinity}));
  }
 }
});

test('Every stone has its own self-contained faceted jewel and unknown IDs supply no markup',()=>{
 const cuts=gems.map(g=>gemArt(g.id));
 assert.equal(new Set(cuts).size,8);
 for(const cut of cuts){
  assert.match(cut,/^<svg aria-hidden="true".*<\/svg>$/);
  assert.ok((cut.match(/<polygon /g)||[]).length>=16);
  assert.doesNotMatch(cut,/href=|url\(|style=|id=/);
 }
 assert.equal(gemArt('__proto__'),'');
});
