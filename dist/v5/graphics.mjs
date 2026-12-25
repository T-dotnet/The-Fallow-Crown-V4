import {isV5} from './film/edition.mjs';

// The packaged campaign and the standalone dioramas both use the V5 finish.
// Keep this preference separate from campaign saves and camera settings.
export const hasGraphicsChoice=()=>isV5()||globalThis.document?.documentElement?.dataset?.diorama!==undefined;
const key='fallow.v5.graphics';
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
