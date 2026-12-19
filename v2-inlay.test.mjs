import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {cell,cells} from './dist/v2/board.mjs';
import {inlay} from './dist/v2/glass.mjs';
import {start,apply,danger,path,targets} from './dist/v2/rules.mjs';

function court(){
 const art={hidden:new T.Group(),u:{clockTime:{value:2.15},sea:{value:.024}}};
 const paint=inlay(art),mesh=art.hidden.children[0];
 function squares(s,mode='move',to=''){
  paint(s,mode,to,false,false);
  const {position,uv,tone,marks}=mesh.geometry.attributes;
  const result=new Map();
  for(let i=0;i<mesh.geometry.drawRange.count;i+=6){
   const x=position.getX(i)+.5,z=position.getZ(i)+.5;
   const square=cells.find(c=>c.x===x&&c.z===z);
   assert.ok(square&&!result.has(square.id),'one complete tile per ground coordinate');
   const mark=Array.from(marks.array.slice(i*4,i*4+4));
   const [tag,warning,trail,bearing]=mark;
   for(let j=i;j<i+6;j++){
    assert.equal(position.getX(j),square.x+.5*uv.getX(j));
    assert.equal(position.getZ(j),square.z+.5*uv.getY(j));
    assert.ok(position.getY(j)>art.u.sea.value);
    for(let k=0;k<4;k++)assert.equal(marks.array[j*4+k],mark[k]);
   }
   result.set(square.id,{tag,warning,trail,bearing,tone:tone.array.slice(i*3,i*3+3)});
  }
  return result;
 }
 return {squares,paint,mesh,art};
}

test('A complete tactical grid occupies one transparent pass, hidden for clips and clean captures',()=>{
 const {squares,paint,mesh,art}=court(),s=start();
 const tiles=squares(s),legal=targets(s,'move'),watch=danger(s);
 assert.equal(tiles.size,cells.length);
 assert.equal(art.hidden.children.length,1);
 assert.ok(mesh.material.transparent&&mesh.material.forceSinglePass&&mesh.material.depthTest);
 assert.equal(mesh.material.depthWrite,false);
 assert.equal(tiles.get('G10').tag,3);
 for(const id of legal)assert.equal(tiles.get(id).tag,1);
 for(const [id,tile] of tiles)assert.equal(!!tile.warning,!!watch[id]);
 assert.deepEqual(tiles.get('G8').tone,tiles.get('G9').tone);
 assert.equal(tiles.get('G8').warning,1);
 assert.equal(tiles.get('G9').warning,0);
 for(const [clip,clean] of [[true,false],[false,true],[false,false]]){
  paint(s,'move','F7',clip,clean);
  assert.equal(mesh.visible,!(clip||clean));
 }
});

test('The path, final halo and warnings remain independent on an overlap',()=>{
 const {squares}=court(),s=start();
 const route=path(s,'F7'),tiles=squares(s,'move','F7');
 for(let i=1;i<route.length;i++){
  const p=cell(route[i-1]),q=cell(route[i]),tile=tiles.get(q.id);
  assert.equal(tile.tag,q.id==='F7'?4:2);
  assert.ok(tile.trail>0);
  assert.ok(Math.abs(tile.bearing-Math.atan2(q.x-p.x,q.z-p.z))<1e-6);
 }
 assert.equal(tiles.get('G9').trail,1);
 assert.equal(tiles.get('G8').trail,2);
 assert.equal(tiles.get('F8').trail,3);
 assert.equal(tiles.get('G8').warning,1);
 assert.equal(tiles.get('F8').warning,1);
 const selected=squares(s,'move','G8').get('G8');
 assert.equal(selected.tag,4);assert.equal(selected.warning,1);assert.equal(selected.trail,1);
 const stopped={...s,intents:s.intents.map(i=>({...i,interrupted:true}))};
 assert.equal(squares(stopped,'move','G8').get('G8').warning,0);
 assert.equal(squares(s,'rally','E9').get('E9').trail,0);
});

test('A broken span appears only while it is a legal repair target',()=>{
 const {squares,art}=court();
 let s=start();
 for(const command of ['end','move F7','guard','move J7','guard','move D7']){
  const result=apply(s,...command.split(' '));assert.ok(result.ok,command);s=result.state;
 }
 assert.deepEqual(targets(s,'repair'),['D6']);
 art.u.sea.value=.371;
 assert.equal(squares(s,'move').has('D6'),false);
 assert.equal(squares(s,'repair').get('D6').tag,1);
 assert.equal(squares(s,'repair','D6').get('D6').tag,4);
 assert.equal(squares(s,'arts').has('D6'),false);
});
