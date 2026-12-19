import {add,clamp,lerp,location} from './glassfen-world.mjs';
const easing=x=>{x=clamp(x);return x*x*(3-2*x);};
const combat=new Set(['strike','lightning','frost','ember','lantern','beacon','jump','spit','charge','parry','dodge','counter','defeat']);
export function referenceShot({inspect,portrait,aspect,compare}){
 if(!compare||!['mara','mire'].includes(inspect))return null;
 return {target:add(location('hollow'),[0,portrait?.865:.47,0]),
  zoom:portrait?(aspect<1?.065:.070):(aspect<1?.160:.193),pitch:portrait?2.65:4.7,
  yaw:.61,impact:0,push:1,view:'inspect'};
}
export function lensPlan({s,fx,inspect,portrait=false,progress,zoom,cinema,reduce,aspect,compare=false,fenWarden=false}){
 const reference=referenceShot({inspect,portrait,aspect,compare});if(reference)return reference;
 const wide=s.map==='canopy'?[0,1.26,-.45]:[0,.57,.10], normalScale=s.map==='canopy'?(zoom?.88:1.085):(zoom?.80:1);
 if(inspect){
  const u=inspect==='mara'?{at:s.at}:s.foes.find(v=>v.id===inspect);
  if(u){
   const face=portrait&&(inspect==='mara'||inspect==='mire');
   return {target:add(location(u.at),[0,face?(inspect==='mara'||fenWarden&&inspect==='mire'?.865:.69):inspect==='thorn'?.33:.47,0]),
    zoom:face?(aspect<1?.065:.070):(aspect<1?.160:.193),pitch:face?2.65:4.7,
    yaw:.61,impact:0,push:1,view:'inspect'};
  }
 }
 const action=cinema&&fx&&combat.has(fx.kind)&&!reduce&&progress<1;
 if(!action)return {target:wide,zoom:normalScale,pitch:12.4,yaw:-.17,impact:0,push:0,view:'board'};
 const from=location(fx.from??(fx.actor==='mara'?s.at:fx.at)??s.at);
 const to=location(fx.to??fx.at??fx.path?.at(-1)??s.at);
 const distant=Math.hypot(to[0]-from[0],to[2]-from[2]);
 const push=easing(progress/.26)*(1-easing((progress-.77)/.23));
 const beat=fx.kind==='jump'?.68:fx.kind==='frost'?.46:.39;
 const impact=Math.exp(-((progress-beat)**2)/.0038)*push;
 const isSpell=['lightning','ember','frost','lantern','beacon'].includes(fx.kind);
 const isMelee=['strike','charge','counter','parry','defeat'].includes(fx.kind);
 // First establish the exchange, then cut tighter around the point of impact.
 const hitHold=easing((progress-.24)/.16)*(1-easing((progress-.66)/.18));
 const establish=distant>2.6?.58:distant>1.3?.40:.32;
 const close=aspect<.9?.20:isSpell?.182:.207;
 const frameStart=lerp(from,to,distant>3?.70:.58);
 const frameHit=lerp(from,to,isSpell||fx.kind==='defeat'?.96:isMelee?.72:.69);
 const frame=add(lerp(frameStart,frameHit,hitHold),[0,fx.kind==='jump'?.50:.44,0]);
 const lensScale=establish+(close-establish)*hitHold;
 return {target:lerp(wide,frame,push),zoom:normalScale+(lensScale-normalScale)*push-impact*.022,pitch:12.4-7.6*push,
  yaw:-.17+(.42+.23*hitHold)*push,impact,push,view:'action'};
}
