import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,sin,cos,rng,shift,METAL,GLAZE,FOAM,gold,gilt,brass} from '../shrine/forge.mjs';

const stone=['e1d6c1','c3b4a1','978c83','d1b49c','d0c6c1','bca99c'];
function baluster(m,R,p){
 const h=R(.284,.318);
 m.lathe(p,[[0,.087],[.047,.094],[.09,.053],[.162,.035],[h-.041,.068],[h,.082]],
  (j,i)=>j===1?brass:stone[i%stone.length],0,6,0,.183);
}
// A reliquary basin beneath the bell. Its constantly running water joins the
// four descending mouths of the upper court by channels below the path.
function cistern(){
 const m=new Forge(),R=rng(3387);
 m.box([0,1.411,-.43],[2.28,.361,.498],'42595d');
 m.box([0,1.641,-.527],[1.923,.401,.225],'397281',GLAZE);
 m.box([0,1.822,-.511],[1.951,.042,.28],'75adae',FOAM);
 m.box([0,1.252,.06],[2.09,.047,.892],'396470',GLAZE);
 m.box([0,1.284,.06],[2.053,.044,.866],'296b74',FOAM);
 m.box([0,1.284,.552],[2.106,.102,.127],R.pick(stone));
 m.box([0,1.334,.611],[2.173,.018,.026],gold,METAL);
 m.box([0,1.224,.591],[2.152,.026,.046],'8e6142',METAL);
 for(const sign of [-1,1]){
  const x=sign*1.065;
  for(let i=0;i<4;i++){
   const h=i?1.392:1.885;
   const box=[x,h,-.416+i*.262];
   m.box(shift(box,0,-.339),[.218,.678,.258],R.pick(stone));
   m.box(shift(box,0,.026),[.245,.054,.289],R.pick(stone));
   m.box(shift(box,0,-.017),[.252,.022,.28],brass,METAL);
   if(i===0){
    m.lathe(box,[[.049,.101],[.077,.098],[.118,.053],[.203,.082],[.268,.038],[.308,.017]],gold,METAL,8);
    m.oval(shift(box,0,.33),[.045,.049,.045],gilt,METAL,8,4);
   }
  }
  for(let i=0;i<7;i++)baluster(m,R,[sign*(2.007+i*.267),1.236,-.436]);
  m.box([sign*2.824,1.526,-.421],[1.94,.087,.193],R.pick(stone));
  m.box([sign*2.824,1.567,-.415],[1.974,.021,.205],R.pick(stone));
  m.box([sign*2.824,1.496,-.317],[1.959,.01,.025],gold,METAL);
  for(const off of [1.874,3.737]){
   const p=[sign*off,1.243,-.429];
   m.box(shift(p,0,.156),[.148,.316,.171],R.pick(stone));
   m.lathe(p,[[.33,.102],[.374,.116],[.418,.064],[.473,.063],[.605,.011]],gold,METAL,8);
  }
  for(let i=0;i<18;i++){
   const p=[sign*R(.841,.998),1.32,R(-.184,.497)];
   const d=R(.027,.113);
   m.oval(p,[d,d*.828,d*.773],R.pick(['4d5149','62594d','504744','306664','ac9f85']),0,6,3,.109);
  }
 }
 return m;
}

const waterVert=`
uniform float clockTime;
attribute vec3 pigment;
attribute float surface;
varying vec3 col;
varying vec3 coord;
varying float travel;
void main(){
 float t=clockTime;
 vec3 p=position;
 col=pigment;
 coord=vec3(uv,surface);
 travel=0.;
 if(surface<.5){
  p.x+=.004*sin(uv.y*8.-t*9.+uv.x*38.);
  p.z+=uv.y*.018*cos(uv.y*8.-t*9.+uv.x*42.);
 }else if(surface<1.5){
  p.y+=.004*sin(t*4.8+uv.x*10.+uv.y*13.);
 }else{
  float life=fract(t*1.68+position.x*11.+position.z*7.);
  p.y+=uv.x*(4.*life*(1.-life));
  p.z+=uv.y*life;
  travel=life;
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const waterFrag=`
uniform sampler2D grain;
uniform float clockTime;
varying vec3 col;
varying vec3 coord;
varying float travel;
void main(){
 float t=clockTime;
 float phase=coord.y-t*1.77;
 vec3 c=col;
 if(coord.z<.5){
  vec3 n=texture2D(grain,vec2(coord.x*.379,phase*.248)).rgb;
  vec3 g=texture2D(grain,vec2(coord.x*.785,phase*.395)+n.g*.014).rgb;
  float shaft=.5+.5*sin(coord.x*183.+n.y*6.+1.482*g.r);
  float veil=shaft*.31+n.g*.57+g.b*.29;
  float foam=1.-smoothstep(.05,.4,coord.y)+smoothstep(.68,1.041,coord.y+n.r*.123);
  float edge=smoothstep(.839,1.,abs(coord.x)+n.y*.096);
  float shine=smoothstep(.605,.86,veil);
  c=mix(c*.721,c*1.49,veil);
  c=mix(c,vec3(.817,.943,.984),clamp(.554*foam+.673*edge+.782*shine,0.,1.));
 }else if(coord.z<1.5){
  vec3 f=texture2D(grain,coord.xy*vec2(.847,.632)-vec2(.01*t,.52*t)).rgb;
  float d=coord.y+.105*sin(coord.x*16.+t)+f.z*.27;
  float wash=smoothstep(.2,.41,d)*(1.-smoothstep(.52,.986,d));
  c=mix(c,vec3(.853,.946,.956),smoothstep(.284,.791,f.r*wash+.3*(1.-d)));
 }else{
  c*=.77+.398*sin(travel*3.141593);
 }
 gl_FragColor=vec4(c,1.);
}`;

export function source(art,rear){
 cistern().bake(rear,art.paint);
 const r=rng(873),m=new Forge();
 function water(u,v){
  const reach=v*(.533+.029*cos(u*18.)+.015*sin(u*37.));
  return [.868*u*(1.+v*.065),1.847-.54*v*v,-.409+reach];
 }
 for(let i=0;i<24;i++){
  const a=i/12-1,b=(i+1)/12-1;
  const c=r.pick(['407887','488395','599ba6','54949b','458286']);
  for(let j=0;j<12;j++){
   const t=j/12,q=(j+1)/12;
   m.quad(water(a,t),water(b,t),water(b,q),water(a,q),c,0,null,[[a,t],[b,t],[b,q],[a,q]]);
  }
  const pool=(u,v)=>[u*1.032,1.313,-.19+.687*v];
  m.quad(pool(a,0),pool(a,1),pool(b,1),pool(b,0),'387880',1,null,[[a,0],[a,1],[b,1],[b,0]]);
 }
 for(let i=0;i<101;i++){
  const x=r(-.896,.896),z=r(.08,.174),p=[x,1.321,z];
  const h=r(.03,.162),d=r(.036,.235),s=r(.004,.016);
  const a=shift(p,-s,0,0),b=shift(p,s,0,0),c=shift(p,0,s*1.622,s*.3);
  const t=shift(p,0,-s,s*1.043),uv=[[h,d],[h,d],[h,d]];
  for(const tri of [[a,b,c],[a,c,t],[b,c,t]])m.tri(...tri,'d0edf4',2,null,uv);
 }
 const shader=new T.ShaderMaterial({uniforms:art.u||{},
  vertexShader:waterVert,fragmentShader:waterFrag,side:T.DoubleSide});
 const waterMesh=m.bake(art.hidden,shader);
 waterMesh.position.copy(rear.position);
 waterMesh.name='The spring beneath the bell';
 return waterMesh;
}
