import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeDirector,fit,slowMotion,arrival,dwell} from './dist/v4/ui/cinematic-camera.mjs';
import {point} from './dist/v2/edition.mjs';
import {focusTrack} from './dist/v4/scene/focus.mjs';

// Real squares on the Glassfen court, which a walk's clock also reads.
const base={look:[0,0,0],span:16,yaw:-.367,pitch:.376};
const unit=(id,at,side,hp=10)=>({id,at,side,hp,max:10});
const state={active:'mara',units:[unit('mara','D9','hero'),unit('mire','H9','enemy')]};
const strike=(hit={})=>({kind:'strike',actor:'mara',from:'D9',to:'H9',
 hits:[{id:'mire',at:'H9',to:'H9',damage:6,...hit}]});
const options=extra=>({base,state,point,time:0,width:1280,height:720,reduce:false,...extra});

// Screen position in the renderer's orthographic axes, from -.5 to .5.
function screen(view,p,aspect=1280/720){
 const [x,y,z]=p.map((v,i)=>v-view.look[i]),{yaw,pitch,span}=view;
 const across=x*Math.cos(yaw)-z*Math.sin(yaw);
 const up=y*Math.cos(pitch)-(x*Math.sin(yaw)+z*Math.cos(yaw))*Math.sin(pitch);
 return [across/span,up*aspect/span];
}
// A standing figure's chest above a square.
const chest=id=>[point(id)[0],point(id)[1]+.9,point(id)[2]];
const framed=(view,p,aspect)=>screen(view,p,aspect).every(v=>Math.abs(v)<.5);

// Run a clip at 30 frames a second, as the battle loop would.
function play(event,extra={}){
 const director=makeDirector(),shots=[];
 for(let i=0;i<=60;i++)shots.push(director.frame(options({
  clip:{event,progress:i/60},time:i/30,...extra
 })));
 return shots;
}

test('Fitting keeps both ends of a long shot inside a wide or a tall screen',()=>{
 for(const aspect of [1280/720,390/844]){
  const view=fit([{feet:[-4,0,1]},{feet:[5,.6,-2]}],.4,.3,aspect);
  for(const p of [[-4,0,1],[-4,1.7,1],[5,.6,-2],[5,2.3,-2]])assert.ok(framed(view,p,aspect),aspect+' '+p);
 }
});

const pose=v=>[...v.look,v.span,v.yaw,v.pitch];

// Frames at 30 a second after the opening move, with a director kept running.
function film(){
 const director=makeDirector();
 let time=0;
 const step=(clip,extra={})=>director.frame(options({clip,time:time+=1/30,...extra}));
 const run=(event,frames=60)=>Array.from({length:frames+1},(_,i)=>step(event&&{event,progress:i/frames}));
 return {step,run};
}

test('The film opens wide, then glides in on the attacker and the target',()=>{
 const {run}=film(),first=strike();
 const shots=run(first,Math.ceil(arrival*30)+1),settled=shots.at(-1);
 assert.ok(shots[0].span>base.span*.95,'starts on the whole court');
 assert.ok(framed(settled,chest('D9'))&&framed(settled,chest('H9')));
 assert.ok(settled.span<base.span*.7,'closer than the tactical view');
 assert.ok(settled.pitch<base.pitch,'lower than the tactical view');
 for(const s of shots)assert.ok(pose(s).every(Number.isFinite));
});

test('An early action turns the opening glide toward it without a cut',()=>{
 const {step,run}=film();
 const shots=run(null,12);
 const far={kind:'move',actor:'mire',from:'B3',to:'B4',path:['B3','B4'],hits:[]};
 for(let i=0;i<=Math.ceil(arrival*30);i++)shots.push(step({event:far,progress:Math.min(1,i/60)}));
 for(let i=1;i<shots.length;i++){
  assert.ok(Math.abs(shots[i].span-shots[i-1].span)<.6,'no jump in width at frame '+i);
  assert.ok(Math.abs(shots[i].yaw-shots[i-1].yaw)<.05,'no jump in bearing at frame '+i);
 }
 assert.ok(framed(shots.at(-1),chest('B3'))&&framed(shots.at(-1),chest('B4')));
});

test('A held shot only creeps in: same aim, same bearing, never wider',()=>{
 const {run}=film(),first=strike();
 run(first,120);
 const held=run(null,120);
 for(let i=1;i<held.length;i++){
  assert.deepEqual(held[i].look,held[0].look);
  assert.equal(held[i].yaw,held[0].yaw);
  assert.ok(held[i].span<=held[i-1].span);
 }
 assert.ok(held.at(-1).span>held[0].span*.9,'a gentle push');
});

test('A new angle arrives as a cut, and not while a young shot still holds the action',()=>{
 const far=strike(),back={kind:'move',actor:'mire',from:'B3',to:'B4',path:['B3','B4'],hits:[]};
 const late=film();
 const before=late.run(far,Math.ceil((arrival+dwell)*30)).at(-1);
 const after=late.step({event:back,progress:0});
 assert.ok(Math.abs(after.yaw-before.yaw)>.2,'a different bearing on the very next frame');
 assert.ok(framed(after,chest('B3'))&&framed(after,chest('B4')));
 const young=film();
 const start=young.run(far,15).at(-1);
 const again=young.step({event:strike(),progress:0});
 assert.ok(Math.abs(again.yaw-start.yaw)<.01,'no cut for an action already on screen');
});

test('A killing blow cuts in close on the fallen at contact',()=>{
 const {run,step}=film(),fatal=strike({dead:true});
 run(null,150);
 const wide=step({event:fatal,progress:.3}),close=step({event:fatal,progress:.5});
 assert.ok(close.span<wide.span*.85);
 assert.ok(framed(close,chest('H9')));
});

test('A walk is framed whole, so the runner crosses a still picture',()=>{
 const path=['D9','E9','F9','G9'];
 const shots=play({kind:'move',actor:'mara',from:'D9',to:'G9',path,hits:[]});
 for(const at of path)assert.ok(framed(shots.at(-1),chest(at)));
});

test('Figures at the extremes stand clear of the film bars',()=>{
 const view=fit([{feet:[0,0,-6]},{feet:[0,0,6]}],0,.34,1280/720,{height:4.4,width:5,pad:.8});
 for(const p of [[0,0,-6],[0,1.76,-6],[0,0,6],[0,1.76,6]])assert.ok(Math.abs(screen(view,p)[1])<.37,''+p);
});

test('Only a killing blow slows down, and only after contact',()=>{
 const fatal=strike({dead:true});
 assert.equal(slowMotion({event:strike(),progress:.55}),1);
 assert.equal(slowMotion({event:fatal,progress:.3}),1);
 assert.ok(slowMotion({event:fatal,progress:.55})<.5);
 assert.equal(slowMotion({event:fatal,progress:.9}),1);
});

test('Reduced motion holds the wide view and composed shots are left alone',()=>{
 for(const s of play(strike(),{reduce:true}))assert.equal(s,base);
 const authored={look:[1,2,3],span:9,yaw:.2,pitch:.4};
 for(const s of play(strike(),{authored}))assert.equal(s,authored);
});

test('The curtain call circles the winning company once and comes to rest',()=>{
 const director=makeDirector();
 const done={...state,result:'win',units:[unit('mara','D9','hero'),unit('mire','H9','enemy',0)]};
 const at=time=>director.frame(options({state:done,clip:null,time}));
 const shots=Array.from({length:241},(_,i)=>at(i/30));
 assert.ok(framed(shots.at(-1),chest('D9')));
 assert.ok(shots.at(-1).yaw-shots[120].yaw>.05,'still turning midway');
 assert.deepEqual(pose(at(11)),pose(at(14)));
});

test('The Gentle lens holds its subjects while the film holds its shot',()=>{
 const tiles={D9:[-2,.4,1],H9:[2,.4,1]},board={cell:id=>tiles[id],point:id=>tiles[id]};
 const film={look:[0,1,0],span:6,yaw:-.367,pitch:.336};
 const track=focusTrack(),opts={board,state,base:{...film,span:22},zoom:1,cinema:true,
  mode:'gentle',width:1280,height:720,tracking:true};
 const lit=track(film,{...opts,clip:{event:strike(),progress:.5}}).focusBand;
 assert.ok(lit.radius>0);
 // Between orders, and through a silent beat, the focus must not jump wide.
 for(const clip of [null,{event:{kind:'weather'},progress:.5},null])
  assert.deepEqual(track(film,{...opts,clip}).focusBand,lit);
 // Both battle controllers have to ask the lens to hold on during the film.
 const read=file=>readFileSync(new URL('./dist/'+file,import.meta.url),'utf8');
 assert.match(read('v2/play.mjs'),/tracking:!!film\|\|follow&&focus\.live,/);
 assert.match(read('lantern/battle.mjs'),/\{base:film\.base,zoom:1,cinema:true,tracking:true,/);
});

test('The film hides the console shading, which otherwise comes and goes with each order',()=>{
 const css=readFileSync(new URL('./dist/v4/ui/cinematic.css',import.meta.url),'utf8');
 assert.match(css,/#play\.cinematic::before,#play\.cinematic::after\{display:none!important\}/);
});
