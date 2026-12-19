import test from 'node:test';
import assert from 'node:assert/strict';
import {plateDetail,platePlan} from './dist/shrine/plate-detail.mjs';
import {panels,winterPanels,vardaPanels} from './dist/shrine/atlas-plates.mjs';

const view={x:0,y:-955,w:3446,h:1939,master:1671,top:85,bottom:984,viewport:1920,
 ratio:2,mode:'high',selected:'scales',opacity:1};
function plate(key,naturalWidth,naturalHeight){
 const entry=[...panels,...winterPanels,...vardaPanels].find(e=>e.key===key);
 return [entry,{key,naturalWidth,naturalHeight,hidden:false,
  style:{opacity:'1',removeProperty(name){delete this[name]}}}];
}
const first=()=>[plate('scales',1536,1024),plate('loafbridge',1853,849)];
const chosen=(loaded,options={})=>platePlan(loaded,{...view,...options}).map(p=>p.img.key);

test('The shared detail pass follows physical pixels at the three painted openings',()=>{
 assert.deepEqual(chosen(first()),['scales','loafbridge']);
 assert.deepEqual(chosen(first(),{ratio:1}),[]);
 assert.deepEqual(chosen(first(),{mode:'low'}),[]);
 assert.deepEqual(chosen(first(),{mode:'balanced'}),[]);
 assert.deepEqual(chosen([plate('feast',1557,1010)],{master:1672,selected:'feast'}),['feast']);
 assert.deepEqual(chosen([plate('glassfen',1370,1146)],{master:1672,selected:'glassfen'}),['glassfen']);
 assert.deepEqual(chosen([plate('witness',1160,1356)],{master:1672,selected:'witness',y:0}),['witness']);
});

test('Only decoded, visible, enlarged layers incur work and the focused district wins the budget',()=>{
 const loaded=first();
 loaded[0][1].hidden=true;
 loaded[1][1].style.opacity='0';
 assert.deepEqual(chosen(loaded),[]);
 assert.deepEqual(chosen(first(),{x:-3000}),[]);
 assert.deepEqual(chosen(first(),{w:10000,h:5628,y:-3800}),[]);
 const city=[plate('dye',1852,849),plate('feast',1557,1010),plate('cistern',1774,887)];
 for(const mode of ['auto','high']){
  const plan=platePlan(city,{...view,mode,master:1672,selected:'dye'});
  assert.equal(plan[0].img.key,'dye');
  assert.ok(plan.length<=2);
  assert.ok(plan.reduce((sum,p)=>sum+p.pixels,0)<=(mode==='high'?9500000:6800000));
 }
});

test('Camera motion and overview immediately restore the unfiltered image without requesting another source',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const children=[],host={append(node){children.push(node)}},images=first(),nav={deviceMemory:8};
 for(const [key,value] of Object.entries({navigator:nav,document:{createElementNS:()=>({style:{}})},
  SVGFEConvolveMatrixElement:class{},SVGFEComponentTransferElement:class{},SVGFEBlendElement:class{}})){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key]);
  Object.defineProperty(globalThis,key,{value,configurable:true});
 }
 const detail=plateDetail(host,images);
 const img=images[0][1];
 detail.place(view);
 t.mock.timers.tick(180);
 detail.place({...view,x:-16});
 t.mock.timers.tick(120);
 assert.equal(img.style.filter,undefined);
 t.mock.timers.tick(200);
 assert.ok(img.style.filter?.startsWith('url("#atlas-ink-'));
 assert.equal(children.length,1);
 assert.match(children[0].innerHTML,/mode="overlay"/);
 assert.doesNotMatch(children[0].innerHTML,/href|feImage/i);
 detail.place({...view,x:-32});
 assert.equal(img.style.filter,undefined);
 detail.hide();
 t.mock.timers.tick(500);
 assert.equal(img.style.filter,undefined);
 detail.place(view);t.mock.timers.tick(500);
 assert.equal(children.length,1);
 for(const changes of [{opacity:.5},{mode:'low'}]){
  detail.place({...view,...changes});t.mock.timers.tick(500);
  assert.equal(img.style.filter,undefined);
 }
 nav.deviceMemory=2;
 plateDetail(host,images).place(view);t.mock.timers.tick(500);
 assert.equal(img.style.filter,undefined);
 nav.deviceMemory=8;nav.userAgentData={mobile:true};
 plateDetail(host,images).place(view);t.mock.timers.tick(500);
 assert.equal(img.style.filter,undefined);
});
