// Terraces of Varda rise above the dam. Their silhouettes continue around
// the back of the model, so the city has a second elevation on each side.
import * as T from './vendor/three.module.min.js';
import {Forge,sin,cos,shift,lerp,rng,group,METAL,WOOD,GLAZE,LEAF} from './forge.mjs';
import {local,strut} from './road-craft.mjs';
import {both,bronze,saffron,leaf,navy,ink,limestone,shale,wheel,jewel} from './foreshore-granary-relief.mjs';

const skyVert=`
varying vec3 world;
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const skyFrag=`
uniform sampler2D grain;
uniform float time;
varying vec3 world;
void main(){
 vec2 uv=world.xy*vec2(.081,.246)+vec2(.007*time,0.);
 vec4 a=texture2D(grain,uv);
 vec4 b=texture2D(grain,1.951*uv+vec2(.007*time,.073*a.r));
 float cloud=.61*a.r+.47*b.r+.139*a.g;
 float horizon=smoothstep(3.139,8.316,world.y+.836*(cloud-.579));
 vec3 base=mix(vec3(1.,.616,.284),vec3(.183,.25,.461),horizon);
 float hot=1.-smoothstep(.0,.43,horizon);
 float vapor=smoothstep(.561,.739,cloud);
 base=mix(base,vec3(.875,.464,.338)+hot*vec3(.214,.304,.17),vapor*(1.-horizon*.736));
 base=mix(base,vec3(.139,.192,.362),smoothstep(.66,.863,cloud)*horizon);
 base+=vec3(.63,.451,.201)*smoothstep(.58,.924,cloud+.121*b.g)*smoothstep(.0,.41,1.-horizon);
 gl_FragColor=vec4(base,.039);
}`;
function mountain(m,r,x,z,w,h){
 const ridge=[[-1,.071],[-.747,.369],[-.516,.41],[-.318,.684],[-.291,.612],[-.087,.933],[0,1],[.227,.792],[.342,.856],[.422,.794],[.657,.558],[.824,.443],[1,.071]];
 const path=ridge.map(([u,t])=>[x+u*w,t*h,z+r(-.761,.271)]);
 const low=path.map(([px,y,pz])=>[px+r(-.417,.723),y*.547,pz+1.452]);
 const ridgewash=['625a7a','514668','463e5d','736c8a','505274'];
 const sunrise=['c98b6f','edb36f','d99062','ad7460','d9a787'];
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],c=low[i],d=low[i-1];
  m.tri(a,b,d,r.pick(ridgewash),GLAZE);
  m.tri(b,c,d,r.pick(ridgewash),GLAZE);
  m.quad(c,d,[d[0],-.044,d[2]],[c[0],-.044,c[2]],r.pick(ridgewash),GLAZE);
  const mid=lerp(a,b,r(.21,.673));
  m.tri(shift(a,0,0,.026),shift(mid,0,0,.026),shift(lerp(d,a,r(.319,.851)),0,0,.148),r.pick(sunrise),GLAZE);
  if(i<4||i>10)continue;
  m.tri(shift(a,0,0,.034),shift(b,0,0,.044),shift(lerp(a,d,r(.111,.301)),0,0,.074),i%2?'ebd1b3':'c7b9b3',GLAZE);
 }
}
function villa(m,r,p,w,h,church=false){
 const P=local(p),c=r.pick(['ddc3a9','dfb485','dac3a5','f1cc9d','bb845d']);
 const roof=r.pick(['8f2f25','a53320','cd5831','b84422']);
 m.box(P(0,h*.5),[w,h,w*.822],c);
 m.box(P(0,h),[w*1.094,.056,w*.89],'e0b792');
 for(const d of both){
  for(let j=0;j<3;j++){
   const k=(j-1)*w*.276;
   m.box(P(k,h*.617,d*w*.416),[w*.119,h*.233,.016],r()<.206?'ffb445':'27243b',GLAZE);
   m.box(P(d*w*.504,h*.617,k*.794),[.012,h*.233,w*.116],ink,GLAZE);
  }
  m.box(P(d*w*.484,h*.5,w*.399),[.069,h,.064],'d8a470');
 }
 if(church){
  m.lathe(P(0,h),[[0,.393*w],[.173,.393*w],[.193,.428*w],[.281,.401*w],[.412,.228*w],[.478,.049*w]],
   (j,i)=>j<2?i%2?limestone[3]:navy:j===3?saffron:'e98835',METAL,10,0,.27);
  strut(m,P(0,h+.421),P(0,h+.733),.018,leaf,METAL,5);
  strut(m,P(-.077,h+.627),P(.077,h+.627),.018,leaf,METAL,5);
 }else{
  const roofline=[P(-w*.54,h,w*.453),P(w*.54,h,w*.453),P(w*.54,h,-w*.453),P(-w*.54,h,-w*.453)];
  m.fan(roofline,roof,GLAZE,P(0,h+w*.424));
 }
}
function borough(m,r,d){
 for(let j=0;j<3;j++){
  const z=-7.342-j*.881,y=2.664+.616*j;
  const x=d*(11.111+j*.278);
  m.box([x,y*.477,z],[5.341,y+.269,1.052],r.pick(shale));
  m.box([x,y,z],[5.482,.143,1.128],r.pick(limestone));
  for(let i=0;i<6;i++){
   const h=r(.644,1.172),w=r(.549,.821);
   const p=[x+(i-2.5)*.873,y+.069,z+r(-.149,.194)];
   villa(m,r,p,w,h,(i+j*3)%7===2);
   if(r()<.598){
    const cypress=shift(p,-.386,0,.363),h=r(.791,1.861);
    m.lathe(cypress,[[0,.038],[.167,.137],[h*.47,.147],[h*.89,.052],[h,.01]],
     (j,i)=>i%3?'112e34':'184336',LEAF,7,0,.316);
   }
  }
 }
}
function crane(m,r){
 const axle=[8.136,6.961,-5.133];
 // The chain has pulled the hoist forwards over the sill.
 const foot=[8.111,3.241,-5.647];
 for(const d of both){
  const q=shift(foot,.196*d,0,.081*d);
  strut(m,q,shift(axle,.129*d,0,-.256),.094,'543025',WOOD,6);
  strut(m,shift(q,.036,0,.048),shift(axle,.141*d,0,-.267),.021,bronze,METAL);
 }
 strut(m,[7.327,5.398,-5.761],axle,.074,'612f24',WOOD,6);
 strut(m,[8.716,6.978,-5.644],axle,.067,'764127',WOOD,6);
 strut(m,[8.716,6.978,-5.644],[7.734,5.291,-5.577],.038,'613024',WOOD,5);
 for(let i=0;i<4;i++){
  const p=lerp(foot,axle,(i+.33)/5);
  strut(m,shift(p,-.257,0,-.116),shift(p,.259,0,.038),.047,i%2?bronze:saffron,METAL,5);
 }
 wheel(m,axle,.21,.211,bronze,METAL,16);
 m.ring(shift(axle,0,0,.02),.154,.181,leaf,METAL,14,'xy');
 jewel(m,shift(axle,0,0,.021),.081,.088,saffron);
}
export function dawn(art,parent){
 const r=rng(41389),root=group(parent),cliffs=new Forge();
 const shader=new T.ShaderMaterial({vertexShader:skyVert,fragmentShader:skyFrag,side:T.DoubleSide,
  uniforms:{grain:art.u?.grain||{value:null},time:{value:0}}});
 const sky=new T.Mesh(new T.PlaneGeometry(55,23),shader);
 sky.name='Apricot sky';sky.position.set(0,10.96,-13.019);root.add(sky);
 for(let j=0;j<12;j++){
  const x=(j-5.5)*2.96;
  mountain(cliffs,r,x,-11.91,r(2.237,4.36),r(4.437,6.011));
 }
 cliffs.bake(root,art.paint).name='The snowfields';
 const hills=both.map(d=>{
  const model=new Forge();
  borough(model,r,d);
  if(d>0)crane(model,r);
  const mesh=model.bake(root,art.paint);
  mesh.name='High bank of Varda';return mesh;
 });
 return (t,view)=>{
  shader.uniforms.time.value=t;
  root.visible=cos(view.yaw)>.047;
  for(let i=0;i<2;i++)hills[i].visible=sin(view.yaw)*both[i]<.698;
 };
}
