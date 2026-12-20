import test from 'node:test';
import assert from 'node:assert/strict';
import {release,keyFor} from './dist/lantern/progress.mjs';

// The chapter shelf is deliberately read-only. Drive its actual row,
// default battle links and Heroic buttons without a browser or saved files.
async function chapters(t,save={}){
 const bySelector=new Map(),events={},memory=new Map([[keyFor(2),JSON.stringify({edition:2,version:release,battles:{},profile:{},...save})]]);
 let slot,panel;
 const node=(dataset={})=>{
  const classes=new Set(),props={};
  return {dataset,children:[],style:{},
   classList:{contains:k=>classes.has(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)},
   setAttribute:(k,value)=>props[k]=String(value),getAttribute:k=>props[k],
   before(el){slot=el},querySelector(){return this.label??=node()},
   contains(el){return this.children.includes(el)},addEventListener(k,f){this['on'+k]=f},
   replaceChildren(...children){this.children=children},focus(){},showModal(){this.open=true},
   close(){this.open=false;this.onclose?.()},remove(){panel=null}};
 };
 const launch=[node(),node()];
 const tabs=Array.from({length:5},(_,i)=>node({act:String(i+1)}));
 const all={'nav a':tabs,'nav a[data-act]':tabs,'.enter':launch};
 function $(q){
  if(q==='#hc-choice[open]')return panel;
  if(!bySelector.has(q))bySelector.set(q,node());
  return bySelector.get(q);
 }
 const location=new URL('https://crown.invalid/v3/acts/#quarry');
 const page=href=>{location.href=new URL(href,location)};
 const env={location,addEventListener:(k,f)=>events[k]=f,matchMedia:()=>({matches:false}),
  localStorage:{getItem:k=>memory.get(k),setItem:assert.fail,removeItem:assert.fail},
  history:{pushState:(_,title,url)=>page(url),replaceState:(_,title,url)=>page(url)},
  document:{querySelector:$,querySelectorAll:q=>all[q]||[],body:{append(el){panel=el}},
   documentElement:{dataset:{campaign:'true',edition:'v3'}},createElement:()=>node()},
  Image:function(){return node()}};
 for(const [k,v] of Object.entries(env)){
  const old=Object.getOwnPropertyDescriptor(globalThis,k);
  t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
 }
 await import('./dist/v2/acts/atlas.mjs?hc='+encodeURIComponent(t.name));
 function preview(){
  const target={closest:()=>node()};
  slot.onclick({target});
  assert.ok(panel.open);
  const html=panel.innerHTML;
  panel.close();
  assert.equal(panel,null);
  return html.replaceAll('&amp;','&');
 }
 const pick=id=>$('.entries').children.find(row=>row.dataset.id===id).onclick();
 return {$,slot,preview,pick,launch};
}

test('Old Act IV wins retain Standard launch and unlock only the corresponding Heroic story and charter',async t=>{
 const {$,slot,preview,pick,launch}=await chapters(t,{profile:{cleared:['quarry']}});
 const labels=$('.entries').children.map(row=>row.getAttribute('aria-label'));
 assert.match(labels[0],/Heroic unlocked/);
 assert.match(labels[1],/Heroic locked/);
 assert.match(labels[2],/Heroic locked/);
 assert.doesNotMatch(labels[3],/Heroic/);
 for(const link of launch){
  assert.match(link.label.innerHTML,/<small>Standard<\/small>Replay battle/);
  assert.equal(link.href,'/v3/lantern/?v=3&screen=scene&battle=quarry');
 }
 const info=preview();
 assert.ok(info.includes('/v3/lantern/?v=3&screen=scene&battle=quarry&heroic=1&back=chapters'));
 assert.ok(info.includes('&heroic=1&replay=1&back=chapters'));
 assert.match(slot.innerHTML,/data-hc="available"/);
 pick('rimeway');
 assert.match(slot.innerHTML,/data-hc="locked"/);
 assert.doesNotMatch(preview(),/href=/);
 pick('firebird');
 assert.equal(slot.hidden,true);
 assert.equal(slot.innerHTML,'');
 assert.equal(slot.onclick,null);
});

test('Separate Heroic deployments, earned seals and endings survive the read-only chapter list',async t=>{
 const record={formation:{},orders:[['guard',null]]};
 const {$,slot,preview,pick,launch}=await chapters(t,{
  profile:{cleared:['quarry','rimeway','stormlift'],heroic:{cleared:['rimeway','stormlift']}},
  battles:{rimeway:record},heroic:{battles:{quarry:record},active:'stormlift',ending:'stormlift'}
 });
 const labels=$('.entries').children.map(row=>row.getAttribute('aria-label'));
 assert.match(labels[0],/complete, Heroic in progress/);
 assert.match(labels[1],/in progress, Heroic won/);
 assert.match(labels[2],/Heroic won, ending ready/);
 assert.equal(launch[0].href,'/v3/lantern/?v=3&screen=scene&battle=quarry');
 assert.match(slot.innerHTML,/data-hc="held"/);
 assert.ok(preview().includes('screen=battle&battle=quarry&heroic=1&back=chapters'));
 pick('rimeway');
 assert.equal(launch[0].href,'/v3/lantern/?v=3&screen=battle&battle=rimeway');
 assert.match(slot.innerHTML,/data-hc="won"/);
 const info=preview();
 assert.ok(info.includes('screen=ending&battle=rimeway&heroic=1&replay=1&back=chapters'));
 assert.ok(info.includes('screen=relics&battle=rimeway&panel=heroic&reward=rimeway&back=chapters'));
 pick('stormlift');
 assert.match(slot.innerHTML,/data-hc="won"/);
 assert.ok(preview().includes('screen=ending&battle=stormlift&heroic=1&back=chapters'));
});
