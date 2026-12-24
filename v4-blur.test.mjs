import test from 'node:test';
import assert from 'node:assert/strict';

test('V4 remembers the blur style across Sharp and Low without changing V3 or the board zoom',async t=>{
 const data=new Map([['fallow.v3.lens','sharp'],['fallow.v3.lens.resume','gentle']]);
 const host={append(button){this.button=button}};
 const document={documentElement:{dataset:{edition:'v3',illumination:'v4',campaign:'true'}},
  querySelector:selector=>selector==='#v3-lens'?host:null,
  createElement:()=>({dataset:{},setAttribute(k,v){this[k]=v},addEventListener(k,f){this[k]=f}})};
 const localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 for(const [key,value] of Object.entries({localStorage,document})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 const {makeOptics}=await import('./dist/v3/lens/controls.mjs');
 const cam={zoom:1.9},ui={cinema:true},pitches=[];
 const lens=makeOptics(cam,ui,()=>{},{refit:()=>pitches.push(cam.tilt)});
 lens.mount();
 const cycle=()=>host.button.click({stopPropagation(){}});
 const check=(mode,blur,pitch)=>{
  assert.equal(lens.mode,mode);
  assert.equal(ui.blur,blur);
  assert.match(host.button.title,new RegExp('Background blur '+(blur?'on':'off')));
  assert.deepEqual(cam,{zoom:1.9,tilt:pitch});
 };
 check('gentle',true,1);
 cycle();check('action',true,1);
 lens.toggleBlur();check('sharp',false,1);
 cycle();assert.ok(lens.moving);
 lens.step(performance.now()+400);
 check('low',false,0);
 assert.match(host.button.innerHTML,/>Low</);
 const nextPage=await import('./dist/v3/lens/settings.mjs?low');
 assert.equal(nextPage.readLens(),'low');
 assert.equal(nextPage.nextLens('low','blur'),'action');
 ui.reduce=true;
 lens.toggleBlur();check('action',true,1);
 assert.equal(lens.moving,false);
 assert.deepEqual(pitches,[0,1]);
 assert.equal(data.get('fallow.v4.focus'),'action');
 assert.equal(data.get('fallow.v3.lens'),'sharp');
 assert.equal(data.get('fallow.v3.lens.resume'),'gentle');
});

test('V4 keeps every distance sharp while Auto battle plays and focuses again for the player',async t=>{
 const document={documentElement:{dataset:{edition:'v3',illumination:'v4',campaign:'true'}},querySelector:()=>null};
 const localStorage={getItem:()=>null,setItem(){}};
 for(const [key,value] of Object.entries({localStorage,document})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 const {makeOptics}=await import('./dist/v3/lens/controls.mjs?auto');
 const tiles={A:[-2,.4,1],B:[2,1.8,-1]};
 const board={cell:id=>tiles[id],point:id=>tiles[id]};
 const state={units:[{id:'ivo',at:'A',hp:12},{id:'thorn',at:'B',hp:3}]};
 const base={look:[.17,1.42,-.1],pitch:.603,yaw:-.367,span:22};
 const close={...base,span:base.span/3};
 const order=()=>({event:{actor:'ivo',kind:'arrow',from:'A',to:'B',hits:[{at:'B',id:'thorn'}]},progress:.5});
 const ui={cinema:true,auto:false},lens=makeOptics({zoom:1},ui,()=>{});
 const band=(view,clip)=>lens.frame(view,{base,board,state,clip,width:1280,height:800,tracking:true}).focusBand;
 assert.ok(band(close,order()),'a close order the player gave is focused');
 ui.auto=true;
 const running=order();
 for(const [view,clip] of [[base,null],[close,order()],[close,null],[close,running]])
  assert.equal(band(view,clip),null);
 ui.auto=false;
 assert.equal(band(close,{...running,progress:.8}),null,'the order under way stays sharp after Stop auto');
 assert.ok(band(close,order()),'the next order the player gives is focused again');
});

test('The V4 cinematic view keeps one soft background with every standing figure sharp',async t=>{
 const document={documentElement:{dataset:{edition:'v3',illumination:'v4',campaign:'true'}},querySelector:()=>null};
 const localStorage={getItem:()=>null,setItem(){}};
 for(const [key,value] of Object.entries({localStorage,document})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 const {makeOptics}=await import('./dist/v3/lens/controls.mjs?film');
 const {groundPoint}=await import('./dist/v3/lens/camera.mjs');
 const tiles={A:[-1,.4,3],B:[1,1.8,-3]};
 const board={cell:id=>tiles[id],point:id=>tiles[id]};
 const state={units:[{id:'ivo',at:'A',hp:12},{id:'thorn',at:'B',hp:3}]};
 const shot={look:[0,1.4,0],pitch:.45,yaw:0,span:11};
 const ui={cinema:true,auto:true},lens=makeOptics({zoom:1},ui,()=>{});
 const film=(view,time)=>lens.frame(view,{base:view,board,state,width:1280,height:800,film:{time}}).focusBand;
 const held=(band,view)=>{
  for(const u of state.units){
   const [,z]=groundPoint(tiles[u.at],view);
   assert.ok(Math.abs(z-band.plane[2])<=band.plane[3],u.id+' is sharp');
  }
 };
 const bands=[];
 // Auto playing, a cut to another angle, then the curtain call after Auto ends.
 for(const [view,time,auto] of [[shot,0,true],[shot,.02,true],[{...shot,yaw:.32},.04,true],[shot,.06,false]]){
  ui.auto=auto;
  const band=film(view,time);
  held(band,view);
  bands.push(band);
 }
 assert.ok(bands[0].radius>2);
 for(const band of bands)assert.deepEqual([band.radius,band.feather],[bands[0].radius,bands[0].feather]);
 // The sharp zone narrows gradually when a figure falls, never in one step.
 state.units[1].hp=0;
 assert.ok(bands.at(-1).plane[3]-film(shot,.08).plane[3]<.2);
 lens.toggleBlur();
 assert.equal(film(shot,.1),null,'switching background blur off still wins');
});
