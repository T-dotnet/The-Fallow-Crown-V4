// One record per edition keeps the town, campaign and unfinished battles
// together. No writes or migrations to the first two acts' records.
import {chapters,story} from './story.mjs';
import {rewardCompany,restoreCompany} from './gear.mjs';
import {carryTraining} from './training-transfer.mjs';
import {createVault} from '../shrine/vault.mjs';
import {allGear,seals} from '../shrine/jobs.mjs';
import {readProfile,parse,freshCompany,inProgress,stored} from '../v2/acts/profile.mjs';
import {orderJP,packOrder,replayOrder} from '../v2/acts/progress.mjs';

const ids=chapters.map(c=>c.id),stock=['tonic','salt','balm'];
const heirlooms=new Set(allGear.map(g=>g.drop).filter(id=>id&&!seals.some(s=>s.drop===id)));
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const screens=['atlas','opening','closing','diary','battle','town','market','tavern','contracts','jobs','workshop','save','load'];
const slots=['1','2','3','4'];
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const validOrders=o=>Array.isArray(o)&&o.length>0&&o.length<=1024&&o.every(a=>Array.isArray(a)&&a.length===2&&typeof a[0]==='string'&&(a[1]===null||typeof a[1]==='string'));

const earlier=(edition,memory)=>edition==='1'?createVault(memory).get()?.profile:readProfile(memory);
function seed(edition,memory){
 const p=earlier(edition,memory)||freshCompany();
 // A solo traveller can take two volunteers into the first battle.
 if(!p.party.length){
  p.roster=[...new Set([...p.roster,'archer','mage'])];
  p.party=['archer','mage'];
 }
 return restoreCompany(p,[]);
}
// Catch up the live town copy only. Journeys, purses and the formations
// alongside recorded orders belong to their own act and save slot.
function inherit(book,edition,memory){
 if(!book)return book;
 const p=earlier(edition,memory);
 if(!p)return book;
 for(const {drop} of seals){
  if(!book.profile.trophies.includes(drop)&&(p.trophies.includes(drop)||p.cleared.includes(drop)))
   book.profile.trophies.push(drop);
 }
 // Ordinary winter heirlooms use the earlier chapter clear as proof.
 // Do not pay its reward again or change this town's district victories.
 for(const id of p.cleared)if(heirlooms.has(id)&&!book.profile.cleared.includes(id))book.profile.cleared.push(id);
 // A V2 wins-only ledger estimates starter JP for a fresh journey. It
 // proves the seals, but has no training record to merge into a live one.
 if(edition==='1'||object(parse(stored('profile',memory))))book.profile=carryTraining(book.profile,p);
 return book;
}
function checked(value,edition){
 if(!object(value)||value.version!==1||value.edition!==edition||!object(value.profile)||!object(value.battles))return null;
 const profile=restoreCompany(value.profile,value.profile.varda);
 const battles={};
 for(const id of ids){
  const record=value.battles[id];
  if(!object(record)||!validOrders(record.orders)||!object(record.formation))continue;
  const {formation,orders}=record;
  battles[id]={formation:restoreCompany(formation,formation.varda),orders,
   terrain:record.terrain===2?2:1,tactics:record.tactics===2?2:1,contracts:record.contracts===2?2:1};
 }
 const active=ids.includes(value.active)?value.active:'';
 const ending=active&&!battles[active]&&value.ending===active&&profile.varda.includes(active)?active:'';
 return {version:1,edition,profile,battles,active,ending,
  updated:valid(value.updated)?value.updated:0,revision:valid(value.revision)?value.revision:0};
}
export function openCampaign(search='',memory){
 const params=new URLSearchParams(search);
 const edition=params.get('v')==='1'?'1':'2',key='fallow.varda.'+edition;
 const source=()=>memory||globalThis.localStorage;
 let writable=true;
 function read(suffix=''){
  try{return source().getItem(key+suffix)}
  catch{writable=false;return null}
 }
 let expected=read();
 const fresh=()=>({version:1,edition,profile:seed(edition,memory),battles:{},active:'',ending:'',updated:0,revision:0});
 let book=inherit(checked(parse(expected),edition),edition,memory)||fresh();
 const screen=screens.includes(params.get('screen'))?params.get('screen'):'atlas';
 const back=['diary','atlas','chapters','battle'].includes(params.get('back'))?params.get('back'):'';
 const capture=params.has('capture');
 const id=ids.includes(params.get('battle'))?params.get('battle'):book.battles[book.active]?book.active:
  story.find(c=>!book.profile.varda.includes(c.id))?.id||'feast';
 function link(page,selected=id,extra={}){
  const q=new URLSearchParams({v:edition,screen:screens.includes(page)?page:'atlas',battle:ids.includes(selected)?selected:id});
  for(const [name,value] of Object.entries(extra))if(!q.has(name)&&value!=null)q.set(name,value);
  return '/varda/?'+q;
 }
 function commit(next){
  if(!writable)return false;
  try{
   if(read()!==expected||!writable)return false;
   const record=checked({...next,updated:Date.now(),revision:book.revision+1},edition);
   if(!record)return false;
   const value=JSON.stringify(record);
   source().setItem(key,value);
   expected=value;book=record;
   return true;
  }catch{return false}
 }
 function save(profile){
  return object(profile)&&commit({...book,profile:restoreCompany(profile,book.profile.varda)});
 }
 function writeBattle(record,profile=book.profile,victory=false){
  const battles={...book.battles};
  if(record)battles[id]=record;
  else delete battles[id];
  return commit({...book,profile,battles,active:id,ending:victory?id:''});
 }
 // The win and the return point travel together, even if the tab closes
 // during the last animation. Watching a replay never advances this point.
 function finishEnding(){
  return screen==='closing'&&!capture&&!back&&book.ending===id&&commit({...book,ending:''});
 }
 function slot(n){
  return slots.includes(n)?checked(parse(read('.'+n)),edition):null;
 }
 function copy(n){
  if(!slots.includes(n)||read()!==expected||!writable)return false;
  try{
   source().setItem(key+'.'+n,JSON.stringify({...book,updated:Date.now()}));
   return true;
  }catch{return false}
 }
 function load(n){
  const next=n==='import'?fresh():inherit(slot(n),edition,memory);
  return !!next&&commit(next);
 }
 const from=ids.includes(params.get('from'))?params.get('from'):'';
 return {edition,key,id,screen,from,back,capture,chapter:chapters.find(c=>c.id===id),chapters,link,
  menu:edition==='1'?'/crown.html?screen=title':'/v2/menu/',slots,slot,copy,load,save,writeBattle,
  get writable(){return writable},get profile(){return book.profile},get active(){return book.active},
  get deployed(){return Object.keys(book.battles)},get record(){return book.battles[id]},
  get pending(){return Object.keys(book.battles).filter(key=>inProgress(book.battles[key].orders))},
  get wins(){return book.profile.varda},get updated(){return book.updated},get ending(){return book.ending},finishEnding};
}

// Rebuild a saved battle by applying the exact same orders to its original
// party. Purchases made between visits change stock, never the deployed units.
export function journal(ctx,rules){
 let formation,orders,actor,earned,prior,rewards,warning='';
 function tally(order,next,events){
  if(order==='undo')earned=prior;
  else if(order!=='select'){
   prior=earned;
   earned+=orderJP(actor,order,events);
  }
  actor=next.active;
 }
 function restore(){
  const rec=ctx.record;
  orders=[];rewards=null;earned=prior=0;warning='';
  formation=rec?.formation||ctx.profile;
  let start=formation;
  if(rec){
   const bag={...ctx.profile.bag};
   for(const [order] of rec.orders)if(stock.includes(order))bag[order]++;
   // Terrain and patrols changed on separate releases. A campaign can
   // contain unfinished battles from either side of both changes.
   start={...formation,bag,tactics:rec.tactics??1,contracts:rec.contracts??1};
  }
  let s=rules.start(start);
  actor=s.active;
  if(rec)try{
   for(const [order,target] of rec.orders){
    const result=replayOrder(rules,s,order,target);
    if(!result.ok||result.state.result)throw Error('Invalid order');
    s=result.state;tally(order,s,result.events);
   }
   orders=rec.orders;
  }catch{
   warning='This battle could not be restored. Restart to save new orders.';
   formation=ctx.profile;s=rules.start(formation);actor=s.active;earned=prior=0;
  }
  return s;
 }
 function record(order,target,state,events=[]){
  if(warning||orders.length>=1024)return false;
  let profile=ctx.profile,award;
  if(stock.includes(order)){
   if(!profile.bag[order])return false;
   profile={...profile,bag:{...profile.bag,[order]:profile.bag[order]-1}};
  }
  const previous={actor,earned,prior};
  tally(order,state,events);
  const next=[...orders,packOrder(order,target)];
  if(state.result){
   const outcome=rewardCompany(profile,ctx.id,state.result,formation.job,earned,state.loot);
   profile=outcome.profile;award=outcome.rewards;
  }
  if(!ctx.writeBattle(state.result?null:{formation,orders:next,terrain:ctx.record?.terrain??2,tactics:state.tactics,contracts:state.contracts},profile,state.result==='win')){
   // A retry after a storage failure must award this order only once.
   ({actor,earned,prior}=previous);
   return false;
  }
  rewards=award;orders=state.result?[]:next;
  return true;
 }
 function reset(){
  if(ctx.record&&!ctx.writeBattle(null))return false;
  orders=[];warning='';return true;
 }
 return {restore,record,reset,get warning(){return warning},get resumed(){return !!ctx.record},
  get earned(){return earned},get rewards(){return rewards},get profile(){return ctx.profile}};
}
