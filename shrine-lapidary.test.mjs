import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MOSAIC,group} from './dist/shrine/forge.mjs';
import {buildIsland,fittingRoom} from './dist/shrine/island.mjs';
import {causeway,point,stairs} from './dist/shrine/glassfen-board.mjs';

const solids=group(),island=buildIsland({solids});

test('Glassfen keeps all carved details in the five independently culled batches',()=>{
 assert.deepEqual(Object.keys(island),['floor','arch','tree','decor','bell']);
 assert.equal(solids.children.length,5);
 for(const [name,mesh] of Object.entries(island)){
  assert.equal(mesh.parent,solids);
  assert.equal(mesh.children.length,0);
  const a=mesh.geometry.attributes;
  const n=a.position.count;
  assert.ok(n>0&&n%3===0);
  for(const [key,attribute] of Object.entries(a)){
   assert.equal(attribute.count,n);
   const v=attribute.array;
   for(let i=0;i<v.length;i++)if(!Number.isFinite(v[i]))assert.fail(name+' has an invalid '+key);
  }
  const p=a.position.array,s=a.surface.array;
  for(let i=0;i<n;i+=3){
   if(s[i]!==s[i+1]||s[i]!==s[i+2])assert.fail(name+' interpolates two material IDs');
   const j=i*3;
   const x=p[j+3]-p[j],y=p[j+4]-p[j+1],z=p[j+5]-p[j+2];
   const u=p[j+6]-p[j],v=p[j+7]-p[j+1],w=p[j+8]-p[j+2];
   if((y*w-z*v)**2+(z*u-x*w)**2+(x*v-y*u)**2<1e-20)
    assert.fail(name+' has a collapsed triangle at vertex '+i);
  }
 }
});

test('The fitting room and the sanctuary keep the same unbroken queen mosaic',()=>{
 function icon(mesh){
  const {position:p,surface:s,uv}=mesh.geometry.attributes;
  const data=[];
  for(let i=0;i<p.count;i++)if(s.getX(i)===MOSAIC)
   data.push([p.getX(i),p.getY(i),p.getZ(i),uv.getX(i),uv.getY(i)]);
  return data;
 }
 const apse=icon(island.arch);
 assert.deepEqual(icon(fittingRoom({})),apse);
 // The arch is a semicircle and the bottom panel carries the full width.
 assert.ok(apse.length>6);
 assert.deepEqual(apse.slice(-6).map(v=>v[3]),[0,1,1,0,1,0]);
 assert.ok(Math.max(...apse.map(v=>v[4]))>.969);
 for(const [x,,z] of apse)assert.ok(Math.abs((x-2.6)*Math.sin(-.41)+(z+3.95)*Math.cos(.41))<1e-6);
});

function floorAt(x,z){
 const p=island.floor.geometry.attributes.position.array;
 let top=-Infinity;
 for(let i=0;i<p.length;i+=9){
  const a=p[i],b=p[i+2],dx=x-a,dz=z-b;
  const u=p[i+3]-a,v=p[i+5]-b,w=p[i+6]-a,h=p[i+8]-b;
  const d=u*h-v*w;
  if(Math.abs(d)<1e-9)continue;
  const k=(dx*h-dz*w)/d,l=(dz*u-dx*v)/d;
  if(k<0||l<0||k+l>1)continue;
  top=Math.max(top,p[i+1]*(1-k-l)+p[i+4]*k+p[i+7]*l);
 }
 return top;
}

test('Each causeway cell still has timber at the old foot height, clear of the ropes',()=>{
 for(const id of causeway){
  const [x,y,z]=point(id);
  // One sample at the cell centre and one on either side of the walking line.
  const tops=[-.23,0,.23].map(offset=>floorAt(x,z+offset));
  for(const top of tops)assert.ok(top-y>.029&&top-y<.061,id+' deck height '+top);
 }
});

test('Every stair flight leaves its low landing clear under both boots',()=>{
 for(const [low,high] of stairs){
  const [x,y,z]=point(low),[X,Y,Z]=point(high),dx=X-x,dz=Z-z;
  const count=Y-y>.55?6:4;
  for(const side of [-.126,.126]){
   const at=t=>floorAt(x+dx*t+dz*side,z+dz*t-dx*side);
   assert.ok(Math.abs(at(.026)-y)<.005,low+' landing');
   // Walk the actual visible treads, including the last one before the lip.
   for(let i=1;i<count;i++){
    const top=at(.49-(count-i-.5)*.52/count);
    assert.ok(Math.abs(top-y-(Y-y)*i/count)<.005,low+' to '+high+' tread '+i);
   }
  }
 }
});
