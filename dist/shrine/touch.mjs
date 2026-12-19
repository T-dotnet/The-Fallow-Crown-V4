import {add,sub,dot,mul,clamp} from './forge.mjs';
import {axes} from './director.mjs';

export const holdMillis=245;
// Browser event timestamps measure contact even when rendering delays the
// delivery of a move event until after the hold timer has already fired.
export function holdMotion(origin,event){
 const drift=Math.hypot(event.clientX-origin.a,event.clientY-origin.b);
 if(drift<=origin.limit)return 'still';
 return event.timeStamp-origin.start<holdMillis?'drag':'aim';
}

// Keep a long frame or an orientation change from deciding image quality on
// its own. Sustained stalls on low-power devices need a quicker response than
// minor dips in frame rate. The budget is reset when the user changes modes.
export function frameBudget(){
 let samples=0,total=0,stalls=0,fast=0;
 function clear(){samples=0;total=0;stalls=0}
 function reset(){clear();fast=0}
 return {reset,sample(ms,quality){
  if(!(ms>0)||!Number.isFinite(ms))return quality;
  samples++;total+=Math.min(180,ms);
  stalls=ms>=112?stalls+1:0;
  if(stalls<6&&samples<42)return quality;
  const average=total/samples;
  if(average>54||stalls>=6){
   reset();return Math.max(.68,quality-.16);
  }
  // Recover gradually once three full windows have been smooth. A single
  // loading hitch or slow scene should not leave every later turn blurred.
  fast=average<37&&quality<1?fast+1:0;
  clear();
  if(fast===3){fast=0;return Math.min(1,Math.round((quality+.16)*100)/100)}
  return quality;
 }};
}

// In an orthographic view, one screen pixel at any depth subtends span / w.
// Work on the camera plane so the same world point stays under the midpoint
// of the fingers even as the ordinary camera begins to follow the hero.
export function planePoint(view,w,h,p){
 const {right,up}=axes(view.yaw,view.pitch);
 const step=view.span/w;
 return add(view.look,add(mul(right,(p.x-w*.5)*step),mul(up,(h*.5-p.y)*step)));
}
export function lockZoom(pan,before,after,from,to,w,h){
 const {right,up}=axes(after.yaw,after.pitch);
 const delta=sub(planePoint(before,w,h,from),planePoint(after,w,h,to));
 const adjustment=add(mul(right,dot(delta,right)),mul(up,dot(delta,up)));
 return add(pan,adjustment).map((v,i)=>clamp(v,i===1?-4.5:-7,i===1?4.5:7));
}

export function previewStep(choices,current,delta,point,project){
 const positions=Object.keys(choices).map(id=>{
  const [x,y]=project(point(id));return {id,x,y};
 });
 // Keep the order independent of the selected target and of the HUD.
 positions.sort((a,b)=>a.x-b.x||a.y-b.y||a.id.localeCompare(b.id));
 const n=positions.length;
 if(n<2)return '';
 const i=positions.findIndex(p=>p.id===current);
 if(i===-1)return positions[delta<0?n-1:0].id;
 return positions[(i+(delta<0?n-1:1))%n].id;
}

// Pack allied labels vertically above their characters when viewing from low
// angles. Tracked damage numbers retain their original animated trajectories.
export function packLabels(labels,width,top){
 const parked=[];
 for(const a of labels.sort((a,b)=>b.y-a.y||a.x-b.x)){
  if(a.x<0||a.x>width||a.y<0)continue;
  const min=a.w/2+3;
  a.x=clamp(a.x,min,Math.max(min,width-min));
  const y=a.y;
  for(const b of parked){
   if(Math.abs(a.x-b.x)>(a.w+b.w)*.5+2)continue;
   const gap=(a.h+b.h)*.5+2;
   if(Math.abs(a.y-b.y)<gap)a.y=b.y-gap;
  }
  if(a.y<Math.max(top,a.h/2)||y-a.y>38)a.y=y;
  parked.push(a);
 }
 return labels;
}

export function aimBadge(parent){
 const el=document.createElement('div');
 el.className='touch-aim';el.hidden=true;el.setAttribute('role','status');
 const mark=document.createElement('b'),name=document.createElement('strong'),note=document.createElement('span');
 el.append(mark,name,note);parent.append(el);
 function show(x,y,target,title,detail,warning){
  el.hidden=false;el.classList.toggle('danger',!!warning);
  mark.textContent=target||'◇';name.textContent=title;note.textContent=detail;
  const mid=el.offsetWidth*.5,half=el.offsetHeight*.5;
  const bx=clamp(x,mid+8,innerWidth-mid-8),by=y<half+105?y+89:y-84;
  el.style.transform='translate3d('+Math.round(bx)+'px,'+Math.round(clamp(by,half+8,innerHeight-half-8))+'px,0) translate(-50%,-50%)';
 }
 return {show,hide(){el.hidden=true}};
}
