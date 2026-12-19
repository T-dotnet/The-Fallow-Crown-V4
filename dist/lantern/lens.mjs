import {frameCourt,homeAngle,screenPoint,panCourt,zoomCourt,turnCourt,frameSquare,tacticalBeat} from '../v2/framing.mjs';
import {battleFocus,followAction} from '../v2/action-camera.mjs';
import {mobileDisplay} from '../shrine/resolution.mjs';
import {mix,smooth,shift} from '../shrine/forge.mjs';

function spectacle(b,s,e,ratio,mobile){
 const shot=(look,width,height,yaw,pitch)=>({look,span:Math.max(width,height*ratio),yaw,pitch});
 const at=b.point(e.to);
 if(e.kind==='launch')return shot([-1.48,8.38,-3.91],mobile?10.4:16.55,8.98,-.403,.366);
 if(e.kind==='dive')return shot(shift(at,-.37,2.75,-1.62),mobile?8.13:15.7,9.97,-.617,.52);
 if(e.kind==='gust'){
  const side=e.actor==='left'?-1:1;
  return shot([side*2.71,3.45,-1.1],mobile?9:14.8,10.14,side*.46,.42);
 }
 if(e.kind==='rebirth')return shot([0,4.36,-2.32],mobile?9.57:15.5,10.52,-.15,.31);
 if(e.kind==='breach')return shot([0,3.2,-2.57],mobile?9.76:15.56,9.04,-.117,.422);
 if(e.kind==='decree'||e.kind==='sweep'){
  const side=e.actor==='left'?-1:e.actor==='right'?1:0;
  return shot([side*2.2,2.21,-1.78],mobile?10.33:15.2,10.1,-.174+side*.29,.59);
 }
 return null;
}
const home=()=>({yaw:homeAngle,zoom:1,x:0,z:0});
export function makeLens(world,board,ui,actor,refresh){
 const focus=battleFocus(),cam=home();
 let size=[1280,800],bounds={},glide,locked,time=0,tactical,manual;
 const view=()=>frameCourt(...size,cam,bounds);
 function resize(dim,insets){
  if(size[0]!==dim[0]||size[1]!==dim[1])focus.reset();
  size=dim;
  bounds=insets;
 }
 function toSquare(at,zoom=false){
  const tile=board.cell(at);
  if(!tile)return;
  const height=1.52;
  locked=zoom?{id:at,sea:.032,height}:null;
  ease(next=>frameSquare(next,size,bounds,at,.032,height,zoom));
 }
 function refit(){
  if(locked&&!glide)frameSquare(cam,size,bounds,locked.id,locked.sea,locked.height,true);
 }
 function ease(change,length=185){
  const next={...(glide?.to||cam)};
  if(change(next)===false)return;
  if(ui.reduce||!length||ui.capture){Object.assign(cam,next);glide=null}
  else glide={at:performance.now(),length,from:{...cam},to:next};
  refresh();
 }
 function alter(){
  focus.interrupt(time);locked=null;
 }
 function pan(dx,dy){
  alter();glide=null;
  panCourt(cam,size,bounds,dx,dy);
  refresh();
 }
 function zoom(factor,from,to,level,source){
  alter();ease(next=>zoomCourt(next,size,bounds,factor,level,from,to),source==='wheel'?95:0);
 }
 function rotate(angle){
  alter();glide=null;turnCourt(cam,size,bounds,angle);refresh();
 }
 function button(id){
  focus.interrupt(time);
  const at=ui.target||actor().at;
  if(id==='focus'){toSquare(at,true);return}
  if(id==='reset'){
   locked=null;ease(next=>Object.assign(next,home()));return;
  }
  if(id==='rotate-left'||id==='rotate-right'){
   ease(next=>turnCourt(next,size,bounds,(id==='rotate-left'?-1:1)*Math.PI/4,locked));return;
  }
  if(id==='in'||id==='out'){
   const p=board.point(at),[x,y]=screenPoint(p,view(),...size);
   zoom(id==='in'?1.24:1/1.24,{x,y},{x,y},p[1],'wheel');
  }
 }
 function sample(s,clip,clock,now){
  time=clock;
  if(glide){
   const k=smooth(0,1,(now-glide.at)/glide.length);
   for(const key of ['zoom','yaw','x','z'])cam[key]=mix(glide.from[key],glide.to[key],k);
   if(k>=1)glide=null;
  }
  const base=view(),e=clip?.event,t=clip?.progress;
  tactical=base;manual=false;
  if(ui.reduce||!ui.cinema||s.result){focus.reset();return base}
  const [width,height]=size,ratio=width/height;
  const mobile=mobileDisplay()||width<740||height<505;
  if(e?.kind==='summon'){if(!mobile)focus.reset();return world.summonView(s,e,t,ratio,base)}
  const special=e&&spectacle(board,s,e,ratio,mobile);
  if(special){if(!mobile)focus.reset();return special}
  if(followAction({phone:mobile,edition:ui.edition,auto:ui.auto,cinema:ui.cinema,reduce:ui.reduce})){
   return focus.follow(base,{time,width,height,insets:bounds,phone:mobile,progress:t,point:id=>board.cell(id)?board.point(id):null,
    surfaces:board.cells,units:s.units,event:e,auto:ui.auto,finished:!!s.result});
  }
  if(focus.live)focus.reset();
  if(!e||!board.cell(e.from)||!board.cell(e.to)||['move','guard','end','win','loss'].includes(e.kind))return base;
  manual=!ui.auto&&!mobile;
  return tacticalBeat(base,e,t,board.point(e.from),board.point(e.to),ratio,{
   auto:ui.auto,zoom:cam.zoom,enemy:s.units.find(a=>a.id===e.actor)?.side!=='hero'
  });
 }
 return {cam,view,button,resize,pan,zoom,rotate,toSquare,sample,refit,reset:focus.reset,get sliding(){return !!glide},
  get tactical(){return tactical},get manual(){return manual},get locked(){return locked?.id}};
}
