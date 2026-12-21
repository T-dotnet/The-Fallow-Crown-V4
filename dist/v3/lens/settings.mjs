// The menu, campaign and portable encounter share settings within each edition.
import {isV4} from '../routes.mjs';
const key=isV4()?'fallow.v4.focus':'fallow.v3.lens';
const resumeKey=key+'.resume';
const modes=isV4()?['gentle','action','sharp','low']:['gentle','action','sharp'];
let session,sessionStyle;

export const hasBlur=mode=>mode==='gentle'||mode==='action';

export function readLens(){
 if(session)return session;
 try{
  const saved=localStorage.getItem(key);
  if(modes.includes(saved))return saved;
 }catch{}
 return 'gentle';
}
// The rail cycles through all lenses. The switch only suspends
// and restores the current style, even across campaign page changes.
export function nextLens(mode,control='cycle'){
 if(control==='blur'){
  if(hasBlur(mode))return 'sharp';
  if(sessionStyle)return sessionStyle;
  try{if(localStorage.getItem(resumeKey)==='action')return 'action'}catch{}
  return 'gentle';
 }
 if(control==='style')return mode==='gentle'?'action':'gentle';
 return modes[(modes.indexOf(mode)+1)%modes.length];
}
export function storeLens(mode,previous=readLens()){
 if(!modes.includes(mode))return false;
 const remember=!hasBlur(mode)&&hasBlur(previous);
 if(remember)sessionStyle=previous;
 try{
  localStorage.setItem(key,mode);
  session=undefined;
 }catch{
  session=mode;
  return false;
 }
 if(remember){
  try{localStorage.setItem(resumeKey,previous);sessionStyle=undefined}
  catch{return false}
 }
 return true;
}
