import {group} from '../../shrine/forge.mjs';
import {level,water} from './water.mjs';
import {causewayWorks} from './tidal-bridge.mjs';
import {cataracts} from './tidal-falls.mjs';
import {hazards} from './tidal-hazards.mjs';
import {shoals} from './tidal-herons.mjs';
import {seaLevels} from './board.mjs';
export {level};

export function crossing(art){
 const roots=['solids','actors','hidden'];
 const stage={...art};
 for(const key of roots){
  stage[key]=group(art[key]??art.stage);
  stage[key].name='Glassfen crossing • '+key;
 }
 const tide=water(stage),bridge=causewayWorks(stage),falls=cataracts(stage);
 const effects=hazards(stage),shore=shoals(stage);
 let disposed=false;
 function dispose(){
  if(disposed)return;
  disposed=true;
  const owned=new Set();
  for(const key of roots){
   stage[key].traverse(mesh=>{
    if(mesh.geometry)owned.add(mesh.geometry);
    if(mesh.material&&mesh.material!==art.paint)owned.add(mesh.material);
   });
   stage[key].removeFromParent();
  }
  for(const asset of owned)asset.dispose();
  tide.dispose();
 }
 function tick(time,view,reduce,state,clip){
  if(disposed)return;
  const t=reduce?2.45:time;
  const y=level(state,clip,reduce);
  art.u.sea.value=y;
  if(art.u.tide)art.u.tide.value=(y-seaLevels[0])/(seaLevels[2]-seaLevels[0]);
  tide.tick(t,reduce,state,clip);
  bridge.tick(t,reduce,state,clip);
  falls.tick(t);
  effects.tick(t,reduce,state,clip);
  shore.tick(t,reduce);
 }
 return {tick,ready:Promise.resolve(),water:tide,bridge,mechanisms:bridge.spans,falls,
  ice:effects.ice,hazards:effects,birds:shore.birds,dispose};
}
