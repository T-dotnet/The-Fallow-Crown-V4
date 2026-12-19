import {prefKey} from '../shrine/vault.mjs';
import {mobileDisplay,qualityMode} from '../shrine/resolution.mjs';

// Act III shares a renderer. Each title still has its own settings and
// stores only explicit choices so device defaults can follow the player.
const key=edition=>edition==='1'?prefKey:'fallow.v2.preferences';
const media=query=>globalThis.matchMedia?.(query).matches??false;
const cycle={auto:'high',high:'low',low:'auto'};
const session=new Map();
function read(edition){
 if(session.has(edition))return session.get(edition);
 try{
  const value=JSON.parse(localStorage.getItem(key(edition)));
  if(value&&typeof value==='object'&&!Array.isArray(value))return value;
 }catch{}
 return {};
}
function resolve(data){
 const system=media('(prefers-reduced-motion: reduce)');
 const reduce=typeof data.reduce==='boolean'?data.reduce:system;
 const mobile=mobileDisplay(),quality=qualityMode(data.quality,mobile);
 return {quality,high:quality==='high'||quality==='auto'&&!mobile,
  reduce,cinema:!reduce&&data.cinema!==false,sound:data.sound===true,
  fast:typeof data.fast==='boolean'?data.fast:system};
}
export function battleSettings(edition='2'){return resolve(read(edition))}
// Films have their own English narration toggle. Score and effects respect
// an explicit mute, even on the first film of a new act.
export const filmSound=(edition='2')=>read(edition).sound!==false;
export function viewSettings(edition='2',defaultQuality){
 const prefs=read(edition);
 const system=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {quality:qualityMode(prefs.quality??defaultQuality),get reduce(){
  return typeof prefs.reduce==='boolean'?prefs.reduce:!!system?.matches;
 }};
}

export function toggleSetting(prefs,id,edition='2'){
 if(!['quality','fast','reduce','cinema','sound'].includes(id))return false;
 const next=read(edition);
 next[id]=id==='quality'?cycle[prefs.quality]:!prefs[id];
 if(id==='cinema'&&next.cinema)next.reduce=false;
 // Resolve the camera lock without overwriting the player's previous
 // camera choice when they turn on reduced motion temporarily.
 Object.assign(prefs,resolve(next));
 try{localStorage.setItem(key(edition),JSON.stringify(next));session.delete(edition);return true}
 catch{session.set(edition,next);return false}
}
