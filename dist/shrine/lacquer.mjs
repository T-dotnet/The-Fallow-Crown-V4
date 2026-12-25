import {finishes,carvingStrength} from './finishes.mjs';
import {engrave,engravingPlate,mobileSize} from './handcut.mjs';
import {edgeLight} from './edge-light.mjs';
import {coatShader,coatSize,coatPlate} from './coat.mjs';
import {stonework,reflectedLight} from './stonework.mjs';
import {iconWork,markFacings} from './icon-work.mjs';
import {packPaintedMeshes} from './mesh-storage.mjs';
import {portraitFrames} from './portrait-refresh.mjs';
import {mobileDisplay,rasterSize,surfaceDetail} from './resolution.mjs';
import {aperture,guardLimit,lensShader} from '../v3/lens/optics.mjs';
import * as T from './vendor/three.module.min.js';
import {rng,clamp,add,mul,cos,sin,PI} from './forge.mjs';

const common=`
uniform float clockTime,sea,tide,veil,night,climate,reach;
uniform float detailTier;
uniform vec3 horizon,deepTint,shoalTint;
uniform sampler2D grain,atlas;
uniform vec3 flame,spell,energy;
uniform vec2 wake;
float sat(float v){return clamp(v,0.,1.);}
// Six hand-painted 512px cells. Mirror the boundaries and take derivatives
// before wrapping so the seams do not choose a blurry mip level.
vec3 swatch(vec2 cell,vec2 uv){
 vec2 tile=fract(uv*.5)*2.-1.;
 vec2 tc=(cell+.976-abs(tile)*.952)/vec2(3.,2.);
 vec2 slope=sign(tile)*vec2(-.952/3.,.952/2.);
 return textureGrad(atlas,vec2(tc.x,1.-tc.y),dFdx(uv)*slope,dFdy(uv)*slope).rgb;
}
vec3 mist(vec3 c,vec3 p){
 float distanceXZ=length(p.xz*.94)*reach;
 float farBank=climate>5.5?smoothstep(8.44,17.92,distanceXZ):smoothstep(5.5,17.,distanceXZ);
 float h=exp(-max(0.,p.y-.1)*1.13);
 vec3 air=climate>.5?horizon:mix(vec3(.055,.108,.122),vec3(.11,.18,.28),night);
 float opacity=clamp(farBank*.87+veil*(.14+.24*h),0.,.94);
 // Finish the fade before the water plane ends in low-angle shots.
 return mix(c,air+vec3(.32,.33,.32)*veil,mix(opacity,1.,smoothstep(16.,28.,distanceXZ)));
}
`;
const vert=`
attribute vec3 pigment;
attribute float surface;
#ifdef PAINTED_FIGURES
varying float figure;
#endif
varying vec3 world,norm,col,brush,restPoint;
varying vec2 st;
varying float mode;
varying vec4 sunCoord;
uniform mat4 sunMatrix;
uniform float clockTime;
void main(){
 mode=surface;st=uv;col=pigment;
 #ifdef PAINTED_FIGURES
 figure=step(128.,surface);
 mode-=128.*figure;
 #endif
 // Keep the established plane for the separate stone and quarry programs.
 // The shared painter receives the unposed position instead. WebGL drops
 // the unused varying from each linked program.
 restPoint=position;
 brush.xy=abs(normal.y)>.68?position.xz:(abs(normal.z)>.66?position.xy:position.zy);
 brush.z=position.y*475.+position.x*36.;
 #ifdef FACIAL_POSE
 vec4 q=modelMatrix*vec4(poseFace(position,mode),1.);
 #else
 vec4 q=modelMatrix*vec4(position,1.);
 #endif
 // Account for nonuniform scales on the rig and return to world space.
 norm=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
 if(abs(mode-2.)<.1){
  float w=clockTime*1.6+q.x*.94+q.z;
  q.x+=.028*sin(w)*(.45+.5*sin(q.y*3.+clockTime*.8));
  q.y+=.018*cos(w+q.y*2.);
 }
 world=q.xyz;
 sunCoord=sunMatrix*vec4(world+norm*.004,1.);
 gl_Position=projectionMatrix*viewMatrix*q;
}
`;
export const paintSource=(finishLayer='',portraitDetail='')=>common+finishes+stonework+coatShader+iconWork+`
uniform sampler2D faceMap,enemyMap,queenMap,shadowInk;
uniform float reflection,bias,beacon;
uniform bool handheldCourt;
uniform vec3 sun,eye;
varying vec3 world,norm,col,restPoint;
varying vec2 st;
varying float mode;
varying vec4 sunCoord;
${portraitDetail}
// Portrait projection
float shade(vec3 coord,float ndl){
 vec3 d=coord*.5+.5;
 if(any(greaterThan(abs(d.xy-.5),vec2(.5))))return 1.;
 float test=d.z-.00029-(1.-ndl)*.00077;
 vec2 k=vec2(1.05,.46)*bias;
 float s=step(test,texture2D(shadowInk,d.xy+k).r)+step(test,texture2D(shadowInk,d.xy-k).r)+
 step(test,texture2D(shadowInk,d.xy+vec2(-k.y,k.x)).r)+step(test,texture2D(shadowInk,d.xy+vec2(k.y,-k.x)).r);
 // Rotate a second, narrower pair across the first four taps for large
 // screens. Retain the four-tap kernel in reflections and on touch devices.
 if(detailTier>.74&&reflection<.5){
  vec2 offset=vec2(.349,-.591)*bias;
  float fine=step(test,texture2D(shadowInk,d.xy+offset).r)+step(test,texture2D(shadowInk,d.xy-offset).r);
  s=mix(s,2.*fine,.34*smoothstep(.74,1.24,detailTier));
 }
 return mix(s*.25,1.,smoothstep(.48,.50,max(abs(d.x-.5),abs(d.y-.5))));
}
vec3 localLight(vec3 N,vec3 p,vec3 source,vec3 power,float range){
 vec3 ray=source-p;
 float d=dot(ray,ray);
 return power*(.29+.76*sat(dot(N,ray*inversesqrt(d+.0001))))/(1.+range*d);
}
void main(){
 vec3 brush=facetBrush(restPoint);
 if(reflection>.5 && world.y<sea-.015)discard;
 vec3 n=normalize(norm);
 if(dot(n,eye)<0.)n=-n;
 float lit=dot(n,sun);
 float up=sat(n.y);
 float ndl=sat(lit);
 float sunValue=shade(sunCoord.xyz,ndl);
 float side=max(0.,dot(n,vec3(.58,.33,-.74)));
 float gloss=sat(dot(n,normalize(sun+eye)));
 float fres=1.-sat(dot(n,eye));
 vec3 base=col;
 vec4 wash=texture2D(grain,brush.xy*.364);
 float tooth=wash.y-.5;
 float fleck=wash.z-.5;
 float broad=wash.x-.5;
 float edge=wash.w-.5;
 float facing=smoothstep(-.04,.16,lit+tooth*.23);
 float key=(.16*facing+.84*ndl)*sunValue;
 vec3 light=mix(vec3(.397,.464,.523),vec3(.424,.546,.744),night)
   +vec3(.136,.134,.127)*up+side*vec3(.098,.134,.174);
 light+=mix(vec3(.984,.735,.401),vec3(.39,.367,.384),night)*key;
 // Winter sun washes the snow in blue shadow and leaves a warm line
 // along the gold. Keep exact colour on the painted faces in both acts.
 if(climate>5.5){
  float blue=1.-smoothstep(.0,.48,key);
  light+=vec3(-.052,-.007,.054)*blue;
  light+=vec3(.039,.052,.044)*key;
 }
 vec3 c;
 float relief=1.;
 if(mode<.5||abs(mode-7.)<.25){
  // Rough slate, old timber and pale limestone.
  bool top=abs(n.y)>.68;
  bool wood=mode>6.;
  bool lime=!wood&&col.r>.555&&col.r>col.b*1.08;
  vec2 sheet=wood?vec2(2.,0.):lime?vec2(2.,1.):vec2(1.,0.);
  vec2 uv=brush.xy*(wood?vec2(1.01,.219):top?vec2(.407,.353):vec2(.493,.259))+broad*.023;
  uv+=col.rg*vec2(1.914,3.713);
  vec3 pigment=swatch(sheet,uv);
  float d=dot(pigment,vec3(.32,.51,.17))-(wood?.274:lime?.362:.291);
  float toothMark=(wood?1.75:1.62)*d+.376*broad+.429*tooth+.224*fleck;
  float reliefMark=wood?.0:1.13*edge;
  // A soft broken wash over the snow, preserving the individual tool
  // marks on the underside of an ice shelf and in the surrounding rock.
  float powder=climate>5.5&&climate<15.5&&top&&!wood?smoothstep(.57,.84,col.b)*smoothstep(.47,.67,col.g):0.;
  if(!wood&&st.x>1.49&&st.y>1.49&&st.x<=2.51&&st.y<=2.51)
   powder=terrace(base,st-2.,world,wash,d,sun,engraving>.5&&reflection<.5);
  toothMark*=1.-.52*powder;
  reliefMark*=1.-.71*powder;
  float glaze=clamp(.951+toothMark+reliefMark,.25,1.60);
  float ochre=wood?.0:smoothstep(.069,.197,pigment.r-pigment.b);
  base=mix(base,vec3(.71,.373,.108),ochre*.194);
  base*=glaze;
  float wet=1.-smoothstep(.0,.44,world.y-sea+tooth*.268);
  c=base*light*(1.-wet*.34);
  c+=vec3(.126,.19,.19)*smoothstep(.757,.97,gloss+tooth*.23)*sunValue*(.10+wet);
  c+=vec3(.018,.089,.092)*wet*(.66+.3*cos(world.x*10.+world.z*5.+clockTime*2.));
  float scuff=smoothstep(.199,.322,tooth+fleck*.21+.48*reliefMark+.344*d);
  c+=vec3(.382,.249,.119)*scuff*(.36+.7*key);
  if(detailTier>0.&&reflection<.5)c=surfaceLight(c,world,n,sun,key,wash,d,wet,powder,wood,top);
  if(engraving>.5&&reflection<.5)c=tablet(c,brush.xy,sheet,col,wash,key,wet,powder,top,wood,lime,world,sun,d);
  if(detailTier>.58&&reflection<.5&&!wood&&abs(st.x)>1.49&&abs(st.y)>1.49)
   c=mineralLeaf(c,brush.xy,wash,d,key,wet,powder);
  if(detailTier>.58&&reflection<.5&&!wood&&abs(n.y)<.24&&
     ((st.x>4.&&st.y>4.)||(st.x<-2.&&st.y<-2.)))
   c=lintel(c,st,wash,key,wet,powder);
 }else if(mode<1.5){
  relief=.744;
  // Ochre bole shows through broken leaf. Bright bevels follow the sun.
  float strip=sin(n.x*6.+n.z*4.+n.y*3.+tooth*.95)*.5+.5;
  float glint=smoothstep(.865,.995,gloss+.118*tooth)*sunValue;
  float buff=smoothstep(.685,.96,strip)*.212 + up*.092;
  float wear=smoothstep(.119,.299,-tooth-.22*fleck-.31*broad-.38*edge);
  float warm=smoothstep(.031,.248,base.r-base.b);
  // Rare cool verdigris in worn, sheltered patches of brass.
  float patina=warm*smoothstep(.192,.331,-broad-tooth*.39)*(.45+.55*wear);
  base=mix(base,vec3(.362,.143,.044),wear*.719*warm);
  c=base*light*(.801+buff+.441*tooth+.231*fleck+.317*broad+.61*edge);
  c+=vec3(1.,.809,.481)*(.46*glint+.176*fres*fres+.083*pow(strip,10.))*(.48+.52*sunValue);
  c+=vec3(.324,.147,.019)*warm*(.191+.36*sunValue);
  c=mix(c,vec3(.143,.364,.326)*(.74+.39*sunValue),patina*.58);
  c+=vec3(1.,.792,.415)*smoothstep(.217,.304,tooth+.23*fleck+.26*edge)*(.17+.37*sunValue);
  if(engraving>.5&&reflection<.5)c=giltCut(c,brush.xy,edge,gloss,key,warm,wash);
 }else if(mode<2.5){
  relief=.43;
  c=base*(vec3(.742,.682,.643)+(.356*sunValue+.438*key)*vec3(1.,.91,.73))*(1.+.31*tooth+.22*broad);
  c+=vec3(.469,.245,.051)*key*fres*fres;
 }else if(mode<3.5){
  relief=0.;
  c=base*(1.15+.09*sin(clockTime*6.+world.x*4.));
 }else if(mode<4.5){
  relief=.7;
  float thread=fibre(brush.z);
  c=base*light*(.98+.319*tooth+.165*fleck+.201*broad+.027*thread+loom(brush.xy));
  c+=mix(base,vec3(.92,.73,.45),.34)*(.073*fres*fres+.025*key);
 }else if(mode<5.5||abs(mode-9.)<.2){
  relief=0.;
  vec3 paint=mode<5.5?texture2D(faceMap,st).rgb:texture2D(enemyMap,st).rgb;
  #ifdef CLOSE_PORTRAITS
  if(mode<5.5)paint=resolvePigment(faceMap,st,paint);
  #endif
  #ifdef FACIAL_POSE
  paint=expressionInk(paint,restPoint);
  #endif
  base=mix(base,paint,sat((.51-abs(st.x-.5))*9.));
  c=base*mix(light,vec3(1.045,1.025,1.02),.81)+vec3(.07,.04,.025)*key;
 }else if(mode<6.5){
  relief=.11;
  c=texture2D(queenMap,st).rgb;
  if(engraving>.5&&reflection<.5)c=iconLight(queenMap,st,c,key,pow(gloss,3.));
  c*=mix(light,vec3(1.,.94,.90),.66);c+=.07*max(.0,tooth);
 }else if(mode>11.5){
  vec4 mark=wash-vec4(.5);
  // Stretch the existing pigment sample down the coat or feather shaft.
  // Non-repeating lengths break up the straight grooves on curved muzzles.
  bool coat=mode>15.5&&mode<16.5;
  vec2 grainUV=brush.xy*vec2(3.04,3.86);
  if(coat)grainUV=vec2(2.7*(brush.x+.14*brush.y+.012*mark.x),.24*brush.y);
  vec4 detail=textureGrad(grain,grainUV,dFdx(grainUV),dFdy(grainUV));
  mark=mix(mark,detail-vec4(.5),coat?.82:.55);
  if(mode<12.5){
   relief=.78;c=hideFinish(base,light,brush.xy,mark,fres,key);
  }else if(mode<13.5){
   relief=.66;c=enamelFinish(base,light,mark,fres,gloss,sunValue);
   if(carving>.0&&reflection<.5)c=damascene(c,brush.xy*vec2(14.,10.),vec3(.986,.757,.36),key,.84*carving);
  }else if(mode<14.5){
   relief=.8;c=silk(base,light,brush.xy,mark,fres,key);
  }else if(mode<15.5){
   relief=.83;c=steelFinish(base,light,brush.xy,mark,n,fres,gloss,sunValue);
   if(carving>.0&&reflection<.5)c=damascene(c,brush.xy*vec2(17.,12.),vec3(.755,.875,.94),key,.60*carving);
  }else if(mode<16.5){
   relief=.73;c=furFinish(base,light,brush.xy,mark,fres,key);
   if(coatEnabled&&reflection<.5)c=combCoat(c,base,restPoint,key,fres);
  }else if(mode<17.5){
   relief=.81;c=hornFinish(base,light,brush.xy,mark,fres,key);
  }else{
   relief=.78;c=scaleFinish(base,light,brush.xy,mark,fres,gloss,sunValue);
  }
 }else if(mode>10.5){
  relief=.11;
  c=base*(.84+.21*sin(world.y*10.+clockTime*6.+world.x*45.)+.2*wash.y);
  if(detailTier>.58&&reflection<.5)c=millStream(c,world,wash,abs(n.y),key);
 }else{
  relief=mode>9.5?.11:.84;
  c=base*mix(light,vec3(1.07,1.04,1.),mode>9.5?.6:.18)*(.98+.11*tooth+(mode>9.5?0.:.25*broad+.27*tooth+.49*edge));
 }
 c+=vec3(.98,.671,.269)*(1.-night*.62)*pow(fres,3.)*sunValue*sat(.28+lit)*.58;
 #ifdef PORTRAIT_GLAZE
 if(reflection<.5 && mode>3.5)c=portraitGlaze(c,mode,base,brush.xy,wash,n,fres,key,gloss,lit,world,eye);
 #endif
 if(detailTier>.58&&reflection<.5&&(abs(mode-1.)<.1||abs(mode-8.)<.1)&&
    ((st.x>4.&&st.y>4.)||(st.x<-2.&&st.y<-2.)))
  c=chasedPanel(c,st,wash,col,key,gloss,world,sun,mode<1.5);
${finishLayer} // Roll off sunlit stone before adding spell and lantern light.
 c-=max(c-.73,0.)*.539*relief;
 c+=localLight(n,world,flame,vec3(.65,.27,.055)*beacon,2.4);
 c+=localLight(n,world,spell,energy,2.6);
 c=mix(c,c*vec3(.72,.86,1.04),night*.68);
 #ifdef SENTRY_GAUZE
 // This one transparent batch needs coverage instead of the relief mask.
 // Keep the threads on the moving cape. At distance they average to .715.
 float warp=fibre(restPoint.x*391.+restPoint.y*54.);
 float weft=fibre(restPoint.y*475.+restPoint.z*71.);
 relief=abs(mode-4.)<.1?.715+.09*warp+.085*weft:1.;
 #endif
 // Alpha masks relief in the finishing pass. The mirror needs opacity.
 gl_FragColor=vec4(mist(c,world),reflection>.5?1.:relief);
}
`;
const frag=paintSource();
const seaVertex=`
uniform mat4 sunMatrix;
varying vec3 p,shadowCoord;
void main(){
 p=(modelMatrix*vec4(position,1.)).xyz;
 shadowCoord=(sunMatrix*vec4(p,1.)).xyz*.5+.5;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`;
const seaFragment=(pigment='')=>common+reflectedLight+`
uniform sampler2D mirror,shadowInk;
uniform vec2 viewport;
uniform vec3 eye;
uniform float beacon,unitPixels,engraving;
float curl(float cycle,float thickness){
 float width=max(.00001,fwidth(cycle));
 float d=abs(fract(cycle+.5)-.5);
 float cut=1.-smoothstep(max(.0,thickness-.47*width),thickness+.53*width,d);
 return cut*(1.-smoothstep(.19,.62,width));
}
varying vec3 p,shadowCoord;
float rip(vec2 v,vec2 o){
 float d=length(v-o);
 return max(0.,1.-d)*smoothstep(.79,1.,sin(d*39.-clockTime*4.));
}
void main(){
 vec2 uv=gl_FragCoord.xy/viewport;
 vec2 v=p.xz;
 float t=clockTime;
 vec2 axis=normalize(eye.xz);
 vec2 side=vec2(-axis.y,axis.x);
 vec3 n=texture2D(grain,v*vec2(.135,.102)+vec2(.015*t,-.021*t)).rgb;
 vec3 b=texture2D(grain,v*vec2(.57,.74)+vec2(-.024*t,.041*t)+n.x*.09).rgb;
 // Blue strokes drift with the tide as the camera turns. At low
 // resolution, reuse the small ripples in place of another atlas lookup.
 vec2 flow=v*vec2(.238,.492)+vec2(.016*t,-.072*t)+n.x*.118;
 float chop=unitPixels>0.?(swatch(vec2(0.,1.),flow).g-.279)*1.84:(b.y-.5);
 float swell=sin(v.y*27.4+v.x*3.1+n.x*29.+b.x*9.+t*1.46);
 float wave=swell*.414+sin(v.y*48.+b.x*9.-t*1.6)*.188+(b.g-.5)*.51+chop*.78;
 float ring=rip(v,wake)*.84+rip(v,vec2(-.35,-.32))+rip(v,vec2(1.49,-.29));
 vec2 uvR=clamp(vec2(uv.x,1.-uv.y)+vec2((b.x-.5)*.026+.004*wave,wave*.016+ring*.014+chop*.015)*(1.+tide*.64),.001,.999);
 vec4 reflected=texture2D(mirror,uvR);
 float edge=smoothstep(.02,.22,reflected.a);
 // Narrow horizontal strokes break up the reflection. The sun's shadow
 // map also darkens the water under bridges and along the lee shore.
 float daylight=step(shadowCoord.z-.0004,texture2D(shadowInk,shadowCoord.xy).r);
 float rim=max(abs(shadowCoord.x-.5),abs(shadowCoord.y-.5));
 daylight=mix(daylight,1.,smoothstep(.453,.5,rim));
 vec3 deep=mix(vec3(.012,.061,.084),vec3(.029,.247,.257),smoothstep(.075,.991,n.x+wave*.049));
 deep+=vec3(.023,.026,.021)*b.y+vec3(.093,.193,.173)*chop;
 // Water on the playable squares retains the same reflective highlights.
 // The unplayable reaches carry a different pigment in each catchment.
 float mineral=0.;
 if(climate>.5){
  float brush=smoothstep(.04,.93,n.x+.096*wave);
  if(climate>5.5){
   deep=mix(deepTint,shoalTint,brush)+chop*(shoalTint+.066)*.76;
  }else if(climate<1.5){
   deep=mix(vec3(.034,.091,.092),vec3(.154,.328,.221),brush)+chop*vec3(.26,.26,.158);
  }else if(climate<2.5){
   deep=mix(vec3(.021,.017,.087),vec3(.12,.168,.346),brush)+chop*vec3(.074,.116,.232);
  }else if(climate<3.5){
   deep=mix(vec3(.043,.142,.258),vec3(.196,.574,.719),brush)+vec3(.163,.221,.332)*chop;
  }else if(climate<4.5){
   // The wells beside the lower path remain cool water. The perimeter
   // breaks into heated enamel and plates of cooling volcanic glass.
   float outskirts=max(abs(v.x)*.89,abs(v.y+.21));
   mineral=smoothstep(3.71,4.52,outskirts+n.x*.342);
   deep=mix(deep,vec3(.112,.045,.066)+vec3(.108,.025,.012)*brush,mineral);
  }else{
   deep=mix(vec3(.014,.047,.061),vec3(.064,.285,.289),brush)+vec3(.039,.125,.166)*chop;
  }
 }
 vec3 c=mix(deep,reflected.rgb*vec3(.79,.842,.941)+deep*.29,edge*(.666+.274*chop));
 c*=.649+.351*daylight;
 float trail=exp(-abs(dot(v-flame.xz,side)+wave*.183+chop*.55)*3.25)*smoothstep(-.2,.7,dot(v-flame.xz,axis));
 float sparkle=smoothstep(.283,.657,wave+chop*.743);
 float scum=smoothstep(.107,.336,chop+.284*(b.y-.5));
 float left=exp(-abs(v.x+5.4+sin(v.y*.77))*.793);
 c+=vec3(.127,.305,.301)*(sparkle*.559*max(.1,n.y)+.293*scum)*(.4+.6*daylight);
 c+=vec3(.261,.538,.527)*ring;
 // The water in the atlas is drawn in broken gold contours. Lay paired
 // strokes along the crests in world space with a narrower glint beside
 // each line. Fade by screen footprint to avoid shimmer at low angles.
 if(engraving>.5){
  vec2 q=vec2(v.x*.92-v.y*.241,dot(v,vec2(.195,.97)));
  float eddy=.061*sin(q.x*4.4-1.42*t+2.7*n.x)+.029*sin(q.x*7.7+1.23*t+2.*n.y);
  float course=(q.y+eddy+.11*n.x)*6.13-.27*t+.074*(b.x-.5);
  float line=curl(course,.044);
  float chip=curl(course+.164+.053*n.y,.019);
  float ridge=smoothstep(.22,.62,.34*(n.g-.5)+.37*b.g+.06+.41*chop+.09*swell);
  float relief=(.19+.81*daylight)*(1.-mineral);
  vec3 gleam=mix(vec3(.185,.506,.422),vec3(.94,.517,.148),
                 smoothstep(.16,.64,reflected.r-reflected.b+.62*left+beacon*trail));
  c+=gleam*(line+.51*chip)*ridge*relief*(.65-.29*edge);
  // Curl a broken, finer edge off the leeward side of the main crest.
  // It follows the same flow field and disappears in the distant haze.
  if(detailTier>0.){
   float catchLight=smoothstep(.48,.77,b.b*.51+n.g*.38+chop*.43+.143*swell);
   float fringe=curl(course*2.+.23*b.r-.19*n.b-.076*t,.051);
   float glint=curl(course*3.+.36*b.r-.24*n.g+.077*t,.038);
   float fade=(1.-smoothstep(5.7,13.,length(v)))*smoothstep(90.,217.,unitPixels);
   vec3 silver=mix(vec3(.314,.662,.634),gleam,.59);
   c+=silver*relief*catchLight*fade*(.71-.3*edge)*
      (fringe*min(1.,detailTier)+.88*glint*max(0.,detailTier-1.));
  }
  // Light net below the surface. Keep it out of the dark reflections.
  float webA=sin(q.x*11.+4.7*n.x+.51*t)+sin(8.7*q.y+eddy*10.-.77*t);
  float webB=sin(q.y*13.4-4.1*n.y-.57*t)+sin(q.x*6.2+q.y*3.1+1.3*t);
  float web=1.-smoothstep(.022,.24+fwidth(webA)*.5,min(abs(webA),abs(webB)));
  c+=vec3(.041,.125,.095)*web*(1.-edge)*relief*smoothstep(.33,.86,n.x)*smoothstep(74.,186.,unitPixels);
 }
 float sunStreak=(.687*sparkle+.471*scum)*left*daylight;
 float fireStreak=trail*beacon*(.186+sparkle*1.58+.716*scum);
 // Diffuse the strongest lantern and sun flecks. Preserve the warm core
 // and the reflected building colours beneath it without clipping at white.
 vec3 spec=vec3(1.,.61,.163)*sunStreak+vec3(1.37,.694,.091)*fireStreak;
 float nearBank=1.-smoothstep(5.81,9.32,length(v)*reach);
 if(detailTier>0.){
  c=waterGlaze(c,v,vec2(n.r,b.g),chop,edge,daylight,nearBank*(1.-mineral),
   smoothstep(.31,.83,left+beacon*trail),t);
  spec/=1.+nearBank*min(detailTier,1.)*.288*spec.r;
 }
 c+=spec;
 if(climate>3.5&&climate<4.5){
  vec2 q=v*vec2(.762,.894)+.083*(n.xy-.5)+.011*vec2(t,-t);
  float fracture=abs(sin(q.x*4.62+sin(q.y*3.1)+.14*b.y)+cos(q.y*4.3+q.x*.47));
  float vein=(1.-smoothstep(.0,.116,fracture))*(.36+.64*smoothstep(.22,.91,n.x));
  float streak=.19*max(0.,wave)+.069*sin(v.y*2.+t*.88);
  vec3 heat=vec3(.85,.206,.03)*(.43*vein+streak+.029);
  c=mix(c,vec3(.066,.035,.057)+.711*c+heat,mineral*(1.-edge*.59));
 }
 if(climate>5.5){
  // Splintered gold wavelets on lapis. Project from the painted water
  // plane to keep each stroke anchored as the camera orbits the island.
  float bankDistance=length(v*vec2(.82,1.04))*reach;
  float whorl=bankDistance*25.3+sin(v.y*1.83+wave*.57+n.x*5.)+.72*t;
  float nib=abs(fract(whorl*.15915)-.5);
  float aa=clamp(fwidth(whorl)*.082,.014,.21);
  float foil=1.-smoothstep(.0,.031+aa,nib);
  float gilding=smoothstep(.535,.82,n.y+.16*b.x+.081*wave);
  if(detailTier>.58){
   // Break the compass rings into short raised strokes in the current.
   // Use the same broad wash as the reflections, never screen-space noise.
   float sweep=dot(v,vec2(.529,3.42))+.916*n.x+.192*swell-.163*t;
   float crest=curl(sweep,.041);
   float turn=smoothstep(.58,.857,detailTier);
   float taper=smoothstep(.289,.671,.613*n.x+.36*b.y+.153*wave);
   foil=mix(foil,crest*taper,.883*turn);
  }
  c+=vec3(.81,.469,.074)*foil*gilding*smoothstep(5.12,7.85,bankDistance)*(.86-.79*edge);
 }
${pigment}
 c+=energy*.47*exp(-length(v-spell.xz)*1.34)*(1.+wave+scum);
 c*=mix(vec3(1.),vec3(.71,.81,1.04),night);
 // Near the far edge a depth sample can cross from water into sky.
 // Fade the contact mask before that edge to avoid a dark horizon line.
 float bank=1.-smoothstep(9.,15.,length(v)*reach);
 gl_FragColor=vec4(mist(c,p),bank);
}
`;
const finishVertex=`
varying vec2 tex;
void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const finishFragment=(optical,panel)=>`
varying vec2 tex;
uniform sampler2D picture,sceneDepth;
uniform float hit,focus,unitPixels,depthRange,detailTier;
uniform vec2 pixel;
${panel?.preamble??(optical?lensShader():'')}
${edgeLight}
// Orthographic depth is linear. Opposite samples cancel on inclined faces,
// while concave joints and feet get a short, cool contact shadow.
float hollow(vec2 axis,float radius,float center){
 vec2 offset=axis*radius*pixel;
 vec2 z=vec2(texture2D(sceneDepth,tex+offset).r,texture2D(sceneDepth,tex-offset).r);
 vec2 dz=(center-z)*depthRange;
 float scale=radius/unitPixels;
 vec2 horizon=dz*inversesqrt(dz*dz+scale*scale);
 vec2 near=1.-smoothstep(vec2(.28),vec2(.83),abs(dz));
 return max(0.,dot(horizon,near)-.088);
}
void main(){
 vec2 v=tex*2.-1.;
 float edge=smoothstep(.48,1.,abs(v.y));
 vec4 ink=texture2D(picture,tex);
 vec3 mid=textureLod(picture,tex,1.85).rgb;
 vec3 difference=ink.rgb-mid;
 float inkEdge=dot(abs(difference),vec3(.27,.59,.14));
 vec3 c=stepLight(ink.rgb,inkEdge);
 float grit=fract(52.982*.987*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(unitPixels>0.){
  float center=texture2D(sceneDepth,tex).r;
  float quality=min(1.,detailTier);
  float r=clamp(unitPixels*.114,4.,17.)*mix(.52+.58*grit,.729+.232*grit,quality);
  float radius=mix(2.,clamp(unitPixels*.026,1.86,3.88),quality);
  float a=hollow(vec2(1.,0.),radius,center)+hollow(vec2(0.,1.),radius,center);
  float b=hollow(vec2(.707,.707),r,center)+hollow(vec2(-.707,.707),r,center);
  // Sample the cross at the middle distance as well on high-resolution
  // desktops. Sharing the weight across three radii softens hard corners
  // instead of drawing a fixed outline around the miniature.
  float weight=.171*a+.145*b;
  if(detailTier>.7){
   float midRadius=sqrt(radius*r);
   float middle=hollow(vec2(.383,.924),midRadius,center)+hollow(vec2(-.924,.383),midRadius,center);
   weight=mix(weight,.131*a+.112*b+.093*middle,smoothstep(.7,1.2,detailTier));
  }
  float contact=clamp(weight,0.,.535-.038*quality)*ink.a;
  c*=1.-contact*vec3(1.,.934,.832);
 }
 ${panel?.paint??`
 vec3 halo=textureLod(picture,tex,3.).rgb;
 vec3 wide=textureLod(picture,tex,4.7).rgb;
 // Keep paint and engraving distinct, even on high-density displays.
 // Restore only low-contrast pigment at the edge of a brushstroke.
 // Preserve the existing defocus during cut-ins and the soft outline.
 float detail=min(1.,detailTier);
 float tilt=focus*edge*.66*(1.-detail*.38*(1.-smoothstep(.35,.85,focus)));
 c+=difference*(.12*detail+.074*max(0.,detailTier-1.))*(1.-smoothstep(.052,.173,inkEdge));
 ${optical?'if(lensSpec.y<0.)c=mix(c,mid,tilt);else c=developLens(c,ink.rgb);':'c=mix(c,mid,tilt);'}
 // Diffuse the warm halo into neighbouring shadow while keeping detail
 // inside bright chalk and exposed gilt. The sky and emissive heads carry
 // zero relief and retain their painted colour.
 float chalk=smoothstep(.48,.94,ink.a)*smoothstep(.49,.89,dot(ink.rgb,vec3(.26,.65,.09)));
 float shoulder=chalk*(.47+.53*detail);
 c+=(max(halo-.64,0.)*.29+max(wide-.57,0.)*.18)*(1.-.43*shoulder);
 c-=max(c-.758,0.)*.267*shoulder;
 c=(c-.34)*1.084+.34;
 float l=dot(c,vec3(.26,.65,.09));
 c=mix(vec3(l),c,1.07);
 c*=1.-.18*smoothstep(.21,1.32,dot(v,v));
 c+=vec3(.01,.012,.022);
 // A half-strength grain on dense panels leaves the actual weave and
 // gold leaf visible without stacking a second noisy edge on every fibre.
 c+=(grit-.5)*mix(.024,.012,smoothstep(.58,1.35,detailTier));
 `}
 c=mix(c,c*vec3(.78,.89,1.08)+.07,hit*.65);
 gl_FragColor=vec4(c,1.);
}
`;
// Three independent frequencies of tileable paper grain. Generated once on load.
function paper(){
 const n=256,r=rng(321802),a=new Uint8Array(n*n*4);
 const layer=g=>{const f=Array.from({length:g*g},()=>r());
  return (i,j)=>{
   const u=i*g/n,v=j*g/n,x=Math.floor(u),y=Math.floor(v),fx=u-x,fy=v-y;
   const at=(s,t)=>f[(t%g)*g+s%g];
   return ((1-fx)*at(x,y)+fx*at(x+1,y))*(1-fy)+fy*((1-fx)*at(x,y+1)+fx*at(x+1,y+1));
  };
 };
 const [base,a1,a2,a3,a4]=[5,12,24,64,126].map(layer);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const k=(i*n+j)*4;
  a[k]=Math.floor((base(j,i)*.56+a1(j,i)*.25+a2(j,i)*.14+a3(j,i)*.05)*255);
  a[k+1]=Math.floor((a2(j,i)*.21+a3(j,i)*.39+a4(j,i)*.40)*255);
  a[k+2]=Math.floor(r()*255);a[k+3]=128;
 }
 // A signed network of fissures. One lip of each fracture catches light.
 // The mip chain folds the fine chisel marks into the pigment at distance.
 const mark=(x,y,v)=>{
  const k=((Math.round(y)&(n-1))*n+(Math.round(x)&(n-1)))*4+3;
  a[k]=clamp(a[k]+v,0,255);
 };
 for(let i=0;i<32;i++){
  let x=r(0,n),y=r(0,n),angle=r(0,PI*2);
  const steps=r(4,17);
  for(let j=0;j<steps;j++){
   angle+=r(-.666,.666);
   const dx=cos(angle),dy=sin(angle),l=r(1,9);
   for(let p=0;p<l;p++){
    x+=dx;y+=dy;
    const k=r(.33,1)*sin(PI*(j+.5)/(steps+.5));
    mark(x-dy,y+dx,116*k);mark(x,y,-179*k);
    if(r()<.24)mark(x+dy,y-dx,-116*k);
   }
  }
 }
 const map=new T.DataTexture(a,n,n);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 return map;
}
const tex=async url=>{
 const map=await new T.TextureLoader().loadAsync(new URL(url,import.meta.url).href);
 map.anisotropy=4;return map;
};
// Keep the compact editions on touch devices and metered connections.
// Older cached releases may have the compact plate but lack the master.
export function finePlates(coarse,nav=globalThis.navigator){
 return !coarse&&!nav?.connection?.saveData&&(nav?.deviceMemory??8)>=4;
}
export function paintedPlate(name,fine,load=tex){
 const compact=()=>load('../v4/art/'+(name==='mara'?'faces/':'')+name+'.webp');
 return fine?load('../v4/art/detail/'+name+'.webp').catch(compact):compact();
}
const orth=()=>new T.OrthographicCamera(-1,1,1,-1,.1,90);
const pass=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:true});
// Only the depth texture reaches the painter and the water. For V3 the
// unused colour attachment can be one byte per pixel (WebGL 2 R8).
export function shadowPass(renderer,size,compact=false){
 const target=pass();
 target.setSize(size,size);
 target.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType);
 let verify=compact;
 if(compact){
  target.texture.format=T.RedFormat;
  // Three disposes a render target when its resolution changes.
  target.addEventListener('dispose',()=>{verify=target.texture.format===T.RedFormat});
 }
 function bind(){
  renderer.setRenderTarget(target);
  if(!verify)return;
  const ctx=renderer.getContext();
  // Check once per allocation, before clearing or drawing. Keep the
  // original depth object bound to the uniforms even on a driver fallback.
  if(ctx.checkFramebufferStatus(ctx.FRAMEBUFFER)!==ctx.FRAMEBUFFER_COMPLETE){
   if(ctx.isContextLost())return;
   renderer.setRenderTarget(null);
   target.dispose();
   target.texture.format=T.RGBAFormat;
   renderer.setRenderTarget(target);
  }
  verify=false;
 }
 return {target,bind};
}
const U=value=>({value});
// Use the requested plate for this frame. Auto may still have the larger
// texture resident after a change of quality or a density adjustment.
export function handheldCourtHigh(v3,coarse,{mode,detailed},side){
 return v3&&coarse&&detailed&&mode==='high'&&side===mobileSize;
}
// The battle board and every cut scene are painted from the same sheet, so a
// film shows the stone, water and leaves the player has just fought across.
export const battleWashes=canvas=>canvas.id==='court'||!!canvas.closest?.('.cine-picture');
export async function makePaint(canvas,finishLayer=''){
 const optical=globalThis.document?.documentElement?.dataset?.edition==='v3';
 const illuminated=globalThis.document?.documentElement?.dataset?.illumination==='v4';
 const coarse=mobileDisplay(),fine=illuminated&&finePlates(coarse);
 const gl=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'});
 gl.autoClear=false;gl.info.autoReset=false;
 const stage=new T.Scene(),camera=orth(),lower=orth(),light=orth();
 const [faceMap,enemyMap,queenMap,atlas,studio,thread,strokes,pigments]=await Promise.all([
  illuminated?paintedPlate('mara',fine):tex('art/mara-face.webp'),tex('../art/fen-warden-albedo.webp'),
  illuminated?paintedPlate('vesna',fine):tex('art/queen.webp'),
  tex(illuminated?'../v4/art/ground.webp':'../art/glassfen-storybook-materials.webp'),
  illuminated?import('../v4/scene/tempera.mjs'):null,
  illuminated?paintedPlate('brocade',fine):null,
  illuminated?paintedPlate('brush',fine):null,
  illuminated?(battleWashes(canvas)?tex('../v4/art/washes.webp'):paintedPlate('pigments',fine)):null
 ]);
 const surface=pass(),mirror=pass();
 surface.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const sm=Math.min(gl.capabilities.maxTextureSize,2048);
 // Full anisotropy preserves the painted flagstones near a low horizon.
 const anisotropy=Math.min(16,gl.capabilities.getMaxAnisotropy());
 for(const map of [atlas,queenMap,faceMap,enemyMap])map.anisotropy=anisotropy;
 // The battle camera stays well below the resolution of the compact
 // face sheets, even at maximum zoom. Reserve full portraits for close-ups.
 if(fine&&canvas.id!=='court')faceMap.userData.closePortraits=true;
 let eyeDistance=27,spread=1;
 const {target:shadow,bind:bindShadow}=shadowPass(gl,sm,optical);
 const depth=new T.MeshDepthMaterial({side:T.DoubleSide});
 const sun=new T.Vector3(-.84,1,.43).normalize();
 const sunMatrix=new T.Matrix4();
 function castLight(){
  light.position.copy(sun).multiplyScalar(23*spread);light.lookAt(0,0,0);
  light.left=-9*spread;light.right=9*spread;light.top=9*spread;light.bottom=-9*spread;light.far=45*spread;
  light.updateProjectionMatrix();light.updateMatrixWorld();
  sunMatrix.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse);
 }
 castLight();
 const air=new T.Color();
 const u={
  coatPlate:U(null),coatEnabled:U(false),
  cuts:U(null),carving:U(0),detailTier:U(0),handheldCourt:U(false),
  sun:U(sun),eye:U(new T.Vector3()),sunMatrix:U(sunMatrix),shadowInk:U(shadow.depthTexture),bias:U(1/sm),
  reach:U(1),deepTint:U(new T.Vector3()),shoalTint:U(new T.Vector3()),
  engraving:U(1),climate:U(0),horizon:U(new T.Vector3(.055,.108,.122)),clockTime:U(0),grain:U(paper()),sea:U(0),night:U(0),tide:U(0),veil:U(0),reflection:U(0),
  flame:U(new T.Vector3(5.49,1.54,2)),beacon:U(1),spell:U(new T.Vector3()),energy:U(new T.Vector3()),
  faceMap:U(faceMap),enemyMap:U(enemyMap),queenMap:U(queenMap),atlas:U(atlas),
  mirror:U(mirror.texture),viewport:U(new T.Vector2()),wake:U(new T.Vector2(-50,-50)),
  sceneDepth:U(surface.depthTexture),unitPixels:U(1),depthRange:U(camera.far-camera.near),
  picture:U(surface.texture),resolveCorners:U(false),hit:U(0),focus:U(.27),pixel:U(new T.Vector2())
 };
 if(optical)Object.assign(u,{
  lensPlane:U(new T.Vector4()),lensFrame:U(new T.Vector4()),lensTilt:U(0),
  lensPrior:U(new T.Vector4()),lensHold:U(0),
  lensSpec:U(new T.Vector3(1,-1,eyeDistance-camera.near)),
  lensBudget:U(23),lensWide:U(false),lensRim:U(0),lensRimRadius:U(0),
  lensGuards:U(new Float32Array(3*guardLimit)),lensCount:U(0)
 });
 const program=(vertexShader,fragmentShader,rest={})=>new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader,side:T.DoubleSide,...rest});
 if(thread){
  thread.anisotropy=anisotropy;
  thread.wrapS=thread.wrapT=T.MirroredRepeatWrapping;
  u.embroidery=U(thread);
  // One mipmapped plate shared by the scene, water and distant skies.
  if(fine)pigments.anisotropy=Math.min(8,anisotropy);
  strokes.anisotropy=Math.min(fine?8:4,anisotropy);
  strokes.wrapS=strokes.wrapT=T.RepeatWrapping;
  u.gouache=U(strokes);
  u.pigments=U(pigments);
  finishLayer+=studio.tempera+studio.weave+studio.figurePaint;
 }
 const brushMap=studio?.paintMap??'';
 const paint=program((studio?'#define PAINTED_FIGURES\n':'')+vert,
  brushMap+(thread?'uniform sampler2D embroidery;\nvarying float figure;\nuniform float unitPixels;\n':'')+
  (finishLayer?paintSource(finishLayer,fine?studio.portraitDetail:''):frag));
 const water=new T.Mesh(new T.PlaneGeometry(90,90),program(seaVertex,brushMap+seaFragment(studio?.sea)));
 water.rotation.x=-PI/2;water.renderOrder=3;stage.add(water);
 const finish=new T.Scene(),fCam=orth();
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),program(finishVertex,finishFragment(optical,studio?.panel),{depthTest:false,depthWrite:false}));
 quad.frustumCulled=false;finish.add(quad);
 surface.samples=2;surface.texture.generateMipmaps=true;surface.texture.minFilter=T.LinearMipmapLinearFilter;
 const context=gl.getContext();
 const limit=Math.min(gl.capabilities.maxTextureSize,context.getParameter(context.MAX_RENDERBUFFER_SIZE),...context.getParameter(context.MAX_VIEWPORT_DIMS));
 let w=0,h=0,last=null;
 function resize(width,height,quality=1,mode='auto'){
  const setting=rasterSize(width,height,{ratio:window.devicePixelRatio,coarse,mode,scale:quality,limit});
  const {x,y,detailed,samples}=setting;
  u.resolveCorners.value=detailed&&samples===0;
  u.carving.value=carvingStrength(setting,coarse);
  u.detailTier.value=surfaceDetail(setting,coarse);
  const side=engravingPlate(setting,coarse,limit,u.detailTier.value);
  u.handheldCourt.value=handheldCourtHigh(optical,coarse,setting,side);
  // One R8 plate per renderer. A detailed close-up can resolve individual
  // strokes. Let the original wash handle mobile Auto and all reflections.
  u.coatEnabled.value=optical&&detailed&&limit>=coatSize&&
   (setting.mode==='high'||!coarse&&setting.mode==='auto'&&u.detailTier.value>.58);
  if(!u.coatEnabled.value&&u.coatPlate.value&&(coarse||setting.mode!=='auto')){
   u.coatPlate.value.dispose();u.coatPlate.value=null;
  }
  if(u.coatEnabled.value&&!u.coatPlate.value){
   const fur=new T.DataTexture(coatPlate(),coatSize,coatSize,T.RedFormat);
   fur.wrapS=fur.wrapT=T.RepeatWrapping;
   fur.generateMipmaps=true;
   fur.minFilter=T.LinearMipmapLinearFilter;fur.magFilter=T.LinearFilter;
   fur.anisotropy=Math.min(4,anisotropy);fur.needsUpdate=true;
   u.coatPlate.value=fur;
  }
  u.engraving.value=detailed&&(!coarse||side)?1:0;
  // Keep a warm plate while Adaptive fluctuates. Rebuild only if a
  // larger drawing is needed, or after an explicit quality downgrade.
  if(!side&&u.cuts.value&&!detailed&&mode!=='auto'){
   u.cuts.value.dispose();u.cuts.value=null;
  }
  if(side&&(!u.cuts.value||u.cuts.value.image.width<side||
     (last?.mode!==setting.mode&&u.cuts.value.image.width>side))){
   u.cuts.value?.dispose();
   const cuts=new T.DataTexture(engrave(side),side,side);
   cuts.wrapS=cuts.wrapT=T.RepeatWrapping;
   cuts.generateMipmaps=true;cuts.minFilter=T.LinearMipmapLinearFilter;
   cuts.magFilter=T.LinearFilter;cuts.anisotropy=Math.min(8,anisotropy);
   cuts.needsUpdate=true;u.cuts.value=cuts;
  }
  if(w===width&&h===height&&last?.x===x&&last?.y===y&&last.detailed===detailed&&last.samples===samples&&last.mode===setting.mode)return;
  w=width;h=height;
  const resolve=detailed||optical;
  if(last&&(surface.resolveDepthBuffer!==resolve||surface.samples!==samples))surface.dispose();
  surface.resolveDepthBuffer=resolve;
  surface.samples=samples;
  last=setting;
  gl.setSize(x,y,false);
  const high=detailed&&!coarse&&setting.mode==='high';
  const sheet=high&&x*y>2900000?3072:detailed?sm:Math.min(sm,1024);
  // A larger board spreads the same sheet thinner. Give it finer paper.
  const size=Math.min(limit,spread>1?Math.max(sheet,detailed&&!coarse?4096:2048):sheet);
  shadow.setSize(size,size);u.bias.value=1/size;
  const scale=high?Math.min(.68,Math.sqrt(3100000/(x*y))):
   detailed?Math.min(.46,Math.sqrt(1500000/(x*y))):.32;
  surface.setSize(x,y);mirror.setSize(Math.ceil(x*scale),Math.ceil(y*scale));
  lastStamp='';lastShadow=-1;
  u.viewport.value.set(x,y);u.pixel.value.set(1/x,1/y);
 }
 // Some boards are wider than the hall this sheet was cut for. Move the lamp
 // and the eye back, and let the haze begin beyond the farther shore.
 function widen(k){
  spread=k;eyeDistance=27*k;u.reach.value=1/k;
  castLight();
  for(const cam of [camera,lower])cam.far=90*k;
  u.depthRange.value=camera.far-camera.near;
  if(u.lensSpec)u.lensSpec.value.z=eyeDistance-camera.near;
  lastShadow=-1;
 }
 function place(cam,look,span,yaw,pitch){
  const dir=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  cam.position.set(...add(look,mul(dir,eyeDistance)));
  cam.lookAt(...look);
  cam.left=-span/2;cam.right=span/2;cam.top=span*h/w/2;cam.bottom=-cam.top;
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  u.eye.value.set(...dir);
 }
 function project(p){
  const v=new T.Vector3(...p).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
  return [(v.x+1)*w*.5,(1-v.y)*h*.5,v.z];
 }
 const hidden=new T.Group();stage.add(hidden);
 const solids=new T.Group();stage.add(solids);
 const actors=new T.Group();stage.add(actors);
 const illumination=studio?.workshop({hidden,camera,actors,paint,u});
 let lastStamp='',lastReflection=-1,lastShadow=-1,marked=false,packed=false;
 const remember=portraitFrames(paint,frame=>{
  if(!context.isContextLost?.())draw({...frame,redraw:true});
 });
 function draw(frame){
  const {look,span,yaw,pitch,time,moving=false,redraw=false,focusBand}=frame;
  // Land is complete by the first draw. Actors, labels and effects
  // retain their own UVs, including equipment made of the same metal.
  if(!marked&&u.detailTier.value>.58&&solids.children.length){
   markFacings(solids,paint);marked=true;
  }
  if(optical&&!packed){
   packPaintedMeshes(solids,paint,marked||coarse);
   packPaintedMeshes(actors,paint,true);
   packed=true;
  }
  gl.info.reset();
  const level=u.sea.value;
  water.position.y=level;
  u.clockTime.value=time;
  u.unitPixels.value=last?.detailed?u.viewport.value.x/span:0;
  if(u.lensSpec){
   // Unrelated films can use their original finish. A battle explicitly
   // passes null to keep the planning grid sharp all the way to its edges.
   u.lensSpec.value.y=focusBand===undefined?-1:0;
   if(focusBand){
    const {plane,radius,feather,guards}=focusBand;
    u.lensWide.value=!!focusBand.wide;
    u.lensRim.value=focusBand.rim||0;
    u.lensBudget.value=!last.detailed?5:coarse&&last.mode!=='high'||last.mode==='balanced'?8:coarse?12:23;
    u.lensPlane.value.fromArray(plane);
    u.lensHold.value=focusBand.hold||0;
    if(focusBand.prior)u.lensPrior.value.fromArray(focusBand.prior);
    u.lensFrame.value.set(span,span*h/w,cos(pitch),sin(pitch));
    u.lensTilt.value=focusBand.tilt??0;
    const open=studio?.aperture??aperture;
    u.lensRimRadius.value=focusBand.rim?open(focusBand.rimRadius,last,coarse,true):0;
    u.lensSpec.value.set(feather,open(radius,last,coarse,focusBand.wide),eyeDistance-camera.near);
    u.lensCount.value=guards.length/3;
    if(guards.length)u.lensGuards.value.set(guards);
   }
  }
  const stamp=[...look,span,yaw,pitch,level].map(x=>x.toFixed(4)).join('_');
  hidden.visible=false;water.visible=false;
  gl.setClearColor(0,0);
  if(lastShadow<0||moving||redraw||time-lastShadow>.24){
   stage.overrideMaterial=depth;bindShadow();gl.clear();gl.render(stage,light);stage.overrideMaterial=null;
   lastShadow=time;
  }
  if(stamp!==lastStamp||redraw||moving||time-lastReflection>.28){
   place(lower,[look[0],2*level-look[1],look[2]],span,yaw,-pitch);
   u.reflection.value=1;gl.setRenderTarget(mirror);gl.clear();gl.render(stage,lower);
   u.reflection.value=0;lastStamp=stamp;lastReflection=time;
  }
  place(camera,look,span,yaw,pitch);
  illumination?.frame();
  hidden.visible=true;water.visible=true;
  // Low cinematic views may see past the end of the water plane.
  // Fill the horizon with the same colour as the distant haze.
  const n=u.night.value,v=u.veil.value;
  if(u.climate.value)air.setRGB(...u.horizon.value.toArray()).addScalar(.32*v);
  else air.setRGB(.055+.055*n+.32*v,.108+.072*n+.33*v,.122+.158*n+.32*v);
  gl.setRenderTarget(surface);gl.setClearColor(air,1);gl.clear();gl.render(stage,camera);
  gl.setRenderTarget(null);gl.clear();gl.render(finish,fCam);
  frame.afterDraw?.();
  remember(frame);
 }
 return {gl,stage,paint,actors,solids,hidden,camera,place,water,u,resize,draw,project,widen,illumination};
}
