import {crypt} from './crypt.mjs';
import {foundry} from './foundry.mjs';
import {court} from './court.mjs';
import {adorn} from './finery.mjs';
export const bodies={...crypt,...foundry,...court};
export const body=(art,id)=>adorn(bodies[id](art),id);
