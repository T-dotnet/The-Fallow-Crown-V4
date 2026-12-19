import * as T from './vendor/three.module.min.js';
import {Forge,PI,TAU,rng,sin,cos,lerp,shift,mul,arc,add,up} from './forge.mjs';
import {cell} from './board.mjs';

// The same clock drives births, surface motion and particle trajectories. Seeking
// a recording or enabling reduced motion never depends on a browser timer.
const ICE=0,SHARD=1,FLAME=2,SPARK=3,BED=4,PUFF=5,CURL=6,GLINT=7,DEW=8,COAL=9,TRAIL=10;
const vertexShader=`
uniform float clock,still,sea;
uniform vec3 eye;
attribute vec4 anchor;
attribute float surface;
attribute vec3 pigment;
varying vec3 world,paint,N;
varying vec2 st;
varying float mode,opacity;
void main(){
 mode=surface;paint=pigment;st=uv;N=normal;opacity=1.;
 float age=mix(max(0.,clock-anchor.w),3.,still);
 float time=mix(clock,1.66,still);
 float grow=smoothstep(.0,.28,age);
 vec3 q=position;
 // Ice settles at the waterline. The planks and the reed beds have
 // their own dry heights, so steam also follows a receding flood.
 vec3 base=anchor.xyz;
 base.y=max(base.y,sea+.038);
 float phase=uv.y;
 vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
 vec3 top=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 if(mode<1.5){
  q.xz*=.2+.8*grow;
  if(mode>.5){
   float delay=.073+.12*abs(sin(q.x*4.+q.z));
   q.y*=smoothstep(delay,delay+.31,age);
  }
  q.y-=(1.-grow)*.086;
 }else if(mode<2.5){
  float h=uv.x;
  float t=time*(7.1+1.6*cos(phase))+phase;
  float wave=t-h*3.4;
  q.x+=h*(.057*sin(wave)+.016*cos(wave*2.7)+.049*h);
  q.z+=h*(.032*cos(wave*.84)+.015*sin(t*.4));
  q.y*=smoothstep(.0,.17+.084*abs(cos(phase)),age)*
       (1.+.156*sin(t)+.096*sin(1.48*t-h*.6)+.14*sin(time*4.+base.x*2.));
  paint*=1.+.084*cos(wave);
 }else if(mode<3.5){
  float t=fract(time*(.73+.28*uv.x)+phase);
  float life=sin(t*3.141593);
  q.x+=t*(.13+.095*sin(time*4.+phase*31.));
  q.z+=t*.131*cos(t*5.+phase*27.);
  q.y+=(.46+.47*uv.x)*t*(1.55-.55*t);
  q+=normal*life*grow;
  paint=mix(paint,vec3(1.,.34,.05),t*t);
  opacity=grow*min(1.,life*3.);
 }else if(mode<4.5){
  opacity=grow*(.65+.088*sin(time*7.1+base.x*3.7)+.1*sin(time*11.+base.z));
 }else if(mode<5.5){
  // Each billow is a small scalloped fan. Its footprint widens as it
  // rises and curls downwind. normal stores radius, phase and height.
  float t=fract(time*(.47+normal.z*.17)+normal.y);
  float p=normal.y*53.;
  float swell=smoothstep(.0,.49,t);
  float k=normal.x*(.52+swell*.68);
  q.y+=t*normal.z;
  q.x+=t*(.08+.123*sin(p+t*4.6));
  q.z+=t*.106*cos(p+t*3.9);
  q+=k*(right*uv.x+top*uv.y*.88);
  opacity=grow*smoothstep(0.,.21,t)*(1.-smoothstep(.45,1.,t));
  paint*=.86+.19*t;
 }else if(mode<6.5){
  float t=time*2.5+phase;
  q.x+=.045*sin(t+uv.x*6.)*uv.x;
  q.z+=.039*cos(t*.85+uv.x*4.1)*uv.x;
  opacity=grow*(.48+.38*sin(uv.x*9.-t))*sin(uv.x*3.141593);
 }else if(mode<7.5){
  float pulse=pow(.5+.5*cos(time*4.1+phase),9.);
  q+=(right*normal.x+top*normal.y)*(.15+pulse)*grow;
  opacity=pulse*grow;
 }else if(mode>9.5){
  // Project a few broken strokes of reflected fire onto the water. Actual
  // terrain depth clips the strokes under planks, banks and characters.
  float dist=base.y-sea+uv.y;
  q.xz+=eye.xz*(dist/max(.27,eye.y));
  float wave=sin(q.z*42.+time*2.7+base.x*21.);
  q.xz+=right.xz*(uv.x*.097+.048*wave);
  q.y=sea+.005-base.y;
  opacity=grow;
 }else{
  opacity=grow*(mode<8.5?.71:.93);
 }
 world=base+q;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;

const fragmentShader=`
uniform float clock,still,night,veil;
uniform sampler2D grain,shadowInk;
uniform mat4 sunMatrix;
uniform vec3 energy,spell,eye;
varying vec3 world,paint,N;
varying vec2 st;
varying float mode,opacity;
void main(){
 float time=mix(clock,1.66,still);
 vec3 c=paint;
 float a=opacity;
 if(mode<1.5){
  vec3 grainy=texture2D(grain,world.xz*.58+world.y*.24).rgb-.5;
  float stripe=sin(world.x*10.7+world.z*7.8+time*1.6+grainy.r*4.4);
  float sweep=smoothstep(.81,.985,stripe+grainy.g*.25);
  vec3 d=(sunMatrix*vec4(world,1.)).xyz*.5+.5;
  float lit=step(d.z-.0004,texture2D(shadowInk,d.xy).r);
  float facet=abs(dot(N,eye));
  float glimmer=smoothstep(.79,.95,abs(dot(N,normalize(eye+vec3(-.6,.68,.34)))));
  c*=.98+grainy.g*.25+grainy.r*.47+grainy.b*.091;
  c+=vec3(.095,.119,.114)*(sweep+(mode>.5?.77:.24)*glimmer);
  if(mode>.5)c+=vec3(.17,.18,.16)*(1.-facet);
  c*=mix(vec3(.69,.81,.92),vec3(1.),lit);
  c*=mix(vec3(1.),vec3(.81,.91,1.),night);
  vec3 delta=spell-world;
  c+=energy*.44/(1.+2.6*dot(delta,delta));
 }else if(mode<2.5){
  // Orange leaf edges, an ivory heart, and overlapping gold brush marks.
  float h=st.x;
  // The glaze follows rising, irregular streaks of pigment; keep the
  // flame tips dark enough to read against the gilded shrine.
  float l=.5+.5*cos(st.y+time*5.7-h*4.);
  vec2 uv=vec2(world.x+world.z*.71,world.y-.47*time);
  vec3 grainy=texture2D(grain,uv*vec2(1.36,.44)).rgb-.5;
  float stroke=h+grainy.g*.26+grainy.r*.15+.088*N.x-.109*l;
  vec3 base=mix(vec3(.88,.107,.013),vec3(1.,.976,.67),smoothstep(-.16,.18,stroke));
  base=mix(base,vec3(1.,.52,.029),smoothstep(.21,.45,stroke));
  base=mix(base,vec3(.91,.073,.016),smoothstep(.56,.83,stroke));
  float fleck=smoothstep(.17,.31,grainy.r+.32*grainy.g);
  c=base*mix(paint,vec3(1.),.38)+vec3(.113,.193,.077)*fleck;
 }else if(abs(mode-4.)<.25){
  vec3 ash=texture2D(grain,world.xz*1.07).rgb;
  float coal=smoothstep(.48,.77,ash.g+.09*sin(6.*time+ash.r*11.));
  c=mix(vec3(.165,.036,.026),paint,coal)+vec3(.08,.28,.06)*smoothstep(.71,.89,ash.r);
  a*=(1.-smoothstep(.05,1.,length(st)))*(.88+ash.g*.31);
 }else if(abs(mode-5.)<.25){
  vec3 fog=texture2D(grain,st*.28+vec2(.01,-.076)*time+world.xz*.34).rgb;
  float density=length(st)+(fog.r-.5)*.51+(fog.g-.5)*.25;
  float edge=smoothstep(.33,.51,density)*(1.-smoothstep(.49,.65,density));
  a*=(1.-smoothstep(.15,.94,density))*(.47+.22*fog.g)+.11*edge;
  c+=vec3(.09,.075,.025)*(edge+st.y+.23);
  c*=mix(vec3(1.),vec3(.75,.87,.98),night);
 }else if(mode>9.5){
  vec3 ripple=texture2D(grain,world.xz*vec2(.34,.81)+vec2(.011,-.049)*time).rgb;
  float wave=sin(world.z*52.+world.x*9.+ripple.r*17.+time*2.8);
  a*=smoothstep(.13,.96,wave+ripple.g*.61)*(1.-abs(st.x))*
     (1.-smoothstep(.23,.57,st.y))*.62;
 }
 c=mix(c,vec3(.51,.63,.66),veil*.13);
 gl_FragColor=vec4(c,a);
}`;

const square=(radius,y,chip)=>[
 [-radius,y,-radius+chip],[-radius,y,radius-chip],[-radius+chip,y,radius],[radius-chip,y,radius],
 [radius,y,radius-chip],[radius,y,-radius+chip],[radius-chip,y,-radius],[-radius+chip,y,-radius]
];
const normals=(v,n=3)=>Array(n).fill(v);

// A sliver along a fracture has a blue lip on one side and a white
// reflection on the other. Branches taper instead of stopping abruptly.
function crack(m,a,b,width){
 const dx=b[0]-a[0],dz=b[2]-a[2];
 const k=width/Math.hypot(dx,dz);
 const side=[-dz*k,0,dx*k];
 m.tri(a,b,add(a,side),'347f9b',ICE);
 m.quad(a,b,add(b,mul(side,-.32)),add(a,mul(side,-.69)),'c6f7ec',ICE);
}

function crystal(m,p,h,w,yaw,r){
 const v=arc(p,yaw,h*.24,h);
 const low=[],high=[];
 for(let i=0;i<5;i++){
  const t=TAU*i/5+yaw;
  low.push(arc(p,t,w));
  high.push(arc(lerp(p,v,.67),t,w*.7));
 }
 m.join(low,high,i=>['398a9b','84cdd6','68aac1','d0f0e2','418aa8'][i],SHARD);
 for(let i=0;i<5;i++)m.tri(high[i],high[(i+1)%5],v,r.pick(['e8fff4','8be6eb','b7eeed']),SHARD);
 return v;
}

function glint(m,p,r){
 const phase=r(0,TAU);
 for(let i=0;i<4;i++){
  const a=i*PI/2;
  const n=[[sin(a)*.009,-cos(a)*.009,0],[cos(a)*.04,sin(a)*.067,0],[-sin(a)*.009,cos(a)*.009,0]];
  m.tri(p,p,p,'fefff7',GLINT,n,Array(3).fill([0,phase]));
 }
}

function ice(m,haze,r){
 const rim=square(.485,-.014,.055),top=square(.456,0,.057);
 const center=[r(-.129,.129),0,r(-.15,.15)];
 m.join(rim,square(.454,-.108,.066),i=>i%2?'398fa9':'286282',ICE);
 m.join(top,rim,i=>i%2?'d4fff1':'92dbe0',ICE);
 const colors=['66b2b9','66b7bf','70bfc9','84cdd0','65a9be','71c4ca'];
 for(let i=0;i<8;i++){
  const a=top[i],b=top[(i+1)%8];
  const split=i%2?1:3;
  for(let j=0;j<split;j++){
   const k=lerp(a,b,j/split),l=lerp(a,b,(j+1)/split);
   m.tri(center,k,l,r.pick(colors),ICE);
   if(split>1){
    const q=lerp(k,l,r(.36,.65));
    m.tri(shift(k,0,.001),shift(l,0,.001),shift(lerp(q,center,r(.05,.2)),0,.001),'b8e4de',ICE);
   }
  }
  if(i%2)continue;
  const end=lerp(a,b,r(.21,.79)),start=shift(center,0,.003);
  const mid=shift(lerp(start,end,.55),r(-.064,.064),.002,r(-.06,.06));
  const arm=shift(lerp(lerp(a,b,.12),center,r(.16,.42)),0,.004);
  crack(m,shift(end,0,.003),mid,.021);
  crack(m,mid,start,.016);crack(m,mid,arm,.011);
 }
 const side=2*Math.floor(r(0,4));
 for(let i=0;i<3;i++){
  const a=r(.21,.8),k=(i*2+side)%8;
  const p=lerp(top[k],top[k+1],a);
  for(let j=-1;j<2;j++){
   const q=lerp(p,top[k+(j===1?1:0)],Math.abs(j)*.16);
   const v=crystal(m,mul(q,.94),j===0?r(.186,.271):r(.07,.142),r(.027,.043),r(0,TAU),r);
   if(!j)glint(haze,v,r);
  }
 }
 for(let i=0;i<11;i++){
  const p=[r(-.39,.39),.006,r(-.37,.37)];
  const k=r(.006,.015);
  m.tri(shift(p,-k),shift(p,0,0,k),shift(p,k*1.44),'d5fff3',ICE);
 }
}

function tongue(m,p,h,w,phase,r){
 const levels=[0,.23,.47,.71,.88,1],widths=[.66,1,.71,.44,.27,.005];
 let prev;
 const dir=r(0,TAU);
 for(let j=0;j<levels.length;j++){
  const y=levels[j],t=y*5+phase;
  const o=shift(p,w*(sin(t)*.67+y*.43),y*h,w*cos(t)*.35);
  const ring=Array.from({length:5},(_,i)=>arc(o,TAU*i/5+dir,w*widths[j]));
  if(prev)for(let i=0;i<5;i++){
   const n=(i+1)%5,lo=[levels[j-1],phase],hi=[y,phase];
   m.quad(prev[i],prev[n],ring[n],ring[i],r.pick(['fde690','fff5cf','ffa544','ffce61','fffcdb']),FLAME,null,[lo,lo,hi,hi]);
  }
  prev=ring;
 }
}

function spark(m,p,r){
 const seed=[r(),r()],s=r(.009,.021);
 for(let i=0;i<4;i++){
  const a=i*PI/2;
  const u=[s*cos(a),0,s*sin(a)],v=[s*cos(a+PI/2),0,s*sin(a+PI/2)];
  const uv=Array(3).fill(seed);
  m.tri(p,p,p,r.pick(['ffdf59','ffb138','fff68a']),SPARK,[u,[0,s*1.98,0],v],uv);
  m.tri(p,p,p,'ffbc30',SPARK,[v,[0,-s*1.04,0],u],uv);
 }
}

function fire(m,haze,r){
 // Broken lines of coals follow the same footprint as the damage tile.
 // Keep the taller tongues on the outside, away from a unit's silhouette.
 const out=square(.457,.006,.072),inside=square(.441,.006,.064);
 m.join(out,inside,()=>r.pick(['fa9128','ffbd4f','e04313']),COAL);
 for(let i=0;i<8;i+=2){
  const a=out[i],b=out[i+1];
  for(let j=0;j<3;j++){
   const p=mul(lerp(a,b,(j+r(.15,.85))/3),r(.72,.93));
   const h=j%2?r(.097,.34):r(.21,.52);
   tongue(m,p,h,r(.048,.088),r(0,TAU),r);
   spark(haze,shift(p,0,h*.54),r);
   m.oval(p,[.09,.028,.064],r.pick(['831f12','f7570d','4c181c']),COAL,5,2,0);
   for(let k=0;k<5;k++){
    const lo=k*.108,hi=lo+.108;
    haze.quad(p,p,p,p,k<2?'ffd768':'ff8e27',TRAIL,normals(up,4),[[-1,lo],[1,lo],[1,hi],[-1,hi]]);
   }
  }
  for(let j=0;j<3;j++){
   const p=mul(lerp(a,b,r(.13,.87)),r(.21,.62));
   tongue(m,p,r(.11,.23),r(.046,.074),r(0,TAU),r);
  }
 }
 for(let i=0;i<8;i++){
  const a=out[i],b=out[(i+1)%8];
  haze.tri([0,.011,0],shift(a,0,.005),shift(b,0,.005),'ed4d07',BED,null,[[0,0],[a[0]*2,a[2]*2],[b[0]*2,b[2]*2]]);
 }
}

function steam(m,r){
 const rim=square(.443,.004,.076);
 m.join(rim,square(.428,.004,.071),'b5d7cf',DEW);
 for(let i=0;i<15;i++){
  const a=2.4*i;
  const p=arc([0,.034,0],a,r(.1,.34));
  const colors=['cedcda','ebead1','a9c8d0','bbd3d5'];
  const col=r.pick(colors);
  const params=[r(.152,.255),r(),r(.57,.87)];
  const ring=Array.from({length:12},(_,j)=>{
   const u=TAU*j/12,k=r(.91,1.16);
   return [sin(u)*k,cos(u)*k];
  });
  for(let j=0;j<12;j++){
   m.tri(p,p,p,col,PUFF,normals(params),[[0,0],ring[j],ring[(j+1)%12]]);
  }
 }
 for(let i=0;i<5;i++){
  const root=arc([0,.016,0],TAU*i/5,.31),phase=r(0,TAU),h=r(.39,.66);
  let edge;
  for(let j=0;j<=12;j++){
   const k=j/12,t=k*5.4+phase;
   const o=shift(root,.064*sin(t),h*k,.069*cos(t));
   const row=[o,shift(o,.028*sin(t+.8),.014,.032*cos(t+.8))];
   if(edge){
    const lo=[(j-1)/12,phase],hi=[k,phase];
    m.quad(...edge,row[1],row[0],'ddeade',CURL,null,[lo,lo,hi,hi]);
   }
   edge=row;
  }
 }
}

// All affected cells share just two batches, rebuilt only when a surface
// appears or expires. Each batch carries local tile coordinates and birth
// times so neighboring crystals retain their animation across state swaps.
export function elements(art){
 const uniforms={clock:{value:0},still:{value:0}};
 for(const key of ['grain','night','veil','sea','energy','spell','eye','shadowInk','sunMatrix'])uniforms[key]=art.u[key];
 const layers=[false,true].map(transparent=>{
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide,
   transparent,depthWrite:!transparent,forceSinglePass:true});
  const mesh=new T.Mesh(new T.BufferGeometry(),mat);
  mesh.name=transparent?'Steam, sparks and frost glints':'Rime and fire';
  mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=transparent?5:1;
  art.hidden.add(mesh);return mesh;
 });
 let last='',births=new Map(),previous=-Infinity;
 return function update(state,seconds,reduce=false){
  uniforms.clock.value=seconds;uniforms.still.value=reduce?1:0;
  const keys=[];
  for(const name of ['ice','fire','steam'])for(const id in state[name]){
   if(state[name][id]&&cell(id))keys.push(name+':'+id);
  }
  const stamp=keys.join(' ');
  const reset=previous===-Infinity||seconds<previous;
  previous=seconds;
  if(!reset&&stamp===last)return;
  last=stamp;
  const next=new Map(),batches=[new Forge(),new Forge()],anchors=[[],[]];
  let spread=0;
  for(const key of keys){
   const [name,id]=key.split(':'),t=cell(id);
   const born=reset||reduce?seconds-1:births.get(key)??seconds+spread;
   if(!births.has(key))spread=Math.min(.14,spread+.028);
   next.set(key,born);
   const random=rng(843734+t.col*735491+t.row*9613);
   if(name==='ice')ice(...batches,random);
   if(name==='fire')fire(...batches,random);
   if(name==='steam')steam(batches[1],random);
   const height=t.y+(t.kind==='='?.071:t.kind==='~'?0:.031);
   for(let j=0;j<batches.length;j++){
    const data=anchors[j];
    while(data.length<4*batches[j].tags.length)data.push(t.x,height,t.z,born);
   }
  }
  births=next;
  for(let j=0;j<layers.length;j++){
   const mesh=layers[j];
   mesh.geometry.dispose();mesh.visible=!!batches[j].tags.length;
   mesh.geometry=batches[j].geometry();
   mesh.geometry.setAttribute('anchor',new T.Float32BufferAttribute(anchors[j],4));
  }
 };
}
