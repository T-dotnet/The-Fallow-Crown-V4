// The tilt inclines the board's depth plane through the miniatures.
// As the camera enters a duel, the plane settles along the attack path.
export const tiltWeight=.24;

export function lensShader(){return `
uniform vec4 lensPlane; // horizontal axis, offset, clear half-width
uniform vec4 lensPrior;
uniform float lensHold;
uniform vec4 lensFrame; // world width and height, cosine and sine of pitch
uniform vec3 lensSpec;  // falloff, aperture in raster pixels, eye minus near
uniform float lensTilt;

// A single continuous circle of confusion. The distance comes from the
// painted surface, not a cutout around the feet or a band across the window.
float defocus(vec2 uv,float z){
 vec2 screen=(uv-.5)*lensFrame.xy;
 float forward=(lensSpec.z-z*depthRange)*lensFrame.z-screen.y*lensFrame.w;
 // Both subjects share the board contribution to tilt, even when their
 // action axes differ. Blend defocus without sweeping a plane across them.
 vec2 ground=vec2(screen.x,forward);
 float tilt=(-screen.y/max(.1,lensFrame.w)-forward)*lensTilt*lensPlane.y;
 float d=abs(dot(ground,lensPlane.xy)+tilt-lensPlane.z);
 float t=smoothstep(lensPlane.w,lensPlane.w+lensSpec.x,d);
 float blur=t*mix(.46,1.,t);
 if(lensHold>0.){
  float prior=abs(dot(ground,lensPrior.xy)+tilt-lensPrior.z);
  float p=smoothstep(lensPrior.w,lensPrior.w+lensSpec.x,prior);
  blur=mix(blur,p*mix(.46,1.,p),lensHold);
 }
 return blur;
}

// Extend the near blur a fraction of its radius onto the surface behind it.
// Otherwise a blurred moving sleeve can still leave a razor-sharp contour.
float foreground(vec2 offset,float z){
 vec2 uv=clamp(tex+offset*pixel,.5*pixel,1.-.5*pixel);
 float other=textureLod(sceneDepth,uv,0.).r;
 return smoothstep(.12,.6,(z-other)*depthRange)*defocus(uv,other);
}

// A sharp foreground occludes a soft backdrop. An out-of-focus foreground
// can blend with the colours behind it, including at hair and cloak edges.
vec4 lensTap(vec2 offset,float lod,float z,float reach){
 vec2 uv=clamp(tex+offset*pixel,.5*pixel,1.-.5*pixel);
 float other=textureLod(sceneDepth,uv,0.).r;
 float nearer=smoothstep(.045,.38,(z-other)*depthRange);
 float cover=smoothstep(.46*reach,1.12*reach,defocus(uv,other));
 float weight=mix(1.,cover,nearer);
 vec3 tap=textureLod(picture,uv,lod).rgb;
 // Accumulate a little more light from gold and enamel than from shadow.
 weight*=1.+.34*dot(tap,vec3(.27,.59,.14));
 return vec4(tap,1.)*weight;
}

vec3 developLens(vec3 colour,vec3 pigment){
 if(lensSpec.y<=0.)return colour;
 float z=texelFetch(sceneDepth,ivec2(gl_FragCoord.xy),0).r;
 float blur=defocus(tex,z);
 if(blur<.7&&lensSpec.y>2.){
  vec2 side=vec2(.21,.08)*lensSpec.y;
  vec2 up=vec2(-side.y,side.x);
  float nearField=foreground(side,z)+foreground(-side,z)+foreground(up,z)+foreground(-up,z);
  float spread=(1.-smoothstep(.36,.7,blur))*smoothstep(2.,4.,lensSpec.y);
  blur+=max(0.,nearField*.25-blur)*spread;
 }
 float radius=lensSpec.y*blur;
 if(radius<=.12)return colour;
 // Keep the same aperture pattern throughout a shot. A soft, overlapping
 // footprint on the existing colour pyramid fills gaps between the taps
 // without a stippled rim or a sharp duplicate of the original silhouette.
 float lod=max(0.,log2(radius*.46));
 vec3 centre=textureLod(picture,tex,lod).rgb;
 vec4 sum=vec4(mix(pigment,centre,min(1.,lod)),1.);
 vec2 disk=vec2(1.,0.);
 const mat2 stepAngle=mat2(-.737368879,.675490294,-.675490294,-.737368879);
 int pairs=detailTier<.6?4:8;
 for(int i=0;i<8;i++){
  if(i>=pairs)break;
  disk=stepAngle*disk;
  float t=(float(i)+.5)/float(pairs);
  float r=sqrt(t);
  vec2 offset=disk*(radius*r);
  float reach=blur*r;
  sum+=exp(-1.35*t)*(lensTap(offset,lod,z,reach)+lensTap(-offset,lod,z,reach));
 }
 return mix(colour,sum.rgb/sum.a,smoothstep(.12,1.48,radius));
}
`}

// Cap the visual radius in CSS pixels first. Adaptive resolution and
// Retina displays only change the raster footprint, never the focus plane.
export function aperture(radius,{detailed,px,mode},coarse,wide=false){
 if(!detailed)return Math.min(1.4,radius*px);
 const limit=coarse&&mode!=='high'||mode==='balanced'?2.17:coarse?3.52:wide?6.6:7.92;
 return Math.min(limit,radius)*px;
}
