import {Forge,TAU,add,sub,mul,unit,cross,dot,lerp,tint,cos,sin,up,side,front,METAL,ENAMEL,GLOW} from '../shrine/forge.mjs';

export const gold='eca735',light='ffe695',brass='98501e',ink='160f23',red='bd1821',flame='ff6818',
 lapis='18274d',turquoise='10b5ad',sides=[-1,1];
export const mantle={base:'591531',mid:'bd1522',tip:'f84516'},
 fire={base:'97152c',mid:'f33b13',tip:'ffac24'},
 sun={base:'d42516',mid:'ff8217',tip:'ffde60'},
 night={base:'531839',mid:'253666',tip:'111028'},
 sea={base:'141734',mid:'15426b',tip:'18a2a3'};

export function piece(parent,paint,name,build,p){
 const m=new Forge();build(m);
 const mesh=m.bake(parent,paint,p);
 mesh.name=name;
 return mesh;
}

// Hammered ridges and gold leaf on raised settings. The same tangent
// frame serves curved horn, a collar and a tiny droplet on a brow.
export function basis(n,vertical=up){
 const z=unit(n),x=unit(cross(Math.abs(dot(z,vertical))>.98?front:vertical,z)),y=cross(z,x);
 return (p,a=0,b=0,c=0)=>add(add(p,mul(x,a)),add(mul(y,b),mul(z,c)));
}
export function cabochon(m,p,n,w,h,color=turquoise,gem=ENAMEL){
 const pt=basis(n),row=(r,z)=>Array.from({length:8},(_,i)=>pt(p,w*r*sin(TAU*i/8),h*r*cos(TAU*i/8),w*z));
 const a=row(1,-.09),b=row(.909,.12),c=row(.709,.18),d=row(.488,.36);
 m.join(a,b,brass,METAL);m.join(b,c,i=>i%3?gold:light,METAL);
 m.join(c,d,i=>tint(color,i<4?.68:1.19),gem);
 m.fan(d,color,gem,pt(p,-.16*w,.21*h,w*.485));
 m.tri(pt(p,-.4*w,.3*h,.404*w),pt(p,-.11*w,.37*h,.482*w),pt(p,-.28*w,.087*h,.455*w),'fff1ae',GLOW);
}

// Cross sections run from root to point. Transport the transverse axis
// along the curve so narrows like the beak hook never twist inside out.
export function sweep(m,path,color,mat,n=9,axis=side){
 let last=null,x=axis;
 for(let j=0;j<path.length;j++){
  const p=path[j],v=unit(sub(path[Math.min(j+1,path.length-1)],path[Math.max(j-1,0)]));
  const y=unit(cross(v,x));x=cross(y,v);
  const row=Array.from({length:n},(_,i)=>add(p,add(mul(x,sin(TAU*i/n)*p[3]),mul(y,cos(TAU*i/n)*(p[4]??p[3])))));
  const col=i=>typeof color==='function'?color(j,i):color;
  if(last)m.join(last,row,col,mat);
  else m.fan(row,col(0),mat,p.slice(0,3));
  if(j===path.length-1)m.fan(row,col(0),mat,p.slice(0,3));
  last=row;
 }
}
export function foil(m,a,b,w,n,c=gold,mat=METAL){
 const mid=lerp(a,b,.466),x=mul(unit(cross(sub(b,a),n)),w);
 const left=add(mid,x),right=sub(mid,x),ridge=add(mid,mul(n,w*.38));
 m.tri(a,left,ridge,c,mat);m.tri(ridge,left,b,tint(c,1.09),mat);
 m.tri(right,a,ridge,tint(c,.79),mat);m.tri(right,ridge,b,tint(c,.926),mat);
}
