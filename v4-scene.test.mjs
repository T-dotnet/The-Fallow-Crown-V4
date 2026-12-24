import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial,Vector2,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {workshop,tempera} from './dist/v4/scene/tempera.mjs';
import {skyline} from './dist/v2/sanctuary-sky.mjs';
import {paintSource} from './dist/shrine/lacquer.mjs';
import {company} from './dist/v2/company.mjs';
import {enemy as watch} from './dist/v2/glassfen/foes.mjs';
import {enemy as choir} from './dist/v2/foes.mjs';
import {veyra} from './dist/varda/cast-veyra.mjs';
import {makeFoes,poseFoe} from './dist/lantern/foes.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {wearJob} from './dist/shrine/vesture.mjs';
import {cells,seaLevels} from './dist/v2/glassfen/board.mjs';
import {outline,quarry,quarryDisplay} from './dist/v4/scene/profile.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {makeIslands} from './dist/v3/finale/islands.mjs';

function studio(){
 const u={horizon:{value:new Vector3()},grain:{value:null},clockTime:{value:0},
  viewport:{value:new Vector2(1440,900)},sea:{value:.032},eye:{value:new Vector3(0,0,1)}};
 return {actors:new Group(),hidden:new Group(),camera:new Group(),paint:new ShaderMaterial(),u};
}

const turns=(art,s,scene,event)=>{
 scene.turn(s,event);
 scene.frame();
 return art.hidden.children.filter(o=>o.name==='Active turn'&&o.visible);
};

test('Glassfen’s basin contains every tile corner and the highest tide',()=>{
 const art=studio();
 art.u.gouache={value:null};
 art.u.pigments={value:null};
 art.u.sun={value:new Vector3(-.84,1,.43).normalize()};
 art.illumination=workshop(art);
 const pool=art.illumination.basin(art);
 const sides=outline(),surface=pool.attributes.position;
 assert.equal(surface.count,3*sides.length);
 for(const [i,[x,,z]] of sides.entries()){
  const [a,,b]=sides[(i+1)%sides.length];
  assert.ok(Math.abs(surface.getX(3*i+1)-x)<.01&&Math.abs(surface.getY(3*i+1)+z)<.01);
  for(const tile of cells)for(const s of [-.5,.5])for(const t of [-.5,.5]){
   assert.ok((a-x)*(tile.z+t-z)-(b-z)*(tile.x+s-x)<0,tile.id);
  }
 }
 const casework=art.hidden.getObjectByName('Glassfen · Lacquer and gold leaf');
 const table=art.hidden.getObjectByName('Glassfen · Indigo table');
 for(const fixture of [casework,table]){
  assert.equal(fixture.material.uniforms.gouache,art.u.gouache);
  assert.equal(fixture.material.uniforms.pigments,art.u.pigments);
  assert.ok(fixture.material.fragmentShader.includes(art.illumination.paintMap));
 }
 const rim=casework.geometry;
 rim.computeBoundingBox();
 assert.ok(rim.boundingBox.max.y>Math.max(...seaLevels));
 for(const geo of [pool,rim])for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite));
});

test('The standard quarry holds the survey, wheel and barge inside its painted rim',async()=>{
 const board=survey('quarry'),art=studio();
 assert.equal(quarryDisplay(board),true);
 assert.equal(quarryDisplay(survey('quarry',true)),false);
 assert.equal(quarryDisplay(survey('rimeway')),false);
 art.solids=new Group();
 art.diorama=quarry;
 art.illumination=workshop(art);
 const basin=art.illumination.basin(art,quarry);
 const sides=outline(0,0,quarry);
 assert.equal(basin.attributes.position.count,3*sides.length);
 assert.ok(art.hidden.getObjectByName('Sunstone Quarry · Lacquer and gold leaf'));
 const inside=(x,z)=>sides.every(([u,,v],i)=>{
  const [a,,b]=sides[(i+1)%sides.length];
  return (a-u)*(z-v)-(b-v)*(x-u)<0;
 });
 for(const cell of board.cells)for(const x of [-.5,.5])for(const z of [-.5,.5])
  assert.ok(inside(cell.x+x,cell.z+z),cell.id);
 const islands=await makeIslands(art,board);
 const wheel=islands.root.getObjectByName('Buckets of the quarry drain');
 const view={yaw:-.367,pitch:.603,span:22,look:[0,1,0]};
 islands.update(1,{bells:[]},view);
 const initial=wheel.rotation.z;
 islands.update(1,{bells:['J8']},view);
 assert.notEqual(wheel.rotation.z,initial);
 assert.ok(wheel.parent.visible&&islands.root.getObjectByName('Cut marble for the palace').visible);
 islands.root.updateMatrixWorld(true);
 const point=new Vector3();
 islands.root.traverse(o=>{
  if(!o.isMesh)return;
  const attr=o.geometry.attributes.position;
  for(let i=0;i<attr.count;i++){
   point.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld);
   assert.ok(inside(point.x,point.z),o.name);
  }
 });
});

test('The embroidered cape and comb return when Mara changes back to Warden',()=>{
 const art=studio();
 art.illumination=workshop(art);
 const mara=soldier('mara',art);
 const hasChart=a=>a.cape.geometry.attributes.uv.array.some(x=>x>=8);
 assert.ok(hasChart(mara));
 assert.equal(hasChart(soldier('mara',studio())),false);
 art.illumination.dress(mara);
 const crown=mara.root.getObjectByName('Vesna’s comb');
 assert.ok(crown.visible);
 assert.ok(crown.geometry.attributes.normal.array.every(Number.isFinite));
 wearJob(mara,art,'saint');
 art.illumination.dress(mara);
 assert.ok(!crown.visible);
 wearJob(mara,art,'warden');
 assert.ok(crown.visible&&hasChart(mara));
 assert.equal(mara.root.getObjectsByProperty('name','Vesna’s comb').length,1);
 assert.equal(art.hidden.children.length,0);
});

test('A single V4 nimbus follows the acting fighter through movement and inspection',()=>{
 const art=studio(),scene=workshop(art);
 const s={active:'mara',units:[{id:'mara',hp:40,side:'hero'},{id:'ivo',hp:31,side:'hero'},
  {id:'mire',hp:18,side:'enemy'}]};
 const cast={...company(art,s),mire:watch(art,'mire')};
 cast.mara.root.position.x=-4;
 cast.ivo.root.position.x=1;
 cast.mire.root.position.x=5;
 scene.field(cast,s);
 scene.field(cast,s);
 assert.equal(art.hidden.children.filter(o=>o.name==='Active turn').length,1);
 const [disc]=turns(art,s,scene);
 const project=([x,y])=>[x*100,100-y*100];
 const [cx,cy,r,h]=scene.haloBounds(project);
 assert.deepEqual([cx,cy],project(disc.position.toArray()));
 assert.ok(r>25&&r<32&&r===h);
 assert.ok(disc.position.x<-3);
 const where=disc.position.clone();
 s.target='mire';s.cursor='ivo';
 assert.deepEqual(turns(art,s,scene,{kind:'inspect',actor:'mire'}),[disc]);
 assert.deepEqual(disc.position,where);
 assert.deepEqual(turns(art,s,scene,{kind:'attack',actor:'mire',target:'mara'}),[disc]);
 assert.ok(disc.position.x>4);
 s.active='ivo';
 turns(art,s,scene);
 assert.ok(Math.abs(disc.position.x-1)<.25);
 const y=disc.position.y;
 cast.ivo.root.position.y+=.49;
 art.camera.rotation.y=.78;
 scene.frame();
 assert.ok(Math.abs(disc.position.y-y-.49)<1e-6);
 assert.ok(disc.quaternion.equals(art.camera.quaternion));
});

test('V4 hides the nimbus after defeat, surrender, exit, or the last turn',()=>{
 const art=studio(),scene=workshop(art),mire=watch(art,'mire');
 const unit={id:'mire',side:'enemy',hp:20},s={active:unit.id,units:[unit]};
 scene.field({mire},s);
 assert.equal(turns(art,s,scene).length,1);
 for(const change of [{hp:0},{safe:true},{yielded:true},{dead:true}]){
  assert.equal(turns(art,{...s,units:[{...unit,...change}]},scene).length,0);
 }
 for(const result of ['win','loss']){
  assert.equal(turns(art,{...s,result},scene).length,0);
  assert.equal(turns(art,s,scene,{kind:result,actor:'mire'}).length,0);
 }
 assert.equal(turns(art,s,scene,{kind:'thaw',actor:'field'}).length,0);
 mire.root.visible=false;
 assert.equal(turns(art,s,scene).length,0);
 mire.root.visible=true;
 assert.equal(turns(art,s,scene).length,1);
 mire.root.removeFromParent();
 scene.frame();
 assert.equal(art.hidden.getObjectByName('Active turn').visible,false);
});

test('Choir, Veyra and Lantern enemy turns use their own animated head or eye',async()=>{
 const art=studio(),scene=workshop(art);
 const foes={knight:choir(art,'knight'),east:choir(art,'cantor'),boss:veyra(art)};
 art.actors.add(foes.knight.root,foes.east.root);
 const units=['mire','extra','thorn'].map(id=>({id,side:'enemy',hp:20}));
 for(const id of ['quarry','rimeway','stormlift']){
  for(const a of Object.values(await makeFoes(art,{id},{units}))){
   poseFoe(a,.8,{attack:.44});
   foes[a.type]=a;
  }
 }
 const state={active:'knight',units:Object.keys(foes).map(id=>({id,side:'enemy',hp:24}))};
 scene.field(foes,state);
 const mounts={knight:foes.knight.head,east:foes.east.head,boss:'Cavalry helmet',mason:'Visor',
  duelist:'Visor',kite:'Visor',wolf:'Brow',bull:'Brow',sentinel:'Eye of the prison',
  coil:'Eye of the prison',crane:'Crimson poll',eel:'Antennae'};
 for(const [id,part] of Object.entries(mounts)){
  const pivot=typeof part==='string'?foes[id].root.getObjectByName(part):part;
  const visible=turns(art,state,scene,{kind:'attack',actor:id});
  assert.equal(visible.length,1,id);
  const disc=visible[0],at=disc.position.clone();
  assert.ok(at.distanceTo(pivot.getWorldPosition(new Vector3()))<.55,id);
  pivot.position.x+=.2;
  scene.frame();
  assert.ok(disc.position.distanceTo(at)>.11,id+' follows the skull');
 }
});

test('Dusk and tempera belong to V4 only, with no extra sky geometry',async()=>{
 const original=studio(),four=studio();
 four.illumination=workshop(four);
 await skyline(original);
 await skyline(four);
 assert.equal(original.hidden.children.length,1);
 assert.equal(four.hidden.children.length,1);
 assert.ok(four.hidden.children[0].material.fragmentShader.includes(four.illumination.sky));
 assert.ok(!original.hidden.children[0].material.fragmentShader.includes(four.illumination.sky));
 assert.ok(!paintSource().includes(tempera));
 assert.ok(paintSource(tempera).includes(tempera));
 for(const sky of [four.illumination.sky,four.illumination.lateSky]){
  assert.match(sky,/dusk/);
  assert.doesNotMatch(sky,/incision|orbit/);
 }
});

test('the company selection reuses one battle halo when switching or refitting figures',()=>{
 const art=studio(),scene=workshop(art)
 const actors=company(art,{units:[{id:'mara',side:'hero',hp:40},{id:'ivo',side:'hero',hp:31}]})
 for(const [i,actor] of [actors.mara,actors.ivo,actors.mara].entries()){
  actor.root.position.x=i*3
  scene.highlight(actor)
  scene.frame()
  const rings=art.hidden.children.filter(o=>o.name==='Active turn')
  assert.equal(rings.length,1)
  assert.ok(rings[0].visible)
  assert.ok(Math.abs(rings[0].position.x-i*3)<.25)
 }
 scene.highlight(null)
 scene.frame()
 assert.equal(art.hidden.getObjectByName('Active turn').visible,false)
})
