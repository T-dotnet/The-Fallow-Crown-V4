// The same man commands all three machines. Only the rear structure
// changes scale. The live targets stay on their own tactical squares.
import {group,cos,clamp,smooth} from '../shrine/forge.mjs';
import {commander} from './crown-keeper.mjs';
import {support} from './crown-support.mjs';
import {mechanism} from './crown-dam.mjs';

export async function makeCrown(art,board){
 const stage=['rampart','seedvault','daybreak'].indexOf(board.id);
 if(stage===-1)throw new RangeError('Unknown Crown encounter '+board.id);
 const root=group(art.solids),rear=group(root,[0,0,-2.74]);
 root.name='Oran Dask · '+board.id;
 rear.name='Dam mechanism';
 const keeper=commander(root,art,stage);
 const west=support(root,art.paint,stage,-1),east=support(root,art.paint,stage,1);
 const drive=mechanism(rear,art.paint,stage);
 function pose(time,{left=1,right=1,health=1,attack=0,part='boss',hit=0,fall=0,breach=0,
   reduce=false,view,yaw=view?.yaw??0}={}){
  const t=reduce?1.83:time;
  attack=clamp(attack);
  const side=part==='left'?-1:part==='right'?1:0;
  const wind=smooth(.02,.341,attack)-smooth(.398,.552,attack);
  const fire=smooth(.414,.56,attack)-smooth(.56,.852,attack);
  const loss=clamp(fall);
  const state={left:clamp(left),right:clamp(right),health:clamp(health),attack,side,
   wind,fire,hit:clamp(hit),loss,breach:stage===2?clamp(breach):0};
  keeper.pose(t,state);
  west(t,state);east(t,state);drive(t,state);
  // The back of the casting would otherwise fill the screen when the
  // player turns the camera round to see behind the raised weir.
  const back=cos(yaw);
  rear.visible=back>-.18&&!(view?.span<6&&back<.36);
 }
 function dispose(){keeper.dispose()}
 pose(0);
 await keeper.ready;
 return {root,pose,dispose,keeper:keeper.body,ready:keeper.ready};
}
