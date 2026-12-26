import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {begin} from './dist/dungeon/arrival.mjs';
import {drawer,hall} from './dist/dungeon/run.mjs';
import {lastFloor} from './dist/dungeon/bestiary.mjs';
import {sites} from './dist/siege/board.mjs';
import {fields} from './dist/siege/fields/battles.mjs';

function arrive(search,saveData=false){
 const nodes={small:{},h1:{},'#progress':{firstElementChild:{style:{}},setAttribute(k,v){this[k]=v}}};
 const load={dataset:{curtain:''},querySelector:k=>nodes[k],prepend(img){this.plate=img;img.isConnected=true},
  ownerDocument:{defaultView:{navigator:{connection:{saveData}}},createElement:()=>({style:{},remove(){this.isConnected=false}})}};
 begin(load,new URLSearchParams(search));
 assert.equal(load.dataset.curtain,undefined);
 assert.equal(nodes['#progress']['aria-valuenow'],1);
 return {load,title:nodes.h1.textContent,over:nodes.small.innerHTML,plate:load.plate};
}

test('Every dungeon floor, castle and entrance has a separate wide print',()=>{
 const images=new Set();
 function check(search,title,src){
  const page=arrive(search),{plate}=page;
  assert.equal(page.title,title);
  assert.equal(plate.src,new URL('./dist/'+src+'.webp',import.meta.url).href);
  assert.match(plate.style.objectPosition,/^\d+% \d+%$/);
  assert.equal(plate.fetchPriority,'high');
  const data=readFileSync(new URL(plate.src));
  assert.equal(data.toString('ascii',8,12),'WEBP');
  const w=data.readUInt16LE(26)&16383,h=data.readUInt16LE(28)&16383;
  assert.ok(w>=1440&&Math.abs(w/h-16/9)<.01,src);
  images.add(plate.src);
  return page;
 }
 check('','Dungeon Mode','dungeon/arrivals/stairs');
 check('sieges','Castle Siege','siege/arrivals/sieges');
 for(let floor=1;floor<=lastFloor;floor++){
  const q='floor='+floor,{chapter}=hall(new URLSearchParams(q));
  const page=check(q,chapter.title,'dungeon/arrivals/floor-'+floor);
  assert.equal(page.over,'Floor '+floor+' <b>✦</b> '+chapter.subtitle);
  assert.equal(arrive(q+'&party=ivo').plate.src,page.plate.src);
 }
 for(const [id,site] of Object.entries(sites)){
  const page=check('siege='+id,site.title,'siege/arrivals/'+id);
  assert.equal(page.over,site.subtitle);
 }
 for(const [id,d] of Object.entries(fields)){
  const page=check('diorama='+id,d.title,'siege/arrivals/'+id);
  assert.equal(page.over,d.subtitle);
  assert.equal(arrive('siege='+id).plate.src,page.plate.src);
 }
 assert.equal(images.size,lastFloor+Object.keys(sites).length+Object.keys(fields).length+2);
});

test('Captures and continued descents show the generated hall, and gifts return to the stairs',t=>{
 const saved={version:1,seed:321,floor:8,stage:'battle',company:{}};
 const prior=globalThis.localStorage;
 globalThis.localStorage={getItem:k=>k===drawer?JSON.stringify(saved):k==='fallow.trials'?'{"completed":true}':null};
 t.after(()=>{if(prior)globalThis.localStorage=prior;else delete globalThis.localStorage});
 const preview=arrive('capture&floor=8&seed=321'),resume=arrive('screen=battle');
 assert.match(resume.plate.src,/floor-8\.webp$/);
 assert.equal(resume.title,hall(new URLSearchParams('screen=battle')).chapter.title);
 assert.equal(preview.title,resume.title);
 saved.stage='boon';
 assert.match(arrive('screen=battle').plate.src,/stairs\.webp$/);
});

test('Old and invalid links stay on known artwork, failed images and data saving preserve the titles',()=>{
 for(const query of ['siege','siege=../bad','siege=constructor']){
  const {title,plate}=arrive(query);
  assert.equal(title,sites.keep.title);
  assert.match(plate.src,/siege\/arrivals\/keep\.webp$/);
 }
 assert.equal(arrive('floor=99').title,'Dungeon Mode');
 for(const q of ['','sieges','floor=5','siege=falls','diorama=ship']){
  const normal=arrive(q),saver=arrive(q,true);
  assert.equal(saver.plate,undefined);
  assert.equal(saver.load.dataset.saver,'');
  normal.plate.onerror();
  assert.equal(normal.plate.isConnected,false);
  assert.equal(normal.title,saver.title);
 }
});
