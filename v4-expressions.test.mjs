import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial,Vector4} from './dist/shrine/vendor/three.module.min.js';
import {Forge,FACE} from './dist/shrine/forge.mjs';
import {expressionAt,fitExpression} from './dist/v4/scene/expressions.mjs';
import {shotEvent,response} from './dist/v2/effects-motion.mjs';

const sample=(id,e,t,opts={},time=3)=>expressionAt(new Vector4(),id,e,t,time,opts).toArray();
const action=(actor,kind,hits=[])=>shotEvent({actor,kind,order:kind,hits});

test('V4 acting follows the translated combat event and is independent of the order of replay samples',()=>{
 const shot=action('ivo','pin'),storm=action('sela','storm'),cut=action('mara','strike');
 const focus=sample('archer',shot,.27);
 assert.ok(focus[2]<-1);
 assert.ok(sample('archer',shot,.86)[2]>focus[2]);
 assert.deepEqual(sample('archer',shot,.27),focus);
 assert.ok(sample('mage',storm,.15)[1]>.99);
 assert.ok(sample('mage',storm,.41)[3]>.7);
 assert.ok(sample('mara',cut,.4)[3]>.8);
 assert.ok(sample('mara',null,0,{},2.6)[2]>.7);
 assert.ok(sample('mara',null,0,{},4.61)[2]<0);
 const hit={id:'mara',damage:4,guarded:true};
 const attack={actor:'mire',kind:'cleave',hits:[hit]};
 const block=response({id:'mara'},attack,shotEvent(attack));
 assert.ok(sample('mara',block,.48,{received:hit})[1]>.9);
 assert.ok(sample('mara',action('mara','parry'),.43,{riposte:true})[3]>.8);
 assert.deepEqual(sample('mara',cut,.4,{reduce:true}),[0,0,0,0]);
 assert.deepEqual(sample('mage',storm,.15,{dead:true}),[0,1,0,0]);
});

test('V4 gives the painted face its own expression weights and keeps the shared shader and geometry untouched',()=>{
 const paint=new ShaderMaterial({uniforms:{faceMap:{value:null}}});
 const actor={id:'mara',neck:new Group()},mesh=new Forge();
 mesh.tri([0,0,0],[0,1,0],[1,0,0],'755545',128+FACE);
 const head=mesh.bake(actor.neck,paint),rest=head.geometry.attributes.position.array.slice();
 assert.ok(fitExpression(actor,paint));
 const material=head.material;
 assert.notEqual(material,paint);
 assert.equal(material.uniforms.faceMap,paint.uniforms.faceMap);
 assert.ok(!paint.uniforms.expression);
 assert.match(material.vertexShader,/vec3 poseFace/);
 assert.match(material.fragmentShader,/vec3 expressionInk/);
 actor.expression(action('mara','strike'),.42,3,{});
 assert.ok(material.uniforms.expression.value.w>.75);
 assert.deepEqual(head.geometry.attributes.position.array,rest);
 assert.equal(fitExpression(actor,paint),false);
 assert.equal(head.material,material);
 assert.equal(fitExpression({id:'guard',neck:actor.neck},paint),false);
});
