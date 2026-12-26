// A broader performance, laid over the game's own choreography for every
// figure on the shared skeleton. Wind-ups sit back, blows step in, and a hit
// knocks its victim away from the hand that struck it, on real footsteps.
// Everything is a function of the order's clock. The frames around contact
// belong to the game's weapon solver, so nothing here moves them.
export * from '/shrine/motion.mjs';
import {animate as original} from '/shrine/motion.mjs';
import {clamp,smooth} from '../../../shrine/forge.mjs';

const {sin,cos,PI,min,max}=Math,hit=.46;
const arc=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const swings=new Set(['strike','spear','bash']);
const spells=new Set(['lightning','tempest','ember','frost','sunburst','harvest','rally','sanctuary','lantern','beacon']);
// What each figure is going through, set by the stage once a frame.
const cues=new WeakMap();
export const cueOf=a=>cues.get(a);
export function cue(units,state,clip){
 const e=clip?.event,from=e&&units[e.actor]?.root?.position;
 for(const u of state.units){
  const a=units[u.id];
  if(!a?.root)continue;
  const h=e?.hits?.find(v=>v.id===u.id),blow=h&&e.actor&&e.actor!==u.id&&from;
  cues.set(a,{
   wound:u.hp>0&&u.max?1-smooth(.18,.48,u.hp/u.max):0,
   harm:blow&&!h.dodged?max(0,h.damage||0):0,guarded:!!h?.guarded,dead:!!h?.dead,
   x:blow?from.x:0,z:blow?from.z:0,moved:!!h&&h.to!==undefined&&h.to!==h.at
  });
 }
}
// The feet as the game would stand them, so a step starts and ends there.
function stance(p,sign){
 const lead=sign===1;
 return {sign,x:sign*(.134+.027*p.guarded+.008*p.rest),z:-sign*.09+p.rest*(lead?-.068:.016)+(lead?.237*p.drive:-.059*p.back),
  turn:sign*(.182+p.rest*(lead?.247:-.068))};
}
function stagger(a,p,t,c){
 const u=(t-hit)/(1-hit);
 if(u<=0||u>=1)return;
 const yaw=a.root.rotation.y,angle=Math.atan2(c.x-a.root.position.x,c.z-a.root.position.z)-yaw;
 const force=clamp(c.harm/11,.25,1),shock=arc(u,0,.13,.2,.62)*force;
 const ax=-sin(angle),az=-cos(angle);
 // The game recoils straight back. Turn that toward the true line.
 p.lean+=(.34*(1+az)+.12*az)*shock;p.tilt+=-.36*ax*shock;p.pitch+=(.2*(1+az)-.1)*shock;
 p.look+=.18*sin(angle)*shock;
 p.hand.x+=.05*shock;p.hand.y+=.05*shock;p.left.x-=.07*shock;p.left.y+=.06*shock;
 p.flex+=.16*shock;p.trail=(p.trail||0)-.3*ax*shock;
 if(c.moved||c.dead||p.feet||p.jump)return;
 const far=(c.guarded?.09:.13+.17*force)/a.root.scale.x;
 const body=smooth(0,.19,u)*(1-smooth(.56,.96,u));
 p.x+=ax*far*body;p.z+=az*far*body;p.y-=.055*force*arc(u,.10,.27,.36,.70);
 // Braced behind a shield, both soles skid. Otherwise the far foot catches
 // the weight first, the near one follows, and they walk back in turn.
 const feet=a.legs.map(l=>stance(p,l.sign));
 const first=feet[0].x*ax+feet[0].z*az>feet[1].x*ax+feet[1].z*az?0:1;
 p.feet=feet.map((f,i)=>{
  const lead=i===first,out=c.guarded?smooth(0,.17,u):lead?smooth(.02,.21,u):smooth(.17,.38,u);
  const back=lead?smooth(.76,.95,u):smooth(.56,.76,u),k=out*(1-back)*(lead?1.18:.72);
  const up=c.guarded?0:lead?arc(u,.02,.10,.11,.21)+.7*arc(u,.76,.85,.86,.95):.7*arc(u,.17,.27,.28,.38)+.7*arc(u,.56,.65,.66,.76);
  return {width:f.x+ax*far*k,forward:f.z+az*far*k,floor:0,lift:.062*up,pitch:.2*up,turn:f.turn,roll:0};
 });
}
function blow(p,t,kind){
 const coil=arc(t,.02,.19,.23,.40),drive=arc(t,.25,.41,.50,.80),through=arc(t,.50,.62,.68,.92),settle=arc(t,.74,.85,.88,1);
 const heavy=kind==='bash'?.7:1;
 p.z+=-.085*coil+.055*drive+.050*through;p.y-=.052*coil+.020*drive+.038*through-.016*settle;
 p.drive+=.34*drive;p.leadLift=(p.leadLift||0)+.040*arc(t,.22,.31,.33,.42);
 p.turn+=heavy*(.24*coil-.22*through+.08*settle);p.lean+=-.13*coil+.12*through-.06*settle;
 p.look+=-.21*coil+.18*through;p.pitch-=.05*coil-.05*through;
 p.hand.y+=.035*coil;p.hand.z-=.035*coil;
 p.trail=(p.trail||0)+.22*coil-.38*through+.15*settle;p.flex+=.16*coil+.26*through;
}
function cast(p,t){
 const gather=arc(t,.02,.20,.25,.40),send=arc(t,.36,.46,.54,.80),sway=arc(t,.62,.76,.82,1);
 p.y-=.045*gather-.008*send+.016*sway;p.z+=-.035*gather+.055*send;
 p.lean+=.07*gather-.05*arc(t,.28,.38,.40,.47)+.075*send;p.pitch+=.08*gather-.07*send;
 p.drive+=.36*send;p.left.x-=.05*send;p.left.y+=.07*send-.04*gather;
 p.trail=(p.trail||0)+.10*gather-.16*send+.07*sway;p.flex+=.10*gather+.26*send;
}
function shoot(p,t){
 const set=arc(t,.02,.16,.28,.36),kick=arc(t,.372,.41,.43,.66),lower=arc(t,.60,.76,.82,1);
 p.y-=.030*set+.014*lower;p.z+=-.030*set-.028*kick;p.lean+=-.035*set-.055*kick+.03*lower;
 p.turn+=.05*kick;p.flex+=.12*kick;p.trail=(p.trail||0)-.09*kick;
}
function travel(p,t,route){
 // Time the lean and braking by footfalls so a long route does not
 // stretch them over several tiles. Without a plan use clip progress.
 const go=arc(route?.start??t*4,0,.28,.40,.96);
 const stop=arc(route?.remain??(1-t)*4,0,.24,.32,.80);
 p.lean+=.085*go-.10*stop;p.pitch-=.05*go-.05*stop;p.y-=.024*go+.022*stop;p.flex+=.10*go+.12*stop;
}
function wounded(p,k,clock){
 const pant=sin(clock*PI*.92);
 p.y-=.034*k;p.lean+=(.115+.022*pant)*k;p.pitch+=(.075-.02*pant)*k;p.tilt+=.045*k;p.guarded+=.4*k;
 p.hand.y-=(.030-.008*pant)*k;p.left.lerp({x:-.17,y:.055+.008*pant,z:.19},.55*k);
}
function enrich(a,p,e,t,options){
 const c=cues.get(a),active=e.actor===a.id,kind=active?e.kind:e.attacker===a.id?e.attack:null;
 if(kind&&e.order!=='lunge'){
  if(swings.has(kind)&&!p.blocked)blow(p,t,kind);
  else if(kind==='arrow'||kind==='spit')shoot(p,t);
  else if(spells.has(kind))cast(p,t);
  else if(kind==='move'||kind==='enemy-move')travel(p,t,options.footing);
 }
 if(!c)return;
 if(!kind&&c.harm)stagger(a,p,t,c);
 // The game's own idle already stoops the badly hurt. Never bend them twice,
 // nor at the end of a heal, where the health read for the cue is stale.
 if(c.wound&&!c.dead&&!a.fitting&&!options?.life){
  const calm=kind||c.harm?arc(t,-1,-.5,0,.12)+smooth(.88,1,t):1;
  if(calm)wounded(p,c.wound*min(1,calm),p.clock);
 }
}
// Weight gathers before a body goes down, then it drops.
export const topple=u=>u<=0?0:u>=1?1:u-.095*sin(2*PI*u);
export function animate(a,time,event=null,progress=1,options={}){
 if(a.id==='thorn'||options.reduce||options.film||a.fitting&&!event)return original(a,time,event,progress,options);
 // Some callers test for a performance to know they are not in a portrait.
 if(!event&&!options.perform)return original(a,time,event,progress,options);
 const under=options.perform,falls=event?.defeated?.includes(a.id);
 if(falls&&progress>hit)progress=hit+(1-hit)*topple((progress-hit)/(1-hit));
 return original(a,time,event,progress,{...options,perform(...v){under?.(...v);if(!options.dead)enrich(v[0],v[1],v[2],v[3],v[4])}});
}
