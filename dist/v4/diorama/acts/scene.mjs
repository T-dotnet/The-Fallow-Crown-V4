// Acts I and II, restaged. See stage.mjs.
import {makeScene as original,mainView} from '/v2/acts/scene.mjs';
import {board} from '../../../v2/edition.mjs';
import {stage} from './stage.mjs';
import {riverHound} from './river-hounds.mjs';
export {mainView};
export async function makeScene(canvas,state,step){
 const scene=await original(canvas,state,step),{court,giant}=scene,marks=state.bells||[];
 riverHound(scene.units.thorn,board.id);
 const now={...state,turn:1,at:state.units[0].at,allies:[],foes:state.units,lit:marks,seals:marks,papers:marks,hives:marks,ledger:false,wheel:undefined,braked:false,held:0};
 return stage(scene,{board,state,floor:court.floor,giant:giant?.root,home:mainView,rehearse(){for(const t of [1,1.37])court.tick(t,mainView,false,now)}});
}
