import test from 'node:test';
import assert from 'node:assert/strict';
import {group,sub,dot,PI} from './dist/shrine/forge.mjs';
import {axes} from './dist/shrine/director.mjs';
import {buildTown as reedmarket} from './dist/shrine/reedmarket.mjs';
import {buildTown as loafbridge} from './dist/shrine/loafbridge.mjs';
import {buildTown as arcade} from './dist/varda/town-island.mjs';
import {village} from './dist/lantern/village.mjs';
import {compose,doorway} from './dist/lantern/village-view.mjs';
import {people} from './dist/v3/settlements/river.mjs';
import {crossing,hinge,HIP,THIGH,SHIN,PELVIS} from './dist/v3/settlements/people.mjs';
import {directions,frameFor,settlement,ratio} from './dist/v3/settlements/districts.mjs';

const stage=()=>({solids:group(),actors:group(),hidden:group(),paint:{}});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b);
function objects(art){
 const all=[];
 for(const root of [art.solids,art.actors,art.hidden])root.traverse(o=>{if(o.geometry)all.push(o)});
 return all;
}
function validate(art){
 const draw=objects(art);
 let triangles=0;
 for(const mesh of draw){
  const {attributes,index}=mesh.geometry;
  triangles+=(index?.count||attributes.position.count)/3;
  for(const [key,attr] of Object.entries(attributes)){
   assert.equal(attr.count,attributes.position.count,mesh.name+' '+key);
   for(const value of attr.array)if(!Number.isFinite(value))assert.fail(mesh.name+' '+key);
  }
 }
 assert.ok(draw.length<=55,'Batch static detail and leave the actors independent');
 // Villagers are turned finely on desktop. Phones keep the plain count
 // (v4-townsfolk.test.mjs), so their scenes stay near 173,000.
 assert.ok(triangles<220000,'Keep the whole unculled scene within the mesh budget');
}
function rehearsal(art,scene){
 const cast=objects(art).filter(o=>o.name.endsWith('articulated carving'));
 assert.ok(cast.length>=6);
 for(const actor of cast){
  assert.equal(actor.parent.children.length,1);
  assert.ok(actor.geometry.attributes.position.count>1300);
 }
 function pose(time,reduce=false){
  scene.tick(time,scene.view,reduce);
  return cast.map(o=>{
   const {position,normal}=o.geometry.attributes;
   o.updateWorldMatrix(true,false);
   return {world:o.matrixWorld.toArray(),shape:position.array.slice(),light:normal.array.slice()};
  });
 }
 // Verify deformation in the local rig as well as root travel. The same
 // clock must always give the same joints, shading and deck transform.
 const start=pose(2.36),later=pose(4.327);
 for(let i=0;i<cast.length;i++)assert.notDeepEqual(start[i].shape,later[i].shape,cast[i].name);
 assert.deepEqual(pose(2.36),start);
 assert.deepEqual(pose(3.47,true),pose(96.451,true));
 validate(art);
}

test('Two-link joints preserve both lengths, and the feet stay planted on the steep mill bridge',()=>{
 const A=[-.07,.42,.017],B=[-.082,.086,.146];
 const H=hinge(A,B,[0,0,1],.206,.207);
 near(Math.hypot(...sub(A,H)),.206);
 near(Math.hypot(...sub(H,B)),.207);
 assert.ok(H[2]>.147);
 const path=x=>.718+1.231*Math.cos(PI*x/(2*2.759)),size=.768;
 const route=[-2.46,2.411,2.411,path];
 let prior,west=false,east=false,supported=0;
 for(let i=0;i<3800;i++){
  const {base:[x,y],feet,lift,yaw}=crossing(i*.01,route,size);
  const local=feet.map(([u,v,z])=>{
   assert.ok(Math.hypot(u-Math.sign(u)*PELVIS,HIP+.005+lift-v,z)<THIGH+SHIN);
   return [x+size*(Math.cos(yaw)*u+Math.sin(yaw)*z),y+size*(v-.058)];
  });
  assert.ok(x>=route[0]&&x<=route[1]);
  west||=x===route[0];east||=x===route[1];
  if(Math.abs(Math.cos(yaw))<1e-6){
   assert.ok(local.some(([a,b])=>Math.abs(path(a)-b)<1e-6));
   if(prior&&local.some(([a],i)=>Math.abs(a-prior[i][0])<1e-7))supported++;
  }
  if(prior)for(let j=0;j<2;j++){
   assert.ok(Math.hypot(local[j][0]-prior[j][0],local[j][1]-prior[j][1])<.018,'No foot snap on a turn');
  }
  prior=local;
 }
 assert.ok(west&&east&&supported>3100);
});

for(const [act,builder,names] of [
 [1,reedmarket,['The blossom boat','Balalaika at the Crooked Door','The market cat']],
 [2,loafbridge,['The star on the mill bridge','Baker at the embers','Iron runners of the miller’s sleigh']],
 [3,arcade,['Gilders’ wheel','Ferryman of the Arcade 2','The last star over the arcade']]
]){
 test('Act '+act+' retains the working shop cameras and introduces independent villagers',async()=>{
  const art=stage();
  // Only Candle Arcade replaces old static figures, leaving older
  // editions on their existing batches and original skiff geometry.
  let base;
  if(act===3){
   const classic=stage(),prior=arcade(classic);
   assert.equal(prior.skiffs,undefined);assert.equal(classic.actors.children.length,3);
   globalThis.document={documentElement:{dataset:{edition:'v3'}}};
   try{base=builder(art)}finally{delete globalThis.document}
   assert.equal(base.skiffs.length,2);
   assert.ok(art.solids.children[0].geometry.attributes.position.count<
    classic.solids.children[0].geometry.attributes.position.count);
  }else base=builder(art);
  await base.ready;
  const old=objects(art).map(o=>o.name);
  const scene=people(art,base,act);
  assert.equal(scene.anchors,base.anchors);assert.equal(scene.close,base.close);
  if(act===3){
   const vault=art.hidden.getObjectByName('Candle Arcade · the gilt river at vespers');
   assert.ok(vault.material.depthWrite);
   vault.geometry.computeBoundingBox();
   const {min,max}=vault.geometry.boundingBox;
   assert.ok(max.z < -18 && min.x < -21 && max.x > 21 && min.y===0 && max.y>16,
    'Only paint the far bank above the water and leave room for a phone pan');
   assert.equal(vault.material.uniforms.grain.value,null,'No additional texture allocation');
   assert.ok(objects(art).length<=30,'The new bridge and chapels share the original market mesh');
  }
  for(const name of names)assert.ok(art.solids.getObjectByName(name)||art.actors.getObjectByName(name),name);
  assert.ok(!old.includes(names[1]));
  rehearsal(art,scene);
 });
}

function registered(anchors,act){
 const sites=village(act).sites,marks=directions(anchors);
 assert.deepEqual(Object.keys(marks),sites.map(s=>s.id));
 const entries=sites.map(site=>({...site,...marks[site.id]}));
 for(const site of entries){
  assert.equal(doorway(entries,site.x,site.y),site.id);
  for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768],[1160,658],[2300,860]]){
   for(const z of [1,1.24,2.25]){
    const f=compose(w,h,ratio,z,site.x,site.y);
    const cam=frameFor(w,h,f.u,f.v,f.z),axis=axes(cam.yaw,cam.pitch);
    const offset=sub(anchors[site.id],cam.look);
    const x=w*.5+dot(offset,axis.right)*w/cam.span;
    const y=h*.5-dot(offset,axis.up)*w/cam.span;
    near(x,f.x+f.width*site.x);
    near(y,f.y+f.height*(site.y+.17));
    assert.equal(doorway(entries,(x-f.x)/f.width,(y-f.y)/f.height),site.id);
   }
  }
 }
 for(const x of [.13,.31,.5,.677,.894]){
  assert.equal(doorway(entries,x,.079),undefined);
  assert.equal(doorway(entries,x,.801),undefined);
 }
}
for(const [act,names,motion] of [
 [4,['The Red Chisel','Masons’ Market','Masons’ Guild','The last mould · angel of the stair','Zlata’s copper kiln'],
  ['The masons’ treadwheel','Last dressed stone of the day','Kiln · open flame']],
 [5,['The Copper Oar','Quayside Market','Harbour Watch','The ward and the eleven arches','Mill docks on piles'],
  ['The tide bell','Tide bell clapper','A catch of bream','The last grain barge','Pilgrims’ ferry']]
]){
 test('Act '+act+' registers five built thresholds through zoom, pan and portrait crop',()=>{
  const art=stage(),scene=settlement(art,String(act));
  registered(scene.anchors,act);
  for(const name of [...names,'The Jeweller','The Reliquary'])assert.ok(art.solids.getObjectByName(name),name);
  const clock=t=>{
   scene.tick(t);
   return motion.map(id=>{
    const mesh=art.actors.getObjectByName(id);assert.ok(mesh,id);
    mesh.updateMatrix();return mesh.matrix.toArray();
   });
  };
  const still=clock(2.36),walking=clock(5.374);
  for(let i=0;i<motion.length;i++)assert.notDeepEqual(still[i],walking[i],motion[i]);
  assert.deepEqual(still,clock(2.36));
  rehearsal(art,scene);
 });
}

// A renderer exercises the production lifecycle with the real geometry,
// without a browser or a WebGL dependency in the test runner.
function environment(t){
 const frames=new Map(),canvases=[];
 let next=0;
 const host=Object.assign(new EventTarget(),{hidden:false,createElement(){
  const canvas=Object.assign(new EventTarget(),{setAttribute(){},style:{},remove(){this.removed=true},
   getContext(){return this.lost?null:{isContextLost:()=>false}}});
  canvases.push(canvas);return canvas;
 }});
 const media=Object.assign(new EventTarget(),{matches:false});
 const request=fn=>{frames.set(++next,fn);return next};
 for(const [key,value] of Object.entries({
  window:new EventTarget(),document:host,location:new URL('https://example.test/'),
  requestAnimationFrame:request,cancelAnimationFrame:id=>frames.delete(id),matchMedia:()=>media
 })){
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>{if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]});
 }
 const tick=now=>{
  const batch=[...frames.values()];frames.clear();
  for(const fn of batch)fn(now);
 };
 const stageRoot=group(),paint={dispose(){}},draws=[],sizes=[];
 let released=0;
 const renderer=async canvas=>({
  solids:group(stageRoot),actors:group(stageRoot),hidden:group(stageRoot),stage:stageRoot,paint,
  draw:frame=>draws.push(frame),resize:(...size)=>sizes.push(size),
  gl:{dispose(){released++},getContext:()=>({isContextLost:()=>!!canvas.lost})}
 });
 return {host,frames,canvases,media,tick,renderer,draws,sizes,releases:()=>released};
}

test('A successful relief hands off after the first frame, pauses behind shops and restores the painting on context loss',async t=>{
 const {illuminate}=await import('./dist/v3/settlements/relief.mjs');
 const env=environment(t),dialog=new EventTarget(),abort=new AbortController();
 const root={dataset:{act:'5',edition:'2'},querySelector:()=>dialog};
 const surface={prepend(canvas){this.canvas=canvas}};
 const plate={style:{removeProperty(key){delete this[key]}}},marks=[];
 const mount=illuminate(root,surface,plate,abort.signal,p=>marks.push(p),env.renderer);
 assert.equal(plate.style.visibility,undefined);
 env.tick(20);
 const viewer=await mount;
 assert.equal(env.canvases.length,1);
 assert.equal(root.dataset.relief,undefined);
 const overview=compose(1160,658,ratio);
 viewer.move(1160,658,overview);
 assert.equal(plate.style.visibility,undefined);
 env.tick(92);
 assert.equal(plate.style.visibility,'hidden');assert.equal(surface.canvas.style.visibility,'visible');
 assert.equal(root.dataset.relief,'ready');assert.equal(env.sizes.at(-1)[3],'high');
 assert.equal(Object.keys(marks[0]).length,5);
 const before=env.draws[0].span;
 viewer.move(1160,658,compose(1160,658,ratio,2));
 env.tick(138);
 near(env.draws.at(-1).span*2,before);
 dialog.open=true;
 env.tick(233);
 assert.equal(env.frames.size,0);
 dialog.open=false;dialog.dispatchEvent(new Event('close'));
 env.tick(314);
 assert.equal(env.draws.length,3);
 env.media.matches=true;env.media.dispatchEvent(new Event('change'));
 env.tick(481);
 assert.equal(env.frames.size,0);assert.equal(env.draws.at(-1).time,2.36);
 viewer.move(390,844,compose(390,844,ratio));
 env.tick(529);
 assert.deepEqual(env.sizes.at(-1).slice(0,2),[390,844]);
 assert.equal(env.draws.at(-1).time,2.36);
 surface.canvas.lost=true;surface.canvas.dispatchEvent(new Event('webglcontextlost'));
 assert.equal(env.releases(),1);assert.equal(surface.canvas.removed,true);
 assert.equal(plate.style.visibility,undefined);assert.equal(root.dataset.relief,undefined);
 assert.equal(marks.at(-1),null);
 abort.abort();viewer.move(390,844,overview);
 assert.equal(env.frames.size,0);assert.equal(env.releases(),1);
});

test('A missing context, failed texture or abandoned trip keeps the original painted doors',async t=>{
 const {illuminate}=await import('./dist/v3/settlements/relief.mjs');
 const env=environment(t),abort=new AbortController();
 const root={dataset:{act:'4',edition:'2'}},surface={prepend:()=>assert.fail('stale canvas mounted')},plate={style:{}};
 const begin=renderer=>illuminate(root,surface,plate,abort.signal,()=>assert.fail('stale signs'),renderer);
 let promise=begin(env.renderer);
 env.canvases.at(-1).lost=true;env.tick(100);
 assert.equal(await promise,undefined);
 promise=begin(async()=>{throw new Error('texture unavailable')});
 env.tick(220);
 await assert.rejects(promise,/texture unavailable/);
 let complete;
 promise=begin(canvas=>new Promise(resolve=>{complete=()=>resolve(env.renderer(canvas))}));
 env.tick(330);await Promise.resolve();
 abort.abort();complete();
 assert.equal(await promise,undefined);
 assert.equal(env.releases(),1);assert.equal(env.frames.size,0);
 assert.equal(plate.style.visibility,undefined);assert.equal(root.dataset.relief,undefined);
});
