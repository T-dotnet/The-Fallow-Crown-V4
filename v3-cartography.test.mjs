import test from 'node:test';
import assert from 'node:assert/strict';
import {illuminations} from './dist/shrine/cartography.mjs';

// Follow the real cloud masks and first victory reveal without allocating
// bitmap storage. Count backing changes separately from CSS camera moves.
function atlas(t,{third=true,memory,ratio=3,width=390}={}){
 const canvases=[],sizes=[];
 let plate,frame,map;
 t.after(()=>map?.hide());
 const gradient=()=>({addColorStop(){}});
 function canvas(){
  const node={style:{},setAttribute(){},getContext:()=>ctx,
   get width(){return this.w},set width(value){this.w=value;sizes.push(value)},
   get height(){return this.h},set height(value){this.h=value;sizes.push(value)}};
  const ctx=new Proxy({canvas:node,createLinearGradient:gradient,createRadialGradient:gradient,
   createImageData:()=>({data:new Uint8ClampedArray(4)}),
   isPointInPath:()=>false,
   drawImage(source){assert.ok(source.width>0&&source.height>0,'drawing a released canvas')},
   setTransform(x,b,c,y){node.transform=[x,y]}},
   {get:(target,key)=>target[key]??noop});
  canvases.push(node);return node;
 }
 function noop(){}
 class Path2D{moveTo(){}lineTo(){}}
 const document={documentElement:{dataset:{campaign:String(third)}},
  createElement:canvas,addEventListener(){}};
 const env={document,Path2D,navigator:{deviceMemory:memory},window:{devicePixelRatio:ratio},innerWidth:width,
  requestAnimationFrame(fn){frame=fn;return 1},cancelAnimationFrame(){frame=null}};
 for(const [key,value] of Object.entries(env)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 map=illuminations({append(node){plate=node}});
 const place=(quality='auto',scale=1,reveal='')=>map.place(-400*scale,-120*scale,1672*scale,941*scale,
  {quality,selected:'ford',cleared:['glassfen'],reveal,reduce:!reveal});
 return {plate,place,sizes,map,canvases,live:()=>canvases.filter(c=>c.width>160),
  tick(ms){const fn=frame;frame=null;fn(ms)}};
}

test('V3 Auto keeps Ford clouds and gold lines sharp on a 3× phone without reallocating while zooming',t=>{
 const {place,plate,sizes,live,canvases}=atlas(t);
 place();
 assert.deepEqual([plate.width,plate.height],[2090,1176]);
 assert.equal(live().length,2,'only the route and masked bank persist');
 for(const canvas of live()){
  assert.equal(canvas.width,plate.width);
  assert.equal(canvas.height,plate.height);
  assert.ok(canvas.width*canvas.height<=2600000);
  assert.deepEqual(canvas.transform,[plate.width/1672,plate.height/941]);
 }
 const changes=sizes.length,count=canvases.length;
 for(const scale of [.24,.54,.87,1.2,3.2,.5])place('auto',scale);
 assert.equal(canvases.length,count);assert.equal(sizes.length,changes);
 assert.equal(plate.style.width,'836px');
 assert.equal(plate.style.transform,'translate3d(-200px,-60px,0)');
 globalThis.innerWidth=844;place();
 assert.equal(sizes.length,changes,'a wider view stays within the same budget');
});

test('The Glassfen victory lift releases both temporary canvases on completion or exit',t=>{
 const {place,live,tick,map}=atlas(t);
 place('auto',.54,'ford');
 assert.equal(live().length,4);
 for(let i=1;i<=18;i++)tick(100*i);
 assert.equal(live().length,2);
 map.hide();place('auto',.54,'ford');
 assert.equal(live().length,4);
 map.hide();assert.equal(live().length,2);
});

test('The previous cloud bank survives its handoff to the reveal, then retires on a density change',t=>{
 const {map,place,plate,live,tick}=atlas(t);
 map.place(0,0,390,219,{quality:'auto',selected:'glassfen',cleared:[]});
 const prior=live().find(canvas=>canvas!==plate);
 place('auto',.54,'ford');tick(100);
 assert.ok(live().includes(prior));assert.equal(live().length,4);
 window.devicePixelRatio=2;place('auto',.54,'ford');tick(200);
 assert.equal(prior.width,0);assert.equal(live().length,2);
 assert.ok(live().every(c=>c.width===plate.width&&c.height===plate.height));
});

for(const [label,options] of [['earlier campaigns',{third:false}],['limited-memory devices',{memory:2}]]){
 test('Auto retains its smaller cloud canvas on '+label,t=>{
  const {plate,place}=atlas(t,options);
  place();assert.deepEqual([plate.width,plate.height],[1170,658]);
 });
}

test('V3 retains explicit Low and High settings and adjusts to a screen density change',t=>{
 const {plate,place}=atlas(t,{width:844});
 place('low');assert.deepEqual([plate.width,plate.height],[1672,941]);
 place('high');assert.deepEqual([plate.width,plate.height],[2759,1553]);
 place();assert.deepEqual([plate.width,plate.height],[2090,1176]);
 window.devicePixelRatio=1;place();
 assert.deepEqual([plate.width,plate.height],[1672,941]);
});
