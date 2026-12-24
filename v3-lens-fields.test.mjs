import test from 'node:test';
import assert from 'node:assert/strict';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {board as fen,rules as glass} from './dist/v3/glassfen/field.mjs';
import {board as varda,ids as cityIds} from './dist/varda/maps.mjs';
import {rules as city} from './dist/varda/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules as late} from './dist/lantern/combat.mjs';
import {ids,villageIds} from './dist/lantern/maps.mjs';
import {finalIds} from './dist/lantern/finale-maps.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {registerHooks} from 'node:module';
import {groundPoint,lensView,focusTrack} from './dist/v3/lens/camera.mjs';
import {battleFocus} from './dist/v2/action-camera.mjs';
import {screenPoint} from './dist/v2/framing.mjs';
import * as choir from './dist/v2/board.mjs';
import * as shrine from './dist/v2/rules.mjs';
function *roads(){
 yield ['choir',choir,shrine];
 yield ['glassfen',fen,glass,freshCompany()];
 for(const id of campaignIds){
  const b=campaignBoard(id);yield [id,b,initiative(b.boss?bossRules(b):roadRules(b)),freshCompany()];
 }
 for(const id of cityIds){
  const b=varda(id);yield [id,b,city(b)];
 }
 for(const id of [...ids,...villageIds,...finalIds]){
  const b=survey(id);yield [id,b,late(b)];
 }
}

// Exercise both sides of the optical shelf with real unit, seat, terrace
// and elevation data. A deliberately long synthetic strike makes a poor
// tracking shot easy to reproduce without relying on a particular AI.
const base={look:[-.4,1.3,1.2],pitch:.45,yaw:-.367,span:27};
function distance(feet,view){
 const [x,z]=groundPoint(feet,view),{plane:[r,f,mid,half]}=view.focusBand;
 return Math.abs(x*r+z*f-mid)-half;
}
test('Lens keeps every standing figure readable on each campaign board, the Choir and portable Glassfen',()=>{
 for(const [id,board,rules,party] of roads()){
  const state=rules.start(party),before=structuredClone(state);
  for(const [width,height] of [[1440,840],[390,844],[844,390]]){
   const o={board,state,width,height,base};
   assert.equal(lensView(base,o).focusBand,null);
   // Use the actual per-frame tracker. A direct lensView test missed
   // the early return that used to erase every idle board's aperture.
   const track=focusTrack();
   const full=track(base,{...o,mode:'gentle'});
   assert.deepEqual(full,lensView(base,{...o,mode:'gentle'}));
   assert.equal(full.pitch,base.pitch,id);
   const standing=state.units.filter(u=>u.hp&&!u.safe&&!u.yielded&&board.cell(u.at));
   assert.ok(full.focusBand?.wide,id);
   assert.equal(full.focusBand.guards.length,standing.length*3,id);
   assert.ok(full.focusBand.guards.every(Number.isFinite),id);
   assert.ok(full.focusBand.radius<=6.6,id);
   for(const u of state.units)if(u.hp&&!u.safe&&!u.yielded){
    const inspection={...base,look:board.point(u.at),span:base.span/3};
    const v=lensView(inspection,{...o,mode:'diorama',zoom:3,locked:u.at});
    assert.deepEqual(v,{...inspection,focusBand:null},id+' · '+u.id);
    const framed=track(inspection,{...o,mode:'gentle',base:inspection,zoom:3,locked:u.at});
    assert.ok(framed.focusBand?.radius>2,id+' · '+u.id);
    assert.ok(distance(board.point(u.at),framed)<-.7,id+' · '+u.id);
    for(const mode of ['action','sharp'])assert.equal(track(inspection,{...o,mode,base:inspection,zoom:3,locked:u.at}).focusBand,null,id);
    assert.equal(track(inspection,{...o,mode:'gentle',base:inspection,zoom:3}).focusBand,null,id);
    assert.deepEqual(track(base,{...o,mode:'gentle'}),full,id);
   }
  }
  assert.deepEqual(state,before,id);
 }
});

test('Forced movement, arrows and multi-hit orders keep all participants within the depth plane',()=>{
 for(const [id,board,rules,party] of roads()){
  const state=rules.start(party),units=state.units;
  const hero=units.find(u=>u.id===state.active);
  const from=hero.at,source=board.point(from);
  const extent=u=>Math.hypot(...board.point(u.at).map((x,i)=>x-source[i]));
  const [foe,other]=units.filter(u=>u.side==='enemy'&&u.hp).sort((a,b)=>extent(b)-extent(a));
  const to=foe.at,landing=board.cell(to).edges[0]||to;
  const hits=[{id:foe.id,at:to,to:landing}];
  if(other)hits.push({id:other.id,at:other.at});
  const event={actor:hero.id,kind:'volley',from,to,hits},clip={event,progress:.58};
  const subject=[from,to,landing,other?.at].filter(Boolean).map(board.point);
  for(const [width,height] of [[1440,840],[390,844],[844,390]]){
   const phone=height>width||height<500;
   const args={width,height,base,board,state,auto:true,cinema:true,mode:'action'};
   const shot=battleFocus().follow(base,{event,point:board.point,phone,units,progress:.58,time:2,
    width,height,surfaces:board.cells,auto:true});
   const track=focusTrack(),v=track(shot,{...args,clip});
   assert.deepEqual(v.look,shot.look,id);
   assert.equal(v.span,shot.span,id);
   if(base.span/v.span<=1.6)assert.equal(v.focusBand,null,id);
   else for(const point of subject)assert.ok(distance(point,v)<-.71,id);
   const detail=track({...shot,span:base.span/2.5},{...args,clip});
   for(const point of subject)assert.ok(distance(point,detail)<-.71,id);
   const pause=track(shot,{...args,clip:null});
   assert.deepEqual(pause,{...shot,focusBand:null},id);
   if(phone)continue;
   const target=board.point(to);
   const tight={...base,look:[target[0],target[1]+1,target[2]],span:6.84,pitch:.31};
   const manual={...args,mode:'action',auto:false,manual:true,clip};
   const fitted=lensView(tight,manual);
   for(const p of subject)for(const y of [0,1.38]){
    const [x0,y0]=screenPoint([p[0],p[1]+y,p[2]],fitted,width,height);
    assert.ok(x0>24&&x0<width-24&&y0>88&&y0<height-34,id);
   }
   for(const progress of [0,1]){
    const end=lensView(base,{...manual,clip:{event,progress}});
    assert.deepEqual(end,{...base,focusBand:null},id);
   }
  }
 }
});

// The game binds the board and the lens settings on first import. Give
// each simulated page its own imports instead of reusing the Choir frame.
async function lateCamera(id,hard,version){
 const dataset={campaign:'true',edition:'v3',encounter:'lantern',heroic:String(hard)};
 if(version==='v4')dataset.illumination='v4';
 globalThis.document={documentElement:{dataset}};
 globalThis.location=new URL('https://crown.invalid/'+version+'/lantern/?v=3&screen=battle&battle='+id);
 const page='?'+new URLSearchParams({version,id,hard});
 const url=(path,search=page)=>new URL('./dist/'+path+'.mjs'+search,import.meta.url).href;
 const lens=url('lantern/lens'),framing=url('v2/framing'),edition=url('v2/edition');
 const controls=url('v3/lens/controls','?'+version);
 const hooks=registerHooks({resolve(spec,ctx,next){
  if(ctx.parentURL===lens&&spec==='../v2/framing.mjs')return next(framing,ctx);
  if(ctx.parentURL===framing&&spec==='./edition.mjs')return next(edition,ctx);
  if(ctx.parentURL===controls&&spec==='./settings.mjs')return next(url('v3/lens/settings','?'+version),ctx);
  return next(spec,ctx);
 }});
 try{
  const {makeLens}=await import(lens);
  const {model}=await import(framing);
  const {board,rules:game}=await import(edition);
  const {makeOptics}=await import(controls);
  assert.equal(board.id,id);
  assert.equal(!!board.heroic,hard);
  if(version==='v4')assert.equal(model.id,id);
  return {board,game,model,makeLens,makeOptics};
 }finally{hooks.deregister()}
}

test('V3 and V4 hold focus between real orders in late acts, including the four Heroic endings. V4 Auto stays sharp',async t=>{
 const store=new Map();
 for(const key of ['document','location','localStorage']){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value:undefined,writable:true,configurable:true});
  t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key]);
 }
 globalThis.localStorage={getItem:key=>store.get(key)??null};
 const standard=[...ids,...villageIds,...finalIds];
 const heroic=['quarry','rimeway','stormlift','daybreak'];
 for(const hard of [false,true])for(const id of hard?heroic:standard)for(const version of ['v3','v4']){
  const {board,game,model,makeLens,makeOptics}=await lateCamera(id,hard,version);
  const world={};
  const label=(hard?'Heroic ':'')+id;
  const shots=[];
  for(const [width,height] of [[390,844],[844,390],[1440,900]])for(const auto of [true,false])for(const mode of ['gentle','action']){
   const ui={cinema:true,edition:3,auto};
   const lens=makeLens(world,board,ui);
   store.set(version==='v4'?'fallow.v4.focus':'fallow.v3.lens',mode);
   const optics=makeOptics(lens.cam,ui,()=>{},{refit:lens.refit});
   assert.equal(optics.mode,mode);
   if(version==='v4')assert.equal(lens.cam.tilt,1);
   lens.resize([width,height],{});
   let count=0,previous;
   shots.push((state,clip)=>{
    const time=count++/60;
    const pose=lens.sample(state,clip,time,time*1000);
    const view=optics.frame(pose,{board,model,state,world,clip,base:lens.tactical,width,height,
     tracking:lens.tracking,manual:lens.manual,locked:lens.locked});
    const name=[version,label,width,auto?'Auto':'Manual',mode,clip?.event.kind||'pause'].join(' · ');
    // V4's Auto battle keeps every distance sharp, however close the shot.
    const {focusBand:band}=view;
    // Behind a following camera the V4 Action lens clears between orders.
    const paced=version==='v4'&&mode==='action'&&lens.tracking;
    const e=clip?.event;
    const silent=['tide','interrupt','weather','recovery'].includes(e?.kind)&&!e.hits?.length&&!e.damage?.length;
    if(version==='v4'&&auto)assert.equal(band,null,name);
    else if(paced&&(!clip?.progress||silent||/move$/.test(e.kind)))assert.equal(band,null,name);
    else if(lens.tactical.span/view.span>1.65){
     assert.ok(band&&!band.wide&&band.radius>0,name);
     if(!clip&&lens.tracking&&previous){
      assert.deepEqual(band.plane,previous.focusBand.plane,name);
      assert.equal(band.radius,previous.focusBand.radius,name);
     }
    }
    previous=view;
   });
  }
  let state=game.start({training:freshCompany()});
  for(let i=0;i<110&&!state.result;i++){
   const order=nextOrder(state,game);
   assert.ok(order,label);
   const result=game.apply(state,order.order,order.to);
   assert.ok(result.ok,label);
   for(const event of result.events){
    for(const progress of [0,.21,.47,.99])for(const draw of shots)draw(state,{event,progress});
    state=event.frame;
   }
   state=result.state;
   for(const draw of shots)draw(state,null);
  }
  assert.equal(state.result,'win',label);
 }
});
