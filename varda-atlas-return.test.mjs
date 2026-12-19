import test from 'node:test';
import assert from 'node:assert/strict';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {page} from './dist/varda/hud-pages.mjs';
import {createHud} from './dist/varda/hud.mjs';
import {board} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {chapters,story} from './dist/varda/story.mjs';
import {markup as atlas,mount} from './dist/varda/atlas.mjs';
import {markup as book} from './dist/varda/book.mjs';
import {townRoutes} from './dist/varda/town-routes.mjs';
import {mount as records} from './dist/varda/records.mjs';

const url=href=>new URL(href,'https://game.test');
const links=html=>[...html.matchAll(/<a\b[^>]+>/g)].map(([a])=>({
 tag:a,href:a.match(/href="([^"]+)"/)[1].replaceAll('&amp;','&')
}));
const marked=(html,name)=>links(html).find(({tag})=>tag.includes('data-page-link="'+name+'"'))?.href;
const door=(html,screen)=>links(html).find(({href})=>url(href).searchParams.get('screen')===screen)?.href;
const back=html=>links(html)[0].href;

function campaign(v){
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,value)=>store.set(k,value)};
 const open=href=>openCampaign(url(href).search,storage);
 const town=href=>townRoutes(open(href),url(href).search);
 function battle(id){
  const ctx=open('/varda/?v='+v+'&screen=battle&battle='+id),map=board(id),api=rules(map,v),log=journal(ctx,api);
  let state=log.restore();
  function order(key){
   const tile=api.targets(state,key)[0],next=api.apply(state,key,tile);
   assert.ok(next.ok&&log.record(key,tile,next.state,next.events));
   state=next.state;
  }
  const route=(result='',key='menu')=>door(page(key,{state:{...state,result}},ctx,map,api),'atlas');
  return {ctx,map,api,order,route,get state(){return state}};
 }
 return {open,town,battle,snapshot:()=>storage.getItem('fallow.varda.'+v)};
}

function install(values){
 const old=Object.fromEntries(Object.keys(values).map(key=>[key,globalThis[key]]));
 Object.assign(globalThis,values);
 return ()=>{for(const [key,value] of Object.entries(old))if(value===undefined)delete globalThis[key];else globalThis[key]=value};
}

function heading({ctx,map,api,state}){
 const top={querySelectorAll:()=>[]};
 const node={querySelector:()=>({}),insertAdjacentHTML(){},addEventListener(){},classList:{toggle(){}}};
 const restore=install({document:{querySelector:key=>key==='#top'?top:node}});
 try{
  createHud(()=>{},ctx,map,api).render({state,mode:'arts'});
  return links(top.innerHTML).map(({href})=>href).filter(href=>url(href).searchParams.get('screen')==='atlas');
 }finally{restore()}
}

function archive(href,ctx,slot){
 let go,loaded;
 const modal={querySelector:()=>({}),showModal(){this.returnValue='yes';this.onclose()}};
 const root={querySelector:k=>k==='dialog'?modal:{focus(){}},addEventListener:(_,fn)=>go=fn};
 const restore=install({location:{search:url(href).search,replace:target=>loaded=target},document:{addEventListener(){}}});
 try{
  records(root,ctx);
  if(slot)go({target:{closest:()=>({dataset:{slot}})}});
  return {header:back(root.innerHTML),loaded};
 }finally{restore()}
}

for(const v of ['1','2']){
 test('V'+v+' both header links and the battle menu return to a fresh field without turning Enter into Resume',()=>{
  const {open,battle,snapshot}=campaign(v);
  for(const {id,contract} of chapters){
   const fight=battle(id),ctx=fight.ctx,href=fight.route();
   assert.deepEqual(heading(fight),[href,href]);
   const map=open(href),html=atlas(map);
   assert.equal(back(html),ctx.link('battle'));
   assert.match(html,/aria-label="Return to battle"/);
   if(!contract)assert.equal(marked(html,'battle'),ctx.link('opening'));
   const main=open(map.link('atlas','feast'));
   assert.equal(back(atlas(main)),ctx.link('battle'));
   assert.equal(marked(atlas(main),'battle'),ctx.link('opening','feast'));
   assert.equal(back(atlas(open(fight.route('loss')))),ctx.menu);
  }
  assert.equal(snapshot(),null);
 });

 test('V'+v+' changing pins and shopping preserves the initial encounter, even with multiple journals',()=>{
  const {open,battle,town,snapshot}=campaign(v);
  const a=battle('witness'),ctx=a.ctx;
  a.order('move');a.order('undo');
  const first=atlas(open(a.route()));
  assert.equal(marked(first,'battle'),ctx.link('opening'));
  assert.equal(back(first),ctx.link('battle'));
  a.order('move');
  assert.equal(marked(atlas(open(a.route())),'battle'),ctx.link('battle'));
  const b=battle('feast');
  b.order('move');
  const expected=snapshot(),map=open(a.route());
  assert.equal(map.active,'feast');
  const changed=map.link('atlas','feast'),html=atlas(open(changed));
  assert.equal(back(html),ctx.link('battle'));
  assert.equal(marked(html,'battle'),b.ctx.link('battle'));
  for(const name of ['jobs','town','tavern','contracts']){
   const visit=marked(html,name),shop=town(visit);
   assert.equal(shop.returnHref,changed);
   assert.equal(town(shop.link('market')).returnHref,visit);
   assert.equal(shop.link('atlas'),changed);
   assert.equal(back(atlas(open(shop.returnHref))),ctx.link('battle'));
   assert.equal(shop.link('opening','dye'),ctx.link('opening','dye'));
  }
  const diary=open(marked(html,'diary')),leaf=book(diary);
  assert.equal(back(leaf),changed);
  const preview=open(marked(leaf,'opening'));
  assert.equal(back(book(preview)),marked(html,'diary'));
  assert.equal(back(book(open(marked(html,'opening')))),changed);
  for(const name of ['save','load']){
   const href=marked(html,name),dest=open(href);
   assert.equal(archive(href,dest,name==='save'?'1':undefined).header,changed);
   assert.equal(dest.slot('1').active,'witness');
  }
  assert.deepEqual(battle('witness').state,a.state);
  assert.deepEqual(battle('feast').state,b.state);
  assert.equal(snapshot(),expected);
  const load=marked(html,'load');
  assert.equal(archive(load,open(load),'import').loaded,ctx.link('atlas','feast'));
 });

 test('V'+v+' a pending ending survives map visits and previews, then expires when watched',()=>{
  const {open,battle,town,snapshot}=campaign(v);
  const fight=battle('feast'),ctx=fight.ctx;
  assert.ok(ctx.writeBattle(null,{...ctx.profile,varda:['feast']},true));
  const ending=ctx.link('closing'),saved=snapshot();
  const result=fight.route('win','conclusion'),menu=fight.route('win');
  assert.equal(open(result).id,'witness');
  assert.equal(open(result).from,'feast');
  assert.equal(marked(atlas(open(result)),'battle'),ctx.link('opening','witness'));
  const selected=open(menu).link('atlas','witness');
  for(const href of [menu,result,selected]){
   const html=atlas(open(href));
   assert.equal(back(html),ending);
   assert.match(html,/aria-label="Return to ending"/);
   const visit=town(marked(html,'jobs'));
   assert.equal(back(atlas(open(visit.returnHref))),ending);
  }
  const replay=open(marked(atlas(open(menu)),'closing'));
  assert.equal(replay.finishEnding(),false);
  assert.equal(back(book(replay)),menu);
  assert.equal(snapshot(),saved);
  assert.equal(open(ending).finishEnding(),true);
  for(const href of [menu,result,selected])assert.equal(back(atlas(open(href))),ctx.menu);
 });

 test('V'+v+' title, chapter select and malformed or unearned return destinations stay isolated',()=>{
  const {open,battle}=campaign(v),{ctx}=battle('dye');
  const map=ctx.link('atlas');
  for(const suffix of ['','&back=battle','&back=battle&origin=__proto__','&back=battle&origin=https://bad.test','&back=closing&origin=dye']){
   const read=open(map+suffix);
   assert.equal(back(atlas(read)),ctx.menu);
   assert.equal(read.link('atlas'),map);
  }
  const shelf=open(map+'&back=chapters');
  assert.equal(back(atlas(shelf)),v==='1'?'/crown.html?screen=chapters&chapter=dye':'/v2/acts/#dye');
 });
}

// Exercise the real atlas listeners while the map is offscreen. With all
// districts discovered the fog painter does not need a browser canvas.
test('Atlas click, arrow keys and Escape keep the field through pin changes and a reload',async()=>{
 const events={},dialog={open:false};
 const on=(key,fn)=>events[key]=fn;
 const paint={createRadialGradient:()=>({addColorStop(){}}),drawImage(){},fillRect(){},getImageData:()=>({data:[]})};
 const element=()=>({style:{},setAttribute(){},addEventListener:on,after(){},querySelectorAll:()=>[],
  getContext:()=>paint,decode:()=>Promise.resolve()});
 const world={addEventListener:on,append(node){node.parentElement=this},insertBefore(){},querySelector:()=>null};
 const doc={querySelector:q=>q==='#world'?world:null,createElement:element,createElementNS:element,fonts:{},
  body:{dataset:{},classList:{contains:()=>false,toggle(){}}}};
 const root={addEventListener:on,querySelector:q=>q==='#vm-menu'?dialog:null};
 const exits=[];
 let current;
 const restore=install({document:doc,window:{addEventListener:on},matchMedia:()=>({matches:false,addEventListener(){}}),
  cancelAnimationFrame(){},history:{replaceState:(_,title,href)=>current=href},location:{assign:href=>exits.push(href)}});
 const key=(key,extra)=>events.keydown({key,preventDefault(){},...extra});
 try{
  for(const v of ['1','2']){
   const {open,battle}=campaign(v);
   const fight=battle('feast'),ctx=fight.ctx;
   const visit=href=>mount(root,{...open(href),wins:story.map(c=>c.id)});
   const leave=await visit(fight.route());
   events.click({target:{closest:()=>({dataset:{act:'site',anchor:'witness'}})}});
   assert.equal(open(current).id,'witness');
   assert.equal(back(root.innerHTML),ctx.link('battle'));
   key('ArrowRight');
   assert.equal(open(current).id,'dye');
   leave();
   const close=await visit(current);
   assert.equal(doc.body.dataset.chapter,'dye');
   dialog.open=true;key('Escape');dialog.open=false;
   for(const flag of ['ctrlKey','metaKey','altKey','repeat','defaultPrevented'])key('Escape',{[flag]:true});
   assert.deepEqual(exits,[]);
   key('Escape');
   assert.deepEqual(exits.splice(0),[ctx.link('battle')]);
   assert.equal(back(root.innerHTML),ctx.link('battle'));
   close();
  }
 }finally{restore()}
});
