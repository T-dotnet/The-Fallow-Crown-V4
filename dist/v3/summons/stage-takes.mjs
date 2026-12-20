import {heroicCalls} from '../heroic/rewards.mjs';
import {echoes} from '../../lantern/honours.mjs';
import {frame} from '../../varda/scene-lens.mjs';
import {shift,clamp,smooth} from '../../shrine/forge.mjs';

// The gallery uses private exhibition battles. Learning these echoes
// here has no bearing on the current company, its relics or its journal.
export const orders=Object.freeze([...[...echoes,...heroicCalls].map(x=>x.order),'oath']);
const healing=new Set(['vesna','deluge','harbour','iney']);

export function rehearse(rules){
 const profile={travellers:['guard','mage'],fielded:['guard','mage'],turnOrder:'party',
  cleared:echoes.map(item=>item.id),heroic:{cleared:heroicCalls.map(item=>item.id)}};
 const cast=rules.start(profile);
 const records=new Map();
 for(const order of orders){
  let state=structuredClone(cast);
  const mara=state.units.find(u=>u.id==='mara');
  // Give healing, revival and dousing work to do. Everything that
  // follows, including the hit tiles, comes from the real order resolver.
  if(healing.has(order)){
   for(const u of state.units)if(u.side==='hero')u.hp-=15;
  }
  if(order==='hunger'){
   // The grain passes from the wolf's jaws to the most injured ally.
   state.units.find(u=>u.id==='guard').hp-=25;
  }
  if(order==='volnya'){
   for(const u of state.units)if(u.side==='hero')u.focus=u===mara?2:1;
  }
  if(order==='harbour'){
   for(const u of state.units)if(u.side==='hero')state.fire[u.at]=2;
  }
  if(order==='summon'){
   const fallen=state.units.find(u=>u.id==='sela');
   fallen.hp=0;fallen.ap=0;
   state.timeline=state.timeline.filter(id=>id!==fallen.id);
  }
  if(order==='oath')state=rules.apply(state,'select','guard').state;
  const result=rules.apply(state,order,mara.at);
  const event=result.events.find(e=>e.order===order);
  if(!result.ok||!event)throw new Error('Cannot stage '+order+' · '+result.reason);
  records.set(order,{state,event});
 }
 return {cast,records};
}

// Frame just the company and the real recipients of the call. The rest
// of the quarry recedes around them. The battle HUD reserves no space.
function baseShot(board,state,event,ratio){
 const points=[];
 for(const a of state.units){
  if(a.side!=='hero'&&!event.tiles.includes(a.at))continue;
  const p=board.point(a.at);
  points.push(p,shift(p,0,a.side==='hero'?1.92:2.16));
 }
 return frame(points,ratio,-.318,.51,7.63,1.114);
}

// Keep the full silhouette in the reveal. In particular the thresher
// throws its blades above the cab, and the Oath's bow and stern need
// room on a portrait phone. Leave the hand and face close-ups intact.
function reveal(view,order,t){
 const gate=(a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
 if(order==='harvest'){
  const k=gate(.04,.17,.308,.461);
  const lift=gate(.209,.249,.274,.305)*.387;
  view.span*=1+.246*k;
  view.look=shift(view.look,.417*k*Math.cos(view.yaw),lift,-.417*k*Math.sin(view.yaw));
 }else if(order==='oath'){
  const k=gate(.22,.348,.439,.505);
  view.span+=k*(Math.max(6.72,view.span*1.082)-view.span);
 }else if(order==='deluge')view.span*=1+.087*gate(.033,.15,.361,.525);
 else if(order==='vesna')view.span*=1+.076*gate(.235,.344,.378,.451);
}

export function present(world,board,take,time,progress,ratio,reduce){
 const {state,event}=take;
 const t=Number.isFinite(progress)?clamp(progress):0;
 const base=baseShot(board,state,event,ratio);
 // The original Oath and Reprieve compare camera identity when deciding
 // whether to show the spirit's backdrop. Pass their actual shot through.
 const view=world.summonView(state,event,t,ratio,base);
 reveal(view,event.order,t);
 // Unlike the earlier procession cameras the late echoes hold their last
 // shot. Ease back to the same battleground before a replay starts.
 if(['summon','bastion','harbour','river'].includes(event.order)||heroicCalls.some(c=>c.order===event.order)){
  const k=smooth(.008,.144,t)*(1-smooth(.854,1,t));
  view.look=view.look.map((x,i)=>base.look[i]+k*(x-base.look[i]));
  for(const key of ['yaw','pitch','span'])view[key]=base[key]+k*(view[key]-base[key]);
 }
 // A reduced-motion gallery presents a single selected frame, with a
 // fixed ambient clock. Battle's 'reduce' would omit entire summons.
 world.draw({state:t===1?event.frame:state,clip:t===1?null:{event,progress:t},
  view,time:2.47+(reduce?0:t*time),reduce:false,clean:true,mode:'',lines:false,
  threats:false,redraw:true});
}
