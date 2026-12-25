import test from 'node:test';
import assert from 'node:assert/strict';
import {battleWeather} from './dist/v3/weather.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import * as glass from './dist/v2/glassfen/rules.mjs';
import {campaignBoard} from './dist/v2/acts/boards.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {rules as city} from './dist/varda/combat.mjs';
import {board as district} from './dist/varda/maps.mjs';
import {formation,restore} from './dist/lantern/book.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {board} from './dist/lantern/maps.mjs';
import {finalBoard} from './dist/lantern/finale-maps.mjs';
import {limits} from './dist/lantern/story.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {soundCues} from './dist/lantern/sound.mjs';
import {impactLabel,reactionPreview} from './dist/v5/reactions.mjs';

const game=initiative(glass);
const profile={reactions:1};
const play=(r,s,id,to)=>{
 const before=structuredClone(s),out=r.apply(s,id,to);
 assert.ok(out.ok,out.reason);
 assert.deepEqual(s,before);
 return out;
};
const hits=out=>out.events.flatMap(e=>e.hits);

test('V5 only enables reactions for a new deployment and remembers them in both books',t=>{
 const dataset={edition:'v3',campaign:'true',illumination:'v4'};
 globalThis.document={documentElement:{dataset}};
 t.after(()=>delete globalThis.document);
 const old=battleWeather({});
 assert.equal(old.reactions,undefined);
 dataset.diorama='acts';
 assert.equal(battleWeather({},old).reactions,undefined);
 const fresh=battleWeather({});
 assert.equal(fresh.reactions,1);
 const late=formation({},'quarry',2);
 delete dataset.diorama;
 assert.equal(battleWeather({},fresh).reactions,1);
 const r=rules(board('quarry'));
 assert.equal(restore({formation:formation(late,'quarry'),orders:[['guard',null]]},r).reactions,1);
 assert.equal(restore({formation:old,orders:[['guard',null]]},r).reactions,undefined);
});

test('Glassfen F6 visibly parries, counters once, then takes reduced damage from the Sentry',()=>{
 const step=p=>play(game,game.start(p),'move','F6').state;
 const s=step(profile),out=play(game,s,'guard');
 assert.deepEqual(out,game.preview(s,'guard'));
 assert.equal(reactionPreview(out.events,'mara'),'Parry · Counter −5');
 assert.equal(unit(out.state,'mara').hp,unit(s,'mara').hp);
 assert.equal(unit(out.state,'mire').hp,unit(s,'mire').hp-5);
 assert.equal(impactLabel(s,out.events.at(-1),hits(out).at(-1)),'Counter −5');
 const next=play(game,out.state,'end');
 const hit=hits(next).find(h=>h.id==='mara');
 assert.ok(hit.guarded&&hit.damage>0&&!hit.reaction);
 const old=play(game,step({}),'guard');
 assert.ok(hits(old)[0].damage>0);
});

test('A single step readies a ranged dodge, preserves a ward, and can be undone',()=>{
 const s=game.start(profile),m=unit(s,'mara');
 m.ward=true;
 s.intents.find(i=>i.actor==='extra').tiles=['C6'];
 const moved=play(game,s,'move','C6').state;
 assert.equal(unit(moved,'mara').reaction,'step');
 assert.deepEqual(play(game,moved,'undo').state,s);
 assert.ok(!unit(play(game,s,'move','D6').state,'mara').reaction);
 const out=play(game,play(game,moved,'end').state,'end');
 assert.equal(reactionPreview(out.events,'mara'),'Dodge');
 assert.ok(unit(out.state,'mara').ward);
 assert.equal(unit(out.state,'mara').reaction,undefined);
});

test('A ranged companion can answer a boss from a distance without breaking its seal',()=>{
 const r=initiative(bossRules(campaignBoard('bell'))),s=r.start(profile);
 const ivo=unit(s,'ivo'),hammer=unit(s,'hammer');
 s.timeline=['ivo','hammer','sela'];s.active='ivo';
 s.intents[0].tiles=[ivo.at];
 assert.ok(r.targets(s,'strike').includes(hammer.at));
 const out=play(r,s,'guard');
 assert.equal(reactionPreview(out.events,'ivo'),'Parry · Counter −5');
 assert.equal(out.state.sealed,true);
});

test('Varda guards can dodge fire while the ground still ignites',()=>{
 const r=city(district('feast'),'2'),s=r.start(profile);
 const out=play(r,play(r,s,'guard').state,'guard');
 assert.equal(reactionPreview(out.events,'ivo'),'Dodge');
 assert.equal(reactionPreview(out.events,'mara'),'Dodge');
 assert.ok(Object.keys(out.state.fire).length);
});

test('A one-tile dodge avoids a pull, returns an arrow, and never costs a second action',()=>{
 const b=board('rimeway'),r=rules(b),s=r.start({...profile,turnOrder:'party'});
 const ivo=unit(s,'ivo'),hook=s.intents.find(i=>i.kind==='hook');
 const at='B8';
 hook.tiles=[at];
 const ready=play(r,s,'select',ivo.at).state;
 assert.match(r.preview(ready,'move',at).text,/Dodge/);
 const moved=play(r,ready,'move',at).state;
 assert.deepEqual(play(r,moved,'undo').state,ready);
 const out=play(r,moved,'end');
 const dodge=out.events.find(e=>e.kind==='hook'),shot=out.events.find(e=>e.kind==='parry');
 assert.equal(dodge.hits[0].to,at);
 assert.equal(dodge.hits[0].reaction,'Dodge');
 assert.equal(shot.actor,'ivo');
 assert.equal(shot.hits[0].id,'mire');
 assert.ok(soundCues(dodge,s,b,1.6).some(c=>c.key==='dodge'));
 assert.ok(soundCues(shot,s,b,1.16).some(c=>c.key==='arrow'));
 assert.equal(unit(out.state,'ivo').reaction,undefined);
 assert.equal(unit(out.state,'ivo').ap,ivo.maxAP);
});

test('An adjacent counter can finish Daybreak, with one victory and no further attacks',()=>{
 const r=rules(finalBoard('daybreak')),s=r.start(profile);
 s.bells=[...r.board.controls];
 for(const key of ['ivo','sela','left','right'])unit(s,key).hp=0;
 s.timeline=['mara','boss'];unit(s,'mara').at='H4';unit(s,'boss').hp=limits.daybreak+5;
 s.intents=r.plan(s);
 const out=play(r,s,'guard');
 assert.equal(out.state.result,'win');
 assert.deepEqual(out.events.map(e=>e.kind),['guard','decree','parry','breach','win']);
});

test('Auto holds F6 for a clean reply and passes up an interrupted warning',async()=>{
 const {autoOrder}=await import('./dist/v2/autoplay.mjs');
 const b=await import('./dist/v2/glassfen/board.mjs');
 const s=play(game,game.start(profile),'move','F6').state;
 const before=structuredClone(s);
 assert.equal(autoOrder(s,game,b).id,'guard');
 assert.deepEqual(s,before);
 s.intents[0].interrupted=true;
 assert.equal(reactionPreview(play(game,s,'guard').events,'mara'),'');
});

test('A short move never stacks a dodge with Guard or avoids a ground hazard',()=>{
 const r=rules(board('quarry')),s=r.start({...profile,turnOrder:'party'});
 const at='C9',m=unit(s,'mara');
 s.intents=['extra','thorn','field'].map(actor=>({
  actor,kind:actor==='field'?'surge':'attack',power:12,element:'earth',name:actor,
  tiles:[at],to:at,from:unit(s,actor)?.at||at
 }));
 const moved=play(r,s,'move',at).state;
 assert.equal(unit(moved,'mara').reaction,'step');
 const guarded=play(r,moved,'guard').state;
 assert.equal(unit(guarded,'mara').reaction,'guard');
 const out=play(r,guarded,'end');
 const incoming=hits(out).filter(h=>h.id===m.id);
 assert.equal(incoming.length,3);
 assert.equal(incoming[0].reaction,'Dodge');
 assert.ok(incoming[1].damage>0&&incoming[2].damage>0);
 assert.ok(!unit(out.state,'mara').reaction);
});
