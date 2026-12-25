import test from 'node:test';
import assert from 'node:assert/strict';
import {toughness,ferocity,toughen,sharpen,endurance} from './dist/trials/hard.mjs';
import {trials,unlocked,setHard,hardOn,recordHard,recordRun,battles} from './dist/trials/record.mjs';
import {campaignIds,campaignBoard} from './dist/v2/acts/boards.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {ids as vardaIds,board as vardaBoard} from './dist/varda/maps.mjs';
import {rules as vardaRules} from './dist/varda/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules as lanternRules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';

const store=(start={})=>{
 const m=new Map(Object.entries(start));
 return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};
};
const won=ids=>JSON.stringify({profile:{cleared:ids}});
function edition(t,dataset){
 const old=Object.getOwnPropertyDescriptor(globalThis,'document');
 Object.defineProperty(globalThis,'document',{value:{documentElement:{dataset}},configurable:true});
 t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document);
}

test('Both modes stay locked until the last battle of the story is won',()=>{
 assert.equal(unlocked(store()),false);
 assert.equal(unlocked(store({'fallow.lantern.2':won(['quarry','seedvault'])})),false);
 assert.equal(unlocked(store({'fallow.lantern.2':'not a save'})),false);
 assert.equal(setHard(true,store()),false);
 for(const slot of ['','.slot.1','.slot.4'])assert.equal(unlocked(store({['fallow.lantern.2'+slot]:won(['daybreak'])})),true,slot);
});
test('Starting a new game never locks the modes again',()=>{
 const memory=store({'fallow.lantern.2':won(['daybreak'])});
 assert.equal(unlocked(memory),true);
 memory.setItem('fallow.lantern.2','null');
 assert.equal(unlocked(memory),true);
});
test('Hard is offered by Versions 4 and 5 only',t=>{
 const memory=store({'fallow.lantern.2':won(['daybreak'])});
 assert.equal(setHard(true,memory),true);
 const page={};edition(t,page);
 assert.equal(hardOn(memory),false);
 page.illumination='v4';assert.equal(hardOn(memory),true);
 delete page.illumination;page.cinema='v5';assert.equal(hardOn(memory),true);
 setHard(false,memory);assert.equal(hardOn(memory),false);
});
test('Hard wins and dungeon runs are counted once, and bad data is dropped',()=>{
 const memory=store({'fallow.trials':'{"won":["acts:bell",3,"<b>"],"dungeon":{"best":99,"runs":-2}}'});
 assert.deepEqual(trials(memory).won,['acts:bell']);
 assert.deepEqual(trials(memory).dungeon,{best:15,runs:0,clears:0});
 recordHard('acts','bell',memory);recordHard('varda','ledger',memory);
 assert.deepEqual(trials(memory).won,['acts:bell','varda:ledger']);
 const fresh=store();recordRun(4,false,fresh);recordRun(2,false,fresh);recordRun(15,true,fresh);
 assert.deepEqual(trials(fresh).dungeon,{best:15,runs:3,clears:1});
 assert.equal(battles,campaignIds.length+1+vardaIds.length+9);
});
test('Hard raises enemy health and patrol damage, and leaves the land alone',()=>{
 const s=toughen({units:[{side:'enemy',hp:20,max:20},{side:'hero',hp:40,max:40}]},{hard:true});
 assert.deepEqual(s.units.map(u=>[u.hp,u.max]),[[35,35],[40,40]]);
 assert.deepEqual(sharpen(s,[{actor:'mire',power:8},{actor:'field',power:8},{actor:'x',power:0}]).map(i=>i.power),[12,8,0]);
 assert.equal(endurance({},100),100);
 assert.deepEqual(sharpen({},[{actor:'mire',power:8}]),[{actor:'mire',power:8}]);
});

// Every campaign battle, in all three engines.
const lantern=['quarry','rimeway','stormlift','firebird','rampart','seedvault','daybreak','kiln','mooring'];
const fields=[
 ...campaignIds.map(id=>{const b=campaignBoard(id);return [id,b.boss?bossRules(b):roadRules(b),freshCompany()]}),
 ...vardaIds.map(id=>[id,vardaRules(vardaBoard(id),'2'),freshCompany()]),
 ...lantern.map(id=>[id,lanternRules(survey(id)),{}])
];
test('Every campaign battle opens harder with the tag and unchanged without it',()=>{
 for(const [id,rules,company] of fields){
  const plain=rules.start(structuredClone(company)),again=rules.start({...structuredClone(company),hard:false}),hard=rules.start({...structuredClone(company),hard:true});
  assert.deepEqual(again,plain,id);
  assert.ok(!('hard' in plain),id);
  assert.equal(hard.hard,true,id);
  const foes=s=>s.units.filter(u=>u.side==='enemy'),power=s=>(s.intents||[]).filter(i=>i.actor!=='field').map(i=>i.power||0);
  assert.ok(foes(plain).length,id);
  foes(hard).forEach((u,i)=>assert.equal(u.max,Math.ceil(foes(plain)[i].max*toughness),id+' '+u.id));
  assert.deepEqual(hard.units.filter(u=>u.side==='hero').map(u=>u.max),plain.units.filter(u=>u.side==='hero').map(u=>u.max),id);
  assert.deepEqual(power(hard),power(plain).map(p=>p>0?Math.ceil(p*ferocity):p),id);
 }
});
test('A Hard battle replays to the same state, order for order',()=>{
 const rules=lanternRules(survey('quarry')),start={hard:true,turnOrder:'party'};
 const play=log=>{let s=rules.start(structuredClone(start));
  if(log){for(const [order,to] of log)s=rules.apply(s,order,to).state;return s}
  log=[];while(!s.result&&log.length<400){const o=nextOrder(s,rules),a=rules.apply(s,o.order,o.to);assert.ok(a.ok);log.push([o.order,o.to??null]);s=a.state}
  return {s,log}};
 const {s,log}=play();
 assert.ok(s.result&&s.hard);
 assert.deepEqual(play(log),s);
});
