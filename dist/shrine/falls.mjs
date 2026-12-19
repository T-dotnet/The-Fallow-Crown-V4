import * as T from './vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,rng,shift,lerp,tint,STONE,METAL,LEAF,gold,brass} from './forge.mjs';

// The current is parameterised by flight time. Texture features descend at
// constant speed along the parameter, accelerating as the drop increases.
const vertexShader=`
uniform float flowTime,sea;
attribute vec4 flow,part;
attribute vec3 corner;
varying vec4 f,k;
varying vec3 world;
void main(){
 f=flow;k=part;
 vec3 p=position;
 if(k.x<.5){
  float t=f.y*f.z-flowTime;
  float wiggle=sin(21.*t+f.w+f.x*4.)+.36*sin(38.*t+f.x*12.);
  p.x+=.011*wiggle*(.09+f.y);
  p.z+=.008*cos(16.*t-f.x*8.+f.w)*(.24+f.y);
 }else{
  if(p.y<.03)p.y+=sea;
  if(k.x<1.5){
   // A changing, scalloped edge on the floating raft of bubbles.
   vec2 v=f.xy;
   float t=flowTime*4.+f.w+v.x*7.+v.y*3.;
   p.xz+=v*k.yz*(1.+.109*sin(t)+.076*sin(3.*t));
   p.y+=.009+.011*(1.-length(v))+.002*sin(t);
  }else if(k.x<2.5){
   // A ballistic fan of droplets. Quads and camera-facing particles would
   // turn edge-on during an orbit, so each fleck is a tiny cut crystal.
   float u=fract(flowTime/k.y+f.w);
   float lift=4.*u*(1.-u);
   p.xz+=f.xy*u;
   p.y+=f.z*lift+.014;
   vec3 size=vec3(1.,.9+abs(1.-2.*u)*1.5,1.)*sqrt(lift);
   p+=corner*size;
   f.x=lift;
  }else{
   // Flecks torn off the surface follow the same accelerating arc.
   float u=fract(flowTime/k.y+f.w);
   p.x+=f.x*u;
   p.y-=f.z*u*u;
   p.z+=f.y*(1.-exp(-7.3*u));
   f.x=smoothstep(.05,.31,u)*(1.-smoothstep(.951,1.,u));
   p+=corner*vec3(1.,.94+2.7*u,1.)*f.x;
  }
 }
 world=p;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const fragmentShader=`
uniform sampler2D grain;
uniform float flowTime,sea,night,veil;
uniform vec3 energy,spell;
varying vec4 f,k;
varying vec3 world;
void main(){
 if(world.y<sea-.002)discard;
 vec3 col;
 float alpha;
 vec3 silver=vec3(.83,.94,.95);
 vec3 honey=vec3(1.13,.862,.53);
 if(k.x<.5){
  float u=f.x,v=f.y,seed=f.w;
  float time=v*f.z-flowTime;
  vec2 q=vec2(u*k.y+seed,time);
  vec3 run=texture2D(grain,q*vec2(.54,.91)).rgb;
  vec3 detail=texture2D(grain,q*vec2(.19,.28)+run.x*.036).rgb;
  float ragged=(run.y-.5)*.46+(detail.x-.5)*.43;
  float edge=min(u,1.-u)+ragged*(.39+v*.49);
  float thread=sin(q.x*35.+detail.x*4.+run.x*5.);
  float light=detail.y*.58+run.y*.16+.24*run.x+.087*thread;
  float ribbon=smoothstep(.37,.63,light);
  // Broken, tapering white-water strokes advect with the current. A
  // random sample per cell offsets them so they never form a stripe.
  vec2 grid=vec2(q.x*8.7+.66*run.x,time*14.);
  vec2 salt=textureLod(grain,(floor(grid)+.5)/256.,0.).yz;
  vec2 d=fract(grid)-vec2(.15+.7*salt.x,.5);
  float stroke=1.-smoothstep(.0,.46,length(d*vec2(1.7,1.+2.*salt.y)));
  stroke*=smoothstep(.21,.76,salt.y);
  float spray=1.-smoothstep(.0,.14,max(0.,world.y-max(k.z,sea)));
  float crest=1.-smoothstep(.05,.305,v);
  float margin=1.-smoothstep(.005,.102,edge);
  float shine=smoothstep(.547,.713,light+.39*(run.z-.5));
  float white=clamp(.18*ribbon+.26*margin+.49*crest+.42*spray+.58*shine+.82*stroke,0.,1.);
  col=mix(vec3(.05,.177,.196),vec3(.30,.464,.496),clamp(.71*ribbon+.6*run.x,0.,1.));
  col=mix(col,silver,white);
  float gold=(1.-night)*(.7*crest+.27*shine+.34*stroke)*(1.-.73*u);
  col=mix(col,honey,gold);
  alpha=clamp(.42+.21*run.x+.42*white,.1,.97)*smoothstep(-.035,.035,edge)*k.w;
 }else if(k.x<1.5){
  vec2 q=f.xy;
  float r=length(q);
  vec3 foam=texture2D(grain,q*.19+vec2(.089,-.115)*flowTime+f.w).rgb;
  vec3 d=texture2D(grain,q*.41-vec2(.12,.068)*flowTime+foam.x*.053).rgb;
  float density=.62*foam.y+.38*d.x+.27*(d.z-.5);
  float ring=1.-smoothstep(.022,.079,abs(r-.75+(foam.x-.5)*.46));
  float bubble=smoothstep(.49,.71,density+.14*ring+.13*(1.-r));
  col=mix(vec3(.067,.234,.263),silver,bubble);
  col+=vec3(.14,.07,0.)*ring*(1.-night);
  alpha=(1.-smoothstep(.61,1.,r+.55*(foam.y-.5)))*(.18+.71*bubble);
 }else{
  col=mix(silver,honey,k.z*(1.-night));
  alpha=(.53+.42*k.w)*smoothstep(0.,.2,f.x);
 }
 vec3 delta=world-spell;
 col+=energy*.47/(1.+dot(delta,delta)*2.6);
 col*=mix(vec3(1.),vec3(.57,.74,.96),night);
 col=mix(col,vec3(.37,.445,.495),veil*.27);
 gl_FragColor=vec4(col,alpha);
}`;

// Both falls share two batches, one for the rooted stone and one for the flow.
// There are no per-frame geometry uploads, timers or particle allocations.
export function waterfalls(art){
 const random=rng(310394);
 const stone=new Forge();
 function rock(x,y,z,w,d,h,c){
  const ring=Array.from({length:8},(_,j)=>{
   const a=(j+.5)*TAU/8+random(-.11,.11);
   return [sin(a)*w*random(.48,.57),random(-.012,.012),cos(a)*d*random(.49,.57)];
  });
  const row=(t,s)=>ring.map(([a,b,c])=>[x+a*s,y-t+b,z+c*s]);
  const top=row(0,.92),rim=row(.025,1),base=row(h,.88);
  stone.fan(top,c,STONE);
  stone.join(top,rim,tint(c,1.14),STONE);
  stone.join(rim,base,()=>tint(c,random(.48,.79)),STONE);
  stone.fan(base.reverse(),tint(c,.33),STONE);
 }
 function moss(x,y,z,n){
  for(let j=0;j<n;j++){
   const t=random(-.061,.061),a=[x+t,y+random(-.022,.028),z+random(-.015,.026)];
   const b=shift(a,random(-.023,.024),-random(.032,.132),random(.01,.04));
   const m=lerp(a,b,.38),r=random(.007,.023);
   stone.quad(a,shift(m,r,0,.005),b,shift(m,-r,0,-.004),random.pick(['674d1c','817432','42603a','596127','cca238']),LEAF);
  }
 }
 // The channels start below the gilded tile edges. Nothing protrudes into
 // the units' standing space or the touch targets at the top of the wall.
 function lip(x,w){
  rock(x,1.974,-.413,w+.126,.246,.21,'494a50');
  for(const s of [-1,1]){
   const X=x+s*(w*.5+.047);
   rock(X,2.01,-.413,.134,.21,.23,'77716a');
   stone.box([X,2.012,-.42],[.081,.013,.162],brass,METAL);
   stone.box([X,2.02,-.427],[.034,.009,.155],gold,METAL);
   rock(X+s*.03,1.819,-.355,.124,.129,random(.18,.35),'415053');
   moss(X,1.94,-.296,7);
  }
 }
 lip(-.35,.244);lip(1.49,.355);
 rock(1.5,1.32,-.331,.474,.256,.208,'52575a');
 rock(1.458,1.164,-.34,.329,.164,.21,'404046');
 rock(1.718,1.335,-.316,.15,.209,.28,'605e56');
 moss(1.692,1.325,-.239,13);
 moss(-.169,1.359,-.292,8);
 rock(-.533,.142,-.24,.164,.213,.31,'40434a');
 rock(-.614,.075,-.17,.142,.133,.16,'525555');
 moss(-.554,.144,-.144,6);
 rock(1.76,.141,-.253,.231,.291,.21,'484a50');
 rock(1.85,.106,-.173,.164,.161,.204,'4b5155');
 moss(1.765,.14,-.143,9);
 stone.bake(art.solids,art.paint).name='Spring ledges';

 const positions=[],flow=[],part=[],corners=[],index=[];
 const vertex=(p,f,k,c=[0,0,0])=>{
  const id=positions.length/3;
  positions.push(...p);flow.push(...f);part.push(...k);corners.push(...c);
  return id;
 };
 function sheet(from,to,width,alpha=1){
  const seed=random(0,20),drop=from[1]-to[1],duration=Math.sqrt(2*drop/9.81);
  const rows=Math.ceil(drop*6)+7,cols=Math.max(2,Math.round(width*36));
  const ribbon=[0,Math.max(.18,width*4.4),to[1],alpha];
  for(let j=0;j<=rows;j++){
   const v=j/rows;
   const lip=1-Math.exp(-7.3*v);
   for(let i=0;i<=cols;i++){
    const u=i/cols;
    const spread=1-.26*sin(PI*v)+.069*sin(v*13.+seed);
    const x=from[0]+(to[0]-from[0])*v+(u-.5)*width*spread+.014*v*sin(8*v+seed);
    const y=from[1]-drop*v*v;
    const z=from[2]+(to[2]-from[2])*lip+.013*sin(12*u+seed+2.6*v)+.005*sin(24*u+seed+5*v);
    const n=vertex([x,y,z],[u,v,duration,seed],ribbon);
    if(i&&j)index.push(n-cols-2,n-1,n,n,n-cols-1,n-cols-2);
   }
  }
  if(width>.07)for(let i=0;i<Math.round(9*drop);i++){
   const side=random(-1,1);
   const start=shift(from,side*width*.47,0,random(.01,.025));
   crystal(start,[to[0]-from[0]+side*random(.015,.052),to[2]-from[2],drop,random()],
    [3,duration*random(.88,1.08),random(0,.35),random(.5,1)],random(.003,.008));
  }
 }
 function crystal(origin,f,k,size){
  const end=vertex(origin,f,k,[0,size,0]);
  vertex(origin,f,k,[0,-size,0]);
  for(let j=0;j<4;j++){
   const u=j*PI*.5;
   vertex(origin,f,k,[sin(u)*size,0,cos(u)*size]);
   const a=end+2+j,b=end+2+(j+1)%4;
   index.push(end,a,b,end+1,b,a);
  }
 }
 // A single, frayed left veil and a divided spring spilling into the
 // higher stone bowl, then over its rim as a wider second cascade.
 sheet([-.35,2.021,-.507],[-.351,-.025,-.219],.225);
 sheet([-.461,2.019,-.485],[-.475,-.025,-.212],.037,.89);
 sheet([-.281,2.017,-.49],[-.236,-.025,-.196],.051,.84);
 sheet([1.397,2.019,-.484],[1.443,1.318,-.268],.127);
 sheet([1.597,2.021,-.488],[1.566,1.318,-.269],.148);
 sheet([1.656,2.017,-.487],[1.67,1.318,-.288],.04,.83);
 sheet([1.506,1.346,-.294],[1.486,-.025,-.172],.264);
 sheet([1.396,1.341,-.285],[1.331,-.025,-.169],.043,.87);
 sheet([1.632,1.339,-.26],[1.637,-.025,-.153],.045,.83);
 function spray(p,w,d,n,height){
  const seed=random(0,10),k=[1,w,d,0];
  const center=vertex(p,[0,0,0,seed],k);
  for(let j=0;j<28;j++){
   const angle=j*TAU/28;
   vertex(p,[sin(angle),cos(angle),0,seed],k);
   index.push(center,center+j+1,center+1+(j+1)%28);
  }
  for(let i=0;i<n;i++){
   const a=random(-PI*.64,PI*.64),r=random(.16,1.14);
   const maxHeight=height*random(.17,1)*random(.34,1);
   const origin=shift(p,random(-.32,.32)*w,0,random(-.1,.12)*d);
   const size=random(.003,.014)*(height<.16?.78:1);
   const f=[w*r*sin(a),d*r*cos(a),maxHeight,random()];
   const k=[2,Math.sqrt(8*maxHeight/9.81),random()<.17?.86:.1,random(.3,1)];
   crystal(origin,f,k,size);
  }
 }
 spray([-.35,0,-.224],.294,.213,62,.19);
 spray([1.504,1.33,-.286],.225,.101,34,.097);
 spray([1.49,0,-.182],.339,.258,72,.229);
 const geometry=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['flow',flow,4],['part',part,4],['corner',corners,3]]){
  geometry.setAttribute(name,new T.Float32BufferAttribute(data,size));
 }
 geometry.setIndex(index);
 geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.42;
 const clock={value:0};
 const material=new T.ShaderMaterial({
  uniforms:{...art.u,flowTime:clock},vertexShader,fragmentShader,
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
 });
 const current=new T.Mesh(geometry,material);
 current.name='Twin springs';current.renderOrder=4;art.stage.add(current);
 return (timeInSeconds,reduce=false)=>{clock.value=reduce?.72:timeInSeconds};
}
