import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {dioramaBoard,playable} from './dist/siege/fields/battles.mjs';
import {siegeBoard,sites} from './dist/siege/board.mjs';

// The names a player would miss.
const tall={
 bloom:['Orchard arch'],
 desert:['The buried king','The sunken church','The far palms'],swamp:['The hut on hen’s legs'],
 forest:['The stag gate','The joined oaks'],ship:['The octopus','The mainsail','The topsail','The mizzen','The deck chapel']
};
const views=[];
for(const yaw of [0,.8,1.6,2.4,3.14,-2.4,-1.6,-.8])for(const span of [4,9,20])views.push({yaw:yaw-.37,pitch:.5,span,look:[span<5?2:0,1,span<5?-2:0]});
async function build(board,from){
 const u={};
 for(const k of ['horizon','flame','deepTint','shoalTint','sun','eye'])u[k]={value:new Vector3()};
 for(const k of ['climate','beacon','sea','reflection','shadowInk','sunMatrix','grain'])u[k]={value:0};
 const source=await import('./dist/shrine/lacquer.mjs');
 const paint=new ShaderMaterial({vertexShader:'void main(){}',fragmentShader:source.paintSource(),uniforms:u});
 const art={solids:new Group(),hidden:new Group(),paint,u};
 return {art,land:await from.buildLand(art,board)};
}
const boards=[...playable.map(id=>[id,dioramaBoard(id),'./dist/siege/fields/battle.mjs']),...Object.keys(sites).map(id=>[id,siegeBoard(id),'./dist/siege/land.mjs'])];
for(const [id,board,file] of boards)test(id+': buildings stay standing from every side',async()=>{
 const {art,land}=await build(board,await import(file)),veiled=[];
 land.root.traverse(o=>{if(o.isMesh&&o.material.uniforms?.veilField)veiled.push(o)});
 assert.ok(veiled.length,'the buildings carry the veil');
 for(const name of tall[id]??[]){
  const o=land.root.getObjectByName(name);assert.ok(o,name);
  let kept=false;o.traverse(m=>{kept||=veiled.includes(m)});assert.ok(kept,name+' thins instead of hiding');
 }
 const units=board.cells.slice(0,3).map((c,i)=>({id:'u'+i,at:c.id,hp:9})),s={units,bells:[],broken:[]};
 for(const view of views){
  land.update(2,s,view,false,null);
  for(const o of veiled)for(let p=o;p&&p!==art.solids;p=p.parent)assert.ok(p.visible,`${o.name} at ${view.yaw}, ${view.span}`);
 }
 const m=veiled[0].material;
 assert.notEqual(m,art.paint);assert.equal(m.uniforms.eye,art.u.eye);
 assert.match(m.fragmentShader,/return 1\.-hide\*mix\(\.36,\.95,window\)/);
 const near=m.uniforms.veilFigures.value;
 assert.equal(near.filter(p=>p.w).length,3);
 const c=board.cell(units[0].at);assert.deepEqual([near[0].x,near[0].z],[c.x,c.z]);
});
