import {test} from 'node:test';
import assert from 'node:assert/strict';
import {winterCandidates,winterCompanions} from './dist/shrine/winter-company.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {winterBoard,winterIds} from './dist/shrine/winter-boards.mjs';
import * as thresher from './dist/shrine/thresher-rules.mjs';
import * as thresherBoard from './dist/shrine/thresher-board.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import * as fen from './dist/shrine/rules.mjs';
import {recruit} from './dist/shrine/companions.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {impacts} from './dist/shrine/impact.mjs';
import {group} from './dist/shrine/forge.mjs';
import {Vector3} from './dist/shrine/vendor/three.module.min.js';

const pair={party:['smith','scout']};
test('Loafbridge contracts use the same names, reach and endurance in every encounter',()=>{
 const battles=winterIds.map(id=>[winterRules(id),winterBoard(id)]);
 battles.push([thresher,thresherBoard],[bell,{party:['E7','G7']}],[fen,{party:['A6','B7']}]);
 for(const [api,board] of battles){
  const s=api.start(pair);
  assert.deepEqual(s.allies.map(u=>u.at),board.party);
  const positions=[s,...s.allies,...s.foes].map(u=>u.at);
  assert.equal(new Set(positions).size,positions.length);
  for(const [i,a] of s.allies.entries()){
   const c=winterCandidates[i];
   assert.equal(a.id,pair.party[i]);
   assert.equal(a.name,winterCompanions[i].name);
   assert.equal(a.max,c.hp);
   assert.equal(api.reach(s,'art-'+a.id),c.range);
   assert.equal(api.reach(s,'move-'+a.id),c.stride);
   assert.equal(a.charges,c.uses);
   if(board.cell)assert.ok(board.cell(a.at)&&!api.wet(s,a.at));
  }
  assert.deepEqual(api.restore(JSON.stringify(s)),s);
 }
});

test('Mill Hammer previews and resolves the entire cluster with no friendly fire',()=>{
 const api=winterRules('scales'),s=api.start(pair);
 const [pike,bow,ram]=s.foes;
 pike.at='G7';bow.at='H7';ram.at='G6';
 pike.hp=7;bow.hp=2;
 const copy=structuredClone(s),preview=api.preview(s,'art-smith','G7');
 const {events,state}=api.issue(s,'art-smith','G7'),[e]=events;
 assert.deepEqual(s,copy);
 assert.equal(e.kind,'strike');
 assert.deepEqual(e.tiles,['G7','H7','G6']);
 assert.deepEqual(preview.tiles,e.tiles);
 assert.deepEqual(e.damage.map(h=>h.amount),[7,2,3]);
 assert.deepEqual(e.defeated,[pike.id,bow.id]);
 assert.equal(state.hp,s.hp);
 assert.deepEqual(state.allies.map(a=>a.hp),s.allies.map(a=>a.hp));
 assert.equal(api.issue(state,'art-smith','G6'),null);
 assert.deepEqual(api.restore(JSON.stringify(state)),state);
});

test('The ice scout can cross five squares, strike, and keep spent orders through a reload',()=>{
 const api=winterRules('scales'),s=api.start(pair);
 const moves=api.targets(s,'move-scout');
 const long=Object.values(moves).find(path=>path.length===6);
 assert.ok(long);
 assert.ok(Object.values(moves).every(path=>path.length<=6));
 const walk=api.issue(s,'move-scout',long.at(-1)).state;
 assert.deepEqual(api.targets(walk,'move-scout'),{});
 const q=api.start(pair);
 q.foes[0].at='I6';q.foes[1].at='I5';
 assert.equal(api.issue(q,'art-scout','I5'),null);
 const {state,events:[e]}=api.issue(q,'art-scout','I6');
 assert.equal(e.kind,'spear');
 assert.deepEqual(e.damage.map(d=>d.amount),[4]);
 assert.equal(state.allies[1].acted,true);
 assert.equal(state.allies[1].moved,false);
 assert.equal(state.allies[1].charges,null);
 const tampered=structuredClone(state);
 Object.assign(tampered.allies[1],{stride:81,name:'forged',range:8,charges:99});
 assert.deepEqual(api.restore(tampered),state);
 assert.equal(api.issue(state,'art-scout','I6'),null);
});

test('A blow that destroys the last protection cannot also destroy the drive',()=>{
 const s=thresher.start(pair);
 s.allies[0].at='G2';s.allies[1].at='G3';
 for(const f of s.foes)f.hp=f.id==='heart'?f.max:f.id==='halo'?2:0;
 const setup=thresher.restore(s);
 assert.equal(thresher.issue(setup,'art-scout','H3'),null);
 const broken=thresher.issue(setup,'art-smith','H2');
 assert.deepEqual(broken.events[0].hits,['halo']);
 const drive=broken.state.foes.find(f=>f.id==='heart');
 assert.equal(drive.hp,drive.max);
 const hook=thresher.issue(broken.state,'art-scout','H3');
 assert.equal(hook.state.foes.find(f=>f.id==='heart').hp,drive.max-4);
 drive.hp=3;
 assert.equal(thresher.issue(thresher.restore(broken.state),'art-scout','H3').state.result,'win');
});

function floor(part){
 let low=Infinity;
 part.traverseVisible(mesh=>{
  if(!mesh.geometry)return;
  const p=mesh.geometry.attributes.position,m=mesh.matrixWorld.elements;
  for(let i=0;i<p.count;i++)low=Math.min(low,m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13]);
 });
 return low;
}
test('Both new recruits carry grounded weapons, walk, strike, fall and recover for replays',()=>{
 const art={actors:group(),hidden:group(),u:{energy:{value:new Vector3()},spell:{value:new Vector3()},hit:{value:0}}};
 const units={},fx=impacts(art,units);
 for(const [id,kind] of [['smith','strike'],['scout','spear']]){
  const a=units[id]=recruit(id,art);
  const action={kind,actor:id,from:'C3',to:'D3',hits:['mire','extra'],defeated:[],damage:[{at:'D3',id:'mire',amount:4},{at:'D4',id:'extra',amount:3}]};
  const walk={kind:'move',actor:id,path:['C3','D3']};
  const fallen={kind:'toll',hits:[id],defeated:[id]};
  const sample=(e,t)=>{
   animate(a,1.5,e,t,{distance:id==='scout'?2:1,dead:e===fallen});
   a.root.updateMatrixWorld(true);
   const y=floor(a.root);
   assert.ok(Number.isFinite(y)&&y>=-.001,id+' '+e.kind+' '+t+' below the platform at '+y);
   return a.sword.localToWorld(new Vector3(0,a.sword.userData.tipY,0));
  };
  const tip=sample(action,.46);
  assert.ok(tip.z>(id==='smith'?.88:1.75));
  for(const t of [.09,.26,.46,.54,.8,1]){
   sample(walk,t);sample(action,t);fx(action,t,1.5);
  }
  sample(fallen,1);
  assert.ok(a.neck.getWorldPosition(new Vector3()).y<.32);
  assert.deepEqual(sample(action,.46),tip);
 }
});
