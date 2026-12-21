import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {board} from './dist/lantern/maps.mjs';
import {rules as campaignRules} from './dist/lantern/combat.mjs';
import {rail} from './dist/lantern/hud-orders.mjs';

const dataset={edition:'v3',illumination:'v4',encounter:'glassfen'};
globalThis.document={documentElement:{dataset}};
const {rules}=await import('./dist/v2/edition.mjs');
const {commandRow}=await import('./dist/v3/glassfen/hud.mjs');

test('Glassfen keeps the palette shortcuts and shows the armed spell or item with its current cost',()=>{
 const state=rules.start(freshCompany()),before=structuredClone(state);
 const toolbar=mode=>commandRow({state,mode});
 assert.match(toolbar('storm'),/data-do="arts" aria-keyshortcuts="C"[^>]*aria-pressed="true"[^>]*>.*?<span>Storm<\/span><small>2 AP <b>3◆/);
 assert.match(toolbar('tonic'),/data-do="bag" aria-keyshortcuts="V".*?<span data-long>Amber Tonic<\/span><span data-short aria-hidden="true">Tonic<\/span><small>0 AP/);
 assert.match(toolbar('move'),/<span>Arts<\/span><small>1–2 AP/);
 assert.deepEqual(state,before);
});

test('The later campaign prices Ember in AP and Focus and keeps the earlier editions unchanged',()=>{
 dataset.campaign='true';
 const api=campaignRules(board('quarry')),s=api.start({cleared:[]});
 const items=api.options(s),arts=items.filter(o=>o.group==='art');
 const current=arts.find(o=>o.id==='ember'),u=s.units.find(a=>a.id===s.active);
 const render=()=>rail({s,u,items,arts,current,ui:{mode:'ember'},modern:true});
 const html=render();
 assert.ok(html.includes('<span>Ember</span><small>'+current.cost+' AP <b>'+current.focus+'◆'));
 assert.match(html,/aria-label="Arts · Ember · 2 AP · 1 Focus[^"]*" aria-keyshortcuts="C"/);
 assert.deepEqual([...html.matchAll(/data-do="([^"]+)"/g)].map(m=>m[1]),['details','move','strike','arts','bag','guard','end']);
 delete dataset.illumination;
 try{assert.match(render(),/<span>Arts<\/span><small>2 AP<\/small>/)}
 finally{delete dataset.campaign;dataset.illumination='v4'}
});
