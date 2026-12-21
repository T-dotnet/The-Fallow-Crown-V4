import test from 'node:test';
import assert from 'node:assert/strict';
import {ENEMY,GLOW,SKIN,group,rgb} from './dist/shrine/forge.mjs';
import {direct,livery} from './dist/shrine/patrol-craft.mjs';
import {winterCompanies} from './dist/shrine/winter-foes.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';

const tuple=(attribute,i)=>[attribute.getX(i),attribute.getY(i),attribute.getZ(i)];

test('The Sentry’s painted jaw meets the underside with matching normals and pigment',()=>{
 const actor=enemy({actors:group()},'extra');
 const {position,normal,pigment,surface,uv}=direct(actor.neck).geometry.attributes;
 const edge=new Map(),underside=new Map();
 let depth=0;
 for(let i=0;i<position.count;i++){
  const tag=surface.getX(i);
  if(tag!==ENEMY&&tag!==SKIN)continue;
  if(tag===ENEMY&&uv.getY(i)!==0)continue;
  const key=tuple(position,i).join(',');
  (tag===SKIN?underside:edge).set(key,[...tuple(normal,i),...tuple(pigment,i)]);
  if(tag===SKIN)depth=Math.min(depth,position.getY(i));
 }
 assert.ok(edge.size>10&&depth<-.002);
 for(const [point,sample] of edge)assert.deepEqual(underside.get(point),sample,point);
});

test('Only lower iris spokes pick up the winter lamp under the Warden’s visor',()=>{
 const actor=enemy({actors:group()},'mire');
 const {position,pigment,surface}=direct(actor.neck).geometry.attributes;
 const before=pigment.clone(),company=winterCompanies.weir;
 livery(actor,company);
 const lamp=rgb(company.lamp).map(Math.fround),sides=new Set();
 for(let i=0;i<position.count;i++){
  const tag=surface.getX(i);
  if(tag!==SKIN&&tag!==GLOW)continue;
  const [x,y,z]=tuple(position,i);
  if(Math.abs(y-.1024)>.015||z<.086)continue;
  const colour=tuple(pigment,i);
  if(tag===SKIN||y>.1025)assert.deepEqual(colour,tuple(before,i));
  else{
   assert.deepEqual(colour,lamp);
   assert.ok(Math.hypot(Math.abs(x)-.0368,y-.1024)<.008);
   sides.add(Math.sign(x));
  }
 }
 assert.equal(sides.size,2);
});
