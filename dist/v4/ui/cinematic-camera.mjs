// The film director for cinematic Auto battle. It only reads the battle: the
// player's own camera, the rules and the save never change. The camera is
// orthographic, so a shot is a bearing, a tilt, a width and a point of aim.
// It never sweeps across the court. A new angle arrives on a cut, and a held
// shot only creeps slowly in. The two long moves open and close the film.
import {actionSubjects} from '../../shrine/action-focus.mjs';
import {smooth,mix,lerp,sin,cos} from '../../shrine/forge.mjs';

const moving=['move','jump','enemy-move'];
const quiet=['weather','tide','interrupt','recovery'];
const delta=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
// The opening move from the whole court, and the settle for the curtain call.
export const arrival=3.4,curtainEase=3;
// A shot is kept this long while the next action is still on screen.
export const dwell=2.6;
// A held shot closes in by this share, and the curtain call circles this far.
const creep=.07,orbit=.45,slow=7;
// Bearings to cut between, either side of the player's home view.
const angles=[-.32,0,.32];
// How far into a killing blow the camera moves in: the moment of contact.
const contact=.46;

// Frame standing figures in the projected axes, then aim at their middle.
// The film bars cover the top and bottom, so keep everyone between them.
const open=.74;
export function fit(subjects,yaw,pitch,aspect,{height=3.4,width=3.2,pad=.55,clear=open}={}){
 const right=[cos(yaw),0,-sin(yaw)],up=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)];
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
 const middle=[0,0,0];
 for(const {feet,height:tall=1.76,radius=.55} of subjects){
  const x=dot(feet,right),y=dot(feet,up);
  l=Math.min(l,x-radius);r=Math.max(r,x+radius);
  b=Math.min(b,y-.2);t=Math.max(t,y+tall*up[1]+.2);
  for(let i=0;i<3;i++)middle[i]+=feet[i]/subjects.length;
 }
 const span=Math.max(width,height*aspect,r-l+pad*2,(t-b+pad*2)*aspect/clear);
 const x=(l+r)/2-dot(middle,right),y=(b+t)/2-dot(middle,up);
 return {look:middle.map((v,i)=>v+right[i]*x+up[i]*y),span,yaw,pitch};
}

export function between(a,b,k){
 if(k<=0)return a;
 if(k>=1)return b;
 return {look:lerp(a.look,b.look,k),span:a.span*(b.span/a.span)**k,
  yaw:a.yaw+delta(b.yaw,a.yaw)*k,pitch:mix(a.pitch,b.pitch,k)};
}

const fatal=e=>!!e?.hits?.some(h=>h.dead);

// The killing blow lingers. Start after contact so its sound stays in time.
export function slowMotion(clip){
 if(!clip||!fatal(clip.event))return 1;
 return clip.progress>=contact&&clip.progress<.72?.34:1;
}

// Screen position in shares of the frame's width and height, from its middle.
function onScreen(view,p,aspect){
 const [x,y,z]=p.map((v,i)=>v-view.look[i]),{yaw,pitch,span}=view;
 const across=x*cos(yaw)-z*sin(yaw);
 const up=y*cos(pitch)-(x*sin(yaw)+z*cos(yaw))*sin(pitch);
 return [across/span,up*aspect/span];
}
// Everyone already stands well inside this shot, and it isn't much too wide.
// A young shot is allowed to run on while they are merely still on screen.
function holds(view,goal,subjects,aspect,young=false){
 if(!young&&view.span>goal.span*1.4)return false;
 const across=young?.47:.42,up=young?.4:.37;
 return subjects.every(({feet,height=1.76})=>[0,height].every(h=>{
  const [x,y]=onScreen(view,[feet[0],feet[1]+h,feet[2]],aspect);
  return Math.abs(x)<across&&Math.abs(y)<up;
 }));
}

// The next angle: never the last one, and the one that sets the subjects
// furthest apart across the screen, so an attack reads in profile.
function turn(subjects,yaw,last){
 const spread=side=>{
  const x=subjects.map(({feet})=>feet[0]*cos(yaw+side)-feet[2]*sin(yaw+side));
  return Math.max(...x)-Math.min(...x);
 };
 return angles.filter(side=>side!==last).reduce((best,side)=>spread(side)>spread(best)+1e-9?side:best);
}

// Among walls the next angle must first of all see the figures. It may come
// round further and look down more steeply, but a clear low shot wins.
const wide=[-1.15,-.78,-.4,0,.4,.78,1.15],rises=[0,.14,.3,.46,.62];
function survey(o,subjects,close,last){
 const low=Math.max(.24,o.base.pitch-(close?.16:.11));
 let best,cost=Infinity;
 for(const side of wide)for(const rise of rises){
  const yaw=o.base.yaw+side,pitch=low+rise,x=subjects.map(({feet})=>feet[0]*cos(yaw)-feet[2]*sin(yaw));
  const flat=subjects.map(({feet})=>feet),far=Math.max(...flat.map(p=>Math.hypot(p[0]-flat[0][0],p[2]-flat[0][2])));
  const profile=far>.1?(Math.max(...x)-Math.min(...x))/far:.7;
  const now=6*o.sight(subjects,yaw,pitch)+1.25*rise+.32*Math.abs(side)+.7*Math.max(0,.7-profile)+(side===last?.22:0);
  if(now<cost-1e-9){cost=now;best={side,pitch}}
 }
 return best;
}
// A stone or an arrow can cross the whole castle. Past this width the figures
// are too small, so film the shooter first and then cut to where it lands.
const farthest=12.5,release=.3;

export function makeDirector(){
 let tilt,later,shot,move,event,side,since,crept,curtain,framed,struck;
 function reset(){tilt=later=shot=move=event=side=curtain=undefined;since=crept=0;framed=struck=false}
 reset();

 const figures=(o,list)=>list.flatMap(u=>{const feet=o.anchor?.(u.id)||o.point(u.at);return feet?[{feet}]:[]});
 const standing=o=>o.state.units.filter(u=>u.hp&&!u.swallowed&&!u.safe&&!u.yielded);
 // One composition takes in the whole action: a walk's full path, or the
 // attacker together with everyone the blow reaches.
 function cast(o){
  const e=o.clip.event;
  if(quiet.includes(e.kind)&&!e.hits?.length&&!e.damage?.length||e.kind==='win'||e.kind==='loss')return [];
  return actionSubjects(e,{point:o.point,anchor:o.anchor,units:o.state.units});
 }
 // Lower than the player's view, so that the figures stand against the set.
 function compose(o,subjects,close=false){
  return fit(subjects,o.base.yaw+side,tilt??Math.max(.24,o.base.pitch-(close?.16:.11)),o.width/o.height,
   // A close-up may run its margins under the bars.
   close?{height:2.7,width:3.4,pad:.3,clear:.88}:{height:3.4,width:4,pad:.35});
 }
 function look(o,subjects,close=false){
  if(!o.sight){side=turn(subjects,o.base.yaw,side);return}
  ({side,pitch:tilt}=survey(o,subjects,close,side));
 }
 function cut(o,goal){shot=goal;move=undefined;since=crept=o.time}
 function glide(o,goal,length){
  move={from:shot,to:goal,at:o.time,length};
  since=o.time;crept=o.time+length;
 }
 // Compose for an action or a company: the first time by gliding in from
 // the whole court, afterwards by cutting to a fresh angle.
 function setUp(o,subjects){
  if(!framed){
   framed=true;look(o,subjects);
   glide(o,compose(o,subjects),arrival);
   return;
  }
  const aim=move?.to||shot,aspect=o.width/o.height,goal=compose(o,subjects);
  // A shot that a wall has come into is never held.
  const seen=!o.sight||o.sight(subjects,aim.yaw,aim.pitch)<.2;
  if(seen&&holds(aim,goal,subjects,aspect))return;
  // An early action doesn't cut the opening short: the glide turns to it.
  const left=move?move.at+move.length-o.time:0;
  if(left>.8){
   look(o,subjects);
   glide(o,compose(o,subjects),left);
   return;
  }
  if(seen&&o.time-since<dwell&&holds(aim,goal,subjects,aspect,true))return;
  look(o,subjects);
  cut(o,compose(o,subjects));
 }

 // `authored` is a shot already composed for a summons or a giant. Those
 // are kept whole.
 function frame(o){
  if(o.reduce)return o.base;
  if(o.authored){
   event=move=undefined;framed=true;since=crept=o.time;
   return shot=o.authored;
  }
  // The whole court first, from a little to one side.
  if(!shot){shot={...o.base,yaw:o.base.yaw+.3};since=crept=o.time}
  if(o.clip){
   if(o.clip.event!==event){
    event=o.clip.event;struck=false;
    const subjects=cast(o);
    later=undefined;
    if(o.sight&&subjects.length>1&&!moving.includes(event.kind)&&fit(subjects,o.base.yaw,o.base.pitch,o.width/o.height,{height:3.4,width:4,pad:.35}).span>farthest){
     const [first,...rest]=subjects;
     later=rest;setUp(o,[first]);
    }else if(subjects.length)setUp(o,subjects);
   }
   if(later&&o.clip.progress>=release){
    const rest=later;later=undefined;framed=true;
    look(o,rest);cut(o,compose(o,rest));
   }
   if(!struck&&fatal(event)&&o.clip.progress>=contact){
    struck=true;
    const dead=event.hits.filter(h=>h.dead).map(h=>h.id);
    const fallen=cast(o).filter(f=>dead.includes(f.id));
    if(fallen.length){
     framed=true;look(o,fallen,true);
     cut(o,compose(o,fallen,true));
    }
   }
  }else if(o.state.result){
   if(curtain===undefined){
    curtain=o.time;
    const alive=standing(o),heroes=alive.filter(u=>u.side==='hero');
    const subjects=figures(o,o.state.result==='win'&&heroes.length?heroes:alive);
    if(subjects.length){
     side??=0;framed=true;
     glide(o,compose(o,subjects),curtainEase);
    }
   }
  }else if(!framed){
   // Turned on between orders: move in on whoever acts next.
   const alive=standing(o),actor=alive.find(u=>u.id===o.state.active);
   const subjects=figures(o,actor?[actor]:alive);
   if(subjects.length)setUp(o,subjects);
  }
  if(move){
   const k=smooth(0,move.length,o.time-move.at);
   shot=between(move.from,move.to,k);
   if(k===1)move=undefined;
  }
  const push=creep*smooth(0,slow,o.time-crept);
  const round=curtain===undefined?0:orbit*smooth(0,slow,o.time-curtain);
  return {...shot,span:shot.span*(1-push),yaw:shot.yaw+round};
 }
 return {frame,reset};
}
