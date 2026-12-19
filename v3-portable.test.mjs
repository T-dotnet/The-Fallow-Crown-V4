import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document={documentElement:{dataset:{encounter:'glassfen',edition:'v3'}}};
globalThis.location={search:'?journey=1&battle=bell'};
const original=await import('./dist/v2/edition.mjs');
const portable=await import('./dist/v3/glassfen/field.mjs');
const {freshCompany}=await import('./dist/v2/acts/profile.mjs');
const {autoOrder}=await import('./dist/v2/autoplay.mjs');

test('The portable encounter stays independent of campaign and router options',()=>{
 for(const key of ['iconEdition','journey','campaign','varda','mapId','glassfen','contextActions','titleOfBattle','cells','bells','bridges'])
  assert.deepEqual(portable[key],original[key],key);
 for(const id of ['mara','ivo','sela','extra','mire','thorn'])assert.equal(portable.focusHeight(id),original.focusHeight(id));
});
test('Every order in standalone Glassfen produces the original full 3D encounter state',()=>{
 const start=mod=>mod.rules.start(freshCompany());
 let a=start(original),b=start(portable);
 for(let i=0;i<180&&!a.result;i++){
  assert.deepEqual(a,b);
  const order=autoOrder(a,original.rules,original.board);
  assert.deepEqual(order,autoOrder(b,portable.rules,portable.board));
  const next=(state,mod)=>mod.rules.apply(state,order.id,order.tile);
  const x=next(a,original),y=next(b,portable);
  assert.equal(x.ok,true,JSON.stringify(order));assert.deepEqual(x,y);
  a=x.state;b=y.state;
 }
 assert.equal(b.result,'win');
});
