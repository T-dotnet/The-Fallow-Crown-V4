// A separate staging of Glassfen. The rules, squares, tide, figures and
// camera are the game's own modules; only this page's materials are edited.
// The painted sea, outer islands and cranes stay as designed.
import {DataTexture} from '../../shrine/vendor/three.module.min.js';
import {buildApse} from '../../v3/glassfen/apse.mjs';
import {vigil} from '../../v3/glassfen/vigil.mjs';
import {regalia} from '../../v3/glassfen/regalia.mjs';
import {inlay} from '../../v3/glassfen/inlay.mjs';
import {shallows} from '../../v3/glassfen/shallows.mjs';
import {flood} from '../../v3/glassfen/water.mjs';
import {makeAtmosphere} from '../../v3/weather-environment.mjs';
import {board} from '../../v2/edition.mjs';
import {makeScene as world,mainView} from '../../v2/glassfen/scene.mjs';
import {groundMaterial,waterMaterial,fallMaterial,photograph} from './matter.mjs';
import {growth} from './growth.mjs';
import {base} from './base.mjs';
export {mainView};

// The post process belongs to the painter. Catch it on its first pass.
function onFinish(art,edit){
 const {gl}=art,render=gl.render.bind(gl);
 let done=false;
 gl.render=(scene,camera)=>{
  if(!done&&scene!==art.stage){
   const quad=scene.children.find(o=>o.material?.fragmentShader?.includes('developLens'));
   if(quad){edit(quad.material);done=true;gl.render=render}
  }
  render(scene,camera);
 };
}
// Let the pools shoal over the new banks as they do beside the terraces.
function shelve(material,bed){
 const map=material.uniforms.shore?.value,data=map?.image?.data;
 if(!(map instanceof DataTexture)||data.length!==192*144*4)return;
 for(let j=0;j<144;j++)for(let i=0;i<192;i++){
  const h=bed((i+.5)/12-8,(j+.5)/12-6),k=Math.round(255*Math.max(0,Math.min(1,(h+.082)/.12)));
  data[(j*192+i)*4]=Math.max(data[(j*192+i)*4],k);
 }
 map.needsUpdate=true;
}
export function makeScene(canvas,state,step){
 return world(canvas,state,step,{
  inlay,
  build(art,parts){
   regalia(art,parts.units,state);
   vigil(art,parts.units);
   const river=flood(art,parts),apse=buildApse(art,parts.vault.arch),plants=growth(art),birds=shallows(art);
   // Rain and night still follow the forecast shown in the battle.
   const air=makeAtmosphere(art,board);
   groundMaterial(art.paint);
   waterMaterial(art.water.material);
   fallMaterial(parts.court.falls.falls.material);
   shelve(art.water.material,plants.bed);
   onFinish(art,photograph);
   return {
    // The case is staged right after this hook returns.
    ready:Promise.resolve().then(()=>base(art)),
    tick(...args){river.tick(...args);birds.tick(...args);apse.tick(...args)},
    dispose(){birds.dispose();apse.dispose();plants.dispose()},
    light(time,view,reduce,s,clip){
     art.u.horizon.value.set(.42,.39,.33);art.u.veil.value=0;
     air(s,time,view,reduce,clip);
    }
   };
  }
 });
}
