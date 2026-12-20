import test from 'node:test';
import assert from 'node:assert/strict';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {makeMarks} from './dist/lantern/marks.mjs';

function field(t,id,heroic=false){
 const board=survey(id,heroic),game=rules(board),state=game.start({weatherVersion:1});
 const previous=globalThis.document,pool=[],writes=[];
 const track=obj=>new Proxy(obj,{set(target,key,value){
  writes.push(key);target[key]=value;return true;
 }});
 globalThis.document={createElement:tag=>track({
  tag,hidden:false,dataset:track({}),style:track({setProperty(k,v){this[k]=v}}),
  setAttribute(k,v){this[k]=v}
 })};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
 const view={pan:0,lift:0};
 const world={art:{
  project:([x,y,z])=>[500+(x-z*.3)*55+view.pan,302+(z-y)*30],
  camera:{left:-10,right:10}
 },cast:{}};
 if(heroic)world.cast.lord={anchor(key){
  const c=board.cell(board.spawn[key]);
  return [c.x,c.y+1.2+view.lift,c.z];
 }};
 const marks=makeMarks({append:el=>pool.push(el)},board,game,world);
 const ui={mode:'move'};
 const frame=(clip=null)=>{
  writes.length=0;
  marks(state,ui,clip,[1000,780],{top:80,right:0,bottom:130});
  return writes.slice();
 };
 frame();
 return {state,pool,ui,view,frame};
}

test('Idle unit and objective markers do not rewrite the DOM or hide focused buttons',t=>{
 const {state,pool,ui,view,frame}=field(t,'rimeway');
 const actor=state.units[0],label=pool.find(x=>x.dataset.key===actor.at);
 assert.ok(label&&!label.hidden);
 assert.ok(pool.some(x=>x.className==='site beacon'));
 assert.deepEqual(frame(),[]);
 const position=label.style.transform;
 view.pan=23.5;
 assert.ok(!frame().includes('hidden'));
 assert.notEqual(label.style.transform,position);
 actor.hp--;
 assert.ok(frame().includes('innerHTML'));
 assert.equal(label['aria-label'],label.title);
 assert.ok(label.title.includes(actor.hp+' / '+actor.max));
 assert.deepEqual(frame(),[]);
 ui.open=true;frame();
 assert.ok(pool.every(x=>x.hidden));
 assert.deepEqual(frame(),[]);
 ui.open=false;frame();
 assert.ok(!label.hidden);
 assert.deepEqual(frame(),[]);
});

test('Animated claw anchors, damage, camera motion and battle end update pooled markers',t=>{
 const {state,pool,view,frame}=field(t,'daybreak',true);
 const claw=pool.find(x=>x.dataset.key==='D4');
 const at=claw.style.transform;
 view.lift=.339;frame();
 assert.notEqual(claw.style.transform,at);
 assert.deepEqual(frame(),[]);
 const clip={progress:.6,event:{hits:[{id:'left',at:'D4',damage:7}]}};
 frame(clip);
 const impact=pool.find(x=>x.tag==='span');
 assert.ok(claw.hidden&&!impact.hidden);
 assert.equal(impact.title,'−7');
 const point=impact.style.transform;
 clip.progress=.85;frame(clip);
 assert.notEqual(impact.style.transform,point);
 clip.progress=1;frame(clip);
 assert.ok(pool.every(x=>x.hidden));
 frame();
 assert.ok(!claw.hidden&&impact.hidden);
 view.pan=1400;frame();
 assert.ok(pool.every(x=>x.hidden));
 view.pan=0;frame();
 assert.ok(!claw.hidden);
 state.result='win';frame();
 assert.ok(pool.every(x=>x.hidden));
 assert.deepEqual(frame(),[]);
});
