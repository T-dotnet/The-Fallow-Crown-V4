import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {axes,inspection} from './dist/shrine/director.mjs';
import {Forge,GLAZE,rgb,rng} from './dist/shrine/forge.mjs';
import {winterBoard} from './dist/shrine/winter-boards.mjs';
import {campaignBoard} from './dist/v2/acts/boards.mjs';
import {buildWinter} from './dist/shrine/winter-islands.mjs';
import {carve} from './dist/shrine/winter-ground.mjs';

const board=winterBoard('scales'),u={};
for(const name of ['horizon','deepTint','shoalTint','flame'])u[name]={value:new Vector3()};
for(const name of ['climate','sea','beacon'])u[name]={value:0};
const art={solids:new Group(),paint:new MeshBasicMaterial({side:DoubleSide}),u};
const court=buildWinter(art,board);
const wide={look:[0,1,0],span:21,yaw:-.312,pitch:.477};
const meshes=name=>art.solids.getObjectsByProperty('name',name);
function update(t=2,view=wide,stock=3,inspect){
 court.tick(t,view,false,{stock},inspect);
 art.solids.updateMatrixWorld(true);
}

test('Both editions share the Winter Scales survey, batch count and bounded geometry',()=>{
 assert.equal(campaignBoard('scales').raw,board);
 assert.deepEqual(board.goals,['E7','K7']);
 update();
 let count=0,triangles=0;
 art.solids.traverse(o=>{
  if(!o.isMesh)return;
  count++;
  const {position:p,normal:n}=o.geometry.attributes;
  triangles+=p.count/3;
  for(let i=0;i<p.count;i++){
   if(!Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)))assert.fail(o.name+' non-finite vertex');
   if(!(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.99))assert.fail(o.name+' collapsed face');
  }
 });
 assert.equal(count,26);
 assert.ok(triangles<64000,triangles+' triangles');
 const hall=new Box3().setFromObject(meshes('House of measures')[0]);
 assert.ok(hall.max.y>5.15&&hall.max.z<-5);
 for(const store of meshes('Royal storehouse')){
  const box=new Box3().setFromObject(store);
  assert.ok(box.max.y>2.9&&box.max.z<-2.29);
 }
});

test('Claim bowls swing with the yoke but stay level, and both pallets track the real stock',()=>{
 const bar=meshes('The balance')[0],pans=meshes('Claim pan'),bags=meshes('Crown grain');
 assert.equal(pans.length,2);assert.equal(bags.length,6);
 const heights=[];
 for(let n=0;n<=3;n++){
  update(n,wide,n);
  for(const pan of pans){
   assert.equal(pan.parent,bar);
   const up=new Vector3(0,1,0).transformDirection(pan.matrixWorld);
   assert.ok(Math.abs(up.y-1)<1e-6);
  }
  heights.push(pans[0].getWorldPosition(new Vector3()).y);
  for(const id of board.goals){
   const [x,y,z]=board.point(id);
   const stack=bags.filter(o=>Math.abs(o.position.x-x)<.5);
   assert.equal(stack.filter(o=>o.visible).length,n);
   for(const bag of stack){
    const bounds=new Box3().setFromObject(bag);
    assert.ok(bounds.min.y>y+.07&&bounds.max.y<y+.3);
    assert.ok(bounds.min.x>x+.27||bounds.max.x<x-.27);
    assert.ok(bounds.min.z>z-.5&&bounds.max.z<z+.5);
   }
  }
 }
 assert.ok(Math.max(...heights)-Math.min(...heights)>.04);
});

test('The hall, flanking stores and frozen ledges leave the opening and close inspection sightlines clear',()=>{
 const places=[[board.home,'mara'],...board.party.map(id=>[id,'ally']),
  ...Object.entries(board.spawns).map(([who,id])=>[id,who]),...board.goals.map(id=>[id,'mara'])];
 function check(view,id,who){
  const eye=new Vector3(...board.point(id));eye.y+=who==='thorn'?.54:1.12;
  const ray=new Raycaster(eye,new Vector3(...axes(view.yaw,view.pitch).toward)),hits=[];
  art.solids.traverseVisible(o=>{if(o.isMesh)o.raycast(ray,hits)});
  assert.equal(hits.length,0,id+' hidden by '+hits[0]?.object.name);
 }
 for(const [yaw,pitch] of [[-.312,.477],[-.965,.668],[-.092,.502],[-.092,.423]]){
  const view={...wide,yaw,pitch};
  update(2,view);
  assert.ok(meshes('House of measures')[0].visible);
  if(yaw>-.9)assert.ok(meshes('Royal storehouse').every(o=>o.visible));
  for(const [id,who] of places)check(view,id,who);
 }
 for(const [id,who] of places){
  const pos=board.point(id),yaw=board.aim(id,board.home);
  for(let j=0;j<8;j++){
   const view=inspection({pos,yaw},who,1.78,j*Math.PI/4,1.68,0);
   update(2,view,3,pos);check(view,id,who);
  }
 }
 update();assert.equal(court.cutTiles.size,0);
});

test('The snow shelf is cut with its own tile and stays below all interactive marks',()=>{
 const base=new Forge(),k={climate:6,ink:'14365d',lining:'efe9c5',tops:['99b0c7'],edges:['3a506b'],flakes:['a1c0d3']};
 const lip=rgb('b7d8e9');
 let count=0;
 carve({board,base,k,r:rng(719),section(first,p,w,d,id){
  const [x,y,z]=board.point(id);
  for(let i=first;i<base.tags.length;i++){
   if(base.tags[i]!==GLAZE||!lip.every((v,j)=>v===base.tone[i*3+j]))continue;
   assert.ok(base.pos[i*3+1]<y-.02,id);
   assert.ok(Math.max(Math.abs(base.pos[i*3]-x),Math.abs(base.pos[i*3+2]-z))>.49,id);
   count++;
  }
 }});
 assert.ok(count>200);
});
