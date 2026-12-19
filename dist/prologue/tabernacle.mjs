// The painted leaves are mounted on an oak screen. Its gilded mouldings,
// oil cups and lights sit at separate depths, including in portrait framing.
import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,PI,TAU,cos,sin,shift,rng,gold,brass,gilt,ivory,METAL,WOOD,GLOW} from '../shrine/forge.mjs';
const ochre='a15a2a',indigo='152538',red='8d2221',wine='521813',cobalt='254667',oak='3c231e';
function medallion(m,p,r,n=16){
 const point=(t,s,z=0)=>shift(p,s*r*cos(t),s*r*sin(t),z*r);
 for(let i=0;i<n;i++){
  const a=i*TAU/n,h=PI/n;
  const end=point(a,i%2?.718:.94),tip=point(a,.33,.105),inner=point(a-h,.285);
  m.tri(inner,tip,end,i%2?gold:gilt,METAL);
  m.tri(tip,point(a+h,.285),end,i%2?ochre:brass,METAL);
  m.tri(inner,p,point(a+h,.285),wine,WOOD);
 }
 for(const rad of [.28,.82,.866]){
  m.tube(Array.from({length:32},(_,i)=>point(TAU*i/32,rad,.016)),r*(rad<.5?.041:.016),gold,METAL,5,true);
 }
 m.oval(shift(p,0,0,.03*r),[r*.219,r*.219,r*.123],red,METAL,12,6);
 m.oval(shift(p,0,0,r*.132),[.052*r,.052*r,.024*r],gilt,METAL,6,4);
}

function leaf(m,a,b,w,c){
 const x=b[0]-a[0],y=b[1]-a[1],d=w/Math.hypot(x,y);
 const l=shift(a,.41*x-y*d,.41*y+x*d),r=shift(a,.41*x+y*d,.41*y-x*d),ridge=shift(a,x*.48,y*.48,w*.65);
 m.quad(a,r,ridge,l,c,METAL);
 m.tri(r,b,ridge,brass,METAL);
 m.tri(l,ridge,b,gilt,METAL);
}
function border(m){
 // Beaded moulding and a vine with opposing leaves on all four rails.
 for(const side of [-1,1])for(const axis of [0,1]){
  const length=axis?4.5:8;
  const point=(s,u,z)=>axis?[(length+3.5+u)*side,s,z]:[s,(4.5+u)*side,z];
  const mould=(o,r,z,h,c,tag=METAL)=>m.box(point(0,o,z),axis?[r,length*2+1.04,h]:[length*2+1.1,r,h],c,tag);
  mould(.308,.66,-.13,.45,oak,WOOD);
  mould(.04,.11,.05,.19,gold);
  mould(.09,.035,.129,.099,gilt);
  mould(.275,.31,.11,.08,wine,WOOD);
  mould(.471,.069,.118,.123,gold);
  mould(.553,.1,.04,.11,brass);
  const n=axis?16:28;
  for(let i=0;i<n;i++){
   const x=(2*(i+.5)/n-1)*length;
   const a=point(x-.245,.268,.154),b=point(x+.245,.268,.154);
   m.rod(a,b,.018,.018,gold,METAL,4,false);
   for(const q of [-1,1])leaf(m,point(x-.131,.268,.156),point(x+.123,.268+q*.114,.16),.044,i%2?gold:ochre);
   m.oval(point(x-.237,.268,.172),[.052,.052,.044],i%3?gilt:red,METAL,5,3);
  }
 }
 for(const x of [-8.27,8.27])for(const y of [-4.76,4.76]){
  m.box([x,y,.21],[.592,.592,.12],indigo,WOOD);
  medallion(m,[x,y,.285],.3,12);
 }
}
function screen(m){
 const r=rng(57191);
 m.box([0,0,-1.35],[54,40,.8],'080f1b',WOOD);
 for(let i=-19;i<=19;i++){
  m.box([i*1.12,0,-.82],[1.112,28,.11],r.pick(['122535','162839','142438']),WOOD);
  m.box([i*1.12+.551,0,-.72],[.015,26,.02],brass,METAL);
 }
 // Canopy over the central icon. Only the lowest acanthus and cornice
 // show on a wide display. The star comes into view when held upright.
 for(const y of [1,-1]){
  const path=(radius,z)=>Array.from({length:49},(_,i)=>{
   const a=PI*i/48;
   return [radius*cos(a),y*(4.73+radius*sin(a)),z];
  });
  for(const [rr,width,z,c] of [[3.78,.39,-.59,wine],[3.5,.11,-.33,brass],[3.61,.028,-.18,gilt],[4.06,.09,-.29,gold]])
   m.tube(path(rr,z),width,c,METAL,6);
  for(let i=0;i<21;i++){
   const a=(i+.5)*PI/21;
   const p=[3.814*cos(a),y*(4.73+3.814*sin(a)),-.19];
   const width=i%2?.097:.169;
   m.oval(p,[width,width,.087],i%2?gold:brass,METAL,7,3);
   if(i%2===0)m.oval(shift(p,0,0,.044),[.105,.105,.081],red,METAL,7,4);
  }
  medallion(m,[0,y*6.36,-.51],1.245,24);
  for(const side of [1,-1]){
   for(let j=0;j<5;j++){
    const k=.29*j+1.24;
    leaf(m,[side*k,y*(5.12+.068*j),-.46],[side*(k+.22),y*(6.64-j*.15),-.48],.109,j%2?gold:brass);
   }
  }
 }
 for(const side of [-1,1]){
  // Narrow folding wings with carved capitals.
  for(const x of [8.97,11.77,14.57]){
   m.lathe([side*x,0,-.22],[[-10,.26],[-4.6,.29],[-4.38,.41],[-4.2,.35],[-4.1,.24],
    [-4.04,.21],[4.04,.21],[4.1,.24],[4.2,.35],[4.38,.41],[4.6,.29],[10,.26]],
    i=>i===5?cobalt:i===0||i===10?oak:i%2?brass:gold,METAL,12);
   for(let i=-3;i<=3;i++){
    m.box([side*x,i*1.08,.004],[.075,.075,.052],gold,METAL);
   }
   medallion(m,[side*(x+1.4),1.7,-.52],1.02);
   medallion(m,[side*(x+1.4),-1.7,-.52],.61);
  }
 }
}
function candles(m,lights){
 const random=rng(10872);
 m.box([0,-5.2,.28],[19,.24,1.7],oak,WOOD);
 m.box([0,-5.12,1.13],[19,.065,.076],brass,METAL);
 for(const side of [-1,1]){
  for(let j=0;j<9;j++){
   const x=side*(1.14+j*.986+random(-.18,.18));
   const h=(j>5?1.17:.18)+random(.1,.86)+(j%3===0?.58:0);
   const p=[x,-5.096,random(.46,.98)],r=random(.053,.085);
   m.lathe(p,[[0,.18],[.089,.19],[.165,.093],[.29,.066],[.426,.156],[.469,.141],[.486,r]],
    i=>[brass,gold,ochre,brass,gold,brass][i],METAL,10);
   m.lathe(p,[[.48,r],[.9*h+.45,r],[h+.447,.9*r],[h+.48,.72*r],[h+.47,.05*r]],
    j=>['d59857',ivory,'fcdaa6','ffc258'][j],WOOD,9);
   const flame=shift(p,0,h+.49);
   m.rod(flame,shift(flame,0,.09),.012,.008,'4d1910',WOOD,5);
   m.lathe(flame,[[.014,.003],[.069,.042],[.146,.029,.025,.012],[.242,.001,.001,.026]],
    i=>['ff6c17','ffec9c','ffd459'][i],GLOW,7);
   lights.push(shift(flame,0,.097,.032));
  }
 }
}

export function tabernacle(scene,uniforms){
 const m=new Forge(),lights=[];
 screen(m);border(m);candles(m,lights);
 const goldwork=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
  attribute vec3 pigment;
  attribute float surface;
  varying vec3 color,place,n;
  varying float tag;
  uniform float clock;
  void main(){
   color=pigment; tag=surface; n=normal;
   place=position;
   if(surface==3.){
    place.x+=.017*sin(clock*13.+position.x*19.);
    place.y+=.016*cos(clock*11.+position.x*31.);
   }
   gl_Position=projectionMatrix*modelViewMatrix*vec4(place,1.);
  }`,
 fragmentShader:`
  varying vec3 color,place,n;
  varying float tag;
  uniform float clock;
  void main(){
   vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
   vec3 light=normalize(vec3(.33+.14*sin(clock*.32),.65,.87));
   float flicker=.78+.13*sin(clock*7.+place.x*2.76)+.071*cos(clock*11.);
   float gilding=1.-step(.2,abs(tag-1.));
   float glow=1.-step(.2,abs(tag-3.));
   float shine=pow(max(0.,dot(reflect(-normalize(cameraPosition-place),N),light)),15.);
   float warm=1./(1.+.39*pow(abs(place.y+3.57),2.));
   vec3 lit=color*(.52+.27*max(0.,dot(N,light))+.08*sin(place.x*4.));
   lit+=color*vec3(.36,.21,.05)*flicker*warm;
   lit+=gilding*(.23*shine+.108*max(0.,N.y))*vec3(1.,.92,.66);
   lit*=1.-.48*smoothstep(4.45,7.92,abs(place.y));
   gl_FragColor=vec4(mix(lit,color,glow),1.);
  }`});
 m.bake(scene,goldwork).name='The icon screen · oak, lapis and water gilding';
 // Soft aureoles use a single batch of camera-facing quads, even on
 // devices whose point sizes are clamped to 64 pixels.
 const geo=new T.BufferGeometry(),pts=[],uv=[];
 for(const p of lights)for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
  pts.push(...p);uv.push(x,y);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const glow=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`
  varying vec2 v;
  varying float energy;
  uniform float clock;
  void main(){
   v=uv;
   energy=.84+.09*sin(clock*13.+position.x*9.)+.055*cos(clock*19.+position.x*13.);
   vec4 p=modelViewMatrix*vec4(position,1.);
   p.xy+=uv*energy*.85;
   gl_Position=projectionMatrix*p;
  }`,
 fragmentShader:`
  varying vec2 v;
  varying float energy;
  void main(){
   float d=length(v);
   float intensity=(1.-smoothstep(.1,1.,d))*(.092/(.066+d)+.31*exp(-8.*d))*energy;
   gl_FragColor=vec4(1.,.491,.134,intensity);
  }`});
 const halos=new T.Mesh(geo,glow);halos.name='Votive lights';scene.add(halos);
}
