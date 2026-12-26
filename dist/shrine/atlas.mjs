// The Flood Ledger · a lifted copperplate map on a blue lacquer table.
// Coordinates belong to the atlas, independent of the encounters it links.
import * as T from './vendor/three.module.min.js';
import {Forge,group,PI,TAU,sin,cos,min,max,rng,lerp,shift,add,mul,sub,spin,arc,tint,blend,rgb,
 clamp,smooth,unit,cross,up,zero,STONE,METAL,GLOW,GLAZE,CLOTH,LEAF,WOOD,MOSAIC,FOAM,gold,gilt,brass,ivory} from './forge.mjs';

const ink='0c1a2a',azure='193450',teal='1d6866',blue='225974',ocean='123344',wine='8e2018',red='d84221',
 copper='9d512d',peach='e8913c',lamp='ffe382',amber='ff9227',linen='f7ddb3',umber='5e3926',rock='585666';
const sides=[-1,1],series=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const polar=(p,t,r,h=0)=>shift(p,sin(t)*r,cos(t)*r,h);
const orient=(p,t)=>(x=0,y=0,z=0)=>add(p,spin([x,y,z],t));
const line=(m,a,b,w,c=gold,mat=METAL)=>m.rod(a,b,w,w,c,mat,4,false);
const circle=(p,r,n=32)=>series(n+1,t=>arc(p,TAU*t,r));
const width=7.49,depth=5.076;
const places={
 glassfen:[-5.51,.378,2.964],town:[-1.383,.244,3.271],ford:[3.302,.35,2.79],
 ferry:[5.222,.222,-.113],archive:[.395,.603,-.012],kiln:[-4.794,.571,.019],
 gate:[-2.418,.672,-2.61],bell:[2.167,.703,-2.945]
};
const itinerary=[
 places.glassfen,[-4.29,.336,2.537],[-3.518,.195,2.592],[-2.542,.21,3.165],
 places.town,[-.162,.289,3.159],[.715,.404,2.575],[1.68,.342,2.59],[2.569,.29,2.91],
 places.ford,[4.17,.348,2.374],[4.351,.295,1.683],[5.159,.318,1.18],
 places.ferry,[4.286,.19,.037],[3.364,.247,.348],[2.2,.457,.478],[1.371,.568,.268],
 places.archive,[-.813,.385,.491],[-1.666,.336,.289],[-2.681,.369,-.254],[-3.706,.482,-.151],
 places.kiln,[-4.405,.395,-.907],[-3.749,.509,-1.34],[-3.417,.606,-2.063],
 places.gate,[-1.31,.601,-2.291],[-.387,.557,-2.558],[.412,.62,-3.031],[1.123,.677,-3.044],places.bell
];
const curve=points=>new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal');
const road=curve(itinerary).getSpacedPoints(325).map(p=>p.toArray());
const river=[
 [-2.27,-5.27,.41],[-2.576,-3.909,.502],[-2.418,-2.61,.376],[-2.01,-1.41,.335],
 [-.365,-1.084,.327],[1.274,-1.677,.48],[3.1,-1.663,.681],[3.826,-.939,.624],
 [3.77,-.227,.719],[3.104,.845,.572],[2.54,1.536,.392],[3.302,2.79,.366],[3.307,4.141,.51],[2.836,5.5,.672]
];
const inlets=[
 [[-8,1.572,.819],[-6.362,1.527,.696],[-4.311,1.417,.385],[-2.269,1.66,.541],
  [-1,1.883,.62],[1.062,1.676,.437],[2.54,1.536,.392]],
 [[-3.117,1.573,.262],[-3.253,2.881,.269],[-2.842,3.97,.574],[-2.771,5.124,.71]],
 [[.728,2.007,.214],[-.144,2.732,.313],[-.42,3.956,.51],[-.301,5.231,.618]],
 [[-.929,-1.22,.21],[-.177,-1.943,.142],[-.063,-3.3,.175],[-.816,-4.974,.35]]
];
// Fixed samples keep the same coastline under the route at every zoom.
const channels=[river,...inlets].flatMap(row=>{
 const coords=curve(row.map(([x,z,r])=>[x,r,z])).getSpacedPoints(row.length*4);
 return coords.slice(1).map((b,i)=>{
  const {x,y,z}=coords[i],dx=b.x-x,dz=b.z-z,dr=b.y-y,inv=1/(dx*dx+dz*dz);
  return [x,z,y,dx,dz,dr,inv];
 });
});
// Bucket channels into local cells so carving all of the vertices stays
// cheap on a phone. Beyond the coast falloff a channel cannot affect height.
const reaches=new Map();
for(const segment of channels){
 const [x,z,r,dx,dz,dr]=segment;
 const margin=max(r,r+dr)+.937;
 for(let a=Math.floor(min(x,x+dx)-margin);a<=max(x,x+dx)+margin;a++){
  for(let b=Math.floor(min(z,z+dz)-margin);b<=max(z,z+dz)+margin;b++){
   const k=a*32+b;
   if(!reaches.has(k))reaches.set(k,[]);
   reaches.get(k).push(segment);
  }
 }
}
const masses=[
 [-5.021,-2.178,2.233,2.298],[-3.311,-2.653,1.907,2.029],[-4.791,-.032,2.106,1.496],
 [-2.348,-.229,2.017,1.863],[-.334,-.015,2.135,1.637],[1.785,.021,1.999,1.481],
 [-.837,-3.047,2.073,1.61],[1.618,-3.023,1.913,1.807],[2.924,-2.714,1.629,1.449],
 [5.543,-.144,1.437,1.504],[5.128,1.717,1.168,1.626],[4.699,3.019,1.384,1.389],
 [1.894,3.145,2.169,1.129],[.934,2.612,1.281,1.052],[-1.562,3.21,1.919,1.11],
 [-5.308,3.039,1.787,1.226],[-4.042,2.641,1.163,.741],[-6.491,2.494,.73,.789],
 [6.635,2.731,.299,.624],[6.359,3.286,.351,.313],[-6.929,-2.923,.249,.573],[4.488,-2.511,.353,.527]
];
const ground=Object.entries(places).filter(([id])=>id!=='ford'&&id!=='gate'&&id!=='town');
function height(x,z){
 let coast=-2;
 for(const [a,b,w,d] of masses){
  const u=(x-a)/w,v=(z-b)/d;
  if(u*u+v*v<1.6)coast=max(coast,(1-Math.sqrt(u*u+v*v))*min(w,d));
 }
 if(coast<-.347)return -.142;
 const nearby=reaches.get(Math.floor(x)*32+Math.floor(z))||[];
 for(const [a,b,w,dx,dz,dw,inv] of nearby){
  if(Math.abs(x-a)>2.1||Math.abs(z-b)>2.1)continue;
  const u=clamp(((x-a)*dx+(z-b)*dz)*inv),r=x-a-u*dx,v=z-b-u*dz;
  coast=min(coast,Math.sqrt(r*r+v*v)-w-u*dw);
 }
 const t=sin(5*x-4.74*z)+cos(x*4.197+7*z)+.77*sin(x*11+z*13)+.52*cos(19*x-11*z)+.43*sin(x*27+z*3);
 coast+=t*.039;
 if(coast<-.15)return -.142;
 const hills=.245+.157*cos(x*2.7+z*2.31)+.071*sin(z*3.713-x*.54)+.029*t;
 let h=-.115+.236*smooth(-.124,.044,coast)+smooth(.014,.68,coast)*hills;
 h+=.215*smooth(-1.59,-3.53,z)*smooth(.09,.713,coast);
 for(const [id,[a,y,b]] of ground){
  const l=Math.hypot((x-a)*.817,z-b);
  h+=smooth(1.11,.417,l)*(y-.016-h)*(id==='ferry'?.76:1);
 }
 const t0=smooth(1.384,.551,Math.hypot((x+1.383)*.817,z-3.27));
 h-=t0*(h+.058);
 return h;
}
function land(m,r){
 const nx=128,nz=84;
 const grid=Array.from({length:nx+1},(_,i)=>Array.from({length:nz+1},(_,j)=>{
  const x=(i/nx-.5)*width*2+r(-.033,.033),z=(j/nz-.5)*depth*2+r(-.034,.034);
  const y=height(x,z);
  return [x,y,z];
 }));
 function tile(a,b,c){
  const low=min(a[1],b[1],c[1]),hi=max(a[1],b[1],c[1]);
  if(hi<-.002)return;
  const x=a[0],z=a[2],d=.5+.22*sin(x*3.423-z*2.414)+.216*cos(z*4.043+x*2.017)+.072*sin(x*13+z*5)+r(-.047,.047);
  const rough=hi-low>.117,shore=low<.071;
  const moss=blend('1a4d48','9a964d',d);
  let color=rough?(shore?blend('564b3e','b18043',d):blend('4b4240','9d8760',d)):shore?'897345':moss;
  if(low>.132&&z<-1.65)color=blend(color,'4e6174',.51);
  m.tri(a,b,c,tint(color,r(.905,1.062)),STONE);
  // A line of beaten brass follows the waterline on the cut relief.
  if(low<.014&&hi>.014){
   const edges=[];
   for(const [p,q] of [[a,b],[b,c],[c,a]]){
    if((p[1]>.014)===(q[1]>.014))continue;
    edges.push(shift(lerp(p,q,(.014-p[1])/(q[1]-p[1])),0,.007));
   }
   if(edges.length===2){
    const v=mul(unit(cross(sub(edges[1],edges[0]),up)),r(.007,.017));
    m.quad(add(edges[0],v),sub(edges[0],v),sub(edges[1],v),add(edges[1],v),r.pick([brass,'ce9254','e7af58']),GLAZE);
   }
  }
 }
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const a=grid[i][j],b=grid[i][j+1],c=grid[i+1][j+1],d=grid[i+1][j];
  if((i+j)%2){tile(a,b,c);tile(c,d,a)}
  else{tile(b,c,d);tile(d,a,b)}
 }
}
function frame(m){
 for(const s of sides){
  // Dark board surrounding an inset sea. Its gilt scales are actual raised
  // geometry, leaving shadows visible when the camera travels over the edge.
  m.box([0,-.076,s*(depth+8)],[40,.211,16],ink,CLOTH);
  m.box([s*(width+8),-.076,0],[16,.211,depth*2],ink,CLOTH);
  for(const [r,h,w,c] of [[-.042,.023,.039,brass],[0,.076,.057,gold],[.101,.079,.157,azure],[.216,.061,.084,gold],[.35,.032,.205,ink]]){
   m.box([0,h,s*(depth+r)],[width*2+2*r+w,.13,w],c,METAL);
   m.box([s*(width+r),h,0],[w,.13,depth*2+2*r+w],c,METAL);
  }
  for(const axis of [0,1]){
   const at=(d,u,h)=>axis?[s*(width+u),h,d]:[d,h,s*(depth+u)];
   const n=axis?47:73;
   for(let i=-n;i<=n;i++){
    const d=i*.1;
    if(i%6===0){
     m.fan([at(d-.078,.102,.154),at(d,.026,.154),at(d+.078,.102,.154),at(d,.178,.154)],gold,METAL,at(d,.102,.189));
    }else{
     const k=i%3?.114:.158;
     m.quad(at(d-.009,.048,.155),at(d+.009,.048,.155),at(d+.009,k,.155),at(d-.009,k,.155),i%3?brass:gilt,METAL);
    }
   }
  }
  for(const t of sides){
   const p=[t*(width-.054),.127,s*(depth-.054)];
   m.lathe(p,[[0,.373],[.028,.324],[.047,.301],[.055,.279],[.067,.226]],j=>[brass,gold,azure,gold][j],METAL,8,PI/8);
   m.oval(shift(p,0,.068),[.136,.056,.136],teal,METAL,8,4);
   for(let i=0;i<4;i++){
    const u=i*.217;
    const a=shift(p,-t*(.092+u),.012,-s*(.538-u));
    m.tri(p,a,shift(a,-.087*t,.016,.026*s),gold,METAL);
   }
  }
 }
}
function rose(m){
 const p=[5.931,.038,-3.205];
 for(const [r,w,c] of [[.865,.013,brass],[.921,.022,gold],[1.014,.009,brass],[.301,.028,gold]]){
  m.ring(p,r-w,r,c,METAL,60);
 }
 for(let i=0;i<48;i++){
  const a=i/48*TAU;
  const v=(t,r,h=.017)=>arc(p,PI-t,r,h);
  m.tri(v(a-.016,.882),v(a+.016,.882),v(a,i%3?.825:.772),brass,METAL);
  if(i%3!==0)continue;
  const q=v(a,i%12===0?1.18:i%6===0?.85:.546,.029);
  const w=v(a,.175,.094);
  m.tri(q,v(a-.39,.237),w,i%6===0?gold:brass,METAL);
  m.tri(q,w,v(a+.39,.237),i===0?red:i%6===0?azure:teal,METAL);
 }
 m.lathe(p,[[.036,.203],[.076,.206],[.095,.148],[.109,.117],[.183,.062]],j=>[brass,gilt,copper,teal][j],METAL,12);
}
// A peak is made of fractured, overlapping plates with bright flat summits.
// Angular slivers on each face repeat the striations in painted icon cliffs.
function range(m,r,x,z,h,w,ice=true){
 const center=[x,max(-.019,height(x,z)-.135),z];
 const foot=[[-.687,.084],[-.24,.355],[.069,.387],[.587,.159],[.319,-.244],[.119,-.312],[-.267,-.259]];
 const cool=['41495d','4b586e','384457','222e48','435064','596170','3a475d'];
 const sun=['c58b56','b2805f','846468','58485a','74505a','be8450','a37652'];
 const tilt=r(-.39,.23),drift=r(-.34,.116);
 for(const [a,b,y,scale] of [[-.31,.089,.641,.91],[.204,.019,.786,1.08],[.024,-.188,1,.917],
  [.289,.281,.476,.748],[-.284,.357,.361,.637],[.067,.48,.294,.476]]){
  const u=w*scale,v=y*h,slant=tilt+r(-.296,.29),d=r(-.194,.12);
  const local=orient(shift(center,a*w,-.016,b*w),slant);
  const layer=(ratio,k,dy=0)=>foot.map(([sx,sz],j)=>{
   const turn=k*(drift+.08*cos(y*18)),lean=k*(-.111+sz*.094);
   const edge=u*(dy+(d-.1)*sx-.34*sz+.049*cos(44*j+y*11));
   return local((sx*ratio+turn)*u,k*v+k*edge,(sz*ratio+lean)*u);
  });
  const hot=ice&&y>.417;
  const colors=hot?sun:cool;
  const lower=layer(1.37,0),ankle=layer(1.084,.32),summit=layer(.62,.886),top=layer(.71,.972);
  m.join(lower,ankle,j=>tint(cool[j],.83),STONE);
  for(let i=0;i<foot.length;i++){
   const j=(i+1)%foot.length;
   const a=ankle[i],b=ankle[j],c=summit[j],d=summit[i];
   const p=lerp(a,d,r(.093,.446)),q=lerp(d,c,r(.374,.736));
   const ridge=shift(lerp(p,q,.572),0,.013,.024);
   m.tri(a,b,p,colors[i],STONE);
   m.tri(b,c,p,tint(colors[i],.859),STONE);
   m.tri(p,c,q,colors[i],STONE);
   m.tri(p,q,d,tint(colors[i],1.158),STONE);
   if(i<3){
    const stroke=(k,l)=>shift(lerp(lerp(a,b,k),lerp(d,c,k),l),0,.004,.006);
    m.tri(stroke(.04,.107),stroke(.078,.957),stroke(.178,1),hot?'f7d99a':'7c8e9b',GLAZE);
    m.tri(stroke(.076,.097),stroke(.218,.599),stroke(.135,.556),hot?'5c3840':'203145',STONE);
    m.tri(stroke(.469,.517),stroke(.656,.977),stroke(.71,.992),hot?'e9b96d':'8a8b8b',GLAZE);
    if(hot){
     m.tri(stroke(.076,.782),stroke(.747,.941),stroke(.223,.893),'fff2be',GLAZE);
     m.tri(stroke(.832,.029),stroke(.865,.566),stroke(.909,.472),'83412b',STONE);
     m.tri(stroke(.176,.207),stroke(.72,.384),stroke(.513,.383),'88492d',STONE);
    }
    m.tri(p,ridge,q,tint(colors[i],1.139),STONE);
   }
  }
  m.join(summit,top,j=>hot?j<3?gold:brass:'648487',METAL);
  m.fan(top,hot?'bf8f62':'758896',STONE);
  for(let j=0;j<4;j++)m.tri(shift(top[j],0,.01),shift(top[j+1],0,.01),shift(lerp(top[(j+3)%7],top[j],.359),0,.029),hot?(j%2?'d79d61':'f0ce99'):'8994ac',GLAZE);
  if(hot)m.tube([...top.slice(0,4)],.012,gilt,METAL,4);
 }
}

// A panel of real tesserae from the Glassfen portrait, lit like worn leaf.
// The gilt underlay continues past the frame when the player drags or zooms.
function gild(parent,art){
 if(!art.u?.queenMap)return;
 const mat=new T.ShaderMaterial({
  uniforms:art.u,
  vertexShader:`
   varying vec2 plan;
   void main(){
    vec4 q=modelMatrix*vec4(position,1.);
    plan=q.xz;
    gl_Position=projectionMatrix*viewMatrix*q;
   }`,
  fragmentShader:`
   varying vec2 plan;
   uniform sampler2D queenMap,grain;
   float stroke(float x,float width){return 1.-smoothstep(width,width+.006,abs(x));}
   void main(){
    vec2 p=plan;
    vec2 edge=abs(p)-vec2(7.716,5.301);
    float d=max(edge.x,edge.y);
    if(d<0.)discard;
    vec2 w=mat2(.866,.5,-.5,.866)*p;
    vec2 uv=abs(fract(w*.156+texture2D(grain,w*.055).rg*.032)*2.-1.);
    vec3 tessera=texture2D(queenMap,vec2(.018,.764)+uv*vec2(.137,.224)).rgb;
    vec3 wash=texture2D(grain,p*.141).rgb;
    float gold=dot(tessera,vec3(.59,.32,.09));
    vec3 leaf=mix(vec3(.416,.164,.035),vec3(1.,.794,.354),gold);
    leaf+=vec3(.31,.263,.083)*(wash.r-.5)+.19*(wash.g-.5);
    vec2 ray=p-vec2(2.167,-2.945);
    float a=atan(ray.x,ray.y),r=length(ray);
    float fillet=abs(fract(r*.539)-.5);
    float ink=.51*stroke(fillet-.44,.003)+.31*stroke(fillet-.418,.007);
    ink+=stroke(abs(fract(24.*a/3.14159265)-.5),.016)*.316;
    ink+=.36*stroke(d-.162,.018)+.59*stroke(d-.207,.006)+.28*stroke(d-.336,.007);
    leaf*=1.-.69*ink;
    leaf*=.54+.373*smoothstep(.011,.62,d);
    leaf*=1.-.837*smoothstep(1.27,5.931,d);
    gl_FragColor=vec4(leaf,1.);
   }`
 });
 const plate=new T.Mesh(new T.PlaneGeometry(88,88),mat);
 plate.name='Engraved gold leaf';plate.rotation.x=-PI/2;plate.position.y=.044;
 parent.add(plate);
}
function scrollwork(m){
 // Thin gold stems with pairs of opposing engraved leaves.
 for(const s of sides)for(const axis of [0,1]){
  const L=axis?depth:width,n=axis?9:14;
  const at=(d,u,h=.141)=>axis?[s*(width+u),h,d]:[d,h,s*(depth+u)];
  const stem=(t,h)=>at((t*2-1)*(L-.196),.354+.061*sin(t*TAU*n),h);
  const curve=series(n*16+1,t=>stem(t,.152));
  m.tube(curve,.01,gold,METAL,4);
  for(let i=0;i<n*4;i++){
   const t=(i+.5)/(n*4),d=(t*2-1)*(L-.196),dir=i%2?1:-1;
   const p=stem(t,.156),tip=at(d+.129,.354+.103*dir,.148);
   m.tri(p,at(d+.051,.354+.109*dir,.156),tip,i%3?gilt:gold,METAL);
   m.tri(p,at(d+.083,.354+.039*dir,.175),tip,brass,METAL);
   if(i%4===0){
    const c=at(d,.355,.175);
    m.fan([at(d-.043,.355),at(d,.295),at(d+.043,.355),at(d,.407)],i%8?teal:red,METAL,c);
   }
  }
  m.box(axis?[s*(width+.494),.081,0]:[0,.081,s*(depth+.494)],
    axis?[.041,.103,L*2+.178]:[L*2+.178,.103,.041],gilt,METAL);
 }
 for(const s of sides)for(const d of sides){
  const p=[s*(width-.043),.207,d*(depth-.041)];
  for(let i=0;i<8;i++){
   const t=i*PI/4;
   m.fan([arc(p,t,.114),arc(p,t-.221,.19),arc(p,t,.303),arc(p,t+.221,.19)],i%2?gold:gilt,METAL,arc(p,t,.194,.044));
  }
  m.oval(p,[.119,.061,.119],d>0?teal:wine,METAL,8,4);
 }
}

function aureole(m){
 const p=shift(places.bell,0,.603,-.219);
 // Inclined like the face of a reliquary, away from the back wall.
 const q=(a,r,y=0)=>shift(p,sin(a)*r,r*.762*cos(a)+y,-r*.498*cos(a)+y);
 const l=a=>Math.sin(a*9);
 const arcBands=[[.826,.866,brass],[.866,.919,azure],[.919,.937,gilt],[.937,1.083,gold],[1.083,1.104,gilt]];
 for(let i=0;i<39;i++){
  const a=-2.17+i*4.34/39,b=a+.108;
  m.tri(p,q(a,.826),q(a+4.34/39,.826),tint('b97c31',i%2?.91:1),METAL);
  m.quad(q(a,.627,.004),q(a+4.34/39,.627,.004),q(a+4.34/39,.646,.004),q(a,.646,.004),brass,METAL);
  for(let j=0;j<3;j++){
   const k=a+j*.036,r=.817-.011*(i%2);
   m.quad(q(k,.689,.006),q(k+.03,.689,.006),q(k+.03,r,.006),q(k,r,.006),j%2?'dba044':'e1ac55',METAL);
  }
  for(const [u,v,c] of arcBands)m.quad(q(a,u),q(b,u),q(b,v),q(a,v),tint(c,.93+.086*l(a)),METAL);
  if(i%2!==0){
   const t=a+.054;
   m.tri(q(a,.959,.007),q(b,.959,.007),q(t,1.068,.011),wine,METAL);
   const h=i%4===1?1.203:1.168;
   m.tri(q(t-.033,1.093),q(t+.033,1.093),q(t,h),gilt,METAL);
  }
 }
}
function causeway(m){
 const ribbon=road.map(([x,h,z])=>[x,max(h*.866,height(x,z)+.061),z]);
 for(let j=0;j<3;j++){
  const prev=ribbon.map(q=>q[1]);
  for(let i=1;i<ribbon.length-1;i++)ribbon[i][1]=max(prev[i],.5*(prev[i-1]+prev[i+1]));
 }
 const point=(i,d,h=0)=>{
  const t=unit(cross(sub(ribbon[min(i+1,ribbon.length-1)],ribbon[max(i-1,0)]),up));
  return shift(add(ribbon[i],mul(t,d)),0,h);
 };
 const strip=(d,h)=>ribbon.map((_,i)=>point(i,d,h));
 const lip=strip(.058,0),side=strip(-.058,0);
 m.join(lip,side,umber,WOOD,false);
 for(const s of sides){
  const edge=s>0?lip:side;
  m.join(edge,strip(s*.058,-.043),brass,METAL,false);
  m.join(edge,strip(s*.046,.012),gold,METAL,false);
 }
 m.join(strip(.018,.012),strip(-.018,.012),'ffb729',GLOW,false);
 for(let i=2;i<ribbon.length-2;i++){
  const [x,y,z]=ribbon[i];
  if(height(x,z)<.063&&i%3===0)for(const s of sides)line(m,point(i,.056*s),point(i,.056*s,-y),.023,brass);
  if(i%5!==0)continue;
  m.fan([point(i-1,0,.026),point(i,.046,.032),point(i+1,0,.026),point(i,-.046,.032)],'ffe799',GLOW,point(i,0,.066));
 }
 return ribbon;
}
function plinth(m,p,w,d,h,c=blue){
 const [x,y,z]=p;
 m.box([x,y-h*.5-.031,z],[w,h,d],c,STONE);
 m.box([x,y-.029,z],[w+.031,.053,d+.031],brass,METAL);
 m.box([x,y-.005,z],[w-.031,.021,d-.031],tint(ivory,.697),STONE);
 for(const s of sides){
  m.box([x,y+.01,z+s*(d*.5-.036)],[w-.027,.011,.036],gold,METAL);
  m.box([x+s*(w*.5-.038),y+.009,z],[.033,.013,d-.037],gold,METAL);
 }
}
function stair(m,p,w,n,d,h){
 for(let i=0;i<n;i++){
  m.box(shift(p,0,-h*(i+.58),d*(i+.5)),[w,h*1.35,d+.006],i%2?'c3a779':'ae916c',STONE);
 }
}
function pennant(m,p,h,c=red){
 line(m,p,shift(p,0,h),.012,gilt);
 const q=shift(p,0,h*.923);
 m.tri(q,shift(q,0,-.139),shift(q,.236,-.041,-.052),c,LEAF);
 m.rod(q,shift(p,0,h+.053),.029,.001,gilt,METAL,5);
}
function arch(m,p,w,h,d,c=ivory){
 const rad=w*.5,base=h-rad;
 for(const s of sides){
  const x=s*(rad+.031);
  m.box(shift(p,x,base*.5),[.085,base,d],c,STONE);
  m.box(shift(p,x,base),[.108,.039,d+.038],gold,METAL);
 }
 const edge=(r,z)=>series(10,t=>shift(p,r*cos(PI*t),base+r*sin(PI*t),z));
 const a=edge(rad,d*.5),b=edge(rad+.079,d*.5);
 m.join(a,b,c,STONE,false);
 m.join(edge(rad,-d*.5),a,brass,METAL,false);
 m.join(b,edge(rad+.079,-d*.5),c,STONE,false);
 m.join(edge(rad,-d*.5),edge(rad+.079,-d*.5),c,STONE,false);
 m.tube(b,.014,gold,METAL,4);
}
function hall(m,p,w,d,h,color=ivory){
 m.box(shift(p,0,h*.5),[w,h,d],color,STONE);
 m.box(shift(p,0,h*.91),[w+.043,.042,d+.046],gold,METAL);
 m.box(shift(p,0,h+.014),[w+.073,.049,d+.072],'d0ae7d',STONE);
 m.box(shift(p,0,.034),[w+.052,.066,d+.053],brass,METAL);
 const n=max(1,Math.round(w/.164));
 for(let i=0;i<n;i++){
  const q=shift(p,w*((i+.5)/n-.5),h*.516,d*.5+.013);
  m.box(q,[.081,h*.58,.033],ink,METAL);
  m.box(shift(q,0,.022,.018),[.039,h*.293,.018],lamp,GLOW);
 }
}
function cupola(m,p,w,h,c=teal){
 m.lathe(p,[[0,w],[h*.093,w*1.036],[h*.286,w*.986],[h*.476,w*.82],[h*.613,w*.531],
  [h*.701,w*.271],[h*.787,w*.108],[h*.83,w*.154],[h*.853,w*.128],[h,.005]],
  (j,i)=>j===0||j>=6?gold:tint(c,i%2?1:.73),METAL,12);
 for(let i=0;i<6;i++){
  const a=i*PI/3;
  m.tube([arc(p,a,w*1.023,h*.095),arc(p,a,w,h*.286),arc(p,a,w*.852,h*.472),arc(p,a,w*.571,h*.609),arc(p,a,w*.116,h*.788)],w*.034,gilt,METAL,4);
 }
 line(m,shift(p,-w*.22,h*.889),shift(p,w*.22,h*.889),.009,gold);
}
function spire(m,p,w,h,c=blue){
 const a=shift(p,0,h*.575);
 m.lathe(p,[[0,w*1.07],[h*.095,w*1.07],[h*.106,w*.86],[h*.42,w*.83],[h*.455,w],[h*.53,w],[h*.581,w*1.014]],
   j=>[azure,brass,'b7aa8c',brass,ivory,gold][j],METAL,8,PI/8);
 for(const s of sides){
  for(const z of [0,1]){
   const q=shift(p,z?0:s*.77*w,h*.336,z?s*.77*w:0);
   m.box(q,[z?.045:.026,h*.147,z?.026:.045],lamp,GLOW);
  }
 }
 m.lathe(a,[[0,w*1.23],[.052*h,w],[.325*h,w*.121],[.347*h,w*.187],[.43*h,.002]],
  (j,i)=>j===0||j>1?gold:i%2?c:tint(c,.67),METAL,8,PI/8);
}
function home(m,p,w,d,h,c=red,yaw=0){
 const pt=orient(p,yaw);
 m.box(pt(0,h*.5),[w,h,d],ivory,STONE,yaw);
 const e=(s,t)=>pt(s*w*.585,h,t*d*.594),a=pt(0,h*1.61,d*.594),b=pt(0,h*1.61,-d*.594);
 for(const s of sides){
  m.tri(e(-1,s),e(1,s),s===1?a:b,'d89a57',STONE);
  m.quad(e(s,1),e(s,-1),b,a,s<0?c:tint(c,.68),CLOTH);
  m.box(pt(s*w*.249,h*.536,d*.506),[w*.168,h*.333,.014],lamp,GLOW,yaw);
  m.box(pt(s*w*.48,h*.5,d*.492),[.02,h,.022],brass,WOOD,yaw);
 }
 line(m,a,b,.012,gold);
 m.box(pt(0,h*.267,d*.512),[w*.211,h*.527,.017],umber,WOOD,yaw);
 m.box(pt(w*.294,h*1.377,-d*.196),[.053,h*.629,.064],rock,STONE,yaw);
}
function skiff(m,p,s=1,yaw=0,sail=true){
 const o=orient(p,yaw),v=(x,h,d)=>o(x*s,h*s,d*s);
 const deck=[[.067,.006,.178],[.133,.008,.106],[.149,.013,-.106],[.028,.051,-.292],[-.018,.051,-.298],
  [-.135,.015,-.118],[-.118,.013,.124],[-.067,.006,.178]].map(q=>v(...q));
 const rail=deck.map(q=>shift(q,0,.098*s));
 m.join(deck,rail,umber,WOOD);m.fan(rail,brass,WOOD);
 m.tube([...rail,rail[0]],.011*s,gold,METAL,4);
 if(!sail)return;
 line(m,v(0,.1,0),v(0,.698,0),.014*s,gold);
 for(const f of sides){
  const a=v(f*.017,.623,0),b=v(f*.164,.212,.027),k=v(f*.023,.211,.027),mid=v(f*.079,.376,.111);
  m.tri(a,b,mid,f===1?ivory:red,CLOTH);m.tri(b,k,mid,f===1?linen:wine,CLOTH);
  m.tri(k,mid,a,f===1?ivory:red,CLOTH);
  line(m,k,b,.01*s,brass);
 }
 m.tri(v(0,.697,0),v(0,.605,0),v(.153,.648,0),gilt,LEAF);
}
function torch(m,p,w=.092,h=.466){
 m.lathe(p,[[0,w],[.063,w*.91],[.122,w*.57],[h-.085,w*.534],[h-.029,w*1.311],[h,w*1.312]],
   i=>[brass,gold,blue,brass,gilt][i],METAL,7);
 m.lathe(shift(p,0,h),[[0,w],[w*.871,w*.956],[w*1.376,w*.722,w*.71,w*.36],[w*2.841,.007,.006,-w*.29]],
  j=>[lamp,'ffbc1a','ff5e11'][j],GLOW,7);
}
// The packaged campaign uses the same architectural proportions across
// its five travelling maps and the little buildings on Mara's desk.
export {home,plinth,arch,stair,spire,cupola,pennant,skiff,hall,torch};
function landmarks(m,r,light){
 const f=places.glassfen;
 plinth(m,f,1.34,.821,.33);
 const apse=shift(f,0,0,-.252);
 m.box(shift(apse,0,.211),[.884,.43,.117],brass,METAL);
 const back=shift(apse,0,.36,.069),R=.369;
 const face=(x,y)=>shift(back,x*R,y*R);
 const uv=(a,b)=>[.5+a*.441,.467+b*.451];
 m.quad(face(-1,-.911),face(1,-.911),face(1,0),face(-1,0),ivory,MOSAIC,null,[uv(-1,-.911),uv(1,-.911),uv(1,0),uv(-1,0)]);
 for(let i=0;i<16;i++){
  const a=PI*i/16,b=PI*(i+1)/16;
  m.tri(back,face(cos(a),sin(a)),face(cos(b),sin(b)),ivory,MOSAIC,null,[uv(0,0),uv(cos(a),sin(a)),uv(cos(b),sin(b))]);
 }
 arch(m,shift(apse,0,0,.059),R*2,R+.36,.118);
 for(const s of sides)spire(m,shift(apse,s*.552),.117,.657,s<0?wine:teal);
 torch(m,shift(f,.488,0,.271),.114,.442);
 light(shift(f,.483,.598,.272),'ff6a0d',.467,.821);
 stair(m,shift(f,0,0,.423),.501,4,.075,.05);
 // Reedmarket. Iron ties and canvas awnings on the floating quays.
 const u=places.town;
 for(let i=-5;i<=5;i++){
  const d=.53+.126*cos(i*2.42);
  m.box(shift(u,i*.173,-.068),[.17,.109,d*1.989],i%2?'9a532b':'bc7743',WOOD);
  if(i%2!==0)for(const t of sides){
   const b=shift(u,i*.173,-.245,d*t);
   m.rod(b,shift(b,0,.321),.035,.035,umber,WOOD,6);
   m.rod(shift(b,0,.277),shift(b,0,.297),.038,.036,gold,METAL,6);
  }
 }
 for(const [x,z,w,h,color] of [[-.689,-.098,.39,.353,teal],[-.356,-.214,.304,.283,red],
   [.005,-.221,.447,.441,wine],[.422,-.163,.308,.304,teal],[.719,-.103,.293,.276,red],
   [-.52,.234,.29,.269,wine],[.542,.21,.328,.229,copper]]){
  home(m,shift(u,x,0,z),w,.291,h,color,r(-.22,.22));
 }
 for(let i=-3;i<=3;i++){
  const x=i*.071;
  m.quad(shift(u,x,.265,.027),shift(u,x+.069,.265,.027),shift(u,x+.069,.157,.293),shift(u,x,.157,.293),i%2?ivory:red,CLOTH);
 }
 spire(m,shift(u,.259,0,-.431),.152,1.014,wine);
 pennant(m,shift(u,-.76,0,.257),.822);
 light(shift(u,0,.217,.34),'ffab37',.719,.381);
 // Alder Ford, a stone span with a patrol tower.
 const ford=places.ford;
 const bridge=t=>shift(ford,t*.97,-.11*t*t,-t*.242);
 for(let i=0;i<17;i++){
  const t=i/8-1,q=bridge(t);
  m.box(shift(q,0,-.041),[.118,.097,.526],i%2?'b59669':'a68659',STONE,.244);
  for(const s of sides){
   m.box(shift(q,0,.017,s*.258),[.121,.064,.039],gold,METAL,.244);
   if(i%4===0)line(m,shift(q,0,-.36,s*.221),shift(q,0,.077,s*.221),.049,brass);
  }
 }
 for(const s of sides){
  const p=shift(bridge(.683*s),0,0,-.214);
  spire(m,p,.119,s===1?.593:.76,wine);
  pennant(m,shift(p,.16*s),s===1?.483:.65);
 }
 home(m,shift(bridge(-.92),-.027,0,-.414),.381,.389,.274,red,.323);
 // The three rescue lanterns above the landing.
 const ferry=places.ferry;
 plinth(m,ferry,.851,.852,.229);
 for(let i=0;i<7;i++)m.box(shift(ferry,-.52-i*.083,-.028,.244),[.081,.087,.33],i%2?copper:umber,WOOD);
 for(let i=-1;i<=1;i++){
  const p=shift(ferry,.353*i,.004,-.11+.185*i*i),h=i===0?.838:.597;
  torch(m,p,.103,h);
  light(shift(p,0,h+.108),'ff9425',.393,.816);
 }
 skiff(m,shift(ferry,-.985,-.197,-.32),.863,-.933);
 // Salt Archive. A domed rotunda with a columned porch.
 const archive=places.archive;
 plinth(m,archive,1.498,1.07,.389);
 hall(m,shift(archive,0,0,-.105),1.169,.677,.386);
 m.lathe(shift(archive,0,.406,-.105),[[0,.356],[.13,.321],[.175,.354]],i=>i?gold:linen,METAL,14);
 cupola(m,shift(archive,0,.572,-.105),.381,.571,teal);
 for(let i=-2;i<=2;i++){
  const p=shift(archive,.219*i,0,.374);
  m.rod(p,shift(p,0,.359),.041,.033,ivory,STONE,7);
  m.rod(shift(p,0,.315),shift(p,0,.349),.061,.061,gold,METAL,7);
 }
 m.box(shift(archive,0,.394,.364),[1.09,.088,.193],'cfa66e',STONE);
 m.tri(shift(archive,-.561,.419,.483),shift(archive,.561,.419,.483),shift(archive,0,.622,.483),brass,METAL);
 m.tri(shift(archive,-.39,.442,.491),shift(archive,.39,.442,.491),shift(archive,0,.591,.491),blue,METAL);
 stair(m,shift(archive,0,0,.536),.631,6,.053,.066);
 for(const s of sides)spire(m,shift(archive,s*.588,0,-.25),.113,.825,teal);
 light(shift(archive,0,.261,.47),'ffb551',.517,.337);
 const kiln=places.kiln;
 plinth(m,kiln,1.42,.97,.389);
 for(let i=0;i<3;i++){
  const p=shift(kiln,(i-1)*.434,i===1?.101:0,i===1?-.22:.036),h=i===1?.941:.682;
  m.lathe(p,[[0,.211],[.208,.227],[.259,.201],[.447,.127],[h-.141,.079],[h-.094,.098],[h-.028,.098],[h,.079]],
    (j,k)=>j===1||j===4?gold:j===6?amber:k%2?'9a351a':copper,STONE,9);
  m.oval(shift(p,0,.137,.203),[.086,.126,.041],amber,GLOW,7,4);
  light(shift(p,0,.155,.235),'ff4d0b',.451,.83);
 }
 stair(m,shift(kiln,0,0,.481),.643,6,.067,.077);
 const gate=places.gate;
 m.box(shift(gate,0,-.343),[1.375,.683,.407],azure,STONE);
 m.box(gate,[1.403,.132,.409],brass,METAL);
 for(const s of sides){
  const q=shift(gate,s*.571,-.313);
  spire(m,q,.232,1.257,blue);
  pennant(m,shift(q,s*.208,0,.002),.979);
 }
 const wheel=shift(gate,0,.127,.258);
 for(const w of [.274,.291,.357])m.tube(series(24,t=>polar(wheel,t*TAU,w)),.018,gold,METAL,5);
 for(let i=0;i<10;i++)line(m,wheel,polar(wheel,TAU*i/10,.337),.014,gilt);
 m.oval(wheel,[.109,.109,.064],gold,METAL);
 const bell=places.bell;
 plinth(m,bell,1.791,1.127,.534);
 hall(m,shift(bell,0,0,-.107),1.297,.73,.573,azure);
 cupola(m,shift(bell,0,.618,-.134),.449,.852,gold);
 for(const s of sides){
  spire(m,shift(bell,s*.663,0,-.232),.213,1.294,wine);
  spire(m,shift(bell,s*.432,0,.221),.141,.932,blue);
  pennant(m,shift(bell,s*.794,0,.419),.579);
 }
 arch(m,shift(bell,0,0,.334),.445,.658,.218);
 const opening=shift(bell,0,.435,.387);
 m.lathe(opening,[[-.215,.153],[-.188,.147],[-.136,.119],[.007,.095],[.066,.037]],j=>j===1?brass:gold,METAL,11);
 m.rod(shift(opening,0,-.069),shift(opening,0,-.263),.018,.027,gilt,METAL);
 stair(m,shift(bell,0,0,.57),.824,6,.074,.088);
 light(shift(opening,0,-.096,.116),'ffac37',.55,.65);
}
// The map's warm lights and mist share one translucent ink layer. All
// wind, furnace plumes and reflections use the same playback clock.
function atmosphere(parent){
 const stride=11,buf=new T.InterleavedBuffer(new Float32Array(256*6*stride),stride);
 buf.setUsage(T.DynamicDrawUsage);
 const g=new T.BufferGeometry();
 for(const [name,n,k] of [['position',3,0],['radius',2,3],['pigment',4,5],['uv',2,9]]){
  g.setAttribute(name,new T.InterleavedBufferAttribute(buf,n,k));
 }
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`
   attribute vec2 radius;attribute vec4 pigment;varying vec4 col;varying vec2 v;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    p.xy+=radius*uv;p.z+=radius.y*.25;v=uv;col=pigment;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec4 col;varying vec2 v;
   void main(){
    float f=max(0.,1.-dot(v,v));float a=f*f*col.a;
    gl_FragColor=vec4(col.rgb*abs(a),max(0.,a));
   }`
 });
 const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;mesh.renderOrder=10;mesh.name='Forge smoke · valley lights';
 parent.add(mesh);
 const raw=buf.array,uv=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
 let i=0;
 function dab([x,y,z],w,h,color,a){
  const [r,g,b]=rgb(color);
  for(const [u,v] of uv){
   raw[i++]=x;raw[i++]=y;raw[i++]=z;raw[i++]=w;raw[i++]=h;
   raw[i++]=r;raw[i++]=g;raw[i++]=b;raw[i++]=a;raw[i++]=u;raw[i++]=v;
  }
 }
 function paint(t,lights,ribbon){
  for(const [j,{p,c,size,alpha}] of lights.entries()){
   const power=alpha*(.94+.08*cos(t*4.34+j));
   dab(p,size*1.41,size*1.16,c,-.383*power);
   dab(p,size*.53,size*.489,'ffb823',-.683*power);
   dab(p,size*.143,size*.171,'ffe99a',-power);
  }
  for(const s of [-1,0,1]){
   const p=shift(places.kiln,s*.434,s===0?1.13:.77,s===0?-.22:.037);
   for(let j=0;j<12;j++){
    const v=(j/12+t*(.412+.03*s)+.26*(1+s))%1;
    const q=shift(p,.29*v*v+.044*sin(7*v+s+t*2.39),v*(s?.783:.995),-.169*v);
    dab(q,.079+.196*v,.141+.124*v,'a68275',.39*(1-v));
   }
  }
  for(const [x,y,z] of [[-5.267,.941,-2.61],[-3.97,.819,-2.741],[-.354,.793,-3.536],[3.745,.741,-2.948],[5.792,.671,3.396]]){
   for(let j=0;j<4;j++){
    const q=[x+.634*cos(j)+.21*sin(t*.47+x),y+.069*sin(j+x),z+.29*cos(j*2.2)];
    dab(q,1.119,.174+.039*sin(j*4),'b9cada',.167);
   }
  }
  for(let j=0;j<4;j++){
   const k=((j/4+t*.024)%1)*(ribbon.length-1);
   const p=shift(lerp(ribbon[Math.floor(k)],ribbon[Math.ceil(k)],k%1),0,.072);
   dab(p,.296,.206,'ff961c',-.474);
   dab(p,.147,.039,'ffe24b',-.981);
   dab(p,.037,.134,'ffe883',-.977);
  }
  g.setDrawRange(0,i/stride);buf.clearUpdateRanges();buf.addUpdateRange(0,i);buf.needsUpdate=true;
  i=0;
 }
 return paint;
}
function maple(m,r,p,h){
 const v=shift(p,0,h*.593);
 m.tube([p,shift(p,-.054*h,.33*h),v,shift(v,.106*h,.339*h)],
  [.057*h,.047*h,.026*h,.007*h],umber,WOOD,5);
 for(let i=0;i<9;i++){
  const a=i*2.397,q=arc(v,a,(i%3===0?.139:.319)*h,h*(.268-.036*i));
  line(m,shift(v,0,-.183*h),q,.019*h,umber,WOOD);
  const c=r.pick(['dd4014','af2310','d63612','f35a10','ef721b']);
  m.oval(q,[.197*h,.152*h,.172*h],j=>j<1?tint(c,.73):j<2?c:tint(c,1.109),LEAF,6,3,.125);
  for(let k=0;k<8;k++){
   const b=r(0,TAU),u=arc(q,b,h*.151,r(-.091,.082)*h);
   m.tri(u,arc(u,b-.883,.09*h),arc(u,b+.16,.118*h,-.117*h),r.pick([c,'fb6a09','c02d10']),LEAF);
  }
 }
}
function outlands(m,r,light){
 // A few hand-placed sentinels set the scale for the cypress groves.
 for(const [x,z,h] of [[-6.257,2.964,.969],[-5.976,3.35,.472],[-4.645,2.628,.489],[-5.857,-.137,.573],
  [-3.721,.46,.437],[-2.279,.749,.611],[-1.85,.739,.399],[.282,-.719,.511],[1.566,.83,.68],
  [2.019,.992,.429],[2.329,2.607,.652],[4.356,3.014,.65],[4.758,2.939,.369],[.913,3.41,.462],
  [5.948,-.389,.623],[-.937,-2.874,.479],[3.289,-2.287,.669]]){
  maple(m,r,[x,max(.09,height(x,z)-.024),z],h);
 }
 for(const [x,z,w,c] of [[-3.082,.302,.227,teal],[-2.765,.366,.269,red],
  [1.764,3.443,.269,red],[1.411,3.334,.22,wine],[5.371,1.624,.216,wine],[5.773,.369,.27,red],
  [-5.47,-.415,.27,blue],[-.51,-2.925,.182,teal],[-4.382,3.291,.253,wine]]){
  const y=height(x,z)-.046;
  home(m,[x,y,z],w,w*.93,w*.787,c,r(-.57,.57));
  light([x,y+.141,z+.126],'ffa753',.173,.462);
 }
 for(let i=0;i<202;i++){
  const x=r(-7.277,7.254),z=r(-4.659,4.604);
  if(height(x,z)>-.117||Math.hypot(x-5.931,z+3.205)<1.17)continue;
  const w=r(.045,.127),v=r(0,.026),q=[x,.012,z],a=shift(q,w*.474,0,v);
  m.tri(q,shift(a,0,0,.013),shift(q,w),r.pick(['527875','ae985c','235457']),GLAZE);
  if(i%4===0)m.tri(shift(q,.013,0,.036),shift(a,0,0,.047),shift(q,w,.002,.033),'42716d',GLAZE);
 }
 skiff(m,[-4.021,.018,1.433],.87,-1.014);
 skiff(m,[3.083,.019,-1.522],.693,1.127);
 skiff(m,[-2.562,.021,3.047],.69,.99,false);
 skiff(m,[-.624,.017,2.287],.695,-1.014,false);
 skiff(m,[-1.873,.011,4.057],.83,1.197,false);
 // Winding, paired blue-and-gold lines on the shoals recall the stylised
 // river strata under the miniature of the eastern shrine.
 for(const [a,b,z,amp] of [[-6.652,-5.143,1.621,.093],[-3.069,-.562,1.635,.142],
   [.705,2.067,1.655,.115],[1.916,3.54,-1.691,.158],[5.15,6.918,-1.818,.103]]){
  for(let j=0;j<3;j++){
   const points=series(37,t=>[a+(b-a)*t,.021,z+amp*sin(t*4.577)+.036*sin(t*14.36)+j*.086]);
   const other=points.map((p,i)=>shift(p,0,.001,.017*Math.sin(PI*i/36)));
   m.join(points,other,j===1?'c69a50':'4d8c8d',GLAZE,false);
  }
 }
}
function details(m,r,light){
 const f=places.glassfen;
 const court=shift(f,0,.013,.103);
 m.ring(court,.148,.204,gold,METAL,18);
 m.ring(court,.021,.148,teal,METAL,18);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  m.tri(arc(court,a-.203,.067,.006),arc(court,a+.203,.067,.006),arc(court,a,.169,.012),gilt,METAL);
 }
 for(const s of sides){
  const start=shift(places.town,s*.854,.58,.151);
  const cord=series(13,t=>shift(start,-s*t*.742,.159*t-.141*sin(t*PI),-.382*t));
  m.tube(cord,.008,gold,METAL,4);
  for(let j=1;j<12;j+=2){
   m.tri(cord[j],cord[j+1],shift(cord[j+1],0,-.106),j%4===1?red:ivory,LEAF);
  }
  const b=shift(places.ford,.5*s,-.073,-.097*s+.233);
  m.rod(b,shift(b,0,.326),.046,.029,brass,METAL,7);
  m.oval(shift(b,0,.35),[.047,.063,.046],lamp,GLOW,7,3);
  light(shift(b,0,.378),'ff9421',.305,.635);
 }
 const ferry=places.ferry;
 for(let i=0;i<5;i++){
  const q=shift(ferry,.311+i*.083,-.031,.252);
  m.box(q,[.081,.087,.33],i%2?copper:umber,WOOD);
 }
 home(m,shift(ferry,.31,0,-.348),.286,.347,.27,teal,.398);
 const gate=places.gate;
 // The two falling curtains sit behind the brass sluice.
 for(let i=0;i<12;i++){
  const x=i*.068-.365,throat=shift(gate,x,-.036,.218);
  const spline=series(8,v=>shift(throat,.028*sin(v*4+i),-.624*v*v,.407*v));
  const other=spline.map((q,j)=>shift(q,.077,0,.015*sin(i+j)));
  m.join(spline,other,i%3?'78bbca':'b0e9ce',FOAM,false);
  const end=spline.at(-1);
  m.oval(shift(end,0,.034,r(.004,.072)),[.097,.045,.089],i%2?'98e0cc':'8ec9d1',FOAM,6,3);
 }
 for(const s of sides){
  const p=shift(gate,s*.563,.167,.218);
  m.box(p,[.149,.237,.024],wine,CLOTH);
  m.tri(shift(p,-.071,-.116,.01),shift(p,.071,-.116,.01),shift(p,0,-.218,.014),red,CLOTH);
  m.oval(p,[.026,.039,.037],lamp,GLOW,7,3);
  light(shift(p,0,.012,.048),'ff9e1d',.487,.776);
  for(let i=0;i<4;i++){
   const p=shift(places.bell,s*(.949+i*.097),-.24,-.343+i*.154);
   const h=i===1?.519:.261+i*.039;
   m.rod(shift(p,0,-.182),shift(p,0,h),.064,.053,'af9374',STONE,7);
   m.rod(shift(p,0,h-.06),shift(p,0,h),.085,.087,brass,METAL,7);
  }
 }
 const b=places.bell;
 for(let i=0;i<3;i++){
  const p=shift(b,(i-1)*.321,.426,.018);
  cupola(m,p,.177,i===1?.661:.488,blue);
 }
 // Fractured glazing set into each of the basilica's side chapels.
 for(const s of sides){
  const p=shift(b,s*.692,.231,.297);
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   m.tri(polar(p,a,.048),polar(p,a+.296,.15),polar(p,a+.462,.048),i%2?'ef6021':'30c3d5',GLOW);
  }
  m.tube(series(22,t=>polar(p,t*TAU,.158)),.018,gilt,METAL,5);
  light(shift(p,0,0,.043),'ffa945',.328,.487);
 }
 for(let i=0;i<3;i++){
  const p=shift(places.kiln,(i-1)*.434,i===1?1.044:.68,i===1?-.22:.036);
  m.lathe(p,[[0,.079],[.026,.074],[.037,.053]],j=>j===0?amber:lamp,GLOW,9);
  for(let k=0;k<4;k++){
   const a=shift(p,0,-.18-k*.089),w=.101+k*.019;
   m.rod(a,shift(a,0,.029),w,w,teal,METAL,9,false);
  }
  light(shift(p,0,.045),'ff621a',.356,.982);
 }
}

function wild(m,r){
 for(const [x,z,h,w] of [[-5.176,-3.036,1.836,1.187],[-6.153,-2.794,1.063,.889],[-4.447,-2.782,1.325,.87],[-5.37,-2.149,1.029,1.067],[-6.208,-1.575,.722,.814],[-3.784,-3.469,.823,.691],[-.581,-3.687,.897,.597],[.329,-3.73,.737,.611],[3.484,-3.069,1.064,.99],[5.691,2.677,.842,.621],[5.573,3.396,.529,.703],[-6.524,2.991,.529,.584]]){
  range(m,r,x,z,h,w,h>.743);
 }
 for(let i=0;i<1060;i++){
  const x=r(-7.12,7.12),z=r(-4.39,4.387),y=height(x,z);
  if(y<.103||Object.values(places).some(([a,,b])=>Math.hypot((x-a)*.824,z-b)<.899))continue;
  if(road.some(([a,,b])=>(x-a)**2+(z-b)**2<.069))continue;
  const h=r(.228,.529),p=[x,y-.032,z],c=r.pick(['1f4435','184545','49552a','213d39','285137','3d603e','738833']);
  // Three folded whorls have the same silhouette as a lathed tree from
  // above, with no hidden caps or internal rings in the terrain batch.
  const skew=sin(x*22.2+z*13.53);
  for(let j=0;j<3;j++){
   const radius=h*(.288-j*.054),y=j*.212*h,top=shift(p,0,h*(.612+.194*j));
   const shade=tint(c,.882+.245*j);
   for(let k=0;k<5;k++){
    const a=TAU*k/5+j*.423+skew;
    m.tri(arc(p,a,radius,y),arc(p,a+TAU/5,radius,y),top,shade,STONE);
   }
  }
 }
}
export function buildAtlas(art){
 const m=new Forge(),r=rng(5936),lights=[];
 const light=(p,c,size,alpha)=>lights.push({p,c,size,alpha});
 gild(art.hidden||art.actors,art);
 land(m,r);frame(m);rose(m);scrollwork(m);aureole(m);
 const ribbon=causeway(m);
 wild(m,r);landmarks(m,r,light);outlands(m,r,light);details(m,r,light);
 const paint=atmosphere(art.hidden||art.actors);
 const base=m.bake(art.solids,art.paint);
 base.name='Act I · The Flood Ledger';
 const anchors=Object.fromEntries(Object.entries(places).map(([id,p])=>[id,shift(p,0,.052,.588)]));
 const view={look:[0,.251,0],span:16.5,yaw:0,pitch:.85};
 const ship=group(art.actors),hull=new Forge();
 skiff(hull,zero,1.35,.76);hull.bake(ship,art.paint);
 function tick(time,view,reduce){
  const t=reduce?2.36:time;
  if(art.u){
   art.u.flame.value.set(-5.011,.983,3.319);art.u.beacon.value=.677+.078*sin(t*4.07);
   art.u.spell.value.set(2.324,1.796,-2.856);art.u.energy.value.set(.373,.163,.051);
  }
  paint(t,lights,ribbon);
  ship.position.set(6.42+.128*sin(t*.4),.026+.013*sin(t*2.7),1.492+.34*cos(t*.307));
  ship.rotation.set(.037*sin(t),.19*sin(t*.61),.086*cos(2*t));
 }
 tick(0,view,false);
 return {tick,anchors,view};
}
