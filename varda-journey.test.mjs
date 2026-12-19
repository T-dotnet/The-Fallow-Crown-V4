import test from 'node:test';
import assert from 'node:assert/strict';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {bookmark,earlierActs} from './dist/varda/bookmark.mjs';
import {rules} from './dist/varda/combat.mjs';
import {autoOrder} from './dist/varda/auto.mjs';
import {board,ids} from './dist/varda/maps.mjs';
import {summons,available,unlocked,exchange,equip} from './dist/varda/gear.mjs';
import {createVault,freshBook} from './dist/shrine/vault.mjs';
import {freshCompany,saveProfile} from './dist/v2/acts/profile.mjs';
import {sceneRoute} from './dist/v2/scene/route.mjs';

function storage(){
 const entries=new Map();
 return {getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v),entries};
}
function play(ctx,id=ctx.id){
 const b=board(id),r=rules(b,ctx.edition),log=journal(ctx,r);
 let s=log.restore();
 function command(order,tile){
  const q=r.apply(s,order,tile||undefined);
  assert.ok(q.ok,[id,order,tile,q.reason].join(' '));
  assert.ok(log.record(order,tile,q.state,q.events));
  s=q.state;
  return q;
 }
 return {command,get state(){return s},log,r,b};
}

for(const edition of ['1','2']){
 const query='?v='+edition+'&screen=battle&battle=';
 test('Varda V'+edition+' · travelling company, unspent provisions, formations and manual slots stay isolated',()=>{
  const memory=storage();
  const initial=freshBook();initial.profile.silver=92;
  createVault(memory).put(initial);
  saveProfile({...freshCompany(),silver:97},null,memory);
  const old=new Map(memory.entries);
  const start=openCampaign(query+'feast',memory);
  assert.equal(start.profile.silver,edition==='1'?92:97);
  assert.deepEqual(start.profile.party,['archer','mage']);
  assert.equal(start.id,'feast');
  const first=play(start);
  const move=first.r.targets(first.state,'move')[0];
  first.command('move',move);
  assert.equal(first.log.earned,4);
  first.command('undo');
  assert.equal(first.log.earned,0);
  first.command('lantern');
  first.command('salt');
  assert.equal(start.profile.bag.salt,0);
  const saved=structuredClone(first.state);
  assert.ok(start.copy('1'));
  assert.equal(start.copy('4.earlier'),false);
  const market=openCampaign(query+'feast',memory);
  const copied=market.slot('1');
  const hire=exchange(market.profile,'hire','torch').next;
  const buy=exchange(hire,'buy','tonic').next;
  assert.ok(market.save(exchange(buy,'swap','torch','archer').next));
  assert.deepEqual(market.profile.party,['torch','mage']);
  assert.equal(start.save(start.profile),false,'a stale page cannot undo the hire');
  const resumed=play(openCampaign(query+'feast',memory));
  assert.deepEqual(resumed.state,{...saved,bag:{...saved.bag,tonic:2}});
  assert.equal(resumed.log.earned,first.log.earned);
  assert.deepEqual(market.slot('1'),copied);
  assert.ok(market.load('1'));
  assert.equal(market.profile.bag.tonic,1);
  assert.equal(market.profile.bag.salt,0);
  assert.deepEqual(market.profile.party,['archer','mage']);
  assert.deepEqual(play(openCampaign(query+'feast',memory)).state,saved);
  assert.equal(resumed.log.reset(),false,'a stale tab cannot erase a restored battle');
  assert.ok(play(market).log.reset());
  assert.equal(market.record,undefined);
  assert.ok(market.load('import'));
  assert.equal(market.profile.bag.salt,1);
  assert.deepEqual(market.slot('1'),copied);
  const other=edition==='1'?'2':'1';
  assert.equal(openCampaign('?v='+other,memory).slot('1'),null);
  for(const [k,v] of old)assert.equal(memory.getItem(k),v);
 });

 test('Varda V'+edition+' · Turn the Hour is permanent in the order history but does not refund the move',()=>{
  const memory=storage(),ctx=openCampaign(query+'feast',memory);
  const game=play(ctx),turn=game.state.active;
  const before=game.state.units[0].at;
  const tile=game.r.targets(game.state,'move')[0];
  game.command('move',tile);
  const ap=game.state.units[0].ap;
  game.command('hour',tile);
  const restored=play(openCampaign(query+'feast',memory));
  assert.deepEqual(restored.state,game.state);
  assert.equal(restored.state.hourUsed,true);
  assert.equal(restored.state.active,turn);
  assert.equal(restored.state.units[0].at,before);
  assert.equal(restored.state.units[0].ap,ap);
  assert.equal(restored.state.units[0].moved,true);
  assert.deepEqual(restored.r.targets(restored.state,'hour'),[]);
  assert.deepEqual(restored.r.targets(restored.state,'undo'),[]);
  assert.equal(bookmark(edition,0,memory).href,ctx.link('battle'));
 });

 test('Varda V'+edition+' · a legal continuous Auto campaign earns summons, all drops and a job exactly once',()=>{
  const memory=storage();
  for(const id of ids){
   const ctx=openCampaign(query+id,memory);
   const initial=ctx.profile.silver;
   const a=play(ctx);
   let step=0;
   while(!a.state.result&&step++<80){
    const q=autoOrder(a.state,a.r,a.b);
    assert.ok(q,id);
    assert.ok(!['tonic','balm','salt','hour'].includes(q.id),q.id);
    a.command(q.id,q.tile);
    if(step===3&&!a.state.result){
     const resumed=play(openCampaign(query+id,memory));
     assert.deepEqual(resumed.state,a.state);
     assert.equal(resumed.log.earned,a.log.earned);
    }
   }
   assert.equal(a.state.result,'win',id);
   assert.equal(ctx.profile.silver,initial+a.log.rewards.silver);
   assert.ok(ctx.profile.varda.includes(id));
   assert.ok(a.log.rewards.jp>=16);
   assert.equal(ctx.record,undefined);
   if(id==='lastkey')assert.equal(a.state.units.filter(u=>u.safe).length,2);
  }
  const ctx=openCampaign(query+'lastkey',memory);
  assert.equal(ctx.wins.length,10);
  assert.equal(ctx.pending.length,0);
  assert.ok(unlocked(ctx.profile,'regent'));
  assert.deepEqual(summons(ctx.profile),['deluge','veyrahour']);
  for(const item of ['keylance','rainshield','edict'])assert.ok(available(ctx.profile,item));
  const p=equip(equip(ctx.profile,'job','regent'),'weapon','keylance');
  assert.ok(ctx.save(p));
  const next=play(openCampaign(query+'lastkey',memory));
  assert.equal(next.state.units[0].loadout.job,'regent');
  assert.equal(next.state.units[0].loadout.weapon,'keylance');
  assert.equal(next.state.units[0].uses.harvest,undefined);
  assert.equal(next.state.units[0].uses.veyrahour,1);
  assert.equal(next.state.units[0].uses.deluge,1);
  assert.equal(next.state.units[0].uses.writ,2);
  assert.equal(bookmark(edition,0,memory).latest,true);
  if(edition==='2'){
   earlierActs(memory);
   assert.equal(bookmark(edition,0,memory).latest,false);
  }
 });
}

test('Act III handoffs preserve diary returns and reject unknown routes',()=>{
 assert.equal(sceneRoute('?battle=thresh&when=out').destination,'/varda/?v=2');
 assert.equal(sceneRoute('?battle=thresh&when=out&back=diary').destination,'/v2/diary/#thresh-out');
 const ctx=openCampaign('?v=9&battle=__proto__&screen=elsewhere',storage());
 assert.equal(ctx.id,'feast');assert.equal(ctx.screen,'atlas');assert.equal(ctx.edition,'2');
 assert.equal(ctx.link('battle','glass',{v:'1',battle:'dye',screen:'load'}),'/varda/?v=2&screen=battle&battle=glass');
});
test('Unavailable storage cannot report a saved reward or alter a campaign',()=>{
 const denied={getItem(){throw Error('No storage')},setItem(){throw Error('No storage')}};
 const ctx=openCampaign('?v=1',denied);
 assert.equal(ctx.writable,false);
 assert.equal(ctx.save(ctx.profile),false);
 assert.equal(ctx.copy('1'),false);
 assert.equal(ctx.load('import'),false);
 assert.equal(ctx.slot('1'),null);
 assert.equal(ctx.profile.silver,100);
});
