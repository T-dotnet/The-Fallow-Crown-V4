import test from 'node:test';
import assert from 'node:assert/strict';
import {makeOptics,blurRow} from './dist/v3/lens/controls.mjs';
import {readLens,storeLens,nextLens} from './dist/v3/lens/settings.mjs';
import {invokeCommand} from './dist/v2/command-art.mjs';
import {makeOverlay} from './dist/lantern/overlay.mjs';
import {board} from './dist/lantern/maps.mjs';
import {finalBoard} from './dist/lantern/finale-maps.mjs';
import {rules} from './dist/lantern/combat.mjs';

const key='fallow.v3.lens';
function storage(t){
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),data=new Map();
 t.after(()=>original?Object.defineProperty(globalThis,'localStorage',original):delete globalThis.localStorage);
 const value={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value});
 return data;
}
function controls(campaign,edition='v3'){
 const vm={cinema:true,reduce:false},cam={zoom:1.8},host={append(button){this.button=button}};
 const doc={documentElement:{dataset:{edition,campaign:String(campaign)}},
  querySelector:key=>key===(campaign?'#v3-lens':'#g3-kit #camera-tray')?host:null,
  createElement:()=>({dataset:{},setAttribute(k,v){this[k]=v},addEventListener(k,f){this[k]=f}})};
 let frames=0;
 const lens=makeOptics(cam,vm,()=>frames++,{doc});
 lens?.mount();
 return {lens,vm,cam,button:host.button,get frames(){return frames}};
}

test('The On/Off switch restores the selected style across page loads and leaves older settings alone',async t=>{
 const data=storage(t);
 assert.equal(readLens(),'gentle');
 for(const edition of ['v1','v2']){
  const {vm,lens}=controls(false,edition);
  assert.equal(lens,null);assert.equal(blurRow(vm,''),'');
 }
 for(const mode of ['gentle','action']){
  assert.ok(storeLens(mode));
  assert.ok(storeLens(nextLens(readLens(),'blur')));
  assert.equal(data.get(key),'sharp');
  const page=await import('./dist/v3/lens/settings.mjs?return='+mode);
  assert.equal(page.readLens(),'sharp');
  assert.ok(page.storeLens(page.nextLens(page.readLens(),'blur')));
  assert.equal(readLens(),mode);
 }
 assert.deepEqual([...data.keys()].sort(),[key,key+'.resume']);
 data.set(key+'.resume','unknown');
 assert.equal(nextLens('sharp','blur'),'gentle');
 assert.equal(nextLens('action','style'),'gentle');
});

test('Menu switches, the camera rail and the portable flyout share a choice without closing the menu',t=>{
 const data=storage(t);
 for(const campaign of [true,false]){
  storeLens('gentle');
  const panel=controls(campaign),{vm,button,lens,cam}=panel;
  button.click({stopPropagation(){}});
  assert.equal(lens.mode,'action');
  assert.match(button.title,/Sharp \(blur off\)/);
  let focus='';
  const paper={open:true,scrollTop:203,close(){this.open=false},querySelector:q=>({focus(){focus=q}})};
  invokeCommand({dataset:{do:'blur'}},paper,id=>{
   assert.equal(id,'blur');lens.toggleBlur();paper.scrollTop=0;
  });
  assert.ok(paper.open);assert.equal(paper.scrollTop,203);assert.equal(focus,'[data-do="blur"]');
  assert.equal(vm.blur,false);assert.match(blurRow(vm,''),/aria-pressed="false".*Background blur.*Off/);
  assert.equal(button.dataset.mode,'sharp');assert.equal(data.get(key),'sharp');
  assert.equal(data.get(key+'.resume'),'action');
  lens.toggleBlur();
  assert.equal(lens.mode,'action');assert.equal(vm.blur,true);
  assert.equal(panel.frames,3);
  assert.equal(button.dataset.mode,'action');assert.deepEqual(cam,{zoom:1.8});
 }
});

test('The later acts update their blur switch in place while leaving Detail and camera cuts alone',t=>{
 storage(t);
 for(const map of [board('quarry'),finalBoard('rampart')]){
  const game=rules(map,2),state=game.start(),{vm,lens}=controls(true);
  const nodes=new Map();
  const dialog={dataset:{},contains:()=>true,addEventListener(k,f){this[k]=f},showModal(){this.open=true},
   querySelector(q){
    if(!nodes.has(q))nodes.set(q,{dataset:{},focus(){},setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},
     text:{},querySelector(){return this.text}});
    return nodes.get(q);
   }};
  const draw=makeOverlay({querySelector:()=>dialog},{edition:2,board:map,rules:game,toggle:name=>{
   assert.equal(name,'blur');lens.toggleBlur();draw(state,vm);
  }});
  vm.open='menu';vm.quality='high';
  draw(state,vm);
  assert.match(dialog.innerHTML,/data-toggle="blur".*Background blur/);
  const button=dialog.querySelector('[data-toggle="blur"]');
  assert.equal(button.text.textContent,'On');
  vm.reduce=true;draw(state,vm);
  assert.match(dialog.querySelector('#v3-blur-note').textContent,/Reduced motion pauses/);
  for(const expected of ['Off','On']){
   dialog.click({target:{closest:()=>({dataset:{toggle:'blur'}})}});
   assert.equal(button.text.textContent,expected);
   assert.equal(button['aria-pressed'],String(expected==='On'));
   assert.equal(!!dialog.querySelector('#v3-blur-note').textContent,expected==='On');
   assert.ok(dialog.open);assert.ok(vm.cinema);assert.equal(vm.quality,'high');
  }
 }
});

test('When storage is unavailable, both the mode and its resume choice work for this page',t=>{
 storage(t);
 localStorage.setItem=()=>{throw Error('blocked')};
 const {lens,button}=controls(true);
 button.click({stopPropagation(){}});
 assert.equal(lens.toggleBlur(),false);
 assert.equal(readLens(),'sharp');
 assert.equal(lens.toggleBlur(),false);
 assert.equal(readLens(),'action');
 assert.match(button.title,/this page only/);
});
