// A diorama as a battlefield: the ground from its map, then its own scenery.
import {makeLand} from '../../lantern/land.mjs';
import {mechanisms} from '../../dungeon/land.mjs';
import {terrain} from './terrain.mjs';
import * as swamp from './swamp.mjs';
import * as forest from './forest.mjs';
import * as desert from './desert.mjs';
import * as bloom from './bloom.mjs';
import * as ship from './ship.mjs';

const places={swamp,forest,desert,ship,bloom};
export function tray(board){
 const {look}=places[board.dungeon.diorama];
 return {id:'dungeon',act:look.table??1,name:look.name,theme:board.dungeon.diorama,heroic:false,centre:[0,-.72],size:[6.85,5.9],chamfer:1.45,peaks:look.crest,fitPeaks:true};
}
export function buildLand(art,board){
 const {look,scenery}=places[board.dungeon.diorama];
 return makeLand(art,board,{...look.light,paving:ctx=>terrain(ctx,look.ground),
  workshop:async()=>({landscape(ctx){scenery(ctx);mechanisms(ctx);art.hall?.field?.(ctx)}})});
}
