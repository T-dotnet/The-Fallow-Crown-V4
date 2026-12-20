import test from 'node:test';
import assert from 'node:assert/strict';
import {paintedAtlas} from './dist/shrine/painted-atlas.mjs';
import {createPanels,panels,winterPanels,vardaPanels,windowInto} from './dist/shrine/atlas-plates.mjs';
import {riverAnchors,openingBounds,needsEngraving} from './dist/shrine/atlas-view.mjs';
import {winterAnchors} from './dist/shrine/winter-cartography.mjs';
import {coords as capital} from './dist/varda/atlas-paint.mjs';
import {cityBounds} from './dist/varda/atlas.mjs';
import {paintingFor} from './dist/lantern/atlas-paint.mjs';
import {chapters} from './dist/lantern/story.mjs';
import {engraving} from './dist/shrine/atlas-detail.mjs';

// Exercise the actual camera, scheduler and image lifecycle with no
// network requests. Source assignments represent cold image requests.
function setup(t,{third=true,width=1920,height=1080,room=898,ratio=2,coarse=false,decode=true}={}){
 const frames=new Map(),timers=new Map(),requests=[];
 let serial=0,now=500;
 function node(){
  const listeners={},children=[];
  return {children,dataset:{},style:{setProperty(k,v){this[k]=v}},
   append(el){el.parentElement=this;children.push(el)},
   after(el){this.parentElement.append(el)},
   remove(){const a=this.parentElement?.children,i=a?.indexOf(this);if(i>=0)a.splice(i,1)},
   querySelector(sel){return children.find(el=>'#'+el.id===sel)},
   querySelectorAll:()=>[],contains:()=>false,
   addEventListener(key,f){listeners[key]=f},fire(key,e){listeners[key]?.(e)},
   getContext:()=>null,classList:{contains:key=>key==='illuminated'},
   setAttribute(){},removeAttribute(name){if(name==='src')this.url=''},
   set src(url){this.url=url;requests.push(this)},get src(){return this.url},
   decode:decode?()=>Promise.resolve():undefined
  };
 }
 const world=node(),root=node(),top=(height-room)/2;
 const clock={setTimeout(fn,delay){timers.set(++serial,{fn,at:now+delay});return serial},
  clearTimeout:id=>timers.delete(id),cancelAnimationFrame:id=>frames.delete(id),
  requestAnimationFrame(fn){frames.set(++serial,fn);return serial}};
 const doc={body:node(),documentElement:{dataset:{campaign:String(third)}},fonts:{},
  createElement:node,querySelector:q=>({'#world':world,
   '.world-head':{getBoundingClientRect:()=>({bottom:top})},
   '.world-foot':{getBoundingClientRect:()=>({top:top+room})}})[q]};
 const env={window:node(),document:doc,innerWidth:width,innerHeight:height,devicePixelRatio:ratio,
  performance:{now:()=>now},matchMedia:()=>({matches:coarse}),
  getComputedStyle:()=>({getPropertyValue:()=>36}),...clock};
 for(const [k,v] of Object.entries(env)){
  const prior=Object.getOwnPropertyDescriptor(globalThis,k);
  t.after(()=>prior?Object.defineProperty(globalThis,k,prior):delete globalThis[k]);
  Object.defineProperty(globalThis,k,{configurable:true,writable:true,value:v});
 }
 function step(ms){
  now+=ms;
  for(const [id,event] of [...timers])if(event.at<=now){timers.delete(id);event.fn()}
  for(const [id,fn] of [...frames]){frames.delete(id);fn(now)}
 }
 const children=()=>world.querySelector('#atlas-plates').children;
 function camera({coords=winterAnchors,entries=winterPanels,selected='scales',bounds=openingBounds,known,mode='low'}={}){
  const state={selected,prefs:{quality:mode},chapters:[]};
  const cam=paintedAtlas(root,()=>state,{src:'master.webp',first:selected,bounds,panels:entries,
   known:known||new Set(entries.map(entry=>entry.anchor||entry.key)),
   create:()=>({coords,place(){},hide(){}})});
  cam.edition('custom');cam.magnify();
  return {cam,state};
 }
 return {world,root,node,requests,step,camera,children,frames,timers};
}
const views=[
 {width:390,height:844,room:556,ratio:3,coarse:true,expected:7},
 {width:1920,height:1080,room:898,ratio:2,expected:5},
 {width:3840,height:2160,room:1820,ratio:1,expected:5}
];
for(const view of views)test('V3 focuses only on the final winter close-ups at '+view.width+' CSS pixels',async t=>{
 const {camera,requests,children,step}=setup(t,view),{cam}=camera();
 cam.focus('scales');
 for(let i=0;i<=30;i++)step(16);
 await cam.ready;
 assert.equal(requests.length,view.expected+1);
 assert.equal(requests[1].dataset.site,'scales');
 assert.equal(requests[1].fetchPriority,'high');
 assert.equal(children().length,view.expected);
 for(const img of children()){
  assert.equal(img.hidden,false);
  assert.equal(img.style.opacity,1);
  assert.equal(img.src,'/shrine/art/atlas-'+img.dataset.site+'.webp');
  assert.equal(img.style.zIndex,winterPanels.findIndex(p=>p.key===img.dataset.site));
  assert.equal(img.style.maskComposite,'intersect');
 }
 cam.focus();step(500);
 assert.equal(children().length,view.expected,'A quick return can reuse the images');
 cam.focus('scales',true);step(1000);
 assert.equal(requests.length,view.expected+1);
 cam.focus('',true);step(1000);
 assert.equal(children().length,0,'An idle overview releases the district images');
});

test('V3 destination requests obey the fog, and an interrupted glide resumes normal pan loading immediately',async t=>{
 const {camera,requests,children,step}=setup(t),known=new Set(['feast','town']);
 const {cam}=camera({entries:vardaPanels,coords:capital,selected:'feast',bounds:cityBounds,known});
 cam.focus('feast');
 step(160);
 assert.deepEqual(requests.slice(1).map(i=>i.dataset.site),['feast']);
 for(const p of vardaPanels)known.add(p.key);
 cam.magnify(1.2);
 await cam.ready;
 assert.ok(children().length>1);
 const {style}=requests[0];
 const area=windowInto(...[style.left,style.top,style.width,style.height].map(parseFloat),91,989,1920,2,{entries:vardaPanels,known});
 assert.deepEqual(children().filter(i=>!i.hidden).map(i=>i.dataset.site).sort(),area.visible.map(p=>p.key).sort());
 cam.hide();
 assert.equal(children().length,0);
});

test('V3 displays the original paintings when decode() is unavailable and discards late callbacks',t=>{
 const {camera,requests,children}=setup(t,{decode:false});
 const {cam}=camera({coords:riverAnchors,entries:panels,selected:'glassfen'});
 cam.focus('glassfen',true);
 assert.equal(children().length,2);
 const [first,other]=requests.slice(1);
 first.onload();
 assert.equal(first.style.opacity,1);
 const stale=other.onload;
 cam.hide();stale();
 assert.equal(other.style.opacity,0);
 assert.equal(other.src,'');
 assert.equal(children().length,0);
});

test('V3 omits the optional engraving pass at ineligible density and still enables High after zoom',async t=>{
 const {camera,world}=setup(t,views[0]);
 const {cam,state}=camera({mode:'auto'});
 cam.focus('scales',true);
 assert.equal(needsEngraving(2300,'auto'),false);
 assert.equal(needsEngraving(400,'high'),false);
 assert.equal(needsEngraving(414,'high'),true);
 assert.equal(needsEngraving(5000,'low'),false);
 await import('./dist/shrine/atlas-detail.mjs');
 assert.equal(world.querySelector('#engraving'),undefined);
 state.prefs.quality='high';cam.update();
 await import('./dist/shrine/atlas-detail.mjs');
 assert.ok(world.querySelector('#engraving'));
 cam.hide();
});

for(const act of [4,5])test('V3 Act '+act+' keeps its own full painting and reveal on a high-density camera move',async t=>{
 const {world,root,requests,step}=setup(t,views[1]);
 const list=chapters.filter(c=>c.act===act),art=paintingFor(act,list);
 const selected=list.at(-1).id,departed=list.at(-2).id;
 const scene={selected,chapters:list,departed,reveal:selected,prefs:{quality:'high'}};
 const draws=[];
 const cam=paintedAtlas(root,()=>scene,{first:list[0].id,src:art.src,bounds:art.bounds,
  create:()=>({coords:art.coords,place:(...args)=>draws.push(args),hide(){}})});
 cam.edition(act);cam.focus(departed,true);cam.focus(selected);
 step(840);step(850);
 await cam.ready;
 await import('./dist/shrine/atlas-detail.mjs');
 assert.ok(world.querySelector('#engraving'));
 assert.equal(world.querySelector('#atlas-plates'),undefined);
 assert.equal(requests.length,1);
 assert.ok(requests[0].src.endsWith(act===4?'/ward.webp':'/dam.webp'));
 assert.ok(draws.length>=4);
 for(const [,,w,h,state] of draws){
  assert.ok(Math.abs(w/h-1672/941)<1e-8);
  assert.equal(state.quality,'high');assert.equal(state.reveal,selected);
 }
 cam.hide();
});

test('A late master-image load does not race the queued final engraving during a pan',t=>{
 const {world,node,frames,timers,step}=setup(t);
 const image=node();world.append(image);
 const detail=engraving(image),view={x:0,y:91,w:2100,h:1182,top:91,bottom:989,mode:'high'};
 detail.place(view);step(16);
 detail.place({...view,x:-5});image.fire('load');
 assert.equal(timers.size,1);assert.equal(frames.size,0);
 detail.hide();assert.equal(timers.size,0);
});

test('Offline panels retry once, recover on reconnect, and leave slow images alone',t=>{
 const {camera,requests,children,step,timers}=setup(t,{decode:false});
 const {cam}=camera({coords:riverAnchors,entries:panels,selected:'glassfen'});
 cam.focus('glassfen',true);
 const [master,missing,slow]=requests;
 master.complete=true;master.naturalWidth=0;
 missing.onerror();
 for(let i=0;i<20;i++)cam.update();
 assert.equal(requests.length,3);
 step(1200);
 assert.equal(requests.length,4);
 requests.at(-1).onerror();
 step(15000);assert.equal(requests.length,4);
 window.fire('online');
 assert.equal(requests.length,6);
 assert.equal(requests[4],master);
 assert.equal(requests[5].dataset.site,missing.dataset.site);
 slow.onload();requests[5].onload();
 assert.ok(children().every(img=>img.style.opacity===1));
 cam.hide();window.fire('online');
 assert.equal(requests.length,6);assert.equal(timers.size,0);
});

test('A mobile map bounds invisible in-flight images even when the network lags behind a pan',t=>{
 const {world,node,children}=setup(t,{width:432,ratio:3,coarse:true});
 const image=node();world.append(image);
 const layer=createPanels(image);
 for(const [x,y] of [[0,0],[-980,-300],[-1800,-356],[-2300,-1170],[-330,-1220]]){
  const view={x,y,w:3360,h:1890,top:0,bottom:444,winter:true,still:false,mode:'auto'};
  layer.place(view);
  const should=windowInto(x,y,view.w,view.h,0,444,432,3,{entries:winterPanels,sourceWidth:1671});
  assert.equal(children().filter(el=>!el.hidden).length,should.visible.length);
  assert.ok(children().length<=should.visible.length+1);
 }
 layer.hide();assert.equal(children().length,0);
});

test('V1 and V2 continue to use their original moving viewport loader',async t=>{
 const {camera,requests,children,step}=setup(t,{third:false}),{cam}=camera();
 cam.focus('scales');
 for(let i=0;i<=30;i++)step(16);
 await cam.ready;
 assert.equal(requests.length,10);
 cam.focus('',true);step(1000);
 assert.ok(children().length);
});
