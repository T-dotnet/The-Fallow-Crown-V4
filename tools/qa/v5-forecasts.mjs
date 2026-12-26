// Compare the preview with actual orders and their unabridged event logs.
// Use --deep for later turns and additional party and equipment choices.
import assert from 'node:assert/strict';
import {fields} from '../../dist/v4/gallery/world.mjs';
import * as glass from '../../dist/v2/glassfen/rules.mjs';
import * as choir from '../../dist/v2/rules.mjs';
import {campaignBoard} from '../../dist/v2/acts/boards.mjs';
import {roadRules} from '../../dist/v2/acts/roads.mjs';
import {bossRules} from '../../dist/v2/acts/bosses.mjs';
import {initiative} from '../../dist/v2/acts/initiative.mjs';
import {board as district} from '../../dist/varda/maps.mjs';
import {rules as city} from '../../dist/varda/combat.mjs';
import {survey} from '../../dist/lantern/survey.mjs';
import {rules} from '../../dist/lantern/combat.mjs';
import {hall,openFloor} from '../../dist/dungeon/run.mjs';
import {lastFloor} from '../../dist/dungeon/bestiary.mjs';
import {sites} from '../../dist/siege/board.mjs';
import {openSiege} from '../../dist/siege/run.mjs';
import {fields as outdoors} from '../../dist/siege/fields/battles.mjs';
import {openBattle} from '../../dist/siege/fields/record.mjs';
import {planMove,planRound} from '../../dist/v5/move-plan.mjs';
import {reactionPreview} from '../../dist/v5/reactions.mjs';

const deep=process.argv.includes('--deep'),filter=new RegExp(process.env.FILTER||'.');
const unit=(s,id=s.active)=>s.units.find(u=>u.id===id);
const count={maps:0,turns:0,moves:0,outcomes:0,rounds:0};
const company={reactions:1,weatherVersion:1,spiritVersion:1};
function campaign({battle:id,encounter,heroic}){
 if(id==='glassfen')return initiative(glass);
 if(id==='choir')return choir;
 if(encounter==='varda')return city(district(id),'2');
 if(encounter==='lantern')return rules(survey(id,heroic));
 const board=campaignBoard(id);
 return initiative(board.boss?bossRules(board):roadRules(board));
}
function play(r,s,id,to){
 const out=r.apply(s,id,to);
 assert.ok(out.ok,id+' '+(to||'')+' · '+out.reason);
 return out;
}

function checkTurn(r,s){
 const before=structuredClone(s),actor=unit(s);
 if(s.turnOrder==='party'){
  const plan=planRound(r,s),after=play(r,s,'end').state;
  const party=s.units.filter(u=>u.side==='hero'&&u.hp&&!u.safe);
  assert.deepEqual(plan.heroes.map(u=>u.hp),party.map(u=>unit(after,u.id).hp));
  assert.equal(plan.result,after.result);
  count.rounds++;
 }
 for(const order of r.options(s).filter(o=>o.enabled&&['move','jump'].includes(o.id))){
  for(const at of r.targets(s,order.id)){
   const p=planMove(r,s,order.id,at),out=play(r,s,order.id,at),moved=out.state;
   const handoff=!!moved.result||moved.round!==s.round||!!s.timeline&&moved.active!==actor.id;
   const label=[s.id,s.round,actor.name,actor.at,order.id,at].join(' ');
   const options=handoff||moved.active!==actor.id?[]:r.options(moved).filter(o=>o.enabled);
   const can=id=>options.find(o=>o.id===id);
   assert.equal(p.handoff,handoff,label);
   assert.equal(!!p.guard,!!can('guard'),label);
   assert.equal(p.technique,can('strike')?.label,label);
   if(p.technique)assert.equal(p.strike.length,r.targets(moved,'strike').length,label);
   for(const [id,expected] of [['end',p.pass],['guard',p.guard]]){
    if(!expected)continue;
    let state=moved;
    const events=handoff?[...out.events]:[];
    // Do not use the faster preview or project path on the reference side.
    for(let n=0;!handoff&&!state.result&&state.round===s.round;n++){
     assert.ok(n<s.units.length,label+' did not advance');
     const step=play(r,state,n?'end':id);
     state=step.state;events.push(...step.events);
    }
    const fell=s.units.some(u=>u.side!=='enemy'&&u.hp&&!u.safe&&!unit(state,u.id).safe&&!unit(state,u.id).hp);
    assert.equal(expected.hp,unit(state,actor.id).hp,label+' '+id+' HP');
    assert.equal(expected.result,state.result,label+' '+id+' outcome');
    assert.equal(expected.reaction,reactionPreview(events,actor.id),label+' '+id+' reaction');
    assert.equal(expected.lethal,state.result==='loss'||fell,label+' '+id+' casualty');
    count.outcomes++;
   }
   count.moves++;
  }
 }
 assert.deepEqual(s,before,'A forecast mutated the turn');
 count.turns++;
}

function check(id,r,formation=p=>p){
 if(!filter.test(id))return;
 const profiles=[company];
 if(deep)profiles.push({...company,turnOrder:'party',trait:'vault',learned:['vault']},{});
 for(const profile of profiles){
  let s=r.start(formation({...profile}));
  checkTurn(r,s);
  if(profile===company&&s.timeline){
   const last=structuredClone(s);
   unit(last).ap=1;unit(last).hp=3;
   checkTurn(r,last);
  }
  for(let i=0;deep&&i<6&&!s.result;i++){
   const options=r.options(s).filter(o=>o.enabled);
   const id=['strike','guard','end'].find(key=>options.some(o=>o.id===key));
   s=play(r,s,id,r.targets(s,id)[0]).state;
   if(!s.result)checkTurn(r,s);
  }
 }
 count.maps++;
}
for(const field of fields)check(field.id,campaign(field));
const under=query=>rules(hall(new URLSearchParams(query)));
for(let n=1;n<=lastFloor;n++)check('floor-'+n,under({floor:n}),p=>openFloor(n,{...p,fielded:['archer','mage']}).formation());
for(const place of Object.keys(sites))check('siege-'+place,under({siege:place}),p=>openSiege(p,{place}).formation());
for(const id of Object.keys(outdoors))check('field-'+id,under({diorama:id}),p=>openBattle(id,p).formation());
assert.ok(count.maps,'No matching battles');
console.log('V5 forecasts verified',count);
