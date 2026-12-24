import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

let visit=0;
// Drive the real routing with a stand-in village and a history that keeps
// its entries, as the browser's Back and Forward buttons do.
async function village(t,edition,extra=''){
 const data=new Map(),events={},shown=[];
 const location=new URL('/lantern/?v='+edition+'&screen=village&battle=quarry'+extra,'https://game.test');
 location.assign=location.replace=()=>assert.fail('A counter must not leave the page');
 const stack=[{state:null,href:location.href}];let at=0;
 const history={
  get state(){return stack[at].state},
  replaceState(state,_,next){location.href=new URL(next,location).href;stack[at]={state,href:location.href}},
  pushState(state,_,next){stack.splice(++at);this.replaceState(state,_,next)},
  back(){this.go(-1)},
  go(step){if(!stack[at+step])return;at+=step;location.href=stack[at].href;events.popstate()}
 };
 const env={location,history,mounted:null,
  localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},
  addEventListener:(key,fn)=>events[key]=fn,
  document:{documentElement:{dataset:{}},body:{dataset:{}},head:{append:link=>link.onload()},createElement:()=>({}),
   getElementById:()=>({setAttribute(){},removeAttribute(){}})}};
 for(const [key,value] of Object.entries(env)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 globalThis.shown=shown;
 const hook=registerHooks({resolve(spec,context,next){
  if(spec!=='./village.mjs'||!context.parentURL?.includes('/lantern/main.mjs?'))return next(spec,context);
  const source='export function mountVillage(root,ctx){globalThis.mounted=ctx;'+
   'return Object.assign(()=>{},{show:(...a)=>globalThis.shown.push(a)})}';
  return {url:'data:text/javascript,'+encodeURIComponent(source),shortCircuit:true};
 }});
 t.after(()=>{hook.deregister();delete globalThis.shown});
 await import('./dist/lantern/main.mjs?history='+ ++visit);
 const query=()=>location.searchParams;
 return {set:globalThis.mounted.setPanel,history,shown,query,
  get depth(){return at},get length(){return stack.length}};
}

for(const edition of [1,2]){
 test('V'+edition+' · Back closes a village counter and Forward reopens it',async t=>{
  const v=await village(t,edition);
  v.set('party');
  v.set('camp');
  assert.equal(v.length,2,'changing counters keeps one entry');
  v.history.back();
  assert.equal(v.depth,0);
  assert.equal(v.query().get('panel'),null);
  assert.deepEqual(v.shown.at(-1),['','']);
  v.history.go(1);
  assert.equal(v.query().get('panel'),'camp');
  assert.deepEqual(v.shown.at(-1),['camp','']);
 });
 test('V'+edition+' · closing a counter does not leave a spare history entry',async t=>{
  const v=await village(t,edition);
  v.set('shop');
  v.set('');
  assert.equal(v.depth,0);
  assert.equal(v.query().get('panel'),null);
  v.set('requests');
  assert.equal(v.length,2);
  assert.equal(v.depth,1);
 });
 test('V'+edition+' · a counter opened from a link closes in place',async t=>{
  const v=await village(t,edition,'&panel=shop');
  v.set('');
  assert.equal(v.length,1);
  assert.equal(v.query().get('panel'),null);
 });
}
