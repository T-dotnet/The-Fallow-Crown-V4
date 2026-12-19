import test from 'node:test';
import assert from 'node:assert/strict';
import {board,ids,villageIds} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {squad,unit} from './dist/lantern/roster.mjs';
import {restore} from './dist/lantern/book.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';

const field=id=>rules(finalIds.includes(id)?finalBoard(id):board(id));
const team={turnOrder:'party'};
function play(r,s,id,to){
 const result=r.apply(s,id,to);
 assert.ok(result.ok,[s.id,s.round,s.active,id,to,result.reason].join(' '));
 return result;
}

test('Party order keeps every hero ahead of the patrol and shares no AP between heroes',()=>{
 const r=field('rimeway'),s=r.start(team);
 assert.deepEqual(s.timeline,['mara','ivo','sela','mire','extra','thorn']);
 assert.deepEqual(r.targets(s,'select'),squad(s).map(u=>u.at));
 const moved=play(r,s,'move','F7').state;
 assert.ok(moved.undo);
 const switchHero=play(r,moved,'select',unit(moved,'sela').at);
 assert.deepEqual(switchHero.events,[]);
 assert.equal(switchHero.state.undo,null);
 assert.equal(unit(switchHero.state,'mara').ap,2);
 assert.equal(unit(switchHero.state,'sela').ap,3);
 assert.deepEqual(switchHero.state.timeline,['sela','mara','ivo','mire','extra','thorn']);
 const guarded=play(r,switchHero.state,'guard');
 assert.deepEqual(guarded.events.map(e=>e.kind),['guard']);
 assert.equal(guarded.state.active,'mara');
 assert.equal(unit(guarded.state,'sela').ap,0);
 for(const id of ['mire','sela'])assert.equal(r.apply(guarded.state,'select',id).ok,false);
 const end=play(r,guarded.state,'end');
 assert.equal(end.state.round,2);
 assert.equal(end.events.filter(e=>e.kind==='hook').length,1);
 assert.equal(end.events.filter(e=>e.kind==='thaw').length,1);
 assert.equal(s.round,1);
 assert.ok(squad(end.state).every(h=>h.ap===h.maxAP&&!h.guard));
});

test('Replaying untagged saves preserves the old alternating initiative and enemy responses',()=>{
 const r=field('rimeway'),orders=[['end',null]],legacy=restore({formation:{},orders},r);
 assert.equal(legacy.round,1);
 assert.equal(legacy.active,'ivo');
 assert.equal(unit(legacy,'sela').at,'D8');
 assert.deepEqual(legacy.timeline,['ivo','extra','sela','thorn']);
 assert.deepEqual(legacy,play(r,r.start(),'end').state);
 assert.deepEqual(r.targets(legacy,'select'),[]);
 assert.equal(r.apply(legacy,'select','mara').ok,false);
 assert.equal(restore({formation:{},orders:[['select','sela']]},r),null);
 assert.equal(restore({formation:team,orders},r).round,2);
});

test('Compressed hero selections replay with the same activation, remaining movement and undo state',()=>{
 const r=field('quarry'),formation={...team,fielded:['marshal','healer']};
 const orders=[['move','C7']],load=more=>restore({formation,orders:[...orders,...more]},r);
 const switched=load([['select','marshal'],['select','healer']]);
 assert.equal(switched.active,'healer');
 assert.deepEqual(switched,load([['select','healer']]));
 const back=load([['select','healer'],['select','mara']]);
 assert.deepEqual(back,load([['select','mara']]));
 assert.equal(back.undo,null);
 assert.equal(unit(back,'mara').ap,2);
 assert.deepEqual(r.targets(back,'move'),[]);
 assert.deepEqual(r.start({...formation,turnOrder:undefined}).timeline,
  ['mara','mire','marshal','extra','healer','thorn']);
});

test('Switching never multiplies start-of-round healing or retriggers hazards',()=>{
 const r=field('quarry'),s=r.start({...team,training:{job:'saint'},
  cleared:['daybreak','seedvault'],relics:{mara:'seedvault',ivo:'daybreak'}});
 const mara=unit(s,'mara');
 mara.hp-=15;mara.light=3;
 s.intents=[]; // Isolate start-of-round healing from the aurochs' charge.
 s.fire[unit(s,'ivo').at]=2;
 const turn=play(r,s,'end');
 assert.equal(turn.events.filter(e=>e.order==='recovery').length,1);
 assert.equal(turn.events.filter(e=>e.kind==='burn'&&e.actor==='ivo').length,1);
 assert.equal(unit(turn.state,'mara').hp,mara.hp+6);
 assert.equal(unit(turn.state,'mara').light,2);
 assert.equal(unit(turn.state,'ivo').ap,4);
 const back=play(r,play(r,turn.state,'select','ivo').state,'select','mara').state;
 assert.deepEqual(back,turn.state);
});

test('A phoenix reborn after the last seat acts first cannot jump the queue',()=>{
 const r=field('firebird'),s=r.start(team);
 unit(s,'boss').hp=1;
 unit(s,'sela').at='H4';
 const hit=play(r,play(r,s,'select','sela').state,'strike','H3');
 assert.ok(hit.events.some(e=>e.kind==='rebirth'));
 assert.deepEqual(hit.state.timeline,['sela','mara','ivo','left','right','boss']);
 const next=play(r,hit.state,'guard');
 assert.deepEqual(next.events.map(e=>e.kind),['guard']);
 assert.equal(next.state.active,'mara');
});

for(const [edition,formation] of [['party',team],['initiative',{}]]){
 test('Auto completes all nine encounters with '+edition+' order and keeps supplies for the player',()=>{
  for(const id of [...ids,...finalIds,...villageIds]){
   const r=field(id),profile={...formation,training:{job:'warden'}};
   let s=r.start(profile);
   const remaining=s.supplies,limit=s.limit*squad(s).reduce((n,u)=>n+u.maxAP,0);
   const orders=[];
   while(!s.result&&orders.length<limit){
    assert.equal(s.active,s.timeline[0]);
    const {order,to}=nextOrder(s,r);
    assert.notEqual(order,'tonic');
    s=play(r,s,order,to).state;
    orders.push([order,to??null]);
    if(orders.length===4&&!s.result)assert.deepEqual(restore({formation:profile,orders},r),s);
   }
   assert.equal(s.result,'win',id);
   assert.equal(s.supplies,remaining,id);
   assert.equal(nextOrder(s,r),null);
  }
 });
}
