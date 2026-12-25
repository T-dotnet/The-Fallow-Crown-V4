// /shrine/cinema-optics.mjs. V4a softens the set around the players and lays a
// glow over them. The battles show their brushwork from edge to edge, so this
// keeps only a light falloff at the frame and a thin haze behind the players.
import {optics as original} from '../../shrine/cinema-optics.mjs';
const layer=`
 uniform sampler2D ink,depthMap;
 uniform float nearPlane,span,quality,embers;
 varying vec2 uv0;
 void main(){
  float z=texture2D(depthMap,uv0).r*(90.-nearPlane)+nearPlane-27.;
  float far=smoothstep(.5,2.6,z/max(span,.7))*quality;
  vec3 air=mix(vec3(.073,.151,.208),vec3(.263,.093,.032),embers);
  float edge=smoothstep(.35,1.25,length((uv0-.5)*vec2(1.7,1.43)));
  // Both are tints over the finished picture, never a blurred copy of it.
  gl_FragColor=vec4(air*(1.-edge),clamp(.3*far+.24*edge,0.,.46));
 }
`;
export const optics=(art,reel)=>original(art,reel,layer);
