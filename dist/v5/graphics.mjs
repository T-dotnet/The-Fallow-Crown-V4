import {isV5} from './film/edition.mjs';

// The packaged campaign and the standalone dioramas both use the V5 finish.
// Keep this preference separate from campaign saves and camera settings.
export const hasGraphicsChoice=()=>isV5()||globalThis.document?.documentElement?.dataset?.diorama!==undefined;
const key='fallow.v5.graphics';
const boardKey='fallow.v5.battleView';
const mapKey='fallow.v5.battleMaps';

// One preference for the title screen and both battle engines. The terrain
// and water shaders can read it on the next frame without recreating the
// scene or restarting a turn. A preference for V4b paint is independent.
function readMaps(){
 if(!isV5())return;
 try{
  const saved=localStorage.getItem(mapKey);
  if(saved==='original'||saved==='improved')return saved;
 }catch{}
}
let maps=readMaps();
export const originalBattleMaps={get value(){
 return maps==='original';
}};
export const battleMapsName=()=>originalBattleMaps.value?'Original V5':'Improved';
export function toggleBattleMaps(){
 if(!isV5())return false;
 maps=originalBattleMaps.value?'improved':'original';
 try{
  localStorage.setItem(mapKey,maps);
  return true;
 }catch{return false}
}

// The renderer is chosen before the canvas obtains its first context.
// A link can override the saved preference for just one encounter.
export function tabletopPreferred(url){
 if(!isV5())return false;
 const override=url?.searchParams.get('tabletop');
 if(override==='1'||override==='0')return override==='1';
 try{return localStorage.getItem(boardKey)==='2d'}catch{return false}
}
export function toggleBattleView(){
 if(!isV5())return false;
 try{
  localStorage.setItem(boardKey,tabletopPreferred()?'auto':'2d');
  return true;
 }catch{return false}
}
function read(){
 try{return localStorage.getItem(key)==='v4b'}catch{return false}
}

// The final pass and the relief materials share this uniform. Changing it
// takes effect on the next draw, including on already dressed actors.
export const v4bPaint={value:hasGraphicsChoice()&&read()};
export const graphicsName=()=>v4bPaint.value?'V4b':'V5';
export function toggleGraphics(){
 v4bPaint.value=!v4bPaint.value;
 try{
  localStorage.setItem(key,v4bPaint.value?'v4b':'v5');
  return true;
 }catch{return false}
}
