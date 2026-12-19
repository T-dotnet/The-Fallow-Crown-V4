import {test} from 'node:test';
import assert from 'node:assert/strict';
import {group,ENEMY,FUR,GLOW,MOSAIC} from './dist/shrine/forge.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {dressWarden} from './dist/shrine/warden.mjs';
import {dressSentry} from './dist/shrine/sentry.mjs';
import {changeCrest,direct} from './dist/shrine/patrol-craft.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';

function pair(version){
 const art={actors:group()};
 if(version===2)return ['mire','extra'].map(id=>enemy(art,id));
 const units=[dressWarden(soldier('mire',art),art),dressSentry(soldier('extra',art),art)];
 for(const actor of units)animate(actor,0);
 return units;
}

function boots(actor){
 const [left,right]=actor.legs.map(leg=>direct(leg.foot).geometry.attributes.position);
 assert.equal(left.count,right.count);
 const point=(a,i,s)=>[s*a.getX(i),a.getY(i),a.getZ(i)].map(x=>Math.round(x*1e6)).join(',');
 const mirror=new Set(Array.from({length:right.count},(_,i)=>point(right,i,-1)));
 const sole={heel:0,ball:0,arch:0,tip:0};
 for(let i=0;i<left.count;i++){
  // Shape and sole heights must mirror even with the outside buckles
  // and the asymmetric width of the forefoot.
  assert.ok(mirror.has(point(left,i,1)));
  const y=left.getY(i),z=left.getZ(i);
  const zone=z<0?'heel':z>.15?'tip':z>.02&&z<.05?'arch':'ball';
  sole[zone]=Math.min(sole[zone],y);
 }
 assert.ok(Math.abs(sole.heel+.074)<.0011);
 assert.equal(sole.heel,sole.ball);
 assert.ok(sole.arch>sole.heel+.006&&sole.tip>sole.ball+.009);
}

for(const version of [1,2])test('V'+version+' fitted patrols retain their mobile budget, planted soles and interchangeable crests',()=>{
 const [guard,archer]=pair(version);
 let triangles=0;
 for(const a of [guard,archer]){
  let meshes=0;
  a.root.traverse(o=>{
   if(!o.isMesh)return;
   meshes++;triangles+=o.geometry.attributes.position.count/3;
  });
  assert.equal(meshes,a===guard?18:20);
  boots(a);
  for(const joint of [a.neck,...a.arms.map(q=>q.shoulder),...a.legs.flatMap(q=>[q.shin,q.foot])]){
   const n=direct(joint).geometry.attributes.normal;
   for(let i=0;i<n.count;i++){
    const length=n.getX(i)**2+n.getY(i)**2+n.getZ(i)**2;
    assert.ok(Math.abs(1-length)<1e-4,a.id+' has a broken normal at vertex '+i);
   }
  }
 }
 // Aggregate triangle counts before the armour refit, including the
 // archer's moving arrow and the extra Glassfen ornament in V2.
 assert.ok(triangles<=(version===1?45772:43391));
 assert.ok(guard.guard.geometry.attributes.surface.array.includes(MOSAIC));
 const helmet=direct(guard.neck).geometry,hood=direct(archer.neck).geometry;
 const hair=helmet.attributes.surface.array.indexOf(FUR);
 assert.ok(hair>0);
 changeCrest(archer,'ford');
 assert.ok(hood.drawRange.count>=hood.attributes.position.count);
 for(const a of [guard,archer])changeCrest(a,'scales');
 // The V2 aureole used to leave the horsehair projecting through the cap.
 assert.equal(helmet.drawRange.count,hair);
 assert.ok(helmet.attributes.surface.array.subarray(0,hair).includes(GLOW));
 assert.ok(hood.drawRange.count<hood.attributes.position.count);
 assert.equal(hood.drawRange.count%3,0);
 const {surface,position,uv}=hood.attributes;
 let face=0;
 for(let i=0;i<surface.count;i++)if(surface.getX(i)===ENEMY){
  assert.ok(i<hood.drawRange.count);
  assert.ok(Math.abs(uv.getX(i)-(.5+position.getX(i)/.256))<1e-5);
  if(position.getY(i)>.055)assert.ok(Math.abs(uv.getY(i)-position.getY(i)/.256)<1e-5);
  face++;
 }
 assert.ok(face>0);
});
