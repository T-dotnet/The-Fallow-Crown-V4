import {diorama} from '../v5/reactions.mjs';
import {moveSeconds} from './effects-steps.mjs';

// Seconds at regular speed. Give the big attacks time to wind up. Keep
// automatic upkeep and the movement clock independent of combat speed.
const seconds={strike:1.62,guard:.89,parry:1.53,frost:2.03,storm:2.31,pin:1.56,bash:1.72,
 ring:2,repair:1.33,interrupt:.68,volley:1.59,cleave:1.74,fire:1.58,slam:1.97,
 incense:2.12,toll:2.24,judgment:2.36,tide:.99,break:1.46,burn:.72,
 rally:2.02,ember:1.91,win:1.8,loss:1.62,
 relay:1.33,prism:1.9,spill:1.9,harvest:5.4,deluge:5.6,veyrahour:4.6,charge:3.3,decree:3.1,writ:2.4,
 oath:5.1,vesna:5.8,dressing:1.91,hammer:1.86,hook:1.72,lantern:1.77,
 reedshot:1.83,pyre:2.03,whiteout:2.19,poultice:1.94,sunpike:1.97,ransom:2.14,
 masonward:2.21,nightreel:2.35,polestar:2.59,
 sunburst:2.36,lunge:1.4,tempest:2.64,sanctuary:2.18,tonic:.92,balm:.92,salt:.92,recovery:.81};
export function duration(e,{fast,reduce}){
 const move=e.kind==='move';
 const patient=move&&e.actor?.startsWith('patient');
 // A quick counter follows contact before the next turn.
 const base=e.kind==='parry'&&diorama()?1.16:e.order==='hour'?2.25:patient?.9*Math.max(1,(e.path?.length||2)-1)+.3:move?moveSeconds(e):seconds[e.order]??seconds[e.kind]??1.4;
 const length=base*(fast?(move?.24:.65):1);
 return reduce?Math.min(.36,length):length;
}
