import * as T from './vendor/three.module.min.js';
import {Forge,group,gilt,gold,brass,GLOW,METAL,TAU,arc,shift,clamp,sin,cos,smooth,rng,zero} from './forge.mjs';

const vertex=`
 varying vec2 uv0;
 void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const glaze=`
 uniform sampler2D ink,depthMap,paper;
 uniform float nearPlane,span,quality,time,embers;
 varying vec2 uv0;
 void main(){
  // The lens is focused 27 world units along the camera axis. The near
  // plane moves between compositions to cut away scenery in the wings.
  float z=texture2D(depthMap,uv0).r*(90.-nearPlane)+nearPlane-27.;
  float spread=max(span,.7);
  float nearOut=smoothstep(.22,.91,-z/spread);
  float farOut=smoothstep(.23,1.92,z/spread);
  float focus=quality*max(nearOut,farOut)*(1.-smoothstep(3.,10.,spread));
  vec3 c=textureLod(ink,uv0,1.6+focus*2.7).rgb;
  vec3 glow=textureLod(ink,uv0,4.35).rgb;
  c+=max(glow-.5,0.)*.29;
  float brush=texture2D(paper,uv0*vec2(2.44,1.53)).g;
  vec3 air=mix(vec3(.073,.151,.208),vec3(.263,.093,.032),embers);
  c=mix(c,air,.39*farOut*quality);
  c*=.93+brush*.146;
  float edge=smoothstep(.25,1.18,length((uv0-.5)*vec2(1.7,1.43)));
  c*=1.-edge*.51;
  float amount=focus*.87+edge*.153;
  gl_FragColor=vec4(c,clamp(amount,0.,.97));
 }
`;

// One batched field of gilded dust, ash or snow. Each fleck is in the
// scene's depth buffer and passes behind sleeves, masonry and the machines.
function motes(art,reel){
 const count=248,r=rng(7742),points=[],seeds=[];
 for(let i=0;i<count;i++){
  points.push(r(-.93,.93),r(-1,1),r(-.84,.19));
  seeds.push(r(0,6.28),r(.3,1),r(.4,1));
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('phase',new T.Float32BufferAttribute(seeds,3));
 const winter=reel.act===2&&['scales','rope','weir','thresh'].includes(reel.battle);
 const uniforms={seconds:{value:0},wide:{value:1},pixels:art.u.viewport,storm:{value:winter?1:0},cool:{value:winter||reel.battle==='archive'?1:0}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
  uniform float seconds,wide,storm;
  uniform vec2 pixels;
  attribute vec3 phase;
  varying float glint;
  void main(){
   vec3 p=position;
   float t=seconds*(.053+.091*phase.y);
   p.y=fract((p.y+.5)+t*mix(.47,-1.37,storm))-.5;
   p.x+=.113*sin(2.9*t+phase.x)+.06*storm*cos(3.14*t+phase.x);
   float vis=sin(phase.x+seconds*phase.y*2.2);
   glint=(.62+.36*vis)*phase.z*(1.-smoothstep(.32,.5,abs(p.y)));
   vec4 eye=modelViewMatrix*vec4(0.,0.,0.,1.);
   eye.xyz+=p*vec3(wide,wide*pixels.y/pixels.x,wide);
   gl_Position=projectionMatrix*eye;
   gl_PointSize=clamp(phase.z*phase.z*pixels.x/155.,1.67,9.1);
  }
  `,
 fragmentShader:`
  uniform float cool;
  varying float glint;
  void main(){
   vec2 q=gl_PointCoord*2.-1.;
   float k=1.-smoothstep(.08,.98,length(q));
   vec3 color=mix(vec3(1.,.693,.233),vec3(.541,.835,1.),cool);
   gl_FragColor=vec4(color,glint*k*.95);
  }
 `});
 const dust=new T.Points(geo,mat);
 dust.frustumCulled=false;dust.renderOrder=12;art.hidden.add(dust);
 return (time,view,reduce)=>{
  dust.visible=!reduce;
  dust.position.set(...view.look);
  uniforms.wide.value=view.span;uniforms.seconds.value=time;
 };
}

function resonance(art){
 const wheel=group(art.hidden);
 const ripples=[0,1,2].map(k=>{
  const m=new Forge();
  for(let i=0;i<32;i++){
   const a=TAU*i/32;
   m.ring(zero,.996,1,i%3?gilt:gold,GLOW,4,'xz',a,a+.178);
   if(k!==1&&i%2===0)m.tri(arc(zero,a-.014,.951),arc(zero,a,1.029),arc(zero,a+.014,.951),gilt,GLOW);
   if(k===1)m.ring(zero,.98,.987,brass,METAL,3,'xz',a,a+.13);
  }
  return m.bake(wheel,art.paint);
 });
 return (shot,t,position,reduce)=>{
  wheel.visible=!!position&&!reduce;
  if(!wheel.visible)return;
  const water=shot.ring==='water'||shot.ring==='impact';
  wheel.position.set(...shift(position,0,water?.021:0,water?0:.19));
  wheel.rotation.x=water?0:Math.PI*.5;
  for(const [i,ring] of ripples.entries()){
   const life=clamp((t-(shot.ring==='water'?.18:.446)-i*.072)*2.63);
   ring.visible=life>0&&life<1;
   const distance=shot.ring==='rope'?.61:water?2.54:1.482;
   ring.scale.setScalar((.09+Math.sqrt(life))*distance);
   ring.rotation.y=.093*i+life*.313;
   ring.geometry.setDrawRange(0,Math.floor(ring.geometry.attributes.position.count*(1-smooth(.57,.98,life))/3)*3);
  }
 };
}

export function optics(art,reel,layer=glaze){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10);
 const uniforms={nearPlane:{value:0},span:{value:1},quality:{value:1},time:{value:0},
  embers:{value:['kiln','thresh','mill','orchard'].includes(reel.battle)?1:0},
  ink:art.u.picture,depthMap:art.u.sceneDepth,paper:art.u.grain};
 const finish=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,vertexShader:vertex,fragmentShader:layer,transparent:true,depthTest:false,depthWrite:false
 }));
 finish.frustumCulled=false;scene.add(finish);
 const dust=motes(art,reel),rings=reel.battle==='bell'||reel.battle==='thresh'?resonance(art):null;
 return {
  before(shot,t,view,time,source,reduce){
   dust(time,view,reduce);
   rings?.(shot,t,source,reduce);
   uniforms.nearPlane.value=art.camera.near;
   uniforms.span.value=view.span;
   uniforms.time.value=time;
  },
  after(){
   if(art.u.unitPixels.value<=0||uniforms.span.value>11)return;
   art.gl.render(scene,camera);
  },
  dispose(){finish.geometry.dispose();finish.material.dispose()}
 };
}
