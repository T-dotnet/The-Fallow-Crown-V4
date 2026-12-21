import {Box3} from '../../shrine/vendor/three.module.min.js';
import {Forge,cos,sin,rng} from '../../shrine/forge.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';

// Intersect the actual orthographic ray with the carved object's bounds.
// The lowest ray starts just above the paving. A second, higher one
// protects heads and objectives even underneath a suspended ornament.
export function masks(box,board,view){
 const {min:a,max:b}=box;
 const x=sin(view.yaw),z=cos(view.yaw),slope=Math.tan(view.pitch);
 const u=1/(x||1e-8),v=1/(z||1e-8);
 function intersects(px,py,pz,w,h){
  // Width is perpendicular to the ray. Inflating equally in both axes
  // would hide a lintel even when it is wholly behind the near shoulder.
  const acrossX=w*Math.abs(z),acrossZ=w*Math.abs(x);
  const x1=(a.x-px-acrossX)*u,x2=(b.x-px+acrossX)*u;
  const z1=(a.z-pz-acrossZ)*v,z2=(b.z-pz+acrossZ)*v;
  const first=Math.max(0,Math.min(x1,x2),Math.min(z1,z2));
  if(py+slope*first>b.y)return false;
  const last=Math.min(Math.max(x1,x2),Math.max(z1,z2));
  return last>=first&&py+h+slope*last>=a.y;
 }
 if(view.span<7&&intersects(view.look[0],view.look[1]-.55,view.look[2],.54,2.1))return true;
 for(const q of board.cells){
  const boss=q.kind==='boss';
  if(intersects(q.x,q.y+.013,q.z,boss?.73:.28,boss?4.7:1.75))return true;
 }
 return false;
}

// One paint batch per independently cuttable silhouette. Moving ornaments
// are rigid children of the object that carries them, so reflections,
// depth and sun shadow disappear together when the camera turns.
export function workshop(art,board,court){
 const small=mobileDisplay()||(art.gl?.domElement?.clientWidth||globalThis.innerWidth||Infinity)<=540;
 const pieces=[];
 const seed=[...board.id].reduce((n,c)=>Math.imul(n,33)+c.charCodeAt(0),617);
 function piece(name,at,yaw,build,{scale=1,pad=0,ride=false,anchor,flight}={}){
  // A boat, a waystation or a landing needs water all around its base.
  // Omit whole outlying vignettes rather than cutting them at the lip.
  if(art.diorama&&!anchor&&!flight&&at[1]<.25){
   const {centre:[x,z],size:[w,d]}=art.diorama;
   if(w-Math.abs(at[0]-x)<1.15||d-Math.abs(at[2]-z)<1.15)return;
  }
  const m=new Forge(),children=[];
  function joint(title,p,make,pose){
   const b=new Forge();make(b);
   const child=b.bake(null,art.paint,p);child.name=title;
   children.push({child,pose});
   return child;
  }
  build(m,joint);
  const mesh=m.bake(art.solids,art.paint,at);
  mesh.name=name;mesh.rotation.y=yaw;mesh.scale.setScalar(scale);
  for(const {child,pose} of children){
   if(!child.parent)mesh.add(child);
   pose?.(child,0,true,{bells:[]});
  }
  const box=new Box3().setFromObject(mesh,true).expandByScalar(Math.max(pad,children.length?.054:0));
  if(ride)box.max.y+=board.seaLevels.at(-1)+.035;
  pieces.push({mesh,box,children,at,ride,anchor,flight});
  return mesh;
 }
 function tick(time,view,reduce,state){
  const t=reduce?2.45:time;
  for(const p of pieces){
   const {mesh}=p;
   if(p.flight){
    p.flight.pose(mesh,t);
    p.box.makeEmpty().expandByPoint(mesh.position).expandByScalar(p.flight.radius*mesh.scale.x);
   }
   mesh.visible=p.anchor?.visible!==false&&!masks(p.box,board,view);
   if(p.ride)mesh.position.y=p.at[1]+art.u.sea.value+(reduce?0:.016*sin(t*1.52+p.at[0]));
   if(mesh.visible)for(const {child,pose} of p.children)pose?.(child,t,reduce,state);
  }
 }
 return {board,court,small,pieces,piece,tick,r:rng(seed)};
}
