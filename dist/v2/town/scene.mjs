import {campaignArt} from '../../shrine/campaign-art.mjs';
// The illustrated plate doubles as the backdrop while the relief loads.
// View preferences belong to this edition, independent of the campaign.
import {viewSettings} from '../preferences.mjs';
const festival=globalThis.document?.documentElement?.dataset?.edition==='v3';
const prefs=viewSettings('2',festival?'high':undefined);
const canvas=document.querySelector('#realm'),body=document.body;
const painting=document.querySelector('#quay img');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const params=new URLSearchParams(location.search);
const paintedOnly=params.get('view')==='paint',capture=params.has('capture');
let engine,world,failed=false,sequence=0,active='',currentNorth;

function available(){
 if(paintedOnly||failed)return false;
 if(engine)return true;
 return !!canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
}

function fallback(){
 failed=true;
 world?.screen('');
 body.dataset.view='paint';
 body.dataset.ready='true';
}
canvas.addEventListener('webglcontextlost',fallback);
reduced.addEventListener('change',()=>world?.settings({reduce:prefs.reduce}));

// The renderer projects two signs onto the shops. At the limits of a pan
// both signs can reach the same screen edge. Keep both within tap range.
const positionSigns=new MutationObserver(()=>{
 const [left,right]=document.querySelectorAll('[data-anchor]');
 if(!right)return;
 const x=parseFloat(left.style.left),y=parseFloat(right.style.left);
 const gap=(left.offsetWidth+right.offsetWidth)/2+6;
 const shift=Math.max(0,gap-(y-x));
 if(!Number.isFinite(shift))return;
 const west=Math.min(shift,Math.max(0,x-left.offsetWidth/2-3));
 document.querySelector('.ports').style.setProperty('--west',-west+'px');
 document.querySelector('.ports').style.setProperty('--east',shift-west+'px');
});
export async function showVillage(screen,north){
 if(festival&&screen==='contracts')screen='town';
 const turn=++sequence;
 positionSigns.disconnect();
 if(currentNorth!==north){
  currentNorth=north;
  body.dataset.view='paint';
  body.dataset.village=north?'loafbridge':'reedmarket';
  painting.decoding='async';
  painting.src=campaignArt(body.dataset.village);
  body.style.setProperty('--plate','url("'+painting.src+'")');
 }
 // The illustrated village already has working doors and controls. Give
 // it a frame before asking for a GPU context or importing the relief.
 body.dataset.ready=capture?'false':'true';
 if(!capture&&!engine&&!failed&&!paintedOnly&&screen!=='contracts'&&globalThis.requestAnimationFrame){
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  if(turn!==sequence)return;
 }
 try{
  if(screen==='contracts'||!available()){
   world?.screen('');
   active='';body.dataset.view='paint';
  }else{
   engine??=import('../../shrine/world.mjs').then(async m=>{
    const decorate=festival?(await import('../../v3/settlements/river.mjs')).people:undefined;
    return m.makeWorld(canvas,prefs.reduce,prefs.quality,decorate);
   });
   world=await engine;
   await document.fonts.ready;
   if(turn!==sequence||failed)return;
   for(const node of document.querySelectorAll('[data-anchor]')){
    positionSigns.observe(node,{attributes:true,attributeFilter:['style']});
   }
   if(active==='town'&&screen!=='town'&&zoomed)zoom(0);
   if(active!==screen||body.dataset.view==='paint'){
    const ready=await world.screen(screen,north);
    if(!ready||turn!==sequence||failed)return;
    active=screen;body.dataset.view='relief';zoomed=false;
   }
   world.update();
  }
  if(capture&&turn===sequence)body.dataset.ready='true';
 }catch(err){
  if(turn!==sequence)return;
  console.warn('Using the village painting.',err);
  fallback();
 }
}

let zoomed=false;
export function zoom(factor){
 if(active!=='town'||body.dataset.view!=='relief')return;
 zoomed=!!factor;
 world.magnify(factor);
}
canvas.addEventListener('wheel',()=>{zoomed=true},{passive:true});
const fingers=new Map();
const distance=()=>{
 const [a,b]=fingers.values();
 return b?Math.hypot(a.x-b.x,a.y-b.y):0;
};
canvas.addEventListener('pointerdown',e=>{
 if(body.dataset.page==='town')fingers.set(e.pointerId,e);
});
canvas.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return;
 const old=distance();
 fingers.set(e.pointerId,e);
 if(old){
  // Let the existing world handler manage a single drag; consume a pinch.
  e.stopImmediatePropagation();
  const span=distance();
  if(span)zoom(span/old);
 }
});
for(const end of ['pointerup','pointercancel','lostpointercapture']){
 canvas.addEventListener(end,e=>fingers.delete(e.pointerId));
}
