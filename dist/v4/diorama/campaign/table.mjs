// The diorama study's end of dist/v5/film/table.mjs, which the packaged
// edition swaps for this one: the tabletop, and on it the set a battle is
// fought on, with its banks, growth, leaves, painted stone and lamplight.
import {buildValley} from '../../../v3/valleys/scene.mjs';
import {tint} from '../../company/skins.mjs';
import {surface,lampLimit} from '../realm/surface.mjs';
import {sway,groundMaterial} from '../matter.mjs';
import {growth} from '../growth.mjs';
import {themes} from '../acts/themes.mjs';
import {capital} from '../acts/capital.mjs';
import {heights} from '../acts/heights.mjs';
import {stone,setting} from '../acts/stone.mjs';
import {terrain,landscape} from '../acts/land.mjs';
import {still,refine,hedge,lights} from '../acts/foliage.mjs';
import {reveal as wide} from '../film.mjs';
export {tabletop,photographed} from '../film.mjs';

// Keep the opening dolly close enough for a face or prop to read on a
// narrow screen. Use the whole board only when both shots already agree.
export function reveal(art,view,aspect,progress){
 const overview=wide(art,view,aspect,progress);
 if(overview===view)return view;
 const extent=Math.max(1,overview.span/view.span);
 const limit=aspect<.9?1.33:1.84;
 const w=Math.min(1,Math.log(limit)/Math.log(Math.max(1.00001,extent)));
 if(w===1)return overview;
 const mix=(a,b)=>a+(b-a)*w;
 const span=view.span*limit;
 return {...view,span,width:Math.max(span,view.width??0),
  yaw:mix(view.yaw,overview.yaw),pitch:mix(view.pitch,overview.pitch),
  look:view.look.map((v,i)=>mix(v,overview.look[i]))};
}
export function dye(actors){for(const actor of actors)if(actor?.root)tint(actor)}

// The houses, trees and landmarks that stand round a battle in Acts I and II.
// Call before `dress`, and call what it returns on every frame.
export function valley(art,{board,island,state}){
 const scenery=buildValley(art,board,island);
 return (time,view,reduce)=>{scenery.tick(time,view,reduce,state)};
}

// Call once the set stands and before anyone is on it. `rehearse` plays the
// film's own scenery through, so that nothing it moves by hand is rebuilt.
// It returns the repainting of the stone, to run once the players are dressed:
// costumes are cut from the plain paint and cannot be cut from the new one.
export function dress(art,{act,battle,board,floor,rehearse}){
 if(!art.diorama)return;
 if(battle==='glassfen'){growth(art);return ()=>groundMaterial(art.paint)}
 const theme=(act===3?capital:act>3?heights:themes)[battle];
 if(!theme)return;
 const lamps={value:new Float32Array(4*lampLimit)};
 const moving=still(art.stage,rehearse);if(floor)moving.add(floor);
 refine(art.solids,art.paint,moving,theme.leaves);
 const land=terrain(theme,board,art.diorama,art.solids,floor);landscape(art,board,theme,land);
 if(theme.leaves.beds)hedge(floor,art.paint,land.clear,theme.leaves);
 lights(art.solids,theme.lamps).forEach(({p,w},i)=>lamps.value.set([...p,theme.lampPower*Math.min(1.25,.62+w*2.2)],i*4));
 return ()=>{surface(art.paint,lamps,{look:3,rock:stone(theme),setting:setting(theme)});sway(art.paint)};
}
