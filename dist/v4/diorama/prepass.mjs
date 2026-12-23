// The scanned surfaces cost more per pixel than the painted ones. Lay down
// the depth of the scenery first, so only the visible stone is ever shaded.
// The proxies live in art.hidden, which the shadow and mirror passes skip.
import {Mesh,Matrix4,ShaderMaterial} from '../../shrine/vendor/three.module.min.js';

export function prepass(art,least=1500){
 const {paint}=art,gone=new Matrix4().makeScale(0,0,0),proxies=[];
 const material=new ShaderMaterial({vertexShader:paint.vertexShader,uniforms:paint.uniforms,defines:{...paint.defines},side:paint.side,
  fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4});
 const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
 art.stage.traverse(o=>{
  if(o.isMesh&&!o.isInstancedMesh&&o.material===paint&&(o.geometry.index||o.geometry.attributes.position).count/3>=least)proxies.push(o);
 });
 for(const [i,source] of proxies.entries()){
  const mesh=proxies[i]=new Mesh(source.geometry,material);
  mesh.name='Diorama · depth';mesh.renderOrder=-100;mesh.frustumCulled=false;
  mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=false;
  mesh.onBeforeRender=()=>{mesh.geometry=source.geometry;mesh.matrixWorld.copy(shown(source)?source.matrixWorld:gone)};
  art.hidden.add(mesh);
 }
 return {count:proxies.length,dispose(){material.dispose();for(const m of proxies)m.removeFromParent()}};
}
