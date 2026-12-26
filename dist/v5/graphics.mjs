import {isV5} from './film/edition.mjs';

// The packaged campaign and the standalone dioramas both use the V5 finish.
// Keep this preference separate from campaign saves and camera settings.
export const hasGraphicsChoice=()=>isV5()||globalThis.document?.documentElement?.dataset?.diorama!==undefined;
const key='fallow.v5.graphics';
const boardKey='fallow.v5.battleView';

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
