import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {growth} from './dist/v4/diorama/growth.mjs';
import {layers,scan} from './dist/v4/diorama/scans.mjs';
import {timing,weigh,jolt,impact,secondary} from './dist/v4/diorama/motion.mjs';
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

test('Every scanned surface is present, credited and matched to its shader layer',()=>{
 const scans=new URL('scans/',dir),files=readdirSync(scans),credits=readFileSync(new URL('CREDITS.md',scans),'utf8');
 assert.match(credits,/CC0/);
 for(const name of layers){
  assert.ok(files.includes(name+'.webp')&&files.includes(name+'-relief.jpg'),name);
  assert.ok(credits.includes('| '+name+' |'),name);
 }
 assert.equal(files.length,layers.length*2+1);
 for(const [i,name] of layers.entries())assert.ok(scan.includes(`#define S_${name.toUpperCase()} ${i}.`));
});

test('Weighted blows keep their contact frame and never run backwards',()=>{
 assert.equal(timing(0),0);assert.equal(timing(1),1);
 assert.ok(Math.abs(timing(impact)-impact)<1e-9);
 let last=0;
 for(let t=0;t<=1;t+=.002){const v=timing(t);assert.ok(v>=last-1e-9,String(t));last=v}
 const walk={event:{kind:'move',hits:[]},progress:.3};
 assert.equal(weigh(walk),walk);assert.equal(jolt(walk),0);
});

test('Cloth and breath leave the rig exactly as the game posed it',()=>{
 const node=()=>new T.Object3D(),unit={root:node(),torso:node(),neck:node(),cape:node(),tails:[node(),node()]};
 const s={units:[{id:'mara',hp:36}]},flow=secondary({mara:unit}),parts=[unit.torso,unit.neck,unit.cape,...unit.tails];
 parts.forEach((o,i)=>{o.position.set(i,1,2);o.rotation.set(.1*i,.2,.3)});
 const before=parts.map(o=>[...o.position.toArray(),...o.quaternion.toArray()]);
 for(let i=0;i<200;i++){
  flow.restore();
  assert.deepEqual(parts.map(o=>[...o.position.toArray(),...o.quaternion.toArray()]),before);
  unit.root.position.x+=.05;unit.root.rotation.y+=.02;flow.tick(i/30,false,s,null);
  for(const o of parts)assert.ok(Number.isFinite(o.quaternion.x+o.position.x));
 }
 assert.notDeepEqual(unit.cape.position.toArray(),before[2].slice(0,3));
});

test('the Glassfen marsh stays inside the rim of its base',async()=>{
 const {bed,over}=await import('./dist/v4/diorama/growth.mjs');
 let edge=0;
 for(let x=-6.8;x<=7.15;x+=.05)for(let z=-6.7;z<=4.95;z+=.05){
  const inside=-Math.max(...over(x,z));
  if(inside<0||inside>.06)continue;
  edge++;
  assert.ok(bed(x,z)<.29,'grass above the rim at '+x.toFixed(2)+', '+z.toFixed(2));
 }
 assert.ok(edge>100);
});
