// Acts IV and V on the campaign's display-case stage. The phoenix keeps the
// page of her own in /v4/diorama/phoenix/.
import {makeScene as original} from '/lantern/scene.mjs';
import {board} from '../../../v2/edition.mjs';
import {frameCourt,homeAngle} from '../../../v2/framing.mjs';
import {enthrone} from './carve.mjs';
import {stage} from '../acts/stage.mjs';
const home=frameCourt(1280,800,{yaw:homeAngle,zoom:1,x:0,z:0});
export async function makeScene(canvas,state,step){
 const scene=await original(canvas,state,step),{court,cast}=scene;
 if(cast.lord?.root){
  enthrone(cast.lord,{cold:board.id==='rimeway'});
  scene.art.hall?.dress(cast.lord);
 }
 return stage(scene,{board,state,floor:court.floor,home,cast:{units:state.units.filter(u=>u.side==='hero')},
  figures:[cast.lord?.root,cast.bird?.root,cast.crown?.keeper],
  rehearse(){for(const t of [1,1.37])court.update(t,state,home,false,null)}});
}
