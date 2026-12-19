import {point,field} from './thresher-board.mjs';
import {boardFrame,frame,glide,battleShot,blendShot,shotPulse,arrival,place,walk,casting,aidView} from './director.mjs';
import {add,sub,mul,lerp,shift,clamp,smooth,mix,cos,sin,PI} from './forge.mjs';

const wheel=[[0,7.018,-5.072],[-1.53,6.41,-5.16],[1.53,6.41,-5.16],[-5.58,4.031,-4.43],[5.58,4.031,-4.43]];
// Fit the entire wheel and the last usable square above the command bar.
// A reverse view looks down into the channel from above the mill.
export function bellView(cam,w,h,insets,at){
 const phone=w/h<.87;
 const {yaw,tilt}=cam;
 const back=smooth(.45,-.58,cos(yaw));
 const pitch=clamp(tilt+back*.71,.33,1.339);
 return boardFrame(cam,w,h,insets,field,wheel,pitch,at,
  [0,2.396,-.335],phone?14.36:16.31,phone?1.33:1.88);
}

export function reliquary(giant,id,ratio,orbit,zoom,lift){
 const close=smooth(1,1.86,zoom);
 const [width,height,yaw,pitch,z]={
  halo:[mix(5.141,3.491,close),mix(4.993,3.376,close),mix(-.211,-.227,close),
   mix(.165,.211,close),mix(-.72,-.201,close)],
  hammer:[3.386,2.836,-.314,.175,-.36],
  censer:[3.316,2.863,.295,.171,-.601],
  heart:[2.667,2.306,-.296,.213,-.291]
 }[id];
 const p=shift(giant.anchor(id),0,lift,z);
 return frame(p,Math.max(width,height*ratio)/zoom,yaw+orbit,id==='heart'&&p[1]<2?.811:pitch);
}
const middle=points=>mul(points.reduce(add),1/points.length);
// The charge belongs to the source. The impact belongs to the square it
// marked, or the people still standing in the path. Do not pan to Mara
// when somebody else is taking the blow on the opposite side of the court.
function machine(giant,s,e,poses,t,ratio){
 const k=e.attack||e.kind;
 const mark=e.mark||(e.origin?e.from:e.to);
 const center=shift(place(s,mark),0,.742),source=giant.anchor(e.part);
 const victims=e.hits.filter(id=>id==='mara'||s.allies.some(a=>a.id===id));
 if(e.origin&&!victims.includes('mara'))victims.push('mara');
 const hit=victims.length?middle(victims.map(id=>shift(poses[id].pos,0,.739))):center;
 const spread=victims.length?Math.max(...victims.map(id=>Math.hypot(...sub(poses[id].pos,hit)))):0;
 const follow=glide((t-.126)/.328),release=smooth(.572,.91,t);
 const focus=lerp(center,hit,victims.length?.819:.096);
 const cut=k==='slam',fire=k==='incense',wind=k==='toll';
 const angle=cut?-.641:fire?.475:wind?-.36:.526;
 let look,yaw,pitch,span;
 if(cut){
  // Read the whole chain during its flight, then let the blade pass right
  // through the shot. A tracking camera attached to the blade would whip.
  const exit=smooth(.431,.709,t);
  look=lerp(lerp([-4,2.218,-1.167],source,.373),focus,.156+follow*.844);
  yaw=mix(-.087,angle,smooth(.149,.621,t))+.221*exit;
  pitch=.198+follow*.147+.129*release;
  span=5.163+2.821*sin(follow*PI)+release*1.471;
 }else{
  const path=lerp(source,focus,.11+.801*follow);
  look=lerp(path,focus,.217*release);
  yaw=mix(angle*.428,angle,follow)+.28*(t-.5);
  pitch=.135+follow*(fire?.382:wind?.364:.479)+.116*release;
  span=mix(fire?4.686:wind?5.936:4.382,fire?8.423:wind?9.817:8.096,follow)+.88*release;
 }
 const shake=smooth(.414,.456,t)*(1-smooth(.456,.598,t))*(cut?.068:.042);
 look=shift(look,shake*.48,-shake);
 const area=Math.max(span,(spread*2+2.923)*follow);
 return frame(look,Math.max(area,area*.658*ratio),yaw,pitch);
}
export function bellScene(giant,wide,s,e,poses,t,ratio,power,hold,options){
 if(!e||e.kind==='weather')return wide;
 wide=arrival(wide,s,e,t);
 if(!power)return wide;
 const k=e.attack||e.kind;
 const ally=id=>id==='mara'||s.allies.some(a=>a.id===id);
 const actor=ally(e.actor)?poses[e.actor]:poses.mara;
 const origin=shift(actor.pos,0,.797);
 // Pick a shoulder from the fixed tile. A breathing boss or a joint
 // recoiling across the centre line must not flip sides on contact.
 const targetX=point(e.to)[0];
 const tool=s.foes.find(v=>v.at===e.to&&v.hp);
 const target=tool?giant.anchor(tool.id):shift(place(s,e.to),0,.377);
 const swing=sin(PI*t),release=smooth(.557,.878,t),contact=smooth(.213,.463,t);
 const shot=(p,w,yaw,pitch,h=w*.644)=>frame(p,Math.max(w,h*ratio),yaw,pitch);
 let view,bearing=0;
 if(k==='ruin'){
  const f=smooth(.082,.861,t);
  view=shot(lerp([0,2.111,-3.185],[0,2.088,-3.611],f),3.561+10.829*f,.471-.687*f,.177+.217*f,2.463+5.681*f);
 }else if(['slam','incense','toll','judgment'].includes(k)){
  view=machine(giant,s,e,poses,t,ratio);
 }else if(walk(k)){
  bearing=wide.yaw;
  view=shot(origin,5.97,wide.yaw+.219*swing,.41+.081*swing);
 }else if(k==='rally'&&e.actor==='healer'&&e.healedId!==e.actor){
  view=aidView(e,poses,t,ratio);
 }else if(['guard','rally','sanctuary','renew','poison','lantern'].includes(k)||k==='burn'&&ally(e.actor)){
  bearing=actor.yaw-.83;
  view=shot(origin,2.942,bearing+.45*t,.158,2.126);
 }else if(k==='burn'){
  view=shot(target,3.546,targetX>.25?.424:-.427,.197);
 }else if(k==='tempest'||k==='vesna'){
  view=shot(lerp(origin,[0,3.211,-2.841],contact),3.654+9.153*contact,-.412+.52*t,.204+.111*contact);
 }else if(casting(k)||k==='arrow'){
  const pool=e.hits.filter(id=>!ally(id)).map(id=>giant.anchor(id));
  const end=pool.length?middle(pool):target;
  const u=glide((t-.135)/.33),travel=sin(PI*u);
  const mark=shift(lerp(origin,end,.17+.83*u),0,.19*travel);
  const n=pool.length>1?12.483:tool?.id==='halo'?5.416:4.431;
  const a=mix(origin[0]>.25?.41:-.46,targetX>0?.32:-.32,u)-.136*t;
  view=shot(mark,n+.73*(1-u),a,.186+.095*u+.29*Number(!tool)*u);
 }else{
  // Keep the fall of a broken wheel in the shot without tying the focal
  // length to its recoil. Use the intact rig's height above this tile.
  const rest=tool?.id==='halo'?3.39:tool?.id==='heart' ? .81 : tool?1.16:.377;
  const high=Math.abs(origin[1]-place(s,e.to)[1]-rest),side=point(e.landing||e.from)[0]-targetX;
  const angle=(Math.abs(side)<.16?.851:side>0?.444:-.444)*(1-.39*t);
  // A melee blow lands on the bearing below the falcon. Keep the hero in
  // the lower half of the frame while the wheel splinters overhead.
  const split=tool?.id==='halo';
  const mark=lerp(origin,target,.354+.194*contact+.14*release);
  const span=3.423-.316*swing+.857*high+.636*release+(split?.76:0);
  view=shot(mark,span,angle,.243-.119*swing+.103*release,Math.max(2.621,2.288+high));
 }
 if(!hold)return battleShot(wide,view,s,e,t,ratio,power,bearing,options);
 const pulse=shotPulse(e,t,hold);
 return blendShot(wide,view,power*pulse*(walk(k)?.668:1),e,bearing);
}
