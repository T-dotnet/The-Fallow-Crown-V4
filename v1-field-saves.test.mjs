import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {createVault,freshBook,autoKey,hubUrl} from './dist/shrine/vault.mjs';
import {trade} from './dist/shrine/provisions.mjs';

// Keep real battle commands, activity handlers, campaign saves and undo.
// The renderer and sound system need a device, the save paths do not.
const adapters={
 theatre:'export function makeStage(){return {resize(){},draw(){return {}},tacticalView(){return {}}}}',
 hud:'export function createHUD(){return {update(){},close(){},clearPaint(){},insets(){return {top:0}}}} export function partIcon(){}',
 chapel:'export function createChapel(){return {open(){},close(){},insets(){return {}}}}',
 chambers:'export function createChambers(){return {close(){},isOpen(){return false}}}',
 glance:'export function makeGlance(){return {close(){}}}',
 audio:'export function createAudio(){return {play(){},playEvent(){},setEnabled(){}}}',
 arrival:'export function step(){}'
};
async function field(t,query=''){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const listeners={},window={addEventListener:(k,fn)=>listeners[k]=fn},nodes={};
 const element=()=>({dataset:{},children:[],style:{},ownerDocument:document,querySelector:element,
  addEventListener(){},append(){},setAttribute(){},replaceChildren(){},focus(){this.focused=true}});
 const get=k=>nodes[k]??=element();
 const document={querySelector:get,createElement:element,defaultView:window,addEventListener(){},
  fonts:{ready:Promise.resolve()},body:{dataset:{}}};
 get('#battle').children=[get('#shrine'),get('#veil')];
 const location=new URL('https://game.test/glassfen-3d.html?capture'+query);
 const env={document,window,location,localStorage:storage,matchMedia:()=>({matches:false}),innerWidth:1000,innerHeight:720};
 for(const [key,value] of Object.entries(env)){
  const prev=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>prev?Object.defineProperty(globalThis,key,prev):delete globalThis[key]);
 }
 const hook=registerHooks({resolve(spec,ctx,next){
  const code=adapters[spec.slice(2,-4)];
  if(!code||!ctx.parentURL?.includes('/shrine/main.mjs?field='))return next(spec,ctx);
  return {url:'data:text/javascript,'+encodeURIComponent(code),shortCircuit:true};
 }});
 t.after(()=>hook.deregister());
 const village=createVault(storage);
 assert.ok(village.put(freshBook()));
 const {mount}=await import('./dist/shrine/main.mjs?field='+encodeURIComponent(t.name));
 const app=await mount();
 const hire=()=>{
  const book=village.get();
  book.profile=trade(book.profile,'hire','guard');
  book.where='town';
  assert.ok(village.put(book));
  assert.deepEqual(book.profile.roster,['guard']);
  return village.get();
 };
 const paused=()=>{
  assert.equal(get('#veil').hidden,false);assert.equal(get('#shrine').inert,true);
  assert.equal(get('#rescue').href,hubUrl('title'));assert.ok(get('#rescue').focused);
 };
 return {app,village,hire,paused,listeners,get};
}

for(const interrupted of [false,true])test('V1 · a hire in another tab survives '+(interrupted?'backgrounding during a move':'the end of a move'),async t=>{
 const {app,village,hire,paused,listeners}=await field(t);
 app.send('tile','E6');app.send('confirm');
 assert.equal(app.vm.busy,true);
 const newer=hire();
 if(interrupted)listeners.pagehide();
 else app.send('skip');
 paused();assert.deepEqual(village.get(),newer);
 app.send('undo');listeners.pagehide();
 assert.deepEqual(village.get(),newer);
});

test('V1 · repeated background saves of our own move still allow the animation to finish and undo',async t=>{
 const {app,village,listeners,get}=await field(t);
 app.send('tile','E6');app.send('confirm');
 listeners.pagehide();listeners.pagehide();
 assert.equal(village.get().battles.glassfen.s.at,'E6');
 app.send('skip');assert.equal(app.vm.busy,false);
 app.send('undo');
 assert.equal(village.get().battles.glassfen.s.at,'B6');
 assert.equal(get('#veil').hidden,true);
});

test('V1 · the fitting room pauses on an external load and ignores changes to independent slots',async t=>{
 const {village,paused,listeners,get}=await field(t,'&panel=jobs&back=town');
 const slot=village.get();
 slot.profile=trade(slot.profile,'hire','guard');
 assert.ok(village.put(slot,'1'));
 listeners.storage({key:autoKey.replace('auto','1')});
 assert.equal(get('#veil').hidden,true);
 assert.ok(village.load('1'));
 const latest=village.get();
 assert.deepEqual(latest.profile.roster,['guard']);
 listeners.storage({key:autoKey});
 paused();assert.deepEqual(village.get(),latest);
});

test('V1 · a failed write leaves its revision available for retry, and a later read cannot authorize a stale write',()=>{
 let denied=false;
 const data=new Map(),storage={getItem:k=>data.get(k),setItem(k,v){if(denied)throw Error('Quota');data.set(k,v)}};
 const vault=createVault(storage,{guardAutosave:true}),village=createVault(storage);
 assert.equal(vault.get(),null);
 const book=freshBook();
 assert.ok(vault.put(book));
 denied=true;assert.equal(vault.put(book),false);assert.equal(vault.stale,false);
 denied=false;assert.ok(vault.put(book));
 const changed=village.get();
 changed.profile=trade(changed.profile,'buy','tonic');
 assert.ok(village.put(changed));
 assert.equal(vault.get().profile.bag.tonic,2);
 assert.equal(vault.put(book),false);
 assert.equal(vault.stale,true);assert.equal(village.get().profile.bag.tonic,2);
});
