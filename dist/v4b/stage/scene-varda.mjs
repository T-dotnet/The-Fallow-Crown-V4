// /varda/scene.mjs
import {makeScene as original} from '../../varda/scene.mjs';
import {detail} from './finish.mjs';
export * from '../../varda/scene.mjs';
export async function makeScene(canvas,state,...rest){
 const scene=await original(canvas,state,...rest);
 detail(scene.units,state);
 return scene;
}
