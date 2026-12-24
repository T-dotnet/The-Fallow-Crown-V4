// The packaged films stand where Version 4a's do. Their figures are finished
// by finish.mjs, so only the company's chosen colours are left to add.
import {tint} from '../../company/skins.mjs';
export {tabletop,photographed,reveal} from '../film.mjs';
export function dye(actors){for(const actor of actors)if(actor?.root)tint(actor)}
