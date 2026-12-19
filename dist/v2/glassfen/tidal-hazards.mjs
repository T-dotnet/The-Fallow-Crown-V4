import * as T from '../../shrine/vendor/three.module.min.js';
import {Forge,TAU,sin,cos,rng,smooth,shift,arc} from '../../shrine/forge.mjs';
import * as glassfen from './board.mjs';

// Each material is one batch regardless of how many connected tiles burn,
// freeze or vent. All pieces sit below the action grid where it meets ice.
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
 if(kind<1.5){
  float ca=cos(seed),sa=sin(seed);
  p.xz=mat2(ca,sa,-sa,ca)*p.xz;
  p*=power;
 }else if(kind<2.5){
  p.xz*=power;
 }else if(kind<3.5){
  float phase=coord.x+3.9*t;
  float lift=coord.y;
  p.y*=power*(1.+.26*sin(phase)+.087*sin(phase*2.7)+mood.y*.36);
  p.x+=lift*(.086*sin(phase*.964+lift*3.1)+.042);
  p.z+=lift*.044*cos(phase*1.52);
  p.xz*=power;
 }else if(kind<4.5){
  cycle=fract(coord.x+t*coord.y);
  p.xz*=power;
  p.y+=.61*cycle*power;
  p.x+=.121*cycle*cos(coord.x*21.+cycle*4.);
  amount*=sin(3.141592*cycle);
 }else{
  float a=coord.x+t*.834;
  cycle=fract(a);
  p.y+=.513*cycle*power;
  p.xz+=vec2(.056*cos(a*8.),.078*sin(a*8.6))+.084*cycle;
  vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
  vec3 lift=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  coord=pigment.xy*2.-1.;
  p+=(right*coord.x+lift*coord.y)*(.088+.177*cycle)*power;
  amount*=sin(3.141592*cycle);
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
  pigment=c*(.83+.285*paper.r)+vec3(.11,.185,.228)*sheen;
  alpha*=kind>.5?.982:.789;
 }else if(kind<2.5){
  float pulse=.41*paper.g+.43*paper.r+.17*sin(time*4.+world.x*14.);
  pigment=mix(c,vec3(1.194,.28,.036),smoothstep(.451,.97,pulse));
  alpha*=.92;
 }else if(kind<3.5){
  pigment=mix(vec3(1.4,1.012,.258),c,smoothstep(.0,.68,coord.y));
  alpha*=.83-.22*coord.y;
 }else if(kind<4.5){
  pigment=mix(vec3(1.382,.93,.254),vec3(1.033,.22,.07),cycle);
 }else{
  vec3 puff=texture2D(grain,coord*.282+.124*cycle+.24*world.xz).rgb;
  float d=length(coord)+.37*(puff.r-.45);
  alpha*=.47*(1.-smoothstep(.093,1.,d));
  pigment=mix(vec3(.386,.743,.794),vec3(.957,.985,.929),puff.g*.79+cycle*.322);
 }
 pigment+=energy*.53*exp(-1.29*length(world-spell));
 gl_FragColor=vec4(pigment,alpha);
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
 return m;
}
function fire(){
 const m=new Forge(),r=rng(726);
 for(let i=0;i<21;i++){
  const a=TAU*i/21,radius=r(.164,.406);
  const p=arc([0,.023,0],a,radius);
  m.tri([0,.027,0],arc(p,a+1.57,.108),arc(p,a-1.57,.086),'5f2417',2);
  const origin=arc([0,.036,0],a,radius*.739);
  const h=r(.23,.559)*(.94-radius*.29),seed=r(0,8),c=i%3?'df4416':'ef7218';
  for(let j=0;j<4;j++)for(let row=0;row<3;row++){
   const k=row/3,z=(row+1)/3;
   const node=(n,v)=>arc(shift(origin,.019*v,h*v),n*TAU/4,.049*(1.-v*.981));
   m.quad(node(j,k),node(j+1,k),node(j+1,z),node(j,z),c,3,null,[[seed,k],[seed,k],[seed,z],[seed,z]]);
  }
  const p2=shift(p,0,.025),flow=[r(),r(.574,1.347)];
  m.tri(shift(p2,-.012),shift(p2,.012),shift(p2,0,.041),'fac14b',4,null,[flow,flow,flow]);
 }
 return m;
}
function steam(){
 const m=new Forge(),r=rng(43604);
 for(let i=0;i<22;i++){
  const p=arc([0,.045,0],TAU*i/22,r(.019,.298)),u=[r(),0];
  for(const [x,y] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])m.v(p,[0,1,0],[x,y,1],5,u);
 }
 return m;
}
function layer(art,label,geometry,mat,order,{cells,cell}){
 const g=new T.InstancedBufferGeometry();
 for(const [key,value] of Object.entries(geometry.geometry().attributes))g.setAttribute(key,value);
 const attr=(name,size)=>{
  const a=new T.InstancedBufferAttribute(new Float32Array(size*cells.length),size);
  g.setAttribute(name,a.setUsage(T.DynamicDrawUsage));
  return a;
 };
 const square=attr('square',4),mood=attr('mood',2);
 const mesh=new T.Mesh(g,mat);
 mesh.name=label;mesh.renderOrder=order;mesh.frustumCulled=false;mesh.visible=false;
 art.hidden.add(mesh);
 let n=0;
 function add(id,strength,burst=0){
  const c=cell(id);
  if(!c||strength<=.001)return;
  square.setXYZW(n,c.x,Math.max(c.y,art.u.sea.value),c.z,strength);
  mood.setXY(n,((c.col+3*c.row)%4)*PI2,burst);
  n++;
 }
 function commit(){
  g.instanceCount=n;
  mesh.visible=!!n;
  if(n){square.needsUpdate=true;mood.needsUpdate=true}
  n=0;
 }
 return {mesh,add,commit};
}
const PI2=TAU/4;
export function hazards(art,board=glassfen){
 const {cells,bridges}=board;
 const clock={value:0};
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...art.u,time:clock},
  side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
 const floe=layer(art,'Cracked frost',ice(),mat,3,board);
 const coals=layer(art,'Fire on the reeds',fire(),mat,4,board);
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
   floe.add(id,cold);
   coals.add(id,fire,hit&&e.kind==='burn'?flash:0);
   mist.add(id,steam);
  }
  floe.commit();coals.commit();mist.commit();
 }
 return {tick,ice:floe.mesh,fire:coals.mesh,steam:mist.mesh};
}
