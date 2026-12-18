import test from 'node:test';
import assert from 'node:assert/strict';
import {floatOrders} from './dist/glassfen-hud.mjs';
test('the panel flanks the unit and stays within the scene',()=>{
 const left=floatOrders({x:190,y:280,w:1200,h:750});assert.equal(left.side,'right');assert.ok(left.left>190);
 const right=floatOrders({x:1060,y:690,w:1200,h:750});assert.equal(right.side,'left');assert.ok(right.left+296<1060);assert.ok(right.top+300<=750);
 const edge=floatOrders({x:-10,y:-30,w:860,h:660});assert.equal(edge.top,14);assert.ok(edge.left>=14);
});
