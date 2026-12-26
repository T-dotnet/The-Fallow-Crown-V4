// The film shares its landscape, costumes and articulated cast with play.
// It can be mounted without the battle page, active save, grid or orders.
import {makePaint} from '../shrine/lacquer.mjs';
import {animate} from '../shrine/motion.mjs';
import {company as heroes} from '../v2/company.mjs';
import {dress} from '../varda/cast-regalia.mjs';
import {courtFinish} from '../varda/land-finish.mjs';
import {survey} from './survey.mjs';
import {encounter,unit,final} from './roster.mjs';
import {makeFoes,poseFoe} from './foes.mjs';
import {openingAction} from './film-opening.mjs';
import {stageState,company} from './cutscene.mjs';
import {buildLand as district} from './land.mjs';
import {buildLand as palace} from './finale-land.mjs';
import {isV5} from '../v5/film/edition.mjs';

export function filmState(board,plan,profile){
 const cast=['archer','mage'];
 const state=encounter(board,{...profile,travellers:cast,fielded:cast});
 if(board.id==='rimeway'){
  state.frozen=[...board.crossings[1]];
  state.broken=[...board.crossings[0]];
 }
 return stageState(board,plan,state);
}

function release(art){
 const owned=new Set();
 art.stage.traverse(o=>{
  if(o.geometry)owned.add(o.geometry);
  for(const mat of [o.material].flat())if(mat&&!owned.has(mat)){
   owned.add(mat);
   for(const {value} of Object.values(mat.uniforms??{}))if(value?.isTexture)owned.add(value);
  }
 });
 for(const obj of owned)obj.dispose();
 art.gl?.dispose();
}

async function opponents(art,b,state,plan){
 if(final(b.id)){
  const crown=await (await import('./crown.mjs')).makeCrown(art,b);
  crown.root.position.set(...b.point(b.spawn.boss));
  const strength=id=>unit(state,id).hp/unit(state,id).max;
  return {crown,dispose:crown.dispose,pose(shot,p,time,reduce,view){
   const fall=Number(plan.ending);
   crown.pose(time,{left:strength('left'),right:strength('right'),health:strength('boss'),fall,
    breach:b.id==='daybreak'?fall:0,reduce,view});
  }};
 }
 if(b.id==='firebird'){
  if(plan.ending)return {};
  const bird=(await import('./bird-actor.mjs')).makeBird(art,b);
  const spread={actor:'boss',kind:'launch',hits:[],from:b.spawn.boss};
  const dive={actor:'boss',kind:'dive',hits:[],to:'H6',tiles:['G5','H5','I5','G6','H6','I6']};
  return {bird,dispose:bird.dispose,pose(shot,p,time,reduce,view){
   // The bird casts a moving shadow over Petar. She drops back to the
   // centre of the gate as Mara recognises the nest. Never apply damage.
   let event,t=0;
   if(!reduce&&shot.index===1&&p>.57){event=spread;t=(p-.57)/.43}
   if(!reduce&&shot.index===2){event=dive;t=Math.max(0,(p-.51)/.49)}
   bird.update(state,event,t,time,reduce,view);
  }};
 }
 if(plan.ending||plan.filmId==='quarry-prelude')return {};
 const foes=await makeFoes(art,b,state);
 const patrol=Object.values(foes);
 for(const a of patrol){
  const u=unit(state,a.id);
  a.root.position.set(...b.point(u.at));a.root.rotation.y=u.face;
 }
 return {foes,pose(shot,p,time,reduce){
  for(const [i,a] of patrol.entries())poseFoe(a,time,{phase:i*.62,reduce});
 }};
}

export async function buildFilmStage(art,plan,profile,step,direct){
 const b=survey(plan.id),state=filmState(b,plan,profile);
 const {u}=art;
 const terrain=final(b.id)?palace:district;
 const table=isV5()&&art.illumination?await import('../v5/film/table.mjs'):null;
 await table?.tabletop(art,b,'lantern');
 const [court,enemies]=await Promise.all([terrain(art,b),opponents(art,b,state,plan)]);
 const repaint=table?.dress(art,{act:4,battle:b.id,board:b,floor:court.floor,rehearse(){
  for(const t of [1,1.37])court.update(t,state,{look:[0,0,0],yaw:.6,pitch:.5,span:12},false);
 }});
 const kit=unit(state,'mara').loadout;
 const leads=heroes(art,{units:state.units.filter(a=>a.side==='hero').map(a=>({...a,loadout:null}))});
 if(kit)dress(leads.mara,art,kit);
 const cast={heroes:leads,units:{...leads,...enemies.foes},crown:enemies.crown,bird:enemies.bird};
 step?.('cast');
 const world={art,board:b,cast,court,state};
 const opening=!plan.ending&&!plan.filmId?openingAction(art,b,leads):null;
 const perform=await company(world,b,plan,direct);
 table?.dye(Object.values(leads));
 repaint?.();
 step?.('effects');
 // The battle board takes its far sky down to show the table. Close film
 // shots look across the board, so they keep it behind the players.
 const sky=table&&art.stage.getObjectByName('Beyond the spillway');
 let disposed=false,aspect=16/9;
 function draw({shot,p,time,view,reduce}){
  if(disposed)return;
  const t=reduce?2.47:time;
  if(table&&!reduce&&shot.index===0)view=table.reveal(art,view,aspect,p);
  if(sky)sky.visible=shot.index>0;
  u.focus.value=view.span<6?.24:.038;
  u.sea.value=.032;u.tide.value=.11;u.wake.value.set(-50,-50);
  u.night.value=court.dusk;u.veil.value=court.mist;
  // A tactical close-up hides architecture around a selected fighter.
  // Here the camera is looking directly at the crane or a window. Keep
  // the obstruction test for the road while protecting that insert.
  const scenery=view.span<6&&view.look[2]<-4.87?{...view,span:6}:view;
  court.update(t,state,scenery,reduce);
  enemies.pose?.(shot,p,t,reduce,view);
  const gesture=opening?.(shot,p,reduce);
  for(const [id,a] of Object.entries(leads)){
   const who=unit(state,id);
   a.root.position.set(...b.point(who.at));a.root.rotation.y=who.face;
   animate(a,t,null,1,{perform:gesture});
  }
  perform(shot,p,t,reduce,view);
  // Hold the speaking figure and the tool they carry in the same focal
  // plane. A cutaway to the crane or a flight returns to the wide lens.
  if(isV5()&&shot.speaker&&view.span<4.6&&!view.focusBand){
   const close=Math.min(1,(4.6-view.span)/1.9);
   view={...view,focusBand:{plane:[0,1,.09,.5],feather:1.13,radius:6.25*close,guards:[]}};
  }
  art.draw({...view,time:t,redraw:true});
 }
 return {...world,draw,
  resize(w,h,q,mode){aspect=w/h;art.resize(w,h,q,isV5()?mode??'high':'high')},
  dispose(){
   if(disposed)return;
   disposed=true;
   enemies.dispose?.();
   release(art);
  }
 };
}

export async function makeFilmStage(canvas,plan,profile,step,direct){
 const art=await makePaint(canvas,courtFinish);
 try{
  step?.('paint');
  return await buildFilmStage(art,plan,profile,step,direct);
 }catch(error){release(art);throw error}
}
