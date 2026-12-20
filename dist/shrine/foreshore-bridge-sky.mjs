import {ShaderMaterial,CylinderGeometry,Mesh,BackSide,DoubleSide} from './vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,shift,arc,lerp,rng,tint,blend,gold,gilt,normal,clamp,smooth} from './forge.mjs';
import {stamp} from './road-craft.mjs';

// The weather wall is cylindrical. The gilded opening in the cloud always
// belongs to the same point on the mountain range during camera turns.
const skyVertex=`
varying vec3 world;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 world=p.xyz;
 // The camera can see past the cylinder on a wide board or a side pan.
 // Open just the wings in view space. Keep the original world direction
 // for the clouds and the break in the storm over the city.
 vec4 screen=viewMatrix*p;
 float radius=length(position.xz);
 float right=screen.x-viewMatrix[3].x;
 float need=1./projectionMatrix[0][0]+abs(viewMatrix[3].x)+.125;
 screen.x+=sign(right)*max(0.,need-radius)*smoothstep(.53,.985,abs(right)/radius);
 if(position.y>0.)screen.y=max(screen.y,1./projectionMatrix[1][1]+.125);
 gl_Position=projectionMatrix*screen;
}
`;
const skyFragment=`
varying vec3 world;
uniform sampler2D grain,atlas;
uniform float time;
// Integer windings make both ends of the painted band agree. Across the
// atan cut, derivatives must take the short path around a repeating map.
vec4 grainAt(vec2 p){
 vec2 dx=dFdx(p),dy=dFdy(p);
 dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
 return textureGrad(grain,p,dx,dy);
}
void main(){
 vec2 d=normalize(world.xz);
 float theta=atan(d.x,-d.y);
 vec2 p=vec2(theta*13.85,world.y);
 vec2 band=vec2(theta*.1591549431,p.y);
 vec2 wind=vec2(.049*time,.003*time);
 vec3 a=grainAt(band*vec2(4.,.123)-wind*.15).rgb;
 vec3 b=grainAt(band*vec2(8.,.276)+vec2(.01532*a.g,.40848*a.r)-wind*.31).rgb;
 vec4 e=grainAt(band*vec2(37.,.648)+.131*a.r-wind*.224);
 float vapor=.514*a.r+.313*b.r+.173*e.r+.103*(b.g-.5);
 float w=smoothstep(.18,.69,vapor);
 float mark=smoothstep(.449,.569,vapor+.071*(e.g-.5));
 float sky=smoothstep(.39,5.3,p.y+vapor*1.63);
 vec3 cloud=mix(vec3(.067,.162,.237),vec3(.039,.071,.156),sky);
 cloud+=vec3(.114,.138,.151)*(w+.47*mark)*(.824+.137*b.g);
 vec2 tile=band*vec2(17.,.317)+.061*a.r-wind*.029;
 vec2 dx=dFdx(tile),dy=dFdy(tile);
 dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
 vec2 span=vec2(.941/3.,.941/2.);
 vec3 daub=textureGrad(atlas,vec2(1.027/3.,1.027/2.)+span*fract(tile),span*dx,span*dy).rgb;
 cloud*=1.+.624*(daub.b-.289);
 vec2 sun=p-vec2(8.187,2.775);
 float air=exp(-length(sun*vec2(.217,.561)));
 float glow=exp(-length(sun*vec2(.644,1.61)));
 float gold=pow(max(0.,1.-abs(sun.y-.19+.422*sin(sun.x*1.33)+vapor*1.941-.797)),3.);
 float ring=length(sun+.053*(e.rg-.5));
 float disk=1.-smoothstep(.428,.492,ring);
 float breakLine=1.-smoothstep(.105,.229,abs(sun.y+.113+3.01*(vapor-.503)));
 vec3 fire=mix(vec3(.978,.419,.072),vec3(1.,.876,.398),mark+.337*b.g);
 cloud+=air*vec3(.359,.254,.117)+glow*vec3(.579,.361,.081);
 cloud+=fire*air*(.584*gold+.917*breakLine)*(.762+.382*(e.a-.5)+1.373*(daub.g-.279));
 cloud=mix(cloud,vec3(1.,.912,.651)*(.929+.166*e.g),disk*(1.-.629*mark));
 cloud*=.883+.19*e.g+.137*(e.b-.5);
 cloud=mix(vec3(.132,.223,.326),cloud,smoothstep(.02,.761,p.y+.131*vapor));
 gl_FragColor=vec4(cloud,0.);
}`;

const landVertex=`
attribute vec3 pigment;
varying vec3 tint,pos;
uniform vec3 eye;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 float flank=smoothstep(-.05,.47,-dot(normalize(p.xz), normalize(eye.xz)));
 p.y=mix(-.43,p.y,flank);
 tint=pigment;pos=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
const landFragment=`
varying vec3 tint,pos;
uniform sampler2D grain,atlas;
void main(){
 vec2 p=vec2(pos.x-.2*pos.z,pos.y);
 vec4 a=texture2D(grain,p*vec2(.125,.279));
 vec4 b=texture2D(grain,p*vec2(.832,.44));
 vec2 uv=fract(p*vec2(.269,.441)+.018*a.r);
 vec3 brush=texture2D(atlas,(vec2(1.,1.)+.031+.934*uv)/vec2(3.,2.)).rgb;
 float tooth=.96+.418*(a.g-.5)+.37*(b.b-.5)+.632*(b.a-.48)+.851*(brush.g-.281);
 float air=clamp(.17+.379*smoothstep(9.3,14.,length(pos.xz))+.32*(a.r-.5),0.,.67);
 float sun=smoothstep(3.,9.,pos.x)*smoothstep(.2,2.1,pos.y);
 vec3 light=mix(vec3(.151,.238,.34),vec3(.832,.483,.229),sun);
 vec3 c=mix(tint*tooth,light,air);
 c=mix(vec3(.139,.237,.341),c,smoothstep(.064,.393,pos.y));
 vec4 streak=texture2D(grain,vec2(p.x*.144,p.y*.793+.114*a.r));
 float cloud=smoothstep(.417,.718,.771*streak.r+.3*b.r)*smoothstep(8.27,11.02,length(pos.xz));
 c=mix(c,vec3(.373,.498,.596)+vec3(.156,.08,.019)*sun,cloud*.483);
 gl_FragColor=vec4(c,.32);
}`;

// A pair of continuous folded ridges. Fork the spurs on the descent and
// leave the summits against the sky, with the snow catching the last sun.
function highlands(m,r,near){
 const n=near?299:381,rows=near?7:12;
 const ridge=[],profile=[];
 const cone=(x,w)=>Math.max(0,1-Math.abs(x)/w);
 for(let i=0;i<n;i++){
  const a=TAU*(i/n-.5),x=a*13.85;
  const folds=.357*sin(a*13)+.169*sin(a*33+1.79)+.116*sin(a*69-.44)+.079*sin(107*a);
  const relief=1.342+folds+.31*sin(a*7+.35)+.264*cos(a*3.1)
   +cone(x+5.146,3.713)*1.927+cone(x+3.777,1.467)*.914
   +cone(x-.396,2.257)*.681+cone(x-3.794,2.963)*.762;
  const valley=.57+.38*cone(x+4.21,3.718)+.18*cone(x-9.78,1.81)+.67*smooth(.936,1.573,Math.abs(a));
  const h=near?Math.max(.233,.214+.25*relief+.18*folds):Math.max(.491,relief*valley-.042+.114*sin(13*a));
  const summit=h+r(-.083,.062),d=near?11.427:12.866;
  const sweep=.114*sin(a*29)+.173*cos(a*12)+.074*sin(a*59);
  profile.push(summit);
  ridge.push(Array.from({length:rows+1},(_,j)=>{
   const u=j/rows,frac=1-Math.pow(u,1.12);
   const length=d+r(-.092,.082)+sweep-u*(near?2.226:3.866);
   const t=a+u*(.187*sin(4*a-.459)+.118*sin(8*a))+.005*sin(2*j+23*a);
   const y=-.181*u+summit*frac+.154*sin(u*6+5*a)*u+u*r(-.154,.128);
   return [sin(t)*length,y,-cos(t)*length];
  }));
 }
 for(let i=0;i<n;i++){
  const A=ridge[i],B=ridge[(i+1)%n],vein=r(.821,1.136);
  for(let j=0;j<rows;j++){
   const a=A[j],b=B[j],c=A[j+1],d=B[j+1];
   const draw=(u,v,w)=>{
    const N=normal(u,v,w);
    const slope=clamp(Math.abs(N[1]));
    const shine=clamp(.17+.741*N[0]+.37*slope);
    const face=near?blend('112135','274865',shine):blend('132746','61759b',shine);
    const frost=blend('8094b6','fce5cc',shine);
    const cold=smooth(1.893,2.713,u[1]+.678*slope+r(-.417,.217));
    const snow=near?0:cold*(.321+.683*shine);
    m.tri(u,v,w,tint(blend(face,frost,snow),vein*r(.891,1.16)));
   };
   draw(a,b,c);draw(c,b,d);
   if(r()<.28){
    const lift=v=>shift(v,0,.009);
    const f=lift(lerp(a,b,r(.114,.68))),q=lift(lerp(b,d,r(.314,.93)));
    m.tri(f,q,lift(lerp(f,b,.384)),profile[i]>2.5?'a6adbb':r.pick(['35476c','617287','192e49']));
   }
  }
 }
}
function city(m,r){
 const base=[];
 for(let i=0;i<34;i++){
  const t=i/33,x=-6.813+5.908*t;
  const h=.741+.748*sin(PI*t)+r(-.129,.097);
  const z=-9.231+r(-.131,.099);
  base.push([[x,0,z+1.327],[x,h*.604,z+.431],[x,h,z],[x,h+.022,-10.761],[x,0,-11.241]]);
 }
 const bluff=['182438','24314b','304763','273554','192e43','1e3451'];
 for(let i=1;i<base.length;i++)for(let j=1;j<5;j++){
  const p=base[i-1],q=base[i];
  m.tri(p[j-1],q[j-1],p[j],r.pick(bluff));m.tri(q[j-1],q[j],p[j],r.pick(bluff));
 }
 const stone=['e2d4b8','d6cbba','c1c4cb','cebfa1','ab9488','d4c9ba'];
 for(let i=0;i<48;i++){
  const t=i/47,x=-6.619+5.328*t,a=1.28*sin(PI*t),z=-9.692-r(0,1.03),h=.708+.652*a;
  const q=[x,h,z],w=r(.137,.299),tall=r(.168,.422);
  m.box(shift(q,0,-h*.5),[w,h+.038,w],r.pick(stone));
  m.box(shift(q,0,tall*.5),[w,tall,w],r.pick(stone));
  m.box(shift(q,0,tall*.721,w*.501),[.044,.092,.012],i%4?'1e2d48':gilt);
  m.rod(shift(q,0,tall),shift(q,0,tall+.128),w*.806,.02,i%3?'9d462d':gold,0,4);
 }
 for(let i=0;i<7;i++){
  const x=-6.634+i*.84,y=.873+Math.sin(i*.61)*.451;
  const p=[x,y,-9.244-.211*cos(i)];
  m.box(shift(p,0,-.091),[.816,.214,.252],'d1c7bd');
  m.box(p,[.204,.677,.236],'ece0c4');
  m.box(shift(p,0,.209,.118),[.044,.086,.016],'13233d');
  for(const s of [-1,1]){
   const q=shift(p,s*r(.121,.487),-.302,.229),q1=shift(q,0,r(.29,.622));
   m.rod(q,q1,.093,0,'18283b',0,5);
   m.rod(shift(q,.036),q1,.069,0,'3d5945',0,5);
  }
  m.rod(shift(p,0,.341),shift(p,0,.513),.18,0,i%3?gold:'893a20',0,4);
 }
 for(const [x,z,k] of [[-5.719,-9.489,.684],[-4.392,-9.516,.991],[-3.701,-9.93,1.179],[-2.721,-9.521,.717]]){
  stamp(m,[x,1.414,z-.34],.007,k*.72,t=>{
   t.box([0,.27,0],[.523,.528,.423],'e9d8bd');
   t.lathe([0,.517,0],[[0,.208],[.353,.208],[.387,.236]],j=>j?gold:'f3d9b3',0,9);
   for(let j=0;j<4;j++){
    const a=TAU*j/9-.914;
    t.box(arc([0,.691,0],a,.202),[.068,.183,.027],'0f243d',0,a);
   }
   t.lathe([0,.901,0],[[0,.241],[.131,.22],[.227,.129],[.264,.011]],(j,i)=>i%2?'eb931d':gilt,0,11);
   t.rod([0,1.077,0],[0,1.369,0],.024,0,gold,0,4);
  });
 }
}
export function heavens(ctx){
 const {art,backdrop,updates}=ctx;
 const time={value:2.4},grain=art.u.grain;
 const wall=new Mesh(new CylinderGeometry(13.873,13.873,26,112,1,true),
  new ShaderMaterial({vertexShader:skyVertex,fragmentShader:skyFragment,uniforms:{time,grain,atlas:art.u.atlas},side:BackSide}));
 wall.position.y=8.412;
 wall.name='Feast of Rain';
 wall.frustumCulled=false;
 backdrop.add(wall);
 const m=new Forge(),r=rng(11384);
 highlands(m,r,false);
 highlands(m,r,true);
 city(m,r);
 const hill=m.bake(backdrop,new ShaderMaterial({vertexShader:landVertex,fragmentShader:landFragment,
  uniforms:{grain,eye:art.u.eye,atlas:art.u.atlas},side:DoubleSide}));
 hill.name='Varda above the flood';
 updates.push(t=>{time.value=t});
}
