import test from 'node:test';
import assert from 'node:assert/strict';
import {Forge,CLOTH,LEATHER} from './dist/shrine/forge.mjs';
import {refineGeometry} from './dist/v4/scene/refine.mjs';
import {thigh,shin,boot,sleeve} from './dist/v4/scene/sculpt.mjs';

const count=g=>g.attributes.position.count/3;
// An edge used once, after rounding, is a hole in a closed model.
function openEdges(g){
 const p=g.attributes.position,uses=new Map();
 const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e4)||0).join();
 for(let i=0;i<p.count;i+=3)for(let k=0;k<3;k++){
  const e=[key(i+k),key(i+(k+1)%3)].sort().join('|');
  uses.set(e,(uses.get(e)||0)+1);
 }
 return [...uses.values()].filter(n=>n===1).length;
}
test('Curved subdivision rounds a faceted limb and keeps it closed',()=>{
 const m=new Forge();
 m.lathe([0,0,0],[[-.5,.5],[.5,.5]],'703220',LEATHER,10);
 const raw=m.geometry(),fine=refineGeometry(raw,{level:4});
 assert.equal(count(fine),count(raw)*16);
 assert.equal(openEdges(raw),0);
 assert.equal(openEdges(fine),0);
 let low=1;
 const p=fine.attributes.position;
 for(let i=0;i<p.count;i++)if(Math.abs(Math.abs(p.getY(i))-.5)>.1)low=Math.min(low,Math.hypot(p.getX(i),p.getZ(i)));
 // The middle of each flat starts at .4755. Recover over half of the gap to
 // the circle even at the worst sample of a long, thin triangle.
 const flat=.5*Math.cos(Math.PI/10);
 assert.ok(low>flat+.5*(.5-flat),'the ten flats bow out towards the circle, got '+low);
});
test('Hard corners, pigment and surface tags survive subdivision',()=>{
 const m=new Forge();m.box([0,0,0],[1,1,1],'d23517',CLOTH);
 const raw=m.geometry(),g=refineGeometry(raw,{level:3});
 for(const v of g.attributes.position.array)assert.ok(Math.abs(v)<=.50001);
 for(const tag of g.attributes.surface.array)assert.equal(tag,CLOTH);
 for(let i=0;i<g.attributes.pigment.count;i++)assert.ok(Math.abs(g.attributes.pigment.getX(i)-raw.attributes.pigment.getX(0))<1e-5);
});
test('The new limbs are finite and the boots keep their sole height',()=>{
 for(const make of [thigh,shin,boot,sleeve])for(const side of [-1,1]){
  const m=new Forge();make(m,side);
  assert.ok(m.pos.every(Number.isFinite)&&m.norm.every(Number.isFinite));
  if(make===boot){let low=1;for(let i=1;i<m.pos.length;i+=3)low=Math.min(low,m.pos[i]);assert.ok(Math.abs(low+.074)<.001)}
 }
});
