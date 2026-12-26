import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {photograph} from './dist/v4/diorama/matter.mjs';
import {finishFigure} from './dist/v4/scene/surfaces.mjs';
import {panel} from './dist/v4/scene/panel.mjs';
import {blurRow} from './dist/v3/lens/controls.mjs';
import {invokeCommand} from './dist/v2/command-art.mjs';
import {graphicsName,toggleGraphics,v4bPaint,tabletopPreferred,toggleBattleView} from './dist/v5/graphics.mjs';

function page(t,dataset,storage){
 for(const [key,value] of Object.entries({document:{documentElement:{dataset}},localStorage:storage})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
}

test('V5 settings persist separately and both battle menus follow the live paint choice',async t=>{
 const store=new Map();
 page(t,{cinema:'v5'},{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)});
 assert.equal(graphicsName(),'V5');
 const finish={uniforms:{},fragmentShader:panel.preamble+'void main(){'+panel.paint+'}'};
 photograph(finish);
 assert.ok(finish.fragmentShader.includes(panel.paint));
 const mesh={isMesh:true,geometry:{attributes:{pigment:{}}},material:{
  uniforms:{},side:0,transparent:false,depthWrite:true,vertexShader:'',fragmentShader:'varying float figure; void main(){\n// Roll off sunlit stone\n}'
 }};
 finishFigure({root:{traverse:fn=>fn(mesh)}});
 assert.equal(mesh.material.uniforms.v4bPaint,v4bPaint);
 assert.equal(finish.uniforms.v4bPaint,v4bPaint);
 assert.ok(toggleGraphics());
 assert.equal(finish.uniforms.v4bPaint.value,true);
 assert.match(blurRow({blur:true},''),/data-do="graphics".*V4b/);
 assert.match(blurRow({blur:false},'',true),/data-toggle="graphics".*V4b/);
 assert.deepEqual([...store],[['fallow.v5.graphics','v4b']]);
 const next=await import('./dist/v5/graphics.mjs?next');
 assert.equal(next.graphicsName(),'V4b');
 assert.ok(toggleGraphics());
 assert.equal(mesh.material.uniforms.v4bPaint.value,false);
 assert.equal(graphicsName(),'V5');
});

test('Older editions ignore the V5 setting',async t=>{
 page(t,{edition:'v3'},{getItem:()=> 'v4b'});
 const earlier=await import('./dist/v5/graphics.mjs?earlier');
 assert.equal(earlier.graphicsName(),'V5');
 assert.doesNotMatch(blurRow({blur:true},''),/graphics/);
 assert.equal(tabletopPreferred(new URL('https://crown.invalid/?tabletop=1')),false);
 assert.equal(toggleBattleView(),false);
 assert.equal(earlier.toggleBattleMaps(),false);
 assert.doesNotMatch(blurRow({blur:true},''),/battle-maps/);
});

test('Battle maps change independently of 3D, paint, campaign state and the lens',async t=>{
 const saved=[['fallow.v2.orders.glassfen','turn-4'],['fallow.v5.graphics','v5'],['fallow.v3.lens','sharp']];
 const store=new Map(saved);
 page(t,{cinema:'v5'},{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)});
 const prefs=await import('./dist/v5/graphics.mjs?gameplay');
 assert.equal(prefs.battleMapsName(),'Improved');
 assert.match(blurRow({blur:true},''),/data-do="battle-maps".*Battle maps.*Improved/);
 assert.match(blurRow({blur:false},'',true),/data-toggle="battle-maps".*Battle maps.*Improved/);
 assert.ok(prefs.toggleBattleMaps());
 assert.deepEqual([...store],[...saved,['fallow.v5.battleMaps','original']]);
 const next=await import('./dist/v5/graphics.mjs?afterReload');
 assert.equal(next.battleMapsName(),'Original V5');
 assert.equal(next.tabletopPreferred(),false);
 assert.equal(next.originalBattleMaps.value,true);
 assert.equal(next.graphicsName(),'V5');
 assert.ok(next.toggleBattleMaps());
 assert.deepEqual([...store],[...saved,['fallow.v5.battleMaps','improved']]);
 assert.equal(next.originalBattleMaps.value,false);
 assert.ok(next.toggleGraphics());
 assert.equal(next.battleMapsName(),'Improved');
});

test('Gallery battles use the title map preference and keep their campaign saves separate',async t=>{
 class Storage extends Map{
  getItem(key){return this.get(key)??null}
  setItem(key,value){this.set(key,value)}
  removeItem(key){this.delete(key)}
 }
 const turn='fallow.v2.orders.glassfen',maps='fallow.v5.battleMaps';
 const storage=new Storage([[turn,'campaign'],[maps,'original'],['diorama:'+maps,'improved']]);
 const script=readFileSync(new URL('./dist/v4/diorama/realm/private-save.js',import.meta.url),'utf8');
 runInNewContext(script,{Storage,window:{localStorage:storage}});
 page(t,{cinema:'v5'},storage);
 const gallery=await import('./dist/v5/graphics.mjs?gallery');
 assert.equal(gallery.battleMapsName(),'Original V5');
 assert.equal(storage.getItem(turn),null);
 storage.setItem(turn,'practice');
 assert.equal(storage.get(turn),'campaign');
 assert.equal(storage.getItem(turn),'practice');
 assert.ok(gallery.toggleBattleMaps());
 assert.equal(storage.get(maps),'improved');
 storage.removeItem(turn);
 assert.equal(storage.get(turn),'campaign');
 assert.equal(storage.getItem(turn),null);
});

test('When storage is blocked the battle switch still works for the current encounter',async t=>{
 const refuse=()=>{throw Error('blocked')};
 page(t,{cinema:'v5'},{getItem:refuse,setItem:refuse});
 const prefs=await import('./dist/v5/graphics.mjs?ephemeral');
 assert.equal(prefs.battleMapsName(),'Improved');
 assert.equal(prefs.toggleBattleMaps(),false);
 assert.equal(prefs.battleMapsName(),'Original V5');
 assert.equal(prefs.toggleBattleMaps(),false);
 assert.equal(prefs.battleMapsName(),'Improved');
});

test('2D is opt-in and a single link can request either view without touching the save or paint',t=>{
 const store=new Map([['fallow.v5.graphics','v4b'],['fallow.v2.orders.glassfen','unchanged']]);
 page(t,{cinema:'v5'},{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)});
 const request=value=>new URL('https://crown.invalid/game/first.html?journey=1&tabletop='+value);
 assert.equal(tabletopPreferred(),false);
 assert.equal(tabletopPreferred(request(1)),true);
 assert.equal(toggleBattleView(),true);
 assert.equal(tabletopPreferred(),true);
 assert.equal(tabletopPreferred(request(0)),false);
 assert.equal(tabletopPreferred(),true);
 assert.equal(toggleBattleView(),true);
 assert.equal(tabletopPreferred(),false);
 assert.deepEqual([...store],[['fallow.v5.graphics','v4b'],['fallow.v2.orders.glassfen','unchanged'],['fallow.v5.battleView','auto']]);
});

test('Storage failure keeps automatic battle selection and explicit recovery available',t=>{
 const blocked=()=>{throw Error('blocked')};
 page(t,{cinema:'v5'},{getItem:blocked,setItem:blocked});
 assert.equal(toggleBattleView(),false);
 assert.equal(tabletopPreferred(),false);
 assert.equal(tabletopPreferred(new URL('https://crown.invalid/?tabletop=1')),true);
});

test('Storage failures keep switching available within the current battle',async t=>{
 const blocked=()=>{throw Error('blocked')};
 page(t,{diorama:'acts'},{getItem:blocked,setItem:blocked});
 const study=await import('./dist/v5/graphics.mjs?study');
 assert.equal(study.graphicsName(),'V5');
 assert.equal(study.toggleGraphics(),false);
 assert.equal(study.graphicsName(),'V4b');
});

test('Changing graphics preserves the open Settings tab, scroll and keyboard focus',()=>{
 let focus;
 const paper={open:true,scrollTop:75,close(){this.open=false},querySelector:q=>({focus(){focus=q}})};
 invokeCommand({dataset:{do:'graphics'}},paper,id=>{
  assert.equal(id,'graphics');
  assert.ok(paper.open);
  paper.scrollTop=0;
 });
 assert.equal(paper.scrollTop,75);
 assert.equal(focus,'[data-do="graphics"]');
});
