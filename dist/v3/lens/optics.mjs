// The court uses an orthographic camera. With the resolved Z attachment
// and the vertical screen coordinate we can recover a point on the ground
// even on a raised terrace, an archer's head or the back of a tall statue.
export const guardLimit=16;
export function lensShader(){return `
uniform vec4 lensPlane; // xz normal in the camera bearing, offset, clear half-width
uniform vec4 lensFrame; // width and height in world units, cosine and sine of pitch
uniform vec3 lensSpec;  // falloff in world units, aperture in pixels, eye minus near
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
vec4 lensPair(ivec2 p,ivec2 last,ivec2 d,float z,float radius){
 float reach=length(vec2(d));
 float tolerance=clamp(2.6*reach*pixel.x*lensFrame.x,.115,.39);
 float weight=1.-smoothstep(radius*.26,radius+.83,reach);
 return weight*(lensTap(p+d,last,z,tolerance)+lensTap(p-d,last,z,tolerance));
}
vec3 developLens(vec3 colour,vec3 pigment){
 if(lensSpec.y<=0.)return colour;
 ivec2 p=ivec2(gl_FragCoord.xy),last=textureSize(sceneDepth,0)-1;
 float z=texelFetch(sceneDepth,p,0).r;
 vec2 screen=(tex-.5)*lensFrame.xy;
 float forward=(lensSpec.z-z*depthRange)*lensFrame.z-screen.y*lensFrame.w;
 vec2 ground=vec2(screen.x,forward);
 float dist=abs(dot(ground,lensPlane.xy)-lensPlane.z);
 float radius=lensSpec.y*smoothstep(lensPlane.w,lensPlane.w+lensSpec.x,dist);
 if(radius<=.07)return colour;
 // Leave the entire miniature in focus, including heads, raised swords
 // and feet. These are world-space footprints, never screen-space holes.
 float clear=1.;
 for(int i=0;i<${guardLimit};i++){
  if(i>=lensCount)break;
  vec3 hero=lensGuards[i];
  vec2 offset=ground-hero.xy;
  clear=min(clear,(dot(offset,offset)-hero.z*hero.z)/(.84*hero.z+.1764));
 }
 radius*=smoothstep(0.,1.,clear);
 if(radius<=.07)return colour;
 // Fixed opposite pairs keep the blur quiet on slow moves. Grow the
 // aperture by weight, never by jittering or snapping the sample pattern.
 vec4 sum=vec4(pigment,1.);
 sum+=lensPair(p,last,ivec2(1,0),z,radius)+lensPair(p,last,ivec2(0,1),z,radius);
 sum+=lensPair(p,last,ivec2(1,1),z,radius)+lensPair(p,last,ivec2(1,-1),z,radius);
 if(radius>1.4){
  sum+=lensPair(p,last,ivec2(2,1),z,radius)+lensPair(p,last,ivec2(2,-1),z,radius);
  sum+=lensPair(p,last,ivec2(1,2),z,radius)+lensPair(p,last,ivec2(-1,2),z,radius);
  if(radius>2.17)sum+=lensPair(p,last,ivec2(3,0),z,radius)+lensPair(p,last,ivec2(0,3),z,radius);
 }
 // A narrow silhouette may have no trustworthy neighbours. Keep its
 // contact shade and fine engraving instead of lifting a bright rim.
 float coverage=smoothstep(1.,2.15,sum.a);
 return mix(colour,sum.rgb/sum.a,coverage*smoothstep(.07,.96,radius));
}
`}

// The same physical aperture should survive switching between Retina,
// Adaptive and a low-power phone. Limit the tap count on slower surfaces.
export function aperture(radius,{detailed,px,mode},coarse){
 const limit=!detailed?1.4:coarse&&mode!=='high'||mode==='balanced'?2.17:3.52;
 return Math.min(limit,radius*px);
}
