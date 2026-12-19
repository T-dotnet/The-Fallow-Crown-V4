import {ShaderMaterial,MeshBasicMaterial} from '../shrine/vendor/three.module.min.js';

// This only replaces the bird's finish during the final half-second. Keep
// the live lacquer uniforms (detail tier, shadows, textures, dusk) by
// reference. A threshold rather than transparency preserves depth testing.
function makeAsh(paint,base){
 const source=paint?.fragmentShader;
 if(!paint?.isShaderMaterial||!source.includes('void main()')||!source.includes('restPoint'))
  return new MeshBasicMaterial({color:0xffb356,transparent:true,depthWrite:false});
 return new ShaderMaterial({
  uniforms:{...paint.uniforms,ashLevel:{value:0},perchHeight:{value:base}},
  defines:{...paint.defines},vertexShader:paint.vertexShader,side:paint.side,
  fragmentShader:source.replace('void main()','void plumage()')+`
uniform float ashLevel,perchHeight;
void main(){
 plumage();
 vec3 chip=floor(restPoint*25.0);
 float ember=fract(sin(dot(chip,vec3(14.323,98.311,37.61)))*1387.12);
 float tongues=sin(13.27*world.x+3.17*world.y)*cos(12.83*world.z+5.58*world.x);
 float h=(world.y-perchHeight)*.138+ember*.091+.066*tongues;
 float edge=h-mix(-.259,1.507,ashLevel);
 if(edge<0.)discard;
 vec3 gilded=mix(vec3(.853,.109,.018),vec3(1.322,1.034,.536),ember);
 gl_FragColor.rgb=mix(gilded,gl_FragColor.rgb,smoothstep(.037,.195,edge));
}`
 });
}
export function ashFall(root,art,home){
 let ash,active=false;
 function move(k){
  if(k>0){
   ash??=makeAsh(art.paint,home[1]);
   if(ash.isShaderMaterial)ash.uniforms.ashLevel.value=k;
   else ash.opacity=1-k;
  }
  if(active===(k>0))return;
  active=k>0;
  // The global shadow pass uses a depth-only override. Once a ragged edge
  // opens, retire the solid shadow and reflection along with the silhouette.
  (active?art.hidden:art.solids).add(root);
  root.traverse(node=>{if(node.isMesh)node.material=active?ash:art.paint});
 }
 move.dispose=()=>{move(0);ash?.dispose()};
 return move;
}
