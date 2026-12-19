import {point,field} from './thresher-board.mjs';
import {axes,frame,blendView,place,walk,casting,aidView} from './director.mjs';
import {add,sub,mul,lerp,shift,dot,clamp,smooth,mix,cos,sin,PI} from './forge.mjs';

const bounds=field.map(a=>[a.x,a.y,a.z]);
bounds.push([0,7.018,-5.072],[-1.53,6.41,-5.16],[1.53,6.41,-5.16],[-5.58,4.031,-4.43],[5.58,4.031,-4.43]);
const extent=axis=>{
 const coordinates=bounds.map(p=>dot(p,axis));
 return [Math.min(...coordinates),Math.max(...coordinates)];
};
// Fit the entire wheel and the last usable square above the command bar.
// A reverse view looks down into the channel from above the mill.
export function bellView(cam,w,h,insets,at){
 const ratio=w/h,phone=ratio<.87,short=h<540;
 const {yaw,tilt,zoom,pan}=cam;
 const back=smooth(.45,-.58,cos(yaw));
 const pitch=clamp(tilt+back*.71,.33,1.339);
 const {right,up}=axes(yaw,pitch);
 const [l,r]=extent(right),[b,t]=extent(up);
 const top=Math.max(0,insets.top-(short?8:4));
 const bottom=Math.max(0,insets.bottom+(phone&&h<640?5:short?-8:-4));
 const usableW=Math.max(.76,1-(insets.left+insets.right)/w);
 // On a narrow phone the command card wraps to two lines. Respect the
 // measured card height so it cannot hide Mara's square or the danger row.
 const usableH=Math.max(.24,1-(top+bottom)/h);
 const fit=Math.max((r-l+(phone?1.33:1.88))/usableW,(t-b+.51)*ratio/usableH);
 const span=Math.max(fit,phone?14.36:16.31)/zoom;
 const focus=shift(point(at),0,.667),follow=smooth(1,2.38,zoom);
 const cx=mix((l+r)*.5,dot(right,focus),follow)+(insets.right-insets.left)/w*.5*span;
 const cy=mix((b+t)*.5,dot(up,focus),follow)-(bottom-top)/w*.5*span;
 const eye=[0,2.396,-.335];
 const look=add(add(eye,mul(right,cx-dot(right,eye))),mul(up,cy-dot(up,eye)));
 return frame(add(look,pan),span,yaw,pitch);
}

export function reliquary(giant,id,ratio,orbit,zoom,lift){
 const close=zoom>1.45;
 const [width,height,yaw,pitch,z]={
  halo:close?[3.491,3.376,-.227,.211,-.201]:[5.141,4.993,-.211,.165,-.72],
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
 const follow=smooth(.212,.454,t),release=smooth(.572,.91,t);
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
 const shake=smooth(.413,.454,t)*(1-smooth(.462,.676,t))*(cut?.104:.061);
 look=shift(look,shake*cos(109*t),shake*sin(124*t));
 const area=Math.max(span,(spread*2+2.923)*follow);
 return frame(look,Math.max(area,area*.658*ratio),yaw,pitch);
}
export function bellScene(giant,wide,s,e,poses,t,ratio,power,hold){
 if(!e||!power||e.kind==='weather')return wide;
 const k=e.attack||e.kind;
 const ally=id=>id==='mara'||s.allies.some(a=>a.id===id);
 const actor=ally(e.actor)?poses[e.actor]:poses.mara;
 const origin=shift(actor.pos,0,.797);
 const tool=s.foes.find(v=>v.at===e.to&&v.hp);
 const target=tool?giant.anchor(tool.id):shift(place(s,e.to),0,.377);
 const swing=sin(PI*t),release=smooth(.557,.878,t),contact=smooth(.213,.463,t);
 const shot=(p,w,yaw,pitch,h=w*.644)=>frame(p,Math.max(w,h*ratio),yaw,pitch);
 let view;
 if(k==='ruin'){
  const f=smooth(.082,.861,t);
  view=shot(lerp([0,2.111,-3.185],[0,2.088,-3.611],f),3.561+10.829*f,.471-.687*f,.177+.217*f,2.463+5.681*f);
 }else if(['slam','incense','toll','judgment'].includes(k)){
  view=machine(giant,s,e,poses,t,ratio);
 }else if(walk(k)){
  view=shot(origin,5.97,wide.yaw+.219*swing,.41+.081*swing);
 }else if(k==='rally'&&e.actor==='healer'&&e.healedId!==e.actor){
  view=aidView(e,poses,t,ratio);
 }else if(['guard','rally','sanctuary','renew','poison','lantern'].includes(k)||k==='burn'&&ally(e.actor)){
  view=shot(origin,2.942,actor.yaw-.83+.45*t,.158,2.126);
 }else if(k==='burn'){
  view=shot(target,3.546,target[0]>.25?.424:-.427,.197);
 }else if(k==='tempest'||k==='vesna'){
  view=shot(lerp(origin,[0,3.211,-2.841],contact),3.654+9.153*contact,-.412+.52*t,.204+.111*contact);
 }else if(casting(k)||k==='arrow'){
  const pool=e.hits.filter(id=>!ally(id)).map(id=>giant.anchor(id));
  const end=pool.length?middle(pool):target;
  const u=smooth(k==='arrow'?.315:.259,.466,t),travel=sin(PI*u);
  const mark=shift(lerp(origin,end,u),0,.563*travel);
  const n=pool.length>1?12.483:tool?.id==='halo'?5.416:4.431;
  const a=mix(origin[0]>.25?.516:-.656,end[0]>0?.32:-.32,u)-.136*t;
  view=shot(mark,mix(3.043,n,u)+2.171*travel,a,.186+.095*u+.29*Number(!tool)*u);
 }else{
  const high=Math.abs(origin[1]-target[1]),side=origin[0]-target[0];
  const angle=(Math.abs(side)<.16?.851:side>0?.444:-.444)*(1-.39*t);
  // A melee blow lands on the bearing below the falcon. Keep the hero in
  // the lower half of the frame while the wheel splinters overhead.
  const split=tool?.id==='halo';
  const mark=lerp(origin,target,.354+.194*contact+.14*release);
  const span=3.423-.316*swing+.857*high+.636*release+(split?.76:0);
  view=shot(mark,span,angle,.243-.119*swing+.103*release,Math.max(2.621,2.288+high));
 }
 const pulse=hold?1:smooth(0,k==='ruin'?.129:.183,t)*(1-smooth(k==='ruin'?.916:e.defeated.length?.861:.775,1,t));
 return blendView(wide,view,power*pulse*(walk(k)?.668:1));
}
