import test from 'node:test';
import assert from 'node:assert/strict';
import {battleResolution} from './dist/v2/battle-resolution.mjs';
import {battleSettings,toggleSetting,viewSettings} from './dist/v2/preferences.mjs';
import {mobileDisplay,rasterSize,surfaceDetail} from './dist/shrine/resolution.mjs';
import {prefKey} from './dist/shrine/vault.mjs';

const input=(...queries)=>query=>({matches:queries.includes(query)});
const coarse='(pointer:coarse)',fine='(any-pointer:fine)',hover='(any-hover:hover)';
function mock(t,name,value){
 const previous=Object.getOwnPropertyDescriptor(globalThis,name);
 Object.defineProperty(globalThis,name,{value,configurable:true,writable:true});
 t.after(()=>previous?Object.defineProperty(globalThis,name,previous):delete globalThis[name]);
}

test('Mobile pixel limits follow phones and tablets, including those with trackpads',()=>{
 const device=(navigator,...queries)=>mobileDisplay({navigator,matchMedia:input(...queries)});
 assert.equal(mobileDisplay({}),false);
 assert.equal(device({},coarse),true);
 assert.equal(device({platform:'MacIntel',maxTouchPoints:5},fine,hover),true);
 assert.equal(device({userAgent:'Linux Android 13'},fine,hover),true);
 assert.equal(device({userAgentData:{mobile:true}},fine,hover),true);
 assert.equal(device({platform:'Win32',maxTouchPoints:10},coarse,fine,hover),false);
 assert.equal(device({platform:'MacIntel',maxTouchPoints:0},fine,hover),false);
});

test('V2 and both Varda editions agree with the title and retain independent player choices',t=>{
 const saved=new Map();
 mock(t,'localStorage',{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)});
 mock(t,'navigator',{});
 mock(t,'matchMedia',input(coarse,fine,hover));
 for(const edition of ['1','2']){
  assert.equal(battleSettings(edition).quality,'high');
  assert.equal(viewSettings(edition).quality,'high');
 }
 globalThis.matchMedia=input(coarse);
 for(const edition of ['1','2']){
  assert.equal(battleSettings(edition).quality,'auto');
  assert.equal(viewSettings(edition).quality,'auto');
 }
 assert.equal(saved.size,0);
 saved.set(prefKey,JSON.stringify({quality:'low',sound:true,other:17}));
 const v1=battleSettings('1'),v2=battleSettings();
 assert.equal(v1.quality,'low');
 assert.equal(toggleSetting(v2,'quality'),true);
 assert.equal(v2.quality,'high');
 assert.equal(toggleSetting(v1,'quality','1'),true);
 assert.deepEqual(JSON.parse(saved.get(prefKey)),{quality:'auto',sound:true,other:17});
 globalThis.matchMedia=input(fine,hover);
 assert.equal(battleSettings('1').quality,'auto');
 assert.equal(battleSettings('2').quality,'high');
 assert.equal(viewSettings('1').quality,'auto');
});

// Drive the same draw / skipped-refresh sequence that V2 sends to the
// controller. The adapter runs the actual renderer's raster calculator.
function stage(w,h,mode,{ratio=1,coarse=false,limit}={}){
 const sizes=[];
 const display=battleResolution((width,height,scale,quality)=>{
  const raster=rasterSize(width,height,{ratio,coarse,mode:quality,scale,limit});
  sizes.push({...raster,width,height,scale,tier:surfaceDetail(raster,coarse)});
 });
 display.resize(w,h,mode);
 let now=0;
 function run(count,ms,{idle=0,paused=false}={}){
  for(let i=0;i<count;i++){
   display.frame(now,paused);
   display.rendered(now);
   now+=ms;
   display.frame(now,paused);
   for(let j=0;j<idle;j++)display.frame(now+=ms,paused);
  }
 }
 return {display,sizes,run,latest:()=>sizes.at(-1)};
}

test('High holds HD, Retina, native 4K and 5K with the dense engraving even through stalls',()=>{
 for(const [w,h,ratio,x,y,tier] of [
  [1920,1080,1,1920,1080,1],[1728,1117,2,3456,2234,2],
  [1920,1080,2,3840,2160,2],[3840,2160,1,3840,2160,2],[2560,1440,2,5120,2880,2]
 ]){
  const {run,latest,sizes}=stage(w,h,'high',{ratio});
  run(120,151);
  const r=latest();
  assert.deepEqual([r.x,r.y,r.tier,r.mode,sizes.length],[x,y,tier,'high',1]);
 }
 const capped=stage(2560,1440,'high',{ratio:2,limit:3072}).latest();
 assert.deepEqual([capped.x,capped.y],[3072,1728]);
 const low=stage(2560,1440,'low',{ratio:2});
 low.run(42,160);
 assert.equal(low.sizes.length,1);
 assert.equal(low.latest().tier,0);
});

test('Auto preserves the extra phone relief and restores it during idle without counting skipped draws',()=>{
 const {run,sizes,latest}=stage(390,844,'auto',{ratio:3,coarse:true});
 const initial=latest();
 assert.deepEqual([initial.mode,initial.x,initial.y],['auto',917,1983]);
 assert.ok(initial.tier>.3&&initial.tier<.4);
 run(126,16.67,{idle:3});
 assert.equal(sizes.length,1);
 run(12,130);
 assert.deepEqual(sizes.map(s=>s.scale),[1,.84,.68]);
 assert.equal(latest().tier,0);
 run(252,16.67,{idle:3});
 assert.deepEqual(sizes.map(s=>s.scale),[1,.84,.68,.84,1]);
 assert.deepEqual(latest(),initial);
 for(const s of sizes)assert.deepEqual([s.width,s.height],[390,844]);
 for(const [w,h] of [[390,844],[844,390],[1024,1366]]){
  const high=stage(w,h,'high',{ratio:3,coarse:true}).latest();
  assert.ok(high.tier>.3&&high.tier<=.57&&high.x*high.y<4205000);
 }
});

test('A briefing recovers from a slow approach and releases the phone buffer on Begin battle',t=>{
 mock(t,'navigator',{deviceMemory:8});
 mock(t,'matchMedia',input(coarse));
 mock(t,'devicePixelRatio',3);
 const {display,run,latest,sizes}=stage(390,844,'auto',{ratio:3,coarse:true});
 run(12,130);
 assert.equal(latest().scale,.68);
 assert.ok(display.frame(2000,false,true));
 assert.deepEqual([latest().x,latest().y,latest().mode],[1170,2532,'high']);
 for(let n=0;n<60;n++){
  assert.equal(display.frame(2200+n*150,false,true),false);
  display.rendered(2200+n*150);
 }
 assert.equal(sizes.length,4);
 assert.ok(display.frame(12000,false));
 assert.deepEqual(latest(),sizes[0]);
 const low=stage(390,844,'low',{ratio:3,coarse:true});
 assert.equal(low.display.frame(2000,false,true),false);
 assert.equal(low.latest().mode,'low');
});

test('Auto ignores loading hitches, menus and hidden tabs, then resets on a resize or mode switch',()=>{
 const {display,run,sizes,latest}=stage(1920,1080,'auto',{ratio:2});
 run(1,1500);run(41,32);
 run(5,120);display.pause();run(240,501,{paused:true});run(5,120);
 assert.equal(sizes.length,1);
 run(1,120);
 assert.equal(latest().scale,.84);
 display.resize(1080,1920,'auto');
 assert.deepEqual([latest().x,latest().y,latest().scale],[2160,3840,1]);
 run(42,60);
 assert.equal(latest().scale,.84);
 display.resize(1080,1920,'high');
 run(220,122);
 assert.deepEqual([latest().mode,latest().scale,latest().tier],['high',1,2]);
});

test('A film sheds resolution when it stalls and never takes it back mid-shot',()=>{
 const sizes=[];
 const display=battleResolution((width,height,scale)=>sizes.push(scale));
 display.resize(1920,1080,'auto');
 let now=0;
 const run=(count,ms,filming)=>{
  for(let i=0;i<count;i++){
   display.frame(now,false,false,filming);
   display.rendered(now);
   now+=ms;
  }
 };
 run(20,130,true);
 const softened=sizes.at(-1);
 assert.ok(softened<1);
 const held=sizes.length;
 run(300,16.67,true);
 assert.equal(sizes.length,held);
 run(300,16.67,false);
 assert.equal(sizes.at(-1),1);
});
