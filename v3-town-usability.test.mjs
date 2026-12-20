import test from 'node:test';
import assert from 'node:assert/strict';
import {travel,freshCompany,prefix,readProfile} from './dist/v2/acts/profile.mjs';
import {openCampaign} from './dist/varda/save.mjs';
import {townRoutes} from './dist/varda/town-routes.mjs';
import {waitingCompanion} from './dist/varda/town.mjs';
import {restoreCompany} from './dist/varda/gear.mjs';
import {vestry} from './dist/varda/town-vestry.mjs';
import {fieldParty} from './dist/lantern/village.mjs';
import {companions,changeTraveller} from './dist/lantern/companions.mjs';
import {preparePath,partyChoice} from './dist/lantern/journey.mjs';
import {fittingSeat} from './dist/lantern/kit-seats.mjs';
import {fieldBag,fittingFor} from './dist/lantern/jobs.mjs';
import {mountGems} from './dist/lantern/gems.mjs';
import {mountTreasury} from './dist/lantern/reliquary.mjs';
import {rewards} from './dist/v3/heroic/rewards.mjs';
import {nextPortrait} from './dist/shrine/village-party.mjs';
import {mount as exchange} from './dist/shrine/exchange.mjs';
import {offers} from './dist/lantern/economy.mjs';

function install(t,key,value){
 const prior=Object.getOwnPropertyDescriptor(globalThis,key);
 t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key]);
 Object.defineProperty(globalThis,key,{value,configurable:true});
}
function environment(t,path){
 const url=new URL(path,'https://game.test');
 install(t,'location',url);
 install(t,'document',{documentElement:{dataset:{campaign:'true'}}});
 return url;
}
const params=value=>new URLSearchParams(value);
const path=(a,b,q)=>preparePath(a,b,params(q));

// Exercise actual early town handlers. The history double restores the
// previous entry, including the selected companion on a Contracts detour.
test('Reedmarket and Loafbridge keep the chosen recruit on touch, Jobs, Contracts and Back',async t=>{
 const url=environment(t,'/v3/town/?battle=ford&back=map&view=paint');
 const data=new Map([[prefix+'profile',JSON.stringify({...freshCompany(),silver:400})]]);
 let writes=0;
 install(t,'localStorage',{getItem:k=>data.get(k)??null,setItem(k,v){data.set(k,v);writes++}});
 const listeners={},node={addEventListener(){},focus(){},contains(){return false},close(){},classList:{add(){},remove(){}}};
 const root={...node,addEventListener:(k,fn)=>listeners[k]=fn,querySelector:k=>k==='h1'?node:null};
 document.body={dataset:{},style:{setProperty(){}}};
 document.querySelector=k=>k==='#folio'?root:node;
 const click=dataset=>listeners.click({target:{closest:()=>({dataset})},preventDefault(){}});
 install(t,'addEventListener',(k,fn)=>listeners[k]=fn);
 install(t,'MutationObserver',class{disconnect(){}});
 install(t,'matchMedia',()=>({matches:false,addEventListener(){}}));
 const stack=[];
 install(t,'history',{
  replaceState(state,_,next){this.state=state;url.href=next},
  pushState(state,_,next){stack.push({state:this.state,href:url.href});this.replaceState(state,'',next)},
  back(){const {state,href}=stack.pop();this.replaceState(state,'',href);listeners.popstate({})}
 });
 const delay=globalThis.setTimeout;
 install(t,'setTimeout',(fn,ms)=>delay(fn,ms).unref());
 await import('./dist/v2/town/town.mjs?v3-recruit');
 for(const [battle,id] of [['ford','guard'],['scales','smith']]){
  url.search='?battle='+battle+'&back=map&view=paint';
  listeners.popstate({});
  const initial=url.href;
  click({act:'visit',val:'tavern'});click({act:'candidate',val:id});
  assert.match(root.innerHTML,/<details class="tavern-arts"><summary>[^]*?Focus<\/b><br>[^<]+/);
  const tavern=url.href;
  assert.equal(url.searchParams.get('companion'),id);
  const jobs=new URL(travel().jobs,url);
  assert.equal(jobs.searchParams.get('companion'),id);
  url.href=jobs;
  assert.equal(new URL(travel().back,url).searchParams.get('companion'),id);
  url.href=tavern;
  if(battle==='scales'){
   click({screen:'contracts'});click({screen:'back'});
   assert.equal(url.href,tavern);
  }
  const old=writes;
  click({act:'hire',val:id});
  assert.equal(writes,old+1);
  assert.ok(readProfile().roster.includes(id));
  assert.deepEqual(readProfile().party,['archer','mage']);
  click({screen:'back'});
  assert.equal(url.href,initial);
  assert.equal(stack.length,0);
 }
 url.search='?battle=ford&screen=tavern&companion=invalid';
 assert.doesNotMatch(travel().jobs,/companion/);
 document.documentElement.dataset.campaign='false';
 url.href='https://game.test/v2/town/?battle=ford&screen=tavern&companion=guard';
 assert.doesNotMatch(travel().jobs,/companion/);
});

test('Varda offers an available reserve for an open place and retains it through a shop detour',t=>{
 const url=environment(t,'/v3/varda/?v=3&screen=town&battle=feast&back=atlas');
 const open=href=>{
  url.href=new URL(href,url);
  const ctx=openCampaign(url.search,{getItem(){return null},setItem(){assert.fail('Browsing spent silver')}});
  return townRoutes(ctx,url.search,()=>url.searchParams.get('companion')||'');
 };
 const id=waitingCompanion({party:['torch'],roster:['torch','mage']});
 assert.equal(id,'mage');
 for(const {recruit} of companions)assert.notEqual(waitingCompanion({party:[recruit],roster:[recruit]}),recruit);
 const town=url.pathname+url.search;
 const tavern=open(town).link('tavern','feast',{companion:id});
 const shop=open(tavern).link('market');
 assert.equal(open(shop).returnHref,tavern);
 assert.equal(open(tavern).returnHref,town);
 assert.match(open(town).returnHref,/^\/v3\/varda\/\?v=3&screen=atlas/);
});

test('Chalk Hollow and Ferry Steps link only active companions to their actual equipment places',t=>{
 const url=environment(t,'/v3/lantern/');
 const roster=companions.map(c=>c.recruit);
 for(const id of ['quarry','rampart'])for(const code of roster){
  const first=roster.find(c=>c!==code);
  const profile={travellers:roster,fielded:[first,code],cleared:[]};
  const origin={back:'battle',returnBattle:id,panel:'party',companion:code};
  const relics=path('village','relics',origin),gems=path('relics','gems',relics);
  assert.deepEqual(path('relics','back',path('gems','relics',gems)),origin);
  assert.deepEqual(path('gems','back',path('village','gems',origin)),origin);
  url.search=params(gems);
  const row=fieldParty(profile,code);
  for(const name of ['gems','relics'])assert.ok(row.includes('data-op="route" data-key="'+name+'"'));
  assert.equal(fittingSeat(profile),'sela');
  assert.equal(fittingSeat(changeTraveller(profile,'switch').next),'ivo');
  const reserve=changeTraveller(profile,'bench',code).next;
  assert.equal(fittingSeat(reserve),'mara');
  assert.doesNotMatch(fieldParty(reserve,code),/vh-fittings/);
 }
 assert.equal(partyChoice('constructor'),'');
 assert.deepEqual(path('village','gems',{panel:'camp',companion:'smith'}),{back:'village',panel:'camp'});
 assert.deepEqual(path('village','gems',{panel:'party',companion:'../x'}),{back:'village',panel:'party'});
 document.documentElement.dataset.campaign='false';
 assert.deepEqual(path('village','gems',{panel:'party',companion:'smith'}),{back:'village',panel:'party'});
 assert.doesNotMatch(fieldParty({},'archer'),/vh-fittings/);
});

test('The inn follows the visible portrait rows after rotation and leaves Alt-Left alone',()=>{
 const parentElement={children:[]};
 const cards=parentElement.children=companions.map(({recruit},i)=>({
  dataset:{op:'inspect',key:recruit},parentElement,offsetTop:i<4?0:85,closest(){return this}
 }));
 const go=(key,target,altKey=false)=>nextPortrait({key,target,altKey,preventDefault(){}},'.vh-candidates button');
 assert.equal(go('ArrowDown',cards[0]),cards[4]);
 cards.forEach((card,i)=>card.offsetTop=60*Math.floor(i/2));
 assert.equal(go('ArrowDown',cards[0]),cards[2]);
 assert.equal(go('End',cards[0]),cards[7]);
 assert.equal(go('ArrowLeft',cards[7],true),undefined);
});

test('Late jobs restore the same skill, gear or Kit through the Jeweller and Reliquary',t=>{
 const url=environment(t,'/v3/lantern/');
 const training=restoreCompany({}),book={profile:{training,cleared:[]}};
 for(const [act,id] of [[4,'quarry'],[5,'rampart']]){
  const travel={back:'village',via:'ending',returnBattle:id};
  const fitting=fittingFor({book,act,returnTo:'village',returnHref:'village',preparation:screen=>
   '/v3/lantern/?screen='+screen+'&'+params(path('jobs',screen,travel))});
  for(const start of ['skills-warden','job-cantor','gear-'+training.shield,'bag']){
   const outbound=new URL(fitting.link('relics',start),url).searchParams;
   const gems=path('relics','gems',outbound);
   const returned=path('relics','jobs',path('gems','relics',gems));
   assert.deepEqual(returned,{...travel,fitting:start});
   const shelf=vestry({fitting,start:returned.fitting,link:fitting.link,press:(a,b,c)=>c,go:(href,label)=>href+label});
   const markup=shelf.render(training);
   assert.equal(shelf.fragment(),start);
   if(start==='skills-warden')assert.match(markup,/Need \d+ more JP/);
   if(start==='bag')assert.match(markup,/fitting=bag/);
   assert.deepEqual(path('jobs','back',returned),{back:'ending',returnBattle:id});
  }
 }
 assert.deepEqual(path('gems','jobs',{back:'jobs',fitting:'job-<script>'}),{});
 document.documentElement.dataset.campaign='false';
 assert.deepEqual(path('gems','jobs',{back:'jobs',fitting:'skills-warden'}),{});
});

test('Kit and the selected ally’s live Jeweller preview include Heroic bonuses in V3 only',t=>{
 const url=environment(t,'/v3/lantern/?panel=party&companion=marshal');
 const set={weapon:'daybreak',armour:'daybreak',gem:'daybreak'};
 const profile={cleared:[],travellers:['mage','marshal'],fielded:['mage','marshal'],heroic:{gear:{sela:set},cleared:['daybreak']}};
 const copy=structuredClone(profile);
 let click;
 const work={querySelector:()=>({focus(){}})};
 const dialog={setAttribute(){},addEventListener(name,fn){if(name==='click')click=fn},querySelector:()=>work,showModal(){}};
 const root={ownerDocument:{createElement:()=>dialog},append(){}};
 const choose=gem=>click({target:{closest:()=>({dataset:{gem}})}});
 const open=()=>mountGems(root,{profile,returnTo:'village',onChange(){assert.fail('Preview fitted a gem')}});
 open();
 assert.match(work.innerHTML,/data-gem="sela"[^>]+aria-pressed="true"/);
 choose('fire1');
 assert.match(work.innerHTML,/Neutral<\/small>25 → <b[^>]*>35<\/b>/);
 choose('armor');
 assert.match(work.innerHTML,/Fire hit<\/small>16 → <b[^>]*>6<\/b>/);
 for(const slot of ['weapon','armour','gem'])assert.ok(fieldBag(profile).includes(rewards('daybreak')[slot]));
 const panel={},screen={addEventListener(){},querySelector:()=>panel};
 mountTreasury({querySelector:()=>screen},{profile,edition:2,id:'quarry',returnTo:'village'});
 assert.match(panel.innerHTML,/data-rq="hero"[^>]*aria-pressed="true"[^>]*data-key="sela"/);
 assert.deepEqual(profile,copy);
 // Removal may be requested while previewing another, locked stone.
 for(const onChange of [()=>false,()=>{throw new Error('Storage unavailable')}]){
  mountGems(root,{profile,loadout:{sela:{weapon:'fire1'}},onChange});
  choose('ice2');choose('remove');
  assert.match(work.innerHTML,/Could not save this change/);
  assert.match(work.innerHTML,/data-gem="weapon" aria-label="Weapon, Lamp Garnet"/);
 }
 document.documentElement.dataset.campaign='false';
 open();choose('sela');choose('fire1');
 assert.match(work.innerHTML,/Neutral<\/small>20 → <b[^>]*>30<\/b>/);
 assert.doesNotMatch(fieldBag(profile),/Heroic/);
 assert.equal(url.searchParams.get('companion'),'marshal');
});

// Minimal stock list and form controls for the same remount as Back from a receipt.
test('A receipt round trip keeps the stock filter, quantity and scroll but rechecks the purse',()=>{
 const nodes=new Map();
 function control(){
  return {value:'',scrollTop:0,contains:()=>false,getBoundingClientRect:()=>({top:0,bottom:0}),
   setAttribute(key,value){this[key]=value},addEventListener(){},querySelector:()=>null,remove(){}};
 }
 const find=key=>{if(!nodes.has(key))nodes.set(key,control());return nodes.get(key)};
 const root={...control(),querySelector:find};
 const ownerDocument={querySelectorAll:()=>[],head:{append(){}},createElement:()=>root};
 const container={ownerDocument,replaceChildren(){}};
 find('.xc-list').children=[control(),control()];
 const read=()=>offers({silver:100},4),trade=()=>assert.fail('Preview submitted a purchase');
 const initial={filter:'ready',search:'flask',scroll:23};
 const counter=exchange(container,{selected:'flask',quantity:2,read,trade,view:initial});
 assert.equal(find('[data-x="confirm"]').textContent,'Buy for 32 silver');
 assert.deepEqual(counter.view(),initial);
 const view=counter.view();
 counter.destroy();
 nodes.clear();find('.xc-list').children=[control(),control()];
 exchange(container,{selected:'flask',quantity:2,read:()=>offers({silver:18},4),trade,view});
 assert.ok(find('[data-x="confirm"]').disabled);
 assert.equal(find('[data-x="ready"]')['aria-pressed'],'true');
});
