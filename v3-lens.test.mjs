import test from 'node:test';
import assert from 'node:assert/strict';
import {OrthographicCamera,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {focusThreshold,groundPoint,focusShelf,lensView,focusTrack} from './dist/v3/lens/camera.mjs';
import {makeOptics} from './dist/v3/lens/controls.mjs';
import {readLens,nextLens,storeLens} from './dist/v3/lens/settings.mjs';
import {aperture} from './dist/v3/lens/optics.mjs';
import {keyOrder} from './dist/v2/controls.mjs';
import {battleFocus,manualBeat} from './dist/v2/action-camera.mjs';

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

test('Planning, inspection, panning and manual zoom stay fully clear including legacy settings',()=>{
 for(const mode of ['action','diorama','sharp'])for(const zoom of [1,1.6,2.4,4]){
  const frame={...view,span:base.span/zoom};
  for(const manual of [true,false]){
   const idle={...options,clip:null,mode,manual,zoom,locked:'D',selected:'B'};
   assert.deepEqual(lensView(frame,idle),{...frame,focusBand:null});
  }
 }
 for(const opts of [{mode:'sharp'},{approach:true},{reduce:true},{cinema:false}])
  assert.equal(lensView(view,{...options,...opts}).focusBand,null);
 assert.deepEqual(view,{...base,span:8.26,pitch:.33});
});

test('Action needs a true close-up and eases in past the fitted 1.6× view',()=>{
 assert.equal(focusThreshold,1.6);
 for(const auto of [true,false])for(const zoom of [1,1.5,2]){
  const opts={...options,auto,zoom,base:{...base,span:base.span/zoom}};
  const band=amount=>lensView({...view,span:base.span/amount},opts).focusBand;
  for(const k of [1,1.42,1.6])assert.equal(band(k),null);
  assert.ok(band(1.61).radius<.02);
  assert.ok(band(1.85).radius<band(2.2).radius);
  assert.equal(band(2.2).radius,band(3.2).radius);
 }
});

test('Focus stays steady during a strike and clears when the director releases the camera',()=>{
 const anchor=[2,4.1,-1.23];
 const track=focusTrack();
 const event={...arrow,to:'C',hits:[{id:'boss',at:'C',to:'D'}]};
 const opts={...options,auto:true,world:{cast:{bird:{anchor:id=>id==='boss'?[...anchor]:null}}}};
 const first=track(view,{...opts,clip:{event,progress:0}});
 for(const p of [anchor,points.A,points.C,points.D])assert.ok(offset(groundPoint(p,view),first.focusBand.plane)<-.7);
 anchor[2]-=2;
 for(const next of [{event,progress:.5},{event,progress:.93}])
  assert.deepEqual(track(view,{...opts,clip:next}),first);
 for(const next of [null,{event:{kind:'tide',hits:[]}},null])
  assert.equal(track(view,{...opts,clip:next}).focusBand,null);
 assert.equal(track(base,{...opts,clip:null}).focusBand,null);
 assert.equal(track(view,{...opts,mode:'sharp',clip:null}).focusBand,null);
});

test('Gentle caps the wide view at B and adds 20% only during a directed close-up',()=>{
 const opts={...options,mode:'gentle',width:2048,height:1366};
 const sample=(zoom,clip=null)=>lensView({...base,span:base.span/zoom},{...opts,clip});
 for(const zoom of [.69,1,1.08]){
  const frame=sample(zoom);
  const {radius,guards,wide,plane,feather}=frame.focusBand;
  assert.equal(wide,true);
  near(radius,6.6);near(plane[3],1.34);near(feather,3.98);
  assert.equal(frame.pitch,base.pitch);assert.equal(frame.yaw,base.yaw);
  assert.equal(guards.length,3*state.units.length);
  assert.ok(guards.every(Number.isFinite));
 }
 assert.ok(sample(1.35).focusBand.radius<6.6);
 assert.equal(sample(1.6).focusBand,null);
 assert.equal(sample(3).focusBand,null);
 const middle=sample(1.9,clip).focusBand;
 near(middle.rim,.5);near(middle.radius,6.6);near(middle.rimRadius,6.6);
 near(sample(2.2,clip).focusBand.radius,6.6*1.2);
 near(sample(3.2,clip).focusBand.radius,6.6*1.2);
 for(const opts2 of [{reduce:true},{approach:true},{mode:'sharp'}])
  assert.equal(lensView(base,{...opts,...opts2}).focusBand,null);
});

test('Adaptive and mobile quality limit physical blur work without changing the map projection',()=>{
 const detail={px:2,mode:'auto',detailed:true};
 near(aperture(1,detail),2);
 near(aperture(2.5,detail),5);
 near(aperture(8,detail),8.8);
 near(aperture(8,detail,false,true),6.6);
 near(aperture(4,{...detail,mode:'high'},true),8);
 near(aperture(3.25,{...detail,px:2.35},true),7.2);
 near(aperture(3.25,{...detail,px:3,mode:'high'},true),8.8);
 near(aperture(3.25,{...detail,px:3,mode:'high'},true,true),6.6);
 near(aperture(2.5,detail,true),5);
 near(aperture(2.5,{...detail,detailed:false}),2.7);
 near(aperture(1,{...detail,px:.7}),.7);
});

test('Gentle survives idle frames, short attack cuts, explicit unit focus and a return to the board',()=>{
 for(const [width,height,ratio] of [[390,844,2.35],[844,390,2.35],[1440,900,2],[2048,1366,1]]){
  const track=focusTrack(),opts={...options,width,height,mode:'gentle'};
  const idle=track(base,{...opts,clip:null}).focusBand;
  const peak=track(view,opts).focusBand;
  const pixels=band=>aperture(band.radius,{px:ratio,detailed:true,mode:'auto'},width<900,band.wide);
  assert.ok(idle.wide&&pixels(idle)>3&&pixels(idle)<=6.6);
  assert.ok(!peak.wide&&pixels(peak)>pixels(idle));
  for(const magnification of [1,1.21,1.5,1.6,1.62,1.73,1.9,2.3]){
   const v=track({...base,span:base.span/magnification},opts);
   assert.ok(v.focusBand.radius>0.5);
   if(magnification<=1.6)assert.ok(v.focusBand.wide);
   else for(const p of [points.A,points.B])assert.ok(offset(groundPoint(p,v),v.focusBand.plane)<-.7);
  }
  assert.deepEqual(track(base,{...opts,clip:null}).focusBand,idle);
  for(const mode of ['action','sharp'])assert.equal(track(base,{...opts,clip:null,mode}).focusBand,null);
  const inspect={...opts,clip:null,locked:'A',zoom:2.45,base:view};
  assert.ok(track(view,inspect).focusBand.radius>0);
  for(const block of [{locked:'Z'},{locked:null,selected:'A'},{reduce:true},{mode:'sharp'},{approach:true}])
   assert.equal(track(view,{...inspect,...block}).focusBand,null);
 }
});

test('Without a directed shot, a silent interruption cannot start a new close-up',()=>{
 const track=focusTrack();
 const first=track(view,{...options,auto:true});
 const event={kind:'interrupt',actor:'mara',from:'D',to:'D',hits:[]};
 const reaction=track({...view},{...options,auto:true,clip:{event,progress:.1}});
 assert.ok(first.focusBand);
 assert.deepEqual(reaction,{...view,focusBand:null});
 assert.deepEqual(track(view,{...options,auto:true,clip:{event,progress:.9}}),reaction);
});

test('The Auto lens follows the camera across quiet clips, inter-order holds, guards and interruptions',()=>{
 for(const phone of [true,false])for(const mode of ['gentle','action']){
  const director=battleFocus(),track=focusTrack();
  const width=phone?390:1540,height=phone?844:940;
  const from='A',to='D',strike={actor:'ivo',kind:'strike',from,to};
  let time=0;
  function sample(event,progress=1,extra={}){
   const camera=director.follow(base,{width,height,phone,units:state.units,point:board.point,
    auto:true,event,time:time+=.1,progress,...extra});
   return track(camera,{...options,width,height,mode,clip:event?{event,progress}:null,
    tracking:director.live,auto:true,...extra});
  }
  const idle=sample(null);
  sample(strike,0);
  const contact=sample(strike,.48);
  assert.ok(contact.focusBand&&!contact.focusBand.wide);
  for(const event of [strike,null,{kind:'tide'},{kind:'weather'},{kind:'interrupt',hits:[]},
    {kind:'recovery'},null,null]){
   assert.deepEqual(sample(event),contact);
  }
  const parry=sample({kind:'guard',actor:'mara',from:to,to});
  assert.ok(parry.focusBand);
  assert.deepEqual(sample(null),parry);
  for(const extra of [{mode:'sharp'},{reduce:true},{approach:true}]){
   sample(strike);
   assert.equal(sample(null,1,extra).focusBand,null);
   assert.equal(sample(null).focusBand,null);
  }
  sample(strike);
  director.interrupt(time);
  assert.deepEqual(sample(null),idle);
 }
});

test('Gentle crosses between sharp subjects and the wide rim once on each side of a manual attack',()=>{
 const track=focusTrack(),opts={...options,width:1900,height:1366,mode:'gentle',manual:true,tracking:false};
 let last=1,turns=0;
 for(let i=0;i<=160;i++){
  const t=i/160,clip={event:arrow,progress:t};
  const shot=manualBeat(base,points.A,points.B,t,-.5,1900/1366);
  const frame=track(shot,{...opts,clip});
  const band=frame.focusBand;
  assert.ok(band&&band.radius>=6.6-1e-8);
  const rim=band.wide?1:band.rim||0;
  if(i<40)assert.ok(rim<=last+1e-8);
  if(i>120)assert.ok(rim>=last-1e-8);
  if((last<.5)!==(rim<.5))turns++;
  if(rim>0&&rim<1){
   near(band.rimRadius,6.6);
   assert.equal(band.guards.length,state.units.length*3);
  }
  last=rim;
 }
 assert.equal(turns,2);assert.equal(last,1);
});

test('A run into a strike holds its last depth through the pause and pulls focus once before contact',()=>{
 const move={actor:'ivo',kind:'move',from:'D',to:'A',path:['D','A']};
 const opts={...options,mode:'gentle',tracking:true,auto:true};
 const track=focusTrack();
 const frame=(event,progress,v=view)=>track(v,{...opts,clip:event?{event,progress}:null}).focusBand;
 const step=frame(move,1);
 assert.deepEqual(frame(null),step);
 const start=frame(arrow,0);
 assert.notDeepEqual(start.plane,step.plane);
 assert.deepEqual(start.prior,step.plane);near(start.hold,1);
 let previous=1;
 for(let i=1;i<=21;i++){
  const band=frame(arrow,i/100);
  near(band.radius,step.radius);
  assert.deepEqual(band.plane,start.plane);
  assert.ok((band.hold||0)<previous);
  previous=band.hold||0;
 }
 assert.equal(previous,0);
 const contact=frame(arrow,.46);
 assert.equal(contact.prior,undefined);
 assert.deepEqual(frame(null),contact);
 // A cut to a remote group must never inherit the previous group's blur.
 const cut=frame(move,0,{...view,look:[6,2,-4]});
 assert.equal(cut.prior,undefined);
});

test('Manual attacks ease in and out even when the player already zoomed past the close-up threshold',()=>{
 for(const mode of ['gentle','action']){
  const opts={...options,mode,manual:true,base:view,zoom:2.6,tracking:false};
  const sample=(progress,locked)=>{
   const beat=manualBeat(view,points.A,points.B,progress,-.5,1.6);
   return lensView(beat,{...opts,locked,clip:{event:arrow,progress}}).focusBand;
  };
  assert.equal(sample(0),null);
  assert.equal(sample(1),null);
  assert.ok(sample(.09).radius<sample(.23).radius);
  near(sample(.09).radius,sample(.91).radius);
  const impact=sample(.47);
  assert.ok(impact.radius>0);
  assert.equal(impact.prior,undefined);
  if(mode==='gentle'){
   const still=lensView(view,{...opts,locked:'D',clip:null}).focusBand;
   for(const t of [0,1]){
    const edge=sample(t,'D');
    near(edge.radius,still.radius);
    near(edge.hold,1);assert.deepEqual(edge.prior,still.plane);
   }
  }
 }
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
 storage.set('fallow.v3.lens','diorama');
 storage.set('fallow.v2.preferences','older game');
 for(const edition of ['1','2','v2']){
  const q=setup({edition});
  assert.equal(q.lens,null);assert.equal(q.host.children.length,0);assert.deepEqual(q.cam,{zoom:1});
 }
 const p=setup();
 assert.equal(p.host.children.length,1);assert.equal(p.button.type,'button');
 assert.equal(p.button.dataset.do,undefined);
 assert.match(p.button['aria-label'],/Lens Gentle.*heroes and targets.*Action/);
 for(const key of [' ','Enter'])assert.equal(keyOrder({key,target:{closest:q=>q.includes('button')}},{pending:true}),null);
 p.click();assert.equal(p.lens.mode,'action');
 p.cam.zoom=2;
 p.click();assert.equal(p.lens.mode,'sharp');
 assert.deepEqual(p.cam,{zoom:2});assert.deepEqual(p.refits,[]);
 assert.equal(p.draws,2);assert.match(p.button['aria-label'],/Lens Sharp.*Gentle/);
 const standalone=setup({campaign:false,reduce:true});
 assert.equal(standalone.lens.mode,'sharp');assert.deepEqual(standalone.cam,{zoom:1});
 standalone.click();assert.equal(standalone.lens.mode,'gentle');
 standalone.click();assert.equal(standalone.lens.mode,'action');
 assert.deepEqual(standalone.refits,[]);
 assert.equal(standalone.lens.frame(view,options).focusBand,null);
 assert.match(standalone.button.title,/Lens Action.*Sharp/);
 assert.equal(storage.get('fallow.v2.preferences'),'older game');
 assert.equal(storage.get('fallow.v3.lens.resume'),'action');
 assert.equal(storage.size,3);
});

test('Blocked storage and capture mode still allow deterministic camera changes',t=>{
 const {setup,store}=controls(t);
 assert.equal(storeLens('unknown'),false);
 assert.equal(nextLens('unknown'),'gentle');
 assert.equal(storeLens('action'),true);
 store.getItem=store.setItem=()=>{throw new Error('denied')};
 const p=setup({capture:true});
 assert.equal(p.lens.mode,'gentle');
 p.click();assert.equal(p.lens.mode,'action');
 p.click();assert.deepEqual(p.cam,{zoom:1});
 assert.match(p.button.title,/this page only/);
 assert.equal(p.lens.mode,'sharp');
 assert.equal(readLens(),'sharp');
 assert.equal(storeLens('action'),false);assert.equal(readLens(),'action');
});
