// The ground Lantern Gate stands on: a broken volcanic shore, basalt crags,
// fire running out from under the terraces, and what is left of the chapel.
// Nothing here is part of the rules, and every square stays clear.
import {Box3,BufferGeometry,Float32BufferAttribute,Mesh,ShaderMaterial,DataTexture,RGBAFormat,UnsignedByteType,LinearFilter,DoubleSide,NormalBlending} from '../../../shrine/vendor/three.module.min.js';
import {Forge,TAU,PI,sin,cos,rng,add,sub,mul,unit,cross,shift,arc,lerp,clamp,smooth,mix,tint,LEAF,STONE,METAL,GLAZE,ENAMEL,gold,gilt,brass} from '../../../shrine/forge.mjs';
import {crossKey} from '../../../shrine/foreshore-bridge-stone.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {noise as glnoise} from '../matter.mjs';
import {batch} from './embers.mjs';

const WILD=40;
const hash=(x,y,z=0)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
function noise(x,y,z=0){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),e=t=>t*t*(3-2*t),u=e(x-i),v=e(y-j),w=e(z-k);
 const at=(a,b,c)=>hash(i+a,j+b,k+c);
 return mix(mix(mix(at(0,0,0),at(1,0,0),u),mix(at(0,1,0),at(1,1,0),u),v),mix(mix(at(0,0,1),at(1,0,1),u),mix(at(0,1,1),at(1,1,1),u),v),w);
}
// Each stream: x, y, z, half width, heat. The first points of the two front
// ones fall from the outer terraces.
const courses=[
 [[-5,1.52,2.30,.30,1],[-5,1.50,2.53,.31,1],[-5,1.05,2.61,.33,1],[-5,.45,2.64,.36,1],[-5.02,.13,2.74,.46,1],[-5.35,.105,3.2,.62,.96],[-6.05,.10,3.85,.46,.86],[-6.0,.09,4.6,.42,.74],[-5.0,.075,5.15,.56,.6],[-4.1,.055,5.6,.5,.42],[-3.3,.03,5.85,.10,.12]],
 [[5,1.52,2.30,.30,1],[5,1.50,2.53,.31,1],[5,1.05,2.61,.33,1],[5,.45,2.64,.36,1],[5.05,.13,2.74,.46,1],[5.5,.105,3.15,.58,.96],[6.5,.10,3.45,.44,.86],[7.05,.09,4.2,.42,.74],[6.3,.075,5.0,.52,.62],[5.2,.055,5.55,.52,.42],[4.35,.03,5.8,.10,.12]],
 [[-8.1,2.35,-7.0,.22,1],[-7.95,2.25,-6.55,.26,1],[-7.85,1.55,-6.2,.28,1],[-7.8,.7,-5.95,.32,1],[-7.85,.24,-5.6,.44,.98],[-8.0,.15,-4.7,.42,.86],[-8.05,.12,-3.4,.36,.74],[-8.45,.09,-2.4,.34,.55]],
 [[8.1,2.75,-7.0,.22,1],[7.95,2.65,-6.55,.26,1],[7.85,1.8,-6.2,.28,1],[7.8,.8,-5.95,.32,1],[7.85,.24,-5.6,.46,.98],[8.05,.15,-4.6,.42,.86],[8.0,.12,-3.3,.36,.74],[8.5,.09,-2.4,.34,.55]]
];
function sample(points,step=.09){
 const out=[];
 for(let i=0;i<points.length-1;i++){
  const p=[points[Math.max(0,i-1)],points[i],points[i+1],points[Math.min(points.length-1,i+2)]];
  const n=Math.max(2,Math.ceil(Math.hypot(...[0,1,2].map(k=>p[2][k]-p[1][k]))/step));
  for(let j=0;j<n;j++){
   const t=j/n,q=k=>.5*(2*p[1][k]+(p[2][k]-p[0][k])*t+(2*p[0][k]-5*p[1][k]+4*p[2][k]-p[3][k])*t*t+(3*p[1][k]-p[0][k]-3*p[2][k]+p[3][k])*t*t*t);
   out.push([0,1,2,3,4].map(q));
  }
 }
 out.push(points.at(-1));return out;
}
const streams=courses.map(c=>sample(c)),flat=streams.flatMap(s=>s.filter(p=>p[1]<.22||p[2]<-5));

export function terrain(board,{centre,size,chamfer}){
 const [cx,cz]=centre,[sx,sz]=size,solid=board.cells.filter(c=>c.kind!=='water');
 const over=(x,z,pad=.02)=>{const a=Math.abs(x-cx)-sx+pad,b=Math.abs(z-cz)-sz+pad;return [a,b,(a+b+chamfer)*.7071]};
 const inset=(x,z)=>-Math.max(...over(x,z,0));
 const clear=(x,z,list=solid)=>{let d=9;for(const c of list)d=Math.min(d,Math.hypot(Math.max(0,Math.abs(x-c.x)-.5),Math.max(0,Math.abs(z-c.z)-.5)));return d};
 const fire=(x,z)=>{
  let best=[9,0,0];
  for(const p of flat){const d=Math.hypot(x-p[0],z-p[2])-p[3];if(d<best[0])best=[d,p[1],p[4]]}
  return best;
 };
 function height(x,z){
  const d=clear(x,z),wide=noise(x*.62+3,z*.62+17),mid=noise(x*1.7+8,z*1.7),fine=noise(x*5.3,z*5.3)*.6+noise(x*11.7,z*11.7)*.4;
  const flank=smooth(5.2,8.2,Math.abs(x)),back=smooth(-4.6,-7.6,z),corner=smooth(3.0,6.6,Math.abs(x)+.55*Math.max(0,z-2.5));
  // Open water stays along the foot of the landing.
  const land=smooth(.34,.62,wide*.55+.50*Math.max(corner*.95,back)+.05*flank);
  let h=-.16+.06*fine+land*(.24+.17*mid+.16*fine);
  h+=back*(.45+1.5*smooth(5.5,8.3,Math.abs(x))+.65*mid+.25*fine)*smooth(.1,1.1,d);
  h+=flank*smooth(3.2,-1.5,z)*.16*mid;
  // Ledges, as though each eruption had left its own shelf.
  const step=.17,k=h/step,f=k-Math.floor(k);h=mix(h,(Math.floor(k)+smooth(.62,1,f))*step,.62*smooth(.04,.2,h));
  h=mix(h,Math.min(h,.02),smooth(.32,.0,d)*.8);
  const [gap,level,heat]=fire(x,z);
  if(gap<.55){
   const bank=level+.02+.11*heat*smooth(0,.16,gap)+.09*(fine-.4);
   h=gap<0?mix(level-.11,level-.02,smooth(-.12,0,gap)):mix(bank,h,smooth(.12,.55,gap));
  }
  return h;
 }
 return {height,clear,over,inset,fire};
}

function mark(m,from,heat=0){for(let i=from;i<m.tags.length;i++){m.uv[i*2]=WILD;m.uv[i*2+1]=heat}}
function shore(m,land){
 const step=.105,{over,height}=land;
 const inside=(x,z)=>{
  let [a,b]=over(x,z);const s=Math.sign(x),t=Math.sign(z+.965);
  x-=s*Math.max(0,a);z-=t*Math.max(0,b);
  const c=Math.max(0,over(x,z)[2])*.7071;return [x-s*c,z-t*c];
 };
 const known=new Map(),pick=(x,z)=>{const k=Math.round(x*500)+'_'+Math.round(z*500);let y=known.get(k);if(y===undefined){y=height(x,z);known.set(k,y)}return y};
 const normal=(x,z)=>unit([pick(x-.06,z)-pick(x+.06,z),.12,pick(x,z-.06)-pick(x,z+.06)]);
 for(let x=-9;x<9.05;x+=step)for(let z=-8.35;z<6.4;z+=step){
  const raw=[[x,z],[x,z+step],[x+step,z+step],[x+step,z]];
  if(raw.every(p=>Math.max(...over(...p))>0)||raw.every(p=>land.clear(...p)===0))continue;
  const q=raw.map(p=>inside(...p)),y=q.map(p=>pick(...p));
  if(Math.max(...y)<-.13)continue;
  const from=m.tags.length,near=land.fire(x,z)[0];
  m.quad(...q.map((p,i)=>[p[0],y[i],p[1]]),tint('3f3e4b',.8+.5*noise(x*2,z*2,5)),STONE,q.map(p=>normal(...p)));
  mark(m,from,smooth(.5,.0,near)*.9);
 }
}
// A split boulder with a few flat cleavage planes.
function boulder(m,p,size,seed,tone='4b4249',squash=.7){
 const nu=13,nv=8,from=m.tags.length,at=(i,j)=>{
  const a=TAU*i/nu,b=PI*(j/nv-.5),d=[cos(b)*sin(a),sin(b),cos(b)*cos(a)];
  let r=.74+.46*noise(d[0]*1.5+seed,d[1]*1.5+3,d[2]*1.5+seed*.7)+.14*noise(d[0]*4+seed,d[1]*4,d[2]*4);
  for(let k=0;k<5;k++){
   const n=unit([hash(seed,k)-.5,hash(seed,k+4)-.25,hash(seed,k+8)-.5]),t=n[0]*d[0]+n[1]*d[1]+n[2]*d[2];
   if(t>.05)r=Math.min(r,(.60+.2*hash(seed,k+12))/t);
  }
  return add(p,mul([d[0],d[1]*squash,d[2]],r*size));
 };
 const c=tint(tone,.8+.45*hash(seed,6));
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
  const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];
  if(j)m.tri(q[0],q[1],q[2],c,STONE);if(j<nv-1)m.tri(q[0],q[2],q[3],c,STONE);
 }
 mark(m,from);
}
// One basalt column: six uneven sides, bevelled at a slightly tilted head.
function column(m,r,x,z,foot,top,w,tone){
 const n=6,turn=r(0,1),lean=[r(-.05,.05),r(-.05,.05)],from=m.tags.length;
 const wide=Array.from({length:n},()=>r(.86,1.1));
 const ring=(y,k,drop=0)=>Array.from({length:n},(_,i)=>{const a=turn+i*TAU/n,d=w*k*wide[i];return [x+d*sin(a),y+(y>foot?(lean[0]*sin(a)+lean[1]*cos(a))*w*4:0)-drop,z+d*cos(a)]});
 const a=ring(foot,1.02),b=ring(top-.035,1),c=ring(top,.86),t=tint(tone,r(.72,1.2));
 for(let i=0;i<n;i++){const j=(i+1)%n;m.quad(a[i],a[j],b[j],b[i],t,STONE);m.quad(b[i],b[j],c[j],c[i],tint(t,1.35),STONE);m.tri(c[i],c[j],[x,top+.004,z],tint(t,1.25),STONE)}
 mark(m,from);
}
function crags(m,r,land,test,count,tall){
 for(let i=0;i<count;i++){
  const x=r(-8.8,8.8),z=r(-8.1,5.9);if(!test(x,z)||land.inset(x,z)<.17||land.clear(x,z)<.16||land.fire(x,z)[0]<.16)continue;
  const h=land.height(x,z),group=noise(x*.9+31,z*.9+7),up=tall(x,z)*smooth(.34,.66,group)*r(.6,1.15);
  if(up<.09)continue;
  column(m,r,x,z,-.25,Math.max(.03,h)+up,r(.10,.17),['3d3843','453b42','363540'][i%3]);
 }
}
const embersOf=['c8371a','e2571c','f08a2b','a8231a','f3b04a'];
function blade(m,root,a,h,reach,w,c,tip){
 const s=[cos(a)*w,0,-sin(a)*w],at=t=>add(root,[sin(a)*reach*t*t,h*(t-.22*t*t*t),cos(a)*reach*t*t]);
 const p1=at(.5),p2=at(1);
 m.quad(sub(root,s),add(root,s),add(p1,mul(s,.8)),sub(p1,mul(s,.8)),tint(c,.6),LEAF);
 m.tri(sub(p1,mul(s,.8)),add(p1,mul(s,.8)),p2,tip,LEAF);
}
// Fireweed and scorched sedge, the first growth back after a burning.
function sedge(m,r,p,n,h){
 for(let i=0;i<n;i++){const t=h*r(.55,1.15);blade(m,arc(p,r(0,TAU),.07*Math.sqrt(r())),r(0,TAU),t,t*r(.2,.8),.007*r(.7,1.4),r.pick(['5b4a32','6d5836','473a2c']),r()<.34?r.pick(embersOf):r.pick(['8a7146','a98a50','6d5836']))}
}
function fireweed(m,r,p,h){
 for(let k=0;k<3;k++){
  const top=add(p,[r(-.1,.1),h*r(.75,1.1),r(-.1,.1)]);m.rod(p,top,.006,.003,'6b2f25',LEAF,4,false);
  for(let i=0;i<16;i++){
   const t=.35+.65*i/16,c=lerp(p,top,t),a=i*2.4,w=.052*(1.25-t),q=arc(c,a,w,.012),s=mul([cos(a),0,-sin(a)],w*.34);
   m.tri(c,add(q,s),sub(q,s),r.pick(['d4304a','e84f3f','b8234e','f07a3a']),LEAF);
  }
 }
}
// The burning tree. Charred bark, open to the coals, under leaves of flame.
function tree(wood,leaves,r,root,size){
 const tips=[];
 function limb(p,dir,length,w,depth){
  const n=depth?5:8,pts=[p],from=wood.tags.length;let d=dir;
  for(let i=0;i<n;i++){
   d=unit(add(d,[r(-.26,.26),depth>1?r(-.16,.05):r(-.02,.20),r(-.26,.26)]));
   p=add(p,mul(d,length/n));pts.push(p);
   if(depth>1&&i>1)tips.push([p,d]);
  }
  const taper=pts.map((_,i)=>w*(1-.52*i/n)*(1+.10*sin(i*2.3+w*90))*(depth||i?1:1.65));
  wood.tube(pts,taper,tint('352a2c',r(.8,1.2)),STONE,depth>1?6:10,true);
  mark(wood,from,depth?.35:.8);
  if(depth<3){
   const forks=depth===0?5:depth===1?4:3;
   for(let k=0;k<forks;k++){
    const at=pts[Math.max(1,Math.round(n*(depth?r(.4,1):r(.55,1))))],a=k*TAU/forks+r(-.5,.5),out=depth?.95:.86;
    limb(at,unit([out*sin(a)+.25*d[0],r(.18,.62),out*cos(a)+.25*d[2]]),length*r(.52,.72),w*.48,depth+1);
   }
  }else tips.push([p,d]);
 }
 limb(root,[.12,1,.06],size*.46,size*.062,0);
 for(let i=0;i<7;i++){
  const a=i*TAU/7+r(-.2,.2),from=wood.tags.length;
  const pts=[shift(root,0,size*.085),arc(root,a,size*.08,size*.045),arc(root,a+.15,size*.16,.02),arc(root,a+.1,size*r(.2,.28),-.06)];
  wood.tube(pts,[size*.05,size*.036,size*.02,size*.007],'33292b',STONE,8,true);mark(wood,from,.7);
 }
 const many=mobileDisplay()?9:22;
 for(const [p,d] of tips)for(let i=0;i<many;i++){
  // Leaves hang in short sprays below each twig.
  const a=r(0,TAU),c=add(p,[r(-.19,.19),r(-.26,.10),r(-.19,.19)]),l=r(.06,.11),fall=unit([sin(a)*.6+d[0]*.3,-r(.35,1),cos(a)*.6+d[2]*.3]);
  const s=mul(unit(cross(fall,[cos(a),.35,-sin(a)])),l*.30),tip=add(c,mul(fall,l)),mid=add(c,mul(fall,l*.45)),lift=mul(unit(cross(s,fall)),l*.10);
  const k=noise(p[0]*1.3,p[1]*1.3,p[2]*1.3),tone=tint(r()<.10?'f7b54a':k>.52?r.pick(['ee6a1c','f58a26','e04a18']):r.pick(['c4271a','de3c18','a31a18']),r(.8,1.2));
  m4(leaves,c,add(mid,add(s,lift)),tip,add(mid,sub(lift,s)),tone);
 }
}
const m4=(m,a,b,c,d,tone)=>{m.tri(a,b,c,tone,LEAF);m.tri(a,c,d,tint(tone,.86),LEAF)};

// A cupola from the chapel roof, lying where it rolled.
function cupola(m){
 const gore=16,profile=[[0,.50],[.10,.60],[.28,.70],[.48,.70],[.68,.58],[.84,.40],[.98,.23],[1.12,.12],[1.28,.05]];
 m.lathe([0,-.20,0],[[0,.46],[.06,.52],[.12,.46],[.20,.50]],j=>j===1?gilt:brass,METAL,gore);
 m.lathe([0,0,0],profile,(j,i)=>(i+j)%2?'08112b':'0b1838',GLAZE,gore*2);
 for(let i=0;i<gore;i+=2){const a=i*TAU/gore;m.tube(profile.map(([y,w])=>[w*1.012*sin(a),y,w*1.012*cos(a)]),.016,gold,METAL,5)}
 m.oval([0,1.33,0],[.075,.075,.075],gilt,METAL,10,7);
 m.rod([0,1.33,0],[0,1.52,0],.017,.012,gold,METAL,6);crossKey(m,[0,1.72,0],.24);
}
function drum(m,h,w,cap){
 const n=20,ring=(y,k)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n,d=w*k*(i%2?.90:1);return [d*sin(a),y,d*cos(a)]});
 m.join(ring(0,1),ring(h,.96),'b9a694',STONE);m.fan(ring(h,.96),'cbb8a4',STONE);m.fan(ring(0,1).reverse(),'cbb8a4',STONE);
 if(cap){m.lathe([0,h,0],[[0,w*.98],[.03,w*1.12],[.07,w*1.02],[.17,w*1.34],[.21,w*1.38]],'c9b69c',STONE,16);m.fan(ring(h+.21,1.40),'cbb8a4',STONE);m.lathe([0,h,0],[[.028,w*1.10],[.05,w*1.17],[.072,w*1.10]],gilt,METAL,20)}
}

const vertex=`attribute vec4 course;varying vec4 way;varying vec3 w,n;
 void main(){way=course;n=normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const molten=glnoise+`
 varying vec4 way;varying vec3 w,n;uniform float clock,surge;
 // Cooling plates that part, drift and close again.
 vec2 plates(vec2 p){
  vec2 c=floor(p),f=fract(p);float a=9.,b=9.;
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){
   vec2 o=vec2(float(i),float(j)),k=vec2(mHash(vec3(c+o,3.)),mHash(vec3(c+o,8.)));
   float d=length(o+k-f);if(d<a){b=a;a=d;}else if(d<b)b=d;
  }
  return vec2(a,b-a);
 }
 void main(){
  float along=way.x,across=way.y,heat=way.z,steep=way.w,edge=abs(across);
  float speed=mix(.075,.62,steep)*(1.-.55*edge*edge);
  vec2 q=vec2(across*way.z*.0+across*1.6,along*mix(2.4,1.15,steep)-clock*speed*2.4);
  q+=.55*(vec2(mFbm(vec3(q*.9,clock*.05)),mFbm(vec3(q*.9+7.,clock*.05)))-.5);
  vec2 big=plates(q*mix(1.5,1.1,steep)),small=plates(q*mix(3.9,2.6,steep)+3.);
  float seam=1.-smoothstep(.0,.17,big.y),hair=1.-smoothstep(0.,.11,small.y);
  float roll=mFbm(vec3(q*1.7,clock*.11));
  float hot=heat*(.25+.62*seam*(.45+1.1*roll)+.24*hair)+.62*(roll-.46)*heat;
  float thread=mFbm(vec3(across*7.+.6*roll,along*.9-clock*speed*1.6,3.));
  hot=mix(hot,heat*(.26+1.15*smoothstep(.34,.74,thread)),steep);
  hot+=.34*surge*heat;
  hot-=.62*smoothstep(.58,1.,edge+.22*(roll-.5));
  hot=clamp(hot,0.,1.15);
  vec3 crust=vec3(.075,.026,.018)*(.7+1.3*mFbm(vec3(q*9.,1.)));
  vec3 glow=mix(vec3(.36,.016,.002),vec3(2.1,.23,.012),smoothstep(.12,.46,hot));
  glow=mix(glow,vec3(4.2,1.02,.09),smoothstep(.46,.80,hot));glow=mix(glow,vec3(6.4,2.9,.55),smoothstep(.86,1.15,hot));
  vec3 lin=mix(crust,glow,smoothstep(.10,.32,hot));
  gl_FragColor=vec4(mDevelop(lin*.92),.12);
 }`;
function ribbon(list,clock,surge){
 const pos=[],norm=[],way=[],index=[],n=10;let run=0,side=[1,0,0];
 list.forEach((p,i)=>{
  const a=list[Math.max(0,i-1)],b=list[Math.min(list.length-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],flat=Math.hypot(t[0],t[2]),steep=clamp(-t[1]/(Math.hypot(...t)||1));
  if(i)run+=Math.hypot(p[0]-list[i-1][0],p[1]-list[i-1][1],p[2]-list[i-1][2]);
  if(flat>.02){const want=[t[2]/flat,0,-t[0]/flat];side=unit(lerp(side,want,.5))}
  const face=unit(cross(t,side));
  for(let k=0;k<=n;k++){
   const u=k/n*2-1,bulge=(1-u*u)*(.028+.05*steep);
   pos.push(p[0]+side[0]*u*p[3]*1.08+face[0]*bulge*steep,p[1]+bulge*(1-steep)-.035*u*u*(1-steep),p[2]+side[2]*u*p[3]*1.08+Math.abs(face[2])*bulge*steep);
   norm.push(0,1,0);way.push(run,u,p[4],smooth(.25,.75,steep));
   if(i&&k){const q=i*(n+1)+k;index.push(q-1,q,q-n-2,q,q-n-1,q-n-2)}
  }
 });
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('normal',new Float32BufferAttribute(norm,3));g.setAttribute('course',new Float32BufferAttribute(way,4));g.setIndex(index);
 return g;
}
// Where the fire is, how strong, and which way it lies, for every stone.
function glowMap(){
 const W=144,H=118,data=new Uint8Array(W*H*4);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=(i+.5)/W*18-9,z=(j+.5)/H*14.75-8.3;let s=0,dx=0,dz=0;
  for(const list of streams)for(let k=0;k<list.length;k+=2){
   const p=list[k],ax=p[0]-x,az=p[2]-z,d=ax*ax+az*az,w=p[3]*p[4]*Math.exp(-Math.max(0,p[1]-.3))/(.10+d);
   s+=w;const l=Math.sqrt(d)+.05;dx+=w*ax/l;dz+=w*az/l;
  }
  const l=Math.max(s,.001),q=(j*W+i)*4;
  data[q]=127.5+127*dx/l;data[q+1]=127.5+127*dz/l;data[q+2]=255*clamp(1-Math.exp(-s*.085));data[q+3]=255;
 }
 const map=new DataTexture(data,W,H,RGBAFormat,UnsignedByteType);map.minFilter=map.magFilter=LinearFilter;map.needsUpdate=true;return map;
}

export function caldera(art,board){
 const land=terrain(board,art.diorama),r=rng(51907),few=mobileDisplay()?.5:1,parts=[];
 const clock={value:0},surge={value:0};
 const lay=(name,draw,hide=true)=>{const m=new Forge();draw(m);const o=m.bake(art.solids,art.paint);o.name='Diorama · '+name;parts.push({o,hide});return o};
 lay('Black shore',m=>shore(m,land),false);
 for(const s of [-1,1])lay('Crag '+s,m=>crags(m,r,land,(x,z)=>x*s>2.6&&z<-4.7,1700,(x,z)=>.35+1.9*smooth(5.6,8.4,Math.abs(x))*smooth(-5,-7,z)));
 lay('Ridge behind the wheel',m=>crags(m,r,land,(x,z)=>Math.abs(x)<=2.6&&z<-6.6,500,()=>.75));
 lay('Basalt shore',m=>{
  crags(m,r,land,(x,z)=>z>-4.9&&z<3.2&&Math.abs(x)>6.2,1100,(x,z)=>.22+.52*smooth(7.2,8.6,Math.abs(x)));
  crags(m,r,land,(x,z)=>z>=3.2,900,()=>.17);
 },false);
 lay('Scattered stones',m=>{
  for(let i=0;i<620*few;i++){
   const x=r(-8.7,8.7),z=r(-8,6.05),h=land.height(x,z),d=land.clear(x,z),f=land.fire(x,z)[0];
   if(land.inset(x,z)<.2||d<.12||f<.05||h<-.10)continue;
   const big=f>.35&&i%11===0&&d>.5;
   boulder(m,[x,h+.012,z],big?r(.13,.26):r(.022,.075),r(1,900),i%9?'39343d':'5d3b33');
  }
 },false);
 lay('Scorched sedge',m=>{
  for(let i=0;i<2300*few;i++){
   const x=r(-8.7,8.7),z=r(-8,6),h=land.height(x,z),d=land.clear(x,z),f=land.fire(x,z)[0];
   if(land.inset(x,z)<.14||d<.14||f<.3||h<.05||noise(x*1.2+50,z*1.2)<.47)continue;
   if(i%6===0)fireweed(m,r,[x,h-.01,z],r(.2,.36));else sedge(m,r,[x,h-.01,z],Math.floor(r(9,17)),r(.09,.21));
  }
 },false);
 const root=[-7.35,0,2.05];root[1]=land.height(root[0],root[2])-.03;
 const wood=new Forge(),leaves=new Forge();tree(wood,leaves,rng(3312),root,4.5);
 for(const [m,name] of [[wood,'Charred tree'],[leaves,'Leaves of flame']]){const o=m.bake(art.solids,art.paint);o.name='Diorama · '+name;parts.push({o,hide:true})}
 const small=[7.75,0,2.05],dome=lay('Fallen cupola',cupola);
 dome.position.set(small[0],Math.max(.05,land.height(small[0],small[2]))+.22,small[2]);dome.rotation.set(.52,.5,-.62);
 const ruins=[[7.9,4.35,.62,.19,1,1.45,.3],[7.45,.7,.34,.2,0,0,0],[-7.3,4.75,.85,.18,1,0,0],[-6.95,5.3,.42,.18,0,1.52,.9],[-8.0,3.75,.36,.19,0,0,0],[7.2,5.35,.3,.18,0,1.5,-.7]];
 ruins.forEach(([x,z,h,w,cap,fall,yaw],i)=>{
  const o=lay('Broken column '+i,m=>{drum(m,h,w,cap);mark(m,0)},false);
  o.position.set(x,Math.max(.03,land.height(x,z))+(fall?w*.72:-.04),z);o.rotation.set(fall,yaw,i%2?.06:-.05,'YXZ');
 });
 // Bronze spouts where the fire leaves the terraces.
 lay('Fire spouts',m=>{for(const s of [-1,1]){
  m.box([5*s,1.45,2.56],[.86,.10,.20],brass,METAL);
  for(const d of [-1,1]){m.box([5*s+d*.40,1.56,2.56],[.09,.20,.24],gold,METAL);m.oval([5*s+d*.40,1.70,2.58],[.06,.06,.06],gilt,METAL,8,6)}
 }},false);

 const fire=new ShaderMaterial({side:DoubleSide,uniforms:{clock,surge},vertexShader:vertex,fragmentShader:molten});
 const lava=streams.map((list,i)=>{const mesh=new Mesh(ribbon(list),fire);mesh.name='Diorama · Running fire '+i;mesh.frustumCulled=false;art.hidden.add(mesh);return mesh});
 const map=glowMap(),u=art.paint.uniforms;u.lavaMap.value=map;u.lavaPower={value:1};
 // The same fire on the black water, broken up by the ripples.
 const sea=art.water.material;sea.uniforms.lavaMap={value:map};sea.uniforms.lavaClock=clock;
 {const s=sea.fragmentShader,at=s.lastIndexOf('}');
  sea.fragmentShader=glnoise+'uniform sampler2D lavaMap;uniform float lavaClock;\n'+s.slice(0,at)+`
   {vec4 lv=texture2D(lavaMap,(p.xz+vec2(9.,8.3))/vec2(18.,14.75));
    float rip=mNoise(vec3(p.x*3.1+lavaClock*.2,p.z*11.-lavaClock*.5,lavaClock*.3))*.6+mNoise(vec3(p.x*9.,p.z*27.+lavaClock,2.))*.4;
    gl_FragColor.rgb*=vec3(.62,.60,.78);
    gl_FragColor.rgb+=vec3(1.05,.27,.045)*lv.b*lv.b*(.25+1.5*smoothstep(.42,.72,rip));}
  }`;sea.needsUpdate=true}

 // Steam where fire meets the water, and sparks over the falls.
 const seeds=[],from=[],put=(x,y,z,n,k)=>{for(let i=0;i<Math.ceil(n*few);i++){seeds.push(r(),(i+r())/n,r(),r());from.push(x+r(-.4,.4),y,z+r(-.3,.3),k)}};
 put(-3.75,.06,5.7,14,1);put(4.75,.06,5.6,14,1);put(-5.1,.1,5.1,6,.7);put(6.3,.1,5.0,6,.7);put(-8.4,.1,-2.4,7,.8);put(8.45,.1,-2.4,7,.8);put(-5,.2,2.8,6,.5);put(5,.2,2.8,6,.5);
 const steam=batch(art,'Steam',seeds,from,new ShaderMaterial({transparent:true,depthWrite:false,blending:NormalBlending,uniforms:{clock},
  vertexShader:`attribute vec4 seed,origin;uniform float clock;varying vec2 v;varying float fade,low;varying vec3 q;
   void main(){
    float life=fract(clock*(.085+.05*seed.x)+seed.y);vec3 p=origin.xyz+vec3(.55*life+.10*sin(clock+seed.z*9.),1.5*life*(.6+.6*seed.x),.12*life);
    v=position.xy;q=vec3(seed.xy*9.,clock*.12);low=1.-smoothstep(0.,.35,life);
    fade=smoothstep(0.,.14,life)*(1.-smoothstep(.35,1.,life))*.27*origin.w;
    vec4 e=viewMatrix*vec4(p,1.);e.xy+=position.xy*(.16+.62*life);gl_Position=projectionMatrix*e;
   }`,
  fragmentShader:glnoise+`varying vec2 v;varying float fade,low;varying vec3 q;void main(){float d=1.-smoothstep(0.,1.,length(v));float f=mFbm(vec3(v*1.6,0.)+q);gl_FragColor=vec4(mix(vec3(.52,.47,.55),vec3(1.,.48,.20),low*.75),d*d*fade*(.25+1.6*smoothstep(.3,.7,f)));}`}),6);
 // Hide only what would stand between the camera and a square.
 art.stage.updateMatrixWorld(true);
 const tall=parts.filter(p=>p.hide).map(({o})=>({o,box:new Box3().setFromObject(o).expandByScalar(/ree|flame/.test(o.name)?-.55:0)}));let seen='';
 function hides({min:a,max:b},v){
  const dx=sin(v.yaw),dz=cos(v.yaw),rise=Math.tan(v.pitch);
  return board.cells.some(({x,y,z})=>{
   let near=.04,far=Infinity;
   for(const [d,p,lo,hi] of [[dx,x,a.x,b.x],[dz,z,a.z,b.z]]){
    if(Math.abs(d)<1e-5){if(p<lo||p>hi)return false;continue}
    const i=(lo-p)/d,j=(hi-p)/d;near=Math.max(near,Math.min(i,j));far=Math.min(far,Math.max(i,j));
   }
   return near<=far&&y+rise*near<b.y&&y+1.5+rise*far>a.y;
  });
 }
 return {
  land,
  tick(time,view,clip,reduce){
   clock.value=reduce?2.45:time;steam.visible=!reduce;
   const e=clip?.event,t=clip?.progress??0;
   surge.value=e&&['gust','rebirth','dive','hatch','burn'].includes(e.kind)?sin(PI*clamp(t)):0;
   u.lavaPower.value=1+.8*surge.value+.05*sin(clock.value*1.9);
   const key=[view.yaw,view.pitch].join();if(key!==seen){seen=key;for(const p of tall)p.o.visible=!hides(p.box,view)}
  },
  dispose(){for(const {o} of parts){o.removeFromParent();o.geometry.dispose()}for(const o of lava){o.removeFromParent();o.geometry.dispose()}fire.dispose();steam.removeFromParent();steam.geometry.dispose();steam.material.dispose();map.dispose()}
 };
}
