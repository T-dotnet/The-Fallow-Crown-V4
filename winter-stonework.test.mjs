import test from 'node:test';
import assert from 'node:assert/strict';
import {Forge,STONE,METAL,rng} from './dist/shrine/forge.mjs';
import {winterBoard,winterIds} from './dist/shrine/winter-boards.mjs';
import {carve} from './dist/shrine/winter-ground.mjs';
import {Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {field} from './dist/shrine/thresher-board.mjs';
import {buildBasilica} from './dist/shrine/thresher-island.mjs';

// Exercise the real floor batch and its per-tile cut ranges. Keep the
// scenery out of these checks, as the landscape can have its own UVs.
function inspect(id,check){
 const board=winterBoard(id),base=new Forge();
 const k={climate:6+winterIds.indexOf(id),ink:'14365d',lining:'efe9c5',
  tops:['99b0c7'],edges:['3a506b'],flakes:['a1c0d3']};
 carve({board,base,r:rng(719),k,section(first,p,w,d,tile){
  check(base,board.cell(tile),first,base.tags.length,board);
 }});
}

test('Every northern paving face has a continuous local brush plane, including the offset mill bricks',()=>{
 for(const id of winterIds)inspect(id,(m,t,start,end,board)=>{
  let area=0;
  for(let i=start;i<end;i+=3){
   const marked=m.uv[2*i]>1.49;
   for(let j=i;j<i+3;j++){
    const u=m.uv[2*j],v=m.uv[2*j+1];
    assert.equal(u>1.49&&v>1.49,marked);
    if(!marked)continue;
    assert.equal(m.tags[j],STONE);
    assert.ok(Math.abs(m.pos[3*j+1]-t.y)<1e-6);
    assert.ok(Math.abs(u-2-m.pos[3*j]+t.x)<1e-6);
    assert.ok(Math.abs(v-2-m.pos[3*j+2]+t.z)<1e-6);
    assert.ok(u<2.5&&v<2.5);
   }
   if(!marked)continue;
   const a=i*2,b=a+2,c=b+2,q=m.uv;
   area+=((q[b+1]-q[a+1])*(q[c]-q[a])-(q[c+1]-q[a+1])*(q[b]-q[a]))*.5;
  }
  const unpaved=t.kind==='~'||t.kind==='='||board.bridges.includes(t.id);
  assert.ok(unpaved?area===0:area>.89&&area<1,id+' '+t.id+' area '+area);
 });
});

test('The Scales barley inlay stays on its own stones, below all interactive marks',()=>{
 const decorated=[];
 inspect('scales',(m,t,start,end)=>{
  let gold=0,stone=0;
  for(let j=start;j<end;j++){
   const y=m.pos[3*j+1]-t.y;
   if(y<.0015||y>.0041)continue;
   const x=Math.abs(m.pos[3*j]-t.x),z=Math.abs(m.pos[3*j+2]-t.z);
   assert.ok(Math.max(x,z)<.4831&&x+z<.875,t.id);
   if(m.tags[j]===METAL)gold++;
   if(m.tags[j]===STONE)stone++;
  }
  if(gold&&stone)decorated.push(t.id);
 });
 assert.deepEqual(decorated,['G3','I3','G4','H4','I4']);
});

test('The boss court dresses its weighing stones and leaves the channel and sluices clear',()=>{
 const art={solids:new Group(),paint:new MeshBasicMaterial(),
  u:{climate:{value:0},horizon:{value:new Vector3()}}};
 const {floor}=buildBasilica(art,field);
 const {position:p,uv,surface}=floor.geometry.attributes;
 const stones=new Set();
 for(let i=0;i<uv.count;i++){
  if(uv.getX(i)<1.49||uv.getY(i)<1.49)continue;
  assert.equal(surface.getX(i),STONE);
  const x=Math.round(p.getX(i)),z=Math.round(p.getZ(i));
  stones.add([x,z].join(','));
 }
 assert.deepEqual(stones,new Set(field.filter(t=>t.kind!=='~'&&t.kind!=='=').map(t=>[t.x,t.z].join(','))));
});
