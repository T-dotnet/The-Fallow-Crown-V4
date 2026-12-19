import {moveSeconds} from './effects-steps.mjs';

// Seconds at regular speed. Give the big attacks time to wind up. Keep
// automatic upkeep and the movement clock independent of combat speed.
const seconds={strike:1.62,guard:.89,parry:1.53,frost:2.03,storm:2.31,pin:1.56,bash:1.72,
 ring:2,repair:1.33,interrupt:.68,volley:1.59,cleave:1.74,fire:1.58,slam:1.97,
 incense:2.12,toll:2.24,judgment:2.36,tide:.99,break:1.46,burn:.72,
 rally:2.02,ember:1.91,win:1.8,loss:1.62};
export function duration(e,{fast,reduce}){
 const move=e.kind==='move';
 const base=move?moveSeconds(e):seconds[e.kind]??1.4;
 const length=base*(fast?(move?.24:.65):1);
 return reduce?Math.min(.36,length):length;
}
