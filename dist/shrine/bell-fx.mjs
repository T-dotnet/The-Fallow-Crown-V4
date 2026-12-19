// The Drowned Bell. The animated tiles always come from the locked order,
// including misses. All motion is a function of the shot's normalized time.
import * as T from './vendor/three.module.min.js';
import {strokes} from './miracles.mjs';
import {cell} from './basilica-board.mjs';
import {PI,TAU,sin,cos,min,max,clamp,smooth,mix,add,sub,mul,lerp,shift,arc,unit,cross,up,rng} from './forge.mjs';

const pearl=[1,.939,.758],gold=[1,.649,.127],saffron=[1,.353,.045],red=[.99,.103,.025];
const blue=[.06,.39,1],mint=[.235,.977,.95],sky=[.687,.895,1],iris=[.432,.175,.99];
const wine=[.443,.05,.077],rose=[1,.091,.285],bronze=[.656,.239,.045],slate=[.139,.116,.14];
const palette={slam:gold,incense:saffron,toll:mint,judgment:rose,ruin:pearl};
const pwr=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const age=(t,start,end)=>clamp((t-start)/(end-start));
const at=(node,x,y,z)=>node.localToWorld(new T.Vector3(x,y,z)).toArray();
const distance=(a,b)=>Math.hypot(...sub(a,b));
const origin=(g,id)=>g.anchor(id).slice();
const on=(a,x,y)=>shift(a,x,y,0);
const spin=(p,a,r)=>on(p,r*sin(a),r*cos(a));
const rock=rng(47605);
const motes=Array.from({length:124},()=>[rock(0,TAU),rock(),rock(),rock(),rock()]);
const bodyParts=['hammer','censer','halo','heart'];

// The luminous pass alone cannot paint black cracks, vermilion silk or the
// shaded faces of tumbling masonry. This second batch carries those pigments.
function pigments(art){
 const buf=new T.InterleavedBuffer(new Float32Array(7*12288),7);
 buf.setUsage(T.DynamicDrawUsage);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0));
 g.setAttribute('ink',new T.InterleavedBufferAttribute(buf,4,3));
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`attribute vec4 ink;varying vec4 c;
    void main(){c=ink;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec4 c;void main(){gl_FragColor=c;}`
 });
 const mesh=new T.Mesh(g,mat);mesh.name='Basilica · painted fragments';
 mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=13;art.hidden.add(mesh);
 const raw=buf.array;
 let i=0;
 function vertex(p,c,a){
  raw[i++]=p[0];raw[i++]=p[1];raw[i++]=p[2];
  raw[i++]=c[0];raw[i++]=c[1];raw[i++]=c[2];raw[i++]=a;
 }
 function tri(a,b,c,color,alpha){
  vertex(a,color,alpha);vertex(b,color,alpha);vertex(c,color,alpha);
 }
 function strip(a,b,c,d,color,alpha){
  tri(a,b,c,color,alpha);tri(a,c,d,color,alpha);
 }
 function fragment(p,t,r,c,k){
  const u=arc(p,t,r,.63*r),v=arc(p,t+2,r*.76,-.22*r),w=arc(p,t+4,r*.96,.14*r);
  const a=shift(p,r*.25,-r*1.52,r*.14);
  tri(u,v,w,c,k);tri(a,v,w,mul(c,.72),k);
  tri(a,u,v,mul(c,.39),k);tri(a,w,u,mul(c,.91),k);
 }
 function flush(){
  mesh.visible=i>0;
  if(i){
   const n=min(raw.length,i);
   g.setDrawRange(0,n/7);buf.clearUpdateRanges();buf.addUpdateRange(0,n);buf.needsUpdate=true;
  }
  i=0;
 }
 return {tri,strip,fragment,flush};
}

export function bellFX(art,units,giant){
 const light=strokes(art),{glow,flash,ring,ray,quad}=light;
 const paint=pigments(art),{tri,strip,fragment}=paint;
 const {u}=art;
 const ground=(s,id)=>{
  const c=cell(id);
  const ice=!!s.ice?.[id];
  const h=c.y+(c.kind==='='?(ice?.071:.048):0);
  return [c.x,max(h,u.sea.value+(ice?.038:0))+.053,c.z];
 };
 function illuminate(p,c,k,hit=0){
  if(k<=0)return;
  u.spell.value.set(...p);u.energy.value.set(...mul(c,min(k,.88)));
  u.hit.value=max(u.hit.value,min(.4,hit));
 }
 function seal(p,r,n,angle,c,k,face=false){
  if(k<.005)return;
  const polar=face?spin:arc;
  let prev;
  for(let i=0;i<=n*2;i++){
   const a=angle+i*PI/n;
   const edge=polar(p,a,r),rim=polar(p,a,r*.925);
   if(prev){
    quad(prev.edge,prev.rim,rim,edge,c,.36*k);
    ray(prev.edge,edge,.008,c,.65*k);
   }
   if(i%2===0&&i!==n*2){
    const l=polar(p,a-.106,r*.89),h=polar(p,a+.106,r*.89);
    const v=polar(p,a,r*(i%4?1.13:1.28));
    quad(l,v,h,polar(p,a,r*.76),i%4?c:pearl,.71*k);
   }
   prev={edge,rim};
  }
 }
 function sparks(p,t,c,r,n=28,seed=0){
  if(t<=0||t>=1)return;
  for(let i=0;i<n;i++){
   const [a,x,b,w,h]=motes[(seed+i)%motes.length];
   const q=clamp(t*(1+w*.92)),k=1-smooth(.25,1,q);
   if(!k)continue;
   const point=z=>arc(p,a,(.24+b)*r*z,r*((1.5+2.7*x)*z-3.23*z*z));
   const v=point(q);
   ray(v,point(max(0,q-.065-h*.057)),.007+.018*w,i%4?c:pearl,.86*k,0,.03);
   if(i%4===0)glow(v,.047,.049,c,k*.45);
  }
 }
 // The inset corners follow the affected cell surfaces across stair risers.
 function corners(p,c,k,f){
  if(k<.01)return;
  const size=.425-.072*f,reach=.142+.078*f;
  for(const x of [-1,1])for(const z of [-1,1]){
   const b=shift(p,x*size,.004,z*size);
   ray(b,shift(b,-x*reach),.017,c,.76*k,.3,.34);
   ray(b,shift(b,0,0,-z*reach),.017,c,.76*k,.3,.34);
  }
 }
 function fracture(p,t,seed,c){
  if(t<=0||t>=1)return;
  const k=1-smooth(.52,1,t),r=smooth(0,.27,t);
  for(let i=0;i<5;i++){
   const [a,x,b,w]=motes[(seed*11+i)%124],q=a+i*1.26;
   const mid=arc(p,q,.172*r),end=arc(p,q+.5*x,.47*r);
   const v=[.035*cos(q)*k,0,-.035*sin(q)*k];
   strip(add(p,v),sub(p,v),sub(mid,v),add(mid,v),slate,k);
   tri(sub(mid,v),add(mid,v),end,slate,k);
   ray(p,mid,.015,c,.82*k,.47);ray(mid,end,.009,c,k,.1,.11);
   const j=clamp(t*(1+w*.54)),stone=arc(p,q,.66*j,.023+2.34*b*j*(1-j));
   fragment(stone,a+j*9,(.036+.071*x)*k,i%3?slate:bronze,k);
  }
 }
 function slam(s,t,center,tiles){
  const fist=origin(giant,'hammer'),target=ground(s,center);
  const wind=pwr(t,.029,.234,.357,.46),hit=pwr(t,.394,.46,.51,.785);
  const size=.65+.4*wind;
  seal(shift(fist,0,-.341),size,12,2.1*t,gold,wind);
  seal(target,.9-.39*smooth(.17,.446,t),8,-3.3*t,saffron,wind);
  if(wind){
   for(let i=0;i<12;i++){
    const a=TAU*i/12;
    ray(arc(fist,a,.73,-.19),arc(fist,a,.87,.86+sin(a)*.32),.029,gold,.46*wind,.05,.1);
   }
  }
  if(t>.29&&t<.53){
   const k=pwr(t,.29,.396,.455,.53),top=[-2.54,4.59,-.065];
   for(let i=0;i<16;i++){
    const [a,w,b]=motes[i];
    const v=arc(fist,a,.62+.26*b);
    ray(v,lerp(v,arc(top,a,.844),.34+.63*w),.015+.028*w,i%2?saffron:pearl,.62*k,.03,.01);
   }
  }
  if(hit){
   const v=shift(target,0,.122);
   flash(v,.653,saffron,hit*.87,.48);
   glow(v,1.29,.49,red,.32*hit);
  }
  const impact=age(t,.436,.93);
  if(impact>0&&impact<1){
   // The fist covers the middle of the blow. Marble and grit erupt at its
   // rim, where the energy reaches the next stones of the cross.
   for(let i=0;i<36;i++){
    const [a,x,b,w]=motes[i];
    const q=clamp(impact*(1.12+b*.77));
    const k=sin(q*PI)**.63;
    const radius=.56+(.64+x*.61)*q;
    const chip=arc(target,a,radius,(.53+.53*w)*k);
    fragment(chip,a+q*7.4,(.037+.077*b)*k,i%3?[.452,.32,.217]:bronze,k);
    const edge=arc(target,a,radius,.04+.087*w);
    glow(edge,(.22+.35*x)*k,.19*k,i%3?bronze:gold,.17*k);
    if(i%3===0)ray(edge,chip,.017,gold,.619*k,.056,.03);
   }
  }
  for(let i=0;i<2;i++){
   const q=clamp(impact*1.32-.153*i);
   ring(target,.31+1.79*Math.sqrt(q),.044*(1-q),i?gold:saffron,(1-q)*hit,.596*i,TAU);
  }
  sparks(shift(target,0,.14),impact,gold,1.93,52);
  for(let i=0;i<tiles.length;i++){
   const p=ground(s,tiles[i]);
   const start=.418+.053*min(1,distance(target,p));
   fracture(p,age(t,start,.97),i,gold);
  }
  illuminate(t<.397?fist:target,saffron,.44*wind+.86*hit,.39*hit);
 }

 // Ribbon swept out by the swinging censer. The rolled edge is different
 // from the body of the flame so it reads against gold and against water.
 function plume(p,h,w,t,a,c,k,steam=false){
  if(k<.01)return;
  let prev;
  for(let i=0;i<=6;i++){
   const b=i/6,r=w*(1-b)*(.94+.26*sin(b*5+t));
   const v=arc(p,a+1.6*b+.38*sin(t),w*b*(.8+1.2*sin(b*4+t)),h*b);
   const l=arc(v,a,r),o=arc(v,a,-r);
   if(prev){
    if(!steam)strip(prev.l,prev.o,o,l,i<4?wine:red,k*(.71-.063*i));
    quad(prev.l,prev.o,o,l,c,k*(.47-.04*i),k*(.37-.028*i));
    ray(prev.v,v,r*.24+.001,steam?sky:gold,k*.47,.55,.44);
   }
   prev={l,o,v};
  }
 }
 function incense(s,t,center,tiles){
  const source=origin(giant,'flame');
  const gather=pwr(t,.02,.195,.38,.608),sweep=pwr(t,.206,.422,.592,.816);
  const flare=pwr(t,.385,.466,.553,.879);
  const cols=tiles.map(id=>cell(id).x),left=min(...cols),right=max(...cols);
  flash(source,.45,saffron,.85*gather,.52+2*t);
  for(let j=0;j<3;j++){
   ring(shift(source,0,j*.135),.51+.115*j,.018,gold,.51*gather,t*6+j*2,4.97);
  }
  if(sweep)for(let j=0;j<5;j++){
   const f=.5+.48*sin(6.7*t+.94*j);
   const target=ground(s,center);
   target[0]=mix(left,right,f);target[2]+=(j%3-1)*.86;
   let prev;
   const end=smooth(.192,.434,t);
   for(let i=0;i<=18;i++){
    const b=end*i/18;
    const a=b*7+j*2.293-t*13;
    const v=arc(lerp(source,target,b),a,.252*sin(b*PI),sin(PI*b)*(.51+.381*cos(a)));
    const half=.149*sin(b*PI)**.48;
    const l=shift(v,-half*cos(a),half*sin(a)),r=shift(v,half*cos(a),-half*sin(a));
    if(prev){
     strip(prev.l,prev.r,r,l,j%2?wine:red,sweep*.72);
     quad(prev.l,prev.r,r,l,saffron,.33*sweep);
     ray(prev.r,r,.017,gold,.65*sweep);
    }
    prev={l,r};
   }
  }
  for(const [i,id] of tiles.entries()){
   const p=ground(s,id),[a,b,d,w]=motes[i],delay=.051*(right-p[0])/max(.5,right-left);
   const k=pwr(t,.335+delay,.477+delay,.608+w*.095,.921+d*.055);
   const steam=!!(s.ice[id]||s.steam[id]||cell(id).kind==='~');
   const c=steam?mint:saffron;
   const h=(.61+.705*w)*k;
   plume(p,h,.156+.058*d,t*18+a,a,c,k,steam);
   plume(arc(p,a,.223),h*.76,.143,t*24,a+2.31,c,k,steam);
   glow(shift(p,0,.21),.55,.47,c,.236*k);
   sparks(p,age(t,.401+delay,.954),steam?sky:gold,.77,6,i*5);
  }
  illuminate(t<.411?source:shift(ground(s,center),0,.38),saffron,.45*gather+.77*flare,.197*flare);
 }
 function toll(s,t,center,tiles){
  const crown=origin(giant,'halo'),head=origin(giant,'head');
  const wind=pwr(t,.024,.234,.445,.752),wave=pwr(t,.27,.46,.54,.886);
  const target=ground(s,center),radius=Math.hypot(target[0],target[2]+2);
  seal(shift(head,0,0,.24),1.52,16,-.52*t,mint,wind,true);
  flash(crown,.402,mint,wind*.84,0);
  // Two descending fronts. The upper one traces a bell with a flared lip.
  for(let j=0;j<2;j++){
   const k=age(t,.159+.137*j,.661+.14*j);
   if(k<=0||k>=1)continue;
   const r=.315+.98*k+(radius+.612)*k**3;
   const p=lerp(crown,[0,.224,-2],k);
   const op=sin(k*PI)*(1-j*.27);
   ring(p,r,.022,mint,.8*op);
   ring(shift(p,0,.118),r*.949,.011,sky,.62*op);
   for(let i=0;i<42;i++){
    const a=TAU*i/42;
    const base=arc(p,a,r),end=arc(p,a+TAU/42,r);
    const top=arc(p,a,r*.82,.62),other=arc(p,a+TAU/42,r*.82,.62);
    quad(base,end,other,top,i%3?blue:mint,.109*op,0);
    if(!(i%3))ray(base,arc(p,a,r*.925,.314),.013,sky,.56*op,.13,.025);
   }
  }
  for(const [i,id] of tiles.entries()){
   const p=ground(s,id),d=Math.hypot(p[0],p[2]+2);
   const q=age(t,.369+min(.092,d*.013),.876+.052*motes[i][1]);
   if(!q||q>=1)continue;
   const k=sin(PI*q)**.67,a=Math.atan2(p[0],p[2]+2),v=.22+.781*k;
   const l=arc(p,a+PI/2,.416),r=arc(p,a-PI/2,.416);
   const x=arc(l,a,.18,.72*v),y=arc(r,a,.18,.72*v);
   strip(l,r,y,x,iris,.165*k);quad(l,r,y,x,blue,.362*k,.052*k);
   // A miniature arcade grows up from each threatened tile.
   let last=x;
   for(let j=1;j<=9;j++){
    const f=j/9,z=PI*f;
    const next=shift(lerp(x,y,.5-.5*cos(z)),0,.347*v*sin(z));
    ray(last,next,.016,mint,.558*k);
    if(j===5)flash(next,.079,sky,.641*k,.12);
    last=next;
   }
   for(let n=0;n<4;n++){
    const b=(n+.5)/4;
    const lo=lerp(l,r,b);
    ray(lo,arc(lo,a,.117,v*(.55+.366*sin(i+n*1.1+t*10))),.011+n*.002,mint,.48*k,.31,.05);
   }
   sparks(p,q,mint,.54,4,i*3);
  }
  illuminate(t<.34?crown:shift(target,0,.35),mint,.36*wind+.643*wave,.246*wave);
 }
 function judgment(s,t,center,tiles){
  const heart=origin(giant,'heart'),focus=ground(s,center);
  const dir=unit([focus[0],0,focus[2]+1]),side=cross(dir,up);
  const reach=max(1,...tiles.map(id=>{const b=cell(id);return b.x*dir[0]+(b.z+1)*dir[2]}));
  const eye=shift(heart,0,.05,.058);
  const far=add([0,focus[1]+.407,-1],mul(dir,reach+.52));
  const charge=pwr(t,.033,.24,.441,.693),beam=pwr(t,.29,.453,.59,.794);
  const strength=pwr(t,.387,.462,.508,.689),tip=lerp(eye,far,smooth(.289,.455,t));
  seal(eye,.77-.334*beam,12,2.1*t,rose,charge,true);
  seal(eye,.433+.265*beam,8,-2.69*t,gold,.84*charge,true);
  glow(eye,1.36,1.24,red,.357*charge);flash(eye,.553,rose,charge,.032);
  if(beam){
   // A narrow enamel core, gold wire and two coiling red filaments.
   const radius=.093+.086*strength;
   const edge=mul(side,radius);
   strip(add(eye,edge),sub(eye,edge),sub(tip,edge),add(tip,edge),wine,.85*beam);
   ray(eye,tip,radius*1.81,red,.195*beam);
   ray(eye,tip,radius*.79,rose,.69*beam);
   ray(eye,tip,radius*.218,pearl,.894*beam);
   for(let j=0;j<2;j++){
    let prev=eye;
    for(let i=1;i<=29;i++){
     const v=i/29,phase=17*v-19*t+j*PI;
     const r=(.092+.205*sin(v*PI))*beam;
     const p=add(lerp(eye,tip,v),add(mul(side,r*cos(phase)),mul(up,r*sin(phase))));
     ray(prev,p,.016,j?gold:rose,.883*beam);
     prev=p;
    }
   }
   flash(tip,.423,gold,.737*beam,.41);
  }
  for(const [i,id] of tiles.entries()){
   const p=ground(s,id),b=cell(id),x=(b.x*dir[0]+(b.z+1)*dir[2])/reach;
   const k=pwr(t,.323+.081*x,.449+.054*x,.523+.084*x,.849+.051*x);
   const safe=!!s.steam[id]&&!s.light,c=safe?mint:rose;
   const v=add(p,mul(side,.415));
   const w=add(p,mul(side,-.415));
   const h=safe?.68:1.04+1.301*k;
   for(const base of [v,w]){
    const top=shift(base,0,h*k);
    ray(base,top,.061,c,.417*k,.128,.16);
    ray(base,top,.017,safe?sky:gold,.741*k,.04,.05);
   }
   glow(shift(p,0,.168),.609,.39,c,.46*k);
   if(safe)plume(p,1.065*k,.371,t*13,i,mint,k,true);
   else sparks(p,age(t,.412+.043*x,.912),saffron,1.062,9,i*5);
  }
  illuminate(t<.42?eye:shift(focus,0,.658),rose,.429*charge+.795*beam,.348*strength);
 }
 function ruin(s,t){
  const heart=origin(giant,'heart'),head=origin(giant,'head');
  const eye=[head[0],max(.24,head[1]),head[2]+.16];
  const split=pwr(t,.042,.272,.461,.79),swell=pwr(t,.319,.494,.636,.948);
  const grace=pwr(t,.447,.753,.832,1);
  // The shattered nimbus rises while the effigy sinks beneath it.
  const ghost=[0,3.98+1.92*smooth(.345,1,t),-2.117];
  const star=lerp(eye,ghost,smooth(.131,.559,t));
  const radius=1.28+.86*smooth(.22,.9,t);
  seal(star,radius,20,t*.51,gold,split+.44*grace,true);
  for(let i=0;i<22;i++){
   const [a,x,b,w]=motes[i];
   const p=spin(star,a,radius);
   ray(p,spin(star,a,radius+.368+1.153*x),.041+.029*b,gold,split*.67,0,0);
   const top=arc(ghost,a,b*2.186,2.9+w*3);
   ray(arc(ghost,a,b*2.186,-4),top,.061+w*.073,i%3?gold:mint,.121*grace,.137,0);
  }
  for(let i=0;i<90;i++){
   const [a,x,b,w,h]=motes[i],q=age(t,.04+.338*w,.782+.21*b);
   if(q<=0||q>=1)continue;
   const k=sin(q*PI)**.56;
   const p=arc([0,2.41+x*2.263,-2.471],a,.228+q*(1.794+2.18*x),q*(1.15+b*6.23)-9*q*q);
   if(p[1]<.04)continue;
   fragment(p,a+q*7,k*(.045+.15*h),i%4?bronze:slate,.91*k);
   const v=arc(p,a,.018,.155*h);
   ray(p,v,.017,i%3?gold:mint,.668*k,.02);
   if(!(i%9))flash(p,.137,gold,.69*k,a);
  }
  flash(star,.591,gold,.862*split,.04);
  const water=[0,max(.08,u.sea.value+.031),.893];
  for(let i=0;i<3;i++){
   const q=age(t,.396+i*.075,.854+.065*i);
   ring(water,3.407*Math.sqrt(q),.028*(1-q),i%2?mint:sky,.87*sin(PI*q));
  }
  sparks(water,age(t,.434,.976),mint,2.579,66);
  glow(shift(water,0,.4),2.79,1.331,mint,.213*swell);
  illuminate(t<.387?heart:water,t<.387?gold:mint,.51*split+.42*swell,.314*swell);
 }

 function ward(e,t){
  const k=pwr(t,.247,.42,.487,.722);
  if(k<=0)return;
  const c=e.warded?mint:e.kind==='counter'?gold:sky;
  const feet=at(units.mara.root,0,.022,0);
  const radius=.55+.35*smooth(.337,.496,t);
  seal(feet,radius,10,t*3,c,.85*k);
  for(let i=0;i<12;i++){
   const a=i*TAU/12;
   let last=arc(feet,a,radius);
   for(let j=1;j<=9;j++){
    const f=j/9;
    const next=arc(feet,a+.123*f,radius*cos(f*1.39),1.69*sin(f*PI/2));
    ray(last,next,j===9?.023:.012,c,(i%3?.36:.74)*k);
    last=next;
   }
   if(i%3===0)flash(arc(feet,a,radius,.121),.122,c,k*.76,a);
  }
  const cap=shift(feet,0,1.657);
  ring(cap,.265,.017,gold,.711*k);
  flash(cap,.195,c,.82*k,.48);
  if(t>.438)illuminate(at(units.mara.guard,0,0,.165),c,.427*k,.13*k);
 }

 function returning(e,t){
  const id=e.attacker||e.hits?.find(id=>bodyParts.includes(id));
  if(!id||!bodyParts.includes(id))return;
  const bash=e.kind==='bash',riposte=e.kind==='parry',counter=e.kind==='counter'||riposte;
  const shield=bash||riposte;
  const beat=counter?.61:.46;
  if(t<beat-.131||t>beat+.289||!e.hits?.includes(id))return;
  const a=units.mara,launch=shield?at(a.guard,0,0,.151):at(a.sword,0,.844,0);
  const target=origin(giant,id),length=distance(launch,target);
  const k=pwr(t,beat-.12,beat-.009,beat+.028,beat+.154);
  const cut=pwr(t,beat-.023,beat+.006,beat+.03,beat+.177);
  const reach=smooth(beat-.114,beat,t),end=lerp(launch,target,reach);
  if(length>.06&&k){
   const angle=Math.atan2(end[0]-launch[0],end[2]-launch[2]);
   const blade=unit(sub(end,launch)),side=unit(cross(blade,up));
   let prev;
   for(let i=0;i<=15;i++){
    const f=i/15,r=sin(PI*f),w=.076*r*min(1.7,length);
    const p=arc(lerp(launch,end,f),angle+1.57,.246*r*min(1,length),r*.219);
    const edge=add(p,mul(side,w));
    if(prev){
     quad(prev.p,prev.edge,edge,p,gold,.36*k);
     ray(prev.p,p,.012+.014*r,pearl,.812*k);
     ray(prev.edge,edge,.008,gold,.657*k);
    }
    prev={p,edge};
   }
  }
  flash(end,.196,gold,.73*k,.43);flash(target,.506,gold,.875*cut,.153);
  sparks(target,age(t,beat-.008,beat+.288),gold,.943,29);
  illuminate(target,gold,.71*cut,.22*cut);
 }

 return function update(s,e,t,time,reduce,poses,view){
  light.setup(view||{yaw:0,pitch:.42});
  if(e&&!reduce){
   const kind=e.attack||e.kind;
   const tiles=(e.tiles||[]).filter(id=>cell(id));
   const target=e.attack?(kind==='slam'?e.from:s.intent?.at||tiles[0]||e.from):e.to;
   const center=cell(target)?target:tiles[0];
   const color=palette[kind];
   if(kind==='ruin')ruin(s,t);
   else if(color&&center&&tiles.length){
    const charge=pwr(t,.035,.194,.424,.682);
    for(const id of tiles)corners(ground(s,id),color,charge,smooth(.231,.46,t));
    if(kind==='slam')slam(s,t,center,tiles);
    if(kind==='incense')incense(s,t,center,tiles);
    if(kind==='toll')toll(s,t,center,tiles);
    if(kind==='judgment')judgment(s,t,center,tiles);
    if(e.kind==='parry'||e.kind==='counter')ward(e,t);
    if(e.hits?.includes('mara')){
     const p=at(units.mara.torso,0,.247,.097),hit=pwr(t,.44,.468,.482,.627);
     flash(p,.263,color,.69*hit,.39);
     sparks(p,age(t,.451,.752),color,.67,16);
    }
   }
   if(['strike','bash','lunge','counter','parry'].includes(e.kind))returning(e,t);
   for(const id of e.defeated||[]){
    if(!bodyParts.includes(id))continue;
    const p=origin(giant,id);
    const k=age(t,e.kind==='counter'?.61:.46,.984);
    if(k>0&&k<1){
     sparks(p,k,mint,1.286,32);
     seal(p,.38+k*.94,10,k*2,gold,sin(PI*k)*.83,true);
    }
   }
  }
  paint.flush();light.flush();
 };
}
