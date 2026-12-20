import {clamp,smooth,cos,mix,lerp,sub,shift} from '../../shrine/forge.mjs';
import {makeKamen} from './kamen-model.mjs';
import {sparks} from './kamen-fx.mjs';

const find=(s,id)=>s?.units?.find(u=>u.id===id);
const impact=t=>smooth(.388,.493,t)*(1-smooth(.53,.911,t));

// Kamen is one rig with three independently damageable locations. Do not
// infer the surviving limbs from his phase. A fault can break either one
// in the very same event as an ordinary hit, before exposure is announced.
export function makeLord(art,b){
 const model=makeKamen(art);
 const {root}=model,origin=b.point(b.spawn.boss);
 root.position.set(...origin);
 const fire=sparks(art,b,model);
 let cut=0,disposed=false;
 function anchor(id){
  if(id!=='boss')return model.anchor(id);
  // One tap region covers the face and the furnace. On a rear cutaway
  // its pick point stays with the upright seal at the G3 plinth.
  const chest=lerp(model.anchor('heart'),model.anchor('head'),.46);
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
  const victory=event==='win',lethal=broken('boss');
  const fall=reduce?+(victory||s.result==='win'):victory?.227+.773*smooth(.031,.967,t):
   s.result==='win'?1:.227*lethal;
  const phase=s.phase??0;
  const pose={
   actor:e?.actor,attack:attack?t:0,reduce,
   enter:entry?clamp(view.entrance??t):1,phase,
   open:expose?smooth(.123,.818,motion):phase?1:0,
   target:attack&&e.to?sub(b.point(e.to),origin):[0,0,4],
   hit:hurt('boss'),hurtLeft:hurt('left'),hurtRight:hurt('right'),
   left:strength('left'),right:strength('right'),leftBreak:broken('left'),rightBreak:broken('right'),
   stagger:event==='breach'&&!reduce?smooth(.102,.387,t)*(1-smooth(.431,.935,t)):0,
   fall,section:smooth(.312,-.57,cos(view.yaw??0)),bearing:view.yaw??0
  };
  cut=pose.section;
  model.pose(time,pose);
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
