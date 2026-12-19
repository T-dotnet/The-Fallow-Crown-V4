import test from 'node:test';
import assert from 'node:assert/strict';
import {autoOrder} from './dist/v2/autoplay.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {freshCompany,normalizeCompany} from './dist/v2/acts/profile.mjs';
import * as choirBoard from './dist/v2/board.mjs';
import * as choir from './dist/v2/rules.mjs';
import * as fenBoard from './dist/v2/glassfen/board.mjs';
import * as fen from './dist/v2/glassfen/rules.mjs';

function encounter(id){
 if(id==='choir')return [choirBoard,choir];
 if(id==='practice')return [fenBoard,fen];
 if(id==='glassfen')return [fenBoard,initiative(fen)];
 const board=campaignBoard(id);
 return [board,initiative(board.boss?bossRules(board):roadRules(board))];
}

function play(id,profile,opening=[]){
 const [board,rules]=encounter(id);
 let state=rules.start(profile);
 for(const args of opening){
  const out=rules.apply(state,...args);
  assert.ok(out.ok,out.reason);
  state=out.state;
 }
 const bag=structuredClone(state.bag);
 const log=[];
 while(!state.result&&log.length<100){
  const before=JSON.stringify(state);
  const q=autoOrder(state,rules,board);
  assert.ok(q,id+' has a next order');
  assert.equal(JSON.stringify(state),before,'Never mutate the live position');
  if(!log.length)assert.deepEqual(autoOrder(structuredClone(state),rules,board),q,'Same position, same decision');
  assert.ok(!['undo','tonic','salt','balm'].includes(q.id),'Leave supplies and undo to the player');
  const out=rules.apply(state,q.id,q.tile);
  assert.ok(out.ok,id+' '+q.id+' '+q.tile+' '+out.reason);
  log.push(q.id);
  state=out.state;
 }
 assert.equal(state.result,'win',id+' '+log.join(' '));
 assert.deepEqual(state.bag,bag);
 assert.equal(autoOrder(state,rules,board),null);
 return {state,log};
}

test('auto battle wins every campaign objective through ordinary initiative orders',()=>{
 const actions=new Set();
 for(const id of ['glassfen',...campaignIds]){
  const {state,log}=play(id,freshCompany());
  assert.ok(state.units.filter(u=>u.side==='hero').every(u=>u.hp>0),id+' keeps the starting party alive');
  for(const action of log)actions.add(action);
 }
 for(const action of ['strike','move','guard','beacon','frost','ember','storm','pin'])assert.ok(actions.has(action),action);
});

test('free-order battles still support both bell wheels and the Glassfen beacon',()=>{
 const choirRun=play('choir');
 assert.equal(choirRun.state.bells.length,2);
 assert.equal(choirRun.log.filter(x=>x==='ring').length,2);
 assert.ok(play('practice').state.beacon);
});

test('the planner can take over mid-activation with an empty bench or a trained company',()=>{
 const solo={...freshCompany(),party:[]};
 const [board,rules]=encounter('glassfen');
 const partial=rules.apply(rules.start(solo),'move','F6');
 assert.ok(partial.ok);
 assert.ok(!['move','undo'].includes(autoOrder(partial.state,rules,board).id));
 play('glassfen',solo,[['move','F6']]);
 play('scales',solo);
 const party=['smith','scout'],wins=['bell','thresh'];
 const company=normalizeCompany({...freshCompany(wins),party,roster:party,job:'duelist',
  xp:{warden:120,duelist:120},jp:{warden:80,duelist:80},
  active:'rally',trait:'vault',learned:['rally','vault'],weapon:'sickle',shield:'sheaf'},wins);
 assert.equal(company.job,'duelist');
 assert.deepEqual(company.party,party);
 play('letter',company);
 play('thresh',company,[['guard']]);
});
