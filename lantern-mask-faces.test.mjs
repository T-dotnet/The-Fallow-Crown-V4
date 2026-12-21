import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,DoubleSide,ShaderMaterial,Vector3,Raycaster} from './dist/shrine/vendor/three.module.min.js';
import {ENAMEL,ENEMY,SKIN} from './dist/shrine/forge.mjs';
import {makeFoes,poseFoe} from './dist/lantern/foes.mjs';

// The near eye must be visible from either side of the fighter. Use
// points inside the moving visor, including its tilt towards the temple.
const faces=[
 ['quarry','mire',52,.064,3.19],
 ['rimeway','mire',50,.133,1.869],
 ['stormlift','extra',49,.209,2.344],
 ['quarry','extra',0],
 ['stormlift','mire',0]
];
const field=()=>({actors:new Group(),paint:new ShaderMaterial({side:DoubleSide,uniforms:{detailTier:{value:.57}}})});
async function rig(art,id,key){
 return (await makeFoes(art,{id},{units:[{id:key,side:'enemy'}]}))[key];
}
function sight(part,root,p,dx,dy){
 const target=part.localToWorld(p.clone());
 const eye=part.localToWorld(p.clone().add(new Vector3(dx,dy,1)));
 return new Raycaster(eye,target.sub(eye).normalize()).intersectObject(root)[0];
}
test('Both masked eyes stay clear of the pick, lance and ribbons, and machine shutters clear the beam',async()=>{
 const art=field();
 for(const [id,key,x,tilt] of faces){
  const a=await rig(art,id,key),part=a.root.getObjectByName(x?'Visor':'Eye of the prison');
  const {surface,pigment}=part.geometry.attributes;
  for(const action of [{},{move:1},{guard:1},{attack:.27},{attack:.52}]){
   poseFoe(a,.68,action);a.root.updateMatrixWorld(true);
   for(const s of [-1,1]){
    const p=x?new Vector3(s*x*.001,(147+(x-52)*tilt)*.001,(166-.0043*x*x)*.001):new Vector3(0,.001,.227);
    for(const [dx,dy] of [[0,.1],[.78,.25],[.73,.59]]){
     const hit=sight(part,a.root,p,dx*s,dy);
     const label=a.type+' '+JSON.stringify(action)+' at '+dx*s+', '+dy;
     assert.equal(hit?.object.name,part.name,label);
     assert.equal(surface.getX(hit.face.a),ENAMEL,label);
     assert.ok(new Vector3().fromBufferAttribute(pigment,hit.face.a).length()<.19,label);
    }
   }
   const weapon=a.root.getObjectByName('Working hand');
   if(!weapon)continue;
   // The socket itself lies on the tip, including during a moving guard.
   const tip=weapon.worldToLocal(new Vector3(...a.contact()));
   const v=new Vector3(),pos=weapon.geometry.attributes.position;
   let nearest=Infinity;
   for(let i=0;i<pos.count;i++)nearest=Math.min(nearest,v.fromBufferAttribute(pos,i).distanceTo(tip));
   assert.ok(nearest<1e-5,a.type+' detached weapon contact');
  }
 }
});

test('The upper eyelids physically cover the pupil and rewind in the same visor draw',async()=>{
 for(const [id,key,x,tilt,blink] of faces){
  if(!x)continue;
  const a=await rig(field(),id,key),part=a.root.getObjectByName('Visor');
  const {surface,position}=part.geometry.attributes;
  const first=position.array.slice();
  for(const [t,params,tag] of [[blink,{},SKIN],[blink,{reduce:true},ENAMEL],[.68,{fall:1},SKIN],[.68,{},ENAMEL]]){
   poseFoe(a,t,params);a.root.updateMatrixWorld(true);
   for(const s of [-1,1]){
    const p=new Vector3(s*x*.001,(147+(x-52)*tilt)*.001,(166-.0043*x*x)*.001);
    const hit=sight(part,part,p,s*.54,.19);
    assert.equal(surface.getX(hit.face.a),tag,a.type+' lid at '+t);
   }
  }
  assert.deepEqual(position.array,first);
 }
});

test('Workshop paintings share the visor or lens draw, upgrade once and release both texture sizes',async t=>{
 const {document,Path2D}=globalThis;
 t.after(()=>{
  if(document===undefined)delete globalThis.document;else globalThis.document=document;
  if(Path2D===undefined)delete globalThis.Path2D;else globalThis.Path2D=Path2D;
 });
 globalThis.Path2D=class{};
 globalThis.document={createElement(){
  const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(g,k)=>g[k]??(()=>{})});
  return {getContext:()=>ctx};
 }};
 for(const [id,key,x] of faces){
  const art=field(),a=await rig(art,id,key);
  const piece=a.root.getObjectByName(x?'Visor':'Eye of the prison');
  const {material,geometry}=piece,slot=material.uniforms.enemyMap;
  const {surface,uv}=geometry.attributes;
  assert.ok(surface.array.includes(ENEMY));
  for(let i=0;i<surface.count;i++)if(surface.getX(i)===ENEMY){
   assert.ok(uv.getX(i)>0&&uv.getX(i)<1&&uv.getY(i)>0&&uv.getY(i)<1,a.type);
  }
  const small=slot.value;
  let releases=0;
  small.addEventListener('dispose',()=>releases++);
  assert.ok(small.image.width<=512);
  material.onBeforeRender();
  assert.equal(slot.value,small);
  art.paint.uniforms.detailTier.value=1;
  material.onBeforeRender();
  const full=slot.value;
  full.addEventListener('dispose',()=>releases++);
  assert.equal(releases,1);
  assert.ok(full.image.width>=2*small.image.width);
  material.onBeforeRender();
  assert.equal(slot.value,full);
  material.dispose();
  assert.equal(releases,2);
 }
});
