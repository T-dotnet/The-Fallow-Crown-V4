import {impactLabel} from '../v5/reactions.mjs';
import {standing,birdParts} from './roster.mjs';
import {glyph} from './hud-signs.mjs';
import {life,parts,esc} from './hud-orders.mjs';
import {rigOf} from '../dungeon/rules.mjs';
import {labelPoint} from '../varda/hud.mjs';

function height(b,s,u){
 if(u.body==='gulletLily')return 5.21;
 if(u.egg)return .99;
 if(b.boss&&birdParts.includes(u.id)){
  if(b.id==='firebird')return u.id==='boss'?5.01:3.35;
  return u.id==='boss'?4.2:2.06;
 }
 return u.side!=='enemy'?1.64:u.id==='thorn'?1.34:1.7;
}
export function makeMarks(node,board,rules,world){
 const pool=new Map();
 let frame=0;
 function mark(name,at,origin,point,label,css,html){
  if(!point)return;
  let slot=pool.get(name);
  if(!slot){
   slot={el:document.createElement(at?'button':'span')};
   pool.set(name,slot);node.append(slot.el);
  }
  slot.frame=frame;
  const {el}=slot;
  if(el.hidden)el.hidden=false;
  if(el.className!==css)el.className=css;
  if(el.title!==label||at&&el.dataset.key!==at){
   el.title=label;el.innerHTML=html;
   if(at){el.dataset.do='tile';el.dataset.key=at;el.setAttribute('aria-label',label)}
  }
  const [x,y]=point,dx=origin[0]-x,dy=origin[1]-y;
  // Remember the projected numbers directly. Reading CSS strings back
  // can round fractional positions on moving heads and scythe claws.
  if(slot.x!==x||slot.y!==y){
   slot.x=x;slot.y=y;
   el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
  }
  if(slot.dx!==dx||slot.dy!==dy){
   slot.dx=dx;slot.dy=dy;
   el.style.setProperty('--length',Math.hypot(dx,dy)+'px');
   el.style.setProperty('--angle',Math.atan2(-dx,dy)+'rad');
  }
 }
 function project(at,h){
  const c=board.cell(at);
  return world.art.project([c.x,c.y+h,c.z]);
 }
 let last,mode,legal,attacks,sites;
 function place(s,ui,clip,[w,h],insets){
  if(ui.clean||s.result||ui.open)return;
  if(clip){
   const t=clip.progress;
   if(t<.415||t>.974)return;
   for(const hit of clip.event.hits){
    const n=hit.damage;
    const text=impactLabel(s,clip.event,hit)||(n>0?'−'+n:n<0?'+'+(-n):hit.guarded?'Guard':'');
    if(!text||!board.cell(hit.at))continue;
    const anchor=birdParts.includes(hit.id)&&world.cast.lord?.anchor(hit.id);
    const p=anchor?world.art.project([anchor[0],anchor[1]+.3+t,anchor[2]]):project(t>.8&&hit.to||hit.at,.77+t);
    mark('impact-'+hit.id,null,p,p,text,'impact'+(n<0?' healing':''),esc(text));
   }
   return;
  }
  if(ui.auto)return;
  if(s!==last||mode!==ui.mode){
   last=s;mode=ui.mode;
   legal=rules.targets(s,mode);attacks=rules.targets(s,'strike');sites=rules.stations(s);
  }
  const small=w<670||h<485;
  const box={left:8,right:w-(insets.right||0),top:insets.top-3,bottom:h-insets.bottom+6};
  const taken=[],avoid=legal.map(at=>project(at,.05));
  const counters=world.art.counters;
  if(counters)taken.push(...counters.values());
  const halo=world.art.illumination?.haloBounds(world.art.project);
  if(halo)taken.push(halo);
  const actors=s.units.filter(u=>u.hp&&!u.swallowed&&!(s.airborne&&birdParts.includes(u.id)));
  const cue=ui.target||ui.cursor;
  for(const u of actors){
   const disc=counters?.get(u.id);
   if(disc&&u.id===s.active&&(mode==='move'||mode==='jump')&&legal.includes(cue))continue;
   const joint=birdParts.includes(u.id)&&(world.cast.lord||world.cast.bird)?.anchor(u.id),face=joint&&u.id==='boss';
   const origin=disc?[disc[0],disc[1]-disc[3]-3]:joint?world.art.project(joint):project(u.at,height(board,s,u));
   const current=u.id===s.active;
   const active=legal.includes(u.at)||mode==='move'&&attacks.includes(u.at);
   const effect=u.guard||u.ward?'guard':u.egg?'phase':'';
   const badge=u.egg?'◷ '+u.hatch:effect?glyph(effect):'';
   const ship=board.boss&&birdParts.includes(u.id);
   const label=parts(u.name,u.hp+' / '+u.max+' HP',u.at,u.side==='captive'?'Captive · Stand beside the cage to free':u.egg?'Hatches in '+u.hatch+' rounds':u.guard?'Guarding':u.ward?'Warded':'');
   const scale=w/(world.art.camera.right-world.art.camera.left);
   let x=origin[0],y=origin[1]-(small?8:13);
   if(face){
    // The fan reaches into the HUD on small displays. Use a lateral
    // leader whenever there is no space above the diadem.
    y-=scale*1.85;
    if(y<box.top+12){
     x+=(x>w/2?-1:1)*Math.max(50,scale*1.95);
     y=origin[1]-scale*1.14;
    }
   }else if(joint&&world.cast.lord&&['daybreak','throne','king'].includes(rigOf(board,s))){
    // The paw sits directly above the next walkable step. Lead its
    // counter out to the bank instead of covering an adjacent fighter.
    const [centre]=world.art.project(world.cast.lord.anchor('boss'));
    x+=Math.sign(origin[0]-centre||(u.id==='left'?-1:1))*Math.max(29,scale*1.14);
    y+=scale*.32+8;
    if(origin[0]>=box.left&&origin[0]<=box.right)x=Math.max(box.left,Math.min(box.right,x));
    if(origin[1]>=box.top&&origin[1]<=box.bottom)y=Math.min(box.bottom,y);
   }else if(joint)y+=scale*.91+16;
   else if(ship&&u.id!=='boss')x+=(x>=w/2?1:-1)*Math.max(14,scale*.44);
   const point=labelPoint([x,ship?Math.max(y,box.top):y],box,u.egg?54:small?38:48,small?18:25,taken,avoid);
   const css='unit '+u.side+(current?' chosen':'')+(active?' targetable':'')+(ship?' sentinel':'');
   mark('unit-'+u.id,u.at,origin,point,label,css,'<span>'+badge+(u.egg?' · ':'')+u.hp+'</span>'+life(u));
  }
  for(const at of sites){
   if(standing(s,at))continue;
   const origin=project(at,.48);
   const point=labelPoint([origin[0],origin[1]-12],box,46,22,taken,avoid);
   mark('site-'+at,at,origin,point,rules.verb(s,at)+' · '+at,'site beacon',glyph('lantern')+at);
  }
  if(cue&&board.cell(cue)&&!standing(s,cue)&&!sites.includes(cue)){
   const origin=project(cue,.062);
   mark('cursor',cue,origin,labelPoint([origin[0],origin[1]-24],box,40,21,taken,avoid),cue,'marker destination',cue);
  }
 }
 return (s,ui,clip,size,insets)=>{
  frame++;
  place(s,ui,clip,size,insets);
  // A button that stays visible should keep its focus across idle frames.
  for(const slot of pool.values())if(slot.frame!==frame&&!slot.el.hidden)slot.el.hidden=true;
 };
}
