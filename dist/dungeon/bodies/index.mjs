import {crypt} from './crypt.mjs';
import {foundry} from './foundry.mjs';
import {court} from './court.mjs';
import {adorn} from './finery.mjs';
import {lilyBodies} from '../../siege/fields/lily.mjs';
export const bodies={...lilyBodies,...crypt,...foundry,...court};
export const body=(art,id)=>adorn(bodies[id](art),id);
