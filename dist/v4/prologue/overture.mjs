// Version 4a's opening for "A House in the Ring". The frontispiece already
// holds the story: a red house alone beside the river. A gilt ring is ruled
// around it, the light spreads out to the angels and the wheat, the title is
// laid in gold on the water, and the ring opens onto Mara's map.
//
// Every pose is a function of the film clock, so pausing, seeking and replaying
// from the chapter list show the same frame as natural playback.
import {isV4} from '../../v3/routes.mjs';

// The painting's size and the middle of the house, read from its top left.
const plate={width:1672,height:941,x:.5715,y:.478};
export const length=3.4;
// The consent sheet and reduced motion show the finished composition.
const composed=1.9;

const clamp=v=>Math.min(1,Math.max(0,v));
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};

// Cover the screen like object-fit, keeping the house as near the middle as
// the painting allows. The ring belongs above the lettering, which starts at
// `floor`. When it would not fit there, the painting rides up and leaves only
// its dark water behind.
export function layout(width,height,floor=height){
 const w=Math.max(width,height*plate.width/plate.height);
 const h=w*plate.height/plate.width;
 const x=Math.min(0,Math.max(width-w,width*.5-plate.x*w));
 const covered=Math.min(0,Math.max(height-h,height*.44-plate.y*h));
 const wanted=Math.min(w*.105,width*.4,height*.23);
 const y=Math.min(covered,Math.max(wanted*1.05,floor-wanted-10)-plate.y*h);
 const hx=x+plate.x*w,hy=y+plate.y*h;
 const ring=Math.max(Math.min(wanted,floor-hy-10),wanted*.7);
 // Far enough to carry the rim past the most distant corner.
 const reach=Math.hypot(Math.max(hx,width-hx),Math.max(hy,height-hy));
 return {w,h,x,y,hx,hy,ring,reach};
}

export function pose(time,{reduced=false,prompt=false}={}){
 if(prompt)time=composed;
 // The lettering clears the water before Mara's first line at 2.4 seconds.
 const fade=ease(2.05,2.4,time);
 if(reduced&&!prompt)return {
  draw:1,light:1,gild:1,words:1-fade,push:1,iris:0,
  opacity:1-ease(2.1,2.45,time),done:time>=2.45
 };
 // The iris starts slowly, as a held breath, then carries the eye through.
 const open=prompt?0:clamp((time-2.25)/(length-2.25));
 return {
  draw:ease(0,1.05,time),
  light:ease(.6,1.75,time),
  gild:ease(.25,1.25,time),
  words:prompt?1:1-fade,
  push:1+.055*ease(0,2.4,time)+.5*open*open*open,
  iris:open*open*(2-open),
  opacity:1,
  done:!prompt&&time>=length
 };
}

const star='<path d="M0-5 1.2-1.2 5 0 1.2 1.2 0 5-1.2 1.2-5 0-1.2-1.2Z"/>';
const rim='<svg class="ov-ring" viewBox="-110 -110 220 220">'+
 '<g transform="rotate(-90)" fill="none">'+
 '<circle class="ov-line ov-bed" r="96" pathLength="1"/>'+
 '<circle class="ov-line ov-gold" r="99.5" pathLength="1"/>'+
 '<circle class="ov-line ov-fine" r="92" pathLength="1"/>'+
 '</g><g class="ov-seeds">'+
 Array.from({length:32},(_,i)=>{
  const a=Math.PI*2*(i+.5)/32-Math.PI/2;
  return '<circle style="--i:'+i+'" cx="'+(95.8*Math.cos(a)).toFixed(2)+'" cy="'+(95.8*Math.sin(a)).toFixed(2)+'" r="1.25"/>';
 }).join('')+
 '</g><g class="ov-points">'+
 [[0,-103],[103,0],[0,103],[-103,0]].map(([x,y],i)=>'<g style="--i:'+i*8+'" transform="translate('+x+' '+y+')">'+star+'</g>').join('')+
 '</g><g class="ov-nib"><circle r="2.4" cy="-99.5"/></g></svg>';

const markup='<div class="overture" aria-hidden="true">'+
 '<div class="ov-plate"><i class="ov-under"></i><i class="ov-lit"></i><i class="ov-lamp"></i></div>'+
 '<div class="ov-veil"></div>'+rim+'</div>';

// Returns a painter for the player's clock, or nothing for the older editions.
export function overture(film,opening){
 if(!isV4()||!opening?.insertAdjacentHTML)return null;
 opening.insertAdjacentHTML('afterbegin',markup);
 film.classList.add('has-overture');
 const lettering=opening.querySelector('.frontispiece');
 return (time,state)=>{
  const p=pose(time,state);
  film.classList.toggle('in-overture',!p.done&&time<2.6);
  film.classList.toggle('overture-done',p.done);
  if(p.done)return;
  const height=film.clientHeight||720;
  const at=layout(film.clientWidth||1280,height,lettering?.offsetTop||height);
  const set=(name,value)=>opening.style.setProperty(name,value);
  const px=v=>v.toFixed(2)+'px';
  set('--ov-x',px(at.x));set('--ov-y',px(at.y));
  set('--ov-w',px(at.w));set('--ov-h',px(at.h));
  set('--hx',px(at.hx));set('--hy',px(at.hy));
  const iris=p.iris*(at.reach+at.ring*.2);
  set('--ring',px(Math.max(at.ring*(1+.03*p.light),iris)));
  set('--iris',px(iris));
  // The lamp starts just inside the ring, then finds the edges of the board.
  set('--reach',px(at.ring*.82+p.light*at.reach*1.2));
  set('--draw',p.draw.toFixed(4));
  set('--gild',p.gild.toFixed(4));
  set('--words',p.words.toFixed(4));
  set('--push',p.push.toFixed(4));
  set('--ov-opacity',p.opacity.toFixed(4));
 };
}
