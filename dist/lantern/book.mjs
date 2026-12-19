import {byId,chapters} from './story.mjs';
import {wins,journey,release,keyFor} from './progress.mjs';
import {normalize} from './gems-core.mjs';
import {previous,relics} from './honours.mjs';
import {unit,arms} from './roster.mjs';
import {inventory,purseFor} from './economy.mjs';

const valid=id=>!!byId(id);
const prior=data=>previous.filter(x=>data?.includes?.(x.order)).map(x=>x.order);
const dictionary=v=>v&&typeof v==='object'&&!Array.isArray(v);
const decode=data=>{try{return JSON.parse(data)}catch{return null}};
const merge=(a,b)=>[...new Set([...a,...b])];
function cleanProfile(p={}){
 const cleared=wins(p.cleared),reached=wins(merge(wins(p.reached),cleared));
 const gear={cleared,reached,prior:prior(p.prior),relics:relics({...p,cleared}),gems:normalize(p.gems,cleared)};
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
export function formation(profile,id){
 const p=cleanProfile(profile),traces=p.pursuit;
 const broken=id==='daybreak'?traces.seedvault:id==='seedvault'?traces.rampart:[];
 return {...p,pursuit:{...traces,broken}};
}
export function award(profile,s){
 if(s.result!=='win'||!valid(s.id))return profile;
 const p=cleanProfile(profile),pursuit=p.pursuit;
 if(s.id==='rampart'||s.id==='seedvault'){
  pursuit[s.id]=merge(pursuit[s.id],arms.filter(key=>unit(s,key)?.hp===0));
  if(s.id==='seedvault')pursuit.rescued=Math.max(pursuit.rescued,s.evacuated||0);
 }
 const silver=Math.min(Number.MAX_SAFE_INTEGER,p.silver+purseFor(s.id,p.cleared.includes(s.id)));
 return cleanProfile({...p,silver,cleared:[...p.cleared,s.id],pursuit});
}
function normalizeBook(data,v){
 if(!journey(data)||String(data.edition)!==String(v)||!dictionary(data.profile)||!dictionary(data.battles))return null;
 const battles={};
 for(const [id,b] of Object.entries(data.battles)){
  if(!valid(id)||!dictionary(b?.formation)||!Array.isArray(b.orders)||b.orders.length>512||
   b.orders.some(x=>!Array.isArray(x)||x.length!==2||typeof x[0]!=='string'||x[0].length>20||
     !(x[1]===null||typeof x[1]==='string'&&x[1].length<=5)))return null;
  battles[id]={formation:formation(b.formation,id),orders:b.orders};
 }
 const profile=cleanProfile(data.profile),active=valid(data.active)?data.active:'';
 const ending=data.ending===active&&profile.cleared.includes(active)&&!battles[active]?active:'';
 return {version:release,edition:v,profile,battles,active,ending,
  updated:Number.isSafeInteger(data.updated)?data.updated:0,revision:Number.isSafeInteger(data.revision)?data.revision:0};
}
export function restore(record,rules){
 if(!record)return null;
 let s=rules.start(record.formation);
 for(const [order,to] of record.orders){
  const a=rules.apply(s,order,to);
  if(!a.ok||a.state.result)return null;
  s=a.state;
 }
 return s;
}
export function openBook(edition,{memory,inherited=[],readonly=false}={}){
 const v=String(edition)==='1'?1:2,key=keyFor(v);
 const store=()=>memory??globalThis.localStorage;
 let available=true;
 function read(k){try{return store().getItem(k)}catch{available=false;return null}}
 let last=read(key);
 const check=data=>normalizeBook(decode(data),v);
 function inherit(data){
  data.profile.prior=merge(data.profile.prior,prior(inherited));return data;
 }
 let book=inherit(check(last)||{version:release,edition:v,profile:cleanProfile(),battles:{},active:'',ending:'',updated:0,revision:0});
 function commit(next,keep=false){
  const record=normalizeBook({...next,updated:Date.now(),revision:book.revision+1},v);
  if(!record)return false;
  if(readonly){book=record;return true}
  try{
   if(read(key)!==last||!available)throw Error('Saved in another tab');
   const value=JSON.stringify(record);
   store().setItem(key,value);last=value;book=record;return true;
  }catch{
   // A failed autosave must not end combat. Keep the live order history
   // available to export to a slot, without overwriting the other tab.
   if(keep)book=record;
   return false;
  }
 }
 function seen(id){
  if(!valid(id))return false;
  if(book.profile.reached.includes(id))return true;
  return commit({...book,profile:{...book.profile,reached:[...book.profile.reached,id]}},true);
 }
 function checkpoint(id,start,orders,s){
  if(!valid(id)||s.id!==id)return false;
  // The last order may be delivered twice before the victory film opens.
  // A real rematch always records the new deployment before the first move.
  if(s.result==='win'&&book.ending===id&&!book.battles[id])return true;
  const battles={...book.battles};
  if(s.result)delete battles[id];
  else battles[id]={formation:start,orders};
  const profile=award({...book.profile,reached:[...book.profile.reached,id]},s);
  return commit({...book,profile,battles,active:id,ending:s.result==='win'?id:''},true);
 }
 const safe=i=>Number.isInteger(i)&&i>=0&&i<4;
 const slot=i=>key+'.slot.'+(i+1);
 const slots=()=>[0,1,2,3].map(i=>check(read(slot(i))));
 function save(i,which){
  if(!safe(i)||readonly)return false;
  try{
   const active=valid(which)?which:book.active;
   store().setItem(slot(i),JSON.stringify({...book,active,ending:book.ending===active?active:'',updated:Date.now()}));return true;
  }catch{return false}
 }
 function load(i){
  if(!safe(i)||readonly)return false;
  const data=check(read(slot(i)));
  return !!data&&commit(inherit(data));
 }
 return {seen,checkpoint,save,load,slots,finish:id=>book.ending!==id||commit({...book,ending:''},true),
  write:profile=>commit({...book,profile}),get profile(){return book.profile},
  get current(){return book},get active(){return book.active||chapters.find(c=>!book.profile.cleared.includes(c.id))?.id||'daybreak'}};
}
