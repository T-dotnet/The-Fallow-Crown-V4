import test from 'node:test';
import assert from 'node:assert/strict';
import {riverAnchors} from './dist/shrine/atlas-view.mjs';
import {winterAnchors} from './dist/shrine/winter-cartography.mjs';
import {coords as city} from './dist/varda/atlas-paint.mjs';
import {paintingFor} from './dist/lantern/atlas-paint.mjs';
import {chapters} from './dist/lantern/story.mjs';
import {links,plan,regionOf,reliefData} from './dist/v5/atlas/coast.mjs';
import {cameraBounds} from './dist/v5/atlas/atlas.mjs';

const plate=act=>paintingFor(act,chapters.filter(c=>c.act===act)).coords;
const acts={river:riverAnchors,winter:winterAnchors,city,ward:plate(4),dam:plate(5)};
for(const [name,coords] of Object.entries(acts)){
 const ids=Object.keys(coords);
 test('The '+name+' relief keeps each seal on its register at all zooms',()=>{
  assert.equal(regionOf(coords),name);
  for(const [width,height,x,y,w] of [[390,844,-137,218,971],[1200,820,84,90,1000],[844,390,-52,-26,1540]]){
   const {left,right,top,bottom}=cameraBounds({width,height,x,y,w});
   for(const uv of Object.values(coords)){
    const [px,,pz]=plan(uv);
    const sx=(px-left)*width/(right-left),sy=(top+pz*Math.sin(.67))*height/(top-bottom);
    assert.ok(Math.abs(sx-(x+uv[0]*w))<.001);
    assert.ok(Math.abs(sy-(y+uv[1]*w*941/1672))<.001);
   }
  }
 });
 test('The '+name+' relief makes a finite model for every discovered district',()=>{
  const {m,rocks,boat,points,vessels}=reliefData(coords,ids,ids[0],ids.slice(0,2));
  assert.deepEqual(points.map(p=>p.id),ids);
  for(const mesh of [m,rocks,boat]){
   const geometry=mesh.geometry();
   assert.ok(geometry.attributes.position.count>0);
   assert.ok(Number.isFinite(geometry.boundingSphere.radius));
   for(const attr of Object.values(geometry.attributes)){
    assert.equal(attr.count,geometry.attributes.position.count);
    assert.ok(attr.array.every(Number.isFinite));
   }
   geometry.dispose();
  }
  assert.ok(m.pos.length/9+rocks.pos.length/9<210000,'Keep the fixed mesh within its mobile budget');
  assert.ok(vessels.every(v=>v.pos.every(Number.isFinite)));
  const opening=ids.slice(0,2);
  assert.deepEqual(links(coords,opening),[opening]);
  assert.deepEqual(reliefData(coords,opening,ids[0],[]).points.map(p=>p.id),opening);
 });
}
test('No bridge into a locked district or across an unvisited chapter',()=>{
 assert.deepEqual(links(acts.river,['glassfen','town','bell']),[['glassfen','town']]);
 assert.deepEqual(links(city,['feast','town','dye','salvage','toll']),
  [['feast','town'],['town','dye'],['town','salvage']]);
 assert.deepEqual(links(acts.dam,['rampart','town','daybreak']),[['rampart','town']]);
});
