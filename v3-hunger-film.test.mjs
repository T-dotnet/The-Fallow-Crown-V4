import test from 'node:test';
import assert from 'node:assert/strict';
import {filmArt} from './tools/qa/lantern-openings.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {company} from './dist/lantern/cutscene.mjs';
import {company as recruit} from './dist/v2/company.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {screenPoint} from './dist/v2/framing.mjs';
import {heroicPlan,heroicView} from './dist/v3/heroic/film.mjs';
import {makeLord} from './dist/v3/heroic/hunger.mjs';
import {millKeeper} from './dist/v3/heroic/hunger-film-dask.mjs';
import {directHunger} from './dist/v3/heroic/hunger-film-stage.mjs';
import {point} from './dist/v3/heroic/hunger-film-hands.mjs';

const board=survey('daybreak',true);
const before=heroicPlan(board.id),after=heroicPlan(board.id,true);
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const clip=(plan,i,p,ratio=1.6,reduce=false)=>{
 const shot=plan.shots[i],view=heroicView(board,plan,shot,p,ratio,reduce);
 const time=reduce?2.47:shot.start+p*shot.duration+.81;
 return {shot,view,p,time,reduce};
};

test('The same seed travels from Dask’s articulated grip to the opening in the portrait',()=>{
 const art=filmArt(),man=millKeeper(art,board.point('G3'));
 function pose(plan,i,p){
  const {shot,view,time}=clip(plan,i,p);
  return man.pose(shot,plan.ending,view,time);
 }
 assert.equal(man.root.getObjectByName('Master key').parent.visible,false);
 for(const i of [1,2,4,5])for(const p of [0,.24,.517,.71,.83]){
  const {grip,seed}=pose(before,i,p);
  assert.ok(distance(grip,seed)<.00001);
 }
 const start=pose(before,5,.54),lip=pose(before,5,.836),inside=pose(before,5,.869);
 assert.ok(distance(start.mouth,start.seed)>.27);
 assert.ok(distance(lip.mouth,lip.seed)<.036);
 assert.ok(distance(inside.mouth,inside.seed)<.009);
 assert.equal(pose(before,5,.925).seed,null);
 assert.equal(man.grain.visible,false);
 pose(before,6,.47);
 assert.equal(man.root.visible,false);
 assert.deepEqual(pose(before,5,.836),lip,'a rewind restores the grip, the head and the seed');
 // The recorded knocks are separate touches of one bare palm, with
 // daylight between the two strokes.
 for(const p of [.56,.69,.486,.627,.783]){
  const {palm,finger,knock}=pose(after,5,p);
  assert.ok(knock===1?distance(finger,palm)<.002:distance(finger,palm)>.111);
  assert.equal(man.grain.visible,false);
 }
 man.dispose();
});

async function scene(plan){
 const art=filmArt(),s=rules(board).start(),initial=structuredClone(s);
 const cast={lord:makeLord(art,board),heroes:recruit(art,s)};
 const world={art,cast,board,draw({state,view,time,reduce,afterPose}){
  cast.lord.update(state,null,1,time,reduce,view);
  for(const [name,actor] of Object.entries(cast.heroes)){
   const [key,yaw]=plan.marks[{mara:'Mara',ivo:'Ivo',sela:'Sela'}[name]];
   actor.root.position.set(...board.point(key));actor.root.rotation.y=yaw;
   animate(actor,time,null,1,{reduce});
  }
  afterPose();
  world.view=view;
 },dispose(){cast.lord.dispose()}};
 const stage=await directHunger(world,s,plan,company);
 const portrait=art.actors.getObjectByName('Oran Dask · the man behind the seal');
 const kernel=art.actors.getObjectByName('The last grain of the first harvest');
 const wolf=cast.lord.root.getObjectByName('The grain takes root');
 function show(i,p,ratio,reduce){
  const data=clip(plan,i,p,ratio,reduce);
  const old=structuredClone(data);
  stage.draw(data);
  assert.deepEqual(data,old);
  assert.deepEqual(s,initial);
  const v=world.view;
  assert.ok([v.yaw,v.pitch,v.span,...v.look].every(Number.isFinite));
  const visible=new Set();
  art.actors.traverseVisible(node=>visible.add(node));
  assert.ok(visible.has(portrait)||visible.has(wolf));
  return {v,human:visible.has(portrait),wolf:visible.has(wolf),seed:visible.has(kernel)};
 }
 return {show,stage,cast,kernel,portrait,art};
}

test('Both Daybreak films direct one human and one real combat wolf, including rewind and reduced motion',async()=>{
 for(const plan of [before,after]){
  const {show,stage,cast,portrait,kernel,art}=await scene(plan);
  try{
   for(const [w,h] of [[320,720],[720,320],[988,744]]){
    const ratio=w/h;
    const frame=(v,subject,low=.866)=>{
     const [x,y]=screenPoint(subject,v,w,h);
     assert.ok(x>0&&x<w&&y>0&&y<h*low,v.film+' cropped at '+w+' · '+[x,y]);
    };
    for(const shot of plan.shots){
     const {v}=show(shot.index,.59,ratio);
     if(shot.frame==='mara')frame(v,point(cast.heroes.mara.neck,[0,.127,.066]));
     if(shot.frame==='dask')frame(v,point(portrait,[0,.149,.107]));
     if(shot.frame==='boss'||shot.frame==='fall')frame(v,cast.lord.anchor('head'));
     if(shot.frame==='grain'&&!plan.ending)frame(v,point(kernel));
     const held=show(shot.index,.1,ratio,true);
     assert.deepEqual(show(shot.index,.93,ratio,true),held);
    }
    const cut=plan.ending?2:6;
    for(const p of [0,.14,.273,.451,.668,.79,.93,1]){
     const picture=show(cut,p,ratio);
     if(p===0||p===1)assert.equal(picture.human,p===0?!plan.ending:plan.ending);
    }
    if(!plan.ending){
     const {v,seed}=show(5,.805,ratio);
     assert.ok(seed);
     frame(v,point(kernel),.62);
     frame(v,point(portrait,[0,.052,.114]),.62);
     const {v:full}=show(6,.714,ratio);
     for(const id of ['left','right','crown','head'])frame(full,cast.lord.anchor(id),.996);
     assert.deepEqual(show(5,.805,ratio).v,v);
    }else{
     const close=show(6,.844,ratio);
     assert.ok(close.human&&!close.wolf&&!close.seed);
     const hand=cast.heroes.mara.arms.find(arm=>arm.sign===1).hand;
     const palm=art.actors.getObjectByName('Oran · an empty palm');
     assert.ok(distance(point(hand),point(palm,[.05,.041,.002]))<.13);
     frame(close.v,point(hand),.7);
     assert.deepEqual(show(6,.844,ratio),close);
    }
   }
  }finally{stage.dispose()}
 }
});
