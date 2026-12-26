import test from 'node:test';
import assert from 'node:assert/strict';
import {mapRoad} from './dist/v2/map/road.mjs';
import {districts,districtCuts} from './dist/v2/map/districts.mjs';
import {riverAnchors,atlasFrame,openingBounds} from './dist/shrine/atlas-view.mjs';
import {winterAnchors} from './dist/shrine/winter-cartography.mjs';
import {paintedAtlas} from './dist/shrine/painted-atlas.mjs';
import {cityBounds} from './dist/varda/atlas.mjs';
import {coords as city} from './dist/varda/atlas-paint.mjs';
import {markup,route} from './dist/lantern/atlas.mjs';

function install(t,items){
 for(const [key,value] of Object.entries(items)){
  const old=globalThis[key];
  globalThis[key]=value;
  t.after(()=>{if(old===undefined)delete globalThis[key];else globalThis[key]=old});
 }
}
const third=()=>({documentElement:{dataset:{campaign:'true',edition:'v3'}}});
const read=(wins=[],pending=[])=>({
 getItem(key){
  if(key==='fallow.v2.victories')return JSON.stringify(wins);
  return pending.includes(key.split('.').at(-1))&&key.startsWith('fallow.v2.orders.')?'[["end",null]]':null;
 },
 setItem(){assert.fail('The painted map must be read only')}
});
const ids=road=>road.road.map(c=>c.id);

test('A V3 saved practice pin reopens its own district without moving the story frontier',t=>{
 install(t,{document:third()});
 for(const key of Object.keys(districts)){
  const north=!!winterAnchors[key],start=north?'scales':'glassfen',won=north?['bell']:[];
  const query='?battle='+key+'&back=chapters';
  for(const [save,label] of [[read([...won,key]),'Replay'],[read(won,[key]),'Resume']]){
   const road=mapRoad(query,save),view=road.initial;
   assert.equal(view.id,key);
   assert.equal(road.back,'/v3/acts/#'+key);
   assert.equal(view.primary.label,label);
   assert.deepEqual(ids(view),[start,key]);
   assert.deepEqual(view.isolated,[key]);
   assert.deepEqual(view.cuts,districtCuts([key]));
   assert.equal(view.cycle(-1),start);
   assert.equal(road.select(start).cycle(1),key);
   assert.equal(road.reveal,'');
   assert.equal(road.departed,'');
  }
  const unseen=mapRoad(query,read(won)).initial;
  assert.equal(unseen.id,start);
  assert.deepEqual(unseen.cuts,[]);
 }
 const paused=mapRoad('?battle=rope&back=battle&return=gate',read([],['rope','gate']));
 assert.equal(paused.backTo('thresh'),'/v3/acts/battle.html?battle=gate');
 assert.equal(paused.initial.locked,false);
 assert.equal(paused.select('scales').locked,true);
 const moved=mapRoad('?battle=ford&from=glassfen',read(['glassfen','bell']));
 assert.equal(moved.departed,'glassfen');
 assert.equal(moved.reveal,'ford');
 assert.deepEqual(moved.initial.isolated,['bell']);
 const reached=mapRoad('?battle=bell',read(['glassfen','ford','ferry','archive','kiln','gate','bell']));
 assert.deepEqual(reached.initial.cuts,[]);
 document.documentElement.dataset.campaign='false';
 const legacy=mapRoad('?battle=bell&back=chapters',read(['bell'])).initial;
 assert.deepEqual(ids(legacy),['glassfen']);
 assert.equal(legacy.cuts,undefined);
});

const seals={
 gate:[598,245],bell:[1073,81],kiln:[326,429],ferry:[1375,356],archive:[884,333],ford:[1153,633],
 furrow:[1402,784],orchard:[1431,484],weir:[964,434],mill:[614,394],letter:[271,425],rope:[398,267],thresh:[1094,195]
};
const design=([u,v])=>[u*1672,v*941];
// Sample the same quadratic hem used by Path2D, then cast a horizontal
// ray. A bounding rectangle would miss a leak between two scallops.
function inside(path){
 const numbers=path.match(/-?\d+/g).map(Number);
 const points=[numbers.slice(0,2)];
 for(let i=2;i<numbers.length;i+=4){
  const a=points.at(-1),b=numbers.slice(i,i+2),c=numbers.slice(i+2,i+4);
  for(let k=1;k<=8;k++){
   const t=k/8;
   points.push(a.map((x,j)=>x*(1-t)**2+2*t*(1-t)*b[j]+t*t*c[j]));
  }
 }
 return ([x,y])=>points.reduce((hit,[u,v],i)=>{
  const [a,b]=points[i-1]||points.at(-1);
  return hit!==((v>y)!==(b>y)&&x<u+(a-u)*(y-v)/(b-v));
 },false);
}
test('An isolated opening reveals its own painted seal and location, leaving its neighbours covered',()=>{
 for(const id of Object.keys(seals)){
  const map=riverAnchors[id]?riverAnchors:winterAnchors,clear=inside(districtCuts([id])[0]);
  for(const key of Object.keys(map)){
   if(!seals[key])continue;
   assert.equal(clear(seals[key]),key===id,id+' near '+key);
   assert.equal(clear(design(map[key])),key===id,id+' label near '+key);
  }
 }
});

test('V3 camera crops include each upper landmark on phones and preserve the original Glassfen shot',()=>{
 const screens=[[1366,768,580],[844,390,241],[390,824,582],[568,267,119],[375,667,444],[1024,640,450],[320,568,277]];
 for(const [width,height,room] of screens)for(const [id,bounds] of Object.entries({...districts,...cityBounds})){
  const anchor=riverAnchors[id]||winterAnchors[id]||city[id];
  const {zoom,left,top}=atlasFrame({width,height,room,anchor,bounds,first:id==='feast'});
  const scale=Math.min(width/1672,room/941)*zoom;
  const [x0,y0,x1,y1]=bounds;
  for(const [x,y] of [[x0,y0],[x1,y1],design(anchor),seals[id]||design(anchor)]){
   const px=width/2+left+(x-836)*scale,py=room/2+top+(y-470.5)*scale;
   assert.ok(px>=-.001&&px<=width+.001&&py>=-.001&&py<=room+.001,id+' '+width+'×'+height);
  }
 }
 const v=atlasFrame({width:1366,height:768,room:580,anchor:riverAnchors.glassfen,first:true,bounds:openingBounds.glassfen});
 const h=580*v.zoom,w=h*1672/941;
 assert.deepEqual([Math.round(w),Math.round((1366-w)/2+v.left),Math.round((580-h)/2+88+v.top)],[2451,0,-611]);
});

test('V3 late maps retain a named Jeweller link even with both portrait and gem counter hidden',t=>{
 install(t,{document:third()});
 for(const act of [4,5]){
  const road=route({act,edition:2,profile:{cleared:[]}});
  const html=markup(road);
  assert.match(html.split('<dialog')[1],/data-page-link="gems" aria-label="Fit gems"/);
  assert.equal((html.match(/data-act="north"/g)||[]).length,1);
  assert.equal((html.match(/data-act="focus"/g)||[]).length,1);
 }
});

test('A newly selected pin gets keyboard focus on arrival, unless the player already moved on',async t=>{
 const doc=third(),frames=new Map();
 let frame=0,header=76;
 function node(id){
  const flags=new Set();
  return {style:{setProperty(k,v){this[k]=v}},dataset:{anchor:id},offsetWidth:136,offsetHeight:36,
   addEventListener(){},append(){},decode:()=>Promise.resolve(),
   focus(){if(this.style.visibility!=='hidden')doc.activeElement=this},
   classList:{contains:k=>flags.has(k),remove:k=>flags.delete(k),toggle(k,on){if(on)flags.add(k);else flags.delete(k)}},
   setAttribute(key,v){this[key]=v},getAttribute(){},removeAttribute(k){delete this[k]}};
 }
 const root=node(),world=node(),tools=node(),overview=node(),center=node();
 const near=node('scales'),far=node('thresh');
 const state={selected:'scales',prefs:{quality:'low'},cleared:[],space:id=>id,
  chapters:[{id:'scales'},{id:'thresh'}],roman:['I','VIII']};
 root.querySelectorAll=()=>[near,far];
 root.querySelector=q=>q==='.site.picked'?(state.selected==='scales'?near:far):null;
 tools.getBoundingClientRect=()=>({width:0});
 tools.querySelector=q=>q.includes('north')?overview:center;
 doc.body=node();doc.activeElement=doc.body;doc.body.classList.toggle('illuminated',true);
 doc.fonts={};doc.createElement=node;
 doc.querySelector=q=>({'#world':world,'.map-zoom':tools,'.world-head':{getBoundingClientRect:()=>({bottom:header})},
  '.world-foot':{getBoundingClientRect:()=>({top:662})}})[q];
 install(t,{document:doc,window:node(),innerWidth:390,innerHeight:844,
  getComputedStyle:()=>({getPropertyValue:()=>36}),cancelAnimationFrame:id=>frames.delete(id),
  requestAnimationFrame(fn){frames.set(++frame,fn);return frame}});
 const camera=paintedAtlas(root,()=>state,{first:'scales',src:'winter.webp',bounds:openingBounds,
  create:()=>({coords:winterAnchors,place(){},hide(){}})});
 camera.edition('winter');
 camera.focus('scales',true);
 assert.equal(root.style['--atlas-start'],'82px');
 assert.equal(center['aria-pressed'],'true');
 function cross(id){
  state.selected=id;doc.activeElement=doc.body;
  camera.update();
  camera.restoreFocus('site');
  camera.focus(id);
  assert.equal(doc.activeElement,doc.body);
 }
 const arrive=()=>{for(const fn of frames.values())fn(performance.now()+2000);frames.clear()};
 cross('thresh');
 assert.equal(far.style.visibility,'hidden');
 arrive();
 assert.equal(doc.activeElement,far);
 cross('scales');
 center.focus();arrive();
 assert.equal(doc.activeElement,center);
 header=109;camera.focus('',true);
 assert.equal(root.style['--atlas-start'],'115px');
 assert.equal(overview['aria-pressed'],'true');
 assert.equal(center['aria-pressed'],'false');
 await camera.ready;
 camera.hide();
});

test('V5 connects adjacent saved battles under one cloud edge without awarding victories',t=>{
 const document=third();
 document.documentElement.dataset.cinema='v5';
 install(t,{document});
 for(const [start,next,later] of [['glassfen','ford','ferry'],['scales','furrow','orchard']]){
  const query='?battle='+next;
  const fresh=mapRoad(query,read()).initial;
  assert.deepEqual(ids(fresh),[start]);
  assert.equal(fresh.visibleRoad,0);
  for(const saved of [mapRoad(query,read([], [next])),mapRoad(query+'&back=battle',read())]){
   const view=saved.initial;
   assert.deepEqual(ids(view),[start,next]);
   assert.equal(view.visibleRoad,1);
   assert.deepEqual(view.cuts,[]);
   assert.equal(view.primary.label,'Resume');
   assert.equal(view.progress,0);
   assert.deepEqual(view.lit,[]);
   assert.equal(saved.select(start).visibleRoad,1);
  }
  const gap=mapRoad('?battle='+later,read([],[later])).initial;
  assert.equal(gap.visibleRoad,0);
  assert.deepEqual(gap.cuts,districtCuts([later]));
  const joined=mapRoad(query,read([],[next,later])).initial;
  assert.equal(joined.visibleRoad,2);
  assert.deepEqual(joined.cuts,[]);
 }
 const normal=mapRoad('?battle=ford&from=glassfen',read(['glassfen'])).initial;
 assert.equal(normal.visibleRoad,1);
 assert.equal(normal.progress,1);
 assert.deepEqual(normal.cuts,[]);
});

test('V5 paints the gold trail to adjacent late-act saves but stops at a gap',t=>{
 const document=third();
 document.documentElement.dataset.cinema='v5';
 install(t,{document});
 for(const [act,next,last] of [[4,'rimeway','stormlift'],[5,'seedvault','daybreak']]){
  const view=route({act,chapter:next});
  assert.equal(view.visibleRoad,1);
  assert.deepEqual(view.wins,[]);
  assert.equal(route({act,chapter:last}).visibleRoad,0);
  assert.equal(route({act,chapter:last,heldIds:[next]}).visibleRoad,2);
 }
});
