// The stage and the cast share a paint program. Reserve the high bit of
// the packed surface byte on costume meshes, including their individual
// face materials. The vertex shader removes the bit before shading.
const marked=new WeakSet();
export function paintFigure(root){
 root?.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.material?.uniforms?.pigments)return;
  const surface=mesh.geometry.getAttribute('surface');
  if(!surface||marked.has(surface))return;
  const tags=surface.array;
  for(let i=0;i<tags.length;i++)if(tags[i]<128)tags[i]+=128;
  marked.add(surface);
 });
}

// Use larger, quieter planes than the stone around the figures. The
// brush direction comes from each unposed limb and survives turns, hits
// and reflections. Keep the face paintings clear of metallic highlights.
export const figurePaint=`
 if(figure>.5&&abs(mode-3.)>.25&&abs(mode-11.)>.25){
  float farView=1.-smoothstep(85.,238.,unitPixels);
  float grainMark=(tooth+.34*fleck);
  float turn=dot(n,normalize(vec3(-.45,.8,.34)))+.065*grainMark;
  float warmPlane=smoothstep(.19,.31,turn+.31*key);
  float edgeLine=smoothstep(.57,.88,fres+.037*grainMark);
  vec3 pen=vec3(.105,.049,.077);
  if(abs(mode-5.)<.25||abs(mode-9.)<.25){
   // Pigment remains readable under deep brims. Allow gentle turning
   // shadow at the temple, keeping the drawn brows and lashes dark.
   c=mix(c,base,.78)*vec3(1.035,1.027,1.016);
   c*=.94+.09*warmPlane;
   #ifdef RESIDENT_WASH
   // Let light travel over the bridge, eyelids and the turn of the
   // cheek. The shadow cast by the headwear stays attached to the brow.
   float brim=smoothstep(.15,.19,restPoint.y+.29*abs(restPoint.x));
   c*=1.+.087*clamp(lit,-.85,.84)+.062*n.y-.16*brim;
   #endif
   c=mix(c,pen,.27*edgeLine);
   #ifdef CLOSE_PORTRAITS
   // Two subpixel brush impressions, bound to the unposed head. Fade
   // the dry pigment off the dark lashes and the silhouette.
   if(unitPixels>650.&&detailTier>.58&&reflection<.5){
    vec2 uv=restPoint.xy*vec2(2.84,3.61);
    vec2 dx=dFdx(uv),dy=dFdy(uv),offset=.25*(dx+dy);
    float tooth=.5*(textureGrad(gouache,uv-offset,dx,dy).g+textureGrad(gouache,uv+offset,dx,dy).g)-.54;
    float pressure=smoothstep(650.,1460.,unitPixels)*smoothstep(.085,.39,c.g)*(1.-edgeLine);
    c+=vec3(.137,.114,.094)*tooth*pressure;
   }
   #endif
  }else{
   bool gilt=abs(mode-1.)<.25&&col.r-col.b>.16;
   bool skin=abs(mode-10.)<.25;
   vec3 pigment=mix(base,col,.15);
   vec3 shadow=pigment*vec3(.63,.62,.74)+vec3(.051,.03,.073);
   vec3 lightSide=pigment*vec3(1.09,1.02,.94)+vec3(.062,.047,.035);
   vec3 flatTint=mix(shadow,lightSide,warmPlane);
   float shine=smoothstep(.68,.8,turn+.33*key);
   if(gilt){
    flatTint=mix(vec3(.7,.338,.12),vec3(1.,.751,.343),warmPlane);
    flatTint+=vec3(.19,.207,.32)*shine;
   }else if(skin){
    flatTint+=vec3(.106,.073,.035);
   }else{
    flatTint+=vec3(.117,.085,.054)*shine;
   }
   flatTint+=vec3(.059,.049,.037)*grainMark;
   c=mix(c,flatTint,(gilt?.48:.49)+.23*farView);
   // Dark ink at the silhouette, a short shell-gold dash just inside it.
   float dash=smoothstep(.42,.53,fres)*(1.-edgeLine)*shine;
   c+=vec3(.207,.146,.068)*dash;
   c=mix(c,pen,edgeLine*(gilt?.39:.69-.21*farView));
   relief*=.67;
  }
 }
`;
