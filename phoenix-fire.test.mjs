import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Box3,ShaderMaterial,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {makePhoenix} from './dist/lantern/phoenix.mjs';
import {primaryTip} from './dist/lantern/phoenix-wings.mjs';
import {makeBird} from './dist/lantern/bird-actor.mjs';
import {encounter,unit} from './dist/lantern/roster.mjs';
import {makeFire} from './dist/lantern/phoenix-fire.mjs';
import {board} from './dist/lantern/maps.mjs';
import {rules} from './dist/lantern/combat.mjs';

const gate=board('firebird'),view={yaw:-.367,pitch:.69};
const art={solids:new Group(),hidden:new Group(),paint:new MeshBasicMaterial()};
const bird=makePhoenix(art);
bird.root.scale.setScalar(1.419);
const fire=makeFire(art,bird,gate);
const [ink,light]=art.hidden.children;
const lit=Object.freeze({fire:Object.freeze({H10:2,G8:1}),airborne:false});
const air=Object.freeze({...lit,airborne:true});
const event=Object.freeze({actor:'boss',from:'H3',to:'H10',tiles:gate.charge,
 hits:Object.freeze(['G','H','I'].map((file,j)=>Object.freeze({
  id:['ivo','mara','sela'][j],at:file+'8',to:file+'10',damage:9
 })))});
const call=(e,t,s=lit,reduce=false,time=t)=>fire.update(s,e,t,time,reduce,view);
const home=()=>{
 bird.root.visible=true;
 bird.root.position.set(...gate.point('H3'));bird.root.rotation.set(0,0,0);
 bird.pose(0,{spread:1});
};
function snapshot(){
 return art.hidden.children.map(({geometry:g})=>Object.values(g.attributes).map(
  a=>a.array.slice(0,a.itemSize*g.drawRange.count)));
}
function countNear(node,p,r){
 const {geometry:g}=node;
 const a=g.attributes.position,point=new Vector3(),target=new Vector3(...p);
 let hits=0;
 for(let i=0;i<g.drawRange.count;i++){
  if(point.fromBufferAttribute(a,i).distanceToSquared(target)<r*r)hits++;
 }
 return hits;
}
const raised=(id,y)=>gate.point(id).map((v,i)=>i===1?v+y:v);
const pin=(node,p)=>new Vector3(...p).applyMatrix4(node.matrixWorld).toArray();

test('The crest sheds only a few embers at rest, and flight wakes follow intact and torn quills in world space',()=>{
 home();
 assert.equal(art.hidden.children.length,2);
 call(null,0);
 assert.ok(light.geometry.drawRange.count>0&&light.geometry.drawRange.count<600);
 bird.root.position.set(3,5,-2);
 bird.root.rotation.set(.48,-.687,.71);
 const q=bird.root.quaternion.clone();
 bird.pose(2,{flight:1,brokenLeft:true});
 call(null,0,air,false,2);
 for(const side of ['Left','Right']){
  const fan=bird.root.getObjectByName(side+' Primaries');
  for(const i of [1,4,7]){
   const p=pin(fan,primaryTip(i,side==='Left'));
   assert.ok(countNear(ink,p,.002)>0,side+' primary '+i+' has no trailing fire');
  }
 }
 assert.ok(bird.root.quaternion.angleTo(q)<1e-6);
 assert.deepEqual(bird.root.position.toArray(),[3,5,-2]);
 const hurt=light.geometry.drawRange.count;
 bird.pose(2,{flight:1});
 call(null,0,air,false,2);
 assert.ok(hurt>850&&light.geometry.drawRange.count>hurt+400);
});

test('Wind blows off the attacking wrist, hits at .54 and carries the flames to the pushed unit',()=>{
 home();
 for(const [actor,file] of [['left','E'],['right','K']]){
  const tiles=[5,6,7,8,9,10].map(row=>file+row);
  const gust={...event,kind:'gust',actor,tiles,hits:[{id:'mara',at:file+8,to:file+10,damage:9}]};
  const fan=bird.root.getObjectByName((actor==='left'?'Left':'Right')+' Primaries');
  call(gust,.24);
  const jet=new Vector3(.119,.035,.171).lerp(new Vector3(...primaryTip(4)),.371+.288*.1);
  assert.ok(countNear(light,pin(fan,jet.toArray()),.001)>0);
  assert.equal(countNear(light,raised(file+8,.672),.43),0);
  call(gust,.54);
  assert.ok(countNear(light,raised(file+8,.672),.43)>8);
  assert.equal(countNear(light,raised((file==='K'?'E':'K')+8,.672),.43),0);
  call(gust,.712);
  assert.ok(countNear(light,raised(file+10,.764),.36)>8);
  for(const tile of tiles)assert.ok(countNear(light,raised(tile,.058),.588)>0);
 }
});

test('The dive strikes at .60, leaves fading hot gouges and hands off to the persistent tile layer',()=>{
 home();
 const dive={...event,kind:'dive',tiles:['G10','H9','H10','H11','I10']};
 const center=raised('H10',.113);
 call(dive,.22);
 assert.equal(countNear(light,center,.61),0);
 call(dive,.602);
 assert.ok(countNear(light,center,.61)>50);
 call(dive,.765);
 for(const tile of dive.tiles)assert.ok(countNear(ink,raised(tile,.075),.59)>0);
 call(dive,1);
 const final=snapshot();
 call(null,1,{fire:{},airborne:false});
 assert.deepEqual(snapshot(),final);
});

test('Egg effects stay inside the right nest, the golden fan fades, and replay can seek backwards',()=>{
 home();
 const ending={...event,kind:'win',tiles:[],hits:[]};
 call(ending,.553);
 const fan=snapshot();
 assert.ok(light.geometry.drawRange.count>5500);
 for(const actor of ['sun','crescent','star']){
  const center=raised(gate.spawns[actor],.586);
  for(const kind of ['hatch','shatter']){
   call({...event,kind,actor},.549);
   assert.ok(countNear(light,center,.81)>30);
  }
 }
 call(ending,1);
 assert.ok(!light.visible&&!ink.visible);
 call(ending,.553);
 assert.deepEqual(snapshot(),fan);
});

test('Every event stays inside two reusable streams, reduces motion and emits finite geometry at any progress',()=>{
 home();
 const storage=art.hidden.children.map(n=>n.geometry.attributes.position);
 for(const kind of ['gust','launch','dive','hatch','shatter','rebirth','win']){
  const clip=Object.freeze({...event,kind,from:kind==='rebirth'?'C5':'H3'});
  for(const t of [0,.227,.316,.5,.541,.59,.626,.733,.9,1]){
   call(clip,t);
   const full=light.geometry.drawRange.count;
   for(const [i,node] of art.hidden.children.entries()){
    const g=node.geometry,n=g.drawRange.count;
    assert.equal(node.visible,n>0);
    assert.equal(g.attributes.position,storage[i]);
    assert.ok(n<storage[i].count-18,kind+' buffer full at '+t);
    assert.equal(n%3,0);
    for(const a of Object.values(g.attributes))
     assert.ok(a.array.subarray(0,a.itemSize*n).every(Number.isFinite),kind+' invalid vertex at '+t);
   }
   call(clip,t,lit,true);
   if(t===.5)assert.ok(light.geometry.drawRange.count<full,kind);
  }
 }
 call(null,0,lit,true,1);
 const still=snapshot();
 call(null,0,lit,true,6);
 assert.deepEqual(snapshot(),still);
});

const fixture=(paint=new MeshBasicMaterial())=>{
 const world={solids:new Group(),hidden:new Group(),paint};
 const actor=makeBird(world,gate);
 const state=encounter(gate);
 const root=world.solids.getObjectByName('Phoenix');
 const part=name=>world.solids.getObjectByName(name)||world.hidden.getObjectByName(name);
 const frame=(s,e,t,reduce=false,clock=2.15)=>{
  actor.update(s,e,t,clock,reduce,view);
  world.solids.updateMatrixWorld(true);world.hidden.updateMatrixWorld(true);
 };
 return {world,root,frame,state,part,actor};
};
const box=n=>new Box3().setFromObject(n,true);
const poseOf=root=>{
 const nodes=[];
 root.traverse(o=>nodes.push([o.name,o.visible,...o.matrixWorld.elements]));
 return nodes;
};

test('The runtime plants both feet through a sweep, projects the lane, rakes the marked tile and lands back on H3',()=>{
 const {frame,state,root,part,actor}=fixture();
 const zone=['G8','G9','G10','H8','H9','H10','I8','I9','I10'];
 const flying={...state,airborne:true,intents:[{kind:'dive',tiles:zone}]};
 const rise={...event,kind:'launch',tiles:[],hits:[],frame:flying};
 const strike={...event,kind:'dive',to:'H9',tiles:zone,frame:state};
 const gust={...event,kind:'gust',actor:'left',frame:state};
 const floor=gate.point('H3')[1];
 frame(state,null,0);
 const perch=poseOf(root);
 let top=-Infinity,bottom=Infinity;
 for(const t of [.12,.194,.302,.412,.48,.563,.729]){
  frame(state,gust,t);
  for(const side of ['Left','Right'])assert.ok(Math.abs(box(part(side+' talons')).min.y-floor)<.001);
  const tip=pin(part('Left Primaries'),primaryTip(1))[1];
  top=Math.max(top,tip);bottom=Math.min(bottom,tip);
 }
 assert.ok(top-bottom>3.77);
 for(const reduce of [false,true]){
  frame(state,rise,1,reduce);
  assert.ok(root.position.y>floor+2.88);
  const hover=poseOf(root);
  frame(flying,null,0,reduce);
  assert.deepEqual(poseOf(root),hover);
  const ink=part('Firebird · falling copper');
  for(const tile of zone)assert.ok(countNear(ink,raised(tile,.051),1.14));
  assert.equal(countNear(ink,raised('C5',.051),1.14),0);
  frame(flying,strike,.6,reduce);
  const here=gate.point(strike.to);
  const claws=box(part('Left talons')).union(box(part('Right talons')));
  assert.ok(Math.abs(claws.min.y-here[1])<.16&&claws.min.z<here[2]&&claws.max.z>here[2]);
  frame(flying,strike,1,reduce);
  assert.deepEqual(root.position.toArray(),gate.point('H3'));
 }
 frame(state,null,0);
 assert.deepEqual(poseOf(root),perch);
 frame(flying,null,0,true,2);
 const still=poseOf(root);
 frame(flying,null,0,true,17);
 assert.deepEqual(poseOf(root),still);
 actor.dispose();
});

test('The runtime separates hatch, shatter, death and rekindling, then restores all joints on seek',()=>{
 const {frame,state,root,part,actor}=fixture();
 frame(state,null,0);
 const old=poseOf(root),wing=part('Left Primaries').geometry;
 const dead=structuredClone(state);
 unit(dead,'boss').hp=0;unit(dead,'left').hp=0;
 frame(dead,null,0);
 assert.ok(root.visible&&part('Left Primaries').geometry!==wing);
 const next=structuredClone(dead);
 unit(next,'boss').hp=22;Object.assign(unit(next,'sun'),{hp:0,cracked:true});
 const event={kind:'rebirth',actor:'boss',from:'C5',to:'H3',frame:next};
 frame(dead,event,.41);
 frame(dead,event,1);
 const back=poseOf(root);
 frame(next,null,0);
 assert.deepEqual(poseOf(root),back);
 const shell=part('star shell 0');
 const before=box(shell).getSize(new Vector3()).length();
 const cracked=structuredClone(state);
 Object.assign(unit(cracked,'star'),{hp:0,cracked:true});
 const lethal=structuredClone(state);
 unit(lethal,'star').hp=0;
 frame(lethal,null,0);
 assert.equal(box(shell).getSize(new Vector3()).length(),before);
 frame(lethal,{kind:'shatter',actor:'star',from:'H7',to:'H7',frame:cracked},1);
 assert.ok(box(shell).getSize(new Vector3()).length()<.4*before);
 const fledged=structuredClone(state);
 unit(fledged,'star').egg=false;
 frame(state,{kind:'hatch',actor:'star',from:'H7',to:'H7',frame:fledged},.818);
 const chick=part('star fledgling');
 assert.ok(chick.visible);
 frame(fledged,{kind:'peck',actor:'star',from:'H7',to:'H10'},.52);
 assert.ok(countNear(part('Firebird · burning air'),raised('H10',.763),.191)>5);
 assert.ok(Math.hypot(chick.position.x,chick.position.z)<.2);
 frame(fledged,{kind:'strike',hits:[{id:'star',dead:true,hp:0,damage:8}]},1);
 assert.ok(!chick.visible);
 frame(state,null,0);
 assert.ok(!chick.visible);
 assert.equal(part('Left Primaries').geometry,wing);
 assert.deepEqual(poseOf(root),old);
 actor.dispose();
});

test('The ash pass preserves live detail controls and releases only private geometry when the map closes',()=>{
 const shader=new ShaderMaterial({
  uniforms:{detailTier:{value:0}},fragmentShader:'varying vec3 world,restPoint;void main(){gl_FragColor=vec4(1.);}'
 });
 const {world,root,state,part,frame,actor}=fixture(shader);
 const original=structuredClone(state);
 const gust={...event,kind:'gust',actor:'left'};
 frame(original,gust,.54);
 const compact=part('Firebird · burning air').geometry.drawRange.count;
 shader.uniforms.detailTier.value=1;
 frame(original,gust,.54);
 const full=part('Firebird · burning air').geometry.drawRange.count;
 assert.ok(compact>900&&compact<full*.77);
 shader.uniforms.detailTier.value=0;
 unit(state,'boss').hp=0;
 const final={...state,result:'win'};
 const win={kind:'win',actor:'boss',frame:final};
 const mask=part('Falcon mask');
 let shared=0,privatePaint=0,geometry=0;
 shader.addEventListener('dispose',()=>shared++);
 mask.geometry.addEventListener('dispose',()=>geometry++);
 frame(state,win,.52);
 const ash=mask.material;
 assert.notEqual(ash,shader);
 assert.ok(ash.fragmentShader.includes('discard'));
 assert.equal(world.hidden.getObjectByName('Phoenix'),root);
 ash.addEventListener('dispose',()=>privatePaint++);
 assert.equal(ash.uniforms.detailTier,shader.uniforms.detailTier);
 shader.uniforms.detailTier.value=2;
 frame(state,win,.81,true);
 assert.equal(ash.uniforms.detailTier.value,2);
 frame(state,win,1);
 assert.ok(!root.visible);
 frame(final,null,0);
 assert.ok(!root.visible);
 frame(original,null,0);
 assert.ok(root.visible&&world.solids.getObjectByName('Phoenix')===root);
 assert.equal(mask.material,shader);
 frame(state,win,.51);
 actor.dispose();actor.dispose();
 assert.equal(geometry,1);assert.equal(privatePaint,1);assert.equal(shared,0);
 assert.equal(world.hidden.children.length+world.solids.children.length,0);
});

test('Guard through two live flight cycles, with a shadow on the intended lane and a landing after each dive',()=>{
 const {frame,part,root,actor}=fixture();
 const model=rules(gate),centers=[];
 let s=model.start(),rises=0;
 for(let i=0;i<12;i++){
  const result=model.apply(s,'guard');
  assert.ok(result.ok);
  for(const event of result.events){
   if(event.kind==='launch')rises++;
   if(event.kind==='dive'){
    centers.push(event.to);
    frame(s,event,.6);
    const claws=box(part('Left talons')).union(box(part('Right talons')));
    assert.ok(Math.abs(claws.min.y-gate.point(event.to)[1])<.17);
    frame(s,event,1);
    assert.deepEqual(root.position.toArray(),gate.point('H3'));
   }
   s=event.frame;
  }
  s=result.state;
  if(s.airborne){
   const warning=s.intents.find(x=>x.kind==='dive');
   assert.ok(warning?.tiles.length,'An airborne boss must still announce a return');
   frame(s,null,0);
   assert.ok(countNear(part('Firebird · falling copper'),raised(warning.to,.051),1.134)>0);
  }
 }
 assert.equal(rises,2);
 assert.equal(new Set(centers).size,2);
 actor.dispose();
});

test('Veyra’s Hour allows the phoenix to land without a scorch mark, flash or blast',()=>{
 const {frame,part,root,actor}=fixture();
 const model=rules(gate);
 let s=model.start({prior:['veyrahour']});
 for(let j=0;j<3;j++)s=model.apply(s,'guard').state;
 assert.ok(s.airborne&&s.intents.find(e=>e.kind==='dive')?.tiles.length);
 s=model.apply(s,'veyrahour').state;
 let landing;
 for(let j=0;j<3&&!landing;j++){
  const turn=model.apply(s,'guard');
  for(const e of turn.events){
   if(e.kind==='dive'){landing=e;break}
   s=e.frame;
  }
  if(!landing)s=turn.state;
 }
 assert.ok(landing&&landing.power===0&&!landing.tiles.length);
 for(const reduce of [false,true])for(const t of [.409,.56,.6,.681,.831]){
  frame(s,landing,t,reduce);
  const light=part('Firebird · burning air');
  assert.equal(countNear(light,raised(landing.to,.31),.623),0);
 }
 frame(s,landing,1);
 assert.deepEqual(root.position.toArray(),gate.point('H3'));
 actor.dispose();
});
