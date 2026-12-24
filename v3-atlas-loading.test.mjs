import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {paintedAtlas} from './dist/shrine/painted-atlas.mjs';
import {createPanels,panels,riverPanels,winterPanels,vardaPanels,windowInto} from './dist/shrine/atlas-plates.mjs';
import {riverAnchors,openingBounds,needsEngraving} from './dist/shrine/atlas-view.mjs';
import {chapters as riverChapters} from './dist/shrine/chronicle.mjs';
import {chapterPainting} from './dist/shrine/campaign-art.mjs';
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
test('V4 loads Act I map details only as the road opens and keeps its own chapter paintings',async t=>{
 const {world,node,requests}=setup(t,views[0]),image=node();
 document.documentElement.dataset.illumination='v4';
 world.append(image);
 const layer=createPanels(image),known=new Set(['town']);
 for(const chapter of riverChapters){
  const {id}=chapter,[u,v]=riverAnchors[id];
  known.add(id);
  requests.length=0;
  layer.place({x:195-u*1672,y:422-v*941,w:1672,h:941,top:144,bottom:700,selected:id,known,mode:'auto'});
  await Promise.resolve();
  assert.ok(layer.shown(id),id);
  assert.equal(requests[0].src,'/shrine/art/atlas-'+id+'.webp');
  assert.ok(requests.every(img=>img.dataset.site==='reedmarket'||known.has(img.dataset.site)));
  assert.equal(chapterPainting(chapter),'/v4/art/'+id+'.webp');
 }
 layer.hide();
});

for(const view of views)test('V3 prioritises the bridge after Glassfen without loading hidden districts at '+view.width+' CSS pixels',async t=>{
 const {camera,requests,children,step}=setup(t,view);
 const known=new Set(['glassfen','town','ford']);
 const {cam}=camera({coords:riverAnchors,entries:riverPanels,selected:'ford',known});
 cam.focus('ford');
 for(let i=0;i<=30;i++)step(16);
 await cam.ready;
 assert.equal(requests[1].dataset.site,'ford');
 assert.equal(requests[1].fetchPriority,'high');
 assert.ok(requests.slice(1).every(img=>['glassfen','reedmarket','ford'].includes(img.dataset.site)));
 assert.ok(children().some(img=>img.dataset.site==='ford'&&!img.hidden&&img.style.opacity===1));
 cam.hide();
});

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

for(const act of [4,5])test('Act '+act+' retains the full painting and reveal without district art',async t=>{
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

for(const view of [{width:1888,height:1336,room:1080,ratio:1},{...views[1],width:1888,height:1336,room:1080},views[0]])
 test('Stormlift loads its own registered painting at '+view.width+' × '+view.ratio+'x',async t=>{
  const {camera,requests,children}=setup(t,view);
  const art=paintingFor(4,chapters.filter(c=>c.act===4),['stormlift']);
  const known=new Set(['town','quarry','stormlift']);
  const {cam}=camera({coords:art.coords,entries:art.panels,selected:'stormlift',known,bounds:art.bounds});
  cam.focus('stormlift',true);
  await cam.ready;
  assert.ok(requests[1].src.endsWith('/lantern/art/stormlift.webp'));
  assert.equal(requests[1].fetchPriority,'high');
  assert.match(requests[1].style.maskImage,/radial-gradient/);
  assert.ok(children().every(el=>known.has(el.dataset.site)));
  // The new cabin centre and the original seal coincide to within four
  // design pixels. Neither tower should be cropped on portrait phones.
  const [x,y,w]=art.panels.find(p=>p.key==='stormlift').rect;
  const [u,v]=art.seals[art.sites.indexOf('stormlift')];
  assert.ok(Math.hypot(x+695*w/1672-u,y+415*w/1672-v)<4);
  const master=requests[0].style;
  for(const tower of [260,1085]){
   const px=parseFloat(master.left)+(x+tower*w/1672)*parseFloat(master.width)/1672;
   assert.ok(px>=0&&px<=view.width);
  }
  cam.hide();
 });

// Lantern Gate has no close-up: its battle painting is a different scene from
// the ward map, so the overview painting stays while zooming.
test('Six late encounters use higher-density paintings within the gilt border and keep the original overview',()=>{
 for(const act of [4,5]){
  const list=chapters.filter(c=>c.act===act),art=paintingFor(act,list);
  const {panels:entries}=art;
  assert.deepEqual(entries.map(e=>e.key).sort(),list.map(c=>c.id).filter(id=>id!=='firebird').sort());
  for(const {key,src,rect:[,,w,h],extent:[x,y,d,e]} of entries){
   const image=readFileSync(new URL(src));
   const extended=image.toString('ascii',12,16)==='VP8X';
   const width=extended?image.readUIntLE(24,3)+1:image.readUInt16LE(26)&16383;
   const height=extended?image.readUIntLE(27,3)+1:image.readUInt16LE(28)&16383;
   assert.ok(width/w>1.5&&height/h>1.5,key);
   assert.ok(x>=62&&x+d<=1610&&y>=62&&y+e<=878,key);
   const [u,v]=art.seals[art.sites.indexOf(key)];
   assert.ok(u>x&&u<x+d&&v>y&&v<y+e,key);
  }
  for(const ratio of [1,2,3]){
   assert.equal(windowInto(0,0,1672,941,0,941,1672,ratio,{entries}).opacity,0);
   const close=windowInto(0,0,1800,1013,0,900,1440,ratio,{entries});
   assert.ok([0,1].includes(close.opacity));
  }
 }
});

test('The dam keeps its five falls until decode succeeds and water clears Mara in the near painting',t=>{
 const {world,node,requests}=setup(t,{decode:false}),image=node();world.append(image);
 const dam=paintingFor(5,chapters.filter(c=>c.act===5)),layer=createPanels(image,dam.panels);
 const view={x:-800,y:0,w:3420,h:1925,top:0,bottom:925,mode:'high',known:new Set(['daybreak'])};
 layer.place(view);
 assert.equal(layer.shown('daybreak'),false);
 const grain=Array.from({length:77},()=>[.5,.4,.5,.5]),water=[];
 const brush={grain,segment:(x,y)=>{if(y<400)water.push(x)},glow(){},fleck(){}};
 dam.light(0,brush,layer.shown);
 assert.equal(new Set(water).size,5);
 water.length=0;
 requests[0].onload();
 assert.equal(layer.shown('daybreak'),true);
 dam.light(0,brush,layer.shown);
 assert.ok(water.length&&water.every(x=>Math.abs(x-798)>65));
 layer.place({...view,w:1500,h:844});
 assert.equal(layer.shown('daybreak'),false);
 layer.hide();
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
