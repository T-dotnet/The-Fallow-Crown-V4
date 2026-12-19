import {soldier} from './figures.mjs';
import {wearJob} from './vesture.mjs';
import {wearGear} from './gear.mjs';
import {dress as dressRegent} from '../varda/cast-regalia.mjs';
import {axes,frame} from './director.mjs';
import {add,shift,mul,Forge,gold,brass,gilt,METAL,TAU,arc} from './forge.mjs';

export const dais=[2.207,2.402,-2.773];
export function portraitView(w,h,dock,zoom,lift){
 const yaw=-.394,pitch=.157;
 const {right,up}=axes(yaw,pitch);
 const availableW=w-dock.right,availableH=h-dock.bottom;
 const span=Math.max(2.253*w/availableW,1.936*w/availableH)/zoom;
 const y=.68+Math.max(0,zoom-1)*.251+lift;
 const adjust=add(mul(right,(dock.right*.5)/w*span),mul(up,-dock.bottom*.5/w*span));
 return frame(add(shift(dais,0,y),adjust),span,yaw,pitch);
}
export function wardrobe(art,units){
 const cache=new Map([['warden-sword-sun',units.mara]]);
 let current='warden-sword-sun';
 const stone=new Forge();
 stone.lathe(dais,[[-.032,.76],[-.009,.75],[.004,.69],[.008,.678]],i=>['122635',brass,'1b3444'][i],METAL,48);
 stone.ring(shift(dais,0,.009),.613,.62,gold,METAL,64);
 stone.ring(shift(dais,0,.009),.47,.475,brass,METAL,64);
 for(let i=0;i<32;i++){
  const t=TAU*i/32;
  stone.quad(arc(dais,t,.61,.011),arc(dais,t-.044,.556,.011),arc(dais,t,i%2?.523:.478,.011),arc(dais,t+.044,.556,.011),i%2?brass:gilt,METAL);
 }
 const disc=stone.bake(art.solids,art.paint);disc.visible=false;
 return function dress(p,show){
  disc.visible=show;
  if(!p)return;
  const key=[p.job,p.weapon,p.shield].join('-');
  if(key===current){
   units.mara.fitting=show?p:null;
   return;
  }
  units.mara.root.removeFromParent();
  if(!cache.has(key)){
   const a=soldier('mara',art);
   if(p.job==='regent')dressRegent(a,art,p);
   else {wearJob(a,art,p.job);wearGear(a,art,p)}
   cache.set(key,a);
  }
  units.mara=cache.get(key);
  units.mara.fitting=show?p:null;
  art.actors.add(units.mara.root);
  current=key;
  // Keep the last eight fittings warm when browsing the collection.
  if(cache.size>8){
   const expired=cache.keys().next().value;
   if(expired===key)return;
   const a=cache.get(expired);cache.delete(expired);
   a.root.traverse(n=>{if(n.isMesh){n.geometry.dispose();if(n.material!==art.paint)n.material.dispose()}});
  }
 };
}
