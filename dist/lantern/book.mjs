import {byId,chapters} from './story.mjs';
import {battleWeather} from '../v3/weather.mjs';
import {replayCast} from '../v3/summons/targeting.mjs';
import {haul} from './plunder.mjs';
import {recordHard} from '../trials/record.mjs';
import {campaign3,isV4} from '../v3/routes.mjs';
import {lord} from '../v3/heroic/legend.mjs';
import {normalizeRewards} from '../v3/heroic/rewards.mjs';
import {wins,journey,release,keyFor,validOrder,validOrders} from './progress.mjs';
import {normalize} from './gems-core.mjs';
import {previous,relics} from './honours.mjs';
import {unit,arms} from './roster.mjs';
import {travellers,fielded} from './companions.mjs';
import {inventory,purseFor} from './economy.mjs';
import {callers} from '../v4/company/summons.mjs';
import {forge,learn,setFinal} from '../v4/company/progress.mjs';
import {train,equip} from '../varda/gear.mjs';
import {openCampaign} from '../varda/save.mjs';
import {verifiedTraining,inheritTraining,settleTraining} from './training.mjs';

const valid=id=>!!byId(id);
const prior=data=>previous.filter(x=>data?.includes?.(x.order)).map(x=>x.order);
const dictionary=v=>v&&typeof v==='object'&&!Array.isArray(v);
const locations=new Set(['map','village','jobs','gems','relics','prelude','scene','battle','ending','epilogue']);
const decode=data=>{try{return JSON.parse(data)}catch{return null}};
const merge=(a,b)=>[...new Set([...a,...b])];
function cleanProfile(p={}){
 const cleared=wins(p.cleared),reached=wins(merge(wins(p.reached),cleared));
 const gear={cleared,reached,prior:prior(p.prior),relics:relics({...p,cleared}),gems:normalize(p.gems,cleared)};
 if(p.callers)gear.callers=callers(p.callers);
 if(p.haul)gear.haul=haul(p.haul);
 if(dictionary(p.heroic)){
  const earned=wins(p.heroic.cleared).filter(id=>cleared.includes(id)&&lord(id));
  gear.heroic=normalizeRewards({cleared:earned,gear:p.heroic.gear});
 }
 // Absence selects the original rules for an unfinished pre-training battle.
 // Only the live profile is seeded when a book or manual slot is opened.
 if(Object.hasOwn(p,'training'))gear.training=verifiedTraining(p.training);
 if(Array.isArray(p.travellers))gear.travellers=travellers(p);
 if(Array.isArray(p.fielded))gear.fielded=fielded(p);
 const old=p.pursuit??{};
 const broken=which=>arms.filter(key=>Array.isArray(old[which])&&old[which].includes(key));
 return {...gear,...inventory(p),pursuit:{
  phoenix:cleared.includes('firebird'),
  rampart:cleared.includes('rampart')?broken('rampart'):[],
  seedvault:cleared.includes('seedvault')?broken('seedvault'):[],
  rescued:cleared.includes('seedvault')?Math.min(2,Math.max(0,old.rescued|0)):0
 }};
}
// A rewind of the bridge can never remove a crew rescued at the vault.
// Save separate damage for each phase so a broken arm cannot travel backwards.
export function formation(profile,id,edition){
 const p=cleanProfile(profile),traces=p.pursuit;
 // Shared V2 and V3 slots retain the prizes. A fresh V2 deployment
 // leaves them at home. A recorded one keeps the rules it started with.
 if(edition!=null&&(String(edition)==='1'||!campaign3()))delete p.heroic;
 // New orders are additive. Old logs may resume in V4, and once
 // recorded their actions must still replay in the shared save.
 if(isV4()||edition==null&&profile.fieldArts===true)p.fieldArts=true;
 const broken=id==='daybreak'?traces.seedvault:id==='seedvault'?traces.rampart:[];
 // A recorded formation freezes its own initiative rules. Untagged orders
 // in a legacy V1 save still replay against their original alternating queue.
 if(String(edition)==='1'||(edition==null&&profile.turnOrder==='party'))p.turnOrder='party';
 return battleWeather({...p,pursuit:{...traces,broken}},edition==null?profile:undefined);
}
export function award(profile,s){
 if(s.result!=='win'||!valid(s.id))return profile;
 const p=cleanProfile(profile),pursuit=p.pursuit;
 if(s.heroic){
  if(!lord(s.id)||!p.cleared.includes(s.id))return profile;
  const heroic=p.heroic||normalizeRewards({});
  return {...p,heroic:{...heroic,cleared:merge(heroic.cleared,[s.id])}};
 }
 if(s.id==='rampart'||s.id==='seedvault'){
  pursuit[s.id]=merge(pursuit[s.id],arms.filter(key=>unit(s,key)?.hp===0));
  if(s.id==='seedvault')pursuit.rescued=Math.max(pursuit.rescued,s.evacuated||0);
 }
 if(s.loot&&p.training){
  p.haul={...p.haul};
  for(const [key,n] of Object.entries(haul(s.loot))){
   p.haul[key]=Math.min(Number.MAX_SAFE_INTEGER,(p.haul[key]||0)+n);
   p.training.materials[key]=Math.min(Number.MAX_SAFE_INTEGER,p.training.materials[key]+n);
  }
 }
 const silver=Math.min(Number.MAX_SAFE_INTEGER,p.silver+(s.loot?.silver===12?12:0)+purseFor(s.id,p.cleared.includes(s.id)));
 return cleanProfile({...p,silver,cleared:[...p.cleared,s.id],pursuit});
}
function normalizeBook(data,v){
 if(!journey(data)||String(data.edition)!==String(v)||!dictionary(data.profile)||!dictionary(data.battles))return null;
 const battles={};
 for(const [id,b] of Object.entries(data.battles)){
  if(!valid(id)||!dictionary(b?.formation)||!validOrders(b.orders))return null;
  battles[id]={formation:formation(b.formation,id),orders:b.orders.map(([order,to])=>[order,to])};
 }
 const profile=cleanProfile(data.profile),active=valid(data.active)?data.active:'';
 const ending=data.ending===active&&profile.cleared.includes(active)&&!battles[active]?active:'';
 const screen=active&&locations.has(data.screen)?data.screen:'';
 const extra={};
 // A trip to the chapter shelf can replace the display bookmark before
 // One More Line concludes. Keep its handoff to the optional finale.
 if(v===2&&profile.cleared.includes('daybreak')&&(data.pendingCoda===true||
    active==='daybreak'&&screen==='epilogue'&&!ending))extra.pendingCoda=true;
 if(v===2&&dictionary(data.heroic)){
  const h=data.heroic,records={},eligible=id=>lord(id)&&profile.cleared.includes(id);
  for(const [id,b] of Object.entries(dictionary(h.battles)?h.battles:{})){
   if(!eligible(id)||!dictionary(b?.formation)||!validOrders(b.orders))continue;
   records[id]={formation:formation(b.formation,id),orders:b.orders.map(([name,to])=>[name,to])};
  }
  const focus=eligible(h.active)?h.active:'';
  const due=focus&&focus===h.ending&&profile.heroic?.cleared.includes(focus)&&!records[focus]?focus:'';
  extra.heroic={active:focus,ending:due,battles:records,current:!!focus&&h.current===true,
   screen:due?'ending':focus&&records[focus]?'battle':focus&&h.screen==='scene'?'scene':'map'};
 }
 return {version:release,edition:v,profile,battles,active,ending,screen,...extra,
  updated:Number.isSafeInteger(data.updated)?data.updated:0,revision:Number.isSafeInteger(data.revision)?data.revision:0};
}
export function restore(record,rules){
 if(!record)return null;
 let s=rules.start(battleWeather(record.formation,record.formation));
 const field=record.formation.dungeon;
 let legacy=field?.diorama==='bloom'&&field.rescueOrders;
 if(Number.isInteger(legacy)&&legacy>0&&legacy<=record.orders.length)s.replayRescue={};
 for(const [order,to] of record.orders){
  const a=replayCast(rules,s,order,to);
  if(!a.ok||a.state.result)return null;
  s=a.state;
  if(s.replayRescue&&--legacy===0)delete s.replayRescue;
 }
 return s;
}
export function openBook(edition,{memory,inherited=[],training,readonly=false,heroic=false}={}){
 const v=String(edition)==='1'?1:2,key=keyFor(v);
 const special=v===2&&heroic===true;
 const store=()=>memory??globalThis.localStorage;
 let available=true;
 function read(k){try{return store().getItem(k)}catch{available=false;return null}}
 let last=read(key);
 const check=data=>normalizeBook(decode(data),v);
 function inherit(data,firstFitting=false){
  const p=data.profile;
  if(firstFitting&&training?.gems)p.gems=normalize(training.gems);
  p.prior=merge(p.prior,prior(inherited));
  // A visit to an earlier town can add a recruit to the travelling party.
  // Preserve a deliberate bench or swap and never change a held formation.
  const first=!Array.isArray(p.travellers);
  const coming=travellers({travellers:training?.roster});
  p.travellers=merge(travellers(p),coming);
  // A map or story preview leaves the first deployment open to changes
  // made back in Varda. A local fitting or battle fixes the lineup.
  if((firstFitting||first&&!Array.isArray(p.fielded))&&Array.isArray(training?.party)&&coming.length)
   p.fielded=fielded({...p,fielded:training.party});
  else p.fielded=fielded(p);
  p.training=inheritTraining(p.training,training,p.cleared,firstFitting,p.haul);
  return data;
 }
 // Starting a chapter film records a discovery before the first fitting.
 // Keep this provenance on the autosave only, until any other write.
 const saved=decode(last),initial=normalizeBook(saved,v);
 let filmOnly=!initial||saved.filmOnly===true&&!initial.profile.cleared.length&&!Object.keys(initial.battles).length;
 let book=inherit(initial||{version:release,edition:v,profile:cleanProfile(),battles:{},active:'',ending:'',screen:'',updated:0,revision:0},filmOnly);
 const unlocked=id=>!!lord(id)&&book.profile.cleared.includes(id);
 const branch=()=>special?book.heroic||{active:'',ending:'',screen:'',battles:{}}:book;
 function bookmark(changes){
  if(special)return {...book,heroic:{...branch(),...changes,current:true}};
  if(book.heroic?.current)return {...book,...changes,heroic:{...book.heroic,current:false}};
  return {...book,...changes};
 }
 function commit(next,keep=false,film=false){
  const record=normalizeBook({...next,updated:Date.now(),revision:book.revision+1},v);
  if(!record)return false;
  if(readonly){book=record;return true}
  try{
   const saved=read(key);
   if(available&&saved!==last)return false;
   if(!available)throw Error('Storage unavailable');
   const value=JSON.stringify(film&&filmOnly?{...record,filmOnly:true}:record);
   store().setItem(key,value);last=value;book=record;filmOnly=film&&filmOnly;return true;
  }catch{
   // A failed autosave must not end combat. Keep the live order history
   // available to export to a slot, without overwriting the other tab.
   if(keep){book=record;filmOnly=film&&filmOnly}
   return false;
  }
 }
 function seen(id){
  if(!valid(id))return false;
  if(book.profile.reached.includes(id))return true;
  return commit({...book,profile:{...book.profile,reached:[...book.profile.reached,id]}},true,true);
 }
 function visit(screen,id){
  if(!locations.has(screen)||!valid(id))return false;
  if(special&&(!unlocked(id)||!['scene','battle','ending'].includes(screen)))return false;
  // Returning from another tab, viewing a replay, or reloading a saved
  // page must not steal Continue or dismiss a pending victory.
  const at=branch();
  if(readonly||at.ending||at.active===id&&at.screen===screen&&(!book.heroic||book.heroic.current===special))return true;
  if(screen==='ending'||screen==='epilogue'&&(id!=='daybreak'||!book.profile.cleared.includes(id)))return false;
  return commit(bookmark({active:id,screen}),true,true);
 }
 function finish(id){
  if(branch().ending!==id)return true;
  if(special)return commit({...book,heroic:{...branch(),ending:'',screen:'map',current:false}},true);
  const c=byId(id);
  return commit({...book,active:c.next||id,ending:'',
   screen:c.contract?'village':id==='daybreak'?'epilogue':'map'},true);
 }
 function finishCoda(){
  if(readonly||special||!book.pendingCoda||book.ending)return false;
  return commit({...book,pendingCoda:false,active:'daybreak',screen:'map'},true);
 }
 function checkpoint(id,start,orders,s){
  if(!valid(id)||s?.id!==id||!Array.isArray(orders)||!dictionary(start))return false;
  if(!!s.heroic!==special||special&&(!unlocked(id)||book.ending||branch().ending&&branch().ending!==id))return false;
  // The last order may be delivered twice before the victory film opens.
  // A settled battle stays closed after the film or a reload, including
  // a loss. Only a new deployment can open a paid rematch.
  const held=branch().battles[id];
  if(s.result&&s.result!=='win'&&s.result!=='loss')return false;
  if(s.result&&!held&&(special||s.result!=='win'||book.profile.cleared.includes(id)))return true;
  // A stale final order must not cash in a different deployment. Only
  // the next committed move can settle the stored order history.
  if(s.result&&held&&(orders.length!==held.orders.length+1||!validOrder(orders.at(-1))||
   held.orders.some(([name,to],i)=>orders[i]?.[0]!==name||orders[i]?.[1]!==to)))return false;
  const battles={...branch().battles};
  if(s.result)delete battles[id];
  else{
   const deployment=held&&orders.length?held.formation:{...start,training:book.profile.training};
   battles[id]={formation:deployment,orders};
  }
  const profile=award({...book.profile,reached:[...book.profile.reached,id]},s);
  if(s.result&&held&&!special)profile.training=settleTraining(profile.training,held.formation,s.result);
  const ending=s.result==='win'?id:'';
  const saved=commit({...bookmark({battles,active:id,ending,screen:ending?'ending':s.result?'map':'battle'}),profile},true);
  if(saved&&ending&&s.hard&&!special&&!readonly)recordHard('lantern',id,memory);
  return saved;
 }
 const safe=i=>Number.isInteger(i)&&i>=0&&i<4;
 const slot=i=>key+'.slot.'+(i+1);
 const slots=()=>[0,1,2,3].map(i=>check(read(slot(i))));
 function save(i,which){
  if(!safe(i)||readonly)return false;
  try{
   // A selected map pin is only a preview while the victory film is due.
   const active=book.ending||(valid(which)&&!book.heroic?.current?which:book.active);
   store().setItem(slot(i),JSON.stringify({...book,active,screen:book.active===active?book.screen:'',
    ending:book.ending===active?active:'',updated:Date.now()}));return true;
  }catch{return false}
 }
 function load(i){
  if(!safe(i)||readonly)return false;
  const data=check(read(slot(i)));
  return !!data&&commit(inherit(data));
 }
 function change(action,...args){
  const p=book.profile,next=action(p.training,...args);
  return next!==p.training&&commit({...book,profile:{...p,training:next}});
 }
 function write(profile){
  if(!dictionary(profile))return false;
  // A second tab may have paid for this recruit in any earlier inn
  // since the confirmation opened. Camp specialists have a separate list.
  if(profile.silver<book.profile.silver&&Array.isArray(profile.travellers)){
   const current=travellers(book.profile);
   const hires=travellers(profile).filter(id=>!current.includes(id));
   if(hires.length){
    const {roster}=openCampaign('?v='+v,memory).profile;
    if(hires.some(id=>roster.includes(id)))return false;
   }
  }
  return commit({...book,profile:{...profile,training:book.profile.training}});
 }
 return {seen,visit,checkpoint,save,load,slots,finish,finishCoda,write,
  setFinal:key=>change(setFinal,key),forge:(mode,i)=>change(forge,mode,i),learn:(b,i,school)=>change(learn,b,i,school),
  train:id=>change(train,id),equip:(slot,id)=>change(equip,slot,id),
  get profile(){return book.profile},
  get raw(){return book},get current(){return special?{...book,...branch()}:book},
  get active(){return branch().active||book.active||chapters.find(c=>!book.profile.cleared.includes(c.id))?.id||'daybreak'}};
}
