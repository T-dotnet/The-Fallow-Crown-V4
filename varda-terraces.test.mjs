import test from 'node:test';
import assert from 'node:assert/strict';
import {board,ids} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {journal,openCampaign} from './dist/varda/save.mjs';

test('Terraces keep every route, objective, spawn, and flooded or destructible surface',()=>{
 for(const id of ids){
  const before=board(id,true),now=board(id);
  assert.equal(before.revision,1);
  assert.equal(now.revision,2);
  assert.equal(now,board(id,false));
  for(const key of ['plan','goals','spawn','bridges','causeway','pools','rune']){
   assert.deepEqual(now[key],before[key],id+' · '+key);
  }
  for(const original of before.cells){
   const tile=now.cell(original.id);
   assert.deepEqual(tile.links,original.links,id+' · '+tile.id);
   assert.deepEqual(tile.edges,original.edges);
   assert.equal(tile.kind,original.kind);
   if(now.boss||['water','bridge'].includes(tile.kind))assert.equal(tile.y,original.y);
   for(const next of tile.links){
    const adjacent=now.cell(next);
    assert.ok(Math.abs(tile.y-adjacent.y)<.851,id+' · '+tile.id+' to '+next);
    // The hand-carved bridge has its own ramps and no generated steps.
    if(!now.boss&&tile.level!==adjacent.level&&Math.max(tile.level,adjacent.level)>1){
     assert.ok(now.stair(tile.id,next),id+' · missing stair at '+tile.id);
    }
   }
  }
  if(now.boss)continue;
  const heights=now.cells.map(c=>c.y);
  assert.ok(Math.max(...heights)>=2.38,id+' · missing upper terrace');
  assert.ok(new Set(heights).size>=5,id+' · too few landings');
  assert.ok(now.stairs.length>before.stairs.length);
 }
});

// These are playable openings with the starting party. In V2 use Turn
// the Hour to pull a charging guard back into the archer's line of fire.
// Let the Toll Captain leave his bridge to expose his flank instead.
const openings={
 feast:'select:ivo move:I8 strike:K6',
 witness:'select:ivo move:D6 strike:I6',
 dye:'move:C4 strike:D4',
 cistern:'move:G6 strike:G5',
 glass:'select:sela move:K8 strike:K6',
 hospice:'select:ivo move:L6 strike:I6',
 courier:'select:ivo move:B3 strike:E3',
 salvage:'select:ivo move:C7 strike:D4',
 toll:'end move:C4 strike:C5'
};
const initiative={
 feast:'end move:I8 strike:K6',
 witness:'end move:D6 strike:I6',
 glass:'end end move:K8 strike:K6',
 hospice:'end hour:K7 move:L6 strike:I6',
 courier:'end hour:D4 move:B3 strike:E3',
 salvage:'end hour:F4 move:C7 strike:D4',
 toll:'end end end move:C4 strike:C5'
};
for(const [id,line] of Object.entries(openings)){
 test(id+' · a reachable firing position grants the high-ground bonus',()=>{
  function damage(legacy,edition){
   const b=board(id,legacy),r=rules(b,edition);
   let s=r.start();
   const route=edition==='2'?initiative[id]||line:line;
   for(const token of route.split(' ')){
    const [order,to]=token.split(':'),q=r.preview(s,order,to);
    assert.ok(q.ok,token+' · '+q.reason);
    assert.deepEqual(q,r.apply(s,order,to));
    if(order==='strike'){
     assert.equal(b.cell(q.events[0].from).y>b.cell(to).y+.2,!legacy);
     return q.events[0].hits[0].damage;
    }
    s=q.state;
   }
  }
  for(const v of ['1','2']){
   assert.equal(damage(false,v),damage(true,v)+2);
  }
 });
}

for(const edition of ['1','2'])test('V'+edition+' · an unversioned Indigo Tide journal retains its original combat until restart',()=>{
 const storage=new Map();
 const memory={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 const load=()=>openCampaign('?v='+edition+'&screen=battle&battle=dye',memory);
 const first=load();
 const orders=[['move','C4'],['strike','D4']];
 assert.ok(first.writeBattle({formation:first.profile,orders}));
 // Install an actual older record with no terrain marker in storage.
 const book=JSON.parse(storage.get(first.key));
 delete book.battles.dye.terrain;
 storage.set(first.key,JSON.stringify(book));
 function resume(){
  const ctx=load(),b=board(ctx.id,ctx.record?.terrain===1);
  const r=rules(b,ctx.edition),log=journal(ctx,r),state=log.restore();
  assert.equal(log.warning,'');
  return {ctx,b,r,log,state};
 }
 const old=resume();
 assert.equal(old.b.revision,1);
 const guard=s=>s.units.find(v=>v.id==='mire');
 assert.equal(guard(old.state).hp,16);
 const end=old.r.apply(old.state,'end');
 assert.ok(end.ok&&old.log.record('end',null,end.state,end.events));
 const continued=resume();
 assert.equal(continued.ctx.record.terrain,1);
 assert.deepEqual(continued.state,end.state);
 assert.ok(continued.log.reset());
 const fresh=resume();
 assert.equal(fresh.b.revision,2);
 let state=fresh.state;
 for(const [id,to] of orders){
  const out=fresh.r.apply(state,id,to);
  assert.ok(out.ok&&fresh.log.record(id,to,out.state,out.events));
  state=out.state;
 }
 const recent=resume();
 assert.equal(recent.ctx.record.terrain,2);
 assert.equal(guard(recent.state).hp,14);
 assert.deepEqual(recent.state,state);
});
