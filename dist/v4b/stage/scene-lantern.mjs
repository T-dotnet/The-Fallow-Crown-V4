// /lantern/scene.mjs
import {makeScene as original} from '../../lantern/scene.mjs';
import {detail,carve} from './finish.mjs';
export * from '../../lantern/scene.mjs';
export async function makeScene(canvas,state,...rest){
 const scene=await original(canvas,state,...rest);
 detail(scene.units,{units:state.units.filter(u=>u.side==='hero')});
 for(const u of state.units)if(u.side==='enemy'&&scene.units[u.id])carve(scene.units[u.id]);
 return scene;
}
