// One display-case stage for every battle of the campaign: photographed
// stone, water with a bottom, planted banks and live lamplight. The boards,
// rules, buildings, machines and cameras are always the game's own.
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
import {still,refine,hedge,lights} from './foliage.mjs';
import {survey,flood} from './water.mjs';

// `rehearse` lets the game move its own scenery twice, so that nothing it
// animates by hand is ever rebuilt. `figures` are roots to leave alone.
export function stage(scene,{board,state,floor,rehearse,giant,home,cast=state,figures=[]}){
 const {art,units}=scene;
 detail(units,cast);sway(art.paint);
 const moving=still(art.stage,rehearse);if(floor)moving.add(floor);
 for(const root of figures)root?.traverse(o=>moving.add(o));
 refine(art.solids,art.paint,moving,theme.leaves);
 if(giant&&!mobileDisplay())round(giant,{level:2,crease:46,gem:18});
 const land=terrain(theme,board,art.diorama,art.solids,floor),ground=landscape(art,board,theme,land),chart=survey(land,art.diorama);
 if(theme.leaves.beds)hedge(floor,art.paint,land.clear,theme.leaves);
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
  let {view=home}=options;
  const flash=hits.tick(clip,reduce);art.lamp(9,flash?[flash.p[0],flash.p[1]+.9,flash.p[2]+.2]:[0,-9,0],flash?.85*flash.k:0);
  if(!depth)depth=prepass(art);
  if(kick)view={...view,look:[view.look[0],view.look[1]+.03*kick,view.look[2]]};
  flow.restore();frame={...options,clip};if(!reduce)cue(units,options.state,clip);
  scene.draw({...options,clip,view});
 }
 return {...scene,draw,dispose(){ground.dispose();hits.dispose();depth?.dispose();chart.map.dispose();scene.dispose?.()}};
}
