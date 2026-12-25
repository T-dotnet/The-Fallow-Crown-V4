// Stands in for the game's painter on the art direction study, through that
// page's import map. The board, rules and figures are the game's own. A look
// restates the light, the materials and the ground the board stands on.
import {makePaint as original} from '/shrine/lacquer.mjs';
export * from '/shrine/lacquer.mjs';
import {noise} from '../diorama/matter.mjs';
import {looks,opening} from './looks.mjs';
import {Color,Vector3} from '../../shrine/vendor/three.module.min.js';

const once=(source,key,value)=>{
 const at=source.lastIndexOf(key);
 if(at<0)throw Error('Looks: missing shader anchor '+key.slice(0,60));
 return source.slice(0,at)+value+source.slice(at+key.length);
};
// Put a block at the end of a shader's main function.
const tail=(source,block)=>{
 const at=source.lastIndexOf('}');
 return source.slice(0,at)+block+source.slice(at);
};
const head=(source,block)=>once(source,'void main(){',block+'\nvoid main(){');
const paintEnd='gl_FragColor=vec4(mist(c,world),reflection>.5?1.:relief);';
// The parts of the plain look that a direction may put away.
const furniture=['Glassfen · Lacquer and gold leaf','Glassfen · Indigo table'];

export async function makePaint(canvas,finish){
 const art=await original(canvas,finish);
 const kept=new Map(),stands=new Map();
 const shared={unitPixels:art.u.unitPixels,ratio:{value:1},lamps:{value:new Float32Array(4*16)}};
 const noon=art.u.sun.value.clone(),flame=new Vector3();
 let look=null,quad=null,turned=true,swept=-1,frames=0;

 function sources(material){
  if(!kept.has(material))kept.set(material,{vertex:material.vertexShader,fragment:material.fragmentShader});
  return kept.get(material);
 }
 function dress(material,build){
  const plain=sources(material),next=look&&build?build(plain):null;
  const vertex=next?.vertex??plain.vertex,fragment=next?.fragment??plain.fragment;
  if(material.vertexShader===vertex&&material.fragmentShader===fragment)return;
  Object.assign(material.uniforms,shared);
  material.vertexShader=vertex;material.fragmentShader=fragment;
  material.needsUpdate=true;
 }
 // Every material belongs to one of a few families. Effects, health bars and
 // the tactical inlay stay as they are, so orders read the same in all looks.
 const lore=fragment=>(/uniform [^;]*\bunitPixels\b/.test(fragment)?'':'uniform float unitPixels;\n')+noise+look.library;
 function family(mesh){
  const f=sources(mesh.material).fragment;
  if(mesh===art.water)return ({fragment})=>({fragment:tail(head(fragment,lore(fragment)),look.water)});
  if(f.includes(paintEnd))return ({fragment})=>({fragment:once(head(fragment,lore(fragment)),
   paintEnd,look.paint+paintEnd.replace('mist(c,world)','c'))});
  if(mesh.name==='The willow at the western crossing')
   return ({fragment})=>({fragment:once(head(fragment,lore(fragment)),'c+=energy*exp',look.willow+'c+=energy*exp').replace('reflection>.5?1.:.53','reflection>.5?1.:'+(look.leaf??'.53'))});
  if(mesh.name==='The four descents')return ({fragment})=>({fragment:tail(head(fragment,lore(fragment)),look.falls)});
  if(mesh.name==='Leaves above the west stair'&&look.drift)return ({fragment})=>({fragment:tail(fragment,look.drift)});
 }
 function sweep(){
  const seen=new Set();
  art.stage.traverse(mesh=>{
   const m=mesh.material;
   if(!m?.isShaderMaterial||seen.has(m)||mesh.userData.stand)return;
   seen.add(m);
   // A mesh this look leaves alone still takes off what the last look put on it.
   dress(m,look&&family(mesh));
  });
 }
 function furnish(){
  for(const name of furniture){
   const mesh=art.hidden.getObjectByName(name);
   if(mesh)mesh.visible=!look;
  }
  if(look&&!stands.has(look))stands.set(look,look.stand(art,shared));
  for(const [owner,stand] of stands)stand.group.visible=owner===look;
  const shore=art.hidden.getObjectByName('Glassfen · Outer shore');
  if(shore)shore.position.y=0;
 }
 function aim(camera){
  // The first pass of a frame is the shadow map. Turn its sun before drawing.
  art.u.sun.value.copy(look?new Vector3(...look.sun).normalize():noon);
  camera.position.copy(art.u.sun.value).multiplyScalar(23);
  camera.lookAt(0,0,0);camera.updateMatrixWorld();
  art.u.sunMatrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 }
 const {gl}=art,render=gl.render.bind(gl),tint=new Color();
 gl.render=(scene,camera)=>{
  if(scene===art.stage){
   if(art.stage.overrideMaterial)aim(camera);
   else{
    if(turned||frames-swept>90){sweep();furnish();swept=frames;turned=false}
    const disc=art.hidden.getObjectByName('Active turn');
    shared.ratio.value=art.u.viewport.value.x/Math.max(1,gl.domElement.clientWidth);
    if(look&&camera===art.camera){
     stands.get(look).tick?.({disc,shore:art.hidden.getObjectByName('Glassfen · Outer shore'),flame});
     gl.setClearColor(tint.setRGB(...look.air),1);gl.clear();
    }
   }
  }else{
   quad??=scene.children.find(o=>o.material?.fragmentShader?.includes('developLens'));
   if(quad)dress(quad.material,look&&(({fragment})=>({fragment:fragment.slice(0,fragment.lastIndexOf('void main(){'))+noise+look.library+look.develop})));
   frames++;
  }
  render(scene,camera);
 };
 function wear(id){
  look=looks.find(l=>l.id===id)?.make?.()??null;
  document.documentElement.dataset.look=look?id:'gilded';
  turned=true;art.looksChanged?.();
 }
 // One maker per look, so its shaders and stand are only built once.
 for(const l of looks)if(l.make){let made;const make=l.make;l.make=()=>made??=make()}
 wear(opening());
 addEventListener('looks:wear',e=>wear(e.detail));
 return art;
}
