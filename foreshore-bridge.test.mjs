import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BackSide,DoubleSide,MeshBasicMaterial,OrthographicCamera,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {group,TAU,sin,cos,smooth} from './dist/shrine/forge.mjs';
import {build,board} from './dist/shrine/foreshore-bridge.mjs';

const cells=new Map(board.cells.map(({id,p})=>[id,p]));
const starts=[...Object.values(board.spawn),...board.evacuees];
const goals=[...board.controls,board.exit];
function reachable(start,avoid=[]){
 const seen=new Set([start]);
 for(const id of seen){
  const [x,y,z]=cells.get(id);
  for(const [next,[a,b,c]] of cells){
   if(Math.abs(x-a)+Math.abs(z-c)!==1||avoid.includes(next))continue;
   assert.ok(Math.abs(y-b)<=.7,id+' to '+next);
   seen.add(next);
  }
 }
 return seen;
}
test('Both patients can reach the west chapel without entering the two-wide charge',()=>{
 assert.equal(cells.size,117);
 assert.equal(new Set([...starts,...goals]).size,starts.length+goals.length);
 for(const id of [...starts,...goals,...board.charge])assert.ok(cells.has(id),id);
 assert.equal(reachable(board.spawn.mara).size,cells.size);
 for(const id of board.evacuees)assert.ok(reachable(id,board.charge).has(board.exit));
 for(const id of board.controls)assert.ok(reachable(board.spawn.mara,board.charge).has(id));
 const [x,,z]=cells.get(board.spawn.boss);
 assert.equal(board.charge.length,8);
 for(const [i,id] of board.charge.entries()){
  const [a,,c]=cells.get(id);
  assert.equal(a,x+(i%2)-1);
  assert.equal(c,z+1+Math.floor(i/2));
 }
});

const u={};
for(const name of ['horizon','deepTint','shoalTint','flame','eye'])u[name]={value:new Vector3()};
for(const name of ['climate','sea','beacon','grain','night','veil','tide','viewport','atlas','mirror'])u[name]={value:0};
const art={solids:group(),hidden:group(),actors:group(),paint:new MeshBasicMaterial({side:DoubleSide}),u};
const scene=build(art);
const get=name=>art.solids.getObjectByName(name);

test('The bridge and storm have finite vertices and fit the theatre budget',()=>{
 let faces=0;
 for(const layer of [art.solids,art.hidden])layer.traverse(obj=>{
  if(!obj.geometry)return;
  const g=obj.geometry;
  assert.ok(g.attributes.position.array.every(Number.isFinite),obj.name);
  faces+=(g.index?.count||g.attributes.position.count)/3;
 });
 assert.ok(faces<350000,faces+' faces');
});

test('Both wings of the storm clear the frame through a wide turn and a side pan',async t=>{
 globalThis.document={documentElement:{dataset:{encounter:'varda',campaign:'true',edition:'v3'}}};
 globalThis.location={search:'?battle=lastkey'};
 t.after(()=>{delete globalThis.document;delete globalThis.location});
 const {frameCourt,homeAngle,panCourt}=await import('./dist/v2/framing.mjs');
 assert.equal((await import('./dist/v2/edition.mjs')).mapId,'lastkey');
 const sky=scene.backdrop.getObjectByName('Feast of Rain');
 sky.updateWorldMatrix(true,false);
 assert.equal(sky.material.side,BackSide);
 assert.equal(sky.frustumCulled,false);
 // Read the shader's margins and flare angles. Project the generated
 // polygon, including turns where the tangent falls between two samples.
 const source=sky.material.vertexShader.replace(/\s/g,'');
 assert.ok(source.includes('right=screen.x-viewMatrix[3].x;'));
 const [,pad]=source.match(/need=1\.\/projectionMatrix\[0\]\[0\]\+abs\(viewMatrix\[3\]\.x\)\+([\d.]+);/).map(Number);
 assert.ok(source.includes('screen.x+=sign(right)*max(0.,need-radius)*smoothstep('));
 const [,start,end]=source.match(/smoothstep\(([\d.]+),([\d.]+),abs\(right\)\/radius\);/).map(Number);
 const [,top]=source.match(/screen\.y=max\(screen\.y,1\.\/projectionMatrix\[1\]\[1\]\+([\d.]+)\);/).map(Number);
 assert.ok(source.includes('gl_Position=projectionMatrix*screen;'));
 const ring=sky.geometry.attributes.position,n=sky.geometry.parameters.radialSegments;
 const angles=[...Array.from({length:16},(_,i)=>homeAngle+TAU*i/16),TAU/(2*n),Math.PI+TAU/(2*n)];
 let bareLeft=0,bareRight=0,bareTop=0;
 for(const size of [[704,440],[940,390],[1280,800],[390,844]]){
  const [w,h]=size;
  for(const yaw of angles)for(const pan of [0,-1,1]){
   const cam={yaw,x:0,z:0,zoom:pan?.72:1,tilt:pan?1:0};
   if(pan)panCourt(cam,size,{},pan*300,-pan*87);
   const {look,pitch,span}=frameCourt(w,h,cam);
   const half=span/2,high=half*h/w;
   const lens=new OrthographicCamera(-half,half,high,-high,.1,90);
   lens.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(27).add(new Vector3(...look));
   lens.lookAt(...look);lens.updateMatrixWorld();
   const view=lens.matrixWorldInverse,offset=view.elements[12],need=half+Math.abs(offset)+pad;
   let left=Infinity,right=-Infinity,previous=NaN,oldLeft=Infinity,oldRight=-Infinity;
   for(let i=0;i<=n;i++){
    const p=new Vector3().fromBufferAttribute(ring,i),radius=Math.hypot(p.x,p.z);
    p.applyMatrix4(sky.matrixWorld).applyMatrix4(view);
    const side=p.x-offset;
    oldLeft=Math.min(oldLeft,p.x);oldRight=Math.max(oldRight,p.x);
    const short=p.y<high;
    p.x+=Math.sign(side)*Math.max(0,need-radius)*smooth(start,end,Math.abs(side)/radius);
    p.y=Math.max(p.y,high+top);
    p.applyMatrix4(lens.projectionMatrix);
    // Only the inner, receding half of the cylinder survives BackSide.
    if(p.x<previous){
     left=Math.min(left,p.x);right=Math.max(right,previous);
     if(short)bareTop++;
     assert.ok(p.y>1+2/h&&Math.abs(p.z)<1);
    }
    previous=p.x;
   }
   if(oldLeft>-half)bareLeft++;
   if(oldRight<half)bareRight++;
   // Keep a full pixel of overdraw even at the most oblique tangent.
   assert.ok(left< -1-2/w&&right>1+2/w,[w,h,yaw,pan,left,right].join(' '));
  }
 }
 assert.ok(bareLeft&&bareRight&&bareTop,'exercise the gaps in the unexpanded cylinder');
});

test('The painted storm joins across the reverse view without a mip seam',()=>{
 const sky=scene.backdrop.getObjectByName('Feast of Rain');
 const ring=sky.geometry.attributes.position,n=sky.geometry.parameters.radialSegments;
 const source=sky.material.fragmentShader;
 const theta=i=>Math.atan2(ring.getX(i),-ring.getZ(i));
 const scale=Number(source.match(/band=vec2\(theta\*([\d.]+),/)[1]);
 const turns=[...source.matchAll(/band\*vec2\(([\d.]+),/g)].map(m=>Number(m[1]));
 assert.equal(turns.length,4);
 for(const count of turns){
  const delta=(theta(0)-theta(n))*scale*count;
  assert.ok(delta>.5&&Math.abs(delta-Math.round(delta))<1e-6,'cloud layer '+count);
 }
 // Both the repeating grain and the atlas need the short derivative.
 for(const axis of ['dx','dy'])assert.equal(source.split(axis+'.x-=floor('+axis+'.x+.5);').length-1,2);
});

test('Each royal key winds independently, holds, and resets after replay',()=>{
 scene.tick(0,board.view,false,{});
 const [left,right]=board.controls;
 const key=id=>get('Royal key '+id).rotation.z;
 const leftAtRest=key(left),rightAtRest=key(right);
 scene.tick(1,board.view,false,{action:'interact',targets:[left],progress:.48});
 const middle=key(left);
 assert.notEqual(middle,leftAtRest);
 assert.equal(key(right),rightAtRest);
 assert.ok(!get('Open lock '+left).visible);
 scene.tick(2,board.view,false,{done:[left]});
 const open=key(left);
 assert.notEqual(open,middle);
 assert.ok(get('Open lock '+left).visible);
 assert.ok(!get('Open lock '+right).visible);
 assert.ok(get('Chain and pin '+left).scale.y<1);
 scene.tick(9,board.view,true,{done:[left,right]});
 assert.equal(key(left),open);
 assert.ok(get('Open lock '+right).visible);
 const flag=get('Varda in the rain').geometry.attributes.position;
 const resting=flag.array.slice();
 scene.tick(32,board.view,true,{});
 assert.deepEqual(flag.array,resting);
 assert.equal(key(left),leftAtRest);
 assert.equal(key(right),rightAtRest);
 assert.equal(get('Chain and pin '+left).scale.y,1);
});

test('The roofs part for the reverse view and return without hiding the landings',()=>{
 const west=get('Chapel of the first rain'),east=get('Chapel of the living sovereign');
 for(const turn of [0,.5,1]){
  const view={...board.view,yaw:board.view.yaw+TAU*turn};
  scene.tick(1.63,view,false,{});
  assert.equal(west.visible,turn!==.5);
  assert.equal(east.visible,turn!==.5);
  assert.ok(get('West landing').visible&&get('East landing').visible);
  art.solids.updateMatrixWorld(true);
  const direction=new Vector3(sin(view.yaw)*cos(view.pitch),sin(view.pitch),cos(view.yaw)*cos(view.pitch));
  for(const id of [...starts,...goals]){
   const origin=new Vector3(...cells.get(id));
   origin.y+=.969;
   const ray=new Raycaster(origin,direction),hits=[];
   art.solids.traverseVisible(obj=>{if(obj.isMesh)obj.raycast(ray,hits)});
   assert.equal(hits.length,0,id+' hidden by '+hits[0]?.object.name);
  }
 }
});

test('The opening camera sees the charge and crank plates over the course of the turn',()=>{
 const {yaw,pitch}=board.view;
 const direction=new Vector3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
 for(const done of [[],board.controls]){
  scene.tick(2.4,board.view,false,{done});
  art.solids.updateMatrixWorld(true);
  for(const id of [...board.charge,...goals]){
   const origin=new Vector3(...cells.get(id));
   origin.y+=.046;
   const ray=new Raycaster(origin,direction),hits=[];
   art.solids.traverseVisible(obj=>{if(obj.isMesh)obj.raycast(ray,hits)});
   assert.equal(hits.length,0,id+' covered by '+hits[0]?.object.name);
  }
 }
});
