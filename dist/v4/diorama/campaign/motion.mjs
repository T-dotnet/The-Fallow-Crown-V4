// Films, fittings and rehearsals in the packaged campaign. Figures move with
// the weight they have on the dioramas, and are finished in the same detail
// the first time they are posed, once their costume is complete.
import {animate as perform} from '../realm/performance.mjs';
import {finish} from './figures.mjs';
export * from '../realm/performance.mjs';
export function animate(a,...rest){finish(a);return perform(a,...rest)}
