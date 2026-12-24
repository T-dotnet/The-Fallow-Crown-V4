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
import {groundMaterial,waterMaterial,fallMaterial,willowMaterial,photograph} from './matter.mjs';
import {loadScans} from './scans.mjs';
import {growth} from './growth.mjs';
import {base} from './base.mjs';
import {prepass} from './prepass.mjs';
import {ambience} from './ambience.mjs';
import {sculpt,detail} from './figures.mjs';
import {secondary,weigh,jolt} from './motion.mjs';
import {cue} from './realm/performance.mjs';
import {blows} from './realm/blows.mjs';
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
export async function makeScene(canvas,state,step){
 let bokeh,depth,wanted=1,people;
 const scans=await loadScans();
 const scene=await world(canvas,state,step,{
  inlay,
  build(art,parts){
   sculpt(parts.units);
   regalia(art,parts.units,state);
   vigil(art,parts.units);
   const river=flood(art,parts),apse=buildApse(art,parts.vault.arch),plants=growth(art),birds=shallows(art);
   // Rain and night still follow the forecast shown in the battle.
   const air=makeAtmosphere(art,board);
   groundMaterial(art.paint,scans);
   let willow;art.stage.traverse(o=>{if(o.name==='The willow at the western crossing')willow=o});
   if(!willow)throw Error('Diorama: missing willow');
   willowMaterial(willow.material,scans);
   waterMaterial(art.water.material,scans);
   fallMaterial(parts.court.falls.falls.material);
   shelve(art.water.material,plants.bed);
   onFinish(art,material=>{photograph(material);bokeh=material.uniforms.bokeh;bokeh.value=wanted});
   people=parts.units;const flow=secondary(parts.units),air2=ambience(art),hits=blows(art,board);
   return {
    // The case is staged right after this hook returns.
    ready:Promise.resolve().then(()=>{base(art,scans);detail(parts.units,state);if(!globalThis.__nopre)depth=prepass(art)}),
    tick(time,view,reduce,s,clip){
     for(const part of [river,birds,apse])part.tick(time,view,reduce,s,clip);
     flow.tick(time,reduce,s,clip);air2.tick(time,reduce);hits.tick(clip,reduce);
    },
    dispose(){depth?.dispose();scans.dispose();air2.dispose();hits.dispose();birds.dispose();apse.dispose();plants.dispose()},
    light(time,view,reduce,s,clip){
     flow.restore();
     art.u.horizon.value.set(.42,.39,.33);art.u.veil.value=0;
     air(s,time,view,reduce,clip);
    }
   };
  }
 });
 // A wider aperture than the battle ever asks for, used by the viewer.
 function draw(options){
  const clip=options.reduce?options.clip:weigh(options.clip),kick=options.reduce?0:jolt(options.clip);
  let {view}=options;
  wanted=view.aperture??1;if(bokeh)bokeh.value=wanted;
  if(kick)view={...view,look:[view.look[0],view.look[1]+.028*kick,view.look[2]]};
  if(people&&!options.reduce)cue(people,options.state,clip);
  scene.draw({...options,clip,view});
 }
 return {...scene,draw};
}
