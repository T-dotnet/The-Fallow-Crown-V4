import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,cos,sin,TAU,rng,shift,tint,FOAM,GLAZE,clamp} from '../shrine/forge.mjs';
import {point} from './board.mjs';

// The mirror, sun and depth buffers are the ones already made by makePaint.
// A drawing of the masonry in the water shader keeps foam in contact with
// the four mouths of the falls, the steps and the flooded lip of the court.
const waterVertex=(bounded=false)=>`
uniform mat4 sunMatrix;
varying vec3 p,shadowCoord;
void main(){
 // An exceptionally tall screen at maximum zoom-out can see past the near
 // plane. Only the far corners of the subdivided sheet need clamping.
 p=(modelMatrix*vec4(position${bounded?'':'*1.65'},1.)).xyz;
 shadowCoord=(sunMatrix*vec4(p,1.)).xyz*.5+.5;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 gl_Position.z=max(gl_Position.z,-.999*gl_Position.w);
}`;

const waterFragment=(painted=false)=>`
uniform sampler2D grain,mirror,shadowInk;
uniform vec3 horizon,energy,spell,eye;
uniform float sea,clockTime,unitPixels,reflection,agitation;
uniform vec2 viewport,wake;
uniform vec3 bridgeSplash,chime;
uniform float floodFront;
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
 float choir=min(block(q,vec2(0.,-3.),vec2(5.5,.5)),block(q,vec2(0.,-4.),vec2(4.5,.5)));
 choir=min(choir,block(q,vec2(0.,-5.),vec2(3.5,.5)));
 return min(min(a,b),min(c,min(min(d,court)+smoothstep(.15,.19,sea),choir)));
}
float ripples(float d,float t){
 float crest=sin(d*42.7-t*5.7);
 return (1.-smoothstep(.18,.94,d))*smoothstep(.75,1.,crest);
}
void main(){
 vec2 v=p.xz,q=vec2(abs(v.x),v.y);
 // Let the gilded vault meet a straight horizon even when
 // the battlefield is viewed across its diagonal.
 float horizonDistance=dot(-eye.xz,v)/max(.001,length(eye.xz));
 if(horizonDistance>7.64)discard;
 float t=clockTime;
 vec2 noiseUV=v*vec2(.128,.181)+vec2(.009,-.092)*t;
 vec4 base=texture2D(grain,noiseUV);
 vec4 comb=texture2D(grain,v*vec2(.294,.719)+vec2(-.024,.23)*t+base.r*.135);
 float rough=base.g+.59*(comb.g-.5);
 float court=step(1.499,v.y)*step(abs(v.x),min(6.5,8.5-floor(v.y+.5)))*step(v.y,5.501);
 float bottom=max(court,1.-step(.0,block(q,vec2(3.,1.),vec2(.496,.497))));
 float crest=floodFront-v.y+.32*cos(q.x*2.7+.35*t)+.64*(base.r-.5)+.19*(comb.g-.5);
 if(bottom>.5 && crest<-.05)discard;
 float bore=bottom*(1.-smoothstep(.0,.56,abs(crest)));
 float w=sin(v.y*23.5+v.x*5.13+base.r*34.+base.g*5.+comb.r*8.31-t*1.46);
 float swell=.216*w+.149*sin(v.y*56.+comb.g*6.28+t*2.7)+.81*(rough-.5);
 float wakeWave=ripples(length(v-wake),t);
 vec2 delta=v-bridgeSplash.xy;
 float splash=bridgeSplash.z;
 float wakeDist=length(delta);
 float shock=(1.-smoothstep(.0,.11,abs(wakeDist-splash*.86)))*sin(splash*3.141592);
 float distanceToChime=length(v-chime.xy);
 float brass=sin(chime.z*3.141592)*(1.-smoothstep(.02,.096,abs(distanceToChime-chime.z*6.)));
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
   eddy*.47*smoothstep(.69,.98,filament)+wakeWave*.394+shock*.84+bore*(.96+.48*(rough-.5)),0.,1.);
 vec3 whitewash=mix(vec3(.48,.767,.799),vec3(.957,.985,.99),clamp(rough+.143*filament,0.,1.));
 c=mix(c,whitewash,froth);
 c+=brass*vec3(1.,.72,.24);
 c+=energy*.42*exp(-length(v-spell.xz)*1.59)*(1.+swell);
 // The viewer is looking over the near, deeper channel. It carries a
 // reflection of the gilded cupolas in long broken strokes. Only the
 // actual far shore meets the ochre haze beneath the gold leaf.
 float depth=smoothstep(5.86,16.78,length(v)+.42*w);
 float bank=dot(v,vec2(eye.z,-eye.x))/max(.001,length(eye.xz));
 float channel=smoothstep(6.6,24.,-horizonDistance);
 float lightPath=pow(max(0.,cos(bank*1.32+.25*bands+.081*v.y)),6.);
 float glimmer=smoothstep(.633,.82,comb.g+.17*rough+.089*w);
 vec3 distant=mix(vec3(.024,.121,.169),vec3(.074,.302,.328),base.r+rough*.13+.137*swell);
 distant=mix(distant,distant*vec3(.64,.559,.678),channel);
 distant+=vec3(.047,.128,.127)*(highlights+.23*rough);
 distant+=vec3(.988,.592,.187)*(leaf*.88+glimmer*.72*lightPath)*(.982-.366*channel);
 distant+=vec3(.191,.116,.039)*lightPath*(.286+.64*highlights);
 c=mix(c,distant,depth);
 c=mix(c,horizon*.81,smoothstep(5.67,7.64,horizonDistance)*.96);
 // Shallow inundation covers the court without losing its landmark or
 // changing the square to which the moving unit is anchored.
 float clarity=bottom*smoothstep(.137,.188,sea)*(1.-.49*froth);
 float edge=1.-smoothstep(6.94,7.64,horizonDistance);
 ${painted?`
 vec3 lake=layPaint(vec2(0.,1.),v*vec2(.142,.226)+.017*vec2(t*.34,swell));
 c=mix(c,lake*(.74+.29*day),.73*(1.-froth)*(1.-.82*clarity));
 edge=1.;`:''}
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
 const floodFront={value:9};
 const chime={value:new T.Vector3(-43,-45,0)};
 const uniforms={...art.u,agitation,bridgeSplash,floodFront,chime};
 const previous=art.water.material,order=art.water.renderOrder;
 const previousGeometry=art.water.geometry;
 const sheet=art.diorama?previousGeometry:new T.PlaneGeometry(90,90,22,22);
 art.water.geometry=sheet;
 const water=new T.ShaderMaterial({vertexShader:waterVertex(!!art.diorama),
  fragmentShader:(art.diorama?art.illumination.paintMap:'')+waterFragment(!!art.diorama),side:T.FrontSide,
  uniforms,transparent:true,depthWrite:true});
 art.water.material=water;art.water.renderOrder=-2;
 const {obj,foam}=cataracts(art,uniforms);
 const {beads,drift}=droplets(art,uniforms);
 const rowan=fallenRowan(art,uniforms);
 function tick(time,reduce,state,clip){
  agitation.value=reduce?.25:state?.tide===1?.45:state?.tide===2?1:0;
  foam.position.y=art.u.sea.value+(reduce?0:.016*sin(time*4.53));
  drift.position.set(.079*sin(time*.45),art.u.sea.value,.105*cos(time*.33));
  const e=clip?.event;
  floodFront.value=9;
  if(!reduce&&e?.kind==='tide'){
   if(e.tide===2)floodFront.value=.16+6.5*clamp((clip.progress-.116)/.812);
   if(e.tide===0)floodFront.value=6.66-6.5*clamp(clip.progress/.78);
  }
  if(!reduce&&e?.kind==='ring'){
   const [x,,z]=point(e.to);
   chime.value.set(x,z,clamp((clip.progress-.1)*1.12));
  }else chime.value.set(-20,-20,0);
  if(!reduce&&e?.kind==='break'){
   const [x,,z]=point(e.to);
   bridgeSplash.value.set(x,z,clamp((clip.progress-.26)*1.352));
  }else if(!reduce&&e?.kind==='repair'){
   const [x,,z]=point(e.to);
   bridgeSplash.value.set(x,z,clamp(.843*clip.progress));
  }else bridgeSplash.value.set(-20,-20,0);
 }
 let disposed=false;
 function dispose(){
  if(disposed)return;
  disposed=true;
  if(art.water.geometry===sheet)art.water.geometry=previousGeometry;
  if(art.water.material===water){art.water.material=previous;art.water.renderOrder=order}
  if(sheet!==previousGeometry)sheet.dispose();
  water.dispose();
  for(const node of [obj,foam,beads,drift,rowan]){node.removeFromParent();node.geometry.dispose()}
  obj.material.dispose();beads.material.dispose();rowan.material.dispose();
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

// The outer channel occupies a large part of tall phone screens. Drifting
// rowan clusters are built in world space so the leaves circle with the
// island instead of remaining glued to the player's screen.
const leafVertex=`
attribute float surface;
attribute vec3 pigment;
uniform float sea,clockTime;
uniform vec3 eye;
varying vec3 wax;
varying float opacity;
void main(){
 float phase=abs(surface);
 float t=clockTime*.42+phase;
 vec3 q=position;
 q.x+=.128*sin(t)+.076*sin(.557*t);
 q.z+=.188*cos(.72*t)+.104*cos(t*.81+phase);
 q.y+=sea+.002;
 float dist=dot(-eye.xz,q.xz)/max(.001,length(eye.xz));
 opacity=(surface<0.?.49:1.)*(1.-smoothstep(5.96,7.52,dist));
 wax=pigment*(.904+.116*sin(t+phase));
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
}`;
const leafFragment=`
varying vec3 wax;
varying float opacity;
void main(){
 gl_FragColor=vec4(wax,opacity);
}`;
function fallenRowan(art,uniforms){
 const leaf=new Forge(),r=rng(78443311);
 function cluster(x,z,count,spread){
  const angle=r(0,TAU),phase=r(.05,TAU);
  for(let i=0;i<count;i++){
   const a=angle+r(-2,2);
   const length=r(.081,.283),w=length*r(.187,.358);
   const bend=r(-.86,.86),long=r(-1.26,1.26)*spread;
   const across=r(-.32,.32)*spread;
   const dx=long*cos(angle)+across*sin(angle),dz=long*sin(angle)-across*cos(angle);
   const p=(u,v,h=0)=>[x+dx+u*cos(a)+v*sin(a),h,z+dz-u*sin(a)+v*cos(a)];
   const c=r.pick(['c53314','a51a0e','e13213','ed580f','c81612','dc3415','f5932b']);
   const d=phase+.223*bend+.36*long;
   const seed=d+1;
   const tail=p(0,-length*.54,.004),tip=p(w*bend,length*.53,.033),mid=p(0,0,.023);
   leaf.quad(p(-w*1.27,0),p(0,length*.62),p(w*1.29,.017),p(.03,-length*.52),'041e2a',-seed);
   for(const s of [-1,1]){
    const edge=p(w*s,.006,.008);
    leaf.tri(tail,mid,edge,tint(c,s>0?.83:1.04),seed);
    leaf.tri(edge,mid,tip,tint(c,s>0?1:1.16),seed);
   }
   if(i%4===0)leaf.tri(mid,p(.011,.013,.028),tip,'e7ae4e',seed);
  }
 }
 if(art.diorama){
  cluster(-7.55,2.74,12,.51);
  cluster(7.18,1.22,9,.53);
  cluster(-.83,5.93,7,.41);
 }else{
 for(const [distance,count] of [[8.39,7],[12.28,8],[17.31,7],[22.96,6]]){
  const start=r(.28,.65);
  for(let j=0;j<count;j++){
   const angle=start+TAU*j/count;
   const d=distance+r(-.55,.55);
   cluster(sin(angle)*d,cos(angle)*d,Math.floor(r(7,25)),r(.73,1.56));
  }
 }
 cluster(-.21,10.614,9,1.33);
 }
 const material=new T.ShaderMaterial({uniforms,vertexShader:leafVertex,fragmentShader:leafFragment,
  side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
 const mesh=leaf.bake(art.hidden,material);
 mesh.name='Rowan in the outer channel';mesh.renderOrder=1;
 return mesh;
}
