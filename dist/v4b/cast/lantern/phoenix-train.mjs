// The tail plumes, with real barbs: motion and proportions are the game's own.
// Two pairs of eye feathers and two fine outer sickles. Keep the
// rachis, gilding and enamel IN the webs: nothing can slide off when a
// feather turns edge-on, doubles back or shows its dark reverse.
import {Vector3,Matrix3,Sphere,DynamicDrawUsage} from '../../../shrine/vendor/three.module.min.js';
import {Forge,TAU,sin,cos,smooth,clamp,mix,tint,blend,METAL,GLOW,FUR,ENAMEL} from '../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';

const N=mobileDisplay()?32:64,Q=N/32,gold='ffbc41',cream='fff08b',lapis='10214e',cyan='2dedce';
const section=[0,.18,.38,.61,.8,1];
// Knots relative to the rump, in tile units. Five pairs open like a lyre
// behind the bird; the lowest sweep along the edge of the roost.
const perched=[
 [[.12,.10,-.10],[.62,.02,-.80],[1.55,.10,-1.28],[2.70,.62,-1.35],[3.45,1.18,-1.18],[4.25,1.32,-1.05]],
 [[.10,.02,-.12],[.60,-.30,-.78],[1.40,-.72,-.98],[2.45,-.86,-.80],[3.25,-.52,-.62],[4.05,-.62,-.55]],
 [[.12,.14,-.10],[.58,.30,-.95],[1.25,.92,-1.55],[2.05,1.95,-1.72],[2.55,2.75,-1.66],[3.20,3.30,-1.58]],
 [[.08,-.02,-.12],[.48,-.52,-.62],[1.00,-1.02,-.60],[1.80,-1.24,-.28],[2.45,-1.10,.02],[3.15,-1.18,.16]],
 [[.14,.08,-.12],[.75,-.06,-.90],[1.80,-.18,-1.30],[3.05,.14,-1.20],[3.90,.42,-1.02],[4.70,.20,-1.00]]
];
const airborne=[
 [[.17,.14,-.08],[.841,-.047,-1.297],[1.766,-.42,-2.474],[2.83,-.799,-3.261],[3.526,-.623,-4.198],[3.867,-.093,-5.078]],
 [[.131,.056,-.133],[.561,-.307,-1.411],[.837,-.697,-2.77],[1.63,-1.035,-4.194],[1.949,-.731,-5.579],[1.639,-.349,-6.476]],
 [[.19,.071,-.131],[.854,.214,-1.292],[1.674,-.151,-2.714],[2.163,-.297,-3.812],[2.836,-.097,-4.909],[3.38,.223,-5.86]],
 [[.10,.02,-.12],[.35,-.20,-1.50],[.50,-.60,-3.00],[.90,-.90,-4.70],[1.00,-.70,-6.20],[.70,-.30,-7.20]],
 [[.15,.10,-.10],[.75,.10,-1.20],[1.40,-.10,-2.60],[2.30,-.40,-3.90],[2.50,-.30,-5.20],[2.70,.10,-6.10]]
];
// Eye feathers and fine golden sickles alternate.
const sickle=k=>k===4;
function sample(path,t){
 let i=0;
 while(i<section.length-2&&t>section[i+1])i++;
 const a=path[Math.max(i-1,0)],b=path[i],c=path[i+1],d=path[Math.min(path.length-1,i+2)];
 const u=(t-section[i])/(section[i+1]-section[i]);
 const at=j=>b[j]+.5*u*(c[j]-a[j]+u*(2*a[j]-5*b[j]+4*c[j]-d[j]+u*(3*(b[j]-c[j])+d[j]-a[j])));
 return new Vector3(at(0),at(1),at(2));
}
function width(k,t){
 const base=mix(sickle(k)?.080:.120,sickle(k)?.028:.080,smooth(.16,.607,t));
 const bud=(sickle(k)?0:k===2?.150:.130)*smooth(.564,.77,t);
 return (base+bud)*(1-.987*smooth(.821,1,t));
}
function grain(row,k){
 row/=Q;
 const eye=!sickle(k)&&row>=20&&row<=30;
 const v=(row-25)/5;
 const bulge=(radius,power)=>Math.pow(Math.max(0,1-(v/radius)**2),power);
 // The pointed almond tapers to a hairline, never a zero-area facet.
 if(eye){
  const e=.718*bulge(.984,.742)+.124;
  const a=.583*bulge(.949,.814)+.092;
  const b=.491*bulge(.84,.692)+.062;
  const c=.378*bulge(.721,.573)+.044;
  const d=.248*bulge(.624,.623)+.024;
  return [-1,-.899,-e,-a,-b,-c,-d,0,d,c,b,a,e,.899,1];
 }
 return [-1,-.887,-.088,0,.088,.887,1];
}
function textile(m,offset,k,s){
 const dark=k===1?'a0192c':'af1421',light=k===1?'fa4f17':sickle(k)?'ffdb51':'ff851b';
 for(let i=0;i<N;i++){
  const t=i/N,eye=!sickle(k)&&i>=20*Q&&(i+1)/Q<=30;
  const P=(row,u,ridge=0)=>[offset+row,u,.161*(1-Math.abs(u))+ridge];
  const a=grain(i,k),b=grain(i+1,k);
  // At each end of an eye the same cross section is partitioned into
  // finer wedges, aligned with the ridged vane underneath it.
  const A=eye||a.length===7?a:[-1,-.899,-.092,0,.092,.899,1];
  const B=eye||b.length===7?b:[-1,-.899,-.092,0,.092,.899,1];
  const hem=blend(dark,light,smooth(.12,.75,t));
  for(let j=0;j<A.length-1;j++){
   const d=Math.min(j,A.length-2-j),east=(j>A.length*.5-1)===(s===1);
   let colour,mat;
   if(eye&&d>1){
    colour=[null,null,lapis,gold,'106390',east?cyan:'0994af','091534'][d];
    mat=d===3?METAL:ENAMEL;
   }else if(d===0||!eye&&d===2){
    colour=d===2||east?cream:gold;
    mat=METAL;
   }else{
    colour=tint(hem,(east?1.097:.854)*(.997+.079*cos(2.726*i)));
    mat=FUR;
   }
   m.quad(P(i,A[j]),P(i,A[j+1]),P(i+1,B[j+1]),P(i+1,B[j]),colour,mat);
  }
  // Loose barbs sweep towards the tip on both sides of every rachis.
  if(i>1&&i<N-Math.ceil(5*Q))for(const side of [-1,1]){
   const long=(sickle(k)?2.7:eye?1.36:2.15)*(.86+.28*Math.abs(sin(i*7.3+side+k)))*smooth(0,.12,t),lag=Math.round((eye?1.6:2.7)*Q),h=.05*sin(i*3.1+side);
   const from=eye?.80:.30,mid=(from+long)*.52,row=eye?.10:.02;
   const tone=tint(sickle(k)?blend('e8661a','ffd45a',t):eye?blend('e2521a','1a8f94',.5+.5*sin(i*2.2)):blend(dark,light,smooth(.05,.7,t)),.9+.24*Math.abs(sin(i*5.7+side)));
   const a=P(i,side*from,row),b=P(Math.min(N,i+1),side*from,row),c=P(Math.min(N,i+Math.ceil(lag*.55)),side*mid,h+.05),e=P(Math.min(N,i+Math.ceil(lag*.55)+1),side*mid,h+.05),z=P(Math.min(N,i+lag),side*long,h);
   if(side>0){m.quad(a,c,e,b,tone,FUR);m.tri(c,z,e,blend(tone,cream,.25),FUR)}
   else{m.quad(b,e,c,a,tone,FUR);m.tri(e,z,c,blend(tone,cream,.25),FUR)}
  }
 }
}
function path(k,s,offset,m){
 textile(m,offset,k,s);
 const rows=Array.from({length:N+1},(_,i)=>{
  const u=i/N;
  return {u,w:width(k,u),p:sample(perched[k],u),q:sample(airborne[k],u),
   core:new Vector3(),x:new Vector3(),n:new Vector3()};
 });
 return {k,s,rows};
}
export function streamerTrain(tail,paint){
 const m=new Forge(),strands=[],rows=[];
 for(let k=0;k<perched.length;k++)for(const s of [-1,1]){
  const part=path(k,s,rows.length,m);
  strands.push(part);rows.push(...part.rows);
 }
 const mesh=m.bake(tail,paint),g=mesh.geometry;
 mesh.name='Silken streamers';
 const {position,normal}=g.attributes;
 const bind=position.array.slice();
 position.setUsage(DynamicDrawUsage);normal.setUsage(DynamicDrawUsage);
 const frame=new Matrix3(),pelvis=new Matrix3(),anchor=new Vector3();
 const tangent=new Vector3(),towards=new Vector3();
 // Cancel the keel's pitching and foreshortening around the pin only.
 // Use the bird's own unscaled axes, preserving all encounter banking,
 // height, heading and size applied outside the skeleton.
 function move(time,{flight=0,dive=0,spread=0,fall=0,cry=0,cycle=TAU*time/1.32,beat=1,phase=0}={}){
  const chest=tail.parent;
  tail.updateMatrix();chest?.updateMatrix();
  frame.setFromMatrix4(tail.matrix);
  anchor.copy(tail.position);
  if(chest){
   frame.premultiply(pelvis.setFromMatrix4(chest.matrix));
   anchor.applyMatrix4(chest.matrix);
  }
  frame.invert();
  const inAir=clamp(flight)*(1-fall),span=1-.346*dive*inAir-.481*fall;
  const flap=beat*inAir*(1-.811*dive);
  for(const {k,s,rows} of strands){
   const lag=.28*k+.113*s+.092*phase;
   for(const {u,w,p,q,core} of rows){
    core.lerpVectors(p,q,inAir);
    const wave=sin(2.07*time-5.708*u-lag),flick=sin(cycle-4.186*u-lag);
    const f=u*(1-fall);
    core.x=s*core.x*span+f*(.103*wave+.175*inAir*sin(2.32*time-4.548*u+lag));
    core.y=(1-.697*fall)*core.y+f*((.09+.144*inAir)*wave+.436*flap*flick+
     .083*spread+.157*cry-.144*inAir*dive);
    core.y=Math.max(.063+w-anchor.y,core.y);
    core.z+=f*.074*cos(2.81*time-4*u+s+lag);
   }
   for(let i=0;i<=N;i++){
    const {u,w,x,n}=rows[i];
    tangent.subVectors(rows[Math.min(i+1,N)].core,rows[Math.max(0,i-1)].core).normalize();
    towards.set(s*(.203*cos(5.3*u-time-lag)+.403*inAir),.409+.547*inAir+.237*cos(8*u+lag),1-.521*inAir);
    x.crossVectors(tangent,towards).normalize();
    n.crossVectors(x,tangent);
    x.multiplyScalar(w*(1+.191*inAir)).applyMatrix3(frame);n.multiplyScalar(w).applyMatrix3(frame);
   }
   for(const row of rows)row.core.applyMatrix3(frame);
  }
  const out=position.array;
  for(let i=0;i<out.length;i+=3){
   const {core,x,n}=rows[bind[i]],u=bind[i+1],h=bind[i+2];
   out[i]=core.x+x.x*u+n.x*h;
   out[i+1]=core.y+x.y*u+n.y*h;
   out[i+2]=core.z+x.z*u+n.z*h;
  }
  // Round each web across its width instead of facing every facet.
  const lit=normal.array;
  for(let i=0;i<out.length;i+=3){
   const {x,n}=rows[bind[i]],u=clamp(bind[i+1],-1,1)*.55,q=1/Math.hypot(n.x+x.x*u,n.y+x.y*u,n.z+x.z*u);
   lit[i]=(n.x+x.x*u)*q;lit[i+1]=(n.y+x.y*u)*q;lit[i+2]=(n.z+x.z*u)*q;
  }
  position.needsUpdate=true;normal.needsUpdate=true;
 }
 move(0);
 g.boundingSphere=new Sphere(new Vector3(0,0,-2.6),9.5);
 return move;
}
