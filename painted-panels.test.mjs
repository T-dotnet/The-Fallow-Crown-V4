import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {riverPanels,winterPanels,vardaPanels,windowInto} from './dist/shrine/atlas-plates.mjs';
import {riverAnchors} from './dist/shrine/atlas-view.mjs';
import {winterAnchors} from './dist/shrine/winter-cartography.mjs';
import {coords} from './dist/varda/atlas-paint.mjs';
import {story} from './dist/varda/story.mjs';

const names=entries=>entries.map(entry=>entry.key).sort();
const winter={entries:winterPanels,sourceWidth:1671,known:new Set(['scales','town'])};

test('Close-up art covers its location with more source detail than the original atlas',()=>{
 const keys=new Set();
 for(const [entries,width,anchors] of [[riverPanels,1672,riverAnchors],[winterPanels,1671,winterAnchors],[vardaPanels,1672,coords]]){
  for(const {key,anchor=key,also=[],rect:[x,y,w,h],feather:[l,t,r,b]} of entries){
   assert.ok(!keys.has(key),key);
   keys.add(key);
   assert.ok(x>=0&&y>=0&&x+w<=width&&y+h<=941,key);
   assert.ok(Math.min(l,t,r,b)>=0&&l+r<w&&t+b<h,key);
   if(anchors)for(const location of [anchor,...also]){
    const [u,v]=anchors[location];
    assert.ok(x<u*width&&u*width<x+w&&y<v*941&&v*941<y+h,location);
   }
   const data=readFileSync(new URL('./dist/shrine/art/atlas-'+key+'.webp',import.meta.url));
   assert.equal(data.toString('ascii',8,12),'WEBP');
   const extended=data.toString('ascii',12,16)==='VP8X';
   const columns=extended?data.readUIntLE(24,3)+1:data.readUInt16LE(26)&16383;
   const rows=extended?data.readUIntLE(27,3)+1:data.readUInt16LE(28)&16383;
   assert.ok(columns>w&&rows>h,key+' must have more native pixels along each axis');
  }
 }
 assert.deepEqual(riverPanels.map(p=>p.anchor||p.key).sort(),Object.keys(riverAnchors).sort());
 assert.deepEqual(winterPanels.map(p=>p.anchor||p.key).sort(),Object.keys(winterAnchors).sort());
 assert.deepEqual(names(vardaPanels),story.map(c=>c.id).sort());
 assert.deepEqual(vardaPanels.flatMap(p=>[p.key,...(p.also||[])]).sort(),Object.keys(coords).sort());
});

test('Varda requests only the market and Candle Arcade close-up before the first victory',()=>{
 const known=new Set(['feast','town']);
 const market=windowInto(0,-955,3446,1939,85,984,1920,2,{entries:vardaPanels,known});
 assert.deepEqual(names(market.visible),['feast']);
 const canal=windowInto(-1000,-250,3446,1939,85,984,1920,2,{entries:vardaPanels,known:new Set(['toll'])});
 assert.deepEqual(names(canal.visible),['lastkey']);
});

test('The Scales camera admits both the scales and Loafbridge, keeping unknown places under the clouds',()=>{
 const focus=windowInto(0,-955,3446,1939,85,984,1920,2,winter);
 assert.deepEqual(names(focus.visible),['loafbridge','scales']);
 assert.equal(focus.opacity,1);
 const east=windowInto(-1810,-625,2400,1350,100,680,800,2,winter);
 assert.deepEqual(east.visible,[]);
 const solitary=windowInto(0,-955,3446,1939,85,984,1920,2,{...winter,known:new Set(['scales'])});
 assert.deepEqual(names(solitary.visible),['scales']);
});

test('The whole painting stays continuous at overview and close-ups fade in with zoom and density',()=>{
 const view=(zoom,ratio)=>windowInto(0,0,960*zoom,540*zoom,0,541,960,ratio,winter);
 assert.equal(view(1,3).opacity,0);
 assert.ok(view(1.12,3).opacity>0&&view(1.12,3).opacity<1);
 assert.equal(view(1.4,1).opacity,0);
 assert.equal(view(1.4,2).opacity,1);
 const river=windowInto(0,-955,3446,1939,85,984,1920,2);
 assert.deepEqual(names(river.visible),['glassfen','reedmarket']);
});
