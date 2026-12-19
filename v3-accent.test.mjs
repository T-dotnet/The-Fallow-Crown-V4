import test from 'node:test';
import assert from 'node:assert/strict';
import {createProfile,equip,train} from './dist/shrine/jobs.mjs';
import {trade} from './dist/shrine/provisions.mjs';
import {restoreCompany,exchange,equip as fit} from './dist/varda/gear.mjs';
import {craft} from './dist/varda/workshop.mjs';
import {paint,lengths} from './dist/v3/settlements/accent-paint.mjs';
import {afterSave,fitting,play,placement} from './dist/v3/settlements/accent.mjs';

test('An actual hire, a different job and newly fitted gear have distinct ornaments',()=>{
 const first=createProfile();
 const hired=trade(first,'hire','archer');
 assert.equal(fitting(first,hired),'hire');
 assert.equal(fitting(hired,trade(hired,'bench','archer')),undefined);
 assert.equal(fitting(hired,trade(hired,'hire','archer')),undefined);
 assert.equal(fitting(first,equip(first,'weapon','sabre')),undefined);
 first.xp.warden=first.jp.warden=80;
 const next=train(first,'riposte');
 assert.equal(fitting(first,next),undefined);
 const learned=equip(next,'trait','riposte');
 assert.equal(fitting(next,learned),'skill');
 assert.equal(fitting(learned,equip(learned,'trait','')),undefined);
 for(const [p,change] of [[first,equip],[restoreCompany(first),fit]]){
  assert.equal(fitting(p,change(p,'job','cantor')),'job');
  assert.equal(fitting(p,change(p,'weapon','sabre')),'gear');
  assert.equal(fitting(p,change(p,'shield','mirror')),'gear');
  assert.equal(fitting(p,change(p,'shield',p.shield)),undefined);
  assert.equal(fitting(p,structuredClone(p)),undefined);
 }
});

test('The capital gives a single forge effect even when the new item is equipped immediately',()=>{
 const company=restoreCompany({...createProfile(),materials:{hide:1}});
 assert.equal(fitting(company,exchange(company,'hire','torch').next),'hire');
 const made=craft(company,'fenhide').next;
 assert.equal(fitting(company,made),'craft');
 assert.equal(fitting(made,craft(made,'fenhide').next),undefined);
 assert.equal(fitting(made,fit(made,'shield','sun')),'gear');
});

// Canvas command recording catches unbalanced transforms, invalid points,
// empty frames and accidental reuse of the same design for different tasks.
function recorder(){
 const trace=[];
 let depth=0;
 const ink=new Proxy({canvas:{width:250},save(){depth++},restore(){depth--}},{
  get:(obj,key)=>obj[key]??((...args)=>{
   for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a));
   trace.push([key,...args]);
   if(key.endsWith('Gradient'))return {stops:[],addColorStop:addStop};
  }),
  set:(obj,key,value)=>{
   trace.push([key,value]);
   return true;
  }
 });
 return {trace,ink,get depth(){return depth}};
}
function addStop(fraction,color){this.stops.push([fraction,color])}
test('Gold, enamel, ember, laurel and coin drawings are deterministic, bounded and distinct',()=>{
 const drawings=new Set();
 for(const kind of Object.keys(lengths)){
  for(const time of [0,.202,.485,.817,1]){
   const {trace,ink}=recorder();
   const other=recorder();
   paint(ink,kind,time);
   paint(other.ink,kind,time);
   assert.equal(other.depth,0);
   assert.deepEqual(trace,other.trace);
   const opacity=trace.find(row=>row[0]==='globalAlpha')[1];
   assert.ok(opacity>=0&&opacity<=1);
   if(time===0||time===1)assert.equal(opacity,0);
   if(time===.485){
    assert.equal(opacity,1);
    assert.ok(trace.some(([action])=>action==='fill'));
    drawings.add(JSON.stringify(trace));
   }
  }
  assert.ok(lengths[kind]>350&&lengths[kind]<900);
 }
 assert.equal(drawings.size,Object.keys(lengths).length);
});

function scene({edition='v3',reduce=false,topLayer=false}={}){
 const painted=[],frames=new Map(),timers=new Map(),doc=new EventTarget();
 const modal=new EventTarget();
 let id=0;
 const win=Object.assign(new EventTarget(),{
  performance:{now:()=>100},devicePixelRatio:3,matchMedia:()=>({matches:reduce}),
  requestAnimationFrame(fn){frames.set(++id,fn);return id},
  cancelAnimationFrame(key){frames.delete(key)},
  setTimeout(fn,ms){timers.set(++id,{fn,ms});return id},
  clearTimeout(key){timers.delete(key)}
 });
 const append=el=>{el.isConnected=true;painted.push(el)};
 modal.append=el=>{el.inDialog=true;append(el)};
 Object.assign(doc,{
  defaultView:win,body:{append},documentElement:{clientWidth:360,clientHeight:653,dataset:{edition}},
  createElement(tag){
   assert.equal(tag,'canvas');
   const {ink,trace}=recorder();
   return {style:{},dataset:{},trace,setAttribute(k,v){this[k]=v},getContext:()=>ink,remove(){this.isConnected=false}};
  }
 });
 const target={
  isConnected:true,focus(){},contains:()=>false,closest:q=>q==='dialog[open]'&&topLayer?modal:null,
  getBoundingClientRect:()=>({left:35,top:65,width:84,height:87})
 };
 const root={ownerDocument:doc,querySelector:()=>target};
 const frame=t=>{for(const [id,fn] of [...frames]){frames.delete(id);fn(t+100)}};
 return {doc,win,root,modal,target,frame,frames,timers,painted};
}

test('No ornament appears outside V3, for unrewarded changes, or on missing and hidden anchors',()=>{
 for(const edition of ['1','2','v2','']){
  const s=scene({edition});
  play(s.root,'hire');
  assert.equal(s.painted.length,0);
 }
 const s=scene();
 afterSave(s.root,{roster:[]},{roster:[]});
 play(s.root,'preview');
 s.doc.hidden=true;
 play(s.root,'hire');
 s.doc.hidden=false;
 s.doc.elementFromPoint=()=>({contains:()=>false});
 play(s.root,'job');
 s.doc.elementFromPoint=null;
 s.target.getBoundingClientRect=()=>({left:-100,top:5,width:22,height:32});
 play(s.root,'hire');
 assert.equal(s.painted.length,0);
 assert.equal(s.frames.size,0);
});

test('No modal blocking, extra layout or lingering animation after a new interaction',()=>{
 const s=scene({topLayer:true});
 afterSave(s.root,{roster:[]},{roster:['healer']});
 const [first]=s.painted;
 assert.equal(first.dataset.accent,'hire');
 assert.equal(first.inDialog,true);
 assert.equal(first['aria-hidden'],'true');
 assert.match(first.style.cssText,/position:fixed/);
 assert.match(first.style.cssText,/pointer-events:none/);
 assert.equal(first.width,first.height);
 assert.ok(first.width<=2.25*340);
 s.frame(2);s.frame(16);
 assert.equal(first.trace.filter(([op])=>op==='clearRect').length,1);
 s.frame(46);
 assert.equal(first.trace.filter(([op])=>op==='clearRect').length,2);
 play(s.root,'craft');
 assert.equal(first.isConnected,false);
 assert.equal(s.frames.size,1);
 s.modal.dispatchEvent(new Event('close'));
 assert.equal(s.frames.size,0);
 for(const [host,type] of [[s.doc,'wheel'],[s.doc,'pointerdown'],[s.doc,'keydown'],[s.win,'pagehide']]){
  play(s.root,'gear');
  assert.equal(s.frames.size,1);
  host.dispatchEvent(new Event(type));
  assert.equal(s.frames.size,0);
  assert.equal(s.painted.at(-1).isConnected,false);
 }
 play(s.root,'job');
 s.frame(lengths.job);
 assert.equal(s.frames.size,0);
 play(s.root,'sell');
 s.target.isConnected=false;
 s.frame(30);
 assert.equal(s.frames.size,0);
 assert.ok(s.painted.every(canvas=>!canvas.isConnected));
});

test('Reduced motion renders a single still, bounded by the artwork even on broad screens',()=>{
 const s=scene({reduce:true});
 play(s.root,'buy');
 assert.equal(s.frames.size,0);
 assert.equal(s.painted[0].trace.filter(([op])=>op==='clearRect').length,1);
 const timer=[...s.timers.values()][0];
 assert.ok(timer.ms<600);
 timer.fn();
 assert.equal(s.timers.size,0);
 assert.equal(s.painted[0].isConnected,false);
 for(const [width,height] of [[30,24],[180,85],[1300,1400]]){
  const rect={left:0,top:0,width,height};
  for(const kind of Object.keys(lengths)){
   const box=placement(rect,kind,kind==='job');
   assert.equal(box.x,width/2);
   assert.ok(box.y>0&&box.y<height);
   assert.ok(box.side<340);
   if(kind==='sell'||kind==='buy')assert.ok(box.side<=125);
  }
 }
});

const click=dataset=>({target:{closest:()=>({dataset})}});
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test('The jeweller only gilds a committed socket change, including moving the same stone',async t=>{
 const s=scene({topLayer:true});
 const old=globalThis.document;
 t.after(()=>{globalThis.document=old});
 globalThis.document=s.doc;
 const {mountGems}=await import('./dist/lantern/gems.mjs?accents');
 await import('./dist/v3/settlements/accent.mjs');
 let send,success=false;
 const dialog={
  setAttribute(){},querySelector:()=>s.root,showModal(){},
  addEventListener(type,fn){if(type==='click')send=fn}
 };
 const owner=Object.create(s.doc);
 owner.createElement=()=>dialog;
 mountGems({ownerDocument:owner,append(){}},{onChange:()=>success});
 const act=async gem=>{send(click({gem}));await flush()};
 await act('ice1');
 await act('fit');
 assert.equal(s.painted.length,0);
 success=true;
 await act('fit');
 assert.deepEqual(s.painted.map(p=>p.dataset.accent),['gem']);
 await act('fit');
 await act('armor');
 assert.equal(s.painted.length,1);
 await act('fit');
 await act('remove');
 assert.equal(s.painted.length,2);
 s.modal.dispatchEvent(new Event('close'));
});

test('A relic inspection, save failure, or removal never triggers a fitting accent',async t=>{
 const s=scene();
 const old=globalThis.document;
 t.after(()=>{globalThis.document=old});
 globalThis.document=s.doc;
 const {mountTreasury}=await import('./dist/lantern/reliquary.mjs?accents');
 await import('./dist/v3/settlements/accent.mjs');
 let send,success=false;
 const status={scrollIntoView(){}};
 const screen={
  querySelector:q=>q==='.rq-panel'?s.root:status,contains:()=>true,
  addEventListener(type,fn){if(type==='click')send=fn}
 };
 mountTreasury({ownerDocument:s.doc,querySelector:()=>screen},{
  id:'rampart',edition:2,profile:{cleared:['firebird']},save:()=>success
 });
 const act=async rq=>{send(click({rq,key:'firebird'}));await flush()};
 await act('relic');
 await act('equip');
 assert.match(status.textContent,/Could not save/);
 assert.equal(s.painted.length,0);
 success=true;
 await act('equip');
 await act('equip');
 assert.deepEqual(s.painted.map(p=>p.dataset.accent),['relic']);
 s.frame(700);
});
