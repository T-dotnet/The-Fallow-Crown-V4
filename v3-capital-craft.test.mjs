import test from 'node:test';
import assert from 'node:assert/strict';
import {Ray,Vector3,Triangle} from './dist/shrine/vendor/three.module.min.js';
import {Forge,GLAZE,GLOW,METAL} from './dist/shrine/forge.mjs';
import {cupola as valley,gildRibs} from './dist/v3/valleys/gilding.mjs';
import {cupola as capital} from './dist/v3/capital/goldsmith.mjs';
import {cupola as dam} from './dist/v3/finale/craft.mjs';
import {terraces} from './dist/v3/capital/terraces.mjs';
import {lastkey} from './dist/v3/capital/bridge.mjs';
import {board} from './dist/varda/maps.mjs';

const point=(m,k)=>new Vector3().fromArray(m.pos,3*k);

function faces(m){
 const triangles=[];
 for(let i=0;i<m.tags.length;i+=3){
  const face=new Triangle(point(m,i),point(m,i+1),point(m,i+2));
  assert.ok(face.getArea()>1e-12,'empty facet at '+i);
  const normal=face.getNormal(new Vector3());
  for(let k=i;k<i+3;k++)assert.ok(normal.dot(new Vector3().fromArray(m.norm,k*3))>0,'reversed facet at '+i);
  triangles.push({face,type:m.tags[i]});
 }
 return triangles;
}

// Geometry cost is measured before shadow and reflection passes. Check the
// outline and mounted cross as well as the cost of the small roof variant.
test('Cupolas keep their distinct spires with lower geometry costs',()=>{
 const cases=[
  [capital,[.29,'095349',false],560,2.248],
  [capital,[.29,'095349',true],380,2.248],
  [capital,[.747,'095349',false],830,2.248],
  [capital,[.747,'095349',true],620,2.248],
  [valley,[.226,'095349',10,false],600,2.47],
  [valley,[.624,'095349',20,true],990,2.43],
  [dam,[1.061,'095349'],440,2.333]
 ];
 for(const [build,args,budget,top] of cases){
  const m=new Forge();
  build(m,[0,0,0],...args);
  const count=faces(m).length;
  assert.ok(count<budget,count+' facets for radius '+args[0]);
  const ys=m.pos.filter((_,i)=>i%3===1);
  assert.ok(Math.abs(Math.max(...ys)/args[0]-top)<.008,'spire on '+args[0]);
 }
});

function occluded(ray,triangles){
 const hit=new Vector3();
 return triangles.some(({face:t})=>ray.intersectTriangle(t.a,t.b,t.c,false,hit)&&hit.distanceTo(ray.origin)>1e-6);
}

test('The gilt ribs sit on both roof slopes and never run beneath the painted panels',()=>{
 for(const [n,stride] of [[10,1],[16,2],[20,1]]){
  const m=new Forge(),shell=m.lathe([0,0,0],[[0,.77],[.5,1],[.93,.72],[1.5,.07]],'095349',GLAZE,n);
  const metal=new Forge();
  gildRibs(metal,shell,.022,.029,()=>'f4ba56',stride);
  const roof=faces(m),ribs=faces(metal);
  assert.equal(ribs.length,(4*(shell.length-1)+2)*n/stride);
  for(const {face} of ribs){
   const p=face.getMidpoint(new Vector3());
   if(p.y<.001||p.y>1.499)continue;
   const ray=new Ray(p,new Vector3(p.x,0,p.z).normalize());
   assert.ok(!occluded(ray,roof),'buried seam on a '+n+' sided roof');
  }
 }
});

test('Raised lozenges and soldered edges stay visible across the wide shoulder of the Varda dome',()=>{
 const m=new Forge();
 capital(m,[0,0,0],1,'095349',false);
 const all=faces(m),shell=all.filter(t=>t.type===GLAZE);
 let checked=0;
 for(const {face,type} of all){
  if(type!==METAL)continue;
  const p=face.getMidpoint(new Vector3());
  if(p.y<.29||p.y>.80)continue;
  const ray=new Ray(p,new Vector3(p.x,0,p.z).normalize());
  assert.ok(!occluded(ray,shell),'gilding below enamel at '+p.toArray());
  checked++;
 }
 assert.ok(checked>50);
});

test('The couriers’ short lancets stay underneath the arch and clear of the playable tread',()=>{
 for(const coarse of [false,true]){
  const height=.76;
  const board={id:'courier',width:13,cells:[{id:'D7',kind:'stone',y:height,p:[0,height,0]}],bridges:[],near(){},cell(){}};
  const land={floor:{geometry:{attributes:{position:{count:0},pigment:{}}}}};
  const m=new Forge();
  terraces({board,land,coarse,make(parent,name,at,build){build(m)}});
  const wall=faces(m),frames=wall.filter(t=>t.type!==GLOW);
  let cnt=0;
  for(const {face,type} of wall)for(const p of [face.a,face.b,face.c]){
   assert.ok(p.y<=height-.14,'ornament above pavement');
   if(type!==GLOW||p.z<.56)continue;
   const ray=new Ray(p,new Vector3(0,0,1));
   assert.ok(!occluded(ray,frames),'a light pierces its frame at '+p.toArray());
   cnt++;
  }
  assert.ok(cnt>=18);
 }
});

test('The lit panes follow the two tapered octagonal towers at the Last Key',()=>{
 for(const coarse of [false,true]){
  const choir=new Forge();
  lastkey({coarse,board:board('lastkey'),move(){},site:()=>({rotation:{}}),
   make(g,name,p,build){if(name==='Choir stalls')build(choir)}});
  const seen=new Set();
  for(let i=0;i<choir.tags.length;i++){
   if(choir.tags[i]!==GLOW)continue;
   const {x,y,z}=point(choir,i);
   if(y<2.731||y>4.723)continue;
   const dx=x-Math.sign(x)*1.719,index=Math.round(Math.atan2(dx,z)*4/Math.PI);
   const angle=index*Math.PI/4;
   const depth=dx*Math.sin(angle)+z*Math.cos(angle);
   const surface=(.721-(y-2.731)*.087/1.992)*Math.cos(Math.PI/8);
   assert.ok(depth-surface>.019&&depth-surface<.033,'unseated pane at '+[x,y,z]);
   seen.add(Math.sign(x)+' '+((index+8)%8));
  }
  assert.equal(seen.size,16);
 }
});
