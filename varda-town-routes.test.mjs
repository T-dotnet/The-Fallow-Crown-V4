import test from 'node:test';
import assert from 'node:assert/strict';
import {openCampaign} from './dist/varda/save.mjs';
import {townRoutes} from './dist/varda/town-routes.mjs';
import {markup} from './dist/varda/book.mjs';
import {mount} from './dist/varda/town.mjs';
import {vestry} from './dist/varda/town-vestry.mjs';
import {workshop} from './dist/varda/workshop-ui.mjs';
import {story} from './dist/varda/story.mjs';

const address=href=>new URL(href,'https://example.test');
const clean=href=>href.replaceAll('&amp;','&');
const anchors=html=>[...html.matchAll(/<a [^>]+>/g)].map(([a])=>a);
const target=(html,mark)=>clean(anchors(html).find(a=>a.includes(mark)).match(/href="([^"]+)"/)[1]);
const pages=['town','market','tavern','jobs','workshop','contracts'];

function open(href,view='',wins=[]){
 const url=address(href),edition=url.searchParams.get('v');
 const record=JSON.stringify({version:1,edition,profile:{varda:wins},battles:{}});
 const ctx=openCampaign(url.search,{
  getItem:key=>key==='fallow.varda.'+edition?record:null,
  setItem(){assert.fail('Browsing the village must not write a save')}
 });
 return {ctx,url,...townRoutes(ctx,url.search,()=>view)};
}

for(const v of ['1','2']){
 const page=(screen,battle='dye',extra='')=>'/varda/?v='+v+'&screen='+screen+'&battle='+battle+extra;
 const chapters=id=>v==='1'?'/crown.html?screen=chapters&chapter='+id:'/v2/acts/#'+id;
 test('V'+v+' returns from each village door to the selected map, chapter and battle',()=>{
  for(const name of pages){
   for(const origin of ['atlas','battle']){
    const source=page(origin),door=open(source).ctx.link(name);
    assert.equal(open(door).returnHref,source);
    assert.equal(open(open(door).link('opening','witness')).ctx.back,'');
    assert.equal(open(open(door).link('battle','witness')).ctx.back,'');
   }
   const map=page('atlas','glass','&back=chapters');
   const visit=open(open(map).ctx.link(name));
   assert.equal(visit.returnHref,map);
   assert.equal(visit.link('atlas'),map);
  }
  for(const name of ['jobs','town']){
   assert.equal(open(page(name,'dye','&back=chapters')).returnHref,chapters('dye'));
   const contract=page(name,'toll','&back=chapters');
   assert.equal(open(contract,'',['feast','witness']).returnHref,chapters('dye'));
   assert.equal(open(contract,'',story.map(c=>c.id)).returnHref,chapters('lastkey'));
  }
 });
 test('V'+v+' restores a companion, the field bag and the selected pattern through cross-shop visits',()=>{
  const town=page('town','dye','&back=chapters');
  const tavern=open(town).link('tavern','dye',{companion:'mage'});
  const jobs=open(tavern,'mage').link('jobs');
  const forge=open(jobs,'bag').link('workshop');
  const market=open(forge,'ringguard').link('market');
  assert.equal(open(market).returnHref,forge+'#ringguard');
  assert.equal(open(forge).returnHref,jobs+'#bag');
  assert.equal(open(jobs).returnHref,tavern);
  assert.equal(open(tavern).returnHref,town);
  assert.equal(open(market).link('town'),town);
  assert.equal(open(market).link('jobs'),jobs);
  const board=open(tavern,'marshal').link('contracts');
  assert.equal(open(board).returnHref,open(town).link('tavern','dye',{companion:'marshal'}));
  assert.equal(open(open(town).link('contracts')).returnHref,town);
  assert.equal(open(page('contracts')).returnHref,page('tavern'));
 });
 test('V'+v+' remembers the diary leaf, even when the displayed district is locked',()=>{
  const diary=page('diary','lastkey'),ctx=open(diary).ctx;
  const html=markup(ctx);
  for(const name of ['town','tavern','contracts','jobs']){
   const href=target(html,'data-page-link="'+name+'"');
   assert.equal(open(href).ctx.id,'feast');
   assert.equal(open(href).returnHref,diary);
  }
  const town=page('town','feast','&back=chapters');
  const reading=open(open(town).link('diary'),'feast');
  const fromTown=markup(reading.ctx,reading.ctx.chapter,reading);
  assert.equal(target(fromTown,'class="vb-back"'),town);
  assert.equal(open(reading.link('jobs')).returnHref,reading.url.pathname+reading.url.search);
  assert.equal(open(reading.link('diary','dye')).back,'town');
 });
 test('V'+v+' Gear Done returns to the caller, and browsing does not equip a preview',()=>{
  const href=page('jobs','dye','&back=battle'),{ctx,link,returnHref}=open(href);
  const options={link,returnHref,go:(url,label)=>'<a href="'+url+'">'+label+'</a>',
   press:()=>'',commit:()=>assert.fail('Preview should not commit')};
  const gear=vestry({...options,start:'gear'});
  assert.equal(target(gear.render(ctx.profile),'href='),page('battle'));
  const preview=vestry({...options,start:'gear-hornblade'});
  preview.render(ctx.profile);
  assert.equal(preview.fragment(),'gear-hornblade');
  assert.equal(preview.outfit(ctx.profile).weapon,'hornblade');
  assert.notEqual(ctx.profile.weapon,'hornblade');
  const pattern=workshop({...options,start:'fenhide'});
  pattern.choose('pattern','ringguard',ctx.profile,()=>{});
  assert.equal(pattern.fragment(),'ringguard');
  const training=vestry({...options,start:'skills-cantor'});
  assert.match(training.render(ctx.profile),/Skills details/);
  assert.equal(training.fragment(),'skills-cantor');
 });
}

test('Untrusted village return parameters remain local and cannot inject a destination',()=>{
 const prefix='/varda/?v=2&screen=jobs&battle=dye&back=atlas&via=';
 for(const value of ['javascript:bad','jobs.town','__proto__','https://bad.test','town#x/','market%22','bad.town']){
  const route=open(prefix+encodeURIComponent(value));
  assert.equal(route.returnHref,'/varda/?v=2&screen=atlas&battle=dye');
 }
 const path='town.tavern-mage.town.market';
 assert.equal(open(prefix+path).returnHref,'/varda/?v=2&screen=tavern&battle=dye&back=atlas&via=town&companion=mage');
});

function withVillage(href,inspect){
 const original={document:globalThis.document,location:globalThis.location,history:globalThis.history};
 const url=address(href);
 const ctx=open(url).ctx;
 const sheet={querySelector:()=>null,querySelectorAll:()=>[]},nav={},field={querySelector:()=>({addEventListener(){}})};
 const listeners={};
 let exits=0;
 const elements={'.mn-sheet':sheet,'.mn-head nav':nav,'.mn-field':field,'.mn-island':{getContext:()=>null},
  figure:['jobs','workshop','tavern'].includes(ctx.screen)?{dataset:{}}:null,canvas:{setAttribute(){},removeAttribute(){}},
  '.portrait-art':{dataset:{}},'.mn-inset':{dataset:{}},figcaption:{},
  '.mn-head h1':{textContent:'Candle Arcade'},dialog:{open:false},'.mn-back':{click(){exits++}}};
 const root={querySelector:key=>elements[key]||null,addEventListener:(key,handler)=>listeners[key]=handler};
 const choose=(action,id)=>listeners.click({target:{closest:()=>({dataset:{do:action,id}})}});
 try{
  globalThis.document={addEventListener:(key,handler)=>listeners[key]=handler};
  globalThis.location=url;
  globalThis.history={replaceState(_,title,destination){url.href=destination.href}};
  const loaded=mount(root,{...ctx,capture:true,pending:['dye','glass'],active:'glass'});
  assert.equal(loaded,undefined);
  inspect({ctx,url,root,sheet,nav,choose,listeners,exits:()=>exits});
 }finally{
  for(const [key,value] of Object.entries(original))if(value===undefined)delete globalThis[key];else globalThis[key]=value;
 }
}

test('The painted square opens all four doors before 3D loads and Escape respects dialogs',()=>{
 withVillage('/varda/?v=1&screen=town&battle=dye&back=chapters',({ctx,url,root,sheet,listeners,exits})=>{
  assert.match(root.innerHTML,/Back to Chapter select/);
  assert.equal(anchors(sheet.innerHTML).filter(a=>a.includes('data-shop=')).length,4);
  for(const name of ['market','tavern','workshop','jobs']){
   const door=target(sheet.innerHTML,'data-shop="'+name+'"');
   assert.equal(open(door).returnHref,url.pathname+url.search);
  }
  assert.equal(target(sheet.innerHTML,'cut primary'),ctx.link('battle','dye'));
  const escape={key:'Escape',target:{},preventDefault(){}};
  listeners.keydown({...escape,target:{closest:query=>query==='dialog[open]'}});
  listeners.keydown({...escape,repeat:true});
  assert.equal(exits(),0);
  listeners.keydown(escape);
  assert.equal(exits(),1);
 });
});

test('The tavern cycles through all recruits, keeps the displayed companion and requires an explicit hire',()=>{
 for(const v of ['1','2'])withVillage('/varda/?v='+v+'&screen=tavern&battle=feast&back=battle',({url,sheet,nav,choose})=>{
  assert.match(sheet.innerHTML,/Previous companion/);
  assert.match(sheet.innerHTML,/Next companion/);
  assert.match(sheet.innerHTML,/<h2>Lida Wick<\/h2>/);
  choose('browse','previous');
  assert.match(sheet.innerHTML,/<h2>Zora Pike<\/h2>/);
  assert.equal(url.searchParams.get('companion'),'scout');
  const contracts=target(sheet.innerHTML,'screen=contracts');
  assert.equal(open(contracts).returnHref,url.pathname+url.search);
  assert.equal(open(target(nav.innerHTML,'screen=town')).returnHref,url.pathname+url.search);
  for(const id of ['torch','marshal','archer','guard','healer','mage','smith','scout']){
   choose('browse','next');
   assert.equal(url.searchParams.get('companion'),id);
  }
 });
});

test('Going to a shop from the Royal Vestry preserves the live tab and item for the way back',()=>{
 withVillage('/varda/?v=2&screen=jobs&battle=dye&back=chapters',({url,sheet,nav,choose})=>{
  choose('tab','bag');
  assert.equal(url.hash,'#bag');
  const shop=target(sheet.innerHTML,'screen=market');
  assert.equal(open(shop).returnHref,url.pathname+url.search+url.hash);
  choose('tab','gear');
  choose('piece','hornblade');
  assert.equal(url.hash,'#gear-hornblade');
  const forge=target(sheet.innerHTML,'screen=workshop');
  assert.equal(address(forge).hash,'#hornblade');
  assert.equal(open(forge).returnHref,url.pathname+url.search+url.hash);
  assert.equal(open(target(nav.innerHTML,'screen=town')).returnHref,url.pathname+url.search+url.hash);
 });
});
