import * as T from '../shrine/vendor/three.module.min.js';
import {cell,cells} from './board.mjs';
import {ignition} from './terrain-motion.mjs';
import {Forge,arc,TAU,rng,smooth,sin,cos} from '../shrine/forge.mjs';

// Each fire is a cluster of bent, tapering tongues around a bed of coals.
// Ice melts into the same depth layer as the flames, but moves as small
// columns of curling mist. Neither effect hides the unit's head or weapon.
const residueVertex=`
attribute float surface;
attribute vec3 pigment;
attribute vec4 square;
attribute vec2 mood;
uniform float clockTime;
varying vec2 coord;
varying float kind,age,alpha,offset;
void main(){
 vec3 q=position;
 float seed=dot(square.xz,vec2(4.576,1.595));
 float t=clockTime+.21*seed;
 kind=surface;coord=uv;
 alpha=mood.x;
 age=0.;
 offset=seed+pigment.z;
 float pulse=sin(t*6.8+seed)+.5*sin(t*12.);
 float height=mood.x*(1.+.65*mood.y);
 vec3 up=vec3(0.,1.,0.);
 vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
 if(kind<.5){
  q.y-=q.z*square.w;
  coord=position.xz;
  alpha*=.95+.072*pulse;
 }else if(kind<1.5){
  float j=sin(8.7*t+offset+uv.y*4.85);
  float k=cos(7.5*t+offset+uv.y*2.);
  float flicker=.72+.13*pulse+.23*sin(12.1*t+offset*2.);
  q.y=q.y*height*flicker-square.w*q.z;
  q.x+=uv.y*(.069*j+.025*pulse)+.03*uv.y*uv.y;
  q.z+=uv.y*.046*k;
  age=uv.y;alpha*=1.-.4*uv.y;
 }else if(kind<2.5){
  age=fract(.98*t*pigment.x+pigment.z);
  q.y+=age*pigment.y*height-square.w*q.z;
  q.x+=.09*sin(4.6*age+offset)+.087*age;
  q.z+=.048*sin(3.9*age+offset);
  q+=right*(.01*uv.x)+up*(.023*uv.y);
  alpha*=sin(3.141592*age);
 }else if(kind<3.5){
  age=fract(.58*t*pigment.y+pigment.z);
  float radius=pigment.x*(.52+age);
  q.y+=.028+height*age*.859-square.w*q.z;
  q.x+=.107*sin(6.7*age+offset)+.18*age;
  q.z+=.082*cos(7.2*age+offset);
  vec3 lift=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  q+=radius*(right*uv.x+lift*uv.y*1.16);
  alpha*=sin(3.141592*age);
 }else if(kind<4.5){
  // A narrow line of condensed vapour traces a roll in the updraught.
  age=uv.y;
  float phase=offset+uv.y*7.12-2.23*t;
  float bulge=.077+uv.y*.063;
  float thickness=.011+.012*sin(3.14159*age);
  q.x+=sin(phase)*bulge+.105*age;
  q.z+=cos(phase)*bulge;
  q.y+=age*pigment.x*height-square.w*q.z;
  q+=right*(thickness*uv.x);
  alpha*=sin(3.14159*age)*(.68+.28*cos(offset+uv.y*13.9-t*3.2));
 }else{
  vec3 lift=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  q.y+=.199*height;
  q+=.541*(right*uv.x+lift*uv.y);
  alpha*=.527+.086*pulse;
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(square.xyz+q,1.);
}`;
const residueFragment=`
varying vec2 coord;
varying float kind,age,alpha,offset;
uniform sampler2D grain;
uniform float clockTime;
void main(){
 vec3 colour;
 float a=alpha;
 if(kind<.5){
  float r=length(coord);
  vec3 g=texture2D(grain,coord*.93+.223*offset).rgb;
  float edge=smoothstep(.22,.491,r+.123*(g.r-.5));
  if(kind<-.5){
   float band=sin(36.*r-2.*clockTime+.68*offset+3.1*g.r);
   float rim=smoothstep(.82,.99,band);
   colour=mix(vec3(.086,.608,.741),vec3(.85,.981,1.),rim);
   a*=(1.-edge)*(.357+.36*rim);
  }else{
   float coals=.53*g.r+.47*g.g;
   float hot=smoothstep(.48,.74,coals);
   float point=smoothstep(.46,.71,coals+.12*sin(5.5*clockTime+.4*offset));
   colour=mix(vec3(.243,.065,.044),vec3(1.,.278,.037),hot)+point*vec3(.55,.28,.044);
   a*=(1.-edge)*.87;
  }
 }else if(kind<1.5){
  float f=age+.086*sin(4.15*offset+clockTime*6.);
  f+=.15*abs(coord.x-.5)+.055*sin(offset);
  colour=mix(vec3(1.39,1.147,.513),vec3(1.32,.292,.033),smoothstep(.047,.621,f));
  colour=mix(colour,vec3(.931,.057,.011),smoothstep(.645,.991,f));
  a*=.87-.14*abs(coord.x-.5);
 }else if(kind<2.5){
  colour=mix(vec3(1.46,1.055,.405),vec3(1.24,.311,.018),age);
  a*=1.-smoothstep(.668,.977,abs(coord.x)+abs(coord.y));
 }else if(kind<3.5){
  vec2 q=coord;
  vec3 g=texture2D(grain,q*.29+vec2(.237*offset,.032*clockTime)).rgb;
  float d=length(q)+.26*(g.r-.5)+.185*(g.g-.5);
  float rim=smoothstep(.491,.782,d)*(1.-smoothstep(.812,.924,d));
  colour=mix(vec3(.528,.792,.9),vec3(.934,.992,.955),smoothstep(-.4,.62,q.y+g.g-.42));
  a*=.38*(1.-smoothstep(.143,.967,d))+.19*rim;
 }else if(kind<4.5){
  colour=mix(vec3(.453,.811,.968),vec3(.968,1.,.972),age);
  a*=.626*(1.-smoothstep(.24,1.,abs(coord.x)));
 }else{
  colour=vec3(1.09,.472,.049);
  a*=1.-smoothstep(.023,.965,length(coord));
 }
 gl_FragColor=vec4(colour,clamp(a,0.,1.));
}`;

function model(steam){
 const batch=new Forge(),r=rng(4139134);
 const y=.023;
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
 batch.quad(...corners.map(([x,z])=>[.5*x,y,.5*z]),[1,1,1],steam?-1:0);
 if(steam){
  for(let i=0;i<4;i++){
   const base=arc([0,.057,0],TAU*i/4,r(.061,.227));
   const spec=[r(.624,.914),0,r(0,TAU)];
   for(let j=0;j<15;j++){
    const a=j/15,b=(j+1)/15;
    batch.quad(base,base,base,base,spec,4,null,[[-1,a],[1,a],[1,b],[-1,b]]);
   }
  }
 }else{
  const centre=[0,.031,0];
  batch.quad(centre,centre,centre,centre,[0,0,0],5,null,corners);
  for(let i=0;i<15;i++){
   const a=TAU*i/15,d=i%3?.314:r(.05,.178);
   const p=[d*sin(a),.006,d*cos(a)];
   const tall=r(.533,.852)-d*.747;
   const glyph=[0,0,r(0,TAU)];
   const w=r(.062,.121);
   const levels=[[0,.89],[.145,1.05],[.39,.742],[.614,.476],[.824,.248],[1,.018]];
   let prev;
   for(const [h,scale] of levels){
    const row=Array.from({length:5},(_,k)=>arc(p,TAU*k/5,scale*w,h*tall));
    if(prev)for(let k=0;k<5;k++){
     const n=(k+1)%5;
     batch.quad(prev.row[k],prev.row[n],row[n],row[k],glyph,1,null,[[0,prev.h],[1,prev.h],[1,h],[0,h]]);
    }
    prev={row,h};
   }
  }
 }
 for(let i=0;i<(steam?14:29);i++){
  const p=arc([0,.058,0],r(0,TAU),r(.047,.326));
  const spec=steam?[r(.207,.314),r(.703,1.35),r(0,TAU)]:[r(.656,1.47),r(.493,1.13),r(0,TAU)];
  batch.quad(p,p,p,p,spec,steam?3:2,null,corners);
 }
 return batch;
}

function layer(art,material,steam){
 const source=model(steam).geometry();
 const g=new T.InstancedBufferGeometry();
 for(const key of ['position','pigment','surface','uv'])g.setAttribute(key,source.attributes[key]);
 const attr=(name,n)=>{
  const a=new T.InstancedBufferAttribute(new Float32Array(n*cells.length),n);
  g.setAttribute(name,a.setUsage(T.DynamicDrawUsage));
  return a;
 };
 const square=attr('square',4),mood=attr('mood',2);
 const mesh=new T.Mesh(g,material);
 mesh.frustumCulled=false;mesh.visible=false;
 mesh.name=steam?'Steam cover':'Carpet of coals';
 mesh.renderOrder=steam?5:4;
 art.hidden.add(mesh);
 let n=0;
 function add(id,opacity,burst){
  const c=cell(id);
  if(!c||opacity<=0||c.kind==='bell')return;
  const pitch=c.kind==='bridge'?.463:c.kind==='ramp'?.237:c.kind==='stair'?.313:0;
  square.setXYZW(n,c.x,Math.max(c.y,art.u.sea.value),c.z,pitch);
  mood.setXY(n,opacity,burst);
  n++;
 }
 function commit(){
  g.instanceCount=n;
  mesh.visible=n>0;
  if(n){square.needsUpdate=true;mood.needsUpdate=true}
  n=0;
 }
 return {mesh,add,commit};
}

export function residues(art){
 if(!art.hidden)return null;
 const mat=new T.ShaderMaterial({vertexShader:residueVertex,fragmentShader:residueFragment,
  uniforms:art.u,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
 const ember=layer(art,mat,false),mist=layer(art,mat,true);
 function tick(time,reduce,state,clip){
  const e=clip?.event,t=clip?.progress??0;
  const affected=e?.kind==='frost'?e.tiles:[];
  const frost=reduce?+(t>.5):smooth(.315,.611,t);
  const flash=reduce?0:sin(t*Math.PI);
  const source=ignition(state,e);
  const spread=reduce?+(t>.5):smooth(.447,.78,t);
  const high=e?.kind==='tide'&&e.tide===2;
  for(const id in state?.fire){
   if(state?.broken?.includes(id)||cell(id)?.kind==='bridge')continue;
   const raised=e?.kind==='burn'&&e.tiles?.includes(id);
   let k=affected?.includes(id)?1-frost:1;
   if(high&&e.tiles?.includes(id)){
    const z=cell(id).z;
    const when=.116+.812*(z-.16)/6.5;
    k=reduce?0:1-smooth(when-.058,when+.053,t);
   }
   ember.add(id,k,raised?flash:0);
  }
  for(const id in state?.steam){
   const dry=source?.fire===id||source?.planks===id;
   mist.add(id,dry?1-spread:affected?.includes(id)?1-frost:1,0);
  }
  if(source&&spread>0){
   for(const id of source?.mist||[])if(!state?.steam?.[id])mist.add(id,spread,flash);
   if(source?.fire&&!state?.fire?.[e.to])ember.add(e.to,spread,flash);
  }
  ember.commit();mist.commit();
 }
 return {tick,embers:ember.mesh,steam:mist.mesh};
}
