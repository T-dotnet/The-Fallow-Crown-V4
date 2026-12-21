import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCompany} from './dist/v2/acts/profile.mjs';

// Glassfen selects its board and resolver once, when the modules load.
const dataset={encounter:'glassfen',edition:'v3',illumination:'v4'};
globalThis.document={documentElement:{dataset}};
const {rules}=await import('./dist/v2/edition.mjs');
const {createHud,initiative}=await import('./dist/v3/glassfen/hud.mjs');
const {focusAfterDraw}=await import('./dist/v3/command/field.mjs');

test('The standalone picker names threats and occupants without spending an order',()=>{
 const node=()=>({ownerDocument:document,dataset:{},classList:{toggle(){}},addEventListener(){},
  setAttribute(){},append(){},insertAdjacentHTML(){},querySelector:node,querySelectorAll:()=>[],showModal(){}});
 const paper=node();
 document.createElement=node;
 document.getElementById=id=>id==='paper'?paper:node();
 document.querySelector=q=>document.getElementById(q.slice(1));
 const hud=createHud(()=>assert.fail('Unexpected order'));
 const state=rules.start(freshCompany()),before=structuredClone(state);
 const list=(mode,target)=>{
  hud.overlay('list',{state,mode,target,pending:!!target});
  return paper.innerHTML;
 };
 const moves=list('move','F6');
 assert.deepEqual([...moves.matchAll(/data-do="tile" data-key="(\w+)"/g)].map(m=>m[1]),rules.targets(state,'move'));
 assert.match(moves,/data-key="F6" data-threat aria-pressed="true"[^>]*>.*?<small>Threat · Warden’s reach · Cinder arrow<\/small>/);
 assert.match(moves,/Choose F6 again to confirm/);
 assert.match(list('storm'),/<strong>Ridge Sentry · \d+ HP/);
 assert.deepEqual(state,before);
 delete dataset.illumination;
 try{assert.doesNotMatch(list('move'),/v3-square/)}
 finally{dataset.illumination='v4'}
});

test('A target can be inspected while the active portrait stays on Mara',()=>{
 const state=rules.start(freshCompany()),line=initiative(state,'D3');
 assert.match(line,/data-key="extra" data-aimed[^>]*aria-label="Inspect [^"]*Preview target"/);
 assert.match(line,/data-key="mara"[^>]*aria-current="step"/);
 assert.equal(line.match(/data-aimed/g).length,1);
 assert.doesNotMatch(initiative(state),/data-aimed/);
});

test('A lethal standalone preview moves keyboard focus to Cancel',()=>{
 let focused='court';
 const doc={activeElement:{id:'court',matches:()=>true},querySelector:q=>
  q.includes('.g3-aim')&&q.includes('lethal')&&q.includes('[data-do=cancel]')?{focus(){focused='cancel'}}:null};
 focusAfterDraw(doc)();
 assert.equal(focused,'cancel');
});

test('Only legal first taps can be suggested, and Arts can offer a single target or the list',async()=>{
 const {previewAction,targetControls}=await import('./dist/v4/ui/orders.mjs');
 const state=rules.start(freshCompany()),vm={state,mode:'move'};
 const prompt=()=>previewAction(vm,rules.hint(state),rules.targets,rules.options(state).find(o=>o.id===vm.mode));
 assert.match(prompt(),/data-do="tile" data-key="F6">Preview F6/);
 assert.equal(previewAction(vm,'Move to Z99',rules.targets,{enabled:true}),'');
 vm.pending=true;
 assert.equal(prompt(),'');
 vm.pending=false;
 vm.mode='storm';
 assert.match(prompt(),/data-do="tile" data-key="D3">Preview D3/);
 assert.equal(targetControls(rules.targets(state,'storm'),'D3'),'');
 vm.mode='ember';
 assert.match(prompt(),/data-do="list">Targets/);
 const legal=rules.targets(state,'move');
 assert.equal(targetControls(legal,'K6'),'');
 const arrows=targetControls(legal,legal.at(-1));
 assert.deepEqual([...arrows.matchAll(/data-do="([^"]+)"/g)].map(m=>m[1]),['prev-target','next-target']);
 assert.ok(arrows.includes(legal.length+' / '+legal.length));
});

test('Keyboard focus on a target arrow survives the preview redraw unless lethal',()=>{
 let focused;
 const btn=name=>({focus(){focused=name}});
 const doc={activeElement:{dataset:{do:'next-target'},matches:()=>true},
  querySelector:q=>q.includes('next-target')?btn('arrow'):q==='#court'?btn('field'):null};
 focusAfterDraw(doc)();
 assert.equal(focused,'arrow');
 doc.querySelector=q=>q.includes('lethal')?btn('cancel'):q.includes('next-target')?btn('arrow'):null;
 focusAfterDraw(doc)();
 assert.equal(focused,'cancel');
});

test('Expanded V4 initiative reads the next attack from the current intent',()=>{
 const state=rules.start(freshCompany());
 assert.match(initiative(state),/v4-caption[^>]*><strong>Fen Warden<\/strong><span>Warden’s reach/);
 const warden=state.intents.find(a=>a.actor==='mire');
 warden.interrupted=true;
 assert.match(initiative(state),/v4-caption[^>]*><strong>Fen Warden<\/strong><span>Interrupted/);
 delete dataset.illumination;
 try{assert.doesNotMatch(initiative(state),/v4-caption|v4-line-title/)}
 finally{dataset.illumination='v4'}
});
