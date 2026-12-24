import {campaignPath,campaign3,route} from '../../v3/routes.mjs';
// V2 owns its saves. The two games share the same checked profile schema,
// equipment, rank gates and prices, never a writable localStorage key.
import {restorePaths} from '../../v4/company/traits.mjs';
import {jobs,rank,createProfile,restoreProfile,reward} from '../../shrine/jobs.mjs';
import {purseVictory,candidates} from '../../shrine/provisions.mjs';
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
export function pendingEnding(memory){
 const id=parse(stored('ending',memory))?.id;
 return battleIds.includes(id)&&victories(memory).includes(id)&&!validOrders(parse(stored('orders.'+id,memory)))?id:null;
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
 const p=restoreProfile({...raw,profile:null,cleared,trophies:cleared.filter(id=>id==='bell'||id==='thresh')});
 return restorePaths(p,raw,jobs,rank);
}
export function readProfile(memory){
 return normalizeCompany(parse(stored('profile',memory)),victories(memory));
}
// A successful village purchase or new fitting also returns the player to
// Acts I–II, without touching any later company's saves.
export function earlierActs(storage){
 try{
  const store=storage||globalThis.localStorage;
  const key='fallow.varda.2';
  if(store.getItem(key)||store.getItem('fallow.lantern.2'))store.setItem(key+'.earlier',String(Date.now()));
 }catch{}
}
export function saveProfile(next,previous,memory){
 try{
  const current=readProfile(memory);
  if(previous&&JSON.stringify(current)!==JSON.stringify(previous))return false;
  const p=normalizeCompany(next,current.cleared);
  (memory||globalThis.localStorage).setItem(prefix+'profile',JSON.stringify(p));
  earlierActs(memory);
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
 const source=['atlas','map','menu','battle','closing','town','jobs'].includes(via)?via:'atlas';
 const parent=['menu','map','battle','closing'].includes(q.get('from'))?q.get('from'):'atlas';
 const from=['town','jobs'].includes(source)?parent:source;
 const region=!selected&&q.get('region');
 const north=['1','2'].includes(region)?region==='2':isWinter(id);
 const here=campaignPath();
 // A map can itself be a detour from a field. Keep that original field
 // through a shop, a fitting or a trip across the river.
 const onMap=here.includes('/v2/map/');
 const viaMap=from==='map'&&q.get(onMap?'back':'via');
 const field=q.get('return')||(onMap?q.get('battle'):null);
 const mapBack=viaMap==='battle'&&battleIds.includes(field)?'battle':viaMap==='chapters'?'chapters':'';
 const trail=mapBack?'&via='+mapBack+(mapBack==='battle'?'&return='+field:''):'';
 const stop=(where,back,n=north)=>route('/v2/'+where+'/')+'?battle='+id+'&back='+back+
  (back!==from?'&from='+from:'')+(n===isWinter(id)?'':'&region='+(n?2:1))+trail;
 const atlas=route('/v2/acts/#'+id),map=route('/v2/map/?battle='+id+trail.replace('&via=','&back=')),menu=route('/v2/menu/');
 const battle=route(id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+id);
 const closing=from==='closing'&&pendingEnding()===id?route('/v2/scene/?battle='+id+'&when=out'):'';
 // Keep the walk through the village separate from the original map or
 // battlefield. The only route from Jobs to the market is the Bag tab.
 const rooms=['town','tavern',...(north?['contracts']:[]),'market','jobs'];
 const screen=q.get('screen');
 const current=selected?'':here.includes('/v2/jobs/')?'jobs':here.includes('/v2/town/')?
  rooms.includes(screen)&&screen!=='jobs'?screen:'town':'';
 const path=[];
 if(current){
  for(const room of (q.get('path')||'').split('.',rooms.length)){
   if(!rooms.includes(room)||path.includes(room))break;
   path.push(room);
  }
  // Accept existing bookmarks from before individual shop returns.
  if(!path.length){
   if(current==='jobs'&&source==='town')path.push('town');
   else if(current!=='jobs'&&source==='jobs')path.push('jobs');
   else if(!q.has('back')&&current!=='jobs'&&current!=='town'){
    path.push('town');
    if(current==='contracts')path.push('tavern');
   }
  }
 }
 function roomURL(room,steps,bag=false){
  const jobs=room==='jobs',prior=steps.at(-1);
  const back=prior==='jobs'?'jobs':jobs&&prior?'town':from;
  // Carry only a known recruit along the tavern part of the walk.
  const ally=campaign3()&&(room==='tavern'||steps.includes('tavern'))&&
   candidates.find(c=>c.id===q.get('companion'));
  return stop(jobs?'jobs':'town',back)+(jobs||room==='town'?'':'&screen='+room)+
   (steps.length?'&path='+steps.join('.'):'')+(bag?'&tab=bag':'')+(ally?'&companion='+ally.id:'');
 }
 const backRoom=path.at(-1);
 const back=backRoom?roomURL(backRoom,path.slice(0,-1),backRoom==='jobs'):{menu,atlas,map,battle,closing:closing||map}[from];
 function visit(room){
  // The market can open Jobs, and the Bag can reopen the market.
  // A second visit to Jobs must unwind that detour instead of looping.
  if(room===backRoom&&current!=='jobs')return back;
  if(room===current)return roomURL(room,path);
  return roomURL(room,current?[...path,current]:[]);
 }
 const list=parse(stored('orders.'+id));
 // A fresh entry or replay starts with the opening. Keep the direct field
 // URL for an explicit Back action, even before the first order is saved.
 const pending=inProgress(list),deployed=pending||validOrders(list);
 const launch=pending?battle:route('/v2/scene/?battle='+id+'&when=in');
 return {id,north,atlas,map,menu,battle,closing,pending,deployed,launch,back,backRoom,
  town:visit('town'),jobs:visit('jobs'),market:visit('market'),tavern:visit('tavern'),
  notices:visit('contracts'),contracts:route('/v2/acts/#honey'),otherTown:stop('town',from,!north)};
}
