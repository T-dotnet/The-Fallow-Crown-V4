// Company locomotion. The shared marks still place the soles and sound cues.
// This faster stage needs an earlier toe-off, especially on a turn: waiting
// for double support would drag the rear knee straight through the landing.
import {clamp,mix,smooth,PI,sin,cos} from '../shrine/forge.mjs';
import {footprints,sampleBoot} from '../shrine/footwork.mjs';

const delta=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
const envelope=(t,a,b,c,d)=>smooth(a,b,t)*smooth(d,c,t);

// Signed changes keep all three reference directions (eyes, chest and
// travelling hips) continuous through north and consecutive corners.
function bends(angles,d){
 let change=0;
 for(let j=1;j<angles.length;j++)if(angles[j]!==angles[j-1])
  change+=delta(angles[j-1],angles[j])*smooth(-.42,.42,d-j);
 return change;
}

// Creatures and the step around Glassfen's lamp have their own boot
// rhythms. Ease the path under those feet without changing their marks.
export function wheel(pos,points,angles,facing,travel,arrival){
 const turn=delta(facing,angles[0]),n=angles.length;
 const reach=.356+.246*smooth(.32,2.9,Math.abs(turn));
 const heading=d=>facing+turn*smooth(0,reach,d)+bends(angles,d)+
  (arrival===undefined?0:delta(angles[n-1],arrival)*smooth(n-.644,n-.045,d));
 const j=Math.round(travel),r=.21,h=travel-j;
 if(j>0&&j<n&&angles[j-1]!==angles[j]&&Math.abs(h)<r){
  const u=.5+.5*h/r;
  for(const axis of [0,2]){
   const x=points[j][axis];
   pos[axis]=x+(points[j-1][axis]-x)*r*(1-u)**2+(points[j+1][axis]-x)*r*u*u;
  }
 }
 return {yaw:heading(travel),look:heading(travel+.163)};
}

export function train(plan,points,seconds){
 const {marks,n,yaw}=plan;
 plan.knots[0].time=.165;
 const level=m=>mix(points[m.index][1],points[m.index+1][1],m.level);
 const flat=(a,b)=>Math.abs(level(a)-level(b))<.075;
 // The braking heel finishes ahead of the pelvis in the resting pose.
 // Bring the hips through with that last reach rather than dropping the
 // torso to make up the difference in leg length at the instant of impact.
 const stop=marks.at(-2),lead=marks.at(-3),back=marks.at(-4);
 if(flat(lead,stop)){
  const reach=.077*smooth(.26,.53,n-lead.at);
  stop.on+=reach;
  if(lead.run)lead.on+=reach*.59;
  if(lead.run&&back?.run)back.on+=reach*.24;
 }
 for(let j=0;j<marks.length;j++){
  const m=marks[j],rise=level(m)-(j?level(marks[j-1]):points[0][1]);
  // Reach down with a bent knee. Transfer the pelvis to the lower level
  // before the heel has to haul the entire body down to meet the floor.
  if(rise<-.075)m.transfer=.948;
  if(rise>.075)m.transfer=.079;
 }
 for(let j=0;j<marks.length-2;j++){
  const m=marks[j],next=marks[j+1];
  const corner=yaw[m.index]!==yaw[next.index];
  const stride=next.at-m.at;
  const run=!m.pitch&&!next.pitch&&flat(m,next)&&stride>.34;
  const ratio=run?(corner?.715:.743):stride>.305?.904:1.054;
  m.until=mix(m.time,next.time,ratio);
  m.off=mix(m.on,next.on,ratio);
  m.run=run;
 }
 // Preserve the familiar four-tile run. One-tile dashes and extra stair
 // treads need enough real time to take the weight on each supporting foot.
 return Math.max(seconds+.084*clamp(3-n,0,2),plan.seconds*.437);
}

export function running({pos,travel,footing}){
 const {now,plan,turn,facing}=footing;
 const {yaw:angles,marks}=plan;
 const pivot=.442+.282*smooth(.18,2.95,Math.abs(turn));
 const heading=lead=>facing+turn*smooth(.009,pivot,now+lead*.73)+bends(angles,travel+lead);
 const yaw=heading(0);
 const free=envelope(now,.004,.32,plan.seconds-.44,plan.seconds);
 const chest=delta(yaw,heading(.066))*free;
 const look=delta(yaw,heading(.15))*free;
 const trail=delta(yaw,heading(-.113))*free;
 let k=0;
 while(k<marks.length&&now>=marks[k].time)k++;
 const before=marks[k-1],after=marks[k];
 const begin=plan.knots[0].time;
 const phase=before&&after?(now-before.time)/(after.time-before.time):before?0:clamp((now-begin)/(after.time-begin))-1;
 const side=(before||after).sign;
 const active=envelope(now,.04,.527,plan.seconds-.596,plan.seconds);
 const loading=Math.abs(footing.grade);
 const cycle=PI*phase;
 const swing=side*cos(cycle-.137)*(.786-.113*loading);
 const weight=side*sin(cycle-.095)*(.85-.04*loading);
 const spring=footing.run*(.0045-.0125*cos(2*PI*(phase-.1)));
 Object.assign(footing,{active,body:chest,eye:look,trail,weight,swing,spring,runner:stride});
 return {p:pos,yaw,travel,footing};
}

// The field sample is independent of frame history. Carry the same weight
// through a seek, a Fast turn or the switch to a close view of the actor.
function stride(a,p,event,pose,carry){
 const route=pose.footing,marks=footprints(a,route),size=a.root.scale.x;
 // Leave a little room on the inside of a turn. The first tread of a tall
 // stair is close to the corner, so reach across it before setting the heel.
 const {yaw}=route.plan;
 for(const m of marks){
  if(!m.on||m.at>=yaw.length)continue;
  const i=Math.round(m.at);
  const d=Math.abs(m.at-i);
  const inner=i>0&&i<yaw.length&&delta(yaw[i-1],yaw[i])*m.sign>0;
  let room=.013;
  if(m===marks[2])room+=.034*smooth(2.28,2.91,Math.abs(route.turn));
  if(inner)room+=.063*smooth(.32,.09,d)*smooth(0,.085,d);
  const width=room*m.sign;
  const dir=m.yaw-m.sign*.096;
  m.x+=cos(dir)*width;
  m.z-=sin(dir)*width;
 }
 a.walk={event,marks,travel:pose.travel};
 p.feet=a.legs.map(leg=>sampleBoot(marks,leg.sign,pose,size));
 const {active,body,eye,swing,weight,trail,run,start,remain}=route;
 const load=a.id==='mara'||a.id==='guard'||a.id==='smith';
 const drive=envelope(start,.025,.384,.464,.827);
 const stop=envelope(remain,.065,.27,.407,.794);
 carry(a,p,route);
 // Hips bank into the turn but the head stays level. The wrists and hem
 // lag the torso and take a last smaller swing as momentum dies away.
 const support=weight*active;
 p.z-=.023*run*active;
 p.y-=.018*active+.009*drive;
 p.lean+=.055*drive-.049*stop;
 p.pitch-=.052*drive-.041*stop;
 p.tilt-=.096*body;
 p.roll+=.089*body;
 p.look+=.095*eye;
 p.left.z+=.013*support+.025*stop;
 p.hand.z-=.023*support-.014*stop;
 p.hand.y+=(load?.016:.009)*support-.017*stop;
 p.trail+=active*(.24*trail-.106*swing+.044*weight);
 p.flex+=.075*active*run+.025*support+.047*stop;
}
