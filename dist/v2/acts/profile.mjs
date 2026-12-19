// V2 owns its saves. The two games share the same checked profile schema,
// equipment, rank gates and prices, never a writable localStorage key.
import {createProfile,restoreProfile,reward} from '../../shrine/jobs.mjs';
import {purseVictory} from '../../shrine/provisions.mjs';
import {chapters} from '../../shrine/chronicle.mjs';
import {isWinter,winterChapters} from '../../shrine/winter-index.mjs';

export const prefix='fallow.v2.';
export const battleIds=[...chapters.map(c=>c.id),...winterChapters];
export const initialParty=['archer','mage'];
export const parse=raw=>{try{return JSON.parse(raw)}catch{return null}};
export const validOrders=list=>Array.isArray(list)&&list.length>0&&list.length<=1024&&list.every(a=>
 Array.isArray(a)&&typeof a[0]==='string'&&(a[1]==null||typeof a[1]==='string'));

// V2 and both Varda editions save a formation before an order is final.
// A pick or a fully reversed move still gets the opening on the road.
// Keep the original journal for deployment, explicit Load and Continue.
export function inProgress(orders){
 if(!validOrders(orders))return false;
 let moved=false;
 for(const [order] of orders){
  if(order==='select')continue;
  if(order==='undo'&&moved)moved=false;
  else if(!moved&&(order==='move'||order==='jump'))moved=true;
  else return true;
 }
 return moved;
}
export function stored(key,memory){
 try{return (memory||globalThis.localStorage).getItem(prefix+key)}catch{return null}
}
export function victories(memory){
 const wins=parse(stored('victories',memory));
 return Array.isArray(wins)?[...new Set(wins.filter(id=>battleIds.includes(id)))]:[];
}

export function freshCompany(wins=[]){
 // Campaigns started before the towns existed have no ledger of individual
 // actions. Credit the first-clear purse and victory JP once per known win.
 let p={...createProfile(),roster:[...initialParty],party:[...initialParty]};
 for(const id of new Set(wins))if(battleIds.includes(id)){
  p=purseVictory(p,id);
  p=reward(p,{kind:'win',boss:id==='bell'||id==='thresh',thresher:id==='thresh'});
 }
 return p;
}

export function normalizeCompany(raw,wins=[]){
 if(!Array.isArray(wins))wins=[];
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return freshCompany(wins);
 const cleared=[...new Set(wins.filter(id=>battleIds.includes(id)))];
 return restoreProfile({...raw,profile:null,cleared,trophies:cleared.filter(id=>id==='bell'||id==='thresh')});
}
export function readProfile(memory){
 return normalizeCompany(parse(stored('profile',memory)),victories(memory));
}
export function saveProfile(next,previous,memory){
 try{
  const current=readProfile(memory);
  if(previous&&JSON.stringify(current)!==JSON.stringify(previous))return false;
  const p=normalizeCompany(next,current.cleared);
  (memory||globalThis.localStorage).setItem(prefix+'profile',JSON.stringify(p));
  return true;
 }catch{return false}
}

// Only route IDs and a known return destination cross the page boundary.
// Keep the selected encounter while visiting the other town or the fitting room.
export function travel(selected,origin){
 const q=new URLSearchParams(globalThis.location?.search);
 const wanted=selected||q.get('battle')||stored('last');
 const id=battleIds.includes(wanted)?wanted:'glassfen';
 const via=origin||q.get('back');
 const source=['atlas','map','menu','battle','town','jobs'].includes(via)?via:'atlas';
 const parent=['menu','map','battle'].includes(q.get('from'))?q.get('from'):'atlas';
 const from=['town','jobs'].includes(source)?parent:source;
 const region=!selected&&q.get('region');
 const north=['1','2'].includes(region)?region==='2':isWinter(id);
 const stop=(where,back,n=north)=>'/v2/'+where+'/?battle='+id+'&back='+back+
  (back!==from?'&from='+from:'')+(n===isWinter(id)?'':'&region='+(n?2:1));
 const here=globalThis.location?.pathname||'';
 const townBack=!selected&&here.includes('/v2/jobs/')&&source!=='town'?'jobs':from;
 const jobsBack=!selected&&here.includes('/v2/town/')&&source!=='jobs'?'town':from;
 const town=stop('town',townBack),jobs=stop('jobs',jobsBack);
 const atlas='/v2/acts/#'+id,map='/v2/map/?battle='+id,menu='/v2/menu/';
 const battle=id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+id;
 const list=parse(stored('orders.'+id));
 // A fresh entry or replay starts with the opening. Keep the direct field
 // URL for an explicit Back action, even before the first order is saved.
 const pending=inProgress(list),deployed=pending||validOrders(list);
 const launch=pending?battle:'/v2/scene/?battle='+id+'&when=in';
 return {id,north,town,jobs,atlas,map,menu,battle,pending,deployed,launch,
  market:town+'&screen=market',tavern:town+'&screen=tavern',contracts:'/v2/acts/#honey',
  otherTown:stop('town',townBack,!north),back:{menu,atlas,map,battle,town,jobs}[source]};
}
