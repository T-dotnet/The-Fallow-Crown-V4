import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {focusAfterDraw,squareChoice,turnStrip} from './dist/v3/command/field.mjs';
import {restoreCompany} from './dist/varda/gear.mjs';
import {board as district,ids} from './dist/varda/maps.mjs';
import {rules as cityRules} from './dist/varda/combat.mjs';
import {page} from './dist/varda/hud-pages.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {heading,panel} from './dist/lantern/hud-orders.mjs';

function campaign(t){
 const doc={documentElement:{dataset:{campaign:'true',edition:'v3',encounter:'campaign'}}};
 for(const [key,value] of Object.entries({document:doc,location:new URL('https://game.test/v3/acts/battle.html?battle=ford')})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 return doc;
}

function checkTiles(html,legal){
 const cards=new Map([...html.matchAll(/<button [^>]*data-do="tile" data-key="([^"]+)"[^>]*>(.*?)<\/button>/gs)].map(m=>[m[1],m[2]]));
 assert.deepEqual([...cards.keys()],legal);
 for(const [id,body] of cards){
  assert.ok(body.startsWith('<b>'+id+'</b>'));
  assert.match(body,/<strong>[^<]+<\/strong>/);
  assert.doesNotMatch(body,/undefined|NaN|Infinity/);
 }
 return cards;
}

test('The Act I–II picker displays ground and threats on the buttons, without requiring hover',async t=>{
 const doc=campaign(t);
 const {rules:game}=await import('./dist/v2/edition.mjs');
 const {createHud}=await import('./dist/v2/hud.mjs');
 // Only open the picker. These are the text sinks created by createHud.
 const node=()=>({dataset:{},ownerDocument:doc,addEventListener(){},showModal(){},
  setAttribute(){},append(){},insertAdjacentHTML(){},classList:{toggle(){}}});
 const paper=node();
 doc.createElement=node;
 doc.querySelector=selector=>selector==='#paper'?paper:node();
 const profile=freshCompany(),state=game.start(profile),before=structuredClone(state);
 const hud=createHud(()=>assert.fail('Opening the picker issued an order'));
 hud.overlay('list',{state,profile,mode:'move',target:'D6'});
 const cards=checkTiles(paper.innerHTML,game.targets(state,'move'));
 assert.match(cards.get('D6'),/Stone.*Threat · Venom volley/);
 assert.match(paper.innerHTML,/data-key="D6" data-threat[^>]*aria-pressed="true"/);
 assert.deepEqual(state,before);
});

test('Varda telegraphs occupied squares and threats on mobile while retaining the classic list in V2',t=>{
 const doc=campaign(t),b=district('feast'),r=cityRules(b,'2');
 const profile=restoreCompany({job:'regent',roster:['torch','marshal'],party:['torch','marshal'],trophies:['bell','thresh']},ids);
 const state=r.start(profile);
 const open=mode=>page('list',{state,mode,profile},{},b,r);
 const moves=checkTiles(open('move'),r.targets(state,'move'));
 assert.match(moves.get('G6'),/Rune stone.*Threat · Hooked pike/);
 const cards=checkTiles(open('vesna'),r.targets(state,'vesna'));
 const u=unit(state,state.active);
 assert.ok(cards.get(u.at).includes(u.hp+' HP'));
 doc.documentElement.dataset={edition:'v2'};
 assert.doesNotMatch(open('move'),/v3-square/);
});

function battle(id,heroic=false){
 const board=survey(id,heroic),game=rules(board),s=game.start({weatherVersion:1});
 return {board,s,game,view(mode,target,pane=''){
  const items=game.options(s),current=items.find(o=>o.id===mode);
  return {board,s,rules:game,items,current,u:unit(s,s.active),targets:game.targets(s,mode),ui:{mode,target},pane};
 }};
}

test('Crown Dam shows both reaping attacks and removes cancelled attacks from the count',t=>{
 campaign(t);
 const {s,game,view}=battle('daybreak',true);
 const before=structuredClone(s);
 const choices=panel(view('move','G9','list')),moves=game.targets(s,'move');
 const cards=checkTiles(choices,moves);
 assert.match(cards.get('G9'),/Threat · Reaping arc ×2 · Devour/);
 assert.match(choices,/data-key="G9" data-threat aria-pressed="true"/);
 const preview=()=>panel(view('move','G9'));
 assert.match(preview(),/class="aim warning".*Threat · Reaping arc ×2 · Devour/s);
 assert.deepEqual(s,before);
 s.intents=s.intents.filter(i=>i.actor!=='left');
 assert.match(preview(),/Threat · Reaping arc · Devour/);
 assert.doesNotMatch(preview(),/×2/);
});

test('Rimeway distinguishes a usable sluice from an ice crossing about to thaw',t=>{
 campaign(t);
 const {s,game,view}=battle('rimeway');
 const cards=checkTiles(panel(view('move',null,'list')),game.targets(s,'move'));
 assert.match(cards.get('C4'),/West sluice.*Objective/);
 assert.match(cards.get('E7'),/Ice crossing.*Threat · Thaws next round/);
 assert.match(panel(view('move','E7')),/class="aim warning".*Threat · Thaws next round/s);
 const {board}=view('move');
 s.bells.push(board.sluices[board.crossings.findIndex(row=>row.includes('E7'))]);
 assert.doesNotMatch(panel(view('move','E7')),/Thaws next round/);
});

test('A burning path warns of damage only while the battle forecast predicts it',t=>{
 campaign(t);
 const {s,game,view}=battle('quarry');
 const cards=()=>checkTiles(panel(view('move',null,'list')),game.targets(s,'move'));
 s.fire.E10=2;
 s.sky='clear';
 assert.match(cards().get('E10'),/Threat · Burn/);
 assert.match(panel(view('move','E10')),/class="aim warning".*Threat · Burn/s);
 s.sky='rain';
 assert.doesNotMatch(cards().get('E10'),/Threat|Burn/);
 assert.doesNotMatch(panel(view('move','E10')),/class="aim warning"|Threat · Burn/);
});

test('The aimed unit retains its position in the queue, separate from the current actor',t=>{
 campaign(t);
 const {s,view}=battle('quarry'),foe=s.units.find(u=>u.at==='C6');
 const aimed=heading(view('ember',foe.at));
 assert.match(aimed,new RegExp('data-key="'+foe.id+'" data-aimed[^>]*Preview target'));
 assert.equal((aimed.match(/data-aimed/g)||[]).length,1);
 assert.equal((aimed.match(/aria-current="step"/g)||[]).length,1);
 assert.match(aimed,/data-key="mara" aria-current="step"/);
 assert.doesNotMatch(heading(view('move')),/data-aimed/);
 assert.doesNotMatch(heading(view('ember',foe.at,'list')),/data-aimed/);
 assert.doesNotMatch(turnStrip(s,u=>u.name,null,null,null,'A1'),/data-aimed/);
});

test('End and Guard show actual AP and intervening turns, including moves without a hit',t=>{
 const doc=campaign(t);
 const {s,view}=battle('quarry'),before=structuredClone(s);
 assert.match(panel(view('end')),/End Mara’s turn · 3 AP left.*Next · Chalk mason → Ivo/s);
 assert.match(panel(view('guard')),/Guard · 3 AP.*\+1 Focus.*HP unchanged/s);
 assert.deepEqual(s,before);
 doc.documentElement.dataset={edition:'v2'};
 assert.match(panel(view('end')),/End turn · 0 AP/);
});

test('The risk card follows actual damage, warns when an ally would fall and never spends an order',t=>{
 campaign(t);
 const {s,game,view}=battle('rimeway');
 for(const id of ['end','guard']){
  const before=structuredClone(s),after=game.apply(s,id).state;
  const delta=unit(s,'sela').hp-unit(after,'sela').hp;
  assert.ok(delta>0);
  const html=panel(view(id));
  assert.match(html,/class="aim warning"/);
  assert.ok(html.includes('Sela −'+delta+' HP'));
  assert.deepEqual(s,before);
 }
 unit(s,'sela').hp=1;
 const before=structuredClone(s);
 assert.match(panel(view('end')),/class="aim lethal".*data-do="cancel".*Sela falls.*aria-label="Confirm [^"]+Sela falls">End turn anyway/s);
 assert.deepEqual(s,before);
});

test('Keyboard handoffs from the board keep normal aiming and put a lethal choice on Cancel',()=>{
 let focus='court',danger=false;
 const doc={activeElement:{id:'court',matches:q=>q===':focus-visible'},
  querySelector:q=>danger&&q.includes('lethal')?{focus(){focus='cancel'}}:null};
 focusAfterDraw(doc)();
 assert.equal(focus,'court');
 danger=true;
 focusAfterDraw(doc)();
 assert.equal(focus,'cancel');
});

test('Visible and spoken target details are escaped and support more than one condition',()=>{
 const html=squareChoice({at:'A1',subject:'Mara & "Tide"',condition:'Wet',hp:6,objective:true,threats:['Arc <1>','Arc <1>']});
 assert.match(html,/aria-label="A1 · Mara &amp; &quot;Tide&quot; · 6 HP · Wet · Objective · Threat · Arc &lt;1&gt; ×2"/);
 assert.match(html,/<strong>Mara &amp; &quot;Tide&quot; · 6 HP · Wet<\/strong>/);
});
