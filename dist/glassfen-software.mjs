// Orthographic 3D with the same meshes and camera as WebGL. Canvas keeps the
// scene playable on devices where GPU acceleration is disabled or restricted.
import {dot,sub,unit,clamp} from './glassfen-world.mjs';

export function software(canvas) {
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return null;
 const layer=document.createElement('canvas'),painter=layer.getContext('2d',{alpha:true});
 const sun=unit([-3,4,2]);
 let stamp='', lastLand;
 const palette=new Map();
 function tint(r,g,b){
  const rgb=[r,g,b].map(x=>~~(clamp(x)*254));const k=(rgb[0]<<16)|(rgb[1]<<8)|rgb[2];
  if(palette.size>6500)palette.clear();
  if(!palette.has(k))palette.set(k,'rgb('+rgb.join(',')+')');
  return palette.get(k);
 }
 function fragments(data,{eye,right,up,forward,sx,sy},w,h,night,time) {
  const values=[];
  for(let i=0;i<data.length;i+=33){
   const xy=[];let d=0,gradient=null;
   for(let j=0;j<3;j++){
    const at=i+j*11,x=data[at]-eye[0],y=data[at+1]-eye[1],z=data[at+2]-eye[2];
    xy.push((.5+(x*right[0]+y*right[1]+z*right[2])/(2*sx))*w,(.5-(x*up[0]+y*up[1]+z*up[2])/(2*sy))*h);
    d+=x*forward[0]+y*forward[1]+z*forward[2];
   }
   if((xy[0]<-2&&xy[2]<-2&&xy[4]<-2)||(xy[1]<-2&&xy[3]<-2&&xy[5]<-2)||(xy[0]>w+2&&xy[2]>w+2&&xy[4]>w+2)||(xy[1]>h+2&&xy[3]>h+2&&xy[5]>h+2))continue;
   const area=Math.abs((xy[2]-xy[0])*(xy[5]-xy[1])-(xy[3]-xy[1])*(xy[4]-xy[0]));
   if(area<.12)continue;
   let r=data[i+6],g=data[i+7],b=data[i+8],mat=data[i+9],opacity=data[i+10];
   if(mat===1){const freq=Math.sin(data[i]*4.7+data[i+2]*10.9)*.010; r=r*(.75-night*.20)+freq;g=g*(.81-night*.20)+freq;b=b*(.87-night*.12)+freq;}
   else if(mat!==4&&mat!==5){
    const n=[3,4,5].map(k=>(data[i+k]+data[i+11+k]+data[i+22+k])/3);
    const l=.61+Math.max(0,dot(n,sun))*.52;
    const lit=(f,rr=r,gg=g,bb=b)=>tint(rr*f*(1-.38*night)+.04,gg*f*(.99-.20*night)+.025,bb*f*(.85+.22*night)+.04);
    const vertexInk=({j,l})=>lit(l,data[i+j*11+6],data[i+j*11+7],data[i+j*11+8]);
    // Keep softness in the CPU fallback too. Only shade conspicuous faces to
    // avoid rebuilding thousands of transient gradients at planning zoom.
    if(area>88&&(mat===0||mat===2||mat===3)){
     const tone=j=>.61+Math.max(0,data[i+3+11*j]*sun[0]+data[i+4+11*j]*sun[1]+data[i+5+11*j]*sun[2])*.52;
     const order=[0,1,2].map(j=>({j,l:tone(j),t:(data[i+j*11+6]+data[i+j*11+7]+data[i+j*11+8])/3})).sort((a,b)=>(a.l*a.t)-(b.l*b.t));
     const first=order[0],last=order[2];
     if(Math.abs(last.l*last.t-first.l*first.t)>.012){
      const a=first.j*2,c=last.j*2;
      gradient=[xy[a],xy[a+1],xy[c],xy[c+1],vertexInk(first),vertexInk(last)];
     }
    }
    values.push({xy,d:d/3,fill:lit(l,(r+data[i+17]+data[i+28])/3,(g+data[i+18]+data[i+29])/3,(b+data[i+19]+data[i+30])/3),opacity,mat,gradient});continue;
   }
   values.push({xy,d:d/3,fill:tint(r,g,b),opacity,mat,gradient});
  }
  return values;
 }
 function paint(context,list){
  context.lineWidth=.60;context.lineJoin='round';
  for(let i=0;i<list.length;i++){
   const {xy,fill,opacity,mat,gradient}=list[i];context.globalAlpha=opacity;
   let ink=fill;
   if(gradient){const [x,y,a,b,dark,light]=gradient;ink=context.createLinearGradient(x,y,a,b);ink.addColorStop(0,dark);ink.addColorStop(1,light);}
   context.fillStyle=ink;
   context.beginPath(); context.moveTo(xy[0],xy[1]);context.lineTo(xy[2],xy[3]);context.lineTo(xy[4],xy[5]);context.closePath();context.fill();
   if(opacity===1&&mat!==4){context.strokeStyle=ink;context.stroke();}
  }
  context.globalAlpha=1;
 }
 return {
  paint(land,water,dynamic,basis,w,h,night,time){
   const nw=canvas.width,nh=canvas.height;
   if(layer.width!==nw||layer.height!==nh){layer.width=nw;layer.height=nh;stamp='';}
   const view=[...basis.eye,basis.sx,basis.sy,night].map(x=>x.toFixed(2)).join('/');
   if(view!==stamp||lastLand!==land){
    stamp=view;lastLand=land;
    const bg=[...fragments(land,basis,w,h,night,time),...fragments(water,basis,w,h,night,time)].sort((a,b)=>b.d-a.d);
    painter.setTransform(nw/w,0,0,nh/h,0,0);painter.clearRect(0,0,w,h);paint(painter,bg);
   }
   ctx.setTransform(nw/w,0,0,nh/h,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(layer,0,0,w,h);
   paint(ctx,fragments(dynamic,basis,w,h,night,time).sort((a,b)=>b.d-a.d));
  }
 };
}
