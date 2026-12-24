// Version 5's opening for "A House in the Ring". The title is the story: one
// red house standing alone in the fallow ring around Varda. It opens the film
// as a miniature on the carver's desk (overture-set.mjs); this module keeps the
// shared clock and lays the lettering over it.
//
// Every pose is a function of the film clock, so pausing, seeking and replaying
// from the chapter list show the same frame as natural playback.
import {isV5} from './edition.mjs';
import {smooth} from '../../shrine/forge.mjs';

// Seconds. The models are folded away before Mara paints the house herself.
export const length=5;
// Reduced motion holds one finished picture, then dips through dark to the map.
export const still={at:3,cut:2.45};

export function lettering(time,{reduced=false,prompt=false}={}){
 if(prompt)return {gild:1,words:1,dip:0,done:false};
 if(reduced)return {
  gild:1,words:1-smooth(1.9,2.25,time),
  dip:smooth(2.05,still.cut,time)*(1-smooth(still.cut,2.85,time)),
  done:time>=2.85
 };
 return {
  gild:smooth(.35,1.7,time),
  // The title sits above the picture, so Mara can begin beneath it.
  words:1-smooth(3.25,3.9,time),
  dip:0,done:time>=length
 };
}

// Returns a painter for the player's clock, or nothing for the other editions.
export function overture(film,opening){
 if(!isV5()||!opening?.insertAdjacentHTML)return null;
 opening.insertAdjacentHTML('afterbegin','<i class="ov5-veil" aria-hidden="true"></i>');
 film.classList.add('has-v5-overture');
 return (time,state)=>{
  const p=lettering(time,state);
  film.classList.toggle('in-overture',!p.done&&p.words>0);
  film.classList.toggle('overture-done',p.done);
  if(p.done)return;
  const set=(name,value)=>opening.style.setProperty(name,value.toFixed(4));
  set('--gild',p.gild);set('--words',p.words);set('--dip',p.dip);
 };
}
