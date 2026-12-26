// All five villages use the same optical finish. Locally lit doorways and
// the rim belong to the village, so they never leak into a battle or film.
import {showcase} from '../realm/case.mjs';
import {surface,lampLimit} from '../realm/surface.mjs';
import {photograph} from '../matter.mjs';
import {prepass} from '../prepass.mjs';
import {harbours} from '../../../v5/village-frame.mjs';
import {harbourDetails} from '../../../v5/village-coast.mjs';

const lights={
 3:[[-5.48,2.1,4.02,.58],[-3.29,1.95,4.07,.6],[3.27,1.95,4.12,.54],[5.49,2.1,4.04,.52],
  [-1.6,2.56,-.52,.83],[1.6,2.56,-.52,.83],[0,2.81,-3.02,.58],[-4.8,2.84,-1.92,.55],[4.8,2.84,-1.91,.54]],
 4:[[-7.61,2.36,1.84,.6],[-5.6,2,2.31,.45],[-3.6,1.8,2.35,.46],[-1.42,2.6,.64,.55],
  [1.42,2.6,.64,.55],[3.45,2.26,2.08,.56],[7.12,2.1,1.84,.48],[6.36,1.1,6.87,1.14],[-6.85,1.96,6.52,.53]],
 5:[[-8.26,2.34,1.71,.85],[-6.01,2.06,2.01,.76],[-3.52,1.68,2.26,.71],[-1.44,2.65,.53,.76],
  [1.44,2.65,.53,.76],[3.42,2.39,2.12,.83],[7.1,2.45,1.77,.76],[-1.77,1.56,4.93,.75],[1.77,1.56,4.93,.75]]
};
export function mountHarbour(art,act){
 const plan=harbours[act];
 const lamps={value:new Float32Array(4*lampLimit)};
 lights[act].forEach((lamp,i)=>lamps.value.set(lamp,i*4));
 surface(art.paint,lamps,{look:1});
 photograph(art.finish);
 const model=showcase(art,plan,{title:plan.title,river:plan.river,act,plaqueScale:1.276});
 model.show(true);
 const tick=harbourDetails(art,act,plan);
 const depth=prepass(art);
 let active;
 function illuminate(p){
  if(p===active)return false;
  active=p;
  lamps.value.set(p?[p[0],p[1]-.12,p[2]+.519,1.98]:[0,0,0,0],(lampLimit-1)*4);
  return true;
 }
 return {tick,illuminate,dispose(){
  depth.dispose();
  for(const part of model.parts)part.material.uniforms.map?.value?.dispose();
 }};
}
