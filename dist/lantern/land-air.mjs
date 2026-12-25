// Paint on a continuous far bank beyond the playable island. Angular
// coordinates turn with the viewer. Mist at the foot of the ridge
// dissolves it into the sea even at an ultrawide aspect ratio.
import {Mesh,PlaneGeometry,DoubleSide,ShaderMaterial,Vector3,
 BufferGeometry,Float32BufferAttribute} from '../shrine/vendor/three.module.min.js';
import {sin,cos,rng,rgb} from '../shrine/forge.mjs';

const pass=`
varying vec2 hill;
uniform float bearing;
uniform float skyDistance;
void main(){
 hill=vec2(bearing-atan(position.x,skyDistance)*.15915494,position.y+9.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const wash=(glaze='')=>`
${glaze?'uniform sampler2D gouache;':''}
varying vec2 hill;
uniform sampler2D grain;
uniform float clock;
uniform vec3 horizon,sky,shine,sunrise;
void main(){
 float u=hill.x,h=hill.y;
 vec4 cloud=texture2D(grain,vec2(2.*u+clock*.00113,h*.054));
 vec4 skiff=texture2D(grain,vec2(5.*u+clock*.00291,h*.098));
 float scribble=(skiff.r-.5)*.22+(skiff.g-.5)*.13;
 float air=h+.89*(cloud.b-.5)+scribble;
 float fade=smoothstep(.04,1.97,h+scribble);
 vec3 veil=mix(horizon,sunrise,smoothstep(.02,2.81,air));
 vec3 c=mix(veil,sky,smoothstep(.67,7.6,air));
 float torch=pow(.5+.5*cos(18.84956*u-.73),4.);
 // Broad contours carry the ridges. A single row of paper grain would
 // stretch into vertical hatch marks along the water at a low pitch.
 float bank=1.68+.47*sin(50.26548*u)+.394*cos(31.41593*u);
 float crest=bank+.123*sin(125.6637*u)+.44*scribble;
 float ridge=2.95+.6*sin(25.13274*u)+.38*sin(87.9646*u)+.21*(cloud.b-.48);
 float flank=smoothstep(-.29,.33,ridge-air);
 float jut=smoothstep(-.39,.29,crest-h);
 float cloudEdge=smoothstep(.431,.684,cloud.g+.31*(skiff.r-.5));
 c+=shine*(.09+.14*torch)*cloudEdge*smoothstep(.28,3.82,h);
 c=mix(c,mix(veil,sky,.49),.57*flank);
 c=mix(c,mix(veil,sky,.73),.62*jut);
 float tip=(1.-smoothstep(.063,.372,abs(crest-h)))*smoothstep(.36,.69,cloud.b);
 c+=shine*(.063*tip+.036*(skiff.b-.5)+.047*torch);
 ${glaze}
 gl_FragColor=vec4(c,.962*fade);
}`;

// The same loose brush stroke becomes chalk dust, blowing snow, rain or
// rising embers. Flecks in the springs have their own steam path.
const drift=`
attribute vec3 source;
attribute vec4 course;
varying vec2 pane;
varying float alpha;
varying vec3 pigment;
uniform vec3 colour;
uniform float clock,tide;
void main(){
 float seed=course.x,life=fract(clock*course.y+seed);
 float phase=seed*51.+clock*.94;
 float d=course.z;
 vec3 q=source;
 q.y=max(q.y,tide);
 vec2 p=position.xy;
 vec2 size=vec2(.026,.041);
 float sway=.11*sin(phase);
 float brightness=.5;
 #ifdef RAIN
  q+=vec3((1.-life)*1.97,(1.-life)*d,.13*life);
  size=vec2(.012,.142);
  brightness=.474;
 #endif
 #ifdef FLAKE
  q+=vec3(sway*2.+life*1.11,(1.-life)*d,.12*cos(phase*1.73));
  size=vec2(.038,.04);
  brightness=.73;
 #endif
 #ifdef DUST
  q+=vec3(life*1.97,life*d*.59+sway,.23*cos(phase*.92));
  size=vec2(.021,.037);
  brightness=.66;
 #endif
 #ifdef SPARK
  q+=vec3(sway*1.7+life*.76,life*d,.22*cos(phase));
  size=vec2(.026,.06);
  brightness=.91;
 #endif
 pigment=mix(colour,vec3(1.,.978,.894),seed*.59);
 if(course.w<0.){
  q=source+vec3(sway*2.+life*.41,life*d,sway);
  size=vec2(.334,.267)*(.54+life);
  brightness=.239;
  pigment=vec3(.872,.989,.964);
 }
 pane=p;
 p*=size*abs(course.w);
 #ifdef RAIN
  p.x+=.37*p.y;
 #else
  p=mat2(cos(phase),-sin(phase),sin(phase),cos(phase))*p;
 #endif
 alpha=brightness*smoothstep(0.,.24,life)*(1.-smoothstep(.61,1.,life));
 vec4 view=modelViewMatrix*vec4(q,1.);
 view.xy+=p;
 gl_Position=projectionMatrix*view;
}`;
const fleck=`
varying vec2 pane;
varying float alpha;
varying vec3 pigment;
void main(){
 float d=dot(pane,pane);
 gl_FragColor=vec4(pigment,alpha*(1.-smoothstep(.03,1.,d)));
}`;
const light={
 quarry:['DUST','ffdc88',251],rimeway:['FLAKE','bcffff',321],
 stormlift:['RAIN','89bade',551],firebird:['SPARK','ff8318',228]
};
export function atmosphere({board,art,k,updates,vents=[]}){
 const skyDistance=k.skyDistance??10.8;
 const [kind,c,n]=light[k.kind??board.id],r=rng(7221+n);
 const colour={value:new Vector3(...rgb(c))},clock={value:0},bearing={value:0};
 const shader=(vertexShader,fragmentShader,uniforms,defines={})=>new ShaderMaterial({
  vertexShader,fragmentShader,uniforms,defines,side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true
 });
 // A tall phone sees above the original 18-unit sky in wide shots.
 // Extend only the top. Keeping the lower edge at local -9 preserves
 // the original shoreline, cloud scale and vertex count.
 const dome=new Mesh(new PlaneGeometry(84,42,96,1).translate(0,12,0),
  shader(pass,wash(art.illumination?.lateSky),{bearing,clock,skyDistance:{value:skyDistance},grain:art.u.grain,horizon:art.u.horizon,sky:{value:new Vector3(...rgb(k.sky))},
   sunrise:{value:new Vector3(...rgb(k.sunrise??k.horizon))},shine:colour,
   ...(art.u.gouache?{gouache:art.u.gouache}:{})}));
 dome.position.y=9;
 dome.visible=!art.diorama;
 dome.name='Beyond the spillway';dome.renderOrder=1;
 const position=[],source=[],course=[];
 function stroke(x,y,z,rate,d,size){
  const seed=r();
  for(const [u,w] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){
   position.push(u,w,0);source.push(x,y,z);course.push(seed,rate,d,size);
  }
 }
 const wide=board.scale||1;
 for(let j=0;j<n*wide;j++){
  const x=wide*r(-9,8),z=wide*r(-7,6);
  const tile=board.cell(board.coords(Math.round(x+(board.width-1)*.5),Math.round(z+(board.height-1)*.5)));
  stroke(x,tile?.y??.043,z,kind==='RAIN'?r(.831,1.21):r(.115,.273),r(2.917,6.023),r(.61,1.24));
 }
 for(const [x,y,z] of vents)for(let j=0;j<19;j++)
  stroke(x+r(-.29,.29),y,z+r(-.21,.21),r(.271,.637),r(.75,1.48),-r(.78,1.32));
 const geom=new BufferGeometry();
 for(const [id,data,size] of [['position',position,3],['source',source,3],['course',course,4]])
  geom.setAttribute(id,new Float32BufferAttribute(data,size));
 const motes=new Mesh(geom,shader(drift,fleck,{clock,colour,tide:art.u.sea},{[kind]:1}));
 motes.frustumCulled=false;motes.renderOrder=5;motes.name='Wind · '+board.id;
 art.hidden.add(dome,motes);
 updates.push((t,s,v,still)=>{
  clock.value=t;
  bearing.value=v.yaw/(2*Math.PI);
  dome.rotation.y=v.yaw;
  dome.position.set(-skyDistance*sin(v.yaw),9,-skyDistance*cos(v.yaw));
  motes.visible=!still;
 });
}
