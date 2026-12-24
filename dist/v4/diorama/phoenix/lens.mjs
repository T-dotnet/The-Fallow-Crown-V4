// Lantern Gate's camera. The game's lens decides what to film; during Auto its
// shots of the bird, the brood and the company join into one steady glide,
// where the game cuts back to the whole court between actions.
import {makeLens as original} from '/lantern/lens.mjs';
import {mobileDisplay} from '/shrine/resolution.mjs';
import {glide,calm,grand} from '../realm/director.mjs';
export function makeLens(world,board,ui,actor,refresh){
 const lens=original(world,board,ui,actor,refresh),slide=glide();
 let hold=null,free=-Infinity,time=0,leaving=0;
 const own=Object.defineProperties({},Object.getOwnPropertyDescriptors(lens));
 for(const name of ['pan','zoom','rotate','button'])own[name]=(...a)=>{free=time+1.75;hold=null;slide.clear();return lens[name](...a)};
 own.sample=(state,clip,clock,now)=>{
  const shot=lens.sample(state,clip,clock,now),base=lens.tactical;time=clock;
  if(ui.reduce||!ui.cinema||ui.capture){slide.clear();hold=null;return shot}
  if(!ui.auto||state.result){
   hold=null;if(!slide.live)return shot;
   if(!leaving)leaving=clock;
   if(clock-leaving>1.4||!slide.far(shot)){slide.clear();leaving=0;return shot}
   return slide.step(shot,clock);
  }
  leaving=0;
  if(clock<free)return shot;
  const phone=mobileDisplay(),e=clip?.event;
  if(shot!==base){
   const special=['gust','dive','launch','rebirth','breach','summon'].includes(e?.kind);
   hold=special?grand(shot,base,phone):calm(shot,base,phone);
  }else if(!hold)hold=calm({...base,look:board.point(actor().at)??base.look,span:base.span*.6},base,phone);
  if(!slide.live)slide.step(shot,clock);
  return slide.step(hold,clock);
 };
 Object.defineProperty(own,'sliding',{get:()=>lens.sliding||slide.live&&!!hold&&slide.far(hold)});
 return own;
}
