import * as T from '../../shrine/vendor/three.module.min.js';
import {sequence} from '../../prologue/chronicle.mjs';
import {sin,cos,PI,clamp} from '../../shrine/forge.mjs';
import {skyCloth,woodcut} from './panorama.mjs';
import {basin} from './valley.mjs';
import {flood as row,passage} from './quays.mjs';
import {engineer as bench,exile as winter,treatment} from './workshop.mjs';

function stage(id,dress){
 const shot=sequence.find(s=>s.id===id),duration=shot.end-shot.start;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.036,112);
 const storm=id==='flood',late=id==='ana'||id==='exile';
 const backdrop=skyCloth(scene,{star:[-.237,.164],storm});
 const air=new T.HemisphereLight(storm?0x9dbedb:late?0xaaa8ce:0xffefdb,0x884330,storm?.91:1.226);
 const key=new T.DirectionalLight(storm?0xc4ebff:0xffddb0,storm?1.7:2.34);
 key.position.set(-4.62,6.17,2.4);
 const rim=new T.DirectionalLight(storm?0x74aaee:0xffbc7f,storm?1.52:1.34);
 rim.position.set(3.73,3.12,-5.84);
 scene.add(air,key,rim);
 scene.fog=new T.FogExp2(storm?0x294251:late?0x322635:0xe5a677,storm?.067:late?.041:.0097);
 const animate=dress(scene,{key,air,rim});
 woodcut(scene,.574);
 const span=id==='valley'?13:id==='vesna'?6.8:5.2;
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);
 key.position.multiplyScalar(2.47);
 Object.assign(key.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:41});
 key.shadow.camera.updateProjectionMatrix();
 key.shadow.bias=-.00029;key.shadow.normalBias=.014;
 if(id==='vesna'){key.target.position.set(0,.52,3.6);scene.add(key.target)}
 scene.traverse(o=>{
  if(o.isMesh&&o.material?.isMeshStandardMaterial)o.castShadow=o.receiveShadow=true;
 });
 const target=new T.Vector3();
 function tick(time,aspect=1,reduced=false){
  const t=reduced?duration*.49:clamp(time-shot.start,0,duration);
  const u=t/duration;
  backdrop.step(t,storm?.17:late?.18:.478+.143*u);
  animate(t,u,(at,yaw,pitch,wide,narrow)=>{
   target.set(...at);
   const half=Math.tan(PI*camera.fov/360);
   const height=Math.max(narrow/aspect,wide/Math.min(2.4,Math.max(1.58,aspect)));
   const d=height/(2*half);
   camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(d).add(target);
   camera.lookAt(target);camera.aspect=aspect;
   // The eye line sits slightly above the subtitle band on portrait and TV.
   camera.setViewOffset(1000*aspect,1000,0,aspect<.83?35:45,1000*aspect,1000);
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
  });
  return true;
 }
 function dispose(){
  const owned=new Set();
  scene.traverse(o=>{
   if(o.material){owned.add(o.material);if(o.material.map)owned.add(o.material.map)}
   if(o.geometry&&!o.isSprite)owned.add(o.geometry);
  });
  for(const asset of owned)asset.dispose();
  key.shadow.dispose();
  scene.clear();
 }
 tick(shot.start,1);
 return {scene,camera,tick,dispose};
}

export const valley=()=>stage('valley',scene=>basin(scene));
export const vesna=()=>stage('vesna',scene=>basin(scene,{promise:true}));
export const flood=()=>stage('flood',row);
export const home=()=>stage('home',passage);
export const engineer=()=>stage('engineer',bench);
export const exile=()=>stage('exile',winter);
export const ana=()=>stage('ana',treatment);
