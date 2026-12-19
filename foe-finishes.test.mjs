import {test} from 'node:test';
import assert from 'node:assert/strict';
import {soldier} from './dist/shrine/figures.mjs';
import {dressWarden} from './dist/shrine/warden.mjs';
import {dressSentry} from './dist/shrine/sentry.mjs';
import {thornback} from './dist/shrine/thorn.mjs';
import {dressPatrol} from './dist/shrine/road-foes.mjs';
import {winterBeast} from './dist/shrine/winter-beasts.mjs';
import {winterCompanies} from './dist/shrine/winter-foes.mjs';
import {MOSAIC,ENEMY,Forge} from './dist/shrine/forge.mjs';
import {LEATHER,ENAMEL,BROCADE,STEEL,FUR,HORN,SCALE} from './dist/shrine/materials.mjs';
import {effigy} from './dist/shrine/colossus.mjs';
import {sickle} from './dist/shrine/thresher-engine.mjs';

// Inspect only drawn vertices. A company can hide a crest without replacing
// the underlying helmet, and an archer's working bowstring replaces the prop.
function materials(actor,expected){
 const tags=new Set();
 let tris=0,parts=0;
 actor.root.traverseVisible(o=>{
  if(!o.isMesh)return;
  parts++;
  const {attributes:a,drawRange:{start,count}}=o.geometry;
  const n=Math.min(count,a.position.count-start);
  tris+=n/3;
  for(const key of ['position','normal','pigment','uv','surface']){
   assert.equal(a[key].count,a.position.count,key);
   assert.ok(a[key].array.every(Number.isFinite),actor.id+' finite '+key);
  }
  for(let i=start;i<start+n;i+=3)tags.add(a.surface.getX(i));
 });
 assert.ok(tris<34000&&parts<30,actor.id+' uses '+tris+' triangles and '+parts+' mesh parts');
 for(const tag of expected)assert.ok(tags.has(tag),actor.id+' missing finish '+tag);
 return tags;
}

test('Glassfen preserves the icon and the painted face under company dyes',()=>{
 const art={};
 const mire=dressWarden(soldier('mire',art),art);
 const extra=dressSentry(soldier('extra',art),art);
 const thorn=thornback(art);
 const armour=[LEATHER,STEEL,ENAMEL,BROCADE];
 materials(mire,[...armour,MOSAIC,FUR]);
 materials(extra,[...armour,ENEMY]);
 materials(thorn,[...armour,SCALE,HORN]);
 const {surface,pigment}=mire.guard.geometry.attributes;
 const before=pigment.array.slice();
 dressPatrol(art,{mire,extra,thorn},{id:'ferry'});
 assert.ok(!materials(mire,[...armour,MOSAIC]).has(FUR),'the captain wears the ship crest');
 materials(extra,[...armour,ENEMY]);
 materials(thorn,[...armour,SCALE,HORN]);
 let dyed=false;
 for(let i=0;i<surface.count;i++){
  const changed=[0,1,2].some(k=>before[i*3+k]!==pigment.array[i*3+k]);
  if(surface.getX(i)===MOSAIC)assert.ok(!changed);
  else if(surface.getX(i)===BROCADE&&changed)dyed=true;
 }
 assert.ok(dyed,'the company colour reaches the woven field behind the icon');
});

test('Animal coats, harness and keratin are distinct on antlers, tusks and paws',()=>{
 for(const id of ['furrow','orchard','weir']){
  const beast=thornback({});
  winterBeast(beast,id,winterCompanies[id]);
  materials(beast,[FUR,HORN,LEATHER,BROCADE,ENAMEL]);
 }
});

test('The queen retains her painted plate and the Thresher keeps its cold cutting edge',()=>{
 const queen=new Forge(),crescent=new Forge();
 effigy(queen,new Forge());
 sickle(crescent);
 for(const tag of [MOSAIC,BROCADE,ENAMEL])assert.ok(queen.tags.includes(tag));
 for(const tag of [STEEL,ENAMEL])assert.ok(crescent.tags.includes(tag));
});
