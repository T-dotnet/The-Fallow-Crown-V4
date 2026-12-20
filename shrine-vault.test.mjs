import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createVault,freshBook,normalize,playUrl,resumeUrl,oldKey,prefKey} from './dist/shrine/vault.mjs';
import {start,issue,configure} from './dist/shrine/rules.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import {createProfile,reward,restoreProfile,available,equip,allGear} from './dist/shrine/jobs.mjs';
import {trade,purseVictory} from './dist/shrine/provisions.mjs';
const store=()=>{
 const data=new Map();
 return {getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
};
test('manual slots are independent snapshots of the campaign, treasury, missions, roster and hand',()=>{
 const v=createVault(store()),b=freshBook();
 assert.equal(v.get(),null);
 b.profile=trade(b.profile,'hire','archer');b.where='battle';
 b.battles.glassfen={s:start(b.profile),heads:{mara:2.341}};
 assert.ok(v.put(b));assert.ok(v.put(b,'1'));
 const a=v.get('1');
 b.battles.glassfen.s=issue(b.battles.glassfen.s,'move','E6').state;
 b.battles.bell={s:bell.start(),heads:{}};
 b.profile=trade(b.profile,'buy','tonic');
 b.map='bell';assert.ok(v.put(b));
 assert.equal(resumeUrl(v.get()),playUrl('bell'));
 assert.equal(resumeUrl(a),playUrl('glassfen'));
 assert.deepEqual(v.get('1'),a);assert.equal(v.get().profile.bag.tonic,2);
 assert.equal(v.get('1').profile.bag.tonic,1);
 assert.equal(v.load('1').battles.glassfen.s.at,'B6');
 assert.equal(v.get().battles.bell,undefined);
 assert.ok(v.put(b,'2'));assert.equal(v.load('3'),null);
 assert.equal(v.get().map,'glassfen');
 for(const bad of ['__proto__','5',-1,null])assert.equal(v.put(b,bad),false);
});
test('failed storage and corrupted records never replace valid save data',()=>{
 const v=createVault({getItem(){throw Error()},setItem(){throw Error()}});
 assert.equal(v.get(),null);assert.equal(v.put(freshBook()),false);assert.equal(v.blocked,true);
 assert.equal(normalize({}),null);
 let b=freshBook();b.where='battle';b.map='invalid';b.profile.jp.warden=-93;b.profile.trophies=['wrong'];
 b.battles.glassfen={s:bell.start(),heads:{mara:'<script>'}};
 let fix=normalize(b);assert.equal(fix.where,'map');assert.deepEqual(fix.battles,{});
 assert.equal(fix.profile.jp.warden,0);assert.deepEqual(fix.profile.trophies,[]);
});
test('migrating the standalone encounter retains its own battlefield and the most recent shared job',()=>{
 const m=store(),v=createVault(m);
 m.setItem(oldKey,JSON.stringify({s:issue(start(),'move','E6').state,heads:{mara:.77}}));
 m.setItem(oldKey+':bell',JSON.stringify({s:bell.start()}));
 m.setItem(prefKey+':growth',JSON.stringify({xp:{warden:28},jp:{warden:4},job:'cantor'}));
 assert.equal(v.get().profile.job,'cantor');
 assert.equal(v.get().battles.glassfen.s.at,'E6');
 assert.equal(v.get().battles.bell.s.at,'F8');
 const next=freshBook();v.put(next);assert.equal(v.get().profile.job,'warden');
});
test('only committed Bell victories grant both durable relics, including a complete replay',()=>{
 const locked=restoreProfile({xp:{warden:120000},weapon:'vesper',shield:'reliquary'});
 assert.equal(locked.weapon,'sword');assert.equal(locked.shield,'sun');
 for(const e of [{kind:'win'},{kind:'loss',boss:true},{kind:'win',boss:true,preview:true}])
  assert.equal(available(reward(locked,e),'vesper'),false);
 let p=createProfile(),s=bell.start(p);
 const path='move.E6 lightning.F5 end move.H6 lightning.G5 end move.H4 strike.I4 end move.G3 lightning.C4 end move.G2 strike.F2 end strike.F2 end move.G3 strike.F3 end strike.F3 move.G2 end move.G3 strike.F3';
 for(const cmd of path.split(' ')){
  const order=bell.issue(s,...cmd.split('.'));
  assert.ok(order,cmd);s=order.state;p=order.events.reduce(reward,p);
  assert.equal(available(p,'vesper'),false);
 }
 assert.equal(s.result,'win');
 p=purseVictory(reward(p,{kind:s.result,boss:s.boss}),'bell');
 assert.equal(p.silver,150);
 for(const id of ['vesper','reliquary']){
  assert.ok(available(p,id));
  p=equip(p,allGear.find(i=>i.id===id).slot,id);
 }
 assert.deepEqual(restoreProfile(JSON.stringify(p)),p);
 assert.deepEqual(reward(p,{kind:'win',boss:true}).trophies,['bell']);
 const live=configure(start(p),p);
 assert.equal(live.loadout.weapon,'vesper');assert.equal(live.loadout.shield,'reliquary');
 const hit={...live,at:'F6',hp:15,foes:[{...live.foes[0],at:'G6'}]};
 const attack=issue(hit,'strike','G6');assert.equal(attack.events[0].heal,2);assert.equal(attack.state.hp,17);
 const naked=configure(hit,createProfile());assert.equal(issue(naked,'end').state.hp+3,issue(hit,'end').state.hp);
 const fire={...hit,foes:[],fire:{F6:3}};
 assert.equal(issue(fire,'end').state.hp,fire.hp);
});

test('A reopened victory can show the silver earned without crediting the treasury again',()=>{
 const vault=createVault(store()),book=freshBook();
 book.profile=purseVictory(book.profile,'glassfen');
 const total=book.profile.silver;
 book.battles.glassfen={s:{...start(book.profile),result:'win'},heads:{},earnings:36};
 assert.ok(vault.put(book));
 const reloaded=vault.get();
 assert.equal(reloaded.battles.glassfen.earnings,36);
 assert.equal(reloaded.profile.silver,total);
 assert.ok(vault.put(reloaded));
 assert.equal(vault.get().profile.silver,total);
 for(const value of [NaN,null,1.2,900,-1,'36',undefined]){
  book.battles.glassfen.earnings=value;
  assert.equal(normalize(book).battles.glassfen.earnings,undefined);
 }
 book.battles.glassfen.earnings=36;
 book.battles.glassfen.s.result='loss';
 assert.equal(normalize(book).battles.glassfen.earnings,undefined);
});
