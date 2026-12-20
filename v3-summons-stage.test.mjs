import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Matrix4,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {duration,makeStage,still} from './dist/v3/summons/stage.mjs';
import {orders,rehearse} from './dist/v3/summons/stage-takes.mjs';
import {heroicCalls} from './dist/v3/heroic/rewards.mjs';
import {echoes} from './dist/lantern/honours.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';

const names={...Object.fromEntries(heroicCalls.map(e=>[e.order,'Echo · '+e.label])),vesna:'Vesna’s Reprieve',harvest:'Summon · Gilded Thresher',deluge:'Summon · Rain Crown',
 veyrahour:'Summon · Veyra’s Hour',summon:'Echo · The Phoenix',bastion:'Echo · The Gatekeeper',
 harbour:'Echo · The Ferryman',river:'Echo · The Open River',oath:'The Ferryman’s Oath'};

test('The gallery stages real orders, including ward, healing, revival and dousing',()=>{
 const battle=rules(survey('quarry'));
 const {cast,records}=rehearse(battle);
 assert.deepEqual(orders,[...[...echoes,...heroicCalls].map(item=>item.order),'oath']);
 assert.deepEqual(cast.calls,orders.slice(0,-1));
 for(const order of orders){
  assert.ok(duration(order)>4&&duration(order)<7);
  assert.ok(still(order)>.1&&still(order)<.8);
  const {state,event}=records.get(order);
  assert.equal(event.order,order);
  assert.ok(battle.targets(state,order).includes(event.to));
  assert.deepEqual(battle.apply(state,order,event.to).events[0],event);
  assert.ok(state.units.every(u=>!u.ward));
 }
 const find=(s,id)=>s.units.find(a=>a.id===id);
 assert.equal(records.get('oath').event.actor,'guard');
 assert.equal(find(records.get('oath').event.frame,'mara').ward,true);
 assert.equal(records.get('bastion').event.frame.units.filter(a=>a.ward).length,3);
 assert.equal(records.get('veyrahour').event.stopped.length,3);
 assert.ok(Object.keys(records.get('harbour').state.fire).length);
 assert.deepEqual(records.get('harbour').event.frame.fire,{});
 assert.equal(find(records.get('summon').state,'sela').hp,0);
 assert.ok(find(records.get('summon').event.frame,'sela').hp>0);
 for(const order of ['harvest','vesna','summon','river','kamen','iney','volnya']){
  assert.equal(records.get(order).event.hits.filter(h=>h.damage>0).length,3);
 }
 for(const order of ['deluge','harbour','vesna','iney']){
  assert.equal(records.get(order).event.hits.filter(h=>h.damage<0).length,3);
 }
 assert.equal(records.get('kamen').event.frame.units.filter(a=>a.ward).length,3);
 assert.equal(records.get('volnya').event.hits.filter(a=>a.focus===2).length,3);
 assert.throws(()=>duration('unknown'),RangeError);
});

// Submit the full battlefield to a recording renderer. Keep the actual
// materials, rigs, cameras, clip resolver and effects. The only omissions
// are the texture fetch and the GPU calls at the end of each pass.
function recordingRenderer(t){
 const vendor=new URL('./dist/shrine/vendor/three.module.min.js',import.meta.url);
 const bridge=[
  'export * from "'+vendor+'";',
  'import {Texture} from "'+vendor+'";',
  'export class TextureLoader {async loadAsync(){return new Texture()}}',
  'export class WebGLRenderer {',
  ' constructor({canvas}){this.canvas=canvas}',
  ' capabilities={maxTextureSize:4096,getMaxAnisotropy:()=>1};',
  ' info={reset(){}};',
  ' getContext(){return {MAX_VIEWPORT_DIMS:1,getParameter:k=>k===1?[4096,4096]:4096}}',
  ' setSize(){} clear(){} setClearColor(){}',
  ' setRenderTarget(q){this.target=q}',
  ' render(scene,camera){if(this.target?.depthTexture&&!scene.overrideMaterial){',
  '  scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);',
  '  this.canvas.scene=scene;this.canvas.camera=camera;this.canvas.frames++;',
  ' }}',
  ' dispose(){this.canvas.disposed++}',
  '}'
 ].join('\n');
 const hook=registerHooks({resolve(spec,ctx,next){
  if(spec!=='./vendor/three.module.min.js'||!/(lacquer|companion-faces)\.mjs$/.test(ctx.parentURL))return next(spec,ctx);
  return {url:'data:text/javascript,'+encodeURIComponent(bridge),shortCircuit:true};
 }});
 t.after(()=>hook.deregister());
 const paint=new Proxy({}, {get:()=>()=>({addColorStop(){}})});
 const environment={window:{devicePixelRatio:1},location:new URL('https://example.test/v3/summons/?battle=daybreak'),Path2D:class{},
  document:{createElement:()=>({getContext:()=>paint}),documentElement:{dataset:{edition:'v3',campaign:'true',encounter:'lantern',gallery:'summons'}}},
  localStorage:{getItem(){assert.fail('read a campaign save')},setItem(){assert.fail('changed a campaign save')}}};
 for(const [key,value] of Object.entries(environment)){
  const prev=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>prev?Object.defineProperty(globalThis,key,prev):delete globalThis[key]);
 }
 return {frames:0,disposed:0};
}

function visibleModels(canvas){
 const {camera,scene}=canvas;
 const lens=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const mvp=new Matrix4(),p=new Vector3();
 assert.ok(lens.elements.every(Number.isFinite));
 const result={};
 scene.traverseVisible(node=>{
  const order=orders.find(order=>names[order]===node.name);
  if(!order)return;
  let triangles=0;
  node.traverseVisible(piece=>{
   if(!piece.isMesh||piece.material?.transparent)return;
   assert.ok(piece.matrixWorld.elements.every(Number.isFinite));
   mvp.multiplyMatrices(lens,piece.matrixWorld);
   const positions=piece.geometry.attributes.position;
   for(let i=0;i<positions.count;i++){
    p.fromBufferAttribute(positions,i).applyMatrix4(mvp);
    if(!(Math.abs(p.x)<.98&&Math.abs(p.y)<.98&&Math.abs(p.z)<1)){
     assert.fail(order+' silhouette cropped at '+p.toArray().join(', '));
    }
   }
   triangles+=positions.count/3;
  });
  if(triangles>100)result[order]=triangles;
 });
 return Object.keys(result);
}

// The impact has to be in the picture as well. Inspect the active ranges
// of the changing light and enamel buffers in the real camera's projection.
function assertImpacts({scene,camera},board,event,ratio){
 const lens=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const mvp=new Matrix4(),p=new Vector3();
 const allies=heroicCalls.some(c=>c.order===event.order)?
  event.frame.units.filter(u=>u.side==='hero'&&u.hp>0).map(u=>u.at):[];
 const targets=[...event.tiles,...allies].map(q=>{
  const [x,y,z]=board.point(q);
  const point=new Vector3(x,y+.9,z).applyMatrix4(lens);
  assert.ok(Math.max(Math.abs(point.x),Math.abs(point.y))<.9,event.order+' misses '+q);
  return {point,q,seen:0};
 });
 scene.traverseVisible(mesh=>{
  const draw=mesh.geometry?.drawRange;
  if(!draw||!Number.isFinite(draw.count)||!draw.count)return;
  mvp.multiplyMatrices(lens,mesh.matrixWorld);
  const positions=mesh.geometry.attributes.position;
  for(let i=draw.start;i<draw.start+draw.count;i+=3){
   p.fromBufferAttribute(positions,i).applyMatrix4(mvp);
   if(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))>=1)continue;
   for(const hit of targets){
    if(Math.hypot((hit.point.x-p.x)*ratio,hit.point.y-p.y)<.173)hit.seen++;
   }
  }
 });
 for(const {q,seen} of targets)assert.ok(seen>40,event.order+' has no effect on '+q);
}
test('Both aspect extremes frame every miniature and its impact on the real V3 map',async t=>{
 const canvas=recordingRenderer(t),stages=[];
 const stage=await makeStage(canvas,key=>stages.push(key));
 t.after(()=>stage.dispose());
 assert.deepEqual(stages,['paint','cast','effects']);
 const {seconds}=await import('./dist/lantern/battle.mjs');
 const {board,rules}=await import('./dist/v2/edition.mjs');
 const {records}=rehearse(rules);
 assert.equal(board.id,'quarry');
 for(const [w,h,reduce] of [[556,926,true],[850,305,false]]){
  stage.resize(w,h,1);
  for(const order of orders){
   const {event}=records.get(order);
   assert.equal(duration(order),seconds(event,{}));
   stage.draw(order,still(order),{reduce});
   assert.deepEqual(visibleModels(canvas),[order],order+' at '+w+'/'+h);
   assert.ok(canvas.scene.getObjectByName('Varda · quarry · outer shore'));
   stage.draw(order,order==='vesna'?.478:order==='oath'?.798:.623,{reduce});
   assertImpacts(canvas,board,event,w/h);
  }
 }
 stage.draw('oath',1);
 assert.deepEqual(visibleModels(canvas),[]);
 const submitted=canvas.frames;
 stage.dispose();stage.dispose();stage.draw('river',.36);
 assert.equal(canvas.frames,submitted);
 assert.equal(canvas.disposed,1);
});
