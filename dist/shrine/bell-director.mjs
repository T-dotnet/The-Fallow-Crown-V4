import {point,field} from './basilica-board.mjs';
import {axes,frame,blendView,place,walk,casting,aidView} from './director.mjs';
import {add,sub,mul,lerp,shift,dot,clamp,smooth,mix,cos,sin,PI} from './forge.mjs';

// The queen is substantially taller than the playable field. Frame her
// crown and Mara's feet in screen space, even with a tall touch interface.
export function bellView(cam,w,h,insets,at){
 const ratio=w/h,phone=ratio<.87,short=h<540;
 const {yaw,tilt,zoom,pan}=cam;
 const back=smooth(.41,-.46,cos(yaw));
 const pitch=clamp(tilt+back*.56,.31,1.31);
 const {right,up}=axes(yaw,pitch);
 const bounds=field.map(a=>[a.x,a.y,a.z]);
 bounds.push([0,6.43,-2.14],[-1.45,5.63,-2.13],[1.45,5.63,-2.13],[0,.32,4.52]);
 const ext=axis=>{const values=bounds.map(v=>dot(v,axis));return [Math.min(...values),Math.max(...values)]};
 const [l,r]=ext(right),[b,t]=ext(up);
 const top=Math.max(0,insets.top-(short?8:4)),bottom=Math.max(0,insets.bottom-(short?9:4));
 const usableW=Math.max(.77,1-(insets.left+insets.right)/w);
 const usableH=Math.max(short?.484:.49,1-(top+bottom)/h);
 const fit=Math.max((r-l+(phone?1.27:2.08))/usableW,(t-b+.45)*ratio/usableH);
 const span=Math.max(fit,phone?10.14:13.33)/zoom;
 const focus=shift(point(at),0,.64),follow=smooth(1,2.61,zoom);
 const cx=mix((l+r)*.5,dot(right,focus),follow)+(insets.right-insets.left)/w*.5*span;
 const cy=mix((b+t)*.5,dot(up,focus),follow)-(bottom-top)/w*.5*span;
 const eye=[0,2.2,-.18];
 const look=add(add(eye,mul(right,cx-dot(right,eye))),mul(up,cy-dot(up,eye)));
 return frame(add(look,pan),span,yaw,pitch);
}
export function reliquary(giant,id,ratio,orbit,zoom,lift){
 const face=id==='halo',close=zoom>1.45;
 let p=giant.anchor(face&&close?'face':id);
 if(face&&!close)p=shift(p,0,-.7);
 const span=face?4.7:id==='heart'?3.76:3.98;
 const yaw=(id==='hammer'?-.4:id==='censer'?.38:-.22)+orbit;
 return frame(shift(p,0,lift),Math.max(span,span*.72*ratio)/zoom,yaw,face?.109:id==='heart'?.14:.314);
}
export function bellScene(giant,wide,s,e,poses,t,ratio,power,hold){
 if(!e||!power||e.kind==='weather')return wide;
 const k=e.attack||e.kind;
 const member=id=>id==='mara'||s.allies?.some(a=>a.id===id);
 const actor=member(e.actor)?poses[e.actor]:poses.mara;
 const origin=shift(actor.pos,0,.78);
 const controlled=k==='slam'||k==='toll'||k==='judgment'||k==='incense';
 const victim=s.foes.find(v=>v.at===e.to&&v.hp);
 const hit=victim?giant.anchor(victim.id):shift(place(s,e.to),0,.25);
 const lift=smooth(k==='arrow'?.314:.27,.466,t),ease=smooth(.54,.91,t),swing=sin(PI*t);
 let aim=origin,yaw=-.48,pitch=.23,span=3,minHeight=2.18;
 if(k==='ruin'){
  aim=lerp([0,3.98,-2],[0,1.57,-1.23],smooth(.23,.89,t));yaw=.38-.68*t;
  span=5.8+6.78*smooth(.12,.83,t);pitch=.099+.37*t;minHeight=4.5+3.46*t;
 }else if(controlled){
  const impact=shift(place(s,e.origin?e.from:e.to),0,.71);
  const queen=giant.anchor(k==='toll'?'face':e.part);
  const follow=smooth(.252,.472,t);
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
  span=6.28;pitch=.458;yaw=wide.yaw+.21*swing;
 }else if(e.actor==='healer'&&k==='rally'&&e.healedId!==e.actor){
  const shot=aidView(e,poses,t,ratio);
  aim=shot.look;yaw=shot.yaw;pitch=shot.pitch;span=shot.span;
 }else if(['lantern','sanctuary','rally','guard','renew','poison'].includes(k)||k==='burn'&&member(e.actor)){
  yaw=k==='renew'&&e.from==='F8'?-.32+.34*t:actor.yaw-.84+.54*t;span=2.92;pitch=.162;
 }else if(k==='burn'){
  aim=hit;yaw=hit[0]>.25?.43:-.43;span=4.2;pitch=.275;
 }else if(k==='tempest'){
  aim=lerp(origin,[0,2.92,-.94],lift);span=3.12+7.82*lift;minHeight=span*.67;yaw=-.51+.65*t;
  pitch=.142+.32*lift;
 }else if(casting(k)||k==='arrow'){
  const pool=e.hits.filter(id=>s.foes.some(part=>part.id===id));
  const end=pool.length>1?mul(pool.map(id=>giant.anchor(id)).reduce(add,[0,0,0]),1/pool.length):hit;
  const travel=sin(lift*PI);
  aim=lerp(origin,end,lift);aim[1]+=.41*travel;
  span=mix(3.21,pool.length>1?9.47:k==='arrow'?4.37:5.34,lift)+travel*2.08;
  yaw=mix(origin[0]>.25?.75:-.86,end[0]>0?.32:-.32,lift)-.22*t;
  pitch=.19+lift*(pool.length>1?.266:.152);minHeight=span*.625;
 }else{
  const side=origin[0]-hit[0];
  const high=Math.abs(origin[1]-hit[1]);
  yaw=(side>0?.51:-.51)*(1-.48*t);
  if(Math.abs(side)<.16)yaw=.84-.33*t;
  aim=lerp(origin,hit,.35+.19*lift+.18*ease);
  span=4.27-.61*swing+high*.57+.61*ease;
  pitch=.231-.164*swing+.13*ease;minHeight=Math.max(2.28,1.73+high);
 }
 const kick=smooth(.423,.456,t)*(1-smooth(.462,.676,t))*(controlled?.095:.046);
 aim=shift(aim,kick*cos(t*92),kick*sin(t*131),0);
 const shot=frame(aim,Math.max(span,minHeight*ratio),yaw,pitch);
 const pulse=hold?1:smooth(0,k==='ruin'?.14:.201,t)*(1-smooth(k==='ruin'?.91:e.defeated.length?.86:.777,1,t));
 return blendView(wide,shot,power*pulse*(walk(k)?.65:1));
}
