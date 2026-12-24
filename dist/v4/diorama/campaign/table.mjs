// The diorama study's end of dist/v5/film/table.mjs, which the packaged
// edition swaps for this one: the tabletop, and on it the set a battle is
// fought on, with its banks, growth, leaves, painted stone and lamplight.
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
export {tabletop,photographed,reveal} from '../film.mjs';
export function dye(actors){for(const actor of actors)if(actor?.root)tint(actor)}

// Call once the set stands and before anyone is on it. `rehearse` plays the
// film's own scenery through, so that nothing it moves by hand is rebuilt.
export function dress(art,{act,battle,board,floor,rehearse}){
 if(!art.diorama)return;
 if(battle==='glassfen'){groundMaterial(art.paint);growth(art);return}
 const theme=(act===3?capital:act>3?heights:themes)[battle];
 if(!theme)return;
 const lamps={value:new Float32Array(4*lampLimit)};
 surface(art.paint,lamps,{look:3,rock:stone(theme),setting:setting(theme)});sway(art.paint);
 const moving=still(art.stage,rehearse);if(floor)moving.add(floor);
 refine(art.solids,art.paint,moving,theme.leaves);
 const land=terrain(theme,board,art.diorama,art.solids,floor);landscape(art,board,theme,land);
 if(theme.leaves.beds)hedge(floor,art.paint,land.clear,theme.leaves);
 lights(art.solids,theme.lamps).forEach(({p,w},i)=>lamps.value.set([...p,theme.lampPower*Math.min(1.25,.62+w*2.2)],i*4));
}
