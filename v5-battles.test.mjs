import test from 'node:test';
import assert from 'node:assert/strict';
import {battleView} from './dist/v5/battle-view.mjs';
import {filmWebGL} from './dist/v5/webgl.mjs';
import {openingLines} from './dist/v5/dialogue.mjs';
import {chapters as river} from './dist/shrine/chronicle.mjs';
import {northernChapters} from './dist/shrine/winter-story.mjs';
import {chapters as capital} from './dist/varda/story.mjs';
import {chapters as heights,contracts} from './dist/lantern/story.mjs';
import {exchanges} from './dist/v3/heroic/dialogue.mjs';

function page(t,dataset,extra={}){
 for(const [key,value] of Object.entries({document:{documentElement:{dataset}},...extra})){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key]);
 }
}

test('Opening dialogue reads the actual opening on each story and contract, without revealing the ending',()=>{
 const chapters=[...river,...northernChapters,...capital,...heights,...contracts];
 assert.equal(chapters.length,37);
 for(const c of chapters){
  const before=structuredClone(c.opening);
  const lines=openingLines(c,{id:c.id});
  assert.ok(lines.length>0,c.title);
  for(const [i,{speaker,line}] of lines.entries()){
   assert.ok(speaker&&line,c.title);
   const original=c.opening[i];
   assert.equal(speaker,original.speaker??original[0]);
   assert.equal(line,original.line??original[1]);
  }
  assert.deepEqual(c.opening,before);
 }
 for(const [id,script] of Object.entries(exchanges)){
  const hero=openingLines(heights.find(c=>c.id===id),{id,heroic:true});
  assert.deepEqual(hero.map(({speaker,line})=>[speaker,line]),script.in[1].map(row=>row.slice(0,2)));
 }
 assert.deepEqual(openingLines(null,{}),[]);
 assert.deepEqual(openingLines(river[0],{dungeon:{floor:1}}),[]);
});

test('V5 uses the normal scene when WebGL2 works and does not hide renderer bugs',async t=>{
 page(t,{cinema:'v5'});
 const state={},step=()=>{};
 const canvas={getContext(kind,options){
  assert.equal(kind,'webgl2');
  assert.equal(options.powerPreference,'high-performance');
  return {};
 }};
 const scene=await battleView((...args)=>args,canvas,state,step);
 assert.deepEqual(scene,[canvas,state,step]);
 await assert.rejects(battleView(()=>{throw Error('bad terrain')},canvas,state,step),/bad terrain/);
});

test('Other editions leave canvas selection to their original renderer',async t=>{
 page(t,{illumination:'v4'},{window:{WebGL2RenderingContext:class{}}});
 const canvas={getContext(){assert.fail('unexpected context probe')}};
 assert.equal(await battleView(c=>c,canvas,{}),canvas);
 assert.equal(filmWebGL(canvas),true);
});

test('V5 illustrated scenes start without attempting a 3D renderer when context creation is denied',t=>{
 const window={WebGL2RenderingContext:class{}};
 page(t,{cinema:'v5'},{window});
 assert.equal(filmWebGL({getContext:()=>null}),false);
 assert.equal(filmWebGL({getContext(){throw Error('blocked')}}),false);
 const requests=[];
 const canvas={getContext(type,options){requests.push([type,options]);return {}}};
 assert.equal(filmWebGL(canvas),true);
 delete window.WebGL2RenderingContext;
 assert.equal(filmWebGL(canvas),false);
 assert.deepEqual(requests,[['webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'}]]);
});

test('Unavailable WebGL2 opens a playable tabletop even when portraits are late',async t=>{
 const images=[];
 page(t,{cinema:'v5',campaign:'true',illumination:'v4',encounter:'campaign'},
  {Image:class{constructor(){images.push(this)}},location:new URL('https://crown.invalid/?battle=ford')});
 for(const denied of ['null','disabled','requested']){
  const requested=denied==='requested';
  const requests=[],steps=[];
  const canvas={dataset:{},ownerDocument:{URL:'https://crown.invalid/game/act?battle=ford'+(requested?'&tabletop=1':''),
   createElement:()=>({getContext:()=>({})})},
   getContext(kind){
    requests.push(kind);
    if(kind==='2d')return {};
    if(denied==='disabled')throw Error('Context creation disabled');
    return null;
   }};
  let frames=0;
  const state={units:[{side:'hero',id:'mara'}]};
  const scene=await battleView(()=>assert.fail('WebGL unavailable'),canvas,state,s=>steps.push(s),()=>frames++);
  assert.deepEqual(requests,requested?['2d']:['webgl2','2d']);
  assert.equal(canvas.dataset.renderer,'canvas');
  assert.deepEqual(steps,['paint','cast','effects']);
  for(const fn of ['draw','resize','pick','summonView','dispose'])assert.equal(typeof scene[fn],'function');
  assert.equal(frames,0);
  images.at(-1).onload();
  assert.equal(frames,1);
  scene.dispose();
  images.at(-1).onload();
  assert.equal(frames,1);
 }
});

test('A 3D failure offers the same battle, party and private study in 2D without retry loops',async t=>{
 page(t,{cinema:'v5'});
 let choice;
 const URL='https://crown.invalid/game/dungeon?floor=4&party=archer,mage&study=1#battle';
 const rescue={querySelector:()=>choice,append:link=>{choice=link}};
 const canvas={getContext:()=>({}),ownerDocument:{URL,getElementById:id=>id==='rescue'?rescue:null,createElement:()=>({})}};
 await battleView(()=>true,canvas);
 const first=choice;
 assert.equal(choice.textContent,'Play in 2D');
 assert.equal(choice.href,'https://crown.invalid/game/dungeon?floor=4&party=archer%2Cmage&study=1&tabletop=1#battle');
 await battleView(()=>true,canvas);
 assert.equal(choice,first);
});
