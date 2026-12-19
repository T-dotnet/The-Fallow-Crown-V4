import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHUD} from './dist/shrine/hud.mjs';
import {start,weather} from './dist/shrine/encounter.mjs';
import {createProfile} from './dist/shrine/jobs.mjs';
import {commandMetal,rim,tome,purse,halo,turnBanner} from './dist/v2/command-art.mjs';

// Render the production HUD and dispatch through its button listener.
function field(t,party=[]){
 const globals={window:{addEventListener(){}},document:{},innerWidth:1280,innerHeight:720};
 const previous=Object.getOwnPropertyDescriptors(globalThis);
 Object.assign(globalThis,globals);
 t.after(()=>{for(const k of Object.keys(globals)){
  if(previous[k])Object.defineProperty(globalThis,k,previous[k]);else delete globalThis[k];
 }});
 let click;
 const nodes=new Map(),sent=[];
 function node(){
  return {dataset:{},classList:{add(){},toggle(){}},firstElementChild:{},contains:()=>false,
   getAttribute:()=>null,setAttribute(){},addEventListener(type,fn){if(type==='click')click=fn},
   querySelector(key){if(!nodes.has(key))nodes.set(key,node());return nodes.get(key)},focus(){}};
 }
 const root=node(),hud=createHUD(root,(...args)=>sent.push(args));
 const profile={...createProfile(),party,roster:party},s=start(profile);
 const actions={move:true,rally:true,lightning:true,frost:true,parry:true,'use-salt':true};
 const vm={profile,s,weather:weather(s),mode:'move',actions};
 const ui=()=>nodes.get('.bh-bottom').innerHTML;
 const tap=(cmd,value)=>click({target:{closest:()=>({dataset:{do:cmd,value}})}});
 hud.update(vm);
 return {vm,hud,root,ui,sent,tap};
}

test('V1 retains charge counts, recruitment and original shortcuts with the enamel seals',t=>{
 const {root,ui,vm,hud,tap,sent}=field(t);
 assert.ok(root.innerHTML.includes(commandMetal));
 for(const piece of [rim,halo,tome,purse,turnBanner])assert.ok(ui().includes(piece));
 assert.match(ui(),/data-do="book" data-value="town"/);
 assert.match(ui(),/data-value="move"[^>]*aria-keyshortcuts="M"/);
 assert.match(ui(),/aria-keyshortcuts="Shift\+Enter"/);
 assert.doesNotMatch(ui(),/\bAP\b|End round/);
 const before=structuredClone(vm.s);
 tap('submenu','magic');
 assert.match(ui(),/data-value="lightning"[^>]*3 left[^>]*aria-keyshortcuts="L"/);
 tap('choose','frost');
 assert.deepEqual(sent,[['choose','frost']]);
 hud.update(vm);tap('submenu','bag');
 assert.match(ui(),/data-value="use-salt"[^>]*1 left/);
 assert.deepEqual(vm.s,before);
});

test('V1 companion selection, movement status and lethal end warning survive redrawing',t=>{
 const {ui,vm,hud}=field(t,['archer','mage']);
 vm.mode='art-archer';
 vm.actions['art-archer']=true;
 vm.endReview={lethal:true};
 vm.s.allies[0].moved=true;
 hud.update(vm);
 assert.match(ui(),/data-value="art-archer"[^>]*aria-keyshortcuts="S"/);
 assert.match(ui(),/Move spent, Action ready/);
 assert.match(ui(),/End turn · Defeat predicted/);
 assert.doesNotMatch(ui(),/data-value="town"/);
 assert.ok(!ui().includes(halo));
 vm.mode='move';hud.update(vm);
 assert.ok(ui().includes(halo));
});
