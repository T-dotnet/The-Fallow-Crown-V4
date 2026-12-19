import {PI,sin,add,sub,mul,shift,arc,unit,cross} from './forge.mjs';

export const red=[.88,.067,.019],orange=[1,.34,.013],gold=[1,.75,.135],ivory=[1,.95,.66];
// Share the bevel at each joint. Separate billboard rays leave wedges of sky
// between segments when the camera looks along the length of the comet.
export function ribbon(brush,eye,points,width,tint,alpha){
 let left,right;
 for(let i=0;i<points.length;i++){
  const p=points[i],d=sub(points[i+1]||p,points[i-1]||p);
  const across=mul(unit(cross(d,eye)),width(i/(points.length-1)));
  const a=sub(p,across),b=add(p,across);
  if(i)brush.quad(left,right,b,a,tint,alpha);
  left=a;right=b;
 }
}

export function plume(paint,ink,eye,base,h,w,angle,phase,alpha){
 if(alpha<.01||h<.01)return;
 const path=[];
 for(let i=0;i<=9;i++){
  const f=i/9;
  path.push(arc(shift(base,h*.092*f*f),angle+f*5.6-phase,
    w*(.72+1.33*f)*sin(PI*f*.81),f*h));
 }
 const shape=f=>(1-f)*(.68+.43*sin(f*PI*2));
 ribbon(paint,eye,path,f=>w*shape(f),red,.88*alpha);
 ribbon(paint,eye,path.slice(0,8),f=>w*.76*shape(f),orange,.97*alpha);
 ribbon(paint,eye,path.slice(0,6),f=>w*.42*shape(f),gold,alpha);
 ribbon(ink,eye,path.slice(0,5),f=>w*.21*(1-f),ivory,alpha*.73);
 ink.glow(path[2],w*2.6,h*.56,orange,.28*alpha);
}
