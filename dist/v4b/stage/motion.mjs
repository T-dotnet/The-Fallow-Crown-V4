// /shrine/motion.mjs. The game's own performance, on a finished figure.
import {animate as original} from '../../shrine/motion.mjs';
import {finish} from './finish.mjs';
export * from '../../shrine/motion.mjs';
export function animate(actor,...rest){finish(actor);return original(actor,...rest)}
