import test from 'node:test';
import assert from 'node:assert/strict';
import {dioramaBoard} from './dist/siege/fields/battles.mjs';
import {openBattle} from './dist/siege/fields/record.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {unit,standing} from './dist/lantern/roster.mjs';
import {makeLens} from './dist/lantern/lens.mjs';
import {screenPoint} from './dist/v2/framing.mjs';
import {actionSubjects} from './dist/shrine/action-focus.mjs';
import {shift} from './dist/shrine/forge.mjs';

const board=dioramaBoard('bloom'),game=rules(board);
// Walk into the first roots to spend Mara's ward. Hand over to Auto
// in round two with her still within biting range and no guard.
const opening=[['move','D8'],['end'],['move','G7'],['strike','G6'],['guard']];
function run(prefix=[],hard=false){
 const record=openBattle('bloom',{weatherVersion:1,spiritVersion:1,reactions:1,hard});
 let s=game.start(record.formation());
 const shots=[],missed=new Set();
 for(let i=0;i<100&&!s.result;i++){
  if(unit(s,'mara').swallowed){
   missed.add(s.round);
   assert.notEqual(s.active,'mara');
   assert.ok(!s.timeline.includes('mara'));
  }
  const [order,to]=prefix[i]||[],cmd=order?{order,to}:nextOrder(s,game);
  assert.ok(cmd,'Auto stalled in round '+s.round);
  const a=game.apply(s,cmd.order,cmd.to,true);
  assert.ok(a.ok,cmd.order+' '+a.reason);
  for(const event of a.events){
   shots.push({state:s,event});
   s=event.frame;
  }
  s=a.state;
 }
 assert.equal(s.result,'win');
 return {shots,missed};
}
test('Auto completes the lily on both difficulties and plays through two skipped turns',()=>{
 run();
 run([],true);
 const {shots,missed}=run(opening);
 assert.deepEqual([...missed],[3,4]);
 assert.equal(shots.find(x=>x.event.order==='swallow').event.victim,'mara');
 const {state,event}=shots.find(x=>x.event.order==='release');
 assert.equal(event.actor,'mara');
 assert.equal(event.frame.round,5);
 const occupied=unit(state,'mara').at;
 assert.notEqual(event.to,occupied);
 const target=standing(state,occupied);
 assert.ok(target);
 const cast=actionSubjects({kind:'attack',from:board.goal,to:occupied},{point:board.point,units:state.units});
 assert.equal(cast.find(a=>a.at===occupied).id,target.id);
 assert.ok(shots.some(x=>x.state.round===5&&x.event.actor==='mara'&&x.event.order==='strike'));
});

test('Cinematic and normal Auto keep the petals, hero and marked squares in frame',()=>{
 const {shots}=run(opening);
 const events=shots.filter(({event:e})=>['swallow','release','surge','attack'].includes(e.order));
 for(const size of [[390,844],[844,390],[1366,768],[1024,768]])for(const flat of [true,false]){
  const [w,h]=size,ui={edition:'3',cinema:true,auto:true,reduce:false};
  const lens=makeLens({art:flat?{counters:new Map()}:{}},board,ui);
  lens.resize(size,{});
  for(const {state,event:e} of events){
   const clip={event:e,progress:.5};
   for(const film of [true,false]){
    const v=film?lens.film(state,clip).authored:lens.sample(state,clip,1,1000);
    assert.ok(v&&Number.isFinite(v.span));
    const bar=film?(w>h?.13:.055)*h:0;
    const visible=(p,offset=0)=>{
     const [x,y]=screenPoint(p,v,w,h),py=y-offset*w/v.span;
     assert.ok(x>=0&&x<=w&&py>=bar&&py<=h-bar,
      [e.name||e.order,flat,film,size,p,x,py].join(' '));
    };
    const stem=board.point(board.goal);
    visible(stem);
    if(flat)visible(stem,4.57);
    else visible(shift(stem,0,4.55,-1.84));
    const marks=e.kind==='surge'||e.name==='Leaf scythe'?e.tiles:[e.to];
    for(const at of marks){
     visible(board.point(at));
     visible(shift(board.point(at),0,1.75));
    }
    if(e.name==='Leaf scythe'&&!flat)visible(shift(stem,e.actor==='extra'?-2:2,-.5,5.65));
    if(film)assert.deepEqual(lens.film(state,{event:e,progress:.9}).authored,v);
   }
   ui.reduce=true;
   assert.equal(lens.film(state,clip).authored,null);
   assert.deepEqual(lens.sample(state,clip,1,1000),lens.view());
   ui.reduce=false;
  }
 }
});
