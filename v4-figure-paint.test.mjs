import test from 'node:test';
import {fitStance} from './dist/v4/scene/stance.mjs';
import {enemy as choir} from './dist/v2/foes.mjs';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {Forge,FACE,METAL,CLOTH,SKIN} from './dist/shrine/forge.mjs';
import {packPaintedMeshes} from './dist/shrine/mesh-storage.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {wearJob} from './dist/shrine/vesture.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {workshop} from './dist/v4/scene/tempera.mjs';
import {paintFigure} from './dist/v4/scene/figures.mjs';

function studio(){
 const u={pigments:{value:null},eye:{value:new Vector3(0,0,1)},clockTime:{value:0},grain:{value:null}};
 const art={actors:new Group(),hidden:new Group(),camera:new Group(),paint:new ShaderMaterial({uniforms:u}),u};
 art.illumination=workshop(art);
 return art;
}

test('Figure paint survives packed attributes, shared costume pieces and repeated setup without colouring the stage',()=>{
 const art=studio(),rig=new Group(),forge=new Forge();
 for(const id of [FACE,METAL,CLOTH,SKIN])forge.tri([0,0,0],[1,0,0],[0,1,0],'af9044',id);
 const coat=forge.bake(rig,art.paint);
 rig.add(coat.clone());
 const wall=forge.bake(art.actors,art.paint);
 const untouched=forge.bake(rig,new ShaderMaterial());
 const original=wall.geometry.attributes.surface.array;
 paintFigure(rig);
 packPaintedMeshes(rig,art.paint,true);
 paintFigure(rig);
 const tags=coat.geometry.attributes.surface.array;
 assert.ok(tags instanceof Uint8Array);
 assert.deepEqual(Array.from(tags,x=>x-128),Array.from(original));
 assert.deepEqual(untouched.geometry.attributes.surface.array,original);
 assert.equal(original[0],FACE);
});

test('V4 headwear follows the face without moving weapon contacts, and Warden dress respects job changes',()=>{
 const art=studio(),mara=soldier('mara',art),extra=enemy(art,'extra');
 const state={active:'mara',units:[{id:'mara',side:'hero',hp:27},{id:'extra',side:'enemy',hp:20,name:'Ridge Sentry'}]};
 const head=mara.neck.children.find(o=>o.isMesh),start=head.scale.x;
 const contacts=()=>['head','guard','tip'].map(key=>extra.contact(key));
 // The field lengthens the patrol's limbs; nothing after that may move them.
 fitStance(extra);
 const before=contacts(),uv=head.geometry.attributes.uv;
 const field=()=>art.illumination.field({mara,extra},state);
 field();field();
 assert.deepEqual(contacts(),before);
 assert.equal(head.scale.x,start*(1.38*.88));
 assert.equal(head.geometry.attributes.uv,uv);
 const hair=mara.root.getObjectByName('Vesna’s comb');
 const wrap=mara.root.getObjectByName('Mara · sheaf and pearls');
 assert.equal(hair.parent,head);
 assert.equal(wrap.parent,mara.torso);
 for(const job of ['cantor','saint','warden']){
  wearJob(mara,art,job);field();
  assert.equal(hair.visible,job==='warden');
  assert.equal(wrap.visible,hair.visible);
  assert.equal(head.scale.x,start*(1.38*.88));
  assert.ok(mara.cape.geometry.attributes.surface.array.every(v=>v>=128&&v<256));
 }
});

test('The V4 field fits the patrols and slims the Choir exactly once',()=>{
 const art=studio(),extra=enemy(art,'extra'),knight=choir(art,'knight');
 const state={active:'extra',units:[{id:'extra',side:'enemy',hp:20,name:'Ridge Sentry'},{id:'knight',side:'enemy',hp:20,name:'Choir Knight'}]};
 const {shin}=extra.legs[0],length=shin.position.y;
 const head=knight.head.children.find(o=>o.isMesh),size=head.scale.x;
 const coat=knight.root.getObjectByName('Cuirass'),tall=coat.scale.y;
 const field=()=>art.illumination.field({extra,knight},state);
 field();field();
 assert.equal(shin.position.y,length*1.102);
 assert.equal(head.scale.x,size*.82);
 assert.deepEqual([coat.scale.x,coat.scale.y],[.88,tall]);
});
