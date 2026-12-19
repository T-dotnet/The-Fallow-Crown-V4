import {point,field} from './basilica-board.mjs';
import {boardFrame,frame,glide,battleShot,blendShot,shotPulse,arrival,place,walk,casting,aidView} from './director.mjs';
import {add,mul,lerp,shift,clamp,smooth,mix,cos,sin,PI} from './forge.mjs';

// The queen is substantially taller than the playable field. Frame her
// crown and Mara's feet in screen space, even with a tall touch interface.
const crown=[[0,6.43,-2.14],[-1.45,5.63,-2.13],[1.45,5.63,-2.13],[0,.32,4.52]];
export function bellView(cam,w,h,insets,at){
 const phone=w/h<.87;
 const {yaw,tilt}=cam;
 const back=smooth(.41,-.46,cos(yaw));
 const pitch=clamp(tilt+back*.56,.31,1.31);
 return boardFrame(cam,w,h,insets,field,crown,pitch,at,
  [0,2.2,-.18],phone?10.14:13.33,phone?1.27:2.08);
}
export function reliquary(giant,id,ratio,orbit,zoom,lift){
 const face=id==='halo';
 let p=giant.anchor(id);
 if(face)p=lerp(shift(p,0,-.7),giant.anchor('face'),smooth(1,1.86,zoom));
 const span=face?4.7:id==='heart'?3.76:3.98;
 const yaw=(id==='hammer'?-.4:id==='censer'?.38:-.22)+orbit;
 return frame(shift(p,0,lift),Math.max(span,span*.72*ratio)/zoom,yaw,face?.109:id==='heart'?.14:.314);
}
export function bellScene(giant,wide,s,e,poses,t,ratio,power,hold,options){
 if(!e||e.kind==='weather')return wide;
 wide=arrival(wide,s,e,t);
 if(!power)return wide;
 const k=e.attack||e.kind;
 let bearing=0;
 const member=id=>id==='mara'||s.allies?.some(a=>a.id===id);
 const actor=member(e.actor)?poses[e.actor]:poses.mara;
 const origin=shift(actor.pos,0,.78);
 const controlled=k==='slam'||k==='toll'||k==='judgment'||k==='incense';
 // Pick a shoulder from the fixed tile. A breathing boss or a joint
 // recoiling across the centre line must not flip sides on contact.
 const targetX=point(e.to)[0];
 const victim=s.foes.find(v=>v.at===e.to&&v.hp);
 const hit=victim?giant.anchor(victim.id):shift(place(s,e.to),0,.25);
 const lift=glide((t-.135)/.33),ease=smooth(.54,.91,t),swing=sin(PI*t);
 let aim=origin,yaw=-.48,pitch=.23,span=3,minHeight=2.18;
 if(k==='ruin'){
  aim=lerp([0,3.98,-2],[0,1.57,-1.23],smooth(.23,.89,t));yaw=.38-.68*t;
  span=5.8+6.78*smooth(.12,.83,t);pitch=.099+.37*t;minHeight=4.5+3.46*t;
 }else if(controlled){
  const impact=shift(place(s,e.origin?e.from:e.to),0,.71);
  const queen=giant.anchor(k==='toll'?'face':e.part);
  const follow=glide((t-.158)/.314);
  // The target marker was placed last round. Mara may have left it while
  // an ally caught the blow. Give the struck party priority in the frame.
  const struck=e.hits.filter(member);
  const group=struck.length?mul(struck.map(id=>shift(poses[id].pos,0,.74)).reduce(add),1/struck.length):origin;
  const center=lerp(impact,group,struck.length?.68:.214);
  const angle=k==='slam'?-.88:k==='incense'?.75:k==='toll'?-.47:.33;
  const single=k==='slam',start=single?5.56:6.62;
  aim=lerp(queen,center,single?.18+.66*follow:.08+.75*follow);
  if(k==='toll'||k==='judgment')aim=lerp(aim,[0,2.32,-.24],.34*swing);
  yaw=mix(angle*.38,angle,follow)+.24*t;
  pitch=.127+follow*(k==='toll'?.529:k==='incense'?.482:.169)+.12*ease;
  span=mix(start,k==='toll'?10.18:k==='judgment'?8.98:k==='incense'?8.2:4.29,follow)+ease*1.03;
  minHeight=span*(single?.57:.64);
 }else if(walk(k)){
  bearing=wide.yaw;
  span=6.28;pitch=.458;yaw=wide.yaw+.21*swing;
 }else if(e.actor==='healer'&&k==='rally'&&e.healedId!==e.actor){
  const shot=aidView(e,poses,t,ratio);
  aim=shot.look;yaw=shot.yaw;pitch=shot.pitch;span=shot.span;
 }else if(['lantern','sanctuary','rally','guard','renew','poison'].includes(k)||k==='burn'&&member(e.actor)){
  const font=k==='renew'&&e.from==='F8';
  bearing=font?-.32:actor.yaw-.84;
  yaw=bearing+(font?.34:.54)*t;span=2.92;pitch=.162;
 }else if(k==='burn'){
  aim=hit;yaw=targetX>.25?.43:-.43;span=4.2;pitch=.275;
 }else if(k==='tempest'){
  aim=lerp(origin,[0,2.92,-.94],lift);span=3.12+7.82*lift;minHeight=span*.67;yaw=-.51+.65*t;
  pitch=.142+.32*lift;
 }else if(casting(k)||k==='arrow'){
  const pool=e.hits.filter(id=>s.foes.some(part=>part.id===id));
  const end=pool.length>1?mul(pool.map(id=>giant.anchor(id)).reduce(add,[0,0,0]),1/pool.length):hit;
  const travel=sin(lift*PI);
  aim=lerp(origin,end,.17+.83*lift);aim[1]+=.16*travel;
  const width=pool.length>1?9.47:k==='arrow'?4.37:5.34;
  span=width+.71*(1-lift);
  yaw=mix(origin[0]>.25?.46:-.53,targetX>0?.32:-.32,lift)-.16*t;
  pitch=.19+lift*(pool.length>1?.266:.152);minHeight=span*.625;
 }else{
  const side=point(e.landing||e.from)[0]-targetX;
  // Aim at the live joint, but size the lens from its resting height.
  // Following every recoil in both focus and span produces a second zoom.
  const rest=victim?.id==='halo'?4.08:victim?.id==='heart'?1.16:victim ? .82 : .25;
  const high=Math.abs(origin[1]-place(s,e.to)[1]-rest);
  yaw=(side>0?.51:-.51)*(1-.48*t);
  if(Math.abs(side)<.16)yaw=.84-.33*t;
  aim=lerp(origin,hit,.35+.19*lift+.18*ease);
  span=4.27-.61*swing+high*.57+.61*ease;
  pitch=.231-.164*swing+.13*ease;minHeight=Math.max(2.28,1.73+high);
 }
 const kick=smooth(.413,.46,t)*(1-smooth(.46,.598,t))*(controlled?.061:.029);
 aim=shift(aim,kick*.45,-kick,0);
 const shot=frame(aim,Math.max(span,minHeight*ratio),yaw,pitch);
 if(!hold)return battleShot(wide,shot,s,e,t,ratio,power,bearing,options);
 const pulse=shotPulse(e,t,hold);
 return blendShot(wide,shot,power*pulse*(walk(k)?.65:1),e,bearing);
}
