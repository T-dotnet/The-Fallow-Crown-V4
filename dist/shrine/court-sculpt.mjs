// Cross sections in the millimetre coordinates of the painted likeness.
// Cut more closely around the eyelids and mouth, keeping the covered back
// of the skull cheap. Tangents pass smoothly through the cheek and jaw.
import {PI,TAU,sin,cos,smooth,clamp,sub,cross,unit,blend,tint,SKIN,ENEMY} from './forge.mjs';

function section(rows,y){
 let j=0;
 while(j<rows.length-2&&rows[j+1][0]<y)j++;
 const a=rows[Math.max(0,j-1)],b=rows[j],c=rows[j+1],d=rows[Math.min(j+2,rows.length-1)];
 const h=c[0]-b[0],u=clamp((y-b[0])/h),v=1-u;
 return [1,2,3].map(k=>v*v*((1+2*u)*b[k]+h*u*(c[k]-a[k])/(c[0]-a[0]))+
  u*u*((1+2*v)*c[k]-h*v*(d[k]-b[k])/(d[0]-b[0])));
}

export function sculpt(m,{profile,levels,grid,width=1,skin,shadow,relief}){
 // Under the civic hats the hidden back needs fewer facets. Keep the
 // captain's uncovered hairline and move the rest to the mouth and lids.
 const captain=grid===320,front=40,back=captain?12:8,count=front+back;
 const meridians=Array.from({length:count},(_,i)=>{
  const t=i/front-.5;
  const a=i<=front?PI*t-.146*sin(t*TAU):PI*(.5+(i-front)/back);
  return [sin(a),cos(a)];
 });
 const rows=levels.map(y=>{
  const [w,d,z]=section(profile,y);
  const jaw=smooth(-26,-1,y)*(1-smooth(0,61,y));
  return meridians.map(([s,c])=>{
   const x=w*s,high=y+jaw*(captain?19:16)*smooth(.94,-.32,c);
   const detail=c>0&&y>0?relief(Math.abs(x),y,x):0;
   const p=[width*x*.001,high*.001,(z+d*c+detail*c)*.001];
   const colour=blend(shadow,skin,(.37+.63*smooth(-11,31,high))*(.91+.08*c));
   return {p,colour,uv:[.5+x/grid,Math.max(0,high/grid)]};
  });
 });
 rows.forEach((row,j)=>row.forEach((v,i)=>{
  const across=sub(row[(i+1)%count].p,row[(i+count-1)%count].p);
  const along=sub((rows[j+1]||row)[i].p,(rows[j-1]||row)[i].p);
  v.n=unit(cross(across,along));
 }));
 for(let j=1;j<rows.length;j++)for(let i=0;i<count;i++){
  const k=(i+1)%count,a=rows[j-1],b=rows[j],tag=i<front&&levels[j-1]>=0?ENEMY:SKIN;
  for(const v of [a[i],a[k],b[k],a[i],b[k],b[i]])m.v(v.p,v.n,v.colour,tag,v.uv);
 }
 m.fan(rows[0].map(o=>o.p).reverse(),shadow,SKIN);
 m.fan(rows.at(-1).map(o=>o.p),skin,SKIN);
}

// A helix curled over the hollow of the ear, with a soft lobe for the ring.
export function ear(m,side,x,y,z,skin,shadow){
 const P=(u,v,d)=>[side*(x+u),y+v,z+d];
 const warm=tint(skin,1.24);
 m.oval(P(0,0,0),[.015,.026,.013],skin,SKIN,9,6,.79);
 m.oval(P(.012,.002,.002),[.0037,.015,.009],shadow,SKIN,8,4,.76);
 m.tube([P(.003,-.018,.004),P(.012,-.014,-.004),P(.015,.004,-.01),
  P(.012,.021,-.007),P(.006,.025,.003),P(.007,.019,.012),P(.011,.009,.01)],
  [.002,.0026,.003,.0043,.0047,.0033,.0018],warm,SKIN,5);
 m.tube([P(.013,-.009,.003),P(.016,.001,.004),P(.016,.012,-.003)],
  [.001,.0027,.0013],skin,SKIN,4);
}
