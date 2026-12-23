import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {growth} from './dist/v4/diorama/growth.mjs';
import {cells} from './dist/v2/glassfen/board.mjs';

const root=new URL('./dist/',import.meta.url),dir=new URL('v4/diorama/',root);
const grown=()=>growth({solids:new T.Group(),paint:new T.MeshBasicMaterial()});

test('Diorama scenery is finite and leaves the middle of every square clear',()=>{
 const g=grown(),dry=cells.filter(c=>!['water','court','bridge'].includes(c.kind));
 let vertices=0;
 for(const part of g.parts){
  const p=part.geometry.attributes.position;vertices+=p.count;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   assert.ok(Number.isFinite(x+y+z),part.name);
   for(const c of dry)if(Math.abs(x-c.x)<.12&&Math.abs(z-c.z)<.12)
    assert.ok(y<c.y+.05,`${part.name} covers ${c.id}`);
  }
 }
 assert.ok(vertices>50000&&vertices<1500000,String(vertices));
 g.dispose();
});

test('The study stays out of the game: nothing outside its folder links to it',()=>{
 const walk=u=>readdirSync(u,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(new URL(e.name+'/',u)):[new URL(e.name,u)]);
 for(const file of walk(root)){
  if(file.href.startsWith(dir.href)||!/\.(mjs|js|html|css|json)$/.test(file.pathname))continue;
  assert.ok(!readFileSync(file,'utf8').includes('v4/diorama'),file.pathname);
 }
});
