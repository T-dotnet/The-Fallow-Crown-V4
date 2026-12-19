import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,cos,sin,TAU,rng,shift,tint,FOAM,GLAZE,clamp} from '../shrine/forge.mjs';
import {point} from './board.mjs';

// The mirror, sun and depth buffers are the ones already made by makePaint.
// A drawing of the masonry in the water shader keeps foam in contact with
// the four mouths of the falls, the steps and the flooded lip of the court.
const waterFragment=`
uniform sampler2D grain,mirror,shadowInk;
uniform vec3 horizon,energy,spell,eye;
uniform float sea,clockTime,unitPixels,reflection,agitation;
uniform vec2 viewport,wake;
uniform vec3 bridgeSplash;
varying vec3 p,shadowCoord;

float block(vec2 v,vec2 origin,vec2 span){
 vec2 d=abs(v-origin)-span;
 return length(max(d,0.))+min(max(d.x,d.y),0.);
}
float wall(vec2 q){
 float a=block(q,vec2(0.,-.5),vec2(1.5,1.));
 float b=block(q,vec2(4.5,-1.),vec2(2.,.5));
 float c=block(q,vec2(6.,.5),vec2(.5,1.));
 float d=block(q,vec2(3.,1.),vec2(.5,.5));
 float e=block(q,vec2(0.,2.),vec2(6.5,.5));
 float f=block(q,vec2(0.,3.),vec2(5.5,.5));
 float g=block(q,vec2(0.,4.),vec2(4.5,.5));
 float h=block(q,vec2(0.,5.),vec2(3.5,.5));
 float court=min(min(e,f),min(g,h));
 return min(min(a,b),min(c,min(min(d,court)+smoothstep(.15,.19,sea),q.y+2.5)));
}
float ripples(float d,float t){
 float crest=sin(d*42.7-t*5.7);
 return (1.-smoothstep(.18,.94,d))*smoothstep(.75,1.,crest);
}
void main(){
 vec2 v=p.xz,q=vec2(abs(v.x),v.y);
 // Let the distant painted mountains meet a straight horizon even when
 // the battlefield is viewed across its diagonal.
 float horizonDistance=dot(-eye.xz,v)/max(.001,length(eye.xz));
 if(horizonDistance>7.64)discard;
 float t=clockTime;
 vec2 noiseUV=v*vec2(.128,.181)+vec2(.009,-.092)*t;
 vec4 base=texture2D(grain,noiseUV);
 vec4 comb=texture2D(grain,v*vec2(.294,.719)+vec2(-.024,.23)*t+base.r*.135);
 float rough=base.g+.59*(comb.g-.5);
 float w=sin(v.y*23.5+v.x*5.13+base.r*34.+base.g*5.+comb.r*8.31-t*1.46);
 float swell=.216*w+.149*sin(v.y*56.+comb.g*6.28+t*2.7)+.81*(rough-.5);
 float wakeWave=ripples(length(v-wake),t);
 vec2 delta=v-bridgeSplash.xy;
 float splash=bridgeSplash.z;
 float wakeDist=length(delta);
 float shock=(1.-smoothstep(.0,.11,abs(wakeDist-splash*.86)))*sin(splash*3.141592);
 float shore=wall(q);
 float tall=block(q,vec2(2.,-1.97),vec2(.42,.062));
 float shortFall=block(q,vec2(4.29,-.162),vec2(.31,.041));
 float spray=min(tall,shortFall);
 float eddy=1.-smoothstep(.02,.74,spray);
 float current=smoothstep(.57,1.06,base.g+eddy*.41);
 vec2 uv=gl_FragCoord.xy/viewport;
 vec2 dr=vec2((comb.r-.5)*.032+.004*w,swell*.035+.009*(wakeWave+shock));
 vec4 silver=texture2D(mirror,clamp(vec2(uv.x,1.-uv.y)+dr*(1.+eddy*1.1),.001,.999));
 float day=step(shadowCoord.z-.0005,texture2D(shadowInk,shadowCoord.xy).r);
 day=mix(day,1.,smoothstep(.42,.49,max(abs(shadowCoord.x-.5),abs(shadowCoord.y-.5))));
 vec3 ink=vec3(.044,.246,.287);
 vec3 teal=vec3(.203,.562,.578);
 vec3 c=mix(ink,teal,smoothstep(.04,1.,base.r+.21*swell+.12*current));
 // Paint the reflected masonry in broken, blue-green vertical strokes.
 vec3 bounced=silver.rgb*vec3(.86,.95,.932)+vec3(.046,.089,.097);
 c=mix(c,bounced,smoothstep(.03,.89,silver.a)*clamp(.46+.13*w-.18*current,.1,.76));
 c*=.81+.19*day;
 float highlights=smoothstep(.211,.52,swell+.14*eddy+.2*(comb.r-.5));
 float bands=sin(t*1.7+v.x*.54+v.y*4.+.55*w);
 float caustic=abs(sin(v.y*21.+base.r*12.+t*.73+v.x*3.14)+.51*sin(v.x*8.15+comb.r*10.+t));
 c+=vec3(.07,.17,.146)*(highlights*.65+(1.-smoothstep(.0,.081,caustic))*.57);
 // The antique-gold reflections track the lanterns and columns, breaking
 // into smaller flecks as the current speeds up beneath the cataracts.
 float glint=smoothstep(.372,.621,swell+.18*rough+.43*(comb.b-.5));
 float streak=pow(max(0.,cos(q.x*4.74+.28*v.y+.53*bands)),6.);
 float leaf=smoothstep(.39,.66,comb.b)*glint*(.27+.54*streak+.19*day);
 c+=vec3(1.,.601,.136)*leaf;
 float white=1.-smoothstep(.041,.276+agitation*.069,shore+.319*(rough-.53));
 white=max(white,1.-smoothstep(.111,.593,spray+.354*(rough-.5)));
 float filament=sin(21.*spray+.84*t+base.r*7.+comb.g*4.);
 float froth=clamp(white+.23*eddy*smoothstep(.47,.82,base.g)+
   eddy*.47*smoothstep(.69,.98,filament)+wakeWave*.394+shock*.84,0.,1.);
 vec3 whitewash=mix(vec3(.48,.767,.799),vec3(.957,.985,.99),clamp(rough+.143*filament,0.,1.));
 c=mix(c,whitewash,froth);
 c+=energy*.42*exp(-length(v-spell.xz)*1.59)*(1.+swell);
 float distanceXZ=length(v);
 vec3 farColour=mix(vec3(.112,.302,.325),horizon,smoothstep(8.7,18.,distanceXZ));
 c=mix(c,farColour,smoothstep(7.84,16.9,distanceXZ));
 // Shallow inundation covers the court without losing its landmark or
 // changing the square to which the moving unit is anchored.
 float court=step(1.499,v.y)*step(abs(v.x),min(6.5,8.5-floor(v.y+.5)))*step(v.y,5.501);
 float bottom=max(court,1.-step(.0,block(q,vec2(3.,1.),vec2(.496,.497))));
 float clarity=bottom*smoothstep(.137,.188,sea)*(1.-.49*froth);
 float edge=1.-smoothstep(7.21,7.64,horizonDistance);
 gl_FragColor=vec4(c,(1.-.584*clarity)*edge);
}`;

// A stream follows a ballistic arc with small variations in the velocity
// of consecutive sheets. Individual beads and the foam below share its lip.
const falls=[
 [-2,1.251,-2.523,.863,.558],[2,1.251,-2.523,.863,.558],
 [-4.29,.631,-.51,.611,.356],[4.29,.631,-.51,.611,.356]
];
const waterfallVertex=`
attribute vec3 pigment;
varying vec2 coord;
varying vec3 wash;
uniform float clockTime,sea,agitation;
void main(){
 vec3 q=position;
 coord=uv;
 wash=pigment;
 float f=sin(9.7*uv.y-14.*clockTime+23.*uv.x);
 float b=sin(12.7*uv.y-9.*clockTime+41.8*uv.x);
 q.z+=(f*.007+b*.009+agitation*.034)*uv.y;
 q.x+=.018*uv.y*b;
 q.y+=max(0.,sea-.02)*uv.y*uv.y*.88;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
}`;
const waterfallFragment=`
uniform sampler2D grain;
uniform float clockTime;
varying vec2 coord;
varying vec3 wash;
void main(){
 vec2 q=vec2(coord.x,coord.y-1.28*clockTime);
 vec3 brush=texture2D(grain,q*vec2(.403,.239)).rgb;
 vec3 detail=texture2D(grain,q*vec2(.78,.385)+brush.r*.038).rgb;
 float ridge=sin(47.7*q.x+brush.x*13.97+detail.g*3.46);
 float middle=clamp(.571*brush.r+.36*detail.r+.12*ridge+.122*brush.g,0.,1.);
 float edge=smoothstep(.374,.551,abs(coord.x)+.133*(detail.g-.5));
 float toe=smoothstep(.679,.993,coord.y+.29*(brush.g-.5));
 float lip=1.-smoothstep(.014,.318,coord.y+.157*(detail.g-.5));
 float foam=clamp(.94*toe+.68*lip+.272*edge+.48*smoothstep(.615,.882,middle),0.,1.);
 float sparkle=smoothstep(.573,.789,detail.g+.132*ridge+.159*(brush.b-.5));
 vec3 c=mix(wash*.438,wash*1.36,middle);
 c=mix(c,vec3(.794,.88,.916),clamp(foam+.58*sparkle,0.,1.));
 gl_FragColor=vec4(c,1.);
}`;

function cataracts(art,uniforms){
 const stream=new Forge(),lip=new Forge(),r=rng(762);
 const setTint=()=>r.pick(['367f89','46989b','377f90','377886','4c929a']);
 for(const [x,y,z,width,reach] of falls){
  const n=Math.ceil(width*20),m=15;
  function bead(u,f){
   const thread=cos(u*33.+1.86*x)*.047+cos(u*17.9)*.022;
   return [x+width*u*(1+f*.102),y-y*f*f,z+f*reach+thread*(.22+f)];
  }
  for(let i=0;i<n;i++){
   const a=i/n-.5,b=(i+1)/n-.5,pigment=tint(setTint(),r(.86,1.17));
   for(let j=0;j<m;j++){
    const u=j/m,v=(j+1)/m;
    stream.quad(bead(a,u),bead(b,u),bead(b,v),bead(a,v),pigment,FOAM,null,[[a,u],[b,u],[b,v],[a,v]]);
   }
   for(let j=0;j<2;j++){
    const p=bead(r(a,b),1),size=r(.04,.147);
    const q=shift(p,0,r(.034,.083),r(-.069,.159));
    lip.ring(q,size*.831,size,r.pick(['bde7ea','e7eeee','acd0d3','96c7c9']),FOAM,7,'xz',r(.01,2.4),r(3.7,6.11));
   }
  }
 }
 const mat=new T.ShaderMaterial({vertexShader:waterfallVertex,fragmentShader:waterfallFragment,side:T.DoubleSide,uniforms});
 const obj=stream.bake(art.hidden,mat);
 obj.name='The four mouths';
 const foam=lip.bake(art.hidden,art.paint);
 foam.name='Veils of foam';
 return {obj,foam};
}

export function runningWater(art){
 if(!art.water?.material||!art.hidden)return null;
 const agitation={value:0},bridgeSplash={value:new T.Vector3(-43,-45,0)};
 const uniforms={...art.u,agitation,bridgeSplash};
 const vertexShader=art.water.material.vertexShader;
 const previous=art.water.material;
 const water=new T.ShaderMaterial({vertexShader,fragmentShader:waterFragment,side:T.FrontSide,
  uniforms,transparent:true,depthWrite:true});
 art.water.material=water;art.water.renderOrder=-2;
 const {obj,foam}=cataracts(art,uniforms);
 const {beads,drift}=droplets(art,uniforms);
 function tick(time,reduce,state,clip){
  agitation.value=reduce?.25:state?.tide===1?.45:state?.tide===2?1:0;
  foam.position.y=art.u.sea.value+(reduce?0:.016*sin(time*4.53));
  drift.position.set(.079*sin(time*.45),art.u.sea.value,.105*cos(time*.33));
  const e=clip?.event;
  if(!reduce&&e?.kind==='break'){
   const [x,,z]=point(e.to);
   bridgeSplash.value.set(x,z,clamp((clip.progress-.26)*1.352));
  }else if(!reduce&&e?.kind==='repair'){
   const [x,,z]=point(e.to);
   bridgeSplash.value.set(x,z,clamp(.843*clip.progress));
  }else bridgeSplash.value.set(-20,-20,0);
 }
 function dispose(){
  art.water.material=previous;art.water.renderOrder=3;water.dispose();
  for(const node of [obj,foam,beads,drift]){node.removeFromParent();node.geometry.dispose()}
  obj.material.dispose();beads.material.dispose();
 }
 return {tick,dispose};
}

// A few pinpricks of aerated water rise above the curtain. A ballistic
// path and finite lifetimes keep them tethered to the point of impact.
const sprayVertex=`
attribute vec4 arc;
uniform float clockTime,sea,agitation;
uniform vec2 viewport;
varying float alpha,trace;
void main(){
 float age=fract(arc.w+clockTime*(1.56+2.67*position.y));
 vec3 q=position;
 q.xz+=arc.xz*age;
 q.y=sea+.022+4.*age*(1.-age)*arc.y*(1.+agitation*.41);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
 float px=.5*viewport.x*projectionMatrix[0][0];
 alpha=sin(3.141592*age)*.84;
 trace=age;
 gl_PointSize=clamp(px*position.y*(1.+.21*alpha),1.25,8.);
}`;
const sprayFragment=`
varying float alpha,trace;
void main(){
 vec2 d=(gl_PointCoord-.5)*vec2(2.96,2.);
 float strength=1.-smoothstep(.41,1.,dot(d,d));
 gl_FragColor=vec4(mix(vec3(.86,.95,1.),vec3(.69,.85,.85),trace),strength*alpha);
}`;

function droplets(art,uniforms){
 const r=rng(317);
 const pos=[],arc=[];
 for(const [x,y,z,width,reach] of falls){
  const n=Math.floor(width*95);
  for(let i=0;i<n;i++){
   pos.push(x+r(-.55,.55)*width,r(.013,.031),z+reach+r(-.08,.06));
   arc.push(r(-.172,.163),r(.047,.239)*Math.sqrt(y),r(.059,.31),r());
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('arc',new T.Float32BufferAttribute(arc,4));
 const material=new T.ShaderMaterial({uniforms,vertexShader:sprayVertex,fragmentShader:sprayFragment,
  transparent:true,depthWrite:false,blending:T.NormalBlending});
 const beads=new T.Points(g,material);
 beads.name='Airborne spray';beads.renderOrder=1;beads.frustumCulled=false;
 art.hidden.add(beads);
 const leaves=new Forge();
 for(let i=0;i<36;i++){
  const p=[r(-5.3,-3.69),r(.005,.017),r(-.31,1.369)];
  const size=r(.025,.079),h=r(0,TAU);
  const a=shift(p,size*sin(h),.002,size*cos(h));
  const b=shift(p,-size*sin(h),.013,-size*cos(h));
  const w=size*r(.25,.55);
  leaves.quad(a,shift(p,w*cos(h),.0001,-w*sin(h)),b,shift(p,-w*cos(h),.002,w*sin(h)),r.pick(['c53211','e4420f','e8941c','fc5823','b72a16']),GLAZE);
 }
 const drift=leaves.bake(art.hidden,art.paint);
 drift.name='Leaves adrift';
 return {beads,drift};
}
