import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Group,Matrix4,ShaderMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {duration,makeStage,still} from './dist/v3/summons/stage.mjs';
import {orders,rehearse} from './dist/v3/summons/stage-takes.mjs';
import {heroicCalls} from './dist/v3/heroic/rewards.mjs';
import {echoes} from './dist/lantern/honours.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {encounterEchoes} from './dist/lantern/echoes.mjs';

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
 for(const order of ['harvest','vesna','summon','river','kamen','iney','volnya','hunger']){
  assert.equal(records.get(order).event.hits.filter(h=>h.damage>0).length,3);
 }
 for(const order of ['deluge','harbour','vesna','iney']){
  assert.equal(records.get(order).event.hits.filter(h=>h.damage<0).length,3);
 }
 assert.equal(records.get('kamen').event.frame.units.filter(a=>a.ward).length,3);
 assert.equal(records.get('volnya').event.hits.filter(a=>a.focus===2).length,3);
 const bite=records.get('hunger').event;
 assert.equal(find(bite.frame,'mara').ap,1);
 assert.deepEqual(bite.hits.filter(h=>h.damage<0).map(h=>[h.id,h.damage]),[['guard',-24]]);
 assert.throws(()=>duration('unknown'),RangeError);
});

test('Hunger can address all six Lantern Gate targets and return both boons to one caster without clipping a paint stream',async t=>{
 const b=survey('firebird'),battle=rules(b);
 const s=battle.start({cleared:['daybreak'],heroic:{cleared:['daybreak']}});
 const m=s.units.find(u=>u.id==='mara');
 m.hp-=19;
 const event=battle.apply(s,'hunger',m.at).events[0];
 assert.equal(event.tiles.length,6);
 assert.ok(event.hits.some(h=>h.id==='mara'&&h.damage===-19));
 const art={actors:new Group(),solids:new Group(),hidden:new Group(),paint:new ShaderMaterial()};
 const dormant=await encounterEchoes(art,b,{calls:[]});
 assert.equal(dormant.camera(s,event,.3,1),null);
 dormant.dispose();
 const performance=await encounterEchoes(art,b,s);
 t.after(()=>{performance.dispose();art.paint.dispose()});
 const draw=(at,reduce=false)=>{
  const view=performance.camera(s,event,at,.7);
  assert.ok([...view.look,view.yaw,view.pitch,view.span].every(Number.isFinite));
  performance.update(s,event,at,at*5.16,reduce,view);
  const streams=[];
  art.hidden.traverseVisible(mesh=>{
   if(!mesh.geometry)return;
   const {drawRange,attributes}=mesh.geometry;
   assert.ok(drawRange.count>0&&drawRange.count<attributes.position.count);
   const values=attributes.position.array.slice(0,drawRange.count*3);
   assert.ok(values.every(Number.isFinite));
   streams.push(values);
  });
  return streams;
 };
 const contact=draw(.56);
 assert.equal(contact.length,2);
 const wolf=art.solids.getObjectByName('Echo · The Gilded Hunger');
 assert.equal(wolf.visible,true);
 for(const t of [.22,.39,.511,.581,.621,.672,.74,.84,.973])draw(t);
 assert.equal(wolf.visible,false);
 draw(.61,true);
 assert.deepEqual(draw(.56),contact);
 assert.equal(draw(1).length,0);
 performance.dispose();
 assert.equal(art.solids.children.length+art.hidden.children.length,0);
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
  ' getContext(){return {MAX_VIEWPORT_DIMS:1,getParameter:k=>k===1?[4096,4096]:4096,',
  '  FRAMEBUFFER:0x8D40,FRAMEBUFFER_COMPLETE:0x8CD5,checkFramebufferStatus:target=>target===0x8D40?0x8CD5:0}}',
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
 const blessed=u=>event.order!=='hunger'||u.id===event.actor||event.hits.some(h=>h.id===u.id&&h.damage<0);
 const allies=heroicCalls.some(c=>c.order===event.order)?
  event.frame.units.filter(u=>u.side==='hero'&&u.hp>0&&blessed(u)).map(u=>u.at):[];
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
