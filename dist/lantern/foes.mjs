// The three elemental patrols share the controller's placement, camera
// and time. Seeking any attack, including its collapse, is stateless.
import {clamp,smooth} from '../shrine/forge.mjs';

import {hasGraphicsChoice} from '../v5/graphics.mjs';
const fields={
 kiln:{thorn:'wolf',mire:'mason',extra:'sentinel'},
 mooring:{thorn:'eel',mire:'duelist',extra:'kite'},
 quarry:{thorn:'bull',mire:'mason',extra:'sentinel'},
 rimeway:{thorn:'wolf',mire:'duelist',extra:'crane'},
 stormlift:{thorn:'eel',mire:'coil',extra:'kite'}
};
async function model(art,type,district){
 if(type==='wolf'&&hasGraphicsChoice())return (await import('../v5/foes/wolf.mjs')).wolf(art,district);
 if(type==='bull'||type==='wolf')return (await import('./foes-beasts.mjs')).beast(art,type==='bull');
 if(type==='sentinel'||type==='coil')return (await import('./foes-engines.mjs')).engine(art,type==='coil');
 if(type==='crane')return (await import('./foes-crane.mjs')).crane(art);
 if(type==='eel')return (await import('./foes-eel.mjs')).eel(art);
 return (await import('./foes-knights.mjs')).knight(art,type);
}
export async function makeFoes(art,board,state){
 const under=board.dungeon?.foes;
 const set=under?Object.fromEntries(under.map(f=>[f.key,f.body])):fields[board.id];
 if(!set)return {};
 const entries=await Promise.all(state.units.filter(u=>u.side==='enemy'&&Object.hasOwn(set,u.id)).map(async u=>{
  const type=set[u.id],a=under?(await import('../dungeon/bodies/index.mjs')).body(art,type):await model(art,type,board.id);
  a.id=u.id;a.type=type;
  if(under)(await import('../dungeon/guise.mjs')).disguise(art,a,under.find(f=>f.key===u.id));
  poseFoe(a,0);
  return [u.id,a];
 }));
 return Object.fromEntries(entries);
}
export function poseFoe(a,time,{move=0,attack=0,hit=0,fall=0,guard=0,closed=0,phase=0,reduce=false}={}){
 const loss=smooth(0,1,fall),alive=1-loss;
 const swing=clamp(attack),force=alive*(reduce?.32:1);
 const wind=smooth(.014,.289,swing)*(1-smooth(.309,.51,swing))*force;
 const push=smooth(.311,.52,swing)*(1-smooth(.58,.974,swing))*force;
 a.pose({t:reduce?0:time+phase,move:reduce?0:clamp(move)*alive,attack:swing,wind,push,closed,
  hit:clamp(hit)*force,fall:loss,guard:clamp(guard)*alive,reduce,outer:a.body_});
 return a;
}
