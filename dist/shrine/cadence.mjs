// The mark on the ground, the body passing it and the sound are sampled
// from one clock. Distances are board units. Durations are real seconds at
// normal speed. The quadruped and the foreshore retain their own clocks.
import {clamp,mix,smooth,PI,sin,cos} from './forge.mjs';

const bearing=(a,b)=>Math.atan2(b[0]-a[0],b[2]-a[2]);
const delta=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
const arc=(a,b,t)=>a+delta(a,b)*t;
const beat=(v,a,b,c,d)=>smooth(a,b,v)*(1-smooth(c,d,v));
const lerpY=(points,m)=>m?mix(points[m.index][1],points[m.index+1][1],m.level):points[0][1];

export function cadence(points,foe=false,shifts=[]){
 const n=points.length-1,marks=[],yaw=[];
 const rate=foe?.943:1;
 const rise=i=>points[i+1][1]-points[i][1];
 for(let i=0;i<n;i++)yaw.push(bearing(points[i],points[i+1]));
 function add(index,u,level,pitch=0){
  const at=index+u,prev=marks.at(-1),start=prev?.at||0;
  const corner=prev&&index!==prev.index&&yaw[index]!==yaw[prev.index];
  const m={index,at,level,pitch};
  const rise=lerpY(points,m)-lerpY(points,prev),height=Math.abs(rise);
  // Shorter strides on a tall flight. On level stone the boots are just
  // over half a tile apart, with the pelvis crossing the midpoint at contact.
  const pace=height>.104?.45:.404;
  m.time=prev?prev.time+(pace+(corner?.056:0))*rate:.614*rate;
  const sill=height>.075&&at-start>.46;
  m.on=mix(start,at,sill?rise<0?.59:.41:.5);
  m.transfer=sill?rise<0?.923:.077:rise<0?.748:.252;
  marks.push(m);
 }
 for(let i=0;i<n;){
  const dy=rise(i);
  if(Math.abs(dy)>.29){
   // The lower half of this edge contains the entire staircase. Put a
   // sole on every second riser of a tall flight, then cross the landing.
   const up=dy>0,tall=Math.abs(dy)>.55;
   const glass=shifts[up?i:i+1];
   const along=j=>shifts[j]?shifts[j][0]*sin(yaw[i])+shifts[j][1]*cos(yaw[i]):0;
   const bottom=along(i),length=1+along(i+1)-bottom;
   const step=(u,level,pitch)=>add(i,(u-bottom)/length,level,pitch);
   if(!up)step(.389,0);
   if(tall){
    step(up?.098:.711,1/3,up?-.791:.115);
    step(up?.271:.87,2/3,up?-.791:.115);
   }else step(up?glass?.195:.223:.783,.5,up?-.48:.206);
   if(up)step(.611,1);
   add(i,1,1);
   i++;
  }else if(Math.abs(dy)>.075){
   // A narrow sill needs a short lead-in. Reaching from the centre of
   // the upper tile would leave no room to bend the knee on the drop.
   if(Math.abs(dy)>.164)add(i,dy>0?.265:.367,0);
   add(i,Math.abs(dy)>.164?dy>0?.633:.735:dy>0?.605:.374,dy>0?1:0);
   add(i,1,1);
   i++;
  }else{
   // Distribute strides over the entire straight instead of making every
   // tile centre a footprint. Leave space for the front foot at the stop.
   let end=i+1;
   while(end<n&&yaw[end]===yaw[i]&&Math.abs(rise(end))<=.075)end++;
   const count=Math.max(2,Math.ceil((end-i)/.625));
   for(let j=1;j<=count;j++){
    const at=i+(end-i)*j/count+(end===n&&j<count?.071*j/(count-1):0);
    const index=Math.ceil(at)-1;
    add(index,at-index,at-index);
   }
   i=end;
  }
 }
 // The front foot takes the braking load. The other heel comes under the
 // body, then the wrists and hem settle without a last-frame pose switch.
 const last=marks.at(-1);
 marks.push({...last,time:last.time+.336*rate,on:n-.042,pitch:0});
 for(const [i,m] of marks.entries()){
  const next=marks[i+1],after=marks[i+2];
  // A short flight separates contacts on open ground. Keep a second
  // boot on the stone through changes of level, pivots and the stop.
  m.run=!!after && !m.pitch && !next.pitch && !after.pitch &&
   Math.abs(lerpY(points,next)-lerpY(points,m))<.075 &&
   yaw[m.index]===yaw[next.index] && !shifts[m.index+1];
  m.off=m.run?mix(m.on,next.on,.78):after?mix(next.on,after.on,.155):n;
  m.until=m.run?mix(m.time,next.time,.78):after?mix(next.time,after.time,.155):marks.at(-1).time+.214*rate;
  m.sign=(marks.length-i)%2?1:-1;
 }
 const seconds=marks.at(-1).until;
 const knots=[{on:0,time:.232*rate},...marks,{on:n,time:seconds}];
 return {n,yaw,marks,knots,seconds,rate,shifts};
}

// Approaching a stair from the side, pass clear of the terminal block of
// the parapet before turning. The centre of mass and both boots take the
// same curve. A straight approach uses the original centre line.
export function landingOffset(plan,i,u,axis){
 const lo=plan.shifts[i],hi=plan.shifts[i+1];
 if(!!lo===!!hi)return 0;
 const pad=lo||hi;
 const along=pad[0]*sin(plan.yaw[i])+pad[1]*cos(plan.yaw[i]);
 if(Math.abs(along)>.01)return 0;
 const v=hi?u:1-u;
 return pad[axis===0?0:1]*(smooth(0,.352,v)-v);
}

// A monotonic cubic avoids a break in speed at the toe-off or an overshoot
// at the top of a flight. A flat tangent here is important on the way down.
function interpolate(knots,i,u,value){
 const speed=j=>j<0||j+1===knots.length?0:(value(j+1)-value(j))/(knots[j+1].time-knots[j].time);
 const tangent=(a,b)=>a*b>0?2*a*b/(a+b):0;
 const dt=knots[i+1].time-knots[i].time,v=speed(i);
 const a=dt*tangent(speed(i-1),v),b=dt*tangent(v,speed(i+1));
 return mix(value(i),value(i+1),u*u*(3-2*u))+u*(1-u)*((1-u)*a-u*b);
}

export function passage(plan,t,points,facing){
 const {knots,seconds,n,yaw,marks,rate}=plan;
 const now=clamp(t)*seconds;
 let k=0;
 while(k<knots.length-2&&now>=knots[k+1].time)k++;
 const u=clamp((now-knots[k].time)/(knots[k+1].time-knots[k].time));
 const travel=interpolate(knots,k,u,i=>knots[i].on);
 const floor=i=>{
  if(i===0)return points[0][1];
  if(i>marks.length)return points[n][1];
  const back=lerpY(points,marks[i-2]),front=lerpY(points,marks[i-1]);
  return mix(back,front,marks[i-1].transfer);
 };
 const y=interpolate(knots,k,u,floor);
 const i=Math.min(n-1,Math.floor(travel)),at=travel-i;
 const a=points[i],b=points[i+1];
 const pos=[mix(a[0],b[0],at)+landingOffset(plan,i,at,0),y,
  mix(a[2],b[2],at)+landingOffset(plan,i,at,2)];
 const turn=delta(facing,yaw[0]),opening=smooth(.038,.48,Math.abs(turn));
 const pivot=.352+.189*smooth(.28,2.77,Math.abs(turn));
 const angle=advance=>arc(facing,yaw[0],smooth(.074,pivot,now/rate+advance));
 let heading=angle(0),leading=angle(.113),chest=angle(.052),cloth=angle(-.076);
 // Carry the weight around the inside of a corner on the planted leg.
 // Bone headings unwrap independently so crossing north never spins a joint.
 const corner=Math.round(travel);
 if(corner>0&&corner<n&&yaw[corner]!==yaw[corner-1]){
  const h=travel-corner,rad=plan.shifts[corner]?.192:.332;
  const a=yaw[corner-1],b=yaw[corner];
  if(Math.abs(h)<rad){
   const q=.5+.5*h/rad,enter=-rad*(1-q)**2,leave=rad*q*q;
   for(const axis of [0,2]){
    const here=points[corner][axis];
    pos[axis]=here+(here-points[corner-1][axis])*enter+(points[corner+1][axis]-here)*leave;
   }
  }
  const face=lead=>arc(a,b,smooth(-.329,.329,h+lead));
  heading=face(0);leading=face(.151);chest=face(.074);cloth=face(-.098);
 }else if(travel>=.5)heading=leading=chest=cloth=yaw[i];
 const free=beat(now/rate,.016,.382,seconds/rate-.395,seconds/rate);
 const body=delta(heading,chest)*free,eye=delta(heading,leading)*free;
 const trail=delta(heading,cloth)*free;
 const front=k?marks[k-1]:marks[0];
 const phase=k===marks.length?0:k?u:-(1-u),cycle=PI*phase;
 const step=front.sign;
 const weight=step*sin(cycle);
 const swing=step*cos(cycle);
 const incline=j=>clamp((lerpY(points,marks[j])-lerpY(points,marks[j-1]))*3.82,-1,1);
 const grade=k<marks.length?mix(incline(k-1),incline(k),u):0;
 const active=beat(now/rate,.049,.542,seconds/rate-.528,seconds/rate);
 // Smooth the acceleration into and out of a run. Flight and loading
 // use the same clock as the independent boot contacts below.
 const running=j=>marks[j]?.run?1:0;
 const run=k?mix(running(k-2),running(k-1),smooth(0,.4,u)):0;
 const spring=run*(.014-.028*cos(2*PI*(u-.14)));
 const footing={points,facing,plan,now,run,spring,active,body,eye,trail,grade,weight,swing,turn,opening,
  start:now/rate,remain:(seconds-now)/rate};
 return {pos,yaw:heading,travel,footing,moving:true};
}


// The foot rotates about the back edge of the heel at landing and about
// the ball of the foot as the weight leaves. The ankle follows both arcs.
const pivotShift=(angle,edge)=>(edge>0?.149:-.068)*(1-cos(angle))+.074*sin(angle);
export function movingBoot(marks,sign,pose,size){
 const {pos,yaw,footing}=pose;
 const {now,start,turn,plan}=footing;
 const {rate}=plan;
 let old,next;
 for(const mark of marks){
  if(mark.sign!==sign)continue;
  next=mark;
  if(now+1e-8<(mark.time??0))break;
  old=mark;
 }
 const pivoting=old.pivot&&sign!==plan.marks[0].sign;
 // A trailing boot already behind the hip must push off sooner, or the
 // forward drive would drag the pelvis down to reach the starting mark.
 const launch=plan.marks[0],long=launch.at>.4&&launch.pitch===0;
 const pushTime=long?launch.time-(sign>0?.178:.062)*rate:launch.time+.062*rate;
 const release=old.until??(pivoting?pushTime:.261*rate);
 const u=next===old?0:clamp((now-release)/(next.time-release));
 let x=old.x,z=old.z,angle=old.yaw;
 const rotate=smooth(.42,2.1,Math.abs(turn));
 let lift=0;
 if(pivoting||old.pivot&&next.pitch<0){
  const k=(pivoting?smooth(.037,.325,start):smooth(.152,.414,start))*rotate;
  const a=plan.yaw[0],lat=.106*size*sign;
  x=mix(x,footing.points[0][0]+lat*cos(a),k);
  z=mix(z,footing.points[0][2]-lat*sin(a),k);
  angle=arc(angle,a+.105*sign,k);
  lift=rotate*(pivoting?.075*sin(PI*clamp((start-.037)/.288))**2:.079*sin(PI*clamp((start-.171)/.25))**2);
 }
 const elapsed=(now-(old.time??0))/rate;
 const remaining=(release-now)/rate;
 const dh=next.y-old.y;
 const heel=old.pivot?0:old.pitch||-.19;
 const push=old.run||pivoting&&long;
 const liftOff=old.at===plan.n?0:old.pitch<0?.067:push?.626:.474;
 const landing=next.pitch||-.19;
 const a=smooth(0,.089,elapsed),b=smooth(.146,0,remaining);
 let pitch=mix(mix(heel,old.pitch,a),liftOff,b);
 const roll=(angle,base)=>pivotShift(angle,angle-base)-pivotShift(base,angle-base);
 let shift=roll(pitch,old.pitch);
 // On a steep stair the ball is already on the next riser. Pivoting
 // there raises the heel earlier than a roll off a flat flagstone.
 const rise=old.pitch<0?.145*b:0;
 // The shin folds before the thigh swings through. On the way down it
 // reaches for the lower step with the toe, then transfers to a flat sole.
 const wave=sin(PI*u);
 const swing=smooth(0,1,u);
 if(u){
  const point=dh<-.085?.507:dh>.085?.328:push?.96:.614;
  const high=mix(liftOff,point,smooth(0,.238,u));
  const flat=mix(high,dh<-.085?.214:-.098,smooth(.238,.763,u));
  pitch=mix(flat,landing,smooth(.763,1,u));
  shift=mix(roll(liftOff,old.pitch),roll(landing,next.pitch),swing);
 }
 const height=dh>.085?smooth(0,old.pitch<0?.79:.912,u):dh<-.085?smooth(next.pitch?.397:.169,1,u):swing;
 const local=(mix(old.y,next.y,height)-pos[1])/size;
 const liftArc=wave*wave*(dh>.085?old.pitch<0?.097:old.pivot&&next.pitch<0?.109:.052:dh<-.085?next.pitch?.072:.039:push?.124-.056*sin(PI*(u-.5)):.042);
 lift+=Math.max(0,Math.min(liftArc+rise*(1-height),.29-local));
 if(old.pivot&&next.pitch<0)lift+=.052*beat(u,.686,.81,.9,1);
 // The free boot lags the knee when it leaves the ground, then reaches
 // forward. It travels round the supporting shin on an inside corner.
 const slide=u*u*(3-2*u)+(dh<-.085?.058:dh>.085?-.107:-.062)*wave*wave;
 const aim=arc(angle,next.yaw,swing);
 x=(mix(x,next.x,slide)-pos[0])/size+sin(aim)*shift;
 z=(mix(z,next.z,slide)-pos[2])/size+cos(aim)*shift;
 if(Math.abs(dh)<.02&&u){
  const i=Math.ceil(next.at)-1;
  const pad=plan.shifts[i]||plan.shifts[i+1];
  if(pad&&Math.abs(pad[0]*sin(plan.yaw[i])+pad[1]*cos(plan.yaw[i]))<.01){
   x+=pad[0]*.78*wave*wave;
   z+=pad[1]*.78*wave*wave;
  }
 }
 const width=cos(yaw)*x-sin(yaw)*z;
 const forward=sin(yaw)*x+cos(yaw)*z;
 const room=.053+.037*wave*wave;
 return {width:sign*Math.max(sign*width,room),forward,floor:local,lift,roll:true,
  pass:wave*wave,turn:delta(yaw,aim),pitch};
}
