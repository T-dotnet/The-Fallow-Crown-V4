import test from 'node:test';
import assert from 'node:assert/strict';
import {group,dot,sub,Forge,rng} from './dist/shrine/forge.mjs';
import {axes} from './dist/shrine/director.mjs';
import {floes} from './dist/shrine/loafbridge-banks.mjs';
import {harbours,homePose,villageFrame,shopPoints,spreadSigns,nearestDoor,rimPoint,traySpan,harbourLens} from './dist/v5/village-frame.mjs';
import {modelKey} from './dist/v5/village-tools.mjs';
import {riverDetails} from './dist/v5/village-river.mjs';
import {harbourDetails} from './dist/v5/village-coast.mjs';
import {anchors} from './dist/varda/town-island.mjs';

const desk={w:1440,h:900,top:82,bottom:787},phone={w:390,h:844,top:69,bottom:667};
const early={x:8.1,z0:-5,z1:6.25,cut:1.3};
const nearly=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b);
const sketch=()=>({solids:group(),actors:group(),hidden:group(),paint:{},
 u:{clockTime:{value:0},grain:{value:null}}});

test('each village adds a different working model in a small set of batches',()=>{
 for(const [act,name] of [[1,'ferry bell'],[2,'the mill wheel'],[3,'the floating procession'],
  [4,'spray and ripples'],[5,'revolving reflector']]){
  const art=sketch(),add=act<3?riverDetails:harbourDetails;
  const tick=add(art,act,harbours[act]||early);
  let faces=0,part,draws=0;
  for(const layer of [art.solids,art.actors,art.hidden])layer.traverse(node=>{
   if(!node.geometry)return;
   if(node.name.endsWith(' · '+name))part=node;
   const {attributes,index}=node.geometry;
   faces+=(index?.count||attributes.position.count)/3;
   draws++;
   for(const [id,attribute] of Object.entries(attributes)){
    assert.equal(attribute.count,attributes.position.count);
    assert.ok(attribute.array.every(Number.isFinite),node.name+' '+id);
   }
  });
  assert.ok(part,'Missing moving part in Act '+act);
  assert.ok(draws<=8&&faces<30000,act+': '+draws+' draw calls and '+faces+' triangles');
  function pose(time){tick(time);part.updateWorldMatrix(true,false);return part.matrixWorld.toArray()}
  const first=pose(2.36);
  assert.notDeepEqual(first,pose(3.1));
  assert.deepEqual(first,pose(2.36),'Still frames must not drift after animation');
 }
});

test('Loafbridge ice respects both water levels and clears the case while drifting',()=>{
 const ice=new Forge();floes(ice,rng(4029),true);
 let outer=0,inside=0;
 for(let i=0;i<ice.pos.length;i+=3){
  const [x,y,z]=ice.pos.slice(i,i+3);
  if(y<-.6){assert.ok(Math.abs(x)>8.22);outer++}
  else{
   assert.ok(Math.abs(x)<early.x-.13&&z<early.z1-.14);
   assert.ok(Math.abs(x)+z<early.x+early.z1-early.cut-.28);
   inside++;
  }
 }
 assert.ok(outer>0&&inside>0);
 const original=new Forge();floes(original,rng(4029));
 assert.ok(original.pos.every((v,i)=>i%3!==1||v>-.3),'Earlier editions keep their original waterline');
});

test('a portrait close-up has a full view and focuses on the same physical quay',()=>{
 for(const act of [3,4,5]){
  const overview=villageFrame(act,desk,homePose());
  const close=villageFrame(act,phone,homePose());
  assert.ok(!overview.portrait&&close.portrait);
  assert.ok(close.span<overview.span);
  const fit=villageFrame(act,phone,{...homePose(),zoom:close.minZoom});
  assert.ok(fit.span>=harbours[act].width-.0001);
  for(const [area,view] of [[desk,overview],[phone,close],[phone,fit]]){
   const {up,right}=axes(view.yaw,view.pitch);
   const from=sub(harbours[act].centre,view.look);
   nearly(dot(right,from),0);
   nearly(area.h/2-dot(up,from)*area.w/view.span,(area.top+area.bottom)/2);
   const lens=harbourLens(act,view,1);
   const plane=act===3?2.36:3.13;
   nearly(lens.plane[2],-view.look[0]*Math.sin(view.yaw)+(plane-view.look[2])*Math.cos(view.yaw));
  }
 }
});

test('a building and its label share one destination after a turn or zoom',()=>{
 const gates={inn:[-7,1.3,1.5],shop:[-3.5,1.3,2],requests:[0,1.4,.7],gems:[3.4,1.3,1.7],relics:[7,1.5,1.4]};
 for(const act of [3,4,5])for(const yaw of [-.57,0,.57])for(const zoom of [1,2.85]){
  const view=villageFrame(act,desk,{...homePose(),yaw,zoom});
  const {right,up}=axes(view.yaw,view.pitch);
  const k=desk.w/view.span;
  const doors=shopPoints(act,act===3?anchors:gates).map(p=>({...p,
   cx:desk.w/2+k*dot(sub(p.door,view.look),right),cy:desk.h/2-k*dot(sub(p.door,view.look),up),
   rx:p.rx*k*Math.cos(view.yaw),ry:p.ry*k}));
  assert.equal(doors.filter(p=>p.upper).length,act===3?2:5);
  for(const p of doors){
   assert.equal(nearestDoor(doors,p.cx,p.cy)?.id,p.id);
   const sign=p.sign||rimPoint(harbours[act],p.door,view.yaw);
   assert.ok(sign.every(Number.isFinite));
   if(!p.upper)nearly(dot(right,sub(sign,p.door)),0);
  }
  assert.equal(nearestDoor(doors,-4000,4000),undefined);
 }
});

test('projected signs keep their order and never cover a neighbour',()=>{
 for(const [w,places] of [[390,[0,20,45,66]],[768,[655,632,581,559,719]],[1440,[168,201,232,853,998]]]){
  const row=spreadSigns(places.map(x=>({x,width:w<400?80:108})),w);
  let last=1;
  for(const item of row){
   assert.ok(item.left>=last+6);
   last=item.left+item.width;
  }
  assert.ok(last<=w-7);
 }
});

test('model shortcuts leave text fields, browser shortcuts and modal controls alone',()=>{
 for(const [key,action] of Object.entries({q:'left',E:'right',H:'signs',Home:'reset','+':'in','-':'out','0':'reset'})){
  assert.equal(modelKey({key}),action);
  for(const modifier of ['metaKey','altKey','ctrlKey','defaultPrevented'])assert.equal(modelKey({key,[modifier]:true}),undefined);
  assert.equal(modelKey({key,target:{closest:()=>true}}),undefined);
 }
 assert.equal(modelKey({key:'h',repeat:true}),undefined);
});

test('at the end of a turn every bevel of the tray is still in view',()=>{
 for(const frame of [early,...Object.values(harbours)])for(const yaw of [-.84,-.32,0,.32,.84]){
  const {x,z0,z1,cut}=frame,centre=frame.centre||[.05,1.15,.65];
  for(const pitch of [.23,.52,.76]){
   const {right,up}=axes(yaw,pitch),ratio=2.1,span=traySpan(frame,centre,yaw,pitch,ratio);
   for(const side of [-1,1])for(const end of [-1,1]){
    const z=end<0?z0:z1;
    for(const [u,v] of [[side*(x-cut),z],[side*x,z-end*cut]]){
     const delta=sub([u,-1.06,v],centre);
     assert.ok(Math.abs(dot(delta,right))<span/2);
     assert.ok(-dot(delta,up)<span/(2*ratio));
    }
    const p=[side*x*.76,2,1.8],point=rimPoint(frame,p,yaw);
    nearly(dot(right,sub(p,point)),0);
    nearly(Math.max(Math.abs(point[0])-x,point[2]-z1,Math.abs(point[0])+point[2]+cut-x-z1),0);
   }
  }
 }
});
