// /shrine/companions.mjs
import {recruit as original} from '../../shrine/companions.mjs';
import {expect} from './finish.mjs';
export * from '../../shrine/companions.mjs';
export const recruit=(id,art,...rest)=>expect(original(id,art,...rest),id);
