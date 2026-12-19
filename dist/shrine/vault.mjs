// One atomic record keeps the dispatches, purse and current battle together.
// Loading a slot cannot merge a newer treasury into an older battlefield.
import {restoreProfile,createProfile} from './jobs.mjs';
import {chapters as south} from './chronicle.mjs';
import {northernChapters} from './winter-story.mjs';
const chapters=[...south,...northernChapters];

export const oldKey='fallow-crown:glassfen:shrine:v2',prefKey=oldKey+':prefs';
export const slots=Object.freeze(['auto','1','2','3','4']);
const prefix='fallow-crown:ledger:v3:';
const routes=new Set(chapters.map(c=>c.id));
const states=new Set(['title','map','town','market','tavern','battle','prologue','intro','closing','contracts']);
const object=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
export const chapter=id=>chapters.find(c=>c.id===id)||chapters[0];
export const titleOf=id=>chapter(id).title;
export function freshBook(){
 return {version:3,updated:0,profile:createProfile(),map:'glassfen',where:'map',battles:{}};
}
// Standalone victories used the trophy list before the campaign had an
// atlas. A replay may already have replaced the winning battlefield. Copy
// only validated trophies and never award silver or infer earlier victories.
function savedProfile(raw){
 const profile=restoreProfile(raw);
 for(const id of profile.trophies)if(!profile.cleared.includes(id))profile.cleared.push(id);
 return profile;
}
export function normalize(raw){
 if(!object(raw)||raw.version!==3||!object(raw.profile)||!object(raw.battles))return null;
 const book=freshBook();
 book.profile=savedProfile(raw.profile);
 book.updated=Number.isSafeInteger(raw.updated)&&raw.updated>0&&raw.updated<=8640000000000000?raw.updated:0;
 if(routes.has(raw.map))book.map=raw.map;
 if(states.has(raw.where))book.where=raw.where;
 for(const id of routes){
  const entry=raw.battles[id];
  if(!object(entry?.s)||!Array.isArray(entry.s.foes)||typeof entry.s.at!=='string')continue;
  const boss=id==='bell'||id==='thresh';
  if(boss!==!!entry.s.boss||(id==='thresh')!==!!entry.s.thresher)continue;
  if((boss||id==='glassfen')?!!entry.s.road:entry.s.road!==id)continue;
  const heads=Object.fromEntries(Object.entries(entry.heads||{}).filter(([id,v])=>Number.isFinite(v)));
  book.battles[id]={s:structuredClone(entry.s),heads};
  if(object(entry.undo)&&object(entry.undo.s)&&object(entry.undo.profile)){
   const {key,to,s,profile,heads:before}=entry.undo;
   if(typeof key==='string'&&typeof to==='string')book.battles[id].undo={key,to,s:structuredClone(s),profile:savedProfile(profile),
    heads:Object.fromEntries(Object.entries(before||{}).filter(([,v])=>Number.isFinite(v)))};
  }
 }
 if(book.where==='battle'&&!book.battles[book.map])book.where='map';
 // A legacy book or a real battlefield must never be sent back to the prologue.
 if(book.where==='prologue'&&(book.map!=='glassfen'||book.profile.cleared.length||Object.keys(book.battles).length))
  book.where=book.battles[book.map]?'battle':'map';
 return book;
}
export function createVault(memory){
 let blocked=false;
 function source(){
  if(memory)return memory;
  return globalThis.localStorage;
 }
 function read(key){
  try{const v=source().getItem(key);return v?JSON.parse(v):null}
  catch(e){if(!(e instanceof SyntaxError))blocked=true;return null}
 }
 function migrate(){
  const fall=read(oldKey)||read('fallow-crown:glassfen:3d:v1'),bell=read(oldKey+':bell');
  const growth=read(prefKey+':growth')||bell?.profile||fall?.profile;
  if(!fall&&!bell&&!growth)return null;
  const v=freshBook();
  v.profile=savedProfile(growth);
  if(fall)v.battles.glassfen={s:fall.s??fall,heads:fall.heads||{}};
  if(bell)v.battles.bell={s:bell.s??bell,heads:bell.heads||{}};
  for(const [name,b] of Object.entries(v.battles)){
   if(b.s.result==='win'&&!v.profile.cleared.includes(name))v.profile.cleared.push(name);
  }
  if(v.profile.cleared.includes('bell')&&!v.profile.trophies.includes('bell'))v.profile.trophies.push('bell');
  if(bell&&!fall)v.map='bell';
  if(v.battles[v.map])v.where='battle';
  return v;
 }
 function get(slot='auto'){
  if(!slots.includes(slot))return null;
  const record=read(prefix+slot);
  if(record)return normalize(record);
  return slot==='auto'?migrate():null;
 }
 function put(book,slot='auto'){
  if(!book||!slots.includes(slot))return false;
  const save={...book,updated:Date.now()};
  try{
   source().setItem(prefix+slot,JSON.stringify(save));
   if(slot==='auto')book.updated=save.updated;
   blocked=false;return true;
  }catch{blocked=true;return false}
 }
 function load(slot){
  const book=get(slot);
  if(!book||!put(book))return null;
  return book;
 }
 return {get,put,load,get blocked(){return blocked}};
}
export function playUrl(id,options={}){
 const q=new URLSearchParams();
 if(routes.has(id)&&id!=='glassfen')q.set('battle',id);
 if(options.fresh)q.set('new','1');
 if(options.panel)q.set('panel',options.panel);
 if(options.back)q.set('back',options.back);
 return './glassfen-3d.html'+(q.size?'?'+q:'');
}
export function hubUrl(where='title',id,back){
 const q=new URLSearchParams({screen:where});
 if(routes.has(id))q.set('chapter',id);
 if(back)q.set('back',back);
 return './crown.html?'+q;
}
export const resumeUrl=book=>book.where==='prologue'?'/prologue/?v=1':book.where==='battle'&&book.battles[book.map]?
 playUrl(book.map):hubUrl(book.where==='title'?'map':book.where,book.map);
