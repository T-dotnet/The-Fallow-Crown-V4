import {buildApse} from './apse.mjs';
import {shallows} from './shallows.mjs';
import {vigil} from './vigil.mjs';
import {regalia} from './regalia.mjs';
import {inlay} from './inlay.mjs';
import {flood} from './water.mjs';
import {makeScene as world,mainView} from '../../v2/glassfen/scene.mjs';
import {board} from '../../v2/edition.mjs';
import {makeAtmosphere} from '../weather-environment.mjs';
export {mainView};
export function makeScene(canvas,state,step){
 return world(canvas,state,step,{
  inlay,
  build(art,parts){
   regalia(art,parts.units,state);
   vigil(art,parts.units);
   const river=flood(art,parts),birds=shallows(art),apse=buildApse(art,parts.vault.arch);
   const air=makeAtmosphere(art,board);
   return {tick(...args){river.tick(...args);birds.tick(...args);apse.tick(...args)},dispose(){apse.dispose()},light(time,view,reduce,s,clip){
    art.u.horizon.value.set(.88,.645,.31);
    art.u.veil.value=.03;
    air(s,time,view,reduce,clip);
   }};
  }
 });
}
