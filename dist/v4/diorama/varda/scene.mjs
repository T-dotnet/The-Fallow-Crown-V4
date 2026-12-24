// Act III, the flooded wards of Varda, on the campaign's display-case stage.
import {makeScene as original,mainView} from '/varda/scene.mjs';
import {board} from '../../../v2/edition.mjs';
import {stage} from '../acts/stage.mjs';
export {mainView};
export async function makeScene(canvas,state,step){
 const scene=await original(canvas,state,step),{court}=scene;
 return stage(scene,{board,state,floor:court.floor,home:mainView,rehearse(){for(const t of [1,1.37])court.update(t,state,mainView,false,null)}});
}
