// The court uses an orthographic camera. With the resolved Z attachment
// and the vertical screen coordinate we can recover a point on the ground
// even on a raised terrace, an archer's head or the back of a tall statue.
export const guardLimit=16;
export function lensShader(){return `
uniform vec4 lensPlane; // xz normal in the camera bearing, offset, clear half-width
uniform vec4 lensPrior;
uniform float lensHold;
uniform vec4 lensFrame; // width and height in world units, cosine and sine of pitch
uniform vec3 lensSpec;  // falloff in world units, aperture in pixels, eye minus near
uniform bool lensWide;
uniform int lensBudget;
uniform float lensRim;
uniform float lensRimRadius;
uniform int lensCount;
uniform vec3 lensGuards[${guardLimit}];

// Each pigment sample uses the identical depth texel. Linear colour taps
// paired with nearest Z would otherwise carry a bright weapon or a dark
// silhouette into the hazy water behind it.
vec4 lensTap(ivec2 p,ivec2 last,float z,float tolerance){
 p=clamp(p,ivec2(0),last);
 float jump=abs(texelFetch(sceneDepth,p,0).r-z)*depthRange;
 float w=1.-smoothstep(tolerance*.29,tolerance,jump);
 return vec4(texelFetch(picture,p,0).rgb,1.)*w;
}
// The wide view already protects each unit's silhouette. Sample the
// existing mip chain at a six-point aperture, keeping an idle board
// inexpensive even when almost half of a portrait screen is water.
vec3 wideLens(float radius){
 float lod=log2(max(1.,radius*.65));
 vec2 r=pixel*(radius*.575);
 vec2 a=r*vec2(.966,.259),b=r*vec2(.259,.966),c=r*vec2(-.707,.707);
 vec3 sum=textureLod(picture,tex,lod).rgb*2.;
 sum+=textureLod(picture,tex+a,lod).rgb+textureLod(picture,tex-a,lod).rgb;
 sum+=textureLod(picture,tex+b,lod).rgb+textureLod(picture,tex-b,lod).rgb;
 sum+=textureLod(picture,tex+c,lod).rgb+textureLod(picture,tex-c,lod).rgb;
 return sum*.125;
}
vec3 developLens(vec3 colour,vec3 pigment){
 if(lensSpec.y<=0.)return colour;
 ivec2 p=ivec2(gl_FragCoord.xy),last=textureSize(sceneDepth,0)-1;
 float z=texelFetch(sceneDepth,p,0).r;
 vec2 screen=(tex-.5)*lensFrame.xy;
 float forward=(lensSpec.z-z*depthRange)*lensFrame.z-screen.y*lensFrame.w;
 vec2 ground=vec2(screen.x,forward);
 float dist=abs(dot(ground,lensPlane.xy)-lensPlane.z);
 // Keep the full combat path sharp. Give the near and far edges the
 // gentle falloff from the Glassfen focus proof at the normal pitch.
 // On phones the board fills the width. Scale its focus area with
 // that width instead of pushing the soft rim behind the top/bottom HUD.
 float portrait=clamp(lensFrame.y/lensFrame.x,1.,2.42);
 float positionOnPlate=abs(((tex.y-.492)*portrait+.076*(tex.x-.5))*11.);
 float edge=smoothstep(1.34,5.32,positionOnPlate);
 // Evaluate each lens exactly as it looks on either side of the transition.
 // Switching kernels at one zoom, even with equal radii, flashes on gilding.
 vec3 rimColour=colour;
 if(lensWide||lensRim>0.){
  float wideDist=abs(dot(ground,normalize(vec2(.21,1.))));
  float rim=mix(positionOnPlate,clamp(wideDist,positionOnPlate-.68,positionOnPlate+.68),.16);
  float radius=(lensWide?lensSpec.y:lensRimRadius)*smoothstep(1.34,5.32,rim);
  if(radius>.07){
   float clear=1.;
   for(int i=0;i<${guardLimit};i++){
    if(i>=lensCount)break;
    vec3 hero=lensGuards[i];
    vec2 offset=(screen-hero.xy)*vec2(1.,.79);
    clear=min(clear,(length(offset)-hero.z)/1.10);
   }
   radius*=smoothstep(0.,1.,clear);
   if(radius>.07)rimColour=mix(colour,wideLens(radius),smoothstep(.07,.96,radius));
  }
  if(lensWide)return rimColour;
 }
 float depth=smoothstep(lensPlane.w,lensPlane.w+lensSpec.x,dist);
 // Blend the old and new circles of confusion before sampling. Rotating
 // a plane instead would sweep sharp detail across unrelated scenery.
 if(lensHold>0.){
  float oldDist=abs(dot(ground,lensPrior.xy)-lensPrior.z);
  depth=mix(depth,smoothstep(lensPrior.w,lensPrior.w+lensSpec.x,oldDist),lensHold);
 }
 float radius=lensSpec.y*depth*mix(.875,1.,edge);
 if(radius<=.07)return mix(colour,rimColour,lensRim);
 // The same disk at every frame avoids shimmer on gold trim. Bound
 // the number of opposing pairs on mobile and at small apertures.
 vec4 sum=vec4(pigment,1.);
 vec2 disk=vec2(1.,0.);
 const mat2 stepAngle=mat2(-.737368879,.675490294,-.675490294,-.737368879);
 int pairs=radius<=1.4?4:radius<=2.17?8:radius<=3.52?10:radius<=6.6?17:23;
 pairs=min(pairs,lensBudget);
 for(int i=0;i<23;i++){
  if(i>=pairs)break;
  disk=stepAngle*disk;
  float t=(float(i)+.5)/float(pairs);
  vec2 edgeTap=disk*sqrt(t)*radius;
  ivec2 offset=ivec2(round(edgeTap));
  float tolerance=clamp(4.5*length(edgeTap)*pixel.x*lensFrame.x,.16,.68);
  sum+=(1.-.55*t)*(lensTap(p+offset,last,z,tolerance)+lensTap(p-offset,last,z,tolerance));
 }
 // A narrow silhouette may have no trustworthy neighbours. Keep its
 // contact shade and fine engraving instead of lifting a bright rim.
 float coverage=smoothstep(1.,2.15,sum.a);
 vec3 closeColour=mix(colour,sum.rgb/sum.a,coverage*smoothstep(.07,.96,radius));
 return mix(closeColour,rimColour,lensRim);
}
`}

// The same physical aperture should survive switching between Retina,
// Adaptive and a low-power phone. Limit the tap count on slower surfaces.
export function aperture(radius,{detailed,px,mode},coarse,wide=false){
 // Cap taps separately from distance. A phone at 2.35× used to clamp
 // the whole effect below one CSS pixel, even at peak magnification.
 const limit=!detailed?2.7:mode==='balanced'?5.1:coarse&&mode!=='high'?7.2:8.8;
 return Math.min(limit,wide?6.6:8.8,radius*px);
}
