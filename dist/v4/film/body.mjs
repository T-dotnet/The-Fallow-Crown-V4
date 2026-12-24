// The body of the performance. These are changes to the movement system's own
// pose, sampled before it solves the limbs, so knees take the weight, boots
// stay on the stone and nothing accumulates when the film is wound back.
import {Vector3,Quaternion,Euler} from '../../shrine/vendor/three.module.min.js';
import {smooth} from '../../shrine/forge.mjs';
import {reading} from './lines.mjs';

const {sin,tanh,max,min}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
const bump=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const quat=(x,y,z)=>new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ'));
const point=new Vector3();

// Business that already owns the whole body.
const busy=new Set(['walk','draw','guard','warn','reach','scar','yielded']);

// Where the free hand goes for each kind of phrase, on the sword side, in
// chest space. A left hand takes the mirror of it.
const reaches={
 ask:    [.3,.27,.31],
 insist: [.17,.37,.37],
 self:   [.05,.31,.17],
 explain:[.33,.2,.28],
 negate: [.27,.24,.25],
 grave:  [.14,.19,.19],
 warm:   [.38,.27,.22]
};

// A long line is several thoughts. Give each its own gesture, in turn.
export function phrases(line='',duration=0){
 const parts=line.trim().split(/(?<=[,.;:!?—])[”"’']?\s+/).filter(Boolean);
 const joined=[];
 for(const part of parts){
  if(joined.length&&(part.length<14||joined.at(-1).length<14))joined[joined.length-1]+=' '+part;
  else joined.push(part);
 }
 const total=joined.reduce((n,part)=>n+part.length,0);
 const span=min(max(0,duration-.35),total/14+.3);
 let from=.12;
 return joined.map(part=>{
  const to=from+span*part.length/total;
  const phrase={from,to,kind:reading(part).kind};
  from=to;
  return phrase;
 });
}

// cue: {seed, time, local, duration, speaking, line, accent, turn, free}
export function bodyPose(actor,p,cue){
 const {seed,time,local,duration,speaking,line,accent=0,turn=0,authored='',seated=false}=cue;
 if(busy.has(authored))return;
 const phase=seed*.071;
 const breath=sin(time*1.9+phase),late=sin(time*1.9+phase-.8);
 // Weight settles on one leg, then crosses to the other.
 const side=tanh(3.2*sin(time*.68+phase*1.9));
 const sign=cue.free==='left'?-1:1;
 const settle=smooth(0,.45,local);

 // At ease: upright, unhurried, weapons down and the shield out of the way.
 p.guarded=(p.guarded??0)*.2;
 if(!seated){
  p.drive*=.2;
  p.rest=(p.rest??0)*.4+.3;
  p.x+=.042*side;p.y+=.006*breath-.012*side*side;p.z+=.008*late;
  p.hipRoll=.055*side;p.hipYaw=turn*.3;
  p.tilt=p.tilt*.25-.072*side;
  p.turn=p.turn*.35+turn*.62;
  p.lean=p.lean*.3+.012+.016*breath;
  p.pitch=p.pitch*.4-.008*late;
  p.look*=.4;
  p.roll+=.035*side;
 }else{
  p.turn+=turn*.25;
  p.lean+=.014*breath;
 }

 const sword=actor.sword?.visible,shield=actor.guard?.visible;
 const low=seated?0:.85;
 if(sword&&actor.id!=='archer'){
  p.hand.lerp(point.set(.29,.055+.012*late,.11),low);
  p.sword.slerp(actor.id==='mara'?quat(2.24,.86,.1):quat(2.2,.2,-.12),low);
 }else if(!sword&&!seated){
  p.hand.lerp(point.set(.275,.045+.014*late,.085+.01*side),.9);
 }
 if(shield){
  p.left.lerp(point.set(-.31,.05+.01*breath,.085),low);
  p.shield.slerp(quat(-.08,-1.18,-.02),low);
 }else if(!seated&&actor.id!=='archer'){
  p.left.lerp(point.set(-.275,.05+.014*breath,.085-.01*side),.9);
 }

 const goal=cue.free==='left'?p.left:p.hand;
 // A hand that still holds a sword says less with it.
 const share=cue.free==='right'&&sword?.6:1;

 if(speaking){
  // Draw breath and rise a little before the first word.
  const intake=bump(local,0,.14,.18,.42);
  p.y+=.014*intake;p.lean-=.05*intake;p.pitch-=.05*intake;
  for(const {from,to,kind} of phrases(line,duration)){
   // The hand leads the words and holds until the thought is done.
   const g=bump(local,from-.14,from+.3,to-.12,to+.28)*(1-smooth(duration-.4,duration-.08,local));
   if(g<=0)continue;
   const u=local-from,[x,y,z]=reaches[kind];
   const sweep=kind==='negate'?.1*sin(u*8.5):kind==='explain'?.045*sin(u*5.2):0;
   const circle=kind==='explain'?.038*sin(u*5.2+1.6):0;
   goal.lerp(point.set(sign*(x+sweep),y+circle+.07*accent-(kind==='insist'?.11*accent:0),z+.04*accent),g*share);
   p.lean+=g*({ask:.075,insist:.15,self:-.035,explain:.035,negate:.02,grave:.12,warm:-.045}[kind]);
   p.turn+=g*sign*({explain:.09*sin(u*2.1),self:-.07,warm:.06,negate:.05*sin(u*4.2)}[kind]??0);
   if(kind==='ask'){p.roll+=.15*g*sign;p.pitch-=.04*g}
   if(kind==='negate')p.look+=.24*sin(u*8.5)*g;
   if(kind==='grave'){p.pitch+=.2*g;p.y-=.022*g}
   if(kind==='warm')p.pitch-=.07*g;
   if(kind==='insist'&&!seated){
    // Step into an order, and draw the boot back when it is given.
    p.drive+=.42*g;p.z+=.045*g;
    p.leadLift=.07*sin(Math.PI*smooth(from-.14,from+.3,local))+.05*sin(Math.PI*smooth(to-.12,to+.28,local));
   }
  }
  // Stressed syllables go through the whole body.
  p.pitch+=.17*accent;p.lean+=.07*accent;
  if(!seated)p.y-=.024*accent;
 }else if(line){
  const heard=reading(line),part=seed%3;
  const k=settle*(1-smooth(duration-.3,duration,local));
  if(heard.kind==='grave'){
   p.pitch+=.13*k;p.lean+=.045*k;
   if(part===0)goal.lerp(point.set(sign*.07,.27,.17),.8*k*share);
  }else if(heard.firm){
   p.lean-=.075*k;p.tilt+=.04*k*sign;
  }else if(heard.asks){
   p.roll+=.11*k*(part===1?-1:1);p.lean+=.05*k;
  }else if(heard.kindly){
   p.pitch-=.05*k;p.lean-=.03*k;
  }else if(part===2){
   // Thinking it over, a hand comes up to the chin's height.
   goal.lerp(point.set(sign*.1,.33,.2),.6*bump(local,duration*.2,duration*.45,duration*.75,duration*.95)*share);
  }
  // Agreement lands near the end of what was said.
  if(part!==1){
   const t=local-duration*.66;
   p.pitch+=.2*(bump(t,0,.15,.17,.36)+.6*bump(t,.36,.5,.52,.72));
  }
 }
 p.pitch=clamp(p.pitch,-.45,.5);
}
