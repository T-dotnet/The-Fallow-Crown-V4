// The scenery of a crossing, refined in place: painted canopies become
// leaves and turned work becomes round. Anything the game animates by moving
// its corners is left exactly as it is.
import {BufferGeometry,Float32BufferAttribute,Mesh} from '../../../shrine/vendor/three.module.min.js';
import {rng,rgb} from '../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {round} from '../realm/round.mjs';
import {leafify} from '../flora.mjs';
const names=[['position',3],['normal',3],['pigment',3],['surface',1],['uv',2]];
export function still(root,run){
 const versions=new Map();
 const each=f=>root.traverse(o=>{if(o.isMesh)for(const k of ['position','normal','pigment'])if(o.geometry.attributes[k])f(o,k,o.geometry.attributes[k])});
 each((o,k,a)=>versions.set(o.uuid+k,a.version));run();
 const moving=new Set();each((o,k,a)=>{if(versions.get(o.uuid+k)!==a.version)moving.add(o)});return moving;
}
export function refine(root,paint,keep,plan){
 const small=mobileDisplay(),ours=o=>o.material===paint&&!keep.has(o)&&!o.name.startsWith('Diorama');
 if(!small)round(root,{level:2,crease:62,gem:30,only:ours});
 const r=rng(8117);
 root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||!ours(o)||names.some(([k])=>!o.geometry.attributes[k]))return;
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,{position:p,pigment:c,surface:s,uv}=g.attributes,list=[];let area=0;
  for(let i=0;i<p.count;i+=3){
   if(Math.abs(s.getX(i)-2)>.1||uv.getX(i)>30)continue;
   list.push(i);
   const ax=p.getX(i+1)-p.getX(i),ay=p.getY(i+1)-p.getY(i),az=p.getZ(i+1)-p.getZ(i),bx=p.getX(i+2)-p.getX(i),by=p.getY(i+2)-p.getY(i),bz=p.getZ(i+2)-p.getZ(i);
   area+=Math.hypot(ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx)/2;
  }
  if(area<.25||list.length<20)return;
  const more=leafify(p.array,c.array,list,r,{...plan,density:plan.density*(small?.45:1),most:small?6000:26000}),n=more.pos.length/3;
  const add={position:more.pos,normal:more.norm,pigment:more.col,surface:new Array(n).fill(2),uv:more.uv},next=new BufferGeometry();
  if(plan.flush){const to=rgb(plan.flush);for(let i=0;i<more.col.length;i+=3){const l=(more.col[i]+more.col[i+1]+more.col[i+2])/1.9;for(let k=0;k<3;k++)more.col[i+k]+=(Math.min(1,to[k]*(.45+.75*l))-more.col[i+k])*.62}}
  // What is left of the painted patches becomes the shade inside the crown.
  // Most of them go; the rest shrink back behind the leaves.
  const pig=Float32Array.from(c.array),at=p.array;
  for(const i of list){
   const k=r()<(plan.open??.62)?0:.72;
   for(let a=0;a<3;a++){const mid=(at[i*3+a]+at[i*3+3+a]+at[i*3+6+a])/3;for(let b=0;b<3;b++)at[(i+b)*3+a]=mid+(at[(i+b)*3+a]-mid)*k}
   for(let q=0;q<9;q++)pig[i*3+q]*=plan.shade??.45;
  }
  for(const [k,size] of names){
   const from=k==='pigment'?pig:g.attributes[k].array,out=new Float32Array(p.count*size+n*size);out.set(from.subarray(0,p.count*size));out.set(add[k],p.count*size);
   next.setAttribute(k,new Float32BufferAttribute(out,size));
  }
  next.computeBoundingSphere();const old=o.geometry;if(old.boundingBox)next.computeBoundingBox();o.geometry=next;old.dispose();
 });
}
// Clipped beds belong to the floor, whose corners the game keeps count of, so
// their leaves are laid over them as a piece of their own.
export function hedge(floor,paint,clear,plan){
 const g=floor?.geometry;if(!g||g.index)return;
 const {position:p,pigment:c,surface:s}=g.attributes,list=[];
 for(let i=0;i<p.count;i+=3){
  if(Math.abs(s.getX(i)-2)>.1)continue;
  const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  if(clear(x,z)>.10)list.push(i);
 }
 if(list.length<20)return;
 const small=mobileDisplay(),more=leafify(p.array,c.array,list,rng(4409),{...plan,density:small?300:950,most:small?7000:42000,size:.066,narrow:.44,droop:.2,gain:1.15}),n=more.pos.length/3,next=new BufferGeometry();
 for(const [k,a,size] of [['position',more.pos,3],['normal',more.norm,3],['pigment',more.col,3],['surface',new Array(n).fill(2),1],['uv',more.uv,2]])next.setAttribute(k,new Float32BufferAttribute(a,size));
 const o=new Mesh(next,paint);o.name='Diorama · Clipped beds';o.castShadow=o.receiveShadow=true;floor.add(o);return o;
}
// Every painted flame and lantern pane becomes a light source.
export function lights(root,most){
 const heap=new Map();root.updateMatrixWorld(true);
 root.traverse(o=>{
  const g=o.isMesh&&!o.isInstancedMesh&&o.geometry;if(!g||!g.attributes.surface||!g.attributes.pigment)return;
  const {position:p,pigment:c,surface:s}=g.attributes,m=o.matrixWorld.elements,index=g.index,n=index?index.count:p.count,at=i=>index?index.getX(i):i;
  for(let i=0;i<n;i+=3){
   const a=at(i);if(Math.abs(s.getX(a)-3)>.1||c.getX(a)<.55||c.getX(a)<c.getZ(a)*1.5)continue;
   const v=[a,at(i+1),at(i+2)].map(q=>{const x=p.getX(q),y=p.getY(q),z=p.getZ(q);return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]});
   const e=v[1].map((q,k)=>q-v[0][k]),f=v[2].map((q,k)=>q-v[0][k]),w=Math.hypot(e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0])/2;
   const mid=[0,1,2].map(k=>(v[0][k]+v[1][k]+v[2][k])/3),key=mid.map(q=>Math.round(q/.9)).join();
   const h=heap.get(key)||{w:0,p:[0,0,0]};h.w+=w;for(let k=0;k<3;k++)h.p[k]+=mid[k]*w;heap.set(key,h);
  }
 });
 const all=[...heap.values()].filter(h=>h.w>.004).map(h=>({p:h.p.map(v=>v/h.w),w:h.w})).sort((a,b)=>b.w-a.w),out=[];
 for(const h of all){if(out.length>=most)break;if(out.every(o=>Math.hypot(...o.p.map((v,k)=>v-h.p[k]))>1.05))out.push(h)}
 return out;
}
