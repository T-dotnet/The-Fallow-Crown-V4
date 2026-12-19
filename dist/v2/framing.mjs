// Fit the marble court between the actual rails. Look and zoom always use
// CSS pixels. Device resolution, MSAA and render scale do not affect aiming.
import {cells,cell} from './board.mjs';
import {clamp,sin,cos,smooth} from '../shrine/forge.mjs';

export const homeAngle=-.092;
export function frameCourt(w,h,cam,bounds={}){
 const portrait=w/h<.91,short=h<=510;
 const top=bounds.top??(w<=535?113:short?51:76);
 const bottom=bounds.bottom??(short?98:w<=535?138:145);
 const left=bounds.left??7,right=bounds.right??(w>535?49:7);
 const {yaw,zoom}=cam,turn=Math.abs(sin(yaw-homeAngle)),rear=smooth(.3,-.67,cos(yaw));
 const pitch=(portrait?.735:short?.353:.393)+.199*rear+turn*.12;
 const c=cos(yaw),s=sin(yaw),cv=cos(pitch),sv=sin(pitch);
 const half=.44*(Math.abs(s)+Math.abs(c));
 let west=Infinity,east=-Infinity,high=-Infinity,low=Infinity;
 for(const {id,x,y,z} of cells){
  const px=x*c-z*s,py=y*cv-(x*s+z*c)*sv;
  west=Math.min(west,px-half);east=Math.max(east,px+half);
  high=Math.max(high,py+cv*(id==='G3'?2.08:1.47));
  low=Math.min(low,py-half*sv);
 }
 const head=short?9:portrait?13:24;
 const boxW=Math.max(w*.6,w-left-right),boxH=Math.max(68,h-top-bottom-head-3);
 // Limit extra empty sea at the foot of a portrait phone while leaving
 // enough depth above the loft for the bell and the painted mountains.
 const base=Math.max(portrait?13.85:15.26,(east-west)*w/boxW,(high-low)*w/boxH);
 const span=base/zoom,scale=base/w;
 const x=(east+west)*.5+(right-left)*.5*scale;
 const y=((high+low)*.5+(top+head-bottom-3)*.5*scale)/cv;
 return {look:[x*c+cam.x,y,-x*s+cam.z],yaw,pitch,span};
}
export function screenPoint(p,v,w,h){
 const x=p[0]-v.look[0],y=p[1]-v.look[1],z=p[2]-v.look[2];
 const u=x*cos(v.yaw)-z*sin(v.yaw);
 const height=y*cos(v.pitch)-(x*sin(v.yaw)+z*cos(v.yaw))*sin(v.pitch);
 return [w*.5+u*w/v.span,h*.5-height*w/v.span];
}
export function planePoint(px,py,y,v,w,h){
 const x=(px-w*.5)*v.span/w,up=(h*.5-py)*v.span/w;
 const depth=((y-v.look[1])*cos(v.pitch)-up)/sin(v.pitch);
 return [v.look[0]+x*cos(v.yaw)+depth*sin(v.yaw),v.look[2]-x*sin(v.yaw)+depth*cos(v.yaw)];
}
export function slide(cam,dx,dz){
 cam.x=clamp(cam.x+dx,-6.5,6.5);cam.z=clamp(cam.z+dz,-5.5,5.5);
}
// The grid rides over low water and slopes down over ramps and planks.
// Prioritize a tapped centre even on a steep terrace where two cells overlap.
export function readSquare(project,x,y,sea,state,legal=[]){
 let best=Infinity,choice=null;
 for(const a of cells){
  const raised=Math.max(a.y,sea)+.047;
  const q=project([a.x,raised,a.z]);
  const along=project([a.x+.5,raised,a.z]);
  const drop=a.kind==='bridge'?.232:a.kind==='ramp'||a.kind==='stair'?.145:0;
  const dx=x-q[0],dy=y-q[1],vx=along[0]-q[0],vy=along[1]-q[1];
  const covered=state?.broken?.includes(a.id);
  for(const sign of [-1,1]){
   const end=project([a.x,Math.max(a.y-drop*sign,sea)+.047,a.z+.5*sign]);
   const ux=end[0]-q[0],uy=end[1]-q[1],det=vx*uy-vy*ux;
   if(Math.abs(det)<.01)continue;
   const du=(dx*uy-dy*ux)/det,dv=(vx*dy-vy*dx)/det;
   if(dv<-.04||dv>1.085||Math.abs(du)>1.085)continue;
   const score=du*du+dv*dv+(covered&&!legal.includes(a.id)?.85:0)
     -(legal.includes(a.id)?.28:0);
   if(score<best){best=score;choice=a.id}
  }
 }
 if(choice&&best<.12&&legal.includes(choice))return choice;
 // A hit on an actual body also works. A lit square under the finger
 // still wins over the neighbouring unit's projected shoulder.
 let target=null,dist=Infinity;
 for(const u of state?.units||[]){
  if(!u.hp)continue;
  const a=cell(u.at),p=project(a.p),height=u.id==='knight'?2.02:1.4;
  const head=project([a.x,a.y+height,a.z]);
  const wide=project([a.x+cos(.7),a.y,a.z+sin(.7)]);
  const dx=x-p[0],dy=y-Math.max(head[1],Math.min(p[1],y));
  const radius=Math.max(9,Math.hypot(wide[0]-p[0],wide[1]-p[1])*(u.id==='knight'?.55:.31));
  if(Math.hypot(dx,dy)>radius||y>p[1]+4)continue;
  const d=dx*dx+dy*dy;
  if(d<dist){dist=d;target=u.at}
 }
 if(target&&(!choice||!legal.includes(choice)))return target;
 return choice;
}
