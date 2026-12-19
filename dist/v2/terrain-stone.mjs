import * as T from '../shrine/vendor/three.module.min.js';
import {finishes} from '../shrine/finishes.mjs';
import {stonework} from '../shrine/stonework.mjs';

// Relative to a common limestone block, each slab is washed with one
// second pigment. A thumbnail of the painted material and the paper's
// broken fibres are enough to turn those washes into veins at close range.
const stoneFragment=`
uniform sampler2D grain,atlas,shadowInk;
uniform vec3 sun,eye,spell,energy;
uniform float bias,sea,reflection,clockTime,climate,detailTier;
varying vec3 world,norm,col,brush;
varying vec2 st;
varying float mode;
varying vec4 sunCoord;
float sat(float v){return clamp(v,0.,1.);}
float sunlight(float nl){
 vec3 d=sunCoord.xyz*.5+.5;
 float z=d.z-.00029-(1.-nl)*.00077;
 vec2 k=vec2(1.05,.46)*bias;
 float s=step(z,texture2D(shadowInk,d.xy+k).r)+step(z,texture2D(shadowInk,d.xy-k).r)+
   step(z,texture2D(shadowInk,d.xy+vec2(-k.y,k.x)).r)+step(z,texture2D(shadowInk,d.xy+vec2(k.y,-k.x)).r);
 return mix(s*.25,1.,smoothstep(.475,.499,max(abs(d.x-.5),abs(d.y-.5))));
}
vec3 swatch(vec2 cell,vec2 uv){
 vec2 tile=fract(uv*.5)*2.-1.;
 vec2 slope=sign(tile)*vec2(-.952/3.,.952/2.);
 vec2 tc=(cell+.976-abs(tile)*.952)/vec2(3.,2.);
 return textureGrad(atlas,vec2(tc.x,1.-tc.y),dFdx(uv)*slope,dFdy(uv)*slope).rgb;
}
${finishes}
${stonework}
void main(){
 if(reflection>.5 && world.y<sea-.015)discard;
 vec3 n=normalize(norm);
 if(dot(n,eye)<.0)n=-n;
 float nl=sat(dot(n,sun)),up=sat(n.y);
 float shade=sunlight(nl);
 float daylight=shade*smoothstep(-.05,.34,dot(n,sun))*mix(.65,1.,nl);
 vec2 p=brush.xy;
 vec4 brushA=texture2D(grain,p*vec2(.242,.347)+col.gr*1.83);
 vec4 brushB=texture2D(grain,p*vec2(.641,.49)+brushA.r*.052);
 vec2 limestone=vec2(2.,1.);
 vec3 stone=swatch(limestone,p*vec2(.272,.224)+col.rg*2.9+vec2(.058*brushA.r,-.019*brushB.r));
 float mottling=dot(stone,vec3(.31,.52,.17))-.357;
 float weather=.89*(brushA.r-.5)+.46*(brushB.r-.5)+.49*(brushA.g-.5);
 float chips=.55*(brushA.a-.5)+.57*(brushB.a-.5);
 float dust=brushB.g-.5;
 float crest=pow(sat(dot(normalize(eye+sun),n)),14.);
 float fresnel=pow(1.-sat(dot(n,eye)),4.);
 float wet=1.-smoothstep(-.19,.41,world.y-sea+weather*.14);
 vec3 c=vec3(0.);
 float relief=1.;
 if(mode<.5){
  vec3 shaded=vec3(.583,.604,.674)+up*vec3(.121,.126,.152);
  vec3 lit=vec3(.909,.857,.797)+up*vec3(.136,.151,.142);
  vec3 light=mix(shaded,lit,daylight);
  float veil=mix(.481,.375,up);
  float sketch=clamp(.961+.253*weather+.116*dust+mottling*.764+chips*veil,.55,1.34);
  vec3 base=col*sketch;
  // Pools of blue stone and rosier seams of limestone, with a bright
  // thread on the sunward edge of the split.
  float vein=abs(brushA.r+.116*dust+.22*brushB.r-.578);
  float pen=max(fwidth(vein)*.33,.012);
  float fracture=1.-smoothstep(.001,.036+pen,vein);
  float tracer=1.-smoothstep(.0,.012+pen,abs(vein-.029));
  float blue=smoothstep(.34,.634,brushA.r+.07*dust);
  base+=mix(vec3(.032,.025,-.031),vec3(-.052,-.009,.017),blue);
  base+=vec3(.11,.087,.046)*tracer-vec3(.11,.08,.04)*fracture;
  base+=vec3(.263,.142,.017)*smoothstep(.055,.218,stone.r-stone.b);
  // Only the upper marble faces carry the local coordinates. Keep the
  // Choir's pale veins and gold inlay separate from the cut limestone.
  bool paving=st.x>1.49&&st.y>1.49;
  bool fine=engraving>.5&&detailTier>0.&&reflection<.5;
  if(paving)terrace(base,st-2.,world,brushA,mottling,sun,fine);
  c=base*light;
  vec2 lip=.5-abs(fract(world.xz+.5)-.5);
  float lichen=1.-smoothstep(.015,.205,min(lip.x,lip.y));
  float stains=smoothstep(.53,.836,brushB.g-.33*weather+.129*(brushB.b-.5));
  float growth=mix(wet,lichen,up)*stains;
  c=mix(c,vec3(.288,.29,.158)*light,.649*growth);
  c*=1.-wet*.146;
  c+=vec3(.074,.131,.105)*wet*(.66+.23*cos(world.x*10.+world.z*5.+clockTime*2.));
  c+=vec3(.097,.109,.13)*crest*shade*(.27+wet+.31*dust);
  c+=vec3(.17,.137,.075)*smoothstep(.206,.367,dust+chips);
  if(paving&&detailTier>0.&&reflection<.5){
   c=surfaceLight(c,world,n,sun,daylight,brushA,mottling,wet,0.,false,true);
   if(fine)c=mix(c,tablet(c,p,limestone,col,brushA,daylight,wet,0.,true,false,true,world,sun,mottling),.62);
  }
 }else if(mode<1.5){
  // The cut faces are laid in concentric courses. Their latitudes catch
  // different levels of gold as the view passes over the floor.
  relief=.45;
  float leaf=smoothstep(.41,.718,brushA.g+weather*.126);
  vec3 light=mix(vec3(.865,.72,.687),vec3(1.14,1.13,1.01),daylight);
  float spark=sin(dot(n,eye)*10.7+world.z*2.7+world.x*1.2+brushA.r*4.3);
  c=col*light*(.907+.21*leaf+.162*weather+.25*chips+.131*dust);
  c+=vec3(1.,.719,.357)*(up*.057+leaf*.088+.067*fresnel+.066*crest+.125*pow(sat(spark),5.)*shade);
  float bole=smoothstep(.22,.38,-dust-.48*weather-.37*chips);
  c=mix(c,vec3(.41,.209,.091),bole*.58);
 }else{
  relief=.736;
  vec3 light=mix(vec3(.844,.824,.919),vec3(1.142,1.053,.936),daylight);
  c=col*light*(.99+.337*weather+.411*mottling+.35*chips);
  c+=vec3(.061,.108,.122)*pow(sat(crest+.188*dust),3.);
 }
 c-=max(c-.86,0.)*.65;
 vec3 ray=spell-world;
 c+=energy*(.31+.69*sat(dot(n,ray*inversesqrt(dot(ray,ray)+.0001))))/(1.+2.6*dot(ray,ray));
 gl_FragColor=vec4(c,reflection>.5?1.:relief);
}`;

export function masonry(art){
 if(!art.paint?.vertexShader)return art.paint;
 return new T.ShaderMaterial({
  uniforms:art.u,
  vertexShader:art.paint.vertexShader,
  fragmentShader:stoneFragment,
  side:T.DoubleSide
 });
}
