// Orthographic 3D with the same meshes and camera as WebGL. Canvas keeps the
// scene playable on devices where GPU acceleration is disabled or restricted.
import {brushAffine,groundTexturePeriod} from './glassfen-paint.mjs';
import {dot,sub,unit,clamp} from './glassfen-world.mjs';

export function software(canvas,tiles,faceAlbedo,storybook=false,enemyFace=null) {
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return null;
 const layer=document.createElement('canvas'),painter=layer.getContext('2d',{alpha:true});
 const sun=unit(storybook?[-3,5,4]:[-3,4,2]),bounce=unit([.69,.31,.52]);
 const patterns=Object.fromEntries(Object.entries(tiles).map(([k,v])=>{
  const pattern=painter.createPattern(v,'repeat');
  if(v.width>128&&typeof DOMMatrix==='function')pattern?.setTransform(new DOMMatrix().scale(128/v.width));
  return [k,pattern];
 }));
 let stamp='', lastLand;
 const palette=new Map();
 function tint(r,g,b){
  const rgb=[r,g,b].map(x=>~~(clamp(x)*254));const k=(rgb[0]<<16)|(rgb[1]<<8)|rgb[2];
  if(palette.size>6500)palette.clear();
  if(!palette.has(k))palette.set(k,'rgb('+rgb.join(',')+')');
  return palette.get(k);
 }
 function fragments(data,{eye,right,up,forward,sx,sy},w,h,night,time,texture=false) {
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
   let r=data[i+6],g=data[i+7],b=data[i+8],mat=data[i+9],opacity=data[i+10],ink=null;
   if((texture===true&&area>(mat===0?36:sx>5?185:mat===2||mat===3?54:82)&&(mat===0||mat===1||mat===2||mat===3||mat===6))||(texture==='figure'&&area>39&&(mat===7||mat===8||mat===9))){
    const [nx,ny,nz]=[3,4,5].map(k=>Math.abs(data[i+k]));
    const uv=[];
    for(let j=0;j<3;j++){
     const [x,y,z]=data.slice(i+j*11,i+j*11+3);
     if(mat===1)uv.push(x*31,z*92);
     else if(mat>=7)uv.push((nx>nz?z:x)*208,y*276);
     else if(mat===0)uv.push(128*(x/groundTexturePeriod+.5),128*(z/groundTexturePeriod+.5));
     else if(mat===6)ny>.53?uv.push(x*173,z*98):uv.push((nz>nx?x:z)*192,y*95);
     else if(ny>.55)uv.push(x*(mat===2?95:123),z*(mat===2?146:123));
     else uv.push((nz>nx?x:z)*(mat===2?95:123),y*(mat===2?146:123));
    }
    const transform=brushAffine(uv,xy);
    if(transform){
     const x=Math.min(uv[0],uv[2],uv[4]),y=Math.min(uv[1],uv[3],uv[5]);
     const w=Math.max(uv[0],uv[2],uv[4])-x,h=Math.max(uv[1],uv[3],uv[5])-y;
     ink={strength:mat===1?.41:texture==='figure'?(mat===8?(storybook?.55:.77):storybook?.68:.66):mat===3?(storybook?.67:.77):mat===0?(storybook?.76:.85):storybook&&mat===2?(sx>5?.39:.67):.78,mode:mat===1?'source-over':'overlay',pattern:patterns[mat===0?'earth':mat===1?'water':mat===3?'foliage':mat===6?'wood':mat===7?'cloth':mat===8?'steel':mat===9?'hide':'stone'],transform,bounds:[x-1,y-1,w+2,h+2]};
    }
   }
   const image=mat>=12?enemyFace:mat===11?faceAlbedo:null;
   if(mat>=12||image?.naturalWidth){
    const uv=[];let alpha=0;
    for(let j=0;j<3;j++){
     const at=i+j*11+6;uv.push(data[at]*(image?.naturalWidth??1),data[at+1]*(image?.naturalHeight??1));alpha+=data[at+2]/3;
    }
    const normal=unit([data[i+3]+data[i+14]+data[i+25],data[i+4]+data[i+15]+data[i+26],data[i+5]+data[i+16]+data[i+27]]);
    if(dot(normal,forward)>.20)continue;
    const transform=area>1?brushAffine(uv,xy):null;
    // A soft key light keeps the unpainted side blended with the projection.
    const shine=.86+.19*Math.max(0,dot(normal,sun));
    values.push({xy,d:d/3,fill:mat===13?tint(.50*shine,.32*shine,.23*shine):mat===12?tint(.32*shine,.28*shine,.21*shine):tint(.65*shine,.43*shine,.3*shine),opacity,mat,face:image?.naturalWidth&&transform&&alpha>.009?{transform,alpha,image}:null});
    continue;
   }
   if(mat===1){const freq=Math.sin(data[i]*4.7+data[i+2]*10.9)*.010; r=(r+data[i+17]+data[i+28])/3*(.82-night*.21)+freq;g=(g+data[i+18]+data[i+29])/3*(.89-night*.22)+freq;b=(b+data[i+19]+data[i+30])/3*(.97-night*.15)+freq;}
   else if(mat!==4&&mat!==5){
    const n=[3,4,5].map(k=>(data[i+k]+data[i+11+k]+data[i+22+k])/3);
    const light=Math.max(0,dot(n,sun)),l=mat===10?.73+light*.29:.53+light*.61;
    const fill=storybook?Math.max(0,dot(n,bounce))*(1-night*.55):0;
    const pewter=storybook&&mat===8?Math.max(0,dot(unit(n),unit(sub(sun,forward.map(v=>v*.48)))))**5*(1-night*.62):0;
    const lit=(f,rr=r,gg=g,bb=b)=>storybook?
      tint(rr*(f*.92+.060+fill*.052)*(1-.36*night)+.036+light*.080*(1-night)+pewter*.16,
        gg*(f*.94+.039+fill*.084)*(.99-.20*night)+.030+light*.042*(1-night)+pewter*.17,
        bb*(f*.93+.048+fill*.130)*(.93+.19*night)+.040+(1-light)*.027*(1-night)+pewter*.19):
      tint(rr*f*(1-.38*night)+.038+light*.055*(1-night),gg*f*(.99-.20*night)+.026+light*.018*(1-night),bb*f*(.86+.24*night)+.037+(1-light)*.026*(1-night));
    const vertexInk=({j,l})=>{
      const at=i+j*11;
      if(storybook&&mat===8){
       const n0=unit(data.slice(at+3,at+6)),h0=unit(sub(sun,forward.map(v=>v*.48)));
       const shine=Math.max(0,dot(n0,h0))**5*(1-night*.62);
       const bias=(shine-pewter)*.24;
       return lit(l,data[at+6]+bias,data[at+7]+bias,data[at+8]+bias);
      }
      return lit(l,data[at+6],data[at+7],data[at+8]);
    };
    // Keep softness in the CPU fallback too. Only shade conspicuous faces to
    // avoid rebuilding thousands of transient gradients at planning zoom.
    if((area>88&&(mat===0||mat===2||mat===3))||(mat===10&&area>13)||(storybook&&mat===8&&area>23)){
     const tone=j=>(mat===10?.73:storybook&&mat===8?.58:.61)+Math.max(0,data[i+3+11*j]*sun[0]+data[i+4+11*j]*sun[1]+data[i+5+11*j]*sun[2])*(mat===10?.29:storybook&&mat===8?.57:.52);
     const order=[0,1,2].map(j=>({j,l:tone(j),t:(data[i+j*11+6]+data[i+j*11+7]+data[i+j*11+8])/3})).sort((a,b)=>(a.l*a.t)-(b.l*b.t));
     const first=order[0],last=order[2];
     if(Math.abs(last.l*last.t-first.l*first.t)>(mat===10?.0028:.012)){
      const a=first.j*2,c=last.j*2;
      gradient=[xy[a],xy[a+1],xy[c],xy[c+1],vertexInk(first),vertexInk(last)];
     }
    }
    values.push({xy,d:d/3,fill:lit(l,(r+data[i+17]+data[i+28])/3,(g+data[i+18]+data[i+29])/3,(b+data[i+19]+data[i+30])/3),opacity,mat,gradient,ink});continue;
   }
   values.push({xy,d:d/3,fill:tint(r,g,b),opacity,mat,gradient,ink});
  }
  return values;
 }
 function paint(context,list){
  context.lineWidth=.60;context.lineJoin='round';
  for(let i=0;i<list.length;i++){
   const {xy,fill,opacity,mat,gradient,ink:brush,face}=list[i];context.globalAlpha=opacity;
   let ink=fill;
   if(gradient){const [x,y,a,b,dark,light]=gradient;ink=context.createLinearGradient(x,y,a,b);ink.addColorStop(0,dark);ink.addColorStop(1,light);}
   context.fillStyle=ink;
   context.beginPath(); context.moveTo(xy[0],xy[1]);context.lineTo(xy[2],xy[3]);context.lineTo(xy[4],xy[5]);context.closePath();context.fill();
   if(opacity===1&&mat!==4){context.lineWidth=mat===10||mat===11||mat>=12||storybook&&mat===8?.23:.60;context.strokeStyle=ink;context.stroke();}
   if(face){
    // Slight sub-pixel overlap fills the antialiased gaps between adjacent
    // UV triangles without leaving a triangulation grid on the portrait.
    context.save();
    const cx=(xy[0]+xy[2]+xy[4])/3,cy=(xy[1]+xy[3]+xy[5])/3;
    context.beginPath();
    for(let i=0;i<6;i+=2){
     const x=xy[i],y=xy[i+1],dx=x-cx,dy=y-cy,scale=.48/Math.max(1,Math.hypot(dx,dy));
     if(i===0)context.moveTo(x+dx*scale,y+dy*scale);else context.lineTo(x+dx*scale,y+dy*scale);
    }
    context.closePath();context.clip();context.transform(...face.transform);context.globalAlpha=face.alpha;
    context.drawImage(face.image,0,0);context.restore();
   }
   if(brush){
    context.save();context.clip();context.transform(...brush.transform);context.globalCompositeOperation=brush.mode;context.globalAlpha=brush.strength;
    context.fillStyle=brush.pattern;context.fillRect(...brush.bounds);context.restore();
   }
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
    const bg=[...fragments(land,basis,w,h,night,time,true),...fragments(water,basis,w,h,night,time,true)].sort((a,b)=>b.d-a.d);
    painter.setTransform(nw/w,0,0,nh/h,0,0);painter.clearRect(0,0,w,h);paint(painter,bg);
   }
   ctx.setTransform(nw/w,0,0,nh/h,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(layer,0,0,w,h);
   paint(ctx,fragments(dynamic,basis,w,h,night,time,basis.sx<3.6?'figure':false).sort((a,b)=>b.d-a.d));
  }
 };
}
