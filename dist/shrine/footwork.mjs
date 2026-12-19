// Footprints are in world space. A plant therefore stays on the same stone
// when the pelvis changes heading, and a replay can seek straight into a turn.
import {clamp,mix,smooth,PI,sin,cos} from './forge.mjs';
import {movingBoot,landingOffset} from './cadence.mjs';

const bearing=(a,b)=>Math.atan2(b[0]-a[0],b[2]-a[2]);
const arc=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;

export function footprints(actor,route){
 const {points,facing}=route;
 const size=actor.root.scale.x,n=points.length-1,marks=[];
 const rest=actor.id==='mara'?1:actor.ally?.68:0;
 const rise=i=>i>=0&&i<n?points[i+1][1]-points[i][1]:0;
 // Start a sharp left turn with the left foot. Reaching across the body
 // with the right would plant on the wrong side of the turning hip.
 const turn=arc(facing,bearing(points[0],points[1]),1)-facing;
 const lead=route.plan?.marks[0].sign??(turn<-.85?-1:1);
 let sign=-lead;
 function mark(at,yaw,on,off,neutral=false,pitch=0){
  const i=Math.min(n-1,Math.floor(at)),u=at-i;
  const a=points[i],b=points[i+1];
  const stance=.134+.008*rest+(actor.id==='guard'?.027*.69:0);
  const lateral=size*sign*(neutral?stance:route.plan?.086:.11);
  const reach=neutral?size*(-sign*.09+rest*(sign>0?-.068:.016)):0;
  const x=mix(a[0],b[0],u)+cos(yaw)*lateral+sin(yaw)*reach;
  const z=mix(a[2],b[2],u)-sin(yaw)*lateral+cos(yaw)*reach;
  const y=pitch?(a[1]+b[1])/2:!u?a[1]:u===1?b[1]:Math.max(a[1],b[1]);
  const splay=neutral?.182+rest*(sign>0?.247:-.068):.096;
  const step={sign,x,y,z,yaw:yaw+sign*splay,on,off,at,pitch};
  if(at===0){
   step.pivot={lateral,reach,facing,amount:smooth(.46,1.043,Math.abs(turn))};
  }
  marks.push(step);
  sign=-sign;
 }
 // Start in the exact resting stance, then free the leading boot.
 mark(0,facing,0,rise(0)>.29?.108:.226,true);
 mark(0,facing,0,0,true);
 sign=lead;
 if(route.plan){
  const {yaw,marks:pace}=route.plan;
  for(const s of pace){
   const {at,index,on,off,pitch}=s;
   const corner=at===index+1&&at<n&&yaw[index]!==yaw[index+1];
   const angle=corner?arc(yaw[index],yaw[index+1],.5):yaw[index];
   mark(at,angle,on,off,at===n,pitch);
   const imprint=marks.at(-1);
   imprint.x+=landingOffset(route.plan,index,at-index,0);
   imprint.z+=landingOffset(route.plan,index,at-index,2);
   if(corner){
    // The inside boot follows the curved route under the hip. The
    // outside boot has more room and braces against the turn.
    const side=imprint.sign;
    const inside=route.plan.shifts[at]?.076:.127;
    const offset=side*((angle-yaw[index])*side>0?inside:.015);
    imprint.x+=cos(angle)*offset;
    imprint.z-=sin(angle)*offset;
   }
   imprint.y=mix(points[index][1],points[index+1][1],s.level);
   imprint.time=s.time;
   imprint.until=s.until;
   imprint.run=s.run;
  }
  return marks;
 }
 const arrival=route.arrival??bearing(points[n-1],points[n]);
 treads(points,(i,at,on,off,pitch)=>{
  const yaw=bearing(points[i],points[i+1]);
  const corner=at===i+1&&i+1<n;
  mark(at,at===n?arrival:corner?arc(yaw,bearing(points[i+1],points[i+2]),.5):yaw,on,off,at===n,pitch);
 });
 mark(n,arrival,n,n,true);
 return marks;
}

// The foreshore has its own travel clock. Here 'at' locates the imprint,
// 'on' and 'off' bracket its time in path tiles.
export function treads(points,plant){
 const n=points.length-1;
 const rise=i=>points[i+1][1]-points[i][1];
 for(let i=0;i<n;i++){
  const dy=rise(i);
  if(dy>.29){
   // The treads project into the low tile. Plant halfway up before
   // carrying the other knee over the lip of the upper terrace.
   plant(i,i+.226,i+.205,i+.307,-.47);
   plant(i,i+.64,i+.46,i+.716);
  }else if(dy<-.29){
   plant(i,i+.36,i+.244,i+.54);
   plant(i,i+.774,i+.656,i+.818,.39);
  }else{
   // On a sill, stay on the upper edge until the other foot has cleared it.
   plant(i,i+(dy>.07?.583:dy<-.07?.379:.488),i+.253,i+.728);
  }
  const landing=i+(dy<-.29?.943:.769);
  if(i+1<n)plant(i,i+1,landing,i+1+(rise(i+1)>.29?.108:.226));
  else plant(i,n,Math.max(landing,n-.196),n);
 }
}

// Sample each foot independently. A higher landing is cleared early, a
// lower one is approached toe first. The leg solver owns the knee bend.
export function sampleBoot(marks,sign,pose,scale){
 if(pose.footing?.plan)return movingBoot(marks,sign,pose,scale);
 const {pos,yaw,travel}=pose;
 let a,b;
 for(const mark of marks){
  if(mark.sign!==sign)continue;
  b=mark;
  if(travel<b.on)break;
  a=b;
 }
 const t=b===a?0:clamp((travel-a.off)/(b.on-a.off));
 const k=smooth(0,1,t);
 const dh=b.y-a.y;
 const climb=dh>.08?smooth(0,.936,t):dh<-.08?smooth(.13,1,t):k;
 let fromX=a.x,fromZ=a.z,angle=a.yaw,pivot=0;
 // Pivot out of the opening stance before a sharp change of heading.
 // Leaving the old heels nailed down here would cross the knees.
 if(a.pivot?.amount){
  const {lateral,reach,facing,amount}=a.pivot;
  const back=reach-travel;
  fromX=mix(fromX,pos[0]+lateral*cos(yaw)+back*sin(yaw),amount);
  fromZ=mix(fromZ,pos[2]-lateral*sin(yaw)+back*cos(yaw),amount);
  angle+=amount*(arc(facing,yaw,1)-facing);
  pivot=.064*amount*sin(PI*clamp(travel/.226))**2;
 }
 const x=(mix(fromX,b.x,k)-pos[0])/scale;
 const z=(mix(fromZ,b.z,k)-pos[2])/scale;
 const floor=(mix(a.y,b.y,climb)-pos[1])/scale;
 const arcHeight=sin(PI*t);
 // On a switchback the same boot can pass straight from one high tread
 // to the next while the hips drop into the valley between them.
 const rise=Math.min(.106+Math.min(.04,Math.abs(dh)*.12),Math.max(.024,.394-floor));
 // First peel the heel away, then draw the toe up to clear the edge.
 // The support leg straightens as the free ankle passes underneath.
 const pass=arcHeight*arcHeight;
 const lift=rise*pass+pivot*(1-k);
 // Swing around the supporting shin on an inside corner. Lateral shaping
 // vanishes at both ends of a step, so the actual plants never drift.
 const width=cos(yaw)*x-sin(yaw)*z;
 const room=.09*smooth(0,.39,arcHeight);
 return {
  width:sign*Math.max(sign*width,room),
  forward:sin(yaw)*x+cos(yaw)*z,
  floor,lift,pass,
  turn:arc(angle,b.yaw,k)-yaw,
  pitch:mix(a.pitch,b.pitch,k)+sin(2*PI*t)*arcHeight*(.429-.176*k)
 };
}
