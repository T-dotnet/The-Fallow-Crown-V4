import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Worker,isMainThread} from 'node:worker_threads';
import {createProfile} from './dist/shrine/jobs.mjs';
import {sky} from './dist/shrine/weather.mjs';

// Each route installs its board once, at module load. Give the basilica a
// separate module graph, as it has when navigating there from Glassfen.
if(isMainThread){
 test('A close shot keeps its subject in frame while the lens pushes in and pulls back',async()=>{
  const {frame,blendShot,shotPulse}=await import('./dist/shrine/director.mjs');
  const wide=frame([0,0,0],20,0,.32),shot=frame([9,0,0],2.5,0,.32);
  const e={kind:'strike',defeated:[]};
  for(let i=0;i<=120;i++){
   const k=shotPulse(e,i/120,false),v=blendShot(wide,shot,k,e);
   const x=(shot.look[0]-v.look[0])/v.span;
   assert.ok(Math.abs(x-.45*(1-k))<1e-9,'Subject moved away from centre during zoom');
   if(i===0||i===120)assert.equal(v,wide);
  }
  assert.equal(shotPulse(e,.46,false),1);
  for(const kind of ['burn','poison','renew','guard']){
   const tick={kind,defeated:[]};
   assert.ok(shotPulse(tick,.5,false)<.12,'Brief status effect forced a close-up');
   assert.equal(shotPulse(tick,.5,true),1,'Explicit capture should keep full framing');
  }
 });
 test('The Glassfen camera and grid track the recruited party',()=>exercise(false));
 test('The Bell camera and grid distinguish recruits from stone body parts',async()=>{
  await new Promise((resolve,reject)=>{
   const other=new Worker(new URL(import.meta.url));
   other.once('error',reject);
   other.once('exit',code=>code===0?resolve():reject(new Error('Bell camera checks failed')));
  });
 });
}else{
 globalThis.location={search:'?battle=bell'};
 await exercise(true);
}

async function exercise(boss){
 const {start,issue,targets,preview}=await import(boss?'./dist/shrine/boss-rules.mjs':'./dist/shrine/rules.mjs');
 const {cell,bell}=await import('./dist/shrine/board.mjs');
 const {headings,people,direction,samplePose,timeFor,tide,frame,place,cinematic}=await import('./dist/shrine/director.mjs');
 const {bellScene}=await import('./dist/shrine/bell-director.mjs');
 const {createGrid}=await import('./dist/shrine/grid.mjs');
 const {group}=await import('./dist/shrine/forge.mjs');
 assert.equal(bell,boss);
 const party=(...ids)=>start({...createProfile(),party:ids});
 const s=party('archer','mage'),heads=headings(),legacy={mara:heads.mara};
 const giant=boss?{anchor(id){
  const marks={hammer:[-3,1.66,0],censer:[3,1.68,0],heart:[0,2.4,-1],halo:[0,5.6,-2],face:[0,4.7,-2]};
  assert.ok(marks[id],'An ally was interpreted as a part of the Queen: '+id);
  return marks[id];
 }}:null;
 for(const id of ['guard','archer','healer','mage'])assert.ok(Number.isFinite(heads[id]));
 for(let turn=1;turn<=30;turn++){
  const state={...s,turn};
  assert.equal(tide(state),sky(state).storm?(boss?.451:.335):0);
 }
 const route=issue(s,'move-archer','C6');
 const move=route.events[0],arrive=samplePose(s,move,1,legacy);
 const {tactical,resetView}=await import('./dist/shrine/director.mjs');
 const {bellView}=await import('./dist/shrine/bell-director.mjs');
 const cam={...resetView(1280,720),zoom:2.65,pan:[.5,.2,-.27]};
 const tacticalAt=at=>(boss?bellView:tactical)(cam,1280,720,{bottom:130},at);
 const first=tacticalAt(move.from),last=tacticalAt(move.to);
 for(const power of [0,1]){
  const args=[first,s,move,arrive,1,16/9,power,false];
  const v=boss?bellScene(giant,...args):cinematic(...args);
  assert.ok(Math.hypot(...v.look.map((x,i)=>x-last.look[i]))<1e-8,
   'Camera must settle on the archer before handing control back');
  for(const key of ['span','yaw','pitch'])assert.equal(v[key],last[key]);
 }
 assert.deepEqual(arrive.archer.pos,place(s,'C6'));
 assert.ok(Math.abs(Math.cos(arrive.archer.yaw)-Math.cos(direction(move,heads).archer))<1e-6);
 assert.deepEqual(arrive.mara.pos,place(s,s.at));
 const attack=issue(route.state,'art-archer',boss?'C4':'D3').events[0];
 const support=party('guard','healer');
 const ward=issue(support,'art-guard',support.at).events[0];
 assert.equal(timeFor(ward),5.1);
 assert.equal(timeFor({...ward,actor:'mara'}),2.18);
 support.allies[0].hp-=7;
 const heal=issue(support,'art-healer',support.allies[0].at).events[0];
 const wide=frame([0,2,0],13,-.31,.45);
 function shot(state,event,t,ratio,power=1){
  const poses=samplePose(state,event,t,legacy);
  for(const person of people(state)){
   const pose=poses[person.id];
   assert.ok([...pose.pos,pose.yaw].every(Number.isFinite));
  }
  const args=[wide,state,event,poses,t,ratio,power,true];
  const view=boss?bellScene(giant,...args):cinematic(...args);
  assert.ok([...view.look,view.yaw,view.pitch,view.span].every(Number.isFinite));
  return view;
 }
 for(const ratio of [.46,2.16]){
  for(const [state,event] of [[s,move],[route.state,attack],[support,heal],[support,ward]]){
   for(const t of [0,.121,.31,.405,.46,.53,.74,1])shot(state,event,t,ratio);
   assert.equal(shot(state,event,.45,ratio,0),wide);
  }
  const camera=shot(support,heal,.57,ratio);
  const target=cell(heal.to);
  assert.ok(Math.hypot(camera.look[0]-target.x,camera.look[2]-target.z)<.55,'Camera missed the recipient');
  if(boss){
   const impact=shot(route.state,attack,.47,ratio);
   assert.ok(Math.hypot(...impact.look.map((n,i)=>n-giant.anchor('hammer')[i]))<.16);
  }
 }
 const project=([x,y,z])=>[500+x*100,400+z*80-y*60,-z];
 const art={hidden:group(),gl:{domElement:{clientWidth:1000}},project};
 const grid=createGrid(art);
 const mode='move-archer',vm={s,mode,choices:targets(s,mode),review:preview(s,mode,'C6')};
 grid.update(vm,1);
 const [tiles,path]=art.hidden.children;
 assert.ok(path.visible&&path.geometry.drawRange.count>0);
 function tag(id){
  const {x,z}=cell(id),{position,mark}=tiles.geometry.attributes;
  for(let i=0;i<tiles.geometry.drawRange.count;i+=6){
   if(position.getX(i)===x-.5&&position.getZ(i)===z-.5)return mark.getX(i);
  }
 }
 assert.equal(tag(s.allies[0].at),4);
 assert.notEqual(tag(s.at),4);
 grid.update({s:support,mode:'art-healer',choices:targets(support,'art-healer')},2);
 assert.equal(tag(support.allies[1].at),4);
 assert.equal(tag(support.allies[0].at),1);
 for(const a of s.allies){
  const p=place(s,a.at);p[1]+=.75;
  const [x,y]=project(p);
  assert.equal(grid.pick({s},x,y,{pitch:Math.asin(.8),yaw:0,span:10},true,giant).actor,a.id);
 }
 if(boss){
  const [x,y]=project(giant.anchor('hammer'));
  assert.equal(grid.pick({s},x,y,{pitch:Math.asin(.8),yaw:0,span:10},true,giant).part,'hammer');
  const current=party('archer','mage');
  current.turn=4;current.allies[0].at='F4';current.allies[1].at='G5';
  const bolt=issue(current,'lightning','F5').events[0];
  assert.ok(bolt.hits.includes('archer')&&bolt.hits.includes('mage'));
  shot(current,bolt,.46,1.7);
 }
}
