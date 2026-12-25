// /v2/acts/scene.mjs
import {makeScene as original} from '../../v2/acts/scene.mjs';
import {detail} from './finish.mjs';
export * from '../../v2/acts/scene.mjs';
export async function makeScene(canvas,state,...rest){
 const scene=await original(canvas,state,...rest);
 detail(scene.units,state);
 return scene;
}
