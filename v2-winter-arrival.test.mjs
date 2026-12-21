import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {arrival,boot,step,fail} from './dist/v2/acts/arrival.mjs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {campaignArt} from './dist/shrine/campaign-art.mjs';
import {winterNames,winterStory,winterContracts} from './dist/shrine/winter-index.mjs';

function dimensions(url){
 const bytes=readFileSync(new URL('./dist'+url,import.meta.url));
 assert.equal(bytes.toString('ascii',8,12),'WEBP');
 return bytes.toString('ascii',12,16)==='VP8X'?
  [bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1]:
  [bytes.readUInt16LE(26)&16383,bytes.readUInt16LE(28)&16383];
}

function shell(encounter){
 const h1={textContent:''},p={innerHTML:'The Fallow Crown'},status={},play={},button={},rescue={hidden:true,querySelector:()=>button};
 const bar={
  firstElementChild:{style:{}},attrs:{},
  setAttribute(name,value){this.attrs[name]=String(value)},
  getAttribute(name){return this.attrs[name]??null}
 };
 const requests=[];
 return {
  h1,p,requests,status,play,bar,button,rescue,dataset:{curtain:''},
  ownerDocument:{documentElement:{dataset:{encounter}},getElementById:id=>id==='play'?play:null,createElement(tag){
   assert.equal(tag,'img');
   return {style:{},set src(value){requests.push(value)},remove(){this.isConnected=false}};
  }},
  querySelector:q=>({'.crossing h1':h1,'.crossing small':p,'#loading':status,'#progress':bar,'#rescue':rescue}[q]),
  prepend(img){this.image=img;img.isConnected=true}
 };
}

function enter(id,encounter){
 const load=shell(encounter);
 arrival(load,id);
 assert.equal(load.dataset.curtain,undefined);
 return load;
}

test('All V2 entry points use the shared opening with live status, accessible progress and retry',()=>{
 for(const page of ['index.html','glassfen/index.html','acts/battle.html']){
  const html=readFileSync(new URL('./dist/v2/'+page,import.meta.url),'utf8');
  const shared=html.indexOf('href="../shrine/arrival.css"');
  assert.ok(shared>html.indexOf('href="illumination.css"'),page);
  assert.match(html,/id="load" class="battle-arrival"/);
  assert.match(html,/id="progress" role="progressbar" aria-label="Opening the battlefield"/);
  assert.match(html,/id="loading" role="status"/);
  assert.match(html,/id="rescue"[^>]*hidden><button type="button">Try again/);
  assert.ok(html.includes("import {boot} from '/v2/acts/arrival.mjs'"),page);
  assert.ok(html.includes("import('/v2/main.mjs')"),page);
 }
});

test('All eight story battles request only the district painting, with a bounded diary fallback',()=>{
 for(const id of winterStory){
  const {image,h1,p,requests,dataset}=enter(id);
  assert.equal(h1.textContent,winterNames[id]);
  assert.match(p.innerHTML,/Price of Bread/);
  assert.deepEqual(requests,[campaignArt(id)]);
  assert.equal(dataset.folio,undefined);
  assert.match(image.style.objectPosition,/^\d+% \d+%$/);
  const [w,h]=dimensions(requests[0]);
  assert.ok(w>=1440&&h>=790&&w*h>1500000,id);
  image.onerror();
  assert.equal(dataset.folio,'');
  assert.equal(requests[1],'/shrine/art/diary/'+id+'.webp');
  assert.deepEqual(dimensions(requests[1]),[960,540]);
  image.onerror();
  assert.equal(image.isConnected,false);
  assert.equal(requests.length,2);
  assert.equal(h1.textContent,winterNames[id]);
 }
});

test('Tavern contracts keep the full 16:9 diary painting, with no request for a missing atlas panel',()=>{
 for(const id of winterContracts){
  const {h1,p,requests,dataset}=enter(id);
  assert.equal(dataset.folio,'');
  assert.equal(h1.textContent,winterNames[id]);
  assert.match(p.innerHTML,/Tavern contract/);
  assert.deepEqual(requests,['/shrine/art/diary/'+id+'.webp']);
  assert.deepEqual(dimensions(requests[0]),[960,540]);
 }
});

test('Act I battles open with their atlas paintings or a complete diary illustration',()=>{
 const wide={glassfen:'first-light',ford:'flood',ferry:'rescue',archive:'ledger'};
 for(const {id,title,location} of chapters){
  const {image,h1,p,requests,status,dataset}=enter(id);
  assert.equal(h1.textContent,title);
  assert.equal(status.textContent,location);
  assert.match(p.innerHTML,/Act I <b>✦<\/b> The Flood Ledger/);
  assert.equal(image.className,'battle-paint');
  assert.equal(image.fetchPriority,'high');
  assert.equal(requests.length,1);
  if(wide[id]){
   assert.equal(requests[0],'/shrine/art/'+wide[id]+'.webp');
   const [w,h]=dimensions(requests[0]);
   assert.ok(w>=1440&&h>=790,id);
   image.onerror();
  }
  assert.equal(dataset.folio,'');
  assert.deepEqual(dimensions(requests.at(-1)),[960,540]);
 }
 const solo=enter('choir');
 assert.equal(solo.h1.textContent,'The Sunken Choir');
 assert.deepEqual(solo.requests,['/v2/queen.webp']);
 solo.image.onerror();
 assert.equal(solo.image.isConnected,false);
 assert.equal(solo.requests.length,1);
});

test('The V4 Sunken Choir falls back to the sanctuary painting if its local panel fails',t=>{
 const previous=globalThis.document;
 globalThis.document={documentElement:{dataset:{edition:'v3',illumination:'v4'}}};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
 const solo=enter('choir');
 assert.deepEqual(solo.requests,['/v4/art/choir.webp']);
 solo.image.onerror();
 assert.deepEqual(solo.requests,['/v4/art/choir.webp','/v2/queen.webp']);
 assert.equal(solo.dataset.folio,undefined);
 for(const url of solo.requests)assert.ok(dimensions(url).every(n=>n>0));
 solo.image.onerror();
 assert.equal(solo.image.isConnected,false);
 assert.equal(solo.requests.length,2);
});

test('Unrecognised links never become image paths and campaign links match the edition fallback',()=>{
 for(const id of ['feast','../../unknown',null,'toString','<img src=a>']){
  const {p,requests,dataset}=enter(id);
  assert.deepEqual(requests,[]);
  assert.deepEqual(dataset,{});
  assert.equal(p.innerHTML,'The Fallow Crown');
 }
 for(const id of ['glassfen','choir','feast','../../unknown',null]){
  const load=enter(id,'campaign');
  assert.equal(load.h1.textContent,'Alder Ford');
  assert.deepEqual(load.requests,['/shrine/art/flood.webp']);
 }
});

test('Closing the curtain prevents late fallback requests',()=>{
 for(const opened of [true,false]){
  const load=enter('scales');
  if(opened)load.hidden=true;
  else load.image.remove();
  load.image.onerror();
  assert.deepEqual(load.requests,[campaignArt('scales')]);
 }
});

test('Act I and II advance with real renderer milestones and keep errors visible',()=>{
 for(const id of ['choir','glassfen','gate','thresh','saltroad']){
  const load=enter(id);
  const {bar,status,rescue,play,button}=load;
  const where=status.textContent;
  assert.equal(bar.attrs['aria-valuemax'],'7');
  assert.equal(bar.attrs['aria-valuenow'],'1');
  step(load,'hud');
  step(load,'scene');
  assert.equal(status.textContent,where);
  step(load,'paint');
  step(load,'cast');
  step(load,'unknown');
  step(load,'hud');
  assert.equal(status.textContent,'Kindling the lamps');
  assert.equal(bar.attrs['aria-valuenow'],'5');
  step(load,'effects');
  step(load,'ready');
  assert.equal(bar.firstElementChild.style.width,'100%');
  assert.equal(status.textContent,'Ready');
  load.hidden=true;
  fail(load,'Graphics unavailable.');
  step(load,'ready');
  assert.equal(load.hidden,false);
  assert.equal(play.inert,true);
  assert.equal(rescue.hidden,false);
  assert.equal(bar.hidden,true);
  assert.equal(status.textContent,'Graphics unavailable.');
  assert.equal(typeof button.onclick,'function');
 }
});

test('A pending image never blocks the battle, and a rejected module leaves retry available',async t=>{
 const load=shell('campaign');
 let calls=0;
 await boot(load,'letter',()=>{calls++});
 assert.equal(calls,1);
 assert.equal(load.rescue.hidden,true);
 const failed=shell('campaign');
 const message=new Error('offline');
 const log=t.mock.method(console,'error',()=>{});
 await boot(failed,'gorge',()=>Promise.reject(message));
 assert.equal(log.mock.calls[0].arguments[0],message);
 assert.equal(failed.rescue.hidden,false);
 assert.equal(failed.bar.hidden,true);
 step(failed,'cast');
 assert.match(failed.status.textContent,/try again/i);
});
