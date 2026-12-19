import {smooth} from '../../shrine/forge.mjs';
import {focusTrack} from './camera.mjs';
import {readLens,nextLens,storeLens} from './settings.mjs';

function reading(mode){
 if(mode==='diorama')return ['Diorama','Tilt the board and soften the near and far scenery.',
  '<path fill="#2c7976" d="M3 16 16 8 29 13 16 21Z"/><path d="m3 20 13 5 13-8M3 24l13 5 13-8"/>'+
  '<path d="M10 15 14 7l4 4 2-8 4 11-7 3Z" fill="#fff3d4" stroke="#102342"/>'];
 if(mode==='sharp')return ['Sharp','Keep every distance sharp.',
  '<path d="M5 11V5h6m10 0h6v6m0 10v6h-6m-10 0H5v-6"/>'+
  '<path fill="#fff3d4" d="m16 6 2 7 8 3-8 2-2 8-2-8-8-2 8-3Z"/>'];
 return ['Action','Keep heroes and targets sharp in close-ups. Soften the foreground and background.',
  '<circle cx="16" cy="16" r="13" fill="#102342"/><circle cx="16" cy="16" r="6.8" fill="#2c7976"/>'+
  '<path d="m16 3 6 10m5-4-6 10m6 4H15m1 6-6-10m-5 4 6-10M5 9h12"/>'+
  '<path stroke="none" fill="#fff3d4" d="m16 11 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>'];
}

// A native button keeps its focus as modes change. The campaign rail
// provides a persistent slot. Glassfen keeps the same control in its
// Camera flyout, including when a rotation reattaches the rail.
export function makeOptics(cam,settings,refresh,{capture=false,doc=globalThis.document,refit}={}){
 if(doc?.documentElement?.dataset?.edition!=='v3')return null;
 const campaign=doc.documentElement.dataset.campaign==='true';
 const track=focusTrack();
 let mode=readLens(),button,tilt;
 const target=()=>Number(mode==='diorama');
 cam.tilt=target();
 function pitch(value){
  if(cam.tilt===value)return;
  cam.tilt=value;
  // A change in the apparent height of a distant skyline, particularly
  // the phoenix's perch, must not push an inspected figure under the HUD.
  refit?.();
 }
 function describe(saved=true){
  const [name,info,mark]=reading(mode);
  const next=reading(nextLens(mode))[0];
  button.dataset.mode=mode;
  button.title='Lens '+name+' · '+info+' Switch to '+next+'.'+(saved?'':' The choice lasts for this page only.');
  button.setAttribute('aria-label',button.title);
  button.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+mark+'</svg>'+
   '<span class="v3-lens-name"><small>Lens</small> <span>'+name+'</span></span>';
 }
 function change(event){
  event.stopPropagation();
  mode=nextLens(mode);
  describe(storeLens(mode));
  if(capture||settings.reduce||cam.tilt===target()){
   pitch(target());tilt=null;
  }else tilt={at:performance.now(),from:cam.tilt};
  refresh();
 }
 function mount(){
  const host=doc.querySelector(campaign?'#v3-lens':'#g3-kit #camera-tray');
  if(!host||button?.parentNode===host)return;
  if(!button){
   button=doc.createElement('button');
   button.type='button';
   button.className='v3-lens-toggle';
   button.setAttribute('aria-live','polite');
   button.setAttribute('aria-atomic','true');
   button.addEventListener('click',change);
   describe();
  }
  host.append(button);
 }
 // Keep tilt independent of pan and zoom. Interrupting a wheel or finger
 // gesture cannot leave a half-tilted board.
 function step(now){
  if(!tilt&&cam.tilt===target())return false;
  const k=tilt&&!settings.reduce?smooth(0,336,now-tilt.at):1;
  if(k===1){pitch(target());tilt=null}
  else pitch(tilt.from+(target()-tilt.from)*k);
  return true;
 }
 function frame(view,opts){
  return track(view,{...opts,mode,zoom:cam.zoom,reduce:settings.reduce,cinema:settings.cinema,auto:settings.auto});
 }
 return {mount,step,frame,get moving(){return !!tilt},get mode(){return mode}};
}
