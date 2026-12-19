import {test} from 'node:test';
import assert from 'node:assert/strict';
import {group,dot,sub} from './dist/shrine/forge.mjs';
import {Vector3} from './dist/shrine/vendor/three.module.min.js';
import {axes} from './dist/shrine/director.mjs';
import {buildTown,townView,tavernView,marketView,townAnchors} from './dist/shrine/loafbridge.mjs';
import {inn,hall} from './dist/shrine/loafbridge-stalls.mjs';

// Match the renderer's two scene layers without a DOM, canvas or running clock.
function studio(){
 const u={};
 for(const k of ['horizon','deepTint','shoalTint','flame','energy','spell'])u[k]={value:new Vector3()};
 for(const k of ['climate','night','veil','sea','tide','beacon','hit','focus'])u[k]={value:0};
 return {solids:group(),hidden:group(),u};
}

test('Loafbridge builds in batches and every winter effect supports reduced motion and replay',async()=>{
 const art=studio(),town=buildTown(art);
 await town.ready;
 const {root,effects}=town;
 assert.equal(root.parent,art.solids);
 assert.equal(effects.parent,art.hidden);
 assert.ok(root.children.length<=12&&effects.children.length<=3);
 const span=root.children.find(m=>m.name.includes('stone span'));
 assert.ok(span.geometry.boundingSphere.radius>2);
 const shop=root.getObjectByName('The Crooked Loaf'),market=root.getObjectByName('Flour Exchange');
 assert.ok(shop.position.x<0&&market.position.x>0);
 for(const layer of [root,effects])for(const mesh of layer.children){
  const attributes=mesh.geometry.attributes;
  for(const [name,attr] of Object.entries(attributes)){
   assert.equal(attr.count,attributes.position.count,name);
   assert.ok(attr.array.every(Number.isFinite),mesh.name+' '+name);
  }
 }
 const ice=root.children.find(m=>m.name.includes('Snow ice')),fire=root.children.find(m=>m.name.includes('fire'));
 const weather=effects.children.find(m=>m.material.uniforms.seconds);
 function sample(t,still=false){
  town.tick(t,town.view,still);
  return {ice:ice.position.toArray(),fire:fire.geometry.attributes.position.array.slice(),
   weather:weather.material.uniforms.seconds.value,beacon:art.u.beacon.value};
 }
 const a=sample(1.453),b=sample(3.21);
 assert.equal(art.u.climate.value,6);
 assert.notDeepEqual(a.ice,b.ice);
 assert.notDeepEqual(a.fire,b.fire);
 assert.notEqual(a.weather,b.weather);
 assert.notEqual(a.beacon,b.beacon);
 assert.deepEqual(sample(.317,true),sample(99.1,true));
 assert.deepEqual(sample(1.453),a);
});

test('Both town labels project below their own shops and close views leave room for the shop menu',()=>{
 const {right,up}=axes(townView.yaw,townView.pitch);
 for(const [key,store,view] of [['tavern',inn,tavernView],['market',hall,marketView]]){
  const delta=sub(townAnchors[key],store);
  assert.ok(Math.abs(dot(delta,right))<.702);
  assert.ok(dot(delta,up)<0);
  const close=axes(view.yaw,view.pitch);
  // On wide screens the world camera shifts right by .197 spans for the menu.
  const x=.5-.197+dot(sub(store,view.look),close.right)/view.span;
  assert.ok(x>.24&&x<.398);
 }
 // Include both landscape and portrait paint sizes. Use the wider of the
 // two measured buttons at each size as the spacing requirement.
 for(const [w,h,head,foot,label] of [[1366,800,88,76,305],[844,390,53,61,195],
  [568,320,53,69,195],[390,844,63,126,180],[320,568,63,126,147]]){
  const height=Math.max(.56,1-(head+foot)/h),span=townView.span*Math.max(.951,w/h/height/2.08);
  const x=key=>.5+dot(sub(townAnchors[key],townView.look),right)/span;
  assert.ok(x('tavern')>.18&&x('market')<.81);
  assert.ok((x('market')-x('tavern'))*w>label+8);
 }
});
