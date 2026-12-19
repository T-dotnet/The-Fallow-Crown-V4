import test from 'node:test';
import assert from 'node:assert/strict';
import {OrthographicCamera,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {groundPoint,focusShelf,lensView,focusTrack} from './dist/v3/lens/camera.mjs';
import {makeOptics} from './dist/v3/lens/controls.mjs';
import {readLens,nextLens,storeLens} from './dist/v3/lens/settings.mjs';
import {aperture} from './dist/v3/lens/optics.mjs';
import {keyOrder} from './dist/v2/controls.mjs';

const points={A:[-3,.35,1],B:[3,2,-1],C:[2,.84,-3],D:[.3,1.3,3]};
const board={cell:key=>points[key],point:key=>points[key]};
const state={active:'ivo',units:['ivo','thorn','boss','mara'].map((id,i)=>({id,hp:12,at:'ABCD'[i]}))};
const base={yaw:-.367,pitch:.52,span:21,look:[-.4,1.32,.2]};
const view={...base,span:8.26,pitch:.33};
const arrow={actor:'ivo',kind:'arrow',from:'A',to:'B',hits:[{id:'thorn',at:'B'}]};
const clip={event:arrow,progress:.49};
const options={base,state,board,clip,cinema:true};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' differs from '+b);
const offset=([x,z],[r,f,mid,half])=>Math.abs(x*r+z*f-mid)-half;

test('Real orthographic depth recovers the focus plane across oblique views, stairs and tall bodies',()=>{
 for(const [w,h] of [[320,568],[844,390],[1920,1080]]){
  for(const pitch of [.29,.68,1.17])for(const yaw of [-2.7,-.367,.71,2.4]){
   const shot={...view,pitch,yaw},{look,span}=shot;
   const X=span*.5,Y=X*h/w;
   const camera=new OrthographicCamera(-X,X,Y,-Y,.1,90);
   const sin=Math.sin,cos=Math.cos;
   camera.position.set(...look).addScaledVector(new Vector3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)),27);
   camera.lookAt(...look);camera.updateMatrixWorld();
   for(const p of Object.values(points))for(const y of [0,1.4,6.12]){
    const [x,z]=groundPoint(p,shot);
    const q=new Vector3(p[0],p[1]+y,p[2]).project(camera);
    const d=(q.z+1)*.5*(camera.far-camera.near);
    near(q.x*X,x);
    near((27-camera.near-d)*cos(pitch)-q.y*Y*sin(pitch),z);
   }
  }
 }
});

test('A tilted focal plane keeps both ends and the full arc of a long strike sharp',()=>{
 const flat={...view,yaw:0};
 const {plane,radius}=lensView(flat,options).focusBand;
 const [r,f,mid,half]=plane;
 near(Math.hypot(r,f),1);
 assert.ok(r>.2&&f>.8&&half<1.2&&radius>1.5);
 for(let i=0;i<=30;i++){
  const t=i/30;
  const p=[-3+6*t,.35+1.65*t+4*t*(1-t),1-2*t];
  assert.ok(offset(groundPoint(p,flat),plane)<-.72);
 }
 for(const d of [-3.6,3.6])assert.ok(offset([r*(mid+d),f*(mid+d)],plane)>2);
 // A straight-on shot needs a deeper shelf than a side-on presentation.
 const column=focusShelf(flat,[{feet:[0,0,-4],radius:.84},{feet:[0,1,3],radius:.73}]);
 assert.ok(column[3]>4.2&&column[1]>.8);
});

test('Planning stays clear. Miniature and inspected views guard all units. Sharp always opts out.',()=>{
 const idle={...options,clip:null};
 assert.equal(lensView(base,idle).focusBand,null);
 assert.equal(lensView(view,{...options,mode:'sharp'}).focusBand,null);
 assert.equal(lensView(view,{...options,approach:true}).focusBand,null);
 for(const mode of ['action','diorama']){
  const frame=mode==='action'?view:base;
  const {focusBand:{plane,guards}}=lensView(frame,{...idle,mode,locked:'D',selected:'B'});
  const protectedPoints=state.units.map(u=>groundPoint(board.point(u.at),frame));
  for(const point of protectedPoints){
   if(offset(point,plane)<=0)continue;
   assert.ok(guards.some((g,i)=>i%3===0&&Math.hypot(g-point[0],guards[i+1]-point[1])<guards[i+2]));
  }
  assert.ok(offset(protectedPoints[0],plane)<-.7&&offset(protectedPoints[1],plane)<-.7);
 }
 assert.deepEqual(lensView(base,{...idle,reduce:true,mode:'diorama'}),
  lensView(base,{...options,reduce:true,mode:'diorama'}));
 assert.deepEqual(view,{...base,span:8.26,pitch:.33});
});

test('Focus never pumps during a held Auto shot or a silent tide beat',()=>{
 const anchor=[2,4.1,-1.23];
 const track=focusTrack();
 const event={...arrow,to:'C',hits:[{id:'boss',at:'C',to:'D'}]};
 const opts={...options,auto:true,world:{cast:{bird:{anchor:id=>id==='boss'?[...anchor]:null}}}};
 const first=track(view,{...opts,clip:{event,progress:0}});
 for(const p of [anchor,points.A,points.C,points.D])assert.ok(offset(groundPoint(p,view),first.focusBand.plane)<-.7);
 anchor[2]-=2;
 for(const next of [{event,progress:.5},{event,progress:.93},null,{event:{kind:'tide',hits:[]}}])
  assert.deepEqual(track(view,{...opts,clip:next}),first);
 assert.equal(track(base,{...opts,clip:null}).focusBand,null);
 assert.equal(track(view,{...opts,mode:'sharp',clip:null}).focusBand,null);
});

test('Adaptive and mobile quality limit physical blur work without changing the map projection',()=>{
 const detail={px:2,mode:'auto',detailed:true};
 near(aperture(1,detail),2);
 near(aperture(2.5,detail),3.52);
 near(aperture(2.5,detail,true),2.17);
 near(aperture(2.5,{...detail,detailed:false}),1.4);
 near(aperture(1,{...detail,px:.7}),.7);
});

test('A stunned actor on the far side of the shot stays sharp without pulling the lens off the attacker',()=>{
 const track=focusTrack();
 const first=track(view,{...options,auto:true});
 const event={kind:'interrupt',actor:'mara',from:'D',to:'D',hits:[]};
 const reaction=track({...view},{...options,auto:true,clip:{event,progress:.1}});
 assert.deepEqual(reaction.focusBand.plane,first.focusBand.plane);
 assert.deepEqual(reaction.focusBand.guards.slice(0,2),groundPoint(points.D,view));
 assert.deepEqual(track(view,{...options,auto:true,clip:{event,progress:.9}}),reaction);
});

function controls(t){
 const prev=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),storage=new Map();
 const store={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store});
 t.after(()=>prev?Object.defineProperty(globalThis,'localStorage',prev):delete globalThis.localStorage);
 function setup({campaign=true,reduce=false,edition='v3',capture=false}={}){
  const host={children:[],append(button){this.children.push(button);button.parentNode=this}};
  const doc={documentElement:{dataset:{edition,campaign:String(campaign)}},
   querySelector:q=>q===(campaign?'#v3-lens':'#g3-kit #camera-tray')?host:null,
   createElement:()=>({dataset:{},setAttribute(k,v){this[k]=v},addEventListener(k,f){this[k]=f}})};
  const cam={zoom:1},settings={cinema:true,reduce};
  let draws=0;
  const refits=[];
  const lens=makeOptics(cam,settings,()=>draws++,{doc,capture,refit:()=>refits.push(cam.tilt)});
  lens?.mount();lens?.mount();
  const button=host.children[0];
  const click=()=>button.click({stopPropagation(){}});
  return {host,lens,cam,button,click,refits,get draws(){return draws}};
 }
 return {store,storage,setup};
}
test('One accessible lens control persists across campaign and standalone without touching earlier versions',t=>{
 const {setup,storage}=controls(t);
 storage.set('fallow.v3.lens','invalid');
 storage.set('fallow.v2.preferences','older game');
 for(const edition of ['1','2','v2']){
  const q=setup({edition});
  assert.equal(q.lens,null);assert.equal(q.host.children.length,0);assert.deepEqual(q.cam,{zoom:1});
 }
 const p=setup();
 assert.equal(p.host.children.length,1);assert.equal(p.button.type,'button');
 assert.equal(p.button.dataset.do,undefined);
 assert.match(p.button['aria-label'],/Lens Action.*heroes and targets.*Diorama/);
 for(const key of [' ','Enter'])assert.equal(keyOrder({key,target:{closest:q=>q.includes('button')}},{pending:true}),null);
 p.click();assert.equal(p.lens.mode,'diorama');assert.ok(p.lens.moving);
 const now=performance.now();
 p.lens.step(now+163);assert.ok(p.cam.tilt>0&&p.cam.tilt<1);
 p.cam.zoom=2;p.lens.step(now+500);
 assert.equal(p.cam.tilt,1);assert.equal(p.cam.zoom,2);assert.equal(p.lens.moving,false);
 assert.ok(p.refits[0]>0&&p.refits[0]<1);assert.equal(p.refits.at(-1),1);
 assert.equal(p.draws,1);assert.match(p.button['aria-label'],/Tilt the board.*Sharp/);
 const standalone=setup({campaign:false,reduce:true});
 assert.equal(standalone.lens.mode,'diorama');assert.equal(standalone.cam.tilt,1);
 standalone.click();assert.equal(standalone.cam.tilt,0);assert.equal(standalone.lens.moving,false);
 assert.deepEqual(standalone.refits,[0]);
 assert.equal(standalone.lens.frame(view,options).focusBand,null);
 assert.match(standalone.button.title,/Lens Sharp.*Action/);
 standalone.click();assert.equal(standalone.lens.mode,'action');
 assert.equal(storage.get('fallow.v2.preferences'),'older game');
 assert.equal(storage.size,2);
});

test('Blocked storage and capture mode still allow deterministic camera changes',t=>{
 const {setup,store}=controls(t);
 assert.equal(storeLens('unknown'),false);
 assert.equal(nextLens('unknown'),'action');
 assert.equal(storeLens('action'),true);
 store.getItem=store.setItem=()=>{throw new Error('denied')};
 const p=setup({capture:true});
 assert.equal(p.lens.mode,'action');
 p.click();assert.equal(p.cam.tilt,1);assert.equal(p.lens.moving,false);
 assert.match(p.button.title,/this page only/);
 p.click();assert.equal(p.lens.mode,'sharp');assert.equal(p.cam.tilt,0);
 assert.equal(readLens(),'sharp');
 assert.equal(storeLens('action'),false);assert.equal(readLens(),'action');
});
