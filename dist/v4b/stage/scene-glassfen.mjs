// /v3/glassfen/scene.mjs
import {makeScene as original} from '../../v3/glassfen/scene.mjs';
import {detail} from './finish.mjs';
export * from '../../v3/glassfen/scene.mjs';
export async function makeScene(canvas,state,...rest){
 const scene=await original(canvas,state,...rest);
 detail(scene.units,state);
 return scene;
}
