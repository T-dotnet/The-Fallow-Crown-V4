import {clamp,smooth,cos,mix,lerp,sub,shift} from '../../shrine/forge.mjs';
import {makeHunger} from './hunger-model.mjs';
import {harvest} from './hunger-fx.mjs';

const find=(s,id)=>s?.units?.find(u=>u.id===id);
const impact=t=>smooth(.391,.493,t)*(1-smooth(.536,.916,t));

// The same rig serves the fight and Dask's two films. His human figure
// is owned by the film and only meets the wolf at the transformation
// socket. Neither one needs to copy or mutate a combat unit.
export function makeLord(art,b){
 const model=makeHunger(art);
 const {root}=model,origin=b.point(b.spawn.boss);
 root.position.set(...origin);
 const fire=harvest(art,b,model);
 let cut=0,disposed=false;
 function anchor(id){
  if(id==='left'||id==='right')return lerp(model.anchor(id),shift(b.point(b.spawn[id]),0,.941),cut);
  if(id!=='boss')return model.anchor(id);
  const chest=lerp(model.anchor('heart'),model.anchor('head'),.487);
  return lerp(chest,shift(origin,0,.557),cut);
 }
 function update(s,e,progress=1,time=0,reduce=false,view={}){
  const t=clamp(progress);
  const event=e?.kind,entry=event==='entrance',expose=event==='breach'&&e.heroic!=='enrage';
  const attack=event==='sweep'||event==='decree';
  const motion=reduce?+(t>=.46):t;
  const strength=id=>{
   const start=find(s,id),end=find(e?.frame,id);
   const max=start?.max??end?.max??1,initial=start?.hp??max;
   return clamp(mix(initial,end?.hp??initial,smooth(.421,.779,motion))/max);
  };
  const damage=id=>e?.hits?.find(h=>h.id===id&&(h.dead||h.damage>0));
  const hurt=id=>!reduce&&damage(id)?impact(t):0;
  const broken=id=>{
   if(find(s,id)?.hp===0)return 1;
   if(damage(id)?.dead||find(e?.frame,id)?.hp===0)return smooth(.437,.992,motion);
   return 0;
  };
  const phase=e?.heroic==='enrage'&&motion>=.46?2:s.phase??0,film=view.film,filmProgress=clamp(view.filmProgress??0);
  const returning=Number.isFinite(view.release);
  const victory=event==='win',lethal=broken('boss');
  const defeat=reduce?+(victory||s.result==='win'):victory?.217+.783*smooth(.031,.934,t):
   s.result==='win'?1:.217*lethal;
  const fall=returning?1:film==='fall'?smooth(.003,.981,filmProgress):film?0:defeat;
  const pose={
   actor:e?.actor,attack:attack?t:0,reduce,film,filmProgress,
   enter:clamp(view.entrance??(entry?t:1)),release:clamp(view.release??0),phase,
   open:expose?smooth(.123,.818,motion):phase?1:0,
   target:attack&&e.to?sub(b.point(e.to),origin):[0,0,4],
   hit:hurt('boss'),hurtLeft:hurt('left'),hurtRight:hurt('right'),
   left:strength('left'),right:strength('right'),leftBreak:broken('left'),rightBreak:broken('right'),
   stagger:event==='breach'&&!reduce?smooth(.102,.387,t)*(1-smooth(.431,.935,t)):0,
   feed:e?.order==='feed'&&!reduce?smooth(.043,.399,t)*(1-smooth(.421,.955,t)):0,
   fall,section:film?0:smooth(.419,-.313,cos(view.yaw??0)),bearing:film?0:view.yaw??0
  };
  cut=pose.section=model.pose(time,pose);
  fire.update(e,t,time,pose,view.yaw==null||view.pitch==null?{yaw:0,pitch:.478}:view);
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  fire.dispose();
  model.dispose();
 }
 return {root,anchor,update,dispose};
}
