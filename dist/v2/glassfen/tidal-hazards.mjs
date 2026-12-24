import * as T from '../../shrine/vendor/three.module.min.js';
import {Forge,TAU,sin,cos,rng,smooth,shift,arc} from '../../shrine/forge.mjs';
import * as glassfen from './board.mjs';

// Each effect is one batch regardless of how many connected tiles burn,
// freeze or vent. The ground of all three sits below the action grid.
const vertexShader=`
attribute float surface;
attribute vec3 pigment;
attribute vec4 square;
attribute vec2 mood;
uniform float time;
varying vec3 c,world;
varying vec2 coord;
varying float kind,amount,cycle;
void main(){
 float power=square.w,seed=mood.x;
 float t=time+.7*seed;
 kind=surface;c=pigment;amount=power;coord=uv;
 cycle=0.;
 vec3 p=position;
 vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
 vec3 lift=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 if(kind<1.5){
  float ca=cos(seed),sa=sin(seed);
  p.xz=mat2(ca,sa,-sa,ca)*p.xz;
  p*=power;
 }else if(kind<5.5){
  float a=coord.x+t*.46;
  cycle=fract(a);
  p.y+=.78*cycle*power;
  p.xz+=vec2(.075*cos(a*7.),.09*sin(a*7.6))+.1*cycle;
  coord=pigment.xy*2.-1.;
  p+=(right*coord.x+lift*coord.y)*(.085+.215*cycle)*power;
  amount*=sin(3.141592*cycle);
 }else{
  // A four point glint which opens and closes on its own beat.
  float beat=pow(max(0.,sin(time*1.7+pigment.x*6.283+seed*2.3)),12.);
  p.xz*=power;
  p+=(right*coord.x+lift*coord.y)*.085*beat*power;
  amount*=beat;
 }
 world=p+square.xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const fragmentShader=`
uniform sampler2D grain;
uniform vec3 energy,spell;
uniform float time;
varying vec3 c,world;
varying vec2 coord;
varying float kind,amount,cycle;
void main(){
 vec3 pigment=c;
 float alpha=amount;
 vec3 paper=texture2D(grain,world.xz*.72+world.y*.28).rgb;
 if(kind<1.5){
  float sheen=smoothstep(.72,.924,paper.g+.075*sin(time+world.x*14.+world.z*7.));
  // A slow band of light crosses the whole frozen surface.
  float sweep=pow(max(0.,sin(dot(world.xz,vec2(2.3,1.55))-time*1.25)),14.);
  pigment=c*(.83+.285*paper.r)+vec3(.11,.185,.228)*sheen+vec3(.26,.34,.38)*sweep;
  alpha*=kind>.5?.982:.82;
 }else if(kind<5.5){
  vec3 puff=texture2D(grain,coord*.282+.124*cycle+.24*world.xz).rgb;
  float d=length(coord)+.62*(puff.r-.45);
  alpha*=.68*(1.-smoothstep(.12,1.,d));
  pigment=mix(vec3(.36,.6,.72),vec3(.97,.985,.94),smoothstep(-.6,.8,coord.y+puff.g-.5));
 }else{
  float ray=abs(coord.x*coord.y)*26.+length(coord);
  alpha*=1.-smoothstep(.2,1.,ray);
  pigment=vec3(1.2,1.32,1.36);
 }
 pigment+=energy*.53*exp(-1.29*length(world-spell));
 gl_FragColor=vec4(pigment,alpha);
}`;

// Fire is painted in premultiplied light. Charred ground and smoke cover the
// scene (alpha 1), while glow and sparks only add to it (alpha 0).
const fireVertex=`
attribute float surface;
attribute vec3 pigment;
attribute vec4 square;
attribute vec2 mood;
attribute vec4 link;
uniform float time;
varying vec3 world;
varying vec2 coord;
varying vec4 joined;
varying float kind,amount,seed,age,flare;
void main(){
 float power=square.w;
 seed=mood.x+pigment.z;
 float t=time+.7*mood.x;
 kind=surface;amount=power;coord=uv;joined=link;flare=mood.y;age=0.;
 vec3 p=position;
 vec3 right=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
 vec3 up=vec3(0.,1.,0.);
 if(kind<1.5){
  // The bed and its light stay flat on the flagstones.
 }else if(kind<2.5){
  // Each tongue turns to the camera and breathes on its own beat.
  float beat=.84+.17*sin(t*6.3+seed*5.)+.11*sin(t*11.7+seed*9.);
  float tall=pigment.y*beat*mix(.25,1.,power)*(1.+.65*mood.y);
  float wide=pigment.x*mix(.55,1.,power)*(1.+.2*mood.y);
  p+=right*coord.x*wide+up*coord.y*tall;
 }else if(kind<3.5){
  age=fract(t*pigment.y+pigment.x);
  p.y+=age*(.7+.6*pigment.x)*(1.+.45*mood.y);
  p.x+=.11*sin(age*7.+seed*3.)+.08*age;
  p.z+=.09*cos(age*6.+seed*5.);
  p+=(right*coord.x*.017+up*coord.y*.04)*(1.-.55*age);
  amount*=sin(3.141592*age);
 }else{
  age=fract(t*.27+pigment.x);
  p.y+=.3+1.05*age;
  p.x+=.2*age+.07*sin(age*5.+seed);
  vec3 lift=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  p+=(right*coord.x+lift*coord.y)*(.09+.2*age)*mix(.5,1.,power);
  amount*=sin(3.141592*age);
 }
 world=p+square.xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const fireFragment=`
uniform sampler2D grain;
uniform float time;
varying vec3 world;
varying vec2 coord;
varying vec4 joined;
varying float kind,amount,seed,age,flare;
void main(){
 vec3 colour=vec3(0.);
 float cover=0.;
 if(kind<.5){
  // Charred stone split by breathing seams of ember. World space paint and
  // the open sides let neighbouring squares burn as one sheet.
  vec2 w=world.xz;
  float broad=texture2D(grain,w*.83).r;
  float crawl=texture2D(grain,w*.47+vec2(.031,-.043)*time).r;
  vec4 side=mix(vec4(.3-.12*broad),vec4(.04),joined);
  vec2 q=coord+.16*(vec2(broad,crawl)-.5);
  float edge=smoothstep(0.,side.x,.54-q.x)*smoothstep(0.,side.y,.54+q.x)
   *smoothstep(0.,side.z,.54-q.y)*smoothstep(0.,side.w,.54+q.y);
  float seamA=1.-smoothstep(.004,.052,abs(texture2D(grain,w*.71+.19).r-.5));
  float seamB=1.-smoothstep(.0,.04,abs(texture2D(grain,w.yx*1.37+.53).r-.47));
  float breath=.55+.45*sin(time*2.6+crawl*17.);
  float heat=clamp(max(seamA,seamB*.8)*(.45+.75*breath)+smoothstep(.56,.76,crawl)*.62,0.,1.);
  vec3 ash=mix(vec3(.075,.038,.042),vec3(.21,.075,.045),broad);
  vec3 glow=mix(vec3(.86,.12,.015),vec3(1.34,.49,.035),smoothstep(.12,.62,heat));
  glow=mix(glow,vec3(1.42,1.02,.34),smoothstep(.7,1.,heat));
  cover=edge*.93*amount;
  colour=mix(ash,glow,smoothstep(.05,.5,heat))*cover;
 }else if(kind<1.5){
  // Warm light spills past the square onto the court and nearby boots.
  float d=dot(coord,coord);
  float flicker=.86+.09*sin(time*7.9+seed*4.)+.07*sin(time*13.1+seed*7.);
  colour=vec3(1.,.36,.055)*exp(-d*4.6)*(1.-smoothstep(.55,1.,d))*.3*(1.+flare)*flicker*amount;
 }else if(kind<2.5){
  float y=coord.y;
  float n=texture2D(grain,vec2(coord.x*.19+seed*.37,y*.36-time*.66)).r;
  float m=texture2D(grain,vec2(coord.x*.43+seed*.91,y*.82-time*1.45)).r;
  float sway=(n-.5)*1.5*y+.2*sin(time*4.3+seed*7.+y*4.6)*y;
  float width=max(.001,1.75*sqrt(y+.07)*(1.-y));
  float body=1.-abs(coord.x-sway)/width-(m-.5)*(.5+2.3*y);
  // Painted steps: crimson rim, orange wash, gold heart and a pale core.
  float heat=body*(1.-.62*y);
  vec3 paint=mix(vec3(.74,.055,.02),vec3(1.29,.33,.015),smoothstep(.08,.2,heat));
  paint=mix(paint,vec3(1.43,.77,.07),smoothstep(.34,.45,heat));
  paint=mix(paint,vec3(1.48,1.27,.64),smoothstep(.62,.76,heat));
  float a=smoothstep(.0,.13,body)*smoothstep(0.,.09,y)*(1.-smoothstep(.84,1.,y))*amount;
  colour=paint*a*.93;
  cover=a*(.82-.34*y);
 }else if(kind<3.5){
  float a=(1.-smoothstep(.45,1.,abs(coord.x)+abs(coord.y)))*amount;
  colour=mix(vec3(1.5,1.12,.45),vec3(1.3,.27,.02),age)*a;
 }else{
  float blot=texture2D(grain,coord*.3+vec2(seed,age*.2)).r;
  float a=(1.-smoothstep(.1,1.,length(coord)+.9*(blot-.5)))*.3*amount;
  colour=mix(vec3(.3,.12,.075),vec3(.105,.095,.12),smoothstep(0.,.5,age))*a;
  cover=a;
 }
 gl_FragColor=vec4(colour,cover);
}`;

function ice(){
 const m=new Forge(),r=rng(5213);
 const centre=[0,.034,0],edge=[];
 for(let i=0;i<24;i++){
  const a=TAU*(i+r(-.124,.124))/24;
  const radius=r(.414,.469)/Math.max(Math.abs(sin(a)),Math.abs(cos(a)));
  edge.push([sin(a)*radius,r(.024,.031),cos(a)*radius]);
 }
 for(let i=0;i<edge.length;i++){
  const a=edge[i],b=edge[(i+1)%edge.length];
  const base=p=>[p[0],.004,p[2]],bevel=p=>[p[0]*.936,p[1]+.005,p[2]*.936];
  m.quad(base(a),base(b),b,a,'428696',0);
  m.quad(a,b,bevel(b),bevel(a),i%3?'b2e8e4':'d5faff',1);
  m.tri(bevel(a),bevel(b),centre,r.pick(['6bb7c8','6da6b6','719faf','79b8c5']),0);
 }
 function crack(p,a,length,width,n){
  const q=arc(p,a,length);
  m.tri(arc(p,a+1.57,width),q,arc(p,a-1.57,width),'e8ffff',1);
  if(n){
   crack(q,a+r(-.6,.6),length*.73,width*.76,n-1);
   crack(q,a+r(.59,1.38),length*.428,width*.64,n-1);
  }
 }
 for(let i=0;i<7;i++)crack([0,.039,0],TAU*(i+r(-.2,.2))/7,.177,.011,2);
 // Short crystals crowd the rim and leave the middle clear for boots.
 for(let i=0;i<9;i++){
  const a=TAU*(i+r(-.3,.3))/9,base=arc([0,.02,0],a,r(.31,.41));
  const tip=shift(arc(base,a,r(.02,.075)),0,r(.07,.17));
  const w=r(.026,.052);
  const foot=Array.from({length:4},(_,k)=>arc(base,a+TAU*k/4,w));
  for(let k=0;k<4;k++)m.tri(foot[k],foot[(k+1)%4],tip,['d5faff','7cc4d4','a5e2e4','5b9fbc'][k],1);
 }
 for(let i=0;i<5;i++){
  const p=arc([0,.075,0],TAU*i/5+r(-.4,.4),r(.08,.38));
  card(m,p,[r(),0,0],6,-1);
 }
 return m;
}
// A camera facing card: every corner shares the anchor and spreads in shader.
function card(m,anchor,spec,surface,floor=-1){
 for(const [x,y] of [[-1,floor],[1,floor],[1,1],[-1,floor],[1,1],[-1,1]])
  m.v(anchor,[0,1,0],spec,surface,[x,y]);
}
function sheet(m,y,half,surface){
 const corner=[[-1,-1],[1,-1],[1,1],[-1,1]];
 for(const i of [0,1,2,0,2,3]){
  const [x,z]=corner[i],edge=surface?1:.5;
  m.v([x*half,y,z*half],[0,1,0],[0,0,0],surface,[x*edge,z*edge]);
 }
}
function embers(){
 const m=new Forge();
 sheet(m,.026,.5,0);
 sheet(m,.036,.66,1);
 return m;
}
function fire(){
 const m=new Forge(),r=rng(726);
 // Smoke first, so the flames are painted over its feet.
 for(let i=0;i<5;i++)card(m,arc([0,.05,0],r(0,TAU),r(.03,.2)),[(i+r(0,.5))/5,0,r(0,8)],4);
 // Tall tongues ring the square. The low ones in the middle keep faces clear.
 const rows=[[6,.31,.36,.6,.095,.14],[4,.18,.25,.4,.09,.13],[2,.07,.17,.27,.08,.11]];
 rows.forEach(([count,radius,low,high,thin,wide],row)=>{
  for(let i=0;i<count;i++){
   const a=TAU*(i+r(-.22,.22))/count+row*.7;
   card(m,arc([0,.028,0],a,radius*r(.85,1.1)),[r(thin,wide),r(low,high),r(0,8)],2,0);
  }
 });
 for(let i=0;i<22;i++)card(m,arc([0,.07,0],r(0,TAU),r(.03,.37)),[r(),r(.34,.82),r(0,8)],3);
 return m;
}
function steam(){
 const m=new Forge(),r=rng(43604);
 for(let i=0;i<22;i++){
  const p=arc([0,.045,0],TAU*i/22,r(.019,.34)),u=[r(),0];
  for(const [x,y] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])m.v(p,[0,1,0],[x,y,1],5,u);
 }
 return m;
}
// `under` shares a layer's instances: fire keeps its bed in an earlier pass so
// that the char of a near square never paints over flames behind it.
function layer(art,label,geometry,mat,order,{cells,cell},under){
 const g=new T.InstancedBufferGeometry();
 const attr=(name,size)=>{
  const a=new T.InstancedBufferAttribute(new Float32Array(size*cells.length),size);
  g.setAttribute(name,a.setUsage(T.DynamicDrawUsage));
  return a;
 };
 const square=attr('square',4),mood=attr('mood',2),link=under&&attr('link',4);
 const bind=(target,source)=>{
  for(const [key,value] of Object.entries(source.geometry().attributes))target.setAttribute(key,value);
 };
 bind(g,geometry);
 const show=(shape,name,rank)=>{
  const mesh=new T.Mesh(shape,mat);
  mesh.name=name;mesh.renderOrder=rank;mesh.frustumCulled=false;mesh.visible=false;
  art.hidden.add(mesh);
  return mesh;
 };
 const mesh=show(g,label,order);
 let ground=null;
 if(under){
  const base=new T.InstancedBufferGeometry();
  for(const key of ['square','mood','link'])base.setAttribute(key,g.attributes[key]);
  bind(base,under.geometry);
  ground=show(base,under.label,under.order);
 }
 let n=0,lit=new Map();
 function add(id,strength,burst=0){
  const c=cell(id);
  if(!c||strength<=.001)return;
  const y=Math.max(c.y,art.u.sea.value);
  square.setXYZW(n,c.x,y,c.z,strength);
  mood.setXY(n,((c.col+3*c.row)%4)*PI2,burst);
  if(link)lit.set(spot(c.x,c.z),{n,x:c.x,z:c.z,y});
  n++;
 }
 function commit(){
  if(link){
   // Open the sides which meet another burning square at the same height.
   for(const q of lit.values()){
    const open=(dx,dz)=>{const other=lit.get(spot(q.x+dx,q.z+dz));return +!!other&&Math.abs(other.y-q.y)<.05};
    link.setXYZW(q.n,open(1,0),open(-1,0),open(0,1),open(0,-1));
   }
   lit.clear();
  }
  for(const target of [mesh,ground])if(target){
   target.geometry.instanceCount=n;
   target.visible=!!n;
  }
  if(n){square.needsUpdate=true;mood.needsUpdate=true;if(link)link.needsUpdate=true}
  n=0;
 }
 return {mesh,ground,add,commit};
}
const PI2=TAU/4;
const spot=(x,z)=>Math.round(x*2)+':'+Math.round(z*2);
export function hazards(art,board=glassfen){
 const {cells,bridges}=board;
 const clock={value:0};
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...art.u,time:clock},
  side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
 // Premultiplied over, which also lowers the painter's contact shading where
 // the picture is covered by something that gives off its own light.
 const burning=new T.ShaderMaterial({vertexShader:fireVertex,fragmentShader:fireFragment,
  uniforms:{...art.u,time:clock},side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor});
 const floe=layer(art,'Cracked frost',ice(),mat,3,board);
 const coals=layer(art,'Fire on the reeds',fire(),burning,4,board,
  {label:'Scorched ground',geometry:embers(),order:3.5});
 const mist=layer(art,'Steam above the shallows',steam(),mat,5,board);
 function tick(t,reduce,state,clip){
  clock.value=t;
  const e=clip?.event,p=clip?.progress??0;
  const attack=e?.kind==='fire'||e?.kind==='ember';
  const flash=reduce?0:sin(p*Math.PI);
  const k=reduce?+(p>=.5):smooth(.313,.728,p);
  for(const tile of cells){
   const id=tile.id,hit=e?.tiles?.includes(id),target=e?.to===id;
   if(state?.broken?.includes(id))continue;
   const freezing=hit&&e.kind==='frost',melting=e?.mist?.includes(id);
   const expires=e?.kind==='tide';
   const inundated=expires&&e.tide===2&&hit;
   const edge=reduce?+(p>=.5):smooth(.576,.947,p);
   const visible=value=>!value?0:expires&&value===1?1-edge:1;
   let cold=visible(state?.ice?.[id]),fire=visible(state?.fire?.[id]),steam=visible(state?.steam?.[id]);
   if(freezing){cold=Math.max(cold,k);fire*=1-k;steam*=1-k}
   if(melting){cold*=1-k;steam=Math.max(steam,k);fire*=1-k}
   if(inundated)fire*=1-k;
   if((attack&&target||e?.ignite?.includes(id))&&!melting){
    steam*=1-k;
    if(!bridges.includes(id))fire=Math.max(fire,k);
    else fire=reduce?0:k*(1-smooth(.71,1,p));
   }
   if(e?.kind==='break'&&target&&!reduce)fire=.89*(1-smooth(.05,.46,p));
   // Water never burns: not on open water, nor on a square the tide has covered.
   if(tile.kind==='water'||tile.y<art.u.sea.value-.02)fire=0;
   floe.add(id,cold);
   coals.add(id,fire,hit&&e.kind==='burn'?flash:0);
   mist.add(id,steam);
  }
  floe.commit();coals.commit();mist.commit();
 }
 return {tick,ice:floe.mesh,fire:coals.mesh,scorch:coals.ground,steam:mist.mesh};
}
