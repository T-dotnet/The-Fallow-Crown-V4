// Rounds what should be round and leaves the rest alone. A batch is split
// into its separate pieces; turned and curved ones go through the game's own
// curved subdivision, while boxes, planks and slabs keep their triangles.
import {BufferGeometry,Float32BufferAttribute,DynamicDrawUsage} from '../../../shrine/vendor/three.module.min.js';
import {refineGeometry} from '../../scene/refine.mjs';
const names=[['position',3],['normal',3],['pigment',3],['surface',1],['uv',2]];
const eligible=o=>o.isMesh&&!o.isInstancedMesh&&names.every(([k])=>o.geometry.attributes[k])&&
 ['position','normal','pigment','surface'].every(k=>o.geometry.attributes[k].usage!==DynamicDrawUsage)&&!Object.keys(o.geometry.morphAttributes).length;
function split(geometry,crease){
 const {position:p}=geometry.attributes,index=geometry.index,corners=index?index.count:p.count,at=i=>index?index.getX(i):i;
 const ids=new Map(),vert=new Int32Array(corners),parent=[];
 const find=i=>{while(parent[i]!==i)i=parent[i]=parent[parent[i]];return i};
 for(let i=0;i<corners;i++){
  const v=at(i),key=Math.round(p.getX(v)*5e4)+'_'+Math.round(p.getY(v)*5e4)+'_'+Math.round(p.getZ(v)*5e4);
  let id=ids.get(key);if(id===undefined){id=parent.length;ids.set(key,id);parent.push(id)}
  vert[i]=id;
 }
 const count=corners/3,face=new Float32Array(corners);
 for(let f=0;f<count;f++){
  const [a,b,c]=[0,1,2].map(k=>vert[f*3+k]);parent[find(a)]=find(b);parent[find(b)]=find(c);
  const [i,j,k]=[0,1,2].map(q=>at(f*3+q));
  const ux=p.getX(j)-p.getX(i),uy=p.getY(j)-p.getY(i),uz=p.getZ(j)-p.getZ(i),vx=p.getX(k)-p.getX(i),vy=p.getY(k)-p.getY(i),vz=p.getZ(k)-p.getZ(i);
  const n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],l=Math.hypot(...n)||1;
  for(let q=0;q<3;q++)face[f*3+q]=n[q]/l;
 }
 const edges=new Map(),bent=new Map(),hard=Math.cos(crease*Math.PI/180),size=parent.length;
 for(let f=0;f<count;f++)for(let k=0;k<3;k++){
  const a=vert[f*3+k],b=vert[f*3+(k+1)%3],key=Math.min(a,b)*size+Math.max(a,b),g=edges.get(key);
  if(g===undefined){edges.set(key,f);continue}
  const d=face[f*3]*face[g*3]+face[f*3+1]*face[g*3+1]+face[f*3+2]*face[g*3+2];
  if(d>hard&&d<.9962)bent.set(find(a),(bent.get(find(a))||0)+1);
 }
 const round=[],flat=[];
 for(let f=0;f<count;f++)((bent.get(find(vert[f*3]))||0)>=5?round:flat).push(at(f*3),at(f*3+1),at(f*3+2));
 return {round,flat};
}
function pick(source,list,extra){
 const g=new BufferGeometry();
 for(const [name,n] of names){
  const from=source.attributes[name],add=extra?.attributes[name],out=new Float32Array(list.length*n+(add?add.count*n:0));
  for(let i=0;i<list.length;i++)for(let k=0;k<n;k++)out[i*n+k]=from.getComponent(list[i],k);
  if(add)for(let i=0;i<add.count;i++)for(let k=0;k<n;k++)out[(list.length+i)*n+k]=add.getComponent(i,k);
  g.setAttribute(name,new Float32BufferAttribute(out,n));
 }
 return g;
}
export function round(root,{level=2,crease=38,gem=crease,only=()=>true}={}){
 root.traverse(o=>{
  if(!eligible(o)||!only(o))return;
  const old=o.geometry,parts=split(old,crease);
  if(!parts.round.length)return;
  const rough=pick(old,parts.round),fine=refineGeometry(rough,{level,crease,gem});
  const next=pick(old,parts.flat,fine);next.computeBoundingSphere();
  if(old.boundingBox)next.computeBoundingBox();
  o.geometry=next;old.dispose();
 });
}
