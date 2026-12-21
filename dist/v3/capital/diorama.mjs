import {riverSky} from '../valleys/river.mjs';
import {atelier} from './atelier.mjs';
import {terraces} from './terraces.mjs';

// Each court loads its own workshop. The sluice, survey and victory
// conditions are still the ones held by the original Varda battle.
function workshop(id){
 switch(id){
  case 'feast':case 'witness':return import('./courts.mjs');
  case 'dye':case 'cistern':return import('./waterworks.mjs');
  case 'glass':case 'hospice':return import('./gardens.mjs');
  case 'courier':return import('./flock.mjs');
  case 'salvage':case 'toll':return import('./harbour.mjs');
  case 'lastkey':return import('./bridge.mjs');
 }
}

export async function diorama(art,board,land){
 const ctx=atelier(art,board,land);
 ctx.miniature=!!art.diorama;
 // The earliest saved patrols predate the raised survey. Their doorways
 // and roofs sit lower, so carry over their original landmark heights.
 const district=board.revision===1?null:workshop(board.id);
 if(!board.boss)terraces(ctx);
 if(district)(await district)[board.id](ctx);
 return {...ctx.finish(),river:board.boss||ctx.miniature?null:riverSky(art,board)};
}
