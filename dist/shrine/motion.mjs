// Glassfen combat choreography. All channels are sampled from the event clock
// rather than integrated between frames. The camera may hold or seek any pose.
import * as T from './vendor/three.module.min.js';
import {Forge, METAL, WOOD, gold, ivory, mix, clamp, smooth} from './forge.mjs';
import {footprints,sampleBoot} from './footwork.mjs';

const {sin,cos,PI,min,max,abs,sqrt}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const quat=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const inv=q=>q.clone().invert();
const DOWN=V(0,-1,0), UP=V(0,1,0);
const ramp=(t,a,b)=>smooth(a,b,t);
const beat=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
const damp=(t,start,frequency,decay)=>{
 // Build impulse velocity over a few frames without advancing the hit.
 const elapsed=max(0,t-start),soft=min(.028,.72/frequency);
 const d=elapsed<soft?.5*elapsed*elapsed/soft:elapsed-.5*soft;
 return Math.sin(frequency*d)*Math.exp(-decay*d)*(1-ramp(t,.85,1));
};

// Ease the last stretch of a reaching arm. A straight clamp on the
// shoulder-to-wrist distance gives the elbow infinite angular velocity
// at full extension. Use the same reach for weapon aim and the IK solve.
function armReach(length,limit){
 const soft=.031;
 if(length<=limit-soft)return length;
 const x=clamp((limit+soft-length)/(2*soft));
 return limit-soft*x*x*x*(2-x);
}

// Two-segment inverse kinematics. Both joints retain their modelled length.
// A pole vector picks the bend direction independently for knees and elbows.
function solve(upper,lower,end,goal,pole,orientation,arm=false){
 const q=goal.clone().sub(upper.position);
 const a=-lower.position.y,b=-end.position.y;
 const length=q.length(),limit=a+b-1e-5;
 const d=clamp(arm?armReach(length,limit):length,abs(a-b)+1e-5,limit);
 const f=q.normalize();
 const k=pole.addScaledVector(f,-f.dot(pole));
 if(k.lengthSq()<1e-6)k.set(1,0,0).addScaledVector(f,-f.x);
 const p=(a*a-b*b+d*d)/(2*d);
 const mid=f.clone().multiplyScalar(p).addScaledVector(k.normalize(),sqrt(max(0,a*a-p*p)));
 const fore=f.multiplyScalar(d).sub(mid).normalize();
 upper.quaternion.setFromUnitVectors(DOWN,mid.normalize());
 const joint=new T.Quaternion().setFromUnitVectors(DOWN,fore);
 lower.quaternion.copy(inv(upper.quaternion).multiply(joint));
 end.quaternion.copy(inv(joint).multiply(orientation));
}

function stance(a,t){
 const cycle=t*PI/5;
 const breath=sin(3*cycle+.15*sin(cycle)),sway=sin(2*cycle+.67),wrist=sin(3*cycle-.7);
 return {
  // Pelvis in root space, torso and head relative rotations.
  x:.008*sway,y:.046-a.legs[0].shin.position.y-a.legs[0].foot.position.y+.004*breath,z:.002*breath,
  lean:.037+.012*breath,turn:-.09+.025*sway,tilt:-.013,
  pitch:.024+.018*sin(2*cycle),look:.056+.044*sin(2*cycle+.12),roll:.02*sway,
  // Hand goals in chest space. Edge direction is independently choreographed.
  hand:V(a.fen?.297:.312,a.fen?.163:.061+.007*wrist,a.fen?.254:.154+.008*breath),
  left:V(-.28,.116+.006*breath,.218),
  sword:a.fen?quat(.15+.025*wrist,-.09,-.13):quat(2.19+.022*wrist,.45,.023),
  shield:quat(-.094,-.49,-.103),
  drive:0,back:0,step:0,weight:0,jump:0,kick:0,flex:0,
  guarded:0,draw:0,snap:0,clock:t,impact:0,rest:0
 };
}

// Mara rests her weight over the sword-side heel. The eyes lead a small
// shoulder turn to each side, then settle back on the route in front of her.
function survey(p,amount,rest){
 const t=p.clock%10,cycle=t*PI/5;
 const gaze=s=>-.233*beat(s,1.14,1.64,2.4,3.55)+.185*beat(s,5.48,6.21,6.92,8.35);
 const breath=sin(3*cycle+.15*sin(cycle)),sway=sin(cycle+.26);
 const glance=gaze(t),follow=gaze(t-.32);
 p.rest=amount;
 p.x+=amount*(.044+.009*sway);p.z-=amount*(.028+.007*sway);
 p.y+=amount*(.004+.002*breath);
 p.turn+=amount*(.352+.155*follow);
 p.tilt-=amount*(.023+.008*sway);p.lean-=amount*(.022+.018*breath);
 p.pitch+=amount*(-.131-.027*sway+.142*glance);
 p.look+=amount*(-.326+glance-.123*follow);
 p.roll+=amount*(.022-.09*glance);
 p.hand.lerp(V((rest?.rx??.257)+.009*sway,(rest?.ry??.026)+.007*breath,.086-.011*breath),amount);
 p.sword.slerp(quat(2.238+.018*sin(3*cycle-.48),.862+.055*sway,.101),amount);
 p.left.lerp(V(rest?.lx??-.272,(rest?.ly??.128)+.008*breath,.235),amount);
 p.shield.slerp(quat(-.147,-.725+.024*sway,-.178),amount);
}

// Fitting marks for the trades. An open stance shows the tool pouch or
// badge, a quarter turn shows a cape. Tilt the blade upright only where it
// clears the headdress. These marks never enter a field animation.
// spread, dip, turn, lean, cant, gaze, shield (x,y,z), hand (x,y,z), blade pitch
const fittings={
 ranger:    [.171,.034,-.482,.077,.028,-.014,  -.346,.142,.188, .333,.092,.139,2.258],
 censer:    [.142,.009,-.261,.014,-.026,-.078, -.328,.117,.184, .291,.118,.208,.518],
 scribe:    [.139,.012,-.384,.026,-.048,.013,  -.34,.179,.167,  .307,.159,.206,.351],
 mender:    [.134,.016,-.327,.048,.016,.007,   -.351,.091,.145, .304,.113,.144,2.35],
 lancer:    [.166,.011,-.532,.012,-.028,-.104, -.314,.192,.223, .349,.134,.189,.161],
 corsair:   [.178,.039,-.575,.068,.044,-.052,  -.349,.16,.199,  .337,.109,.188,2.019],
 mason:     [.187,.046,-.316,.082,.007,-.031,  -.32,.168,.193,  .296,.091,.226,2.167],
 dancer:    [.167,.022,-.46,.021,.073,-.082,   -.364,.162,.194, .373,.189,.174,2.139],
 stargazer: [.132,.007,-.254,.004,-.036,-.118, -.362,.118,.181, .326,.141,.211,.419]
};

// On the wardrobe dais Mara turns her shoulders towards the visitor.
// The shield hangs from the bent left arm, leaving the belt, split skirt
// and sword hand visible. The same grips survive a full orbit of the model.
function present(a,p){
 const {job,weapon}=a.fitting;
 const cantor=job==='cantor',duel=job==='duelist',storm=job==='storm';
 const saint=job==='saint',smith=job==='founder',heavy=smith||job==='warden';
 const staff=['sceptre','nightstar','quill'].includes(weapon);
 const phase=(p.clock%10)*PI/5;
 const breath=sin(3*phase),weight=sin(phase-.85);
 const gaze=beat(p.clock%10,2.1,2.8,3.8,4.87)-.72*beat(p.clock%10,6.6,7.37,8.15,9.24);
 const settle=sin(3*phase-.79);
 if(Object.hasOwn(fittings,job)){
  const [spread,dip,turn,lean,cant,nod,lx,ly,lz,hx,hy,hz,blade]=fittings[job];
  const pitch=staff&&blade>1?.396:blade;
  p.display=spread;
  p.x=.012+.009*weight;p.y-=dip;p.z=-.012;
  p.turn=turn+.019*weight;p.tilt=cant+.009*weight;p.lean=lean+.012*breath;
  p.look=-.436-p.turn+.167*gaze+.019*weight;
  p.pitch=nod-p.lean+.018*settle-.043*gaze;p.roll=-p.tilt*.7+.014*weight;
  p.left.set(lx,ly+.009*settle,lz);
  p.shield.copy(quat(.089+.016*settle,-.598,.081-cant));
  p.hand.set(hx,hy+.009*breath,hz+.012*weight);
  p.sword.copy(quat(pitch+.021*settle,(pitch>1?.838:.52)+.032*weight,pitch>1?.043:-.171));
  return;
 }
 p.display=duel?.18:heavy?.157:.129;
 p.x=(duel?.023:heavy?-.019:.018)+.009*weight;
 p.y-=(duel?.051:heavy?.023:.008);
 p.z=duel?.024:-.012;
 p.turn=(duel?-.634:heavy?-.325:-.282)+.019*weight;
 p.tilt=(duel?.048:smith?.005:-.034)+.009*weight;
 p.lean=(duel?.098:heavy?.034:.011)+.012*breath;
 p.look=-.436-p.turn+.167*gaze+.019*weight;
 p.pitch=(cantor?.026:saint?-.117:-.06)-p.lean+.018*settle-.043*gaze;
 p.roll=-p.tilt*.7+.014*weight;
 p.left.set(duel?-.351:heavy?-.307:-.355,(heavy?.171:.123)+.009*settle,heavy?.24:.171);
 p.shield.copy(quat(.089+.016*settle,heavy?-.58:-.536,duel?.175:-.087));
 p.hand.set(duel?.349:.276,(cantor?.135:duel?.086:.103)+.009*breath,.16+.012*weight);
 if(staff||storm||saint){
  p.hand.set(.304,.096+.008*settle,.215);
  p.sword.copy(quat((storm?.711:.388)+.021*settle,.52,-.193));
 }else{
  p.sword.copy(quat((cantor?2.447:duel?2.073:smith?2.208:2.324)+.021*settle,
                   (duel?1.064:heavy?.877:.637)+.034*weight,.034));
 }
}

// Companion silhouettes carry through walking and casting. The ferryman
// keeps his shield between him and the far bank, while the surgeon carries
// her lamp high enough to read a face by its light.
export function companionBase(a,clock,guard=null){
 const p=stance(a,clock);
 if(a.ally)companion(a,p);else if(a.id==='mara'&&!guard)survey(p,1,a.restWrists);
 if(guard)brace(p,1,guard);
 return p;
}

function companion(a,p){
 const rest=a.restWrists;
 const t=p.clock*PI/5,b=sin(3*t),c=sin(2*t+.45);
 const glance=beat(p.clock%10,2.1,2.65,3.54,4.2)-beat(p.clock%10,6,6.53,7.36,8.4);
 p.pitch-=.096+.023*b;p.look+=.168*glance;p.rest=.68;
 p.hand.set(.316,.19+.012*b,.206+.01*c);
 p.left.set(-.247,.034+.007*c,.097);
 p.shield.copy(quat(-.053,-.88,.063));
 p.sword.copy(quat(.153+.031*b,-.35,-.087));
 if(a.id==='archer'){
  p.turn-=.205;p.look+=.213;p.lean+=.021;
  p.hand.set(rest?.rx??.329,(rest?.ry??.159)+.007*b,.237+.011*c);
  p.sword.copy(quat(.247+.014*c,.56,-.41+.013*b));
  p.left.set(rest?.lx??-.146,(rest?.ly??.089)+.007*c,.164);
 }else if(a.id==='guard'){
  p.turn+=.348;p.look-=.281;p.y-=.036;p.guarded=.69;
  p.left.set(-.222,.154+.007*c,.269);
  p.shield.copy(quat(-.119,-.655+.013*b,-.036));
  p.hand.set(.331,.139+.012*b,.171);
  p.sword.copy(quat(.263+.027*b,-.46,-.262));
 }else if(a.id==='healer'){
  p.turn+=.214;p.look-=.18;p.tilt+=.042;
  p.hand.set(.217,.238+.012*b,.293);
  p.left.set(-.182,.119+.012*c,.18);
  p.sword.copy(quat(-.028+.02*b,-.072,-.021));
 }else if(a.id==='mage'){
  p.lean-=.047;p.turn-=.142;p.look+=.148;
  p.hand.set(rest?.rx??.319,(rest?.ry??.225)+.008*b,.171);
  p.left.set(rest?.lx??-.336,(rest?.ly??.17)+.021*c,.184);
  p.shield.copy(quat(-.98,-.84,-.52));
  p.sword.copy(quat(.037+.014*c,-.095,-.154+.017*b));
 }else if(a.id==='smith'){
  // Keep the mill hammer just beyond his thick wool collar.
  p.y-=.034;p.turn+=.177;p.look-=.152;p.lean+=.052;
  p.hand.set(.333,.119+.009*b,.211+.007*c);
  p.sword.copy(quat(-.347+.022*b,.137,-.284));
  p.left.set(-.249,.121+.007*c,.199);
 }else if(a.id==='scout'){
  // Zora leans forward to sound the ice, ready for a long step.
  p.turn-=.267;p.look+=.248;p.y-=.017;p.lean+=.08;
  p.hand.set(.334,.122+.008*c,.226+.019*b);
  p.left.set(-.261,.045+.015*c,.023-.025*b);
  p.sword.copy(quat(.322+.023*b,.075,-.232+.018*c));
 }
}

function ferryman(p,t){
 const lift=beat(t,.002,.088,.092,.154),plant=beat(t,.092,.161,.733,.915);
 const watch=beat(t,.188,.35,.497,.701),ward=beat(t,.59,.731,.852,.98);
 const tap=damp(t,.16,121,40);
 p.y+=.037*lift-.164*plant-.021*tap;
 p.turn-=.274*lift+.344*plant-.145*ward;
 p.lean-=.117*lift-.171*plant;
 p.drive=.819*plant;p.tilt-=.061*plant;
 p.pitch-=.247*lift+.354*watch-.163*plant+.131*ward;
 p.look+=.26*plant-.349*watch;
 p.hand.lerp(V(.279,.569,.239),lift);
 p.hand.lerp(V(.259,-.018,.123),plant);
 p.sword.slerp(quat(-.143,.223,-.214),lift);
 p.sword.slerp(quat(-.227,.04,-.026),plant);
 p.left.lerp(V(-.219,.259,.324),plant);
 p.shield.slerp(quat(-.104,-.481,-.076),plant);
 p.left.lerp(V(-.151,.249,.319),ward);
 p.shield.slerp(quat(-.041,-.137,.017),ward);
 p.flex+=.36*plant+.28*ward;
}

function aid(a,p,t){
 if(a.id==='healer'){
  const lift=beat(t,.17,.407,.544,.78);
  p.hand.lerp(V(.209,.486,.297),lift);
  p.left.lerp(V(-.102,.298,.352),lift);
  p.sword.slerp(quat(.243,.21,.095),lift);
 }else if(a.id==='mage'){
  const reach=beat(t,.272,.431,.532,.826);
  p.left.lerp(V(-.32,.338,.216),reach);
  p.sword.slerp(quat(1.63,.153,.127),reach);
 }
}

function brace(p,amount,kind){
 if(!amount)return;
 p.guarded=amount;
 p.y-=.048*amount;p.z-=.026*amount;p.x-=.012*amount;
 p.lean+=.095*amount;p.turn+=.18*amount;
 p.left.lerp(V(-.116,.262,.312),amount);
 p.shield.slerp(quat(-.11,.05,-.16),amount);
 p.hand.lerp(V(.309,.18,.208),amount);
 p.sword.slerp(quat(.42,.49,-.012),amount);
 if(kind==='dodge'){p.y-=.033*amount;p.tilt+=.085*amount;}
}

function carry(a,p,pace){
 const {active,grade,start,remain,body,eye,weight,swing,trail,turn,opening,run=0,spring=0}=pace;
 const load=a.id==='guard'||a.id==='smith'||a.id==='mire';
 const steady=a.id==='healer'||a.id==='mage';
 const shield=a.id==='mara'||a.id==='guard';
 const stride=clamp(grade,-1,1);
 const brake=beat(remain,.063,.265,.321,.669);
 const walk=active*smooth(.113,.594,start);
 const sway=weight*walk;
 const counter=swing*walk;
 const pivot=opening*beat(start,.017,.19,.276,.479);
 // The advancing side of the pelvis comes forward as the opposite
 // shoulder comes round. Keep the line of sight steady over both.
 const level=1-Math.abs(grade);
 const pelvis=-.119*counter-.025*sway;
 const tilt=.061*sway;
 p.hipYaw=pelvis;
 p.hipRoll=tilt;
 p.x+=(load?.042:.036)*sway+.015*body+.029*pivot*Math.sign(turn);
 p.z+=(.021+.022*run)*active+.018*stride-.027*brake;
 p.y+=spring+(.009+.004*load)*sway*sway-(.026+.004*level)*counter*counter;
 p.y-=.036*pivot+.021*brake+.014*active*Math.abs(stride);
 p.lean+=((steady?.04:load?.142:.126)+.076*run+.122*stride)*active-.055*brake;
 p.pitch-=(.132+.068*run+.178*stride)*active-.042*brake;
 const twist=(steady?.066:.118+.031*run)*counter+.042*sway;
 p.turn+=twist+body-pelvis;
 p.tilt-=tilt+.049*sway+.103*body;
 p.look+=eye-body-twist;
 p.roll+=.043*sway+.075*body;
 // Let the elbow lead the hand. The shield is carried close to the
 // ribs and the blade stays angled down beside the thigh through turns.
 const arm=(1.057+.215*run)*counter+.256*sway;
 const low=.019*counter*counter-.014*sway;
 p.left.z+=(shield?.062:.128)*arm+.017*brake;
 p.left.y+=(.042+.039*run)*active+low+.027*brake;
 p.hand.z-=(steady?.036:a.ranger?.091:.105)*arm-.029*brake;
 p.hand.y+=(steady?.012:.054+.038*run)*active+.026*counter*counter+.015*sway;
 if(shield){
  p.shield.slerp(quat(-.108-.087*sway,-.584-.159*arm-.39*body,-.155+.061*arm),active);
 }
 if(a.id==='mara'){
  const hill=Math.max(0,stride);
  p.hand.x+=.028*active;
  p.hand.y+=.095*hill;
  p.hand.z-=.072*active;
  p.sword.slerp(quat(2.291-.171*hill+.121*arm,.994-.127*arm+.416*trail+.21*hill,.088),active);
 }else if(a.ranger){
  p.sword.slerp(quat(.256+.135*arm,.424+.17*sway,-.463+.107*arm),active);
 }else if(steady){
  p.sword.slerp(quat(-p.lean+.039*sway,-.139,-.086),active);
 }else if(a.fen){
  p.sword.slerp(quat(.449+.118*arm-.196*stride,-.295,-.23),active);
 }else p.sword.multiply(quat(.113*arm-.14*stride,.028*sway,-.065*arm));
 p.trail=.58*trail;
 p.flex=smooth(0,.574,start)*smooth(0,.334,remain)*(.198+.05*run+.045*stride)+.021*sway+.035*brake;
 p.weight=active;
}

function crossBoard(a,p,e,pose){
 if(pose.footing.runner)return pose.footing.runner(a,p,e,pose,carry);
 const distance=pose.travel,route=pose.footing;
 const steps=route.points.length-1;
 const active=beat(distance,0,.273,steps-.384,steps);
 const marks=footprints(a,route);
 a.walk={event:e,marks,travel:distance};
 p.feet=a.legs.map(leg=>sampleBoot(marks,leg.sign,pose,a.root.scale.x));
 if(route.plan)return carry(a,p,route);
 // Transfer weight over the supporting boot and swing the opposite arm.
 // Follow the slope under this stride instead of the route's final height.
 const i=Math.min(steps-1,Math.floor(distance));
 const dy=route.points[i+1][1]-route.points[i][1];
 const slope=clamp(dy*1.6,-1,1)*sin(PI*(distance-i));
 const [left,right]=p.feet;
 const bank=route.bank||0;
 // Under a straight leg the pelvis rises and shifts over the planted
 // heel. On double support it sinks, with both knees taking the weight.
 const over=(left.pass-right.pass)*active;
 const bend=(1-left.pass-right.pass)*active;
 const swing=clamp((right.forward-left.forward)*2.02,-1,1)*active;
 const brake=sin(PI*clamp((distance-steps+.452)/.452))**2;
 const load=a.id==='guard'||a.id==='smith'||a.id==='mire';
 const steady=a.id==='healer'||a.id==='mage';
 const shield=a.id==='mara'||a.id==='guard';
 p.weight=active;
 p.x+=(load?.037:.03)*over+.009*swing+.023*bank;
 p.y-=(.011+.028*Math.abs(slope))*active+(load?.042:.052)*bend+.013*brake;
 p.lean+=((steady?.061:load?.119:.096)+.124*slope)*active-.058*brake;
 p.pitch-=(.058+.26*slope)*active-.03*brake;
 p.turn+=(steady?.09:.14)*swing+.045*over+.11*bank;
 p.tilt-=.036*over+.019*swing+.088*bank;
 p.look+=.41*bank-.117*swing-.034*over;
 p.roll+=.026*over+.038*bank;
 // A shield swings less freely than an empty glove. Trail the shield
 // rim behind the elbow, then take up the last step with both wrists.
 p.left.z+=(shield?.057:.118)*swing+.031*brake;
 p.left.y+=.036*active-.024*over+.014*brake;
 p.hand.z-=(steady?.034:a.ranger?.065:.092)*swing-.036*brake;
 p.hand.y+=(steady?.015:.067)*active+.018*over+.019*swing*swing;
 if(shield){
  p.shield.slerp(quat(-.079-.061*over,-.467-.116*swing,-.152+.075*swing),active*.81);
 }
 if(a.id==='mara'){
  // Carry the edge behind the hip, clear of the stair rising in front.
  p.sword.slerp(quat(2.067-.17*slope+.076*over,2.541+.133*swing,-.089),active);
 }else if(a.ranger){
  p.sword.slerp(quat(.237+.111*swing,.366,-.495),active);
 }else if(steady){
  p.sword.slerp(quat(-p.lean+.037*over,-.139,-.086),active);
 }else if(a.fen){
  p.sword.slerp(quat(.449+.118*swing-.196*slope,-.295,-.23),active);
 }else{
  p.sword.multiply(quat(.093*swing-.14*slope,.021*over,-.043*swing));
 }
 p.flex=active*(.269+.064*slope)+.052*over+.103*brake;
}

function stride(p,event,t,travel){
 const jump=event.kind==='jump';
 const steps=max(1,(event.path?.length??2)-1);
 const dist=travel??steps*t;
 const active=beat(t,0,.1,.86,1);
 // Three steps per tile, with a shorter compression phase under the hips.
 const cycle=dist*PI*3;
 p.step=cycle;p.weight=active;
 p.x+=.028*cos(cycle)*active;
 p.y-=active*(.038-.017*cos(cycle*2));
 p.lean+=.14*active;p.pitch-=.095*active;
 p.turn+=.18*sin(cycle)*active;p.tilt+=.034*cos(cycle)*active;
 p.left.z-=.112*sin(cycle)*active;
 p.hand.z+=.165*sin(cycle)*active;
 p.hand.y+=.063*active;p.left.y+=.019*active;
 p.flex=active*.18;
 if(jump){
  const load=beat(t,0,.102,.107,.253),air=beat(t,.11,.38,.59,.83);
  const land=beat(t,.754,.861,.872,.997);
  p.y-=.096*load+.102*land;
  p.jump=air;p.weight*=1-air;
  p.lean+=.2*load+.235*land-.13*air;
  p.pitch-=.087*load+.102*land;
  p.left.x-=.128*air;p.hand.x+=.111*air;
  p.hand.y+=.15*air;p.left.y+=.135*air;
  p.flex+=.36*air;
 }
}

// Pick up the lead heel, plant just before contact and step back on the
// recovery. The supporting foot stays down throughout a grounded attack.
function advance(p,t){
 const lift=beat(t,.221,.313,.341,.435);
 const recover=beat(t,.589,.723,.772,.951);
 p.leadLift=.078*lift+.052*recover;
 p.leadPitch=-.186*lift+.151*recover;
}

// Rotate the flat of the blade after the cut. Pitch controls tip height, yaw
// controls the arc across the opponent. A short hold keeps impact legible.
function cut(p,t,reach,height,counter=false){
 advance(p,t);
 const wind=beat(t,.004,.205,.224,.438);
 const swing=beat(t,.187,.445,.471,.742);
 const cross=beat(t,.428,.601,.664,.94);
 const back=beat(t,.574,.729,.77,.98);
 const settle=damp(t,.47,27,6.8);
 const step=beat(t,.243,.441,.559,.94);
 const k=counter?.69:1;
 p.aim=beat(t,.345,.447,.47,.619);p.reach=reach;p.rise=height;
 p.x+=k*(.065*wind-.048*cross);
 p.z+=k*(-.081*wind+.069*step+.019*settle)+(clamp((reach-1)*.33,-.056,.13)+(counter?.096:0))*step;
 p.y-=.05*wind+(counter?.056:.086)*step+.019*cross;
 p.lean+=-.13*wind+.165*step+.066*cross-.045*settle;
 p.turn+=(counter?.233:.82)*wind-.37*swing-.62*cross;
 p.tilt+=.13*wind+.044*swing-.12*cross;
 p.look+=-.55*wind+.28*swing+.39*cross;
 p.pitch+=-.096*wind-.15*swing+.11*cross;
 p.drive+=k*step;p.back+=wind*.44;
 p.flex+=.33*wind+.28*cross;
 p.hand.lerp(V(.349,.465,-.09),wind);
 p.hand.lerp(V(.183,.298+.125*height,.238),swing);
 p.hand.lerp(V(-.028,.116,.255),cross);
 p.hand.lerp(V(.203,.076,.279),back*.7);
 p.left.lerp(V(-.162,.23,.265),wind*(counter?.168:1));
 const follow=swing+cross*(1-swing);
 p.left.lerp(V(-.354,.104,-.098),follow);
 p.shield.slerp(quat(.05,-1.34,-.42),follow);
 // The hand starts above the shoulder. The point trails, then whips through.
 const aim=clamp(Math.atan2(height,.97),-.68,.68);
 p.sword.slerp(quat(.33,1.22,-.13),beat(t,0,.208,.265,.44)*k);
 p.sword.slerp(quat(.87,1.1,.12),beat(t,.259,.345,.35,.455));
 p.sword.slerp(quat(1.55-aim,.015,-.09),beat(t,.346,.447,.468,.62));
 p.sword.slerp(quat(1.81,-.49,-.205),beat(t,.437,.582,.628,.91));
 p.sword.slerp(quat(2.09,-.24,.23),beat(t,.64,.781,.8,.99));
}
function lunge(p,t,distance,height){
 // The board moves the root along the leap. Gather the back leg, bring the
 // lead foot through, and use the landing to carry the shoulder into the cut.
 const load=beat(t,0,.057,.062,.141),flight=beat(t,.05,.143,.219,.348);
 const land=beat(t,.242,.34,.363,.479),drive=beat(t,.305,.435,.521,.78);
 cut(p,t,distance,height);
 p.y-=.082*load+.097*land;
 p.z+=.091*drive-.042*load;
 p.jump=.84*flight;
 p.lean+=.145*load+.188*land+.068*drive;
 p.pitch-=.118*load+.142*land;
 p.hand.y+=.112*flight;
 p.left.z-=.105*flight;
 p.flex+=.54*flight+.182*land;
 p.drive+=.41*land+.323*drive;
}
function shieldAttack(p,t,height){
 advance(p,t);
 const wind=beat(t,0,.24,.264,.436),strike=beat(t,.262,.44,.49,.79);
 const hold=beat(t,.39,.5,.61,.97),snap=damp(t,.458,34,8);
 p.y-=.08*wind+.091*strike;
 p.x+=.044*wind-.07*strike;
 p.z-=.05*wind-.252*strike+.038*snap;
 p.drive+=1.36*strike;
 p.lean+=.13*wind+.23*strike-.048*snap;
 p.turn-=.44*wind-.647*strike;
 p.look-=.45*strike;
 p.left.lerp(V(-.211,.181,.166),wind);
 p.left.lerp(V(-.18,.27+.115*height,.394),max(hold*.65,strike));
 p.shield.slerp(quat(-.21,-.37,.158),max(hold*.6,strike));
 p.hand.lerp(V(.395,.181,-.053),strike);
 p.sword.slerp(quat(2.035,1.007,-.15),strike);
 p.contact={kind:'bash',height,amount:beat(t,.293,.44,.49,.729)};
 p.flex=.35*strike;
}

// Both actors use the same point on the convex shield. Coordinates are
// relative to Mara's tile in the direction of the incoming blow.
function shieldFace(kind,height){
 if(kind==='bash')return V(.016,clamp(.839+.615*height,.43,1.151),.913);
 if(kind==='counter')return V(.014,.806+.218*height,.542);
 return V(-.037,.89+.22*height,.596);
}

function thrust(p,t,distance,height,blocked){
 advance(p,t);
 const wind=beat(t,.002,.22,.246,.43);
 const spear=beat(t,.237,.437,.472,blocked?.68:.715);
 const draw=beat(t,.47,.609,.652,.92),snap=damp(t,.464,26,6);
 const length=clamp(distance,.75,2);
 p.aim=beat(t,.249,.411,.474,blocked?.57:.654);
 p.reach=length;p.rise=height;
 p.grip=beat(t,.067,.232,.669,.932)*clamp(1.45-length,.02,.45);
 p.blocked=blocked;
 p.y-=.049*wind+.083*spear;
 p.x+=.048*wind-.04*spear;
 p.z-=.105*wind-((blocked?.015:.105)+(length-1)*.29)*spear+(blocked?.101:.021)*draw;
 p.lean+=-.086*wind+.225*spear-(blocked?.265:.015)*draw;
 p.turn+=.472*wind-.36*spear+.075*draw;
 p.look-=.385*wind-.19*spear;
 p.drive+=spear;p.back+=wind*.42;
 p.hand.lerp(V(.313,.307,-.169),wind);
 p.hand.lerp(blocked?V(.338,.228+clamp(.584*height,-.22,.412),-.218):
   V(.312,.225+.18*height,.08+(length-1)*.28),spear);
 p.left.lerp(V(-.315,.17,.002),spear);
 p.shield.slerp(quat(-.167,-1.18,.08),spear);
 p.sword.slerp(quat(1.46,.11,0),beat(t,.005,.235,.651,.944));
 p.sword.slerp(quat(1.57-Math.atan2(height,length),-.077,.008),spear);
 if(blocked){
  p.sword.slerp(quat(.61,1.04,-.23),draw);
  p.hand.y+=.061*draw+.018*snap;
 }
 p.flex=.24*spear;
}

function loose(p,t,height,distance){
 const hold=beat(t,.01,.223,.373,.713),draw=beat(t,.113,.303,.342,.389);
 const take=beat(t,.013,.089,.393,.619);
 const kick=damp(t,.344,43,9);
 const pitch=-Math.atan2(height,max(1,distance));
 p.y-=.031*hold;
 p.turn-=.637*hold;p.look+=.61*hold;
 p.lean+=pitch*hold-.076*draw+.033*kick;
 p.pitch-=.041*draw;p.tilt+=.059*hold;
 p.hand.lerp(V(.313,.37,.363),hold);
 p.left.lerp(V(p.hand.x-.153,p.hand.y+.055,p.hand.z-.114),take);
 // Bring the nock to the jaw, clear of the mantle. The right glove holds
 // the handle below the arrow shelf.
 p.left.lerp(V(.082,.438,.194),draw);
 p.left.x-=.143*beat(t,.345,.389,.438,.68);
 p.sword.slerp(quat(.115,.71,-.085),hold);
 p.draw=beat(t,.057,.089,.345,.389);p.arch=take;
 p.nocked=t>=.09&&t<.345;p.snap=kick;p.flex=.07*hold;
}

// The Bellfounder kneels on the call, raises the sword to sound the
// answering bell, then catches the returning note on the shield.
function reprieve(p,t){
 const bow=beat(t,.004,.087,.201,.427);
 const high=beat(t,.058,.163,.351,.46);
 const fast=beat(t,.346,.46,.553,.721),recoil=damp(t,.459,61,21);
 const receive=beat(t,.568,.703,.836,.998);
 p.y-=.162*bow+.068*fast+.042*receive;
 p.z+=.046*bow+.129*fast-.059*receive;
 p.drive+=.74*bow+1.013*fast+.266*receive;
 p.lean+=.161*bow-.276*high+.198*fast-.051*receive;
 p.pitch+=.169*bow-.372*high-.176*receive;
 p.turn+=.251*bow-.092*high-.437*fast+.542*receive;
 p.look+=-.153*bow+.274*fast-.36*receive;
 p.tilt+=.084*high-.068*fast+.062*recoil;
 p.hand.lerp(V(.119,.329,.261),bow);
 p.sword.slerp(quat(.237,-.137,-.025),bow);
 p.hand.lerp(V(.253,.691,.142),high);
 p.sword.slerp(quat(.079,.217,-.123),high);
 p.hand.lerp(V(.221,.231,.419),fast);
 p.sword.slerp(quat(1.547+.178*recoil,.116,-.042),fast);
 p.hand.lerp(V(.363,.257,.152),receive);
 p.sword.slerp(quat(.403,.729,-.256),receive);
 p.left.lerp(V(-.368,.176,.09),bow+fast);
 p.left.lerp(V(-.183,.322,.269),receive);
 p.shield.slerp(quat(-.327,-.237,.231),receive);
 p.flex+=.082*bow+.481*fast+.138*receive;
}
// Draw the mill's chain taut, then sweep in the direction of the sickle.
// The wrist and the blade of the apparition meet the same impact beat.
function harvest(p,t){
 const wind=beat(t,.005,.152,.243,.441),sweep=beat(t,.278,.46,.527,.787);
 const brace=beat(t,.415,.568,.698,.956),kick=damp(t,.458,43,12);
 p.y-=.037*wind+.104*sweep+.041*brace;
 p.z+=.13*sweep-.051*wind-.017*kick;
 p.turn+=.594*wind-.761*sweep+.251*brace;
 p.look+=-.374*wind+.515*sweep-.133*brace;
 p.tilt+=-.146*wind+.078*sweep+.049*kick;
 p.pitch-=.245*wind+.063*brace;
 p.lean+=.174*sweep-.124*wind;
 p.drive+=.976*sweep+.109*brace;
 p.flex+=.225*wind+.497*sweep;
 p.hand.lerp(V(.357,.619,.106),wind);
 p.sword.slerp(quat(.16,.219,-.348),wind);
 p.hand.lerp(V(.111,.284,.497),sweep);
 p.sword.slerp(quat(1.234+.141*kick,-.537,.369),sweep);
 p.left.lerp(V(-.277,.262,.138),wind);
 p.left.lerp(V(-.418,.167,.042),sweep);
 p.shield.slerp(quat(.029,-1.043,-.147),sweep);
 p.hand.lerp(V(.312,.229,.294),brace);
 p.sword.slerp(quat(.523,.247,-.072),brace);
}
function magic(p,t,key){
 const gather=beat(t,.005,.236,.255,.463),blast=beat(t,.179,.429,.484,.816);
 const wave=beat(t,.39,.55,.656,.97),kick=damp(t,.452,34,8);
 p.x+=.038*gather-.03*blast;
 p.y-=.069*gather+.026*wave;
 p.z+=-.058*gather+.082*blast-.016*kick;
 p.turn+=.42*gather-.325*blast;
 p.look+=-.29*gather+.186*blast;
 p.lean+=-.116*gather+.065*blast-.041*kick;
 p.left.lerp(V(-.374,.202,.018),blast);
 p.shield.slerp(quat(.046,-1.078,-.27),blast);
 p.hand.lerp(V(.114,.334,.222),gather);
 p.sword.slerp(quat(.166,-.25,-.28),gather);
 p.flex+=.115*gather+.53*blast+.108*wave;
 if(key==='rally'){
  const lift=beat(t,.133,.436,.543,.884);
  p.y+=.044*lift;p.turn+=.472*lift;p.look-=.261*lift;
  p.left.lerp(V(-.172,.525,.227),lift);
  p.shield.slerp(quat(-.285,-.091,.167),lift);
  p.hand.lerp(V(.352,.39,.093),lift);
  p.sword.slerp(quat(.198,.963,-.34),lift);
  p.pitch-=.224*lift;
 }else if(key==='sanctuary'){
  const kneel=beat(t,.09,.38,.56,.931);
  p.y-=.183*kneel;p.drive+=.862*kneel;p.lean+=.097*kneel;
  p.hand.lerp(V(.044,.358,.22),kneel);
  p.sword.slerp(quat(.227,.13,-.028),kneel);
  p.left.lerp(V(-.345,.292,.222),kneel);
  p.shield.slerp(quat(-.87,-.793,-.358),kneel);
  p.pitch-=.364*kneel;p.flex*=.49;
 }else if(key==='lightning'||key==='tempest'){
  const high=beat(t,.19,.376,.493,.754);
  p.hand.lerp(V(.253,.684,.104),high);
  p.sword.slerp(quat(.172,.08,-.075),high);
  p.lean-=.14*high;p.pitch-=.18*high;
  p.hand.lerp(V(.184,.371,.303),wave*.81);
  p.sword.slerp(quat(1.17,.051,.041),wave*.86);
  p.tilt-=.041*kick;
  if(key==='tempest'){
   p.turn+=.321*gather-.438*wave;
   p.lean-=.117*high;p.tilt-=.126*high;
   p.left.lerp(V(-.465,.339,.067),high);
   p.drive+=.712*wave;p.flex+=.23*wave;
   p.sword.slerp(quat(1.59,.396,-.042),wave*.72);
  }
 }else if(key==='frost'){
  p.drive+=.99*blast;p.y-=.092*blast;p.lean+=.243*blast;
  p.hand.lerp(V(.25,.213,.346),blast);
  p.sword.slerp(quat(2.227,.23,.024),blast);
  p.pitch+=.145*blast;
 }else if(key==='ember'||key==='sunburst'){
  p.hand.lerp(V(.13,.239,.35),blast);
  p.sword.slerp(quat(1.612,.141,.04),blast);
  p.drive+=.67*blast;p.turn-=.375*wave;
  p.sword.slerp(quat(1.025,-.587,.1),wave*.83);
  p.hand.y+=wave*.112;
  if(key==='sunburst'){
   p.x-=.056*wave;p.turn+=.328*gather-.217*wave;
   p.lean-=.117*blast;p.tilt+=.122*blast;
   p.hand.lerp(V(.267,.392,.312),blast);
   p.sword.slerp(quat(1.235,.427,.019),blast);
   p.shield.slerp(quat(-.421,-.729,.052),blast);
   p.flex+=.197*blast;
  }
 }else{
  const raise=beat(t,.15,.45,.636,.947);
  p.hand.lerp(V(.042,.461,.292),raise);
  p.sword.slerp(quat(.12,.28,-.022),raise);
  p.pitch-=.247*raise;
  p.turn+=.325*blast-.42*gather;
  p.flex*=.49;
 }
}

function defense(p,t,kind,distance,height,step){
 const present=1-ramp(t,.444,.84);
 brace(p,present,kind);
 if(kind==='dodge'){
  const sink=beat(t,0,.137,.171,.35);
  const evade=beat(t,.12,.333,.512,.765),land=beat(t,.552,.702,.737,.98);
  p.y-=.088*sink+.084*land;
  p.x+=(step?.067:.247)*evade-.045*sink;p.z-=.131*evade;
  p.tilt-=.472*evade-.114*land;p.lean+=.318*evade;
  p.turn-=.64*evade;p.look+=.61*evade;
  p.pitch-=.16*evade;p.roll+=.198*evade;
  p.hand.lerp(V(.328,.221,-.137),evade);
  p.left.lerp(V(-.268,.294,.158),evade);
  p.sword.slerp(quat(1.71,1.854,-.17),evade);
  p.kick=evade;p.flex=.33*evade;
  return;
 }
 const clash=beat(t,.267,.427,.466,.613);
 const push=beat(t,.459,.563,.596,.862);
 const release=beat(t,.476,.611,.64,.932);
 const snap=damp(t,.455,48,8);
 p.y-=.053*clash+.028*push;
 p.x-=.038*clash;p.z+=.105*clash-.099*push;
 p.lean-=.103*push+.11*snap;p.turn+=.133*clash-.334*release;
 p.left.lerp(V(-.069,.346+.074*height,.334),clash);
 p.shield.slerp(quat(-.04,-.11,.138),clash);
 p.shield.multiply(quat(-.16*snap,-.5*push,.21*release));
 p.hand.lerp(V(.158,.183,.309),clash);
 p.sword.slerp(quat(.254,-.072,.648),clash);
 p.hand.x+=.083*push;p.roll+=.098*snap;
 p.flex=.168*push;
 if(kind==='counter')cut(p,clamp((t-.359)/.547),distance,height,true);
 p.contact={kind,height,amount:clash};
}

// Life between the orders. The small breaths in the resting stance vanish at
// board size, so a battle asks for broader ones that can be read from the
// whole court: a shifting weight, a turning head and tools that settle late.
// Only the body moves. Both soles stay planted and the knees take it up.
function live(p,{calm=0,ready=0,hurt=0,cheer=0}){
 const t=p.clock;
 const breath=sin(t*2.15),late=sin(t*2.15-.75),sway=sin(t*.87+.4);
 const gaze=sin(t*.53+1.2),watch=gaze*gaze*gaze;
 p.x+=calm*.03*sway;
 p.y+=calm*(.014*breath-.012*sway*sway);
 p.lean-=calm*.045*breath;p.tilt-=calm*.035*sway;
 p.turn+=calm*.085*sin(t*.61);
 p.pitch+=calm*.05*late;p.look+=calm*.3*watch;p.roll+=calm*.035*sway;
 p.hand.y+=calm*.032*late;p.hand.x+=calm*.012*sway;
 p.left.y+=calm*.028*sin(t*2.15-1.1);p.left.z+=calm*.012*breath;
 // Whoever holds the turn springs lightly on bent knees, weapon forward.
 const spring=sin(t*3.5)**2;
 p.y+=ready*(.026*spring-.034);
 p.lean+=ready*.075;p.pitch-=ready*.06;
 p.hand.y+=ready*(.035+.02*spring);p.hand.z+=ready*.045;
 p.left.y+=ready*(.022+.014*spring);
 // Badly hurt, the shoulders drop and each breath is fought for.
 const pant=sin(t*4.7);
 p.y-=hurt*(.065-.014*pant);
 p.lean+=hurt*(.19+.06*pant);p.tilt+=hurt*.06;
 p.pitch+=hurt*.14;
 p.hand.y-=hurt*(.085-.02*pant);p.left.y-=hurt*(.06-.02*pant);
 // The field is won. Raise the tool to the sky and pump it.
 if(!cheer)return;
 const pump=max(0,sin(t*4.4))**2;
 p.y+=cheer*.045*pump;
 p.lean-=.11*cheer;p.pitch-=.2*cheer;
 p.hand.lerp(V(.33,.56+.09*pump,.16),cheer);
 p.sword.slerp(quat(.12,.22,-.16),cheer);
 p.left.y+=cheer*(.05+.04*pump);
}

function recoil(p,t,power){
 const hit=beat(t,0,.208,.23,.736),bend=beat(t,.098,.35,.41,.91);
 const kick=damp(t,.017,18,6);
 p.z-=power*(.093*hit+.021*bend);p.x-=power*.048*hit;
 p.y-=power*.094*bend;
 p.lean-=power*(.368*hit-.169*bend+.035*kick);
 p.turn-=power*.26*hit;p.tilt+=power*.143*hit;
 p.pitch-=power*(.251*hit-.137*bend);p.roll+=power*.099*hit;
 p.left.z-=power*.109*hit;
 p.hand.y+=.037*hit+.025*kick;
 p.hand.x+=.077*hit;
 p.sword.multiply(quat(-.242*hit,.137*bend,.23*kick));
 p.impact=hit*power;p.flex+=.12*hit;
}

function collapse(p,t){
 // Shock through chest, knees give way, hips land before shoulders. Only the
 // final few degrees of rotation rebound when the shoulder hits stone.
 const buckle=ramp(t,.074,.526),fall=ramp(t,.293,.785),rest=ramp(t,.61,.945);
 const hipBounce=beat(t,.506,.578,.58,.69);
 const bodyBounce=beat(t,.783,.84,.841,.991);
 p.fall=fall;
 p.x=mix(p.x,.057,buckle);p.z=mix(p.z,-.124,buckle)-.072*fall;
 p.y=mix(p.y,.228,buckle)-.042*fall+.037*hipBounce;
 p.turn=mix(p.turn,-.12,fall);
 p.lean=mix(p.lean,.338,buckle)*(1-fall)-.127*fall+.103*bodyBounce;
 p.tilt=mix(p.tilt,-.08,fall);
 p.pitch=mix(p.pitch,.304,buckle)-.215*fall+.211*bodyBounce;
 p.roll=mix(p.roll,-.173,rest);p.look=mix(p.look,-.322,rest);
 p.flex*=1-rest;
 p.relax=ramp(t,.12,.442);
 p.rest*=1-rest;
 p.drop=ramp(t,.164,.83);
 p.hipAngle=-1.396*fall+.043*bodyBounce;
}

// The skirt and shoe geometry have asymmetric ornaments. Project the edited
// meshes to the local ground plane so a long heel or belt does not sink.
function clearance(part,rotation,cloth){
 const n=UP.clone().applyQuaternion(inv(rotation));
 let lo=0;
 for(const mesh of part.children){
  if(!mesh.geometry||mesh===cloth)continue;
  const pos=mesh.geometry.attributes.position.array;
  const {x,y,z}=mesh.scale;
  const base=n.dot(mesh.position);
  for(let i=0;i<pos.length;i+=3){
   lo=min(lo,base+n.x*x*pos[i]+n.y*y*pos[i+1]+n.z*z*pos[i+2]);
  }
 }
 return .001-lo;
}
function plant(a,p,aside){
 const {rig}=a;
 if(aside){
  const [x,z,k]=aside;
  p.x+=.202*k*x;p.z+=.202*k*z;
  p.tilt-=.24*k*x;p.lean+=.24*k*z;p.look+=.27*k*x;
 }
 const span=-a.legs[0].shin.position.y-a.legs[0].foot.position.y;
 rig.rotation.set(p.hipAngle||0,p.hipYaw||.091*(p.fall||0),p.hipRoll||-.023*(p.fall||0),'YXZ');
 rig.position.set(p.x,p.y,p.z);
 const land=p.fall||0;
 if(p.relax&&!a.ranger)rig.position.y=max(rig.position.y,clearance(rig,rig.quaternion));
 if(land&&(a.ranger||a.id==='scout')){
  // Roll off the quiver or the scout’s case of route flags.
  p.turn+=.159*land;
  const chest=rig.quaternion.clone().multiply(quat(p.lean,p.turn,p.tilt));
  rig.position.y=max(rig.position.y,clearance(a.torso,chest,a.cape));
  if(a.id==='scout'){
   const neck=a.neck.position.clone().applyQuaternion(chest);
   const hood=chest.multiply(quat(p.pitch,p.look,p.roll));
   rig.position.y=max(rig.position.y,clearance(a.neck,hood)-neck.y);
  }
 }
 const goals=a.legs.map(({thigh,sign},i)=>{
  const angle=p.step+(sign<0?PI:0);
  const lead=sign===1;
  // During contact the foot travels one third of a tile back relative to
  // the root. The swing phase brings it forward while clear of the stone.
  const phase=angle/(2*PI)%1;
  const stride=phase<.5?1-4*phase:2*ramp(phase,.5,1)-1;
  const lift=max(0,-sin(angle));
  let forward=mix(-sign*.09,stride/(6*a.root.scale.z)-.015,p.weight);
  forward+=p.rest*(lead?-.068:.016);
  let width=sign*(.134+.027*p.guarded-.023*p.weight+.008*p.rest);
  forward+=lead?.237*p.drive:-.059*p.back;
  forward+=p.jump*(lead?.218:-.183)+p.kick*(lead?.096:-.116);
  width+=p.kick*(lead?.173:.025);
  if(p.display){
   const weight=p.fittingWeight??1;
   width=mix(width,sign*p.display,weight);
   forward=mix(forward,sign*(p.display-.048),weight);
  }
  const airborne=.146*p.weight*lift*lift+p.jump*(lead?.145:.182)+p.kick*(lead?.047:.128)+(lead&&p.leadLift||0);
  const step=p.feet?.[i];
  const ankle=step?V(step.width,.075+step.floor+step.lift,step.forward):V(width,.075+airborne,forward);
  if(aside){
   const [x,z,k]=aside;
   // Lift only the leading boot. The trailing sole stays planted.
   if(sign*(x-.74*z)>=0){
    const u=smooth(0,.83,k);
    ankle.x+=.15*u*x;ankle.z+=.15*u*z;ankle.y+=.063*sin(PI*u);
   }
  }
  ankle.lerp(V(lead?.251:-.113,.1043,(lead?.199:.247)+(span-.484)*.94),land);
  // Lower the hips before the rear leg overextends on a long thrust.
  const hip=thigh.position.clone().applyQuaternion(rig.quaternion);
  const reach=span-.0015,dx=rig.position.x+hip.x-ankle.x,dz=rig.position.z+hip.z-ankle.z;
  const toe=.182+.29*land+p.rest*(lead?.247:-.068);
  const splay=p.display?mix(toe,lead?.152:.586,p.fittingWeight??1):toe;
  const pitch=.293*p.weight*lift*stride-.238*p.jump+(lead&&p.leadPitch||0);
  const boot=step?quat(step.pitch,step.turn):quat(mix(pitch,-1.16,land),sign*splay,sign*.067*land);
  ankle.y=max(ankle.y,(step?.floor??0)+clearance(a.legs[sign>0?1:0].foot,boot)+(step?.roll?step.lift:0));
  if(!land)rig.position.y=min(rig.position.y,max(.232,ankle.y+sqrt(max(0,reach*reach-dx*dx-dz*dz))-hip.y));
  return {ankle,boot};
 });
 for(let i=0;i<a.legs.length;i++){
  const {thigh,shin,foot,sign}=a.legs[i],{ankle,boot}=goals[i];
  const local=inv(rig.quaternion);
  const target=ankle.sub(rig.position).applyQuaternion(local);
  const knee=V(sign*(.21+.53*land),.04*land,1);
  solve(thigh,shin,foot,target,knee,local.multiply(boot));
 }
}

// Relative angles supply the wind-up. In the contact window aim along the
// actual wrist-to-target vector, so an uphill thrust still meets its mark.
function bladeDirection(a,p,arm,goal,chest){
 const forearm=-arm.elbow.position.y-arm.hand.position.y-.00001;
 const wrist=V();
 function locate(){
  wrist.copy(goal).sub(arm.shoulder.position);
  wrist.setLength(max(.013,armReach(wrist.length(),forearm)));
  wrist.add(arm.shoulder.position).applyQuaternion(chest).add(a.rig.position);
 }
 locate();
 const absQ=chest.clone().multiply(p.sword);
 const dir=UP.clone().applyQuaternion(absQ);
 const base=dir.clone(),spear=a.fen&&!a.ranger;
 let shift=p.grip||0;
 if(p.aim){
  const face=p.blocked&&shieldFace(p.blocked,-p.rise);
  const center=face?V(-face.x,face.y+p.rise,p.reach-face.z):V(.003,.89+p.rise,p.reach);
  center.divideScalar(a.root.scale.x);
  const target=center.clone().sub(wrist);
  // Straighten the elbow for the extra reach of a cut up the steep stairs.
  if(!spear&&target.length()>.827){
   const need=(target.length()-.827)*p.aim;
   goal.addScaledVector(target.normalize().applyQuaternion(inv(chest)),need);
   locate();target.copy(center).sub(wrist);
  }
  if(spear)shift=mix(shift,clamp(1.305-target.length(),0,.942),p.aim);
  const toward=new T.Quaternion().setFromUnitVectors(dir,target.normalize());
  dir.applyQuaternion(new T.Quaternion().slerp(toward,p.aim));
 }
 // The Warden chokes up on his polearm at close range. Slide the grip if
 // its butt would hit the floor while standing up or going to ground.
 if(spear&&dir.y>.001)shift=min(shift,(wrist.y-.033)/dir.y-.64);
 a.sword.position.y=-shift;
 const yLo=(.03-wrist.y)/(a.ranger?.54:spear?1.305-shift:.844);
 const yHi=(wrist.y-(a.id==='guard'?.003:.033))/(a.ranger?.53:spear?.64+shift:a.id==='mage'?.591:a.id==='guard'?.402:.142);
 const y=clamp(dir.y,yLo,yHi);
 if(y!==dir.y){
  const flat=Math.hypot(dir.x,dir.z);
  const scale=sqrt(max(0,1-y*y))/max(.00001,flat);
  dir.set(dir.x*scale,y,dir.z*scale).normalize();
 }
 const adjust=new T.Quaternion().setFromUnitVectors(base,dir);
 p.sword.copy(inv(chest).multiply(adjust).multiply(absQ));
 // Only inspect the rolled head's vertices if its bounding sphere reaches the floor.
 const head=a.sword.geometry?.userData.wideHead;
 return head&&wrist.y+dir.y*head.center<head.radius;
}

function reach(a,p){
 const {rig,torso,neck}=a;
 a.sword.quaternion.identity();
 if(a.guard)a.guard.quaternion.identity();
 torso.rotation.set(p.lean,p.turn,p.tilt,'YXZ');
 neck.rotation.set(p.pitch,p.look,p.roll,'YXZ');
 const chest=rig.quaternion.clone().multiply(torso.quaternion),local=inv(chest);
 for(const {shoulder,elbow,hand,sign} of a.arms){
  const blade=sign===1;
  const goal=blade?p.hand:p.left;
  const facing=blade?p.sword:p.shield;
  if(!blade&&a.id==='mara'&&p.contact?.amount&&a.guard){
   const {kind,height,amount}=p.contact;
   const target=shieldFace(kind,height).divideScalar(a.root.scale.x);
   const normal=quat(-.299*height,kind==='bash'?-.091:.084,kind==='counter'?.169:-.115);
   const boss=a.guard.position.clone();
   boss.z+=.136*a.guard.scale.z;
   target.sub(boss.applyQuaternion(normal)).sub(rig.position).applyQuaternion(local);
   goal.lerp(target,amount);
   facing.slerp(local.clone().multiply(normal),amount);
  }
  if(p.drop){
   // Fingers slacken as weapons settle flat. These resting points are
   // local to the root, so a change of viewing angle cannot move the body.
   const ground=V(blade?.496:-.369,blade?.089:.079,blade?-.285:-.35);
   goal.lerp(ground.sub(rig.position).applyQuaternion(local),p.drop);
   const rest=blade?quat(1.624,a.fen?.266:.439,-.024):quat(-1.445,-.165,.206);
   if(blade&&a.sword.userData.gearRoll)rest.multiply(quat(0,-a.sword.userData.gearRoll,0));
   if(blade&&a.ranger)rest.multiply(quat(0,PI/2,0));
   // Let the weapon fall forward as the torso tips back. Interpolating
   // straight to the ground in chest space can cross 180 degrees mid-fall,
   // flipping the shortest arc and snapping the bow or hammer backwards.
   const release=blade?quat(1.034,.31,-.17):quat(-.87,-.42,.127);
   facing.premultiply(chest).slerp(release,ramp(p.drop,0,.63))
    .slerp(rest,p.drop).premultiply(local);
  }
  const lowHead=blade&&bladeDirection(a,p,{shoulder,elbow,hand},goal,chest);
  // The sentry's recurve and the Warden's deep shield rim extend beyond the
  // glove. Roll them flat and let the hand rest at their true ground height.
  const resting=p.drop&&(a.fen&&a.ranger===blade||a.ally||a.id==='mara'&&a.sword.userData.winter);
  if(resting||lowHead){
   const up=UP.clone().applyQuaternion(local);
   const minY=clearance(hand,chest.clone().multiply(facing));
   goal.addScaledVector(up,max(0,minY-up.dot(goal)-rig.position.y));
  }
  // A drawn-back wrist can line up with a fixed elbow pole during a
  // spear thrust or counter. Lower the elbow as the hand passes the hip.
  const drawBack=blade?1-ramp(goal.z,-.145,.074):0;
  const pole=V(sign*(.64-.46*drawBack),-.83-.35*drawBack,-.69);
  if(p.arch&&!blade)pole.lerp(V(-1.1,-.052,.388),p.arch);
  solve(shoulder,elbow,hand,goal,pole,facing,true);
  if(p.display&&blade){
   // Roll around the hilt until the wrist meets the base of the palm.
   // This keeps the blade's direction fixed as the forearm follows it.
   const fore=DOWN.clone().applyQuaternion(inv(hand.quaternion));
   // As the weapon passes the forearm, atan2 can cross its branch cut.
   // Begin with a loose grip and close the palm once the hilt is home.
   const closure=smooth(.52,1,p.fittingWeight??1);
   if(closure)hand.rotateY(Math.atan2(fore.x,fore.z)*closure);
  }
 }
}

const clothCache=new WeakMap();
function fabric(mesh,ribbon){
 let cached=clothCache.get(mesh);
 if(cached?.geometry===mesh.geometry)return cached;
 const {position,normal}=mesh.geometry.attributes;
 position.setUsage(T.DynamicDrawUsage);
 normal.setUsage(T.DynamicDrawUsage);
 const original=Float32Array.from(position.array),wave=new Float32Array(original.length);
 // The attachment weights and each vertex's phase only depend on the cut
 // of the cloth. The animation then needs one sine and cosine per garment.
 for(let i=0;i<original.length;i+=3){
  const k=clamp(ribbon?(-.079-original[i+2])/1.07:(.41-original[i+1])/.79);
  const phase=3*original[i]-5*k;
  wave[i]=k;wave[i+1]=cos(phase);wave[i+2]=sin(phase);
 }
 cached={geometry:mesh.geometry,original,wave};clothCache.set(mesh,cached);
 return cached;
}
function drape(a,p){
 const chest=a.rig.quaternion.clone().multiply(a.torso.quaternion);
 const yAxis=UP.clone().applyQuaternion(inv(chest));
 const settle=p.fall||0;
 function flutter(mesh,ribbon,index=0){
  if(!mesh)return;
  mesh.quaternion.identity();
  const g=mesh.geometry,attr=g.attributes.position;
  const {original:baseline,wave:phase}=fabric(mesh,ribbon),out=attr.array;
  const t=p.clock*PI*(ribbon?1:.6)+index*.84;
  const s=sin(t)*(1-settle),c=cos(t)*(1-settle);
  for(let i=0;i<baseline.length;i+=3){
   let x=baseline[i],y=baseline[i+1],z=baseline[i+2];
   const k=phase[i];
   const v=k*k;
   const wave=s*phase[i+1]+c*phase[i+2];
   if(p.trail){
    const yaw=p.trail*k;
    const h=x;
    x=x*cos(yaw)+z*sin(yaw);
    z=z*cos(yaw)-h*sin(yaw);
   }
   if(ribbon){
    x+=k*(.082*wave-.16*p.turn-.12*p.flex)-settle*v*.215;
    y+=v*(.068*wave+.227*p.flex-.13*p.impact)-settle*k*.31;
    z+=k*(.038*wave-.045*p.flex);
   }else{
    x+=v*(.034*wave-.135*p.turn);
    y+=v*(.035*wave+.33*p.flex);
    z+=v*(.048*wave-.27*p.flex);
   }
   const floor=yAxis.x*x+yAxis.y*y+yAxis.z*z+a.rig.position.y;
   if(floor<.017){
    const c=.017-floor;
    x+=c*yAxis.x;y+=c*yAxis.y;z+=c*yAxis.z;
   }
   out[i]=x;out[i+1]=y;out[i+2]=z;
  }
  attr.needsUpdate=true;
  if(a.clothNormals)a.clothNormals(g);else g.computeVertexNormals();
 }
 flutter(a.cape,false);
 a.tails?.forEach((tail,i)=>flutter(tail,true,i));
 // The Duelist's ties share a mesh with the bun. Lay just the free ends
 // onto the floor and restore their original cut on replay or recovery.
 if(a.bunTies&&(settle||a.bunTies.folded)){
  const {dress,original}=a.bunTies,attr=dress.geometry.attributes.position;
  const out=attr.array.subarray(-original.length);
  out.set(original);
  a.bunTies.folded=!!settle;
  if(settle){
   const n=yAxis.clone().applyQuaternion(inv(a.neck.quaternion)).multiply(dress.scale);
   const height=a.rig.position.y+yAxis.dot(a.neck.position),invLength=1/n.lengthSq();
   for(let i=0;i<out.length;i+=3){
    const y=height+n.x*out[i]+n.y*out[i+1]+n.z*out[i+2];
    if(y>=.006)continue;
    const lift=(.006-y)*invLength;
    out[i]+=lift*n.x;out[i+1]+=lift*n.y;out[i+2]+=lift*n.z;
   }
  }
  attr.needsUpdate=true;
 }
 // The sentry has long split cloth panels below the belt. Let the hem
 // fold against the stone as she kneels, then restore it on restart.
 if(a.ranger){
  const hem=a.rig.children.find(o=>o.isMesh);
  if(hem&&(p.relax||clothCache.get(hem)?.folded)){
   const cloth=fabric(hem,false),attr=hem.geometry.attributes.position;
   cloth.folded=!!p.relax;
   attr.array.set(cloth.original);
   if(p.relax){
    const n=UP.clone().applyQuaternion(inv(a.rig.quaternion)).multiply(hem.scale);
    const invLength=1/n.lengthSq(),out=attr.array;
    for(let i=0;i<out.length;i+=3){
     const y=a.rig.position.y+n.x*out[i]+n.y*out[i+1]+n.z*out[i+2];
     if(y>=.007)continue;
     const lift=(.007-y)*invLength;
     out[i]+=lift*n.x;out[i+1]+=lift*n.y;out[i+2]+=lift*n.z;
    }
   }
   attr.needsUpdate=true;hem.geometry.computeVertexNormals();
  }
 }
}

function bow(a,p){
 if(!a.ranger)return;
 if(!a.strings){
  // The model's straight rest string is the last five-sided open rod.
  // Leave the wooden limbs intact and replace it with two working halves.
  const g=a.sword.geometry;
  g.setDrawRange(0,g.attributes.position.count-30);
  const string=new Forge();
  string.rod([0,0,0],[0,1,0],.003,.003,ivory,WOOD,4,false);
  a.strings=[string.bake(a.sword,a.sword.material),string.bake(a.sword,a.sword.material)];
  const arrow=new Forge();
  arrow.rod([0,0,0],[0,0,.57],.006,.005,gold,WOOD,6);
  arrow.rod([0,0,.56],[0,0,.636],.021,.001,ivory,METAL,5);
  a.nocked=arrow.bake(a.sword,a.sword.material);
 }
 const nock=V(-.006,0,.014-.022*p.snap);
 if(p.draw){
  a.sword.updateWorldMatrix(true,false);
  const wrist=a.arms[0].hand.getWorldPosition(V());
  nock.lerp(a.sword.worldToLocal(wrist),p.draw);
 }
 const ends=[V(-.027,-.53,.014),V(.014,.54,.014)];
 for(let i=0;i<2;i++){
  const line=a.strings[i],to=ends[i].sub(nock);
  line.position.copy(nock);line.scale.y=to.length();
  line.quaternion.setFromUnitVectors(UP,to.normalize());
 }
 a.nocked.visible=!!p.nocked;
 if(a.nocked.visible){
  a.nocked.position.copy(nock);
  a.nocked.quaternion.setFromUnitVectors(V(0,0,1),V(-.027,.058,.032).sub(nock).normalize());
 }
}

// Caller owns position and heading of the root. Height is the target's rise
// over the actor. Travel is path distance in tiles, not elapsed seconds.
const heldPoses=new WeakMap();
export function animate(a,time,event=null,progress=1,options={}){
 if(a.id==='thorn')return a.animate?.(time,event,progress,options);
 const t=clamp(progress),e=event||{},id=a.id;
 const active=e.actor===id,attacking=active||e.attacker===id;
 const struck=e.hits?.includes(id)||e.damage?.some?.(d=>d.id===id&&d.amount>0);
 const dying=e.defeated?.includes(id)||(e.kind==='defeat'&&active);
 const dead=!!(dying||options.dead);
 const reduce=options.reduce;
 const strikeAt=e.kind==='counter'&&e.attacker===id?.61:.46;
 const collapseTime=!dead?0:!dying||reduce?1:clamp((t-strikeAt)/(1-strikeAt));
 const freeze=dead&&collapseTime===1;
 // No animation or buffer uploads for a settled casualty or a held static
 // pose. A new live event always resamples the complete rig.
 const reaction=active&&['parry','counter','dodge'].includes(e.kind);
 const guard=reaction?null:active&&e.kind==='guard'?e.guard:options.guard;
 // A fitting can replace the clothes on a stationary rig. Sample the new
 // stance once even when the preview never advances the animation clock.
 let held=freeze?'down':reduce?guard||'standing':null;
 if(reduce&&!freeze&&a.fitting){
  const {job,weapon,shield}=a.fitting;
  held=`portrait/${job}/${weapon}/${shield}/${a.cape?.geometry.id}`;
 }
 if(held&&heldPoses.get(a)===held)return;
 heldPoses.set(a,held);
 a.expression?.(event,t,time,options);
 const clock=reduce||freeze?0:time+({mara:0,mire:1.75,extra:3.34,archer:4.7,guard:7.23,mage:2.17,healer:5.86,smith:8.61,scout:3.98}[id]||0);
 const p=stance(a,clock);
 a.walk=null;
 const distance=options.distance??1,height=clamp(options.height??0,-1.4,1.4);
 if(!freeze){
  if(a.ally)companion(a,p);
  if(id==='mara'){
   let busy=guard?1:0;
   if(!reduce){
    if(reaction)busy=1-ramp(t,.836,1);
    else if(e.kind==='guard'&&(active||!guard))busy=ramp(t,.04,.68);
    else if(!guard&&attacking&&!['weather','poison','burn'].includes(e.kind))busy=options.footing?.active??beat(t,0,.197,.836,1);
    else if(!guard&&struck)busy=beat(t,.46,.617,.751,1);
   }
   if(a.fitting&&!event)present(a,p);
   else survey(p,1-busy,a.restWrists);
  }
  if(!reduce&&attacking){
   const kind=active?e.kind:e.attack;
   if(kind==='lunge')lunge(p,t,distance,height);
   else if(options.footing&&active&&(kind==='move'||kind==='enemy-move'))crossBoard(a,p,e,options);
   else if(kind==='move'||kind==='enemy-move'||kind==='jump'||options.moving&&active&&kind!=='dodge')stride(p,e,t,options.travel);
   else if(kind==='strike')cut(p,t,distance,height);
   else if(kind==='bash')shieldAttack(p,t,height);
   else if(kind==='spear')thrust(p,t,distance,height,e.attacker===id&&e.kind!=='dodge'?e.kind:null);
   else if(kind==='arrow'||kind==='spit')loose(p,t,height,distance);
   else if(kind==='vesna')reprieve(p,t);
   else if(kind==='harvest')harvest(p,t);
   else if(id==='guard'&&kind==='sanctuary')ferryman(p,t);
   else if(['lightning','ember','frost','lantern','beacon','rally','sanctuary','tempest','sunburst'].includes(kind)){
    magic(p,t,kind);
    if(a.ally)aid(a,p,t);
   }
   else if(['parry','counter','dodge'].includes(kind))defense(p,t,kind,distance,height,e.path?.length>1);
   else if(kind==='guard')brace(p,ramp(t,.04,.68),e.guard);
  }
  if(guard&&(reduce||!active||e.kind!=='guard'))brace(p,1,guard);
  if(!reduce&&struck&&!attacking&&!guard&&a.guard&&['spear','strike','lunge','arrow'].includes(e.kind)){
   // A clean hit gets inside the guard. Open a clear line to the cuirass
   // before the weapon arrives, then let recoil carry the shoulder back.
   const open=beat(t,.203,.416,.494,.717);
   p.turn-=.186*open;p.look+=.171*open;
   p.left.lerp(V(-.368,.131,.121),open);
   p.shield.slerp(quat(.024,-1.223,-.202),open);
  }
  if(!reduce&&struck&&t>=strikeAt){
   recoil(p,(t-strikeAt)/(1-strikeAt),e.kind==='counter'&&id==='mara'?.27:['burn','poison'].includes(e.kind)?.55:1);
  }
 }
 if(!reduce&&!freeze)options.perform?.(a,p,e,t,options);
 // Rejoin the wardrobe stance through the joint targets, before IK.
 // Preserve the authored contact and any completed fall.
 if(a.fitting&&id==='mara'&&event&&!reduce&&!dead){
  const weight=1-smooth(0,.18,t)+smooth(.8,1,t);
  if(weight){
   const rest=stance(a,clock);present(a,rest);
   for(const key of ['x','y','z','lean','turn','tilt','pitch','look','roll','rest'])
    p[key]=mix(p[key],rest[key],weight);
   p.hand.lerp(rest.hand,weight);p.left.lerp(rest.left,weight);
   p.sword.slerp(rest.sword,weight);p.shield.slerp(rest.shield,weight);
   p.display=rest.display;p.fittingWeight=weight;
  }
 }
 // A blow that will kill has not landed yet, so the idle life lets go only
 // as the body does.
 const vigour=1-collapseTime;
 if(!reduce&&!options.dead&&options.life&&vigour)live(p,vigour===1?options.life:
  Object.fromEntries(Object.entries(options.life).map(([k,v])=>[k,v*vigour])));
 // Wardrobes and static poses don't run the combat performance layer.
 if((reduce||!options.perform)&&!guard&&!dead&&(reduce||!event))a.restingTool?.(p,1);
 if(dead)collapse(p,collapseTime);
 a.moveShoulders?.(p,t,active);
 plant(a,p,!reduce&&options.aside);reach(a,p);drape(a,p);bow(a,p);
}
