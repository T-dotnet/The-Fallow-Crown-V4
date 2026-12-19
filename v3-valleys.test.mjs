import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,DoubleSide,Group,MeshBasicMaterial,Ray,Vector2,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {skyline} from './dist/v2/sanctuary-sky.mjs';
import {buildValley} from './dist/v3/valleys/scene.mjs';
import {riverSky} from './dist/v3/valleys/river.mjs';
import {valleyVista} from './dist/v3/valleys/vistas.mjs';

const home={look:[0,1.52,0],pitch:.455,yaw:-.367,span:18};
const state=Object.freeze({turn:1,held:0,bells:Object.freeze([])});
function studio(phone=false){
 return {solids:new Group(),hidden:new Group(),paint:new MeshBasicMaterial({side:DoubleSide}),
  gl:{domElement:{clientWidth:phone?390:1440,clientHeight:phone?844:900}},
  u:{sea:{value:.032},clockTime:{value:0},grain:{value:null},
   horizon:{value:new Vector3()},viewport:{value:new Vector2(1280,800)}}};
}
function stage(id,phone=false){
 const board=campaignBoard(id),art=studio(phone);
 const valley=buildValley(art,board,{});
 const tick=(t=1,v=home,still=false,s=state)=>{
  valley.tick(t,v,still,s);
  art.solids.updateMatrixWorld(true);
 };
 const get=name=>{
  const o=art.solids.getObjectByName(name);
  assert.ok(o,name);return o;
 };
 return {art,board,valley,tick,get};
}
const pose=({mesh})=>{
 const results=[];
 mesh.traverse(o=>results.push([o.visible,...o.matrix.elements]));
 return results;
};
function checkGeometry(mesh){
 const {position,normal,pigment,surface}=mesh.geometry.attributes;
 assert.ok(pigment.array.every(Number.isFinite));
 assert.ok(surface.array.every(Number.isFinite));
 const p=new Vector3(),q=new Vector3(),z=new Vector3(),n=new Vector3();
 for(let i=0;i<position.count;i+=3){
  p.fromBufferAttribute(position,i);
  q.fromBufferAttribute(position,i+1).sub(p);
  z.fromBufferAttribute(position,i+2).sub(p);
  q.cross(z);
  if(!(q.lengthSq()>1e-18))assert.fail(mesh.name+' invalid face '+i);
  for(let j=0;j<3;j++){
   n.fromBufferAttribute(normal,i+j);
   if(!(Math.abs(1-n.lengthSq())<.00001&&n.dot(q)>0))assert.fail(mesh.name+' invalid normal '+(i+j));
  }
 }
 return position.count/3;
}

for(const id of campaignIds)test('V3 miniature · '+id+' keeps the survey clear on a full turn',()=>{
 const {board,art,valley,tick}=stage(id);
 const survey=JSON.stringify([board.cells,board.bridges,board.goals]);
 const {pieces}=valley;
 assert.ok(pieces.length>=2);
 assert.ok(valleyVista(id).every(Number.isFinite));
 let count=0,triangles=0;
 art.solids.traverse(mesh=>{
  if(!mesh.geometry)return;
  count++;
  assert.equal(mesh.material,art.paint);
  triangles+=checkGeometry(mesh);
 });
 assert.ok(triangles>=2000&&triangles<=15500,triangles+' triangles');
 assert.ok(count<=16,count+' paint batches');
 tick(.4);
 const early=pieces.map(pose);
 tick(3.83);
 assert.notDeepEqual(pieces.map(pose),early,'moving detail');
 tick(.4,home,true);
 const still=pieces.map(pose);
 tick(9.47,home,true);
 assert.deepEqual(pieces.map(pose),still,'reduced motion');
 for(const pitch of [.423,.455,.69]){
  tick(2.91,{...home,pitch});
  for(const p of pieces)assert.ok(p.mesh.visible,p.mesh.name+' visible from home');
 }

 // A geometric test independent of the production slab intersection.
 // Cast rays from both shoulders, heads and the foot of every target
 // through the bounds of the rendered objects, including their children.
 const ray=new Ray(),hit=new Vector3(),visible=new Box3();
 let cut=false;
 for(let j=0;j<16;j++){
  const yaw=home.yaw+Math.PI*j/8,x=Math.sin(yaw),z=Math.cos(yaw);
  const pitch=j===0?.455:.439+.342*(1-Math.cos(yaw))*.5;
  art.u.sea.value=board.seaLevels[j%3];
  tick(j*.573,{...home,yaw,pitch},false,{...state,bells:j%2?board.goals:[],held:j%3});
  ray.direction.set(x,Math.tan(pitch),z).normalize();
  for(const piece of pieces){
   if(!piece.mesh.visible){cut=true;continue}
   visible.setFromObject(piece.mesh,true);
   for(const q of board.cells)for(const side of [-.238,0,.238]){
    for(const dy of [.041,1.53]){
     ray.origin.set(q.x+side*z,q.y+dy,q.z-side*x);
     if(ray.intersectBox(visible,hit))assert.fail(piece.mesh.name+' masked '+q.id+' at '+j);
    }
   }
  }
 }
 assert.ok(cut,'the orbit exercises a cutaway');
 assert.equal(JSON.stringify([board.cells,board.bridges,board.goals]),survey);
 const phone=stage(id,true);
 phone.tick(.381,{...home,pitch:.69});
 for(const p of phone.valley.pieces)assert.ok(p.mesh.visible,p.mesh.name+' on a portrait phone');
});

test('The swifts and courier complete a banked turn above the board on phones',()=>{
 for(const id of ['ford','letter']){
  const {valley,tick}=stage(id,true);
  const birds=valley.pieces.filter(piece=>piece.flight);
  assert.equal(birds.length,1);
  const [bird]=birds,wing=bird.mesh.children[0];
  assert.equal(wing.children.length,1,'jointed wrist');
  const bounds=new Box3();
  for(let i=0;i<64;i++){
   tick(i*.141,{...home,pitch:.69});
   assert.ok(bird.mesh.visible);
   assert.ok(bird.box.containsBox(bounds.setFromObject(bird.mesh,true)));
  }
 }
});

test('V3 tide and objectives move their fittings, including undo',()=>{
 const f=stage('ferry');
 f.tick(1,home,true);
 const door=f.get('The door from Candle Row');
 assert.equal(door.position.y,.032);
 f.art.u.sea.value=.335;f.tick(11,home,true);
 assert.equal(door.position.y,.335);
 for(const [id,title,changes,property] of [
  ['kiln','Oxide sparks',{bells:['C2']},m=>m.visible],
  ['gate','Sluice tally -1',{held:1},m=>m.position.y],
  ['letter','Enamel bird · west',{bells:['C3']},m=>m.rotation.y],
  ['honey','Saved skep 1',{bells:['G2','C5']},m=>m.visible],
  ['gorge','Answering light -1',{bells:['D4']},m=>m.visible],
  ['gorge','Hand of the moon clock',{bells:['D4'],turn:8,until:9},m=>m.rotation.z],
  ['mill','Finishing gear -1',{braked:true},m=>m.rotation.z],
  ['thresh','Countershaft -1',{result:'win'},m=>m.rotation.x]
 ]){
  const {tick,get}=stage(id),o=get(title);
  tick();const before=property(o);
  tick(1,home,false,{...state,...changes});assert.notEqual(property(o),before,title);
  tick();assert.equal(property(o),before,title+' after undo');
 }
});

test('The river clears off-grid rocks in each direction and the sky moves independently of picking',async()=>{
 const art=studio(),sky=await skyline(art);
 const source=readFileSync(new URL('./dist/shrine/lacquer.mjs',import.meta.url),'utf8');
 const shader=source.slice(source.indexOf('const seaFragment='),source.indexOf('const finishVertex='));
 art.water={material:{fragmentShader:shader,uniforms:art.u}};
 const board=campaignBoard('ford');
 const {Forge}=await import('./dist/shrine/forge.mjs');
 const bank=new Forge();
 bank.box([0,0,0],[1,.65,1],'897365');
 bank.bake(art.solids,art.paint,[8.417,.12,3.862]);
 const valley=buildValley(art,board,{});
 const mat=art.water.material;
 assert.ok(mat.fragmentShader.includes('alongRiver'));
 const gold=art.hidden.getObjectByName('The far river').material;
 assert.ok(gold.fragmentShader.includes('glazeHeight'));
 for(let i=0;i<24;i++){
  const yaw=i*Math.PI/12,x=Math.sin(yaw),z=Math.cos(yaw);
  const v={...home,yaw,look:[.313,2.7,-.178]},prior=structuredClone(v);
  const adjusted=valley.tick(.81,v,false,state);
  sky(adjusted);
  assert.deepEqual(v,prior);
  const distance=mat.uniforms.riverBank.value;
  assert.ok(distance>=-8.417*x-3.862*z+.45);
  assert.ok(Math.abs((adjusted.look[0]-v.look[0])*z-(adjusted.look[2]-v.look[2])*x)<1e-8);
  assert.ok(Math.abs((adjusted.look[0]-v.look[0])*x+(adjusted.look[2]-v.look[2])*z+7.64-distance)<1e-8);
 }
 const other={fragmentShader:'custom water'};
 assert.equal(riverSky({water:{material:other}},board)(home),home);
 assert.deepEqual(other,{fragmentShader:'custom water'});
});
