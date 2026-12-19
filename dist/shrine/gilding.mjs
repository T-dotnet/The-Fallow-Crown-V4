// Fittings for Mara’s alternate kit. Split each bevel at the real section
// boundary so a silver cutting edge does not borrow the fuller’s finish.
import {lerp,shift,tint,gilt,METAL} from './forge.mjs';
import {ENAMEL,LEATHER} from './materials.mjs';

export function bevel(m,a,b,colors,tags){
 for(let i=0;i<colors.length;i++)
  m.quad(a[i],a[i+1],b[i+1],b[i],colors[i],tags[i]);
}

// Keep one continuous set of rings and normals when the material changes
// at the borders. Forge lays down six vertices per panel, then the caps.
export function courses(m,p,profile,colors,tags,n,yaw=0,smooth=0,warp=null,cap=true){
 let cursor=m.tags.length;
 const color=typeof colors==='function'?colors:i=>colors[i];
 const rings=m.lathe(p,profile,color,METAL,n,yaw,smooth,warp,cap);
 for(const tag of tags){
  if(typeof tag==='function'){
   for(let i=0;i<n;i++,cursor+=6)m.tags.fill(tag(i),cursor,cursor+6);
  }else{
   m.tags.fill(tag,cursor,cursor+n*6);
   cursor+=n*6;
  }
 }
 if(cap)for(const tag of [tags[0],tags.at(-1)]){
  m.tags.fill(typeof tag==='function'?tag(0):tag,cursor,cursor+3*n);
  cursor+=3*n;
 }
 return rings;
}

// A line of little V-cuts chased into the gold. Use the actual endpoints
// of each panel, not the underlying curved face. A flat side of a pavise
// might be six times as long as a tooth of the winter shield.
export function chase(m,outer,inner,ink){
 for(let i=0;i<outer.length;i++){
  const j=(i+1)%outer.length,a=outer[i],b=outer[j],c=inner[j],d=inner[i];
  const count=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.032));
  const point=(u,v)=>a.map((x,k)=>x*(1-Math.max(u,v))+c[k]*Math.min(u,v)
   +Math.abs(u-v)*(u>v?b[k]:d[k])+(k===2?.0008:0));
  for(let n=0;n<count;n++){
   const p=(u,v)=>point((u+n)/count,v);
   m.quad(p(.089,.145),p(.402,.48),p(.65,.48),p(.363,.145),ink,ENAMEL);
   m.quad(p(.089,.855),p(.402,.48),p(.65,.48),p(.363,.855),ink,ENAMEL);
   m.tri(p(.745,.48),p(.829,.16),p(.93,.48),gilt,METAL);
  }
 }
}

// Flat hide folded over the mounting ferrules. Two waxed seams run
// along the underside and stop short of the rivets at each end.
export function handloop(m,path,color){
 const section=([x,y,z],i)=>{
  const w=i===0||i===path.length-1?.015:.0125;
  return [[-1,.011],[1,.011],[1,-.005],[.845,-.009],[-.845,-.009],[-1,-.005]]
   .map(([u,d])=>[x,y+u*w,z+d]);
 };
 const rings=path.map(section);
 for(let i=1;i<path.length;i++){
  m.join(rings[i-1],rings[i],k=>k===3?color:tint(color,k===2||k===4?1.32:.58),LEATHER);
  const a=path[i-1],b=path[i];
  const n=Math.max(1,Math.round((b[0]-a[0])/.014));
  for(const s of [-1,1])for(let j=0;j<n;j++){
   const p=(u,v)=>shift(lerp(a,b,(j+u)/n),0,s*v,-.0097);
   m.quad(p(.1,.006),p(.61,.0062),p(.67,.0083),p(.17,.0081),'c08d57',LEATHER);
  }
 }
 m.fan(rings[0],color,LEATHER);
 m.fan(rings.at(-1),color,LEATHER);
}
