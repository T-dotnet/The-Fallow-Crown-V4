// Lantern Gate, restaged. The board, rules, boss, brood and camera are the
// game's own; this wraps them with the caldera and live firelight, in V4's paint.
import {makeScene as original} from '/lantern/scene.mjs';
import {board} from '../../../v2/edition.mjs';
import {unit,nests} from '../../../lantern/roster.mjs';
import {weigh,jolt,secondary} from '../motion.mjs';
import {cue} from '../realm/performance.mjs';
import {detail} from '../figures.mjs';
import {prepass} from '../prepass.mjs';
import {round} from '../realm/round.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {broodPanel} from './brood.mjs';
import {embers} from './embers.mjs';
import {caldera} from './caldera.mjs';
import {blaze} from './blaze.mjs';
import {blows} from '../realm/blows.mjs';
import {battleground} from '../battleground/index.mjs';
const feathered=o=>{const a=o.geometry.attributes.uv;let n=0;for(let i=0;i<a.count;i+=9)if(a.getX(i)>15)n++;return n*18>a.count};
export async function makeScene(canvas,state,step){
 const scene=await original(canvas,state,step),{art}=scene;
 detail(scene.units,{units:state.units.filter(u=>u.side==='hero')});
 // Eggs, coils, bill, talons and jewels turn round. The quills are already fine.
 const hatchery=[],small=mobileDisplay();
 art.solids.traverse(o=>{if(o.name.endsWith(' brazier'))hatchery.push(o)});
 for(const nest of hatchery)round(nest,{level:small?2:3,crease:46});
 if(!small)round(scene.cast.bird.root,{level:2,crease:46,gem:18,only:o=>!feathered(o)});
 const ground=caldera(art,board);
 const accents=await battleground(art,board,ground.land);
 const sparks=embers(art,board),hits=blows(art,board),flames=blaze(art,scene.cast.bird.root),flow=secondary(scene.units);
 const panel=broodPanel();
 let depth,frame;
 // Cloth and breath go on between the game's posing and its painting.
 const paint=art.draw;
 art.draw=view=>{if(frame)flow.tick(frame.time??2.3,frame.reduce,frame.state,frame.clip);accents?.tick();paint(view)};
 const towers=[[-7.51,4.1,-.98],[7.51,4.1,-.98],[-5.78,3.9,-4.0],[5.78,3.9,-4.0]];
 towers.forEach((p,i)=>art.lamp(4+i,p,.72));
 function light(s,e,t){
  const chest=scene.cast.bird.anchor('boss'),alive=unit(s,'boss').hp>0;
  art.lamp(0,[chest[0],chest[1]-1.5,chest[2]+.9],alive?.89:.12);
  art.lamp(8,[board.point(board.spawns.boss)[0],.62,board.point(board.spawns.boss)[2]+.35],alive?1.05:0);
  nests.forEach((id,i)=>{
   const p=board.point(board.spawns[id]),u=unit(s,id),out=u.hp<=0||u.cracked;
   const flare=e?.to===board.spawns[id]||e?.actor===id?Math.sin(Math.PI*t):0;
   art.lamp(1+i,[p[0],p[1]+.78,p[2]],out?.16:(1.0+.16*(3-Math.min(3,u.hatch??3))+1.3*flare));
  });
 }
 function draw(options){
  const {reduce}=options,clip=reduce?options.clip:weigh(options.clip),kick=reduce?0:jolt(options.clip);
  let {view}=options;
  light(options.state,clip?.event,clip?.progress??0);
  sparks.tick(options.time??2.3,options.state,clip,reduce);
  ground.tick(options.time??2.3,view??scene.mainView??{yaw:.5,pitch:.6},clip,reduce);
  const flash=hits.tick(clip,reduce);art.lamp(9,flash?[flash.p[0],flash.p[1]+.9,flash.p[2]+.2]:[0,-9,0],flash?.85*flash.k:0);
  flames.tick(options.time??2.3,options.state,clip,reduce);
  if(!options.clean)panel.draw(options.state);
  if(!depth)depth=prepass(art);
  if(kick)view={...view,look:[view.look[0],view.look[1]+.03*kick,view.look[2]]};
  flow.restore();frame={...options,clip};if(!reduce)cue(scene.units,options.state,clip);
  scene.draw({...options,clip,view});
 }
 return {...scene,draw,dispose(){accents?.dispose();panel.remove();ground.dispose();hits.dispose();flames.dispose();depth?.dispose();sparks.dispose();scene.dispose()}};
}
