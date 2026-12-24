// The campaign's crossings, restaged. The boards, rules, buildings, machines
// and camera are the game's own; this wraps them with photographed stone,
// water with a bottom, planted banks and live lamplight.
import {makeScene as original,mainView} from '/v2/acts/scene.mjs';
import {board} from '../../../v2/edition.mjs';
import {weigh,jolt,secondary} from '../motion.mjs';
import {cue} from '../realm/performance.mjs';
import {detail} from '../figures.mjs';
import {prepass} from '../prepass.mjs';
import {base} from '../base.mjs';
import {sway} from '../matter.mjs';
import {blows} from '../realm/blows.mjs';
import {round} from '../realm/round.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {theme} from './themes.mjs';
import {terrain,landscape} from './land.mjs';
import {still,refine,lights} from './foliage.mjs';
import {survey,flood} from './water.mjs';
export {mainView};
export async function makeScene(canvas,state,step){
 const scene=await original(canvas,state,step),{art,court,units}=scene;
 detail(units,state);sway(art.paint);
 // Let the game move its own scenery twice, and never touch what it moves.
 const marks=state.bells||[],now={...state,turn:1,at:state.units[0].at,allies:[],foes:state.units,lit:marks,seals:marks,papers:marks,hives:marks,ledger:false,wheel:undefined,braked:false,held:0};
 const moving=still(art.stage,()=>{for(const t of [1,1.37])court.tick(t,mainView,false,now)});
 if(court.floor)moving.add(court.floor);
 refine(art.solids,art.paint,moving,theme.leaves);
 if(scene.giant&&!mobileDisplay())round(scene.giant.root,{level:2,crease:46,gem:18});
 const land=terrain(theme,board,art.diorama,art.solids,court.floor),ground=landscape(art,board,theme,land),chart=survey(land,art.diorama);
 flood(art.water.material,art.scans,theme,chart);base(art,art.scans,true);
 const glow=lights(art.solids,theme.lamps),flow=secondary(units),hits=blows(art,board);
 glow.forEach(({p,w},i)=>art.lamp(i,p,theme.lampPower*Math.min(1.25,.62+w*2.2)));
 let depth,frame;
 // The game poses its figures and paints them in one call. Cloth and breath
 // go on between the two.
 const paint=art.draw;
 art.draw=view=>{if(frame)flow.tick(frame.time??2.2,frame.reduce,frame.state,frame.clip);paint(view)};
 function draw(options){
  const {reduce}=options,clip=reduce?options.clip:weigh(options.clip),kick=reduce?0:jolt(options.clip);
  let {view=mainView}=options;
  const flash=hits.tick(clip,reduce);art.lamp(9,flash?[flash.p[0],flash.p[1]+.9,flash.p[2]+.2]:[0,-9,0],flash?.85*flash.k:0);
  if(!depth)depth=prepass(art);
  if(kick)view={...view,look:[view.look[0],view.look[1]+.03*kick,view.look[2]]};
  flow.restore();frame={...options,clip};if(!reduce)cue(units,options.state,clip);
  scene.draw({...options,clip,view});
 }
 return {...scene,draw,dispose(){ground.dispose();hits.dispose();depth?.dispose();chart.map.dispose();scene.dispose?.()}};
}
