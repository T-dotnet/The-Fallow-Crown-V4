import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {hazards} from './dist/v2/glassfen/tidal-hazards.mjs';
import {cell,cells,seaLevels} from './dist/v2/glassfen/board.mjs';

const art={hidden:new T.Group(),u:{sea:{value:seaLevels[0]}}};
const surface=hazards(art);
const burning=(state,clip)=>{
 surface.tick(2,false,state,clip);
 return surface.fire.visible?surface.fire.geometry.instanceCount:0;
};

test('Flames and scorched ground are never drawn on water',()=>{
 assert.equal(cell('E5').kind,'water');
 assert.equal(burning({fire:{E5:2,F5:2}}),0);
 assert.equal(surface.scorch.visible,false);
 assert.equal(burning({fire:{B5:2,E5:2}}),1);
 assert.equal(surface.scorch.geometry.instanceCount,1);
 assert.equal(burning({},{event:{kind:'ember',to:'E5',tiles:['E5']},progress:.9}),0);
});

test('A square the high tide covers stops burning',()=>{
 const low=cells.find(c=>c.kind==='court');
 assert.ok(low.y>seaLevels[0]&&low.y<seaLevels[2]);
 assert.equal(burning({fire:{[low.id]:2}}),1);
 art.u.sea.value=seaLevels[2];
 assert.equal(burning({fire:{[low.id]:2}}),0);
 art.u.sea.value=seaLevels[0];
});
