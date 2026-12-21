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
