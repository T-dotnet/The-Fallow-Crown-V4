// Fit in projected coordinates, so a portrait phone sees both the high
// end of an apparition and the floor where the spell lands.
import {add,mul,lerp,sin,cos,mix,dot,smooth} from '../shrine/forge.mjs';
export function frame(points,aspect,yaw,pitch,minWidth=4.3,margin=.7){
 const x=[cos(yaw),0,-sin(yaw)],y=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)];
 const eye=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
 const range=axis=>{
  const values=points.map(p=>dot(p,axis));
  const lo=Math.min(...values),hi=Math.max(...values);
  return [(lo+hi)*.5,hi-lo+2*margin];
 };
 const [a,w]=range(x),[b,h]=range(y),[d]=range(eye);
 const look=add(add(mul(x,a),mul(y,b)),mul(eye,d));
 return {look,yaw,pitch,span:Math.max(w,h*aspect,minWidth)};
}
export function dissolve(a,b,k){
 const yaw=a.yaw+k*Math.atan2(sin(b.yaw-a.yaw),cos(b.yaw-a.yaw));
 return {look:lerp(a.look,b.look,k),span:mix(a.span,b.span,k),pitch:mix(a.pitch,b.pitch,k),yaw};
}
export function cut(base,portrait,action,t,start=.254,end=.401){
 const view=dissolve(portrait,action,smooth(start,end,t));
 return dissolve(base,view,smooth(0,.125,t)*(1-smooth(.787,1,t)));
}
