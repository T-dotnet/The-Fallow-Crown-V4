// Broken natural rock for the climbs. Every
// corner of a cliff moves by a function of its place in the world, so two
// neighbouring squares always meet without a gap.
import {TAU,shift,lerp,tint,sin,GLAZE,STONE,LEAF} from '../shrine/forge.mjs';
import {crag as spur} from '../v3/finale/craft.mjs';
import {rush} from '../shrine/road-craft.mjs';

const strata=['a9adb4','b6b9bd','9ea3ac','b0aeac','c0c1c2','979da8'],wet=['3f4d58','4a5963','36444f','53626a'];
const moss=['4c6a3c','5c7a42','6b8446','44603a'],grass=['5f7f45','71904d','4f7040','86994f'];
const hash=(x,y,z)=>{const n=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)};
function noise(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=u=>u*u*(3-2*u),a=f(x-i),b=f(y-j),c=f(z-k);
 const m=(p,q,t)=>p+(q-p)*t,h=(u,v,w)=>hash(i+u,j+v,k+w);
 return m(m(m(h(0,0,0),h(1,0,0),a),m(h(0,1,0),h(1,1,0),a),b),m(m(h(0,0,1),h(1,0,1),a),m(h(0,1,1),h(1,1,1),a),b),c);
}
// Upright cracks are close together. Beds of rock are thick and stand out in turn.
const relief=(x,y,z)=>.02+.3*noise(x*2.3+9,y*.7,z*2.3+4)**1.5+.1*noise(x*4.1,y*2.1+2,z*4.1);
export function cliff({base:m,r,board:b},t,[dx,dz],h,outer){
 const {x,y,z}=t,tx=dz,tz=-dx,n=3,rows=Math.max(2,Math.round(h/.5));
 const next=s=>{const c=b.cell(b.near(t.id,s*tx,s*tz));return c&&c.kind!=='bridge'?c.y:-1};
 const beside={'-1':next(-1),1:next(1)},river=[3,4,8,9].includes(t.col)&&!!dx||t.row<8&&t.col>4&&t.col<8;
 const at=(i,j)=>{
  const u=i/n-.5+(i%n?.22*(hash(x+i,j,z)-.5):0),v=j===0?0:-(h+.12)*(j+(j<rows?.5*(hash(i%n?x+tx*i:x+tx*(i/n-.5),j+y,i%n?z+tz*i:z+tz*(i/n-.5))-.5):0))/rows,px=x+tx*u+dx*.5,pz=z+tz*u+dz*.5,py=y+v;
  const d=relief(px,py,pz)*(j===0?.55:1);
  // An outer corner leans out both ways.
  const side=i===0?-1:i===n?1:0,over=side&&beside[side]<py-.02?side*d:0;
  return [px+dx*d+tx*over,py-(j===0?.02:0),pz+dz*d+tz*over];
 };
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
  const a=at(i,j),q=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1),k=noise(a[0]*3+5,a[1]*2.2,a[2]*3);
  const bed=Math.floor((a[1]+.5*noise(a[0],0,a[2]))/1.1),pool=river?wet:strata;
  const colour=tint(pool[(bed%pool.length+pool.length)%pool.length],.84+.3*k),flip=(i+j)%2;
  const green=(j===0?.16:.03)>r(),tone=green?r.pick(moss):colour,rock=pool===wet?GLAZE:STONE,face=green?GLAZE:rock;
  if(flip){m.tri(a,d,q,tone,face);m.tri(q,d,c,tint(colour,.86),rock)}
  else{m.tri(a,d,c,tint(colour,.9),rock);m.tri(a,c,q,tone,face)}
 }
 // Turf closes the top and hangs over the lip.
 for(let i=0;i<n;i++){
  const a=at(i,0),q=at(i+1,0),k=[x+tx*(i/n-.5)+dx*.48,y,z+tz*(i/n-.5)+dz*.48],l=[x+tx*((i+1)/n-.5)+dx*.48,y,z+tz*((i+1)/n-.5)+dz*.48];
  m.quad(k,a,q,l,r.pick(grass),GLAZE);
  for(let e=0;e<4;e++){const p=lerp(a,q,r()),o=[p[0]+dx*.05,p[1]-r(.08,.24),p[2]+dz*.05],w=r(.03,.06);m.tri(shift(p,-tx*w,.015,-tz*w),o,shift(p,tx*w,.015,tz*w),r.pick(grass),LEAF)}
 }
 // Fallen stones and ferns at the foot, away from the ladders.
 if(!outer&&r()<.75){
  const u=r()<.5?-.4:.4,p=[x+tx*u+dx*.78,y-h,z+tz*u+dz*.78];
  if(r()<.55)rush(m,r,p,r(.2,.34),9,true);else stone(m,r,p,r(.09,.15));
 }
}
export const stone=(m,r,p,w)=>spur(m,r,shift(p,0,w*.1),w,w*r(.8,1.2),w*r(.8,1.1),[r.pick(wet),r.pick(strata),r.pick(strata),'7d8a84'],0,6);
// One tall spur with a grassy top. Its foot stands in the sea.
export function buttress(m,r,[x,z],w,d,h){
 spur(m,r,[x,-.12,z],w,h+.12,d,[r.pick(wet),r.pick(strata),r.pick(strata),'6c7f74'],0,9);
 const rim=Array.from({length:9},(_,i)=>{const a=i*TAU/9,k=r(.74,.92);return [x+w*k*sin(a),h+r(-.02,.03),z+d*k*Math.cos(a)]});
 m.fan(rim.reverse(),r.pick(grass),GLAZE);
}
