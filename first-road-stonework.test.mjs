import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {Forge,rng,STONE,MOSAIC} from './dist/shrine/forge.mjs';
import {field as fen} from './dist/shrine/glassfen-board.mjs';
import {buildIsland} from './dist/shrine/island.mjs';
import {roadBoard,roadIds} from './dist/shrine/road-board.mjs';
import {buildRoad} from './dist/shrine/road-islands.mjs';
import {field as nave} from './dist/shrine/basilica-board.mjs';
import {buildBasilica} from './dist/shrine/basilica.mjs';
import {board as bridge} from './dist/shrine/foreshore-bridge.mjs';
import {deck} from './dist/shrine/foreshore-bridge-stone.mjs';
import {cells} from './dist/v2/board.mjs';
import {flagstones,pavement} from './dist/v2/terrain-floor.mjs';

const art=()=>({solids:new Group(),hidden:new Group(),actors:new Group(),paint:new MeshBasicMaterial(),u:{}});
const stone=t=>t.kind!=='~'&&t.kind!=='=';

// Recover the tile centre from the painter's coordinates, including the
// half-tile offsets on the bridge. A whole triangle needs the same plane.
function inspect({attributes:{position:p,normal,uv,surface}},tiles){
 const centres=new Map(tiles.map(t=>[t.id,t.p??[t.x,t.y,t.z]]));
 const area=new Map();
 let mosaic=0;
 for(let i=0;i<uv.count;i+=3){
  const marked=uv.getX(i)>1.49&&uv.getY(i)>1.49;
  if(!marked&&surface.getX(i)===MOSAIC&&uv.getX(i)>0)mosaic++;
  const x=p.getX(i)-uv.getX(i)+2,z=p.getZ(i)-uv.getY(i)+2;
  for(let j=i;j<i+3;j++){
   const u=uv.getX(j),v=uv.getY(j);
   if(!marked){assert.ok(u<=1&&v<=1);continue}
   assert.equal(surface.getX(j),STONE);
   assert.ok(normal.getY(j)>.999&&Math.max(Math.abs(u-2),Math.abs(v-2))<.5);
   assert.ok(Math.abs(p.getX(j)-u+2-x)+Math.abs(p.getZ(j)-v+2-z)<1e-5);
  }
  if(!marked)continue;
  const tile=tiles.find(t=>{
   const [a,,b]=centres.get(t.id);
   return Math.abs(a-x)+Math.abs(b-z)<1e-5;
  });
  assert.ok(tile,'unexpected paving at '+x+','+z);
  const offset=p.getY(i)-centres.get(tile.id)[1];
  assert.ok(Math.abs(offset)<(['stair','ramp'].includes(tile.kind)?.13:1e-5),tile.id);
  const u=j=>uv.getX(i+j)-uv.getX(i),v=j=>uv.getY(i+j)-uv.getY(i);
  area.set(tile.id,(area.get(tile.id)||0)+.5*(v(1)*u(2)-v(2)*u(1)));
 }
 assert.equal(area.size,tiles.length);
 for(const [id,a] of area)assert.ok(a>.8&&a<1,id+' area '+a);
 return mosaic;
}

test('Both Glassfen crossings, all five river roads and the Bell leave timber and inlay clear',()=>{
 for(const tidal of [false,true])inspect(buildIsland(art(),{tidal}).floor.geometry,fen.filter(stone));
 for(const id of roadIds){
  const board=roadBoard(id);
  const field=board.field.filter(t=>stone(t)&&!(id==='ferry'&&t.level===1));
  inspect(buildRoad(art(),board,()=>{}).floor.geometry,field);
 }
 inspect(buildBasilica(art(),nave).floor.geometry,nave.filter(stone));
});

test('The Sunken Choir dresses marble treads and keeps the gold sun separate',()=>{
 inspect(flagstones().geometry(),cells.filter(t=>!['water','bridge'].includes(t.kind)));
 inspect(pavement().geometry(),[]);
});

test('The Last Key dresses the breached courses without overwriting the Queen mosaic',()=>{
 const stone=new Forge();
 deck({board:bridge,stone,r:rng(1857)});
 assert.ok(inspect(stone.geometry(),bridge.cells)>0);
});
