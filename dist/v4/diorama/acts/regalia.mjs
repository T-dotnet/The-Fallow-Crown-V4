// The company's new limbs go on before the costumes are fitted.
import {regalia as original} from '/v3/glassfen/regalia.mjs';
export * from '/v3/glassfen/regalia.mjs';
import {sculpt} from '../figures.mjs';
export function regalia(art,units,state){sculpt(units);return original(art,units,state)}
