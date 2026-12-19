import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group} from './dist/shrine/vendor/three.module.min.js';
import {cells} from './dist/v2/glassfen/board.mjs';
import {start,apply,targets,danger} from './dist/v2/glassfen/rules.mjs';

const previous=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen'}}};
const {inlay}=await import('./dist/v2/glass.mjs');
if(previous===undefined)delete globalThis.document;
else globalThis.document=previous;

function marks(state,mode,to=''){
 const art={hidden:new Group(),u:{clockTime:{value:2.15},sea:{value:.032}}};
 inlay(art)(state,mode,to,false,false);
 const {marks}=art.hidden.children[0].geometry.attributes;
 return Object.fromEntries(cells.map(({id},i)=>[id,marks.getY(i*6)]));
}

test('Glassfen shows the entire walking range, including a threatened square on the chosen route',()=>{
 const s=start(),tiles=marks(s,'move','F6'),moves=targets(s,'move'),dangerous=danger(s);
 for(const [id,flags] of Object.entries(tiles)){
  assert.equal(!!(flags&1),!!dangerous[id],id+' warning');
  assert.equal(!!(flags&2),moves.includes(id),id+' destination');
  assert.equal(flags&4,0,id+' outside melee reach');
 }
 assert.equal(tiles.F6,3);
 assert.equal(tiles.H6,1);
 assert.equal(tiles.K6,0);
});

test('The Sentry gains a target ring when Ivo has a legal attack. Casting areas stay separate',()=>{
 const selected=apply(start(),'select','ivo').state;
 const s=apply(selected,'move','C7').state;
 for(const mode of ['move','strike','pin','ember']){
  const tiles=marks(s,mode);
  assert.equal(tiles.D3&4,4);
  assert.equal(tiles.I6&4,0);
  if(mode==='ember')assert.equal(tiles.C3&6,2);
 }
 const spent=apply(s,'pin','D3').state;
 assert.equal(marks(spent,'move').D3&4,0);
});
