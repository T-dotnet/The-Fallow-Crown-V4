import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,shift,add,mul,lerp,tint,rng,CLOTH,METAL,GLOW,gold,gilt} from '../shrine/forge.mjs';

// A linked chain always has the alternating edges of its ellipses face us.
export function chain(m,a,b,N,sag=0,width=.013){
 const at=k=>shift(lerp(a,b,k),0,-sag*4*k*(1-k));
 const L=new T.Vector3(),axis=new T.Vector3(),g=new T.Vector3(0,0,1);
 for(let i=0;i<N;i++){
  const t=(i+.5)/N;
  const p=at(t);
  const x=new T.Vector3().fromArray(at(t+.5/N));
  const y=new T.Vector3().fromArray(at(t-.5/N));
  const r=x.distanceTo(y);
  L.subVectors(x,y).normalize();
  axis.crossVectors(L,g).normalize();
  const h=mul(L.toArray(),r*.608),v=mul(i%2?axis.toArray():g.toArray(),r*.311);
  const path=Array.from({length:9},(_,j)=>{
   const a=j*TAU/8;
   return add(add(p,mul(h,cos(a))),mul(v,sin(a)));
  });
  m.tube(path,width,i%3?'433132':'825226',METAL,4);
 }
}

// Enameled panel embroidered with damask borders and the crossed oars of Glassfen.
// All pieces are defined in cloth coordinates, then folded into a single hanging.
export function banner(art,parent,p,width,height,phase){
 const m=new Forge(),R=rng(1417102);
 const red='b12115',lapis='112648',ochre='ebaa43';
 function pt(u,v,offset=0){
  const fold=sin(u*14.+v*.72)+.32*sin(u*33.+v*1.13);
  const taper=1.-.032*v;
  return [(u-.5)*width*taper,
    -height*v*(1.-Math.abs(u-.5)*.136*Math.pow(v,3))+.014*fold*v,
    width*.069*fold+offset-.025*sin(v*PI)];
 }
 function strip(l,r,t,b,n,k,color,depth=0,mode=CLOTH){
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){
   const x0=l+(r-l)*i/n,x1=l+(r-l)*(i+1)/n,y0=t+(b-t)*j/k,y1=t+(b-t)*(j+1)/k;
   const shade=typeof color==='string'?color:color(i,j);
   m.quad(pt(x0,y0,depth),pt(x0,y1,depth),pt(x1,y1,depth),pt(x1,y0,depth),shade,mode);
  }
 }
 strip(0,1,0,1,32,14,(i,j)=>tint(i%17?red:'8f211b',R(.91,1.08)));
 for(const x of [0,.946])strip(x,x+.054,0,.997,2,14,ochre,.004,METAL);
 strip(.059,.942,.067,.089,30,1,ochre,.005,METAL);
 strip(.057,.946,.849,.985,30,5,lapis,.004);
 for(const y of [.86,.965])strip(.057,.946,y,y+.009,30,1,ochre,.01,METAL);
 for(let i=0;i<7;i++){
  const u=(i+.5)/7;
  m.quad(pt(u-.045,.915,.012),pt(u,.937,.012),pt(u+.045,.915,.012),pt(u,.893,.012),gilt,METAL);
 }
 for(const [x0,x1,y0,y1] of [[.458,.542,.215,.725],[.216,.784,.396,.432],[.329,.671,.285,.312]]){
  strip(x0,x1,y0,y1,Math.ceil(25*(x1-x0)),6,ochre,.009,METAL);
 }
 for(const u of [.212,.784]){
  m.quad(pt(u,.355,.018),pt(u+.054,.412,.018),pt(u,.474,.018),pt(u-.051,.412,.018),gilt,METAL);
 }
 for(let i=0;i<16;i++){
  const a=TAU*i/16;
  const dot=(k,s=0)=>pt(.5+cos(a+s)*k,.414+sin(a+s)*k*width/height,.013);
  m.quad(dot(.14),dot(.189,-.085),dot(i%2?.219:.288),dot(.189,.085),gilt,METAL);
 }
 for(let i=0;i<9;i++){
  const u=(i+.5)/9;
  m.tube([pt(u,1),pt(u,1.04),pt(u,1.067)],[.006,.012,.002],gilt,METAL,5);
 }
 const mesh=m.bake(parent,art.paint,p);
 if(art.paint.vertexShader?.includes('vec4 q=modelMatrix*vec4(position,1.);')){
  const shader=art.paint.vertexShader.replace('vec4 q=modelMatrix*vec4(position,1.);',`
   vec3 cloth=position;
   float t=-position.y;
   float air=clockTime*1.46+modelMatrix[3].x;
   cloth.z+=.049*t*sin(air+2.4*t+2.8*position.x)+.022*t*sin(air*2.7+t*4.8);
   cloth.x+=.018*t*t*cos(air+t*1.3);
   vec4 q=modelMatrix*vec4(cloth,1.);
  `);
  mesh.material=new T.ShaderMaterial({uniforms:art.paint.uniforms,vertexShader:shader,
   fragmentShader:art.paint.fragmentShader,side:T.DoubleSide});
 }
 const hanger=new Forge();
 const w=width*.641;
 hanger.rod([-w,0,0],[w,0,0],.022,.022,gold,METAL,8);
 for(const j of [-1,1]){
  hanger.oval([w*j,0,0],[.041,.041,.041],gilt,METAL,8,4);
  hanger.tube([[w*j*.573,.001,0],[w*j*.25,.22,-.064],[0,.32,-.117]],.013,gold,METAL,5);
 }
 hanger.bake(parent,art.paint,p);
 return mesh;
}

const quad=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
export function candles(art,root,groups,seed){
 const m=new Forge(),r=rng(seed);
 const pos=[],uv=[],lamp=[];
 for(const [[x,y,z],count] of groups){
  for(let i=0;i<count;i++){
   const h=r(.098,.264),w=r(.018,.034);
   const p=[x+(i-(count-1)*.5)*.079,y,z+r(-.08,.08)];
   m.lathe(p,[[0,w*1.12],[.037,w],[h-.016,w],[h,w*.87]],'ffe3b2',0,6);
   m.lathe(p,[[0,w*1.34],[.027,w*1.67],[.037,w*1.18]],gold,METAL,6,0,0,null,false);
   const flame=shift(p,0,h+.029);
   m.rod(shift(flame,0,-.029),shift(flame,0,.051),.015,.002,'ffbe48',GLOW,5,false);
   const phase=r(0,TAU);
   for(const v of quad){
    pos.push(...flame);uv.push(...v);lamp.push(phase,w*12);
   }
  }
 }
 m.bake(root,art.paint);
 const geometry=new T.BufferGeometry();
 for(const [k,v,n] of [['position',pos,3],['uv',uv,2],['fire',lamp,2]]){
  geometry.setAttribute(k,new T.Float32BufferAttribute(v,n));
 }
 const material=new T.ShaderMaterial({
  uniforms:{clock:art.u?.clockTime||{value:0}},transparent:true,side:T.DoubleSide,
  depthWrite:false,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,
  blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  vertexShader:`
   attribute vec2 fire;
   uniform float clock;
   varying vec2 coord;
   varying float pulse;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    float flicker=.12*sin(clock*9.3+fire.x)+.05*cos(clock*16.8+fire.x*4.);
    p.xy+=uv*fire.y*(1.+flicker);
    p.x+=.007*flicker;
    p.z+=.016;
    pulse=.88+flicker;
    coord=uv;
    gl_Position=projectionMatrix*p;
   }
  `,
  fragmentShader:`
   varying vec2 coord;
   varying float pulse;
   void main(){
    float d=length(coord);
    float core=length(coord*vec2(1.7,.74));
    float light=pow(max(0.,1.-d),3.7);
    float flare=pow(max(0.,1.-core*5.7),2.);
    gl_FragColor=vec4(vec3(1.,.345,.063)*(.315*light)+vec3(1.8,1.3,.52)*flare,pulse);
   }
  `
 });
 const glow=new T.Mesh(geometry,material);
 glow.position.copy(root.position);glow.quaternion.copy(root.quaternion);
 glow.renderOrder=8;glow.frustumCulled=false;art.hidden.add(glow);
 return glow;
}
