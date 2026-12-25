import * as T from '../../shrine/vendor/three.module.min.js';
import {Forge,group,rng,add,sub,mul,lerp,shift,arc,unit,cross,front,tint,blend,
  sin,cos,TAU,PI,mix,clamp,smooth,WOOD,LEAF,CLOTH,METAL} from '../../shrine/forge.mjs';
import {leaf} from '../../shrine/garden.mjs';
import {cell,cells,reeds} from './board.mjs';

export const willowSeat=Object.freeze([-4.82,1.24,-.79]);
const scarlet=['c02b16','a71b14','ed4616','bc1d0e','d8320a','882017','f66416','8d1c14','ce390f'];
const gilding=['dc8032','ffbd49','cb601f','ff8724'];
const bark=['41272a','332329','582c22','3e2221','4a291e'];

// The knot below the fork is the common origin of four limbs. Each row is
// a sequence of offsets from the root with the radius at that growth ring.
const limbs=[
 [[0,-.21,0,.307],[.04,.119,.021,.259],[-.016,.356,.072,.237],[-.245,.782,.074,.214],
  [-.266,1.086,.034,.206],[-.107,1.402,.021,.189],[-.132,1.725,.065,.185],
  [-.467,2.088,.041,.138],[-.521,2.517,-.082,.106],[-.329,2.803,-.236,.079],
  [-.316,3.193,-.263,.059],[.078,3.525,-.427,.043],[.481,3.823,-.532,.021],[.896,3.93,-.643,.006]],
 [[-.143,1.676,.055,.149],[.261,1.978,.024,.126],[.671,2.027,-.001,.103],[.931,2.21,.006,.094],
  [1.223,2.45,.031,.072],[1.661,2.52,.092,.05],[1.975,2.71,.053,.025],[2.358,2.823,.112,.006]],
 [[-.436,2.089,.041,.106],[-.94,2.214,-.036,.092],[-1.218,2.474,-.04,.066],
  [-1.62,2.646,.167,.037],[-2.051,2.531,.319,.006]],
 [[-.503,2.432,-.031,.126],[-.979,2.976,.037,.081],[-1.313,3.047,.139,.058],
  [-1.614,3.341,.209,.029],[-1.991,3.43,.327,.005]],
 [[-.318,2.935,-.249,.106],[.293,3.097,-.431,.079],[.702,3.36,-.488,.058],
  [1.066,3.398,-.717,.045],[1.581,3.632,-.748,.018],[1.905,3.847,-.739,.004]],
 [[.715,2.072,.022,.079],[.829,2.466,.331,.059],[1.101,2.872,.584,.039],
  [1.318,3.079,.956,.023],[1.717,3.184,1.053,.005]],
 [[-.453,2.164,.041,.101],[-.506,2.672,.376,.071],[-.282,2.913,.586,.051],
  [-.029,3.211,.833,.027],[.251,3.337,1.133,.004]],
 [[-.237,1.201,.047,.085],[-.61,1.505,-.279,.069],[-.808,1.472,-.633,.04],
  [-1.121,1.816,-.867,.019],[-1.51,1.916,-1.035,.004]],
 [[-.269,3.16,-.263,.063],[-.646,3.594,-.181,.041],[-.686,3.9,.004,.023],
  [-1.219,4.102,.073,.004]],
 [[-.476,2.296,.014,.078],[-.729,2.761,-.596,.058],[-.693,2.965,-.939,.044],
  [-.42,3.3,-1.204,.02],[.2,3.519,-1.481,.004]],
 [[.944,2.196,.006,.077],[1.231,2.401,-.391,.044],[1.459,2.817,-.591,.032],
  [1.711,3.003,-.91,.013],[1.916,3.007,-1.34,.005]]
];

function branch(m,r,path,widths,carving){
 m.tube(path,widths,r.pick(bark),WOOD,carving>4?9:6,true);
 // Follow the rings around each bend with narrow ochre incisions.
 for(let i=0;i<carving;i++){
  const light=i%3===0;
  const line=path.map((p,j)=>{
   const along=unit(sub(path[Math.min(j+1,path.length-1)],path[Math.max(0,j-1)]));
   const a=unit(cross(along,front)),b=cross(along,a);
   const phi=(i+.153)*TAU/carving+.17*j+.226*sin(.813*j);
   return add(p,mul(add(mul(a,sin(phi)),mul(b,cos(phi))),widths[j]*.973));
  });
  const col=light?i===0?'d58b39':'925127':i%2?'281919':'76412b';
  m.tube(line,widths.map(w=>w*(light?.041:.076)),col,light?METAL:WOOD,3);
 }
}

// Carry the brush around the trunk, following its bends instead of
// projecting straight wood grain over each fork. Rings share normals.
function paintedBranch(m,r,path,widths,carving){
 const count=carving>4?16:9,c=r.pick(bark);
 const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
 const smoothed=curve.getPoints(2*(path.length-1)).map(p=>p.toArray());
 let across,last,distance=0;
 for(let j=0;j<smoothed.length;j++){
  const p=smoothed[j],w=j%2?mix(widths[(j-1)/2],widths[(j+1)/2],.5):widths[j/2];
  if(j)distance+=Math.hypot(...sub(p,smoothed[j-1]));
  const along=unit(sub(smoothed[Math.min(smoothed.length-1,j+1)],smoothed[Math.max(0,j-1)]));
  const other=unit(cross(along,across??front));
  across=cross(other,along);
  const ring=[];
  for(let i=0;i<=count;i++){
   const u=i/count,phi=u*TAU;
   const n=add(mul(across,sin(phi)),mul(other,cos(phi)));
   const swell=1+.066*sin(5*phi+.58*distance)+.041*cos(3*phi-1.76*distance);
   ring.push({p:add(p,mul(n,w*swell)),n,uv:[u,distance]});
   if(j&&i){
    const a=ring[i-1],b=ring[i],d=last[i-1],e=last[i];
    m.quad(a.p,b.p,e.p,d.p,c,WOOD,[a.n,b.n,e.n,d.n],[a.uv,b.uv,e.uv,d.uv]);
   }
  }
  last=ring;
 }
}

// A curved pull of the brush. The two edges round out under pressure,
// then lift at different rates. The crease follows the bend of the leaf.
function blade(m,p,tip,w,angle,bow,c,kind=LEAF){
 const dir=unit(sub(tip,p));
 const side=unit(cross(dir,Math.abs(dir[2])>.8?[0,1,0]:front));
 const axis=add(mul(side,cos(angle)),mul(cross(dir,side),sin(angle)));
 const n=cross(axis,dir);
 let previous;
 for(const [t,width] of [[0,.095],[.16,.824],[.38,1],[.666,.725],[.879,.332],[1,.012]]){
  const middle=add(lerp(p,tip,t),mul(bow,t*(1-t)*4));
  const offset=mul(axis,width*w);
  const row=[-1,1].map(s=>[add(middle,mul(offset,s)),n,tint(c,1+s*.071),kind,[s,t]]);
  if(previous){
   m.v(...previous[0]);m.v(...previous[1]);m.v(...row[1]);
   m.v(...previous[0]);m.v(...row[1]);m.v(...row[0]);
  }
  previous=row;
 }
}

// A long terminal spray with a slender leading twig, paired lanceolate
// leaves, a central crease and an occasional fleck of exposed gold.
function frond(m,r,origin,azimuth,reach,length,shade,painted){
 const phase=r(0,TAU),bend=r(-.097,.125),a=r(.045,.176);
 const path=Array.from({length:8},(_,i)=>{
  const k=i/7;
  const p=arc(origin,azimuth+bend*k,reach*(1-Math.exp(-4.65*k)),a*sin(PI*k)-length*k*k);
  return shift(p,.173*k*k+.026*sin(phase+11*k)*k,.011*sin(phase+7*k)*k,.022*k*cos(13*k+phase));
 });
 const twig=r.pick(['9c4b26','7a3d22','4e291c']);
 const widths=[.015,.013,.01,.009,.007,.006,.004,.002];
 m.tube(path,painted?widths.map(w=>w*.68):widths,twig,WOOD,3);
 const hue=r.pick(scarlet),n=Math.floor(r(11,18));
 const glow=painted?sin(origin[0]*4.22+origin[1]*3.35+origin[2]*3.26+phase*.39):0;
 for(let i=0;i<n;i++){
  const k=(i+r(.074,.608))/n,j=Math.floor(k*7);
  const p=lerp(path[j],path[j+1],k*7-j),side=i%2?1:-1;
  const span=r(.213,.425)*(.81+.239*length);
  const tip=shift(arc(p,azimuth+side*r(.674,1.547),r(.077,.236)*(1-.551*k),-span*(.667+.429*k)),
   r(.021,.148),0,r(-.043,.043));
  const size=r(.032,.077)*(1-.325*k);
  const c=tint(i%3?hue:r.pick(scarlet),shade*(1.12-.239*k)*r(.856,1.097));
  const tilt=r(-1.51,1.51),glint=r()<.213?r.pick(gilding):null;
  if(painted){
   // Group each pair under one colour, with a few ochre tips in the
   // sun. Keep the original seed sequence and silhouette of the canopy.
   if(i%4>1)continue;
   const end=shift(tip,.062*k,-.133+.048*k,.025*side);
   const bow=arc([0,0,0],azimuth+side*.67,.063+.047*k,.049*(1-k));
   const wash=blend(tint(hue,shade),c,.43);
   const tone=glow>0?blend(wash,'ff922c',.78*smooth(.52,1,glow)):blend(wash,'731e3a',-.58*glow);
   blade(m,p,end,size*.98,tilt*.8,bow,glint?blend(tone,glint,.27):tone);
  }else{
   leaf(m,p,tip,size,tilt,c,LEAF);
  }
  if(!painted&&glint){
   const spine=lerp(p,tip,.45);
   m.tri(p,shift(spine,-.009,.014,.014),tip,glint,LEAF);
  }
 }
}
export function willow(m,painted){
 const r=rng(4390723),pt=(x,y,z)=>shift(willowSeat,x,y,z);
 const bough=painted?paintedBranch:branch;
 for(let i=0;i<10;i++){
  const a=i*TAU/10;
  const end=r(.462,.689);
  bough(m,r,[pt(.039,.521,.02),arc(willowSeat,a,.229,.167),arc(willowSeat,a+.142,.361,.057),
   arc(willowSeat,a-.153,end,-.015),arc(willowSeat,a-.209,end*.996,-.253)],
   [.126,.119,.088,.05,.009],3);
 }
 for(const [index,row] of limbs.entries()){
  const curve=new T.CatmullRomCurve3(row.map(([x,y,z])=>new T.Vector3(...pt(x,y,z))));
  const path=curve.getPoints(2*(row.length-1)).map(p=>p.toArray());
  const radii=path.map((_,i)=>i%2?(row[(i-1)/2][3]+row[(i+1)/2][3])*.5:row[i/2][3]);
  bough(m,r,path,radii,index===0?10:index<5?5:3);
  const bias=index===7?.794:index===5?1.077:1;
  const west=[2,3,7,8].includes(index);
  const n=index===1?10:7;
  for(let j=0;j<n;j++){
   const k=(j+r(.18,.83))/n;
   const source=curve.getPoint((index===0?.73:.332)+k*(index===0?.27:.668)).toArray();
   const a=(west?-1:1)*PI*.5+r(-1.362,1.391);
   const bent=arc(source,a,r(.129,.312),r(.053,.184));
   const end=arc(bent,a+r(-.717,.717),r(.132,.313),r(-.128,.175));
   m.tube([source,bent,end],[.029,.015,.006],r.pick(bark),WOOD,4);
   const length=r(.455,1.116)*bias;
   frond(m,r,end,a,r(.192,.525),length,r(.87,1.193),painted);
   frond(m,r,bent,a+r(-1.34,1.41),r(.14,.437),length*r(.657,1.294),r(.76,1.036),painted);
   if(j%2===0)frond(m,r,end,a+r(-1.31,1.093),r(.065,.223),length*.741,r(.798,1.031),painted);
  }
 }
 // Pale old growth curls away from the bark around scars on the trunk.
 for(const [x,y,z,scale] of [[-.121,.626,.256,.078],[-.261,1.05,.224,.069],[-.116,1.54,.188,.053]]){
  const p=pt(x,y,z);
  m.oval(p,[scale*.724,scale*1.52,scale*.328],'49251b',WOOD,7,5,.296);
  const coil=Array.from({length:18},(_,i)=>{
   const a=i*.662,d=scale*(.18+i*.0331);
   return shift(p,cos(a)*d,.179*d+1.81*d*sin(a),.33*scale);
  });
  m.tube(coil,.0065,'a96d30',METAL,3);
 }
 // Looser fronds catch the light between the silhouetted upper branches.
 for(const i of [0,3,4,5,6,8,9]){
  const row=limbs[i],base=row.at(-2);
  const p=pt(...base);
  for(const s of [-1,1]){
   const top=shift(p,s*r(.079,.194),r(.082,.235),r(-.134,.148));
   m.rod(p,top,.019,.009,r.pick(bark),WOOD,4,false);
   frond(m,r,top,s*.893,r(.251,.63),r(.442,.844),r(1.002,1.247),painted);
  }
 }
}

// Lichen, ivy and thin stalks use the same local leaf construction as
// the crown. The reed beds deliberately preserve each square's centre.
function understory(m,painted){
 const r=rng(613582);
 for(const id of reeds){
  const c=cell(id);
  for(const s of [-1,1]){
   const base=shift(c.p,s*.361,.012,-.303);
   for(let j=0;j<21;j++){
    const a=TAU*j/21,p=arc(base,a,r(.013,.113)),h=r(.137,.429)*(id==='B6'?.68:1);
    const top=arc(p,a,h*.253,h);
    const bend=arc(p,a,h*.049,h*.62);
    const yellow=r()<.399;
    const c=yellow?'c5903e':r.pick(['506936','77773b','547363','816b27']);
    if(painted){
     const lean=shift(top,.041*sin(3*a)+.028,0,.033*cos(2*a));
     const bow=arc([-.026,0,0],a,-h*.103,.017);
     blade(m,p,lean,.019+.004*sin(a*5),sin(a)*.96,bow,blend(c,yellow?'f2bf68':'426e69',.42),CLOTH);
    }else{
     m.tri(shift(p,-.021),shift(p,.021),top,c,CLOTH);
     m.tri(shift(p,0,0,-.013),bend,top,tint(c,.673),CLOTH);
    }
    if(j%4===0){
     m.rod(p,top,.007,.004,'9a782e',CLOTH,3,false);
     m.rod(top,shift(top,0,.081,.008),.018,.012,'8c4226',CLOTH,5);
    }
   }
  }
 }
 for(const [x,y,z,drop,count,spacing] of [[-2.182,1.235,.501,.719,6,.067],[-1.103,1.235,-.498,.9,11,.073],[3.162,2.,-.498,1.58,6,.043]]){
  for(let i=0;i<count;i++){
   const a=[x+(i-(count-1)*.5)*spacing,y,z+r(.013,.079)];
   const fall=.31+.654*Math.abs(sin(i*.346+x*.884));
   const n=Math.floor(r(6,13)),d=drop*fall*r(.49,1.1),path=[];
   for(let j=0;j<=n;j++){
    const k=j/n,p=shift(a,(.087*sin(6.78*k+i)+.081*sin(i))*k,-d*k,.029*sin(PI*k));
    path.push(p);
    for(const s of [-1,1]){
     const size=r(.037,.113)*(1-.29*k);
     const tip=shift(p,size*s,-size*r(.879,1.41),r(.013,.047));
     const c=r()<.07?'e39d47':r.pick(scarlet);
     const tilt=r(-1.26,1.26),hue=tint(c,.994-.216*k);
     if(painted)blade(m,p,tip,size*.366,tilt,[s*size*.14,size*.23,.009],hue);
     else leaf(m,p,tip,size*.47,tilt,hue,LEAF);
    }
   }
   m.tube(path,.006,'69462a',WOOD,3);
   for(let j=0;j<4;j++){
    const start=shift(a,r(-.057,.069),.014,-.096);
    leaf(m,start,arc(start,r(-.97,.97),r(.073,.166),r(-.057,.021)),r(.03,.068),r(-1,1),r.pick(scarlet),LEAF);
   }
  }
 }
 for(const c of cells){
  if(['water','bridge','court','rune','beacon'].includes(c.kind))continue;
  const count=c.x<-2&&c.z<1.6?29:c.z<0?5:3;
  for(let i=0;i<count;i++){
   const x=r(-.454,.454),z=r(-.458,.453);
   if(Math.abs(x)<.237&&Math.abs(z)<.265)continue;
   const p=shift(c.p,x,.012,z),a=r(0,TAU),w=r(.022,.061);
   const p1=arc(p,a,-w,.006),p2=arc(p,a,w*1.374,.012);
   const hue=r.pick(scarlet);
   m.tri(p1,p2,arc(p,a+1.57,w*.613,.006),hue,CLOTH);
   m.tri(p2,p1,arc(p,a-1.57,w*.569,.021),tint(hue,1.233),CLOTH);
  }
 }
}

const vertexShader=`
attribute float surface;
attribute vec3 pigment;
uniform mat4 sunMatrix;
uniform float windTime,reflection,closeView;
uniform vec3 focus;
uniform vec4 protect[6];
varying float kind,cover;
varying vec3 world,colour,normalWorld,ray;
#ifdef DUSK
varying vec2 stroke;
varying vec3 still;
#endif
void main(){
 kind=surface;colour=pigment;
 #ifdef DUSK
 stroke=uv;still=position;
 #endif
 vec3 q=position;
 float t=windTime;
 float w=.793*sin(t*1.16+q.z*.746)+.387*cos(t*2.174+q.x*.673);
 float k=smoothstep(2.07,5.63,q.y);
 if(abs(kind-2.)<.1){
  float flutter=.033*sin(q.x*4.+q.z*3.86+t*2.973+1.81*q.y);
  q.x+=k*(.083*w+flutter);
  q.y+=k*.041*cos(q.y*3.238+t*1.332+q.x);
  q.z+=k*(.033*w-.418*flutter);
 }else{
  q.x+=k*.051*w;
  q.z+=k*.013*w;
 }
 world=(modelMatrix*vec4(q,1.)).xyz;
 normalWorld=normalize(mat3(modelMatrix)*normal);
 ray=(sunMatrix*vec4(world+normalWorld*.003,1.)).xyz*.5+.5;
 cover=1.;
 if(reflection<.5){
  // Project the silhouettes onto the sightline. Only leaves and wood
  // actually between a combatant and the eye lose their ink.
  for(int i=0;i<6;i++){
   vec3 gap=mat3(viewMatrix)*(world-protect[i].xyz);
   float screen=length(gap.xy*vec2(1.48,.834));
   float overlap=1.-smoothstep(.891,1.412,screen);
   cover=min(cover,1.-overlap*protect[i].w*smoothstep(.04,.31,gap.z));
  }
  vec3 center=mat3(viewMatrix)*(world-focus);
  float veil=(1.-smoothstep(.573,1.762,length(center.xy)))*smoothstep(.19,.89,center.z);
  cover=min(cover,1.-veil*closeView);
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const fragmentShader=`
uniform sampler2D grain,shadowInk;
uniform vec3 energy,spell,sun,eye;
uniform float reflection,sea;
varying float kind,cover;
varying vec3 world,colour,normalWorld,ray;
#ifdef DUSK
uniform sampler2D gouache;
varying vec2 stroke;
varying vec3 still;
#endif
void main(){
 if(reflection>.5&&world.y<sea-.012)discard;
 float gap=fract(52.982*.999*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(cover<.999&&gap>cover)discard;
 vec3 n=gl_FrontFacing?normalWorld:-normalWorld;
 float light=dot(sun,n),edge=1.-abs(dot(eye,n));
 float direct=step(ray.z-.0011,texture2D(shadowInk,ray.xy).r);
 direct=mix(direct,1.,smoothstep(.41,.498,max(abs(ray.x-.5),abs(ray.y-.5))));
 vec3 c=colour;
 #ifdef DUSK
 // Drag the pigments with the leaf right through the wind animation.
 // Broad shapes describe each spray, with a warm glint on a few edges.
 vec2 panel=still.yx+still.z*vec2(.147,.426);
 if(abs(kind-2.)<.1){
  float load=texture2D(gouache,panel*vec2(.336,.478)).g;
  float dry=texture2D(gouache,panel*vec2(.83,2.1)+.033*stroke.yx).g;
  float ridge=smoothstep(.47,.91,stroke.x+.37*(dry-.53));
  float gleam=smoothstep(.52,.74,dry+.043*stroke.y);
  float lightness=.512*colour.r+.106*direct+.158*abs(light)+.138*stroke.y;
  lightness+=.907*(load-.54)+.63*(dry-.54);
  vec3 shade=mix(vec3(.144,.072,.176),vec3(.458,.081,.122),smoothstep(.19,.57,lightness));
  vec3 flame=mix(vec3(.708,.121,.074),vec3(.973,.411,.121),smoothstep(.71,1.14,lightness));
  c=mix(shade,flame,smoothstep(.353,.957,lightness));
  c+=vec3(.247,.207,.102)*gleam*ridge;
  c+=vec3(.178,.309,.051)*smoothstep(.188,.451,colour.g)*(.41+.86*gleam);
  c+=vec3(.173,.087,.035)*(dry-.54);
  #ifdef OWN_LEAF
  // Copper, amber and green crowns keep their pigment under the same brush.
  c=colour*(.56+.62*smoothstep(.1,.95,.55*direct+.5*abs(light)+.8*(load-.54)+.5*(dry-.54)));
  c+=colour*vec3(.5,.42,.2)*gleam*(.35+.65*direct);
  #endif
 }else if(kind<1.5){
  c*=.792+.45*direct+.221*max(0.,light);
 }else{
  // Tapered glaze and broken, twisting lines of raw sienna. Thin twigs
  // have no ring coordinates and share the movement of the canopy.
  vec2 grainUV=vec2(stroke.y,stroke.x+.053*sin(stroke.y*3.142));
  if(stroke.y==0.)grainUV=panel;
  float grainLoad=texture2D(gouache,grainUV*vec2(.32,2.)).g;
  float bristle=texture2D(gouache,grainUV*vec2(.63,5.)).g;
  float pigment=.712*(grainLoad-.54)+.91*(bristle-.54);
  float value=.342+.134*direct+.278*light+pigment;
  c=mix(vec3(.069,.073,.143),vec3(.349,.156,.117),smoothstep(.11,.65,value));
  c+=vec3(.322,.231,.095)*smoothstep(.542,.988,value);
  c+=vec3(.546,.389,.173)*smoothstep(.583,.808,bristle)*(.77+.23*direct);
  c+=vec3(.237,.154,.057)*edge*edge*max(0.,light+.43);
 }
 #else
 vec3 paper=texture2D(grain,world.xy*vec2(1.866,.493)+world.z*.164).rgb;
 float wash=paper.r*.6+paper.g*.4;
 if(abs(kind-2.)<.1){
  float glimmer=smoothstep(.56,.914,wash+.11*edge);
  c*=vec3(1.,.823,.781)*(.616+.258*abs(light)+.329*direct+.338*(wash-.47));
  c+=vec3(.253,.087,.014)*glimmer*(.46+.72*direct);
  c+=vec3(.526,.256,.057)*pow(max(0.,edge),4.)*(.31+.692*direct);
 }else if(kind<1.5){
  c*=.81+.633*direct+.367*max(0.,light);
  c+=vec3(.383,.201,.057)*edge*edge;
 }else{
  c*=.664+.262*direct+.48*max(0.,light)+.412*(wash-.427);
  c+=vec3(.253,.111,.032)*edge*edge*direct;
 }
 #endif
 c+=energy*exp(-1.364*length(world-spell));
 gl_FragColor=vec4(c,reflection>.5?1.:.53);
}`;

// A few leaves peel away from the crown. Each has a separate fall,
// tumbling around its own midrib as the wind carries it toward the pool.
const driftVertex=`
attribute vec3 pigment;
attribute vec4 journey;
uniform float windTime;
varying vec3 colour;
varying float life;
void main(){
 float age=fract(journey.x+windTime*journey.y);
 float turn=journey.x*17.+age*13.8;
 vec3 p=position;
 p.x+=journey.z*age+.153*sin(turn*.438);
 p.y-=journey.w*age+.102*sin(turn);
 p.z+=.572*age+.243*sin(turn*.621);
 p+=vec3(.562*cos(turn),sin(turn),.43)*uv.x+vec3(-sin(turn),cos(turn),.51*cos(.59*turn))*uv.y;
 life=smoothstep(.0,.116,age)*(1.-smoothstep(.724,.999,age));
 colour=pigment*(.821+.214*cos(turn));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const driftFragment=`
varying vec3 colour;
varying float life;
void main(){gl_FragColor=vec4(colour,life);}`;
export function castOff(root,clock){
 const r=rng(8514074),m=new Forge(),flight=[];
 for(let i=0;i<42;i++){
  const p=shift(willowSeat,r(-1.701,1.521),r(2.084,3.682),r(-1.181,.849));
  const track=[r(),r(.118,.291),r(.579,3.553),p[1]-1.226];
  const w=r(.017,.046),h=w*r(1.427,2.272),c=r.pick(scarlet);
  for(const [x,y] of [[-w,0],[0,h],[0,-h],[0,h],[w,0],[0,-h]]){
   m.v(p,[0,1,0],x>0?tint(c,.76):c,LEAF,[x,y]);
   flight.push(...track);
  }
 }
 const g=m.geometry();
 g.setAttribute('journey',new T.Float32BufferAttribute(flight,4));g.boundingSphere.radius+=4;
 const mat=new T.ShaderMaterial({vertexShader:driftVertex,fragmentShader:driftFragment,
  uniforms:{windTime:clock},transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
 const mesh=new T.Mesh(g,mat);root.add(mesh);mesh.renderOrder=2;
 mesh.name='Leaves above the west stair';return mesh;
}

// The paint for foliage. A leaf in front of a fighter dissolves, so a crown
// can hang over the board. Six places are protected at one time.
export function foliage(art,own=false){
 const clock={value:0},positions=Array.from({length:6},()=>new T.Vector4(0,0,0,0));
 const uniforms={...art.u,windTime:clock,protect:{value:positions},closeView:{value:0},focus:{value:new T.Vector3()}};
 const paint=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide});
 if(art.illumination)paint.defines.DUSK=1;
 if(own)paint.defines.OWN_LEAF=1;
 return {clock,positions,uniforms,paint};
}
export function grove(art){
 const court=group(art.solids),air=group(art.hidden??art.stage);
 const crown=new Forge(),banks=new Forge();
 willow(crown,art.illumination);understory(banks,art.illumination);
 const {clock,positions,uniforms,paint}=foliage(art);
 const tree=crown.bake(court,paint);tree.name='The willow at the western crossing';
 const ivy=banks.bake(court,art.paint);ivy.name='Copper rushes and red ivy';
 const leaves=castOff(air,clock);
 function tick(time,view,reduce,state,clip){
  clock.value=reduce?2.45:time;
  leaves.visible=!reduce;
  uniforms.closeView.value=1-smooth(5.5,9.3,view?.span??16);
  uniforms.focus.value.set(...(view?.look??[0,0,0]));
  const e=clip?.event;
  for(let i=0;i<positions.length;i++){
   const u=state?.units?.[i],c=cell(u?.at),p=positions[i];
   if(!c||!u.hp){p.w=0;continue}
   p.set(c.x,c.y+.69,c.z,1);
   if(e?.kind!=='move'||e.actor!==u.id||!e.path?.length)continue;
   const f=clamp(clip.progress)*(e.path.length-1),k=Math.floor(f),d=f-k;
   const a=cell(e.path[k]),b=cell(e.path[k+1])??a;
   if(a)p.set(mix(a.x,b.x,d),mix(a.y,b.y,d)+.69,mix(a.z,b.z,d),1);
  }
 }
 function dispose(){
  court.removeFromParent();air.removeFromParent();
  paint.dispose();tree.geometry.dispose();ivy.geometry.dispose();leaves.geometry.dispose();leaves.material.dispose();
 }
 return {tick,tree,ivy,leaves,ready:Promise.resolve(),dispose};
}
