import {icon} from '../../shrine/icons.mjs';
import {hasGraphicsChoice,graphicsName,battleMapsName} from '../../v5/graphics.mjs';
import {isV5} from '../../v5/film/edition.mjs';
import {isV4} from '../routes.mjs';
import {smooth} from '../../shrine/forge.mjs';
import {focusTrack} from './camera.mjs';
import {hasBlur,readLens,nextLens,storeLens} from './settings.mjs';

const illustrated=isV4();
const v4=illustrated?await import('../../v4/scene/focus.mjs'):null;
const makeTrack=v4?v4.focusTrack:focusTrack;

function reading(mode){
 if(mode==='gentle')return ['Gentle','Soften the edges in wide views. Keep heroes and targets sharp during close-ups.',
  '<path fill="#196766" d="M2 16q14-18 28 0-14 18-28 0Z"/><circle cx="16" cy="16" r="6"/>'+
  '<path fill="#fff3d4" d="m16 9 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>'];
 if(mode==='sharp'||mode==='low')return [mode==='low'?'Low':'Sharp',mode==='low'?'Lower the camera to see the figures in profile.':'Keep every distance sharp.',
  '<path d="M5 11V5h6m10 0h6v6m0 10v6h-6m-10 0H5v-6"/>'+
  '<path fill="#fff3d4" d="m16 6 2 7 8 3-8 2-2 8-2-8-8-2 8-3Z"/>'];
 return ['Action','Keep heroes and targets sharp. Soften the surroundings only during actions past 1.6× zoom.',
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
 const track=makeTrack(),soften=v4?.filmFocus();
 let mode=readLens(),button,tilt;
 settings.blur=hasBlur(mode);
 const target=()=>Number(mode!=='low');
 if(illustrated)cam.tilt=target();
 function pitch(value){
  if(cam.tilt===value)return;
  cam.tilt=value;
  // Keep an inspected figure clear of the HUD during the change in pitch.
  refit?.();
 }
 function describe(saved=true){
  const [name,info,mark]=reading(mode);
  const next=reading(nextLens(mode))[0];
  button.dataset.mode=mode;
  button.title='Lens '+name+' · Background blur '+(settings.blur?'on':'off')+'. '+info+
   ' Switch to '+next+(next==='Sharp'||next==='Low'?' (blur off)':'')+'.'+(saved?'':' The choice lasts for this page only.');
  button.setAttribute('aria-label',button.title);
  button.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+mark+'</svg>'+
   '<span class="v3-lens-name"><small>'+(illustrated?'Lens':'Blur')+'</small> <span>'+(illustrated||settings.blur?name:'Off')+'</span></span>';
 }
 function change(control){
  const previous=mode;
  mode=nextLens(mode,control);
  settings.blur=hasBlur(mode);
  const saved=storeLens(mode,previous);
  if(button)describe(saved);
  if(illustrated){
   if(capture||settings.reduce||cam.tilt===target()){
    pitch(target());tilt=null;
   }else tilt={at:performance.now(),from:cam.tilt};
  }
  refresh();
  return saved;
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
   button.addEventListener('click',event=>{event.stopPropagation();change('cycle')});
   describe();
  }
  host.append(button);
 }
 function step(now){
  if(!illustrated||!tilt&&cam.tilt===target())return false;
  const k=tilt&&!settings.reduce?smooth(0,336,now-tilt.at):1;
  if(k===1){pitch(target());tilt=null}
  else pitch(tilt.from+(target()-tilt.from)*k);
  return true;
 }
 // In V4, Auto battle stays close and changes actor with every order. A lens
 // that follows them pulls figures in and out of focus, so keep every distance
 // sharp until the player takes over. An order that began under Auto stays
 // sharp to its end, so stopping never flashes the blur back mid-swing. The
 // cinematic view instead keeps one soft background for as long as it is up.
 let autoOrder;
 function frame(view,opts){
  if(settings.auto)autoOrder=opts.clip?.event;
  const film=illustrated&&!!opts.film;
  const sharp=illustrated&&(settings.auto||film||!!autoOrder&&opts.clip?.event===autoOrder);
  const shown=track(view,{zoom:cam.zoom,cinema:settings.cinema,...opts,mode:sharp?'sharp':mode,reduce:settings.reduce,auto:settings.auto});
  return film&&hasBlur(mode)&&!settings.reduce?{...shown,focusBand:soften(shown,opts)}:shown;
 }
 return {mount,step,frame,toggleBlur:()=>change('blur'),get moving(){return !!tilt},get mode(){return mode}};
}

// The later acts update their button in place. The early acts, Varda
// and Glassfen rebuild the menu and restore focus on the new row.
export function blurNotice({blur,reduce}){
 return blur&&reduce?'Reduced motion pauses background blur.':'';
}
export function blurRow(ui,mark,late=false){
 const on=ui.blur;
 if(typeof on!=='boolean')return '';
 const style=late?'data-toggle="graphics"':'class="row" data-do="graphics"';
 const graphics=hasGraphicsChoice()?'<button type="button" '+style+'>'+(isV5()?icon('sun'):mark)+
  (late?'<span>Graphics style</span>':'Graphics style')+'<b class="v3-blur-state" aria-live="polite">'+graphicsName()+'</b></button>':'';
 const command=late?'data-toggle="blur"':'class="row" data-do="blur"';
 const maps=late?'data-toggle="battle-maps"':'class="row" data-do="battle-maps"';
 const terrain=isV5()?'<button type="button" '+maps+'>'+icon('map')+
  (late?'<span>Battle maps</span>':'Battle maps')+'<b class="v3-blur-state" aria-live="polite">'+battleMapsName()+'</b></button>':'';
 return '<button type="button" '+command+' aria-pressed="'+on+'" aria-label="Background blur" aria-describedby="v3-blur-note">'+
  mark+(late?'<span>Background blur</span>':'Background blur')+'<b class="v3-blur-state">'+(on?'On':'Off')+'</b></button>'+
  '<p id="v3-blur-note" role="status">'+blurNotice(ui)+'</p>'+terrain+graphics;
}
