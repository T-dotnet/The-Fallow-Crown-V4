// The spray, open mill races and tall sheets use the same local waterline.
// Every sheet follows an actual parabolic drop. Its foam splits around the
// moving buckets and blooms again as the falling water reaches the basin.
import {ShaderMaterial,DoubleSide,Float32BufferAttribute} from '../../shrine/vendor/three.module.min.js';
import {Forge,add,mul,sub,shift,lerp,unit,cross,mix,clamp,sin,cos,smooth,
 arc,side,up,tint,FOAM} from '../../shrine/forge.mjs';

const streamVertex=`
 attribute vec3 pigment;
 attribute float surface;
 uniform float clock, pressure;
 varying vec2 uvFlow;
 varying vec3 dye;
 varying float seed;
 void main(){
  seed=surface;dye=pigment;uvFlow=uv;
  vec3 p=position;
  float roll=sin(uv.y*13.+uv.x*2.-clock*7.61+seed);
  p.y+=.013*pressure*roll*sin(3.14159*uv.y);
  p.x+=.027*pressure*roll*uv.y;
  p.z+=.016*pressure*uv.y*sin(uv.y*27.+uv.x*4.-clock*12.934+seed);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const streamFragment=`
 uniform sampler2D grain;
 uniform float clock, pressure, night;
 varying vec2 uvFlow;
 varying vec3 dye;
 varying float seed;
 void main(){
  float t=uvFlow.y;
  vec2 p=vec2(uvFlow.x,1.2*t-clock*.982)+vec2(.77,.39)*seed;
  vec3 wash=texture2D(grain,p*vec2(.183,.385)).rgb;
  vec3 cut=texture2D(grain,p*vec2(.426,.672)+.056*wash.xy).rgb;
  float ripple=sin(p.x*32.+7.41*wash.y+1.79*cut.x);
  float tooth=wash.x-.5, fray=cut.y-.5;
  float bank=abs(uvFlow.x)+.325*tooth+.187*fray+.046*ripple;
  float edge=mix(.15,1.,pressure);
  if(bank>edge)discard;
  float white=1.-smoothstep(.0,.082,t)+.59*smoothstep(.73,1.,t+.071*tooth);
  float silk=smoothstep(.168,.862,wash.g+.139*ripple);
  float spray=smoothstep(.462,.768,cut.b+.27*tooth+.146*ripple);
  float lace=smoothstep(.69,.992,bank/edge);
  float foam=clamp(.06+white*.58+.419*lace+.224*silk+.416*spray,0.,1.);
  vec3 ink=mix(dye*.674,dye*1.127,clamp(.53+tooth+fray*.441,0.,1.));
  vec3 water=mix(ink,vec3(.846,.993,.927),foam);
  gl_FragColor=vec4(water*mix(vec3(1.),vec3(.732,.831,.967),night),.234);
 }`;

function running(parent,name,geometry,shader){
 const mesh=geometry.bake(parent,shader);
 mesh.name=name;mesh.renderOrder=1;
 return mesh;
}

// A and B are endpoints in the machine's own axes. Width is the full
// width of the lip. A positive rise gives a pressured fountain in the race.
export function stream(ctx,parent,name,drops,level=()=>1){
 const f=new Forge(),{r,art,updates}=ctx;
 for(const [a,b,width,shade='18879c',rise=0,spread=1.09] of drops){
  const n=Math.max(2,Math.ceil(width*7)),count=15,seed=r(0,73);
  const dir=unit(sub(b,a)),bank=Math.abs(dir[1])>.975?side:unit(cross(up,dir));
  const across=Math.abs(dir[1])>.975||Math.abs(dir[2])>.25?side:bank;
  const position=(x,t)=>{
   const y=a[1]-(a[1]-b[1])*t*(a[1]<b[1]?1:t)+4*t*(1-t)*rise;
   const surf=lerp(a,b,t);surf[1]=y;
   const w=width*mix(1,spread,t)*(.5+.055*sin(7.31*x+seed+t*13.47));
   surf[2]+=(.025*sin(x*17+seed)+.057*(1-x*x))*t;
   return add(surf,mul(across,x*w));
  };
  for(let i=0;i<n;i++){
   const x=i*2/n-1,y=(i+1)*2/n-1,c=tint(shade,r(.72,1.12));
   for(let j=0;j<count;j++){
    const u=j/count,v=(j+1)/count;
    f.quad(position(x,u),position(y,u),position(y,v),position(x,v),
     c,seed,null,[[x,u],[y,u],[y,v],[x,v]]);
   }
  }
 }
 const clock={value:0},pressure={value:1};
 const mesh=running(parent,name,f,new ShaderMaterial({vertexShader:streamVertex,fragmentShader:streamFragment,
  uniforms:{clock,pressure,grain:art.u.grain,night:art.u.night},side:DoubleSide}));
 updates.push((time,state,view,still)=>{
  const amount=clamp(level(ctx.drive));
  mesh.visible=amount>.004;
  pressure.value=amount;
  clock.value=still?2.47:time;
 });
 return mesh;
}

// White caps lie on the water even with motion effects switched off. Their
// short broken rings are anchored to the foot of the fall, never the wheel.
export function froth(ctx,parent,name,banks,level=()=>1){
 const {r,make,updates}=ctx;
 const foam=make(name,[0,0,0],m=>{
  for(const [p,w,d] of banks){
   for(let i=0;i<37;i++){
    const theta=i*2.399,k=Math.sqrt((i+.5)/37);
    const a=shift(p,cos(theta)*w*k,r(.047,.079),sin(theta)*d*k+.031);
    const radius=r(.048,.159),h=r(.027,.184)*(1-.619*k);
    const c=r.pick(['b5dffd','93cccc','d3eee3','ffffff','649fb2']);
    m.ring(a,.691*radius,radius,c,FOAM,7,'xz',theta,theta+4.161);
    const foot=arc(a,theta,-.081),tip=arc(a,theta,.111,h);
    m.tri(shift(foot,.069),shift(foot,-.071),tip,c,FOAM);
    m.tri(shift(foot,.069),tip,arc(a,theta,.137),tint(c,.87),FOAM);
   }
  }
 },parent);
 updates.push(time=>{
  const pressure=clamp(level(ctx.drive));
  foam.visible=pressure>.085;
  foam.position.y=.019*sin(5.671*time)-.187*(1-pressure);
 });
 return foam;
}

const dropVertex=`
 attribute vec3 pigment;
 attribute vec3 start;
 attribute vec4 throwArc;
 uniform float clock, pressure;
 varying vec3 tint;
 void main(){
  float t=fract(uv.x+clock*throwArc.w);
  float lift=4.*t*(1.-t);
  float show=step(uv.y,pressure);
  vec3 p=start;
  p+=vec3(throwArc.x*t,throwArc.y*lift,throwArc.z*t);
  vec3 shard=position-start;
  // A cut kernel rolls once as it leaves the cup of the waterwheel.
  float a=6.283185*t+uv.x*4.5;
  shard.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*shard.xy;
  p+=shard*(.193+.807*sqrt(max(lift,0.)))*show;
  tint=pigment*(.72+.35*lift);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const dropFragment=`
 varying vec3 tint;
 void main(){gl_FragColor=vec4(tint,.281);}`;

// A whole bank of splashes takes one draw. All four faces of a grain
// follow the same ballistic arc, including on a backwards seek.
export function spray(ctx,parent,name,banks,level=()=>1){
 const f=new Forge(),{r,updates}=ctx,start=[],motion=[];
 for(const [p,w,n,h,sign=0] of banks){
  for(let i=0;i<n;i++){
   const x=r(-.5,.5),a=shift(p,x*w,r(.031,.091),r(-.129,.09));
   const k=r(.022,.069),d=r(.127,.427),v=[x*r(.284,.638)+sign*d,r(.086,h),d,r(.864,1.872)];
   const A=shift(a,k,.009),B=shift(a,-k*.681,k*.891,k),C=shift(a,-k*.893,.047,-k);
   const D=shift(a,0,k*r(1,2.38),.009);
   const c=r.pick(['ccfff5','77dce0','fff4cd','97e2f9','d8efde']),seed=r(),scale=r();
   for(const path of [[A,B,C],[A,C,D],[B,D,C],[D,B,A]]){
    f.tri(...path,c,FOAM,null,path.map(()=>[seed,scale]));
    for(let j=0;j<3;j++){start.push(...a);motion.push(...v)}
   }
  }
 }
 const clock={value:0},pressure={value:1};
 const mesh=running(parent,name,f,new ShaderMaterial({vertexShader:dropVertex,fragmentShader:dropFragment,
  side:DoubleSide,uniforms:{clock,pressure}}));
 mesh.geometry.setAttribute('start',new Float32BufferAttribute(start,3));
 mesh.geometry.setAttribute('throwArc',new Float32BufferAttribute(motion,4));
 mesh.geometry.boundingSphere.radius+=1.2;
 updates.push((time,state,view,still)=>{
  pressure.value=clamp(level(ctx.drive));
  mesh.visible=pressure.value>.009&&!still;
  clock.value=still?0:time;
 });
 return mesh;
}

// Low ripples remain on the surveyed squares once the water has run past
// the handwheel. Leave the centre and the edges for feet and attack marks.
const wetVertex=`
 uniform float clock;
 uniform float flow[6];
 attribute float surface;
 varying vec2 bank;
 varying float phase,amount;
 void main(){
  phase=surface;
  amount=flow[int(surface)];
  bank=uv;
  vec3 p=position;
  p.y+=.004*sin(uv.y*12.7-4.1*clock+uv.x*2.7+phase);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const wetFragment=`
 uniform float clock,crest;
 uniform sampler2D grain;
 varying vec2 bank;
 varying float phase,amount;
 void main(){
  if(amount<.01)discard;
  vec2 p=bank+vec2(.033*phase,-clock*.584+phase*.89);
  vec3 a=texture2D(grain,p*vec2(.208,.591)).rgb;
  vec3 b=texture2D(grain,p*vec2(.626,.689)+a.xy*.043).rgb;
  float wave=sin(p.x*22.+a.r*5.2+p.y*1.846);
  float fleck=smoothstep(.658,.834,b.r+.124*wave);
  float stripe=abs(.66-abs(bank.x+.224*(a.x-.5)));
  float edge=smoothstep(.013,.18,stripe);
  float white=clamp(.14+.296*wave+.602*fleck+.396*crest,0.,1.);
  float veil=(.298+.249*(1.-edge)+.226*fleck+.18*crest)*
    smoothstep(0.,.144,1.-max(abs(bank.x),abs(bank.y)));
  vec3 c=mix(vec3(.026,.404,.521),vec3(.771,.979,.921),white);
  gl_FragColor=vec4(c,veil*amount);
 }`;
export function wetRace(ctx,i){
 const {board,updates,art}=ctx,f=new Forge(),path=board.races[i];
 for(let j=0;j<path.length;j++){
  const p=board.point(path[j]),q=board.point(path[Math.min(path.length-1,j+1)]);
  const d=j+1===path.length?sub(p,board.point(path[j-1])):sub(q,p);
  const u=[d[0],0,d[2]],v=cross(up,u);
  const here=shift(p,0,j?.022:.039);
  const at=(x,z)=>add(here,add(mul(u,z*.476),mul(v,x*.474)));
  const uv=[[-1,-1],[1,-1],[1,1],[-1,1]];
  f.quad(...uv.map(([x,z])=>at(x,z)),'57c0b9',j+.5,null,uv);
 }
 const clock={value:0},flow={value:new Float32Array(path.length)},crest={value:0};
 const mesh=running(art.hidden,'Mill race · '+board.wheels[i],f,new ShaderMaterial({
   vertexShader:wetVertex,fragmentShader:wetFragment,side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
   uniforms:{clock,flow,crest,grain:art.u.grain}
 }));
 mesh.renderOrder=4;
 updates.push((time,state,view,still,clip)=>{
  const signal=ctx.drive.sides[i];
  const e=clip?.event,k=smooth(.313,.728,clip?.progress??0);
  for(let j=0;j<path.length;j++){
   // A frozen square cuts the electrical circuit. Let the frost layer
   // show through there until it melts, even on a replayed mid-cast.
   const q=path[j];
   let cold=state.ice?.[q]?1:0;
   if(signal.turning)cold*=1-signal.engaged;
   if(e?.kind==='frost'&&e.tiles?.includes(q))cold=Math.max(cold,k);
   if(e?.mist?.includes(q))cold*=1-k;
   flow.value[j]=smooth(j,j+1,signal.flow*path.length)*(1-cold);
  }
  mesh.visible=flow.value.some(v=>v>.01);
  crest.value=signal.flood;
  clock.value=still?2.47:time;
 });
}
