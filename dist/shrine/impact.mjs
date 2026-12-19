// Steel, sparks, grit and fletching. All ages are fractions of the event,
// so a held hit or a seek in the replay yields the same particle positions.
import * as T from './vendor/three.module.min.js';
import {cell} from './board.mjs';
import {floorAt,timeFor} from './director.mjs';
import {Forge,group,rng,smooth,mix,clamp,TAU,WOOD,METAL,CLOTH} from './forge.mjs';
import {animate} from './motion.mjs';

const {sin,cos,min,max,abs,PI}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const at=(node,x=0,y=0,z=0)=>node.localToWorld(V(x,y,z));
const tile=(id,s)=>{const c=cell(id);return c?V(c.x,s?.ice?floorAt(s,id):c.y,c.z):null};
const offset=(p,x,y,z)=>V(p.x+x,p.y+y,p.z+z);
const pulse=(t,a,b,d)=>smooth(a,b,t)*(1-smooth(b,d,t));
const age=(t,start,length)=>(t-start)/length;
const WHITE=[1,.98,.79],GOLD=[1,.67,.19],RED=[.98,.20,.044],SCARLET=[.78,.075,.026];
const STEEL=[.52,.83,1],ICE=[.8,.985,1],STONE=[.63,.465,.33],DUST=[.94,.76,.53];
const JADE=[.34,.9,.59],SHADOW=[.18,.096,.06];

// One streaming mesh for translucent pigment and luminous marks. Positive
// opacity covers the background, negative opacity only adds light. The
// shader expands glints and tapering lines in view space at world scale.
function marks(parent){
 const stride=14,buffer=new T.InterleavedBuffer(new Float32Array(6144*stride),stride);
 buffer.setUsage(T.DynamicDrawUsage);
 const g=new T.BufferGeometry();
 for(const [name,n,start] of [['position',3,0],['tint',4,3],['stamp',4,7],['sweep',3,11]]){
  g.setAttribute(name,new T.InterleavedBufferAttribute(buffer,n,start));
 }
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`
   attribute vec4 tint,stamp;
   attribute vec3 sweep;
   varying vec4 paint;
   varying vec2 uvMark;
   void main(){
    paint=tint;uvMark=stamp.zw;
    vec4 p=modelViewMatrix*vec4(position,1.);
    vec3 d=mat3(modelViewMatrix)*sweep;
    p.xy+=stamp.xy+vec2(-d.y,d.x)*(length(d)/max(.000001,length(d.xy)));
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec4 paint;
   varying vec2 uvMark;
   void main(){
    float f=max(0.,1.-dot(uvMark,uvMark));
    float a=paint.a*f*f;
    gl_FragColor=vec4(paint.rgb*abs(a),max(0.,a));
   }`
 });
 const mesh=new T.Mesh(g,material);
 mesh.name='Steel and dust';mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=18;
 parent.add(mesh);
 const data=buffer.array;
 let i=0;
 function vertex(p,c,a,x=0,y=0,u=0,v=0,sx=0,sy=0,sz=0){
  data[i++]=p.x;data[i++]=p.y;data[i++]=p.z;
  data[i++]=c[0];data[i++]=c[1];data[i++]=c[2];data[i++]=a;
  data[i++]=x;data[i++]=y;data[i++]=u;data[i++]=v;
  data[i++]=sx;data[i++]=sy;data[i++]=sz;
 }
 function glow(p,w,h,c,a){
  vertex(p,c,a,-w,-h,-1,-1);vertex(p,c,a,w,-h,1,-1);vertex(p,c,a,w,h,1,1);
  vertex(p,c,a,-w,-h,-1,-1);vertex(p,c,a,w,h,1,1);vertex(p,c,a,-w,h,-1,1);
 }
 function shard(p,r,w,angle,c,a){
  const x=cos(angle),y=sin(angle);
  vertex(p,c,a,x*r,y*r);vertex(p,c,a,-y*w,x*w);vertex(p,c,a,y*w,-x*w);
  vertex(p,c,a*.56,-x*r,-y*r);vertex(p,c,a,-y*w,x*w);vertex(p,c,a,y*w,-x*w);
 }
 function streak(start,end,width,c,a){
  const k=width/max(.00001,start.distanceTo(end));
  const x=(end.x-start.x)*k,y=(end.y-start.y)*k,z=(end.z-start.z)*k;
  vertex(start,c,0);vertex(end,c,a,0,0,0,0,x,y,z);vertex(end,c,a,0,0,0,0,-x,-y,-z);
 }
 function strip(l0,r0,l1,r1,c,d,a,b,k=1){
  vertex(l0,c,a*k);vertex(r0,d,a);vertex(r1,d,b);
  vertex(l0,c,a*k);vertex(r1,d,b);vertex(l1,c,b*k);
 }
 function finish(){
  mesh.visible=i>0;
  if(i){
   const count=min(i,data.length);
   g.setDrawRange(0,count/stride);
   buffer.clearUpdateRanges();buffer.addUpdateRange(0,count);buffer.needsUpdate=true;
  }
  i=0;
 }
 return {glow,shard,streak,strip,finish};
}

function arrowMesh(art){
 const m=new Forge();
 m.rod([0,0,-.636],[0,0,-.065],.008,.007,'9a542d',WOOD,6);
 for(const z of [-.61,-.499,-.091])m.rod([0,0,z],[0,0,z+.022],.01,.01,'eebb55',METAL,7);
 for(let i=0;i<3;i++){
  const t=TAU*i/3;
  const p=(r,z)=>[r*cos(t),r*sin(t),z];
  m.quad(p(.006,-.59),p(.031,-.609),p(.038,-.55),p(.006,-.50),i?'dd331e':'e6c27b',CLOTH);
  m.tri(p(0,0),p(.028,-.088),p(0,-.074),'fff7ae',METAL);
 }
 m.rod([0,0,-.072],[0,0,0],.017,.001,'d3e2c8',METAL,6);
 const arrow=m.bake(art.hidden,art.paint);
 arrow.name='Flying arrow';arrow.visible=false;return arrow;
}

// A joint-only copy samples earlier blade positions. It shares no transforms
// with the live actor and needs neither collision meshes nor fabric updates.
function swordRig(a){
 const root=group(),rig=group(root),torso=group(rig),neck=group(torso);
 const legs=a.legs.map(l=>{
  const thigh=group(rig),shin=group(thigh),foot=group(shin);
  thigh.position.copy(l.thigh.position);shin.position.copy(l.shin.position);foot.position.copy(l.foot.position);
  return {thigh,shin,foot,sign:l.sign};
 });
 const arms=a.arms.map(l=>{
  const shoulder=group(torso),elbow=group(shoulder),hand=group(elbow);
  shoulder.position.copy(l.shoulder.position);elbow.position.copy(l.elbow.position);hand.position.copy(l.hand.position);
  return {shoulder,elbow,hand,sign:l.sign};
 });
 const sword=group(arms[1].hand),guard=a.guard?group(arms[0].hand):null;
 if(guard){guard.position.copy(a.guard.position);guard.scale.copy(a.guard.scale)}
 const copy={id:a.id,fen:a.fen,ranger:a.ranger,ally:a.ally,root,rig,torso,neck,legs,arms,sword,guard};
 if(a.ranger){
  copy.strings=[group(sword),group(sword)];
  copy.nocked=group(sword);
 }
 return copy;
}
function match(ghost,a){
 ghost.root.position.copy(a.root.position);ghost.root.quaternion.copy(a.root.quaternion);
 ghost.root.scale.copy(a.root.scale);
}

function bladeTrail(ink,ghost,a,event,t,seconds,height,distance){
 const quick=event.kind==='counter',fen=a.fen;
 const start=fen?.237:quick?.508:event.kind==='lunge'?.32:.278,end=fen?.551:quick?.711:.648;
 const duration=fen?.081:quick?.078:.135;
 if(t<=start||t>=end+duration)return;
 match(ghost,a);
 const first=max(start,t-duration),last=min(end,t);
 const fade=smooth(start,start+.052,t)*(1-smooth(end,end+duration,t));
 const options={height,distance},span=event.defeated?timeFor(event):1;
 let prev;
 for(let i=0;i<=12;i++){
  const f=i/12,k=mix(first,last,f);
  const sword=i===12&&t===last?a.sword:ghost.sword;
  if(sword===ghost.sword)animate(ghost,seconds-(t-k)*span,event,k,options);
  sword.updateWorldMatrix(true,false);
  const len=fen?1.305:.844;
  const point=d=>V(0,d,0).applyMatrix4(sword.matrixWorld);
  const outer=point(len),line=point(len-.023),mid=point(len-(fen?.065:.128));
  const inner=point(len-(fen?.162:.455)*(.69+.31*f));
  const tracer=point(len-(fen?.114:.331));
  const fine=point(len-(fen?.118:.339));
  const w=fade*f*(.25+.75*sin(f*1.95));
  if(prev){
   ink.strip(prev.inner,prev.mid,inner,mid,fen?SHADOW:SCARLET,fen?STEEL:RED,.51*prev.w,.51*w,.025);
   ink.strip(prev.mid,prev.out,mid,outer,fen?STEEL:RED,fen?ICE:GOLD,-.61*prev.w,-.61*w,.16);
   ink.strip(prev.line,prev.out,line,outer,GOLD,WHITE,-.94*prev.w,-.94*w);
   ink.strip(prev.fine,prev.tracer,fine,tracer,GOLD,WHITE,-.49*prev.w,-.49*w);
  }
  prev={inner,mid,out:outer,line,tracer,fine,w};
 }
 if(t<=end)star(ink,prev.out,.068,fade*.81,fen?ICE:WHITE,.55+5*t);
}

function star(ink,p,r,k,c=WHITE,angle=.1){
 if(k<=0)return;
 ink.glow(p,r*1.35,r*1.35,c,-.17*k);
 ink.shard(p,r,r*.084,angle,c,-k);
 ink.shard(p,r*.72,r*.076,angle+PI/2,c,-k);
 ink.shard(p,r*.212,r*.166,angle,WHITE,-k);
}
function flare(art,p,c,power){
 if(power<=0)return;
 art.u.energy.value.set(c[0]*power,c[1]*power,c[2]*power);
 art.u.spell.value.copy(p);
 art.u.hit.value=max(art.u.hit.value,min(.52,power*.29));
}

// A pair of broken arcs, then separate narrow splinters of gold leaf.
function shock(ink,p,x,z,r,width,c,a,turn=0,span=TAU){
 let last;
 for(let i=0;i<=36;i++){
  const f=i/36,angle=turn+f*span;
  const d=x.clone().multiplyScalar(cos(angle)).addScaledVector(z,sin(angle));
  const w=sin(PI*f)**.57*(.83+.17*cos(19*angle));
  const l=p.clone().addScaledVector(d,r-width*w),h=p.clone().addScaledVector(d,r);
  if(last)ink.strip(last.l,last.h,l,h,c,c,a*last.w,a*w,.22);
  last={l,h,w};
 }
}

function spark(art,ink,p,t,power,block=false,venom=false){
 if(t<-.035||t>.334)return;
 const flash=pulse(t,-.032,.016,.149),cold=block?STEEL:venom?JADE:GOLD;
 const hot=block?ICE:WHITE;
 const strength=power*flash;
 if(strength>0){
  flare(art,p,cold,(block?.85:.78)*strength);
  ink.glow(p,.41*power,.35*power,cold,-.43*strength);
  star(ink,p,.36*power,strength,hot,block?-.62:.29);
  star(ink,p,.185*power,.93*strength,WHITE,block?.14:1.04);
 }
 if(t<0)return;
 const random=rng(block?337:711);
 for(let i=0;i<(block?36:28);i++){
  const yaw=random(0,TAU),lift=random(-.72,1.22),travel=random(.19,.71)*power;
  const duration=random(.123,.322),delay=random(0,.026),size=random(.006,.019);
  const q=(t+.017-delay)/duration;
  if(q<0||q>1)continue;
  const radial=.024+travel*(1-(1-q)**1.92);
  const dx=cos(yaw)*cos(lift),dy=sin(lift),dz=sin(yaw)*cos(lift);
  const head=offset(p,dx*radial,dy*radial-.286*q*q,dz*radial);
  const tail=offset(head,-dx*size*8,-dy*size*8+q*.029,-dz*size*8);
  const w=1-smooth(.3,1,q);
  const hue=i%4===0?hot:i%3===0&&!block?RED:cold;
  ink.streak(tail,head,size*.66,hue,-.91*w);
  ink.shard(head,size*1.35,size*.52,lift+q*7,hue,-w);
  if(i%5===0)ink.glow(head,size*3,size*3,cold,-.5*w);
 }
}

const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
function halo(ink,a,t,guard){
 if(!a?.guard||t<=0||t>=1)return;
 const k=smooth(0,.29,t)*(1-smooth(.57,1,t));
 const c=guard==='counter'?GOLD:guard==='dodge'?JADE:ICE;
 const p=at(a.guard,0,0,.098);
 const x=at(a.guard,1,0,.098).sub(p).normalize(),y=at(a.guard,0,1,.098).sub(p).normalize();
 const r=.208+.045*smooth(.06,.68,t)+.08*smooth(.67,1,t);
 const angle=TAU*(t*.52+.107);
 for(let i=0;i<2;i++){
  const theta=angle+i*PI;
  shock(ink,p,x,y,r,.021,c,-.89*k,theta,2.95);
  shock(ink,p,x,y,r+.022,.006,GOLD,-.84*k,.43-theta,2.78);
  const bead=p.clone().addScaledVector(x,r*cos(theta)).addScaledVector(y,r*sin(theta));
  star(ink,bead,.063,k,c,theta*.47);
 }
 star(ink,at(a.guard,0,0,.152),.21,k*.92,WHITE,angle*.3);
}
function grit(ink,p,t,power,water=false,heavy=false){
 if(!p||t<0||t>=1)return;
 const random=rng(heavy?775:359);
 const k=1-(1-t)**2;
 const alpha=(1-smooth(.28,1,t))*smooth(0,.093,t);
 const floor=offset(p,0,.019,0);
 const tone=water?STEEL:heavy?GOLD:DUST;
 if(heavy||water){
  const r=(.077+.49*k)*power;
  shock(ink,floor,X,Z,r,.042*(1-t),tone,-alpha*.7,t*2,4.7);
  shock(ink,floor,X,Z,r*.7,.017,tone,-alpha*.48,-1.7-t,4.1);
 }
 for(let i=0;i<(heavy?22:9);i++){
  const dir=random(0,TAU),w=random(.5,1.4);
  const r=(.043+random(.11,.427)*k)*power;
  const x=cos(dir)*r,z=sin(dir)*r;
  const lift=sin(PI*t)*w*power*(water?.127:.069);
  const q=offset(floor,x,lift,z);
  if(i<6)ink.glow(q,(.081+.119*k)*power*w,(.056+.07*k)*power,water?ICE:STONE,alpha*(heavy?.476:.338));
  const chip=offset(q,x*.22,lift*.62,z*.22);
  ink.shard(chip,alpha*w*.028*power,alpha*.011*power,t*7+dir,i%3?tone:water?ICE:SHADOW,alpha*.8);
  if(water||heavy&&i%3===0)ink.streak(q,chip,.007*power,tone,-.75*alpha);
 }
}

// The landing is taken from the path so dust stays where the boot touched
// down, even when the actor is already on the next step.
function steps(ink,a,e,t){
 if(!a||!e.path?.length)return;
 const route=e.path;
 const count=route.length-1;
 if(!count)return;
 const current=a.root.position,travel=t*count;
 if(a.walk?.event===e){
  for(const foot of a.walk.marks){
   const q=(a.walk.travel-foot.on)*2.87;
   if(!foot.on||q<0||q>1)continue;
   const id=route[Math.round(foot.at)];
   const wet=cell(id)?.kind==='~'&&!e.frame?.ice?.[id];
   grit(ink,V(foot.x,foot.y,foot.z),q,.59,wet);
  }
  return;
 }
 for(let i=0;i<count*3;i++){
  const stamp=(i+.33)/3;
  const q=(travel-stamp)*2.29;
  if(q<0||q>1)continue;
  const n=Math.floor(stamp),from=tile(route[n],e.frame),to=tile(route[n+1],e.frame);
  if(!from||!to)continue;
  const v=to.clone().sub(from),side=(i%2?.13:-.13);
  const pos=from.lerp(to,stamp-n);
  pos.x+=v.z*side;pos.z-=v.x*side;
  if(pos.distanceToSquared(current)>.81)continue;
  const wet=cell(route[Math.round(stamp)])?.kind==='~'&&!e.frame?.ice?.[route[Math.round(stamp)]];
  grit(ink,pos,q,a.id==='thorn'?.86:.56,wet);
 }
}

function dodge(ink,a,e,t){
 if(!a||t<.12||t>.94)return;
 const start=tile(e.from,e.frame)||a.root.position;
 const end=tile(e.to,e.frame)||a.root.position;
 const w=pulse(t,.123,.403,.738);
 grit(ink,start,age(t,.13,.42),.85,cell(e.from)?.kind==='~');
 grit(ink,end,age(t,.602,.34),.75,cell(e.to)?.kind==='~');
 if(w<=0)return;
 const anchor=a.root.position;
 const dir=anchor.clone().sub(start);
 if(dir.lengthSq()<.014)dir.copy(at(a.root,.29,0,-.209)).sub(anchor);
 const side=V(dir.z,0,-dir.x).normalize();
 for(let i=0;i<3;i++){
  let last;
  for(let n=0;n<=12;n++){
   const k=n/12;
   const p=anchor.clone().addScaledVector(dir,-(1-k)*1.12);
   p.y+=.32+.215*i+.095*sin(k*PI+.416*i)-.07*k;
   p.addScaledVector(side,(.282+.081*sin(k*PI))*(i===1?-1:1));
   const b=offset(p,0,.034*sin(k*PI),0);
   const v=k*(1-k)*3.2*w;
   if(last)ink.strip(last.p,last.b,p,b,i===1?RED:STEEL,i===1?GOLD:WHITE,-last.v,-v,.1);
   last={p,b,v};
  }
 }
}
function rush(ink,a,e,t,launch,landing){
 if(t<.032||t>.71)return;
 grit(ink,launch,age(t,.032,.347),1.04,cell(e.from)?.kind==='~',true);
 grit(ink,landing,age(t,.326,.38),1.23,cell(e.landing)?.kind==='~',true);
 const f=pulse(t,.057,.268,.474);
 if(!f)return;
 const stride=landing.clone().sub(launch),side=V(stride.z,0,-stride.x).normalize();
 const end=a.root.position,extent=end.clone().sub(launch);
 for(let i=0;i<3;i++){
  const s=i===0?-1:1;
  let prev;
  for(let n=0;n<=12;n++){
   const k=n/12;
   const foot=launch.clone().addScaledVector(extent,k);
   foot.y+=.179+.215*i+.176*sin(k*PI);
   foot.addScaledVector(side,s*(.184+.075*sin(k*PI)));
   const rim=offset(foot,0,(.021+.017*i)*sin(k*PI),0);
   const w=f*k*(1-k)*4;
   if(prev)ink.strip(prev.foot,prev.rim,foot,rim,i===2?SCARLET:RED,i===2?RED:GOLD,-prev.w,-w,.075);
   prev={foot,rim,w};
  }
 }
 star(ink,at(a.sword,0,.844,0),.132,f,WHITE,t*10);
}

function archery(ink,arrow,archer,target,t,miss,drawn,victim,blocked){
 if(!archer||!target||t<.316||t>.724)return;
 const launch=at(drawn.nocked);
 const axis=target.clone().sub(launch);
 const range=axis.length(),lift=clamp(.055*range,.072,.297);
 const start=at(drawn.nocked,0,0,.636);
 const travel=target.clone().sub(start);
 const u=age(t,.345,.115);
 const release=pulse(t,.313,.348,.413);
 const bow=at(archer.sword,-.01,.012,.016);
 star(ink,bow,.095,release,WHITE,-.66);
 if(u<0)return;
 const through=miss?1+min(.9,1.44/max(1,range)):1;
 const f=min(u,through),linger=miss?0:age(t,.46,.244);
 if(miss&&u>through||!miss&&linger>=1)return;
 const here=v=>offset(start.clone().addScaledVector(travel,v),0,4*v*(1-v)*lift,0);
 const front=here(f),v=travel.clone();v.y+=4*(1-2*f)*lift;v.normalize();
 if(u<.19)v.lerp(start.clone().sub(launch).normalize(),1-smooth(0,.19,u)).normalize();
 if(blocked&&linger>0){
  // An arrow stopped by the ward tumbles back off Mara's shield.
  front.addScaledVector(v,-.37*linger);
  front.y+=linger*(.23-.94*linger);
  v.applyAxisAngle(Y,linger*4.2).applyAxisAngle(X,linger*3.1);
 }else if(!miss&&linger>0&&victim?.torso){
  front.lerp(at(victim.torso,0,.233,.101),smooth(0,.14,linger));
 }
 arrow.position.copy(front);
 arrow.quaternion.setFromUnitVectors(Z,v);
 arrow.scale.setScalar(miss?1-smooth(through-.11,through,f):1-smooth(.34,1,linger));
 arrow.visible=true;
 const fade=miss?arrow.scale.x:1-smooth(0,.43,linger);
 const tail=front.clone().addScaledVector(v,-.601);
 const trail=archer.ally?GOLD:JADE;
 ink.streak(here(max(0,f-.47)),front,.016,trail,-.47*fade);
 ink.streak(tail,front,.009,WHITE,-.75*fade);
 ink.glow(front,.078,.078,trail,-.44*fade);
 star(ink,front,.082,fade,WHITE,.33);
}
function fall(ink,a,q){
 if(!a||q<.25||q>=1)return;
 const base=a.root.position;
 const hip=at(a.root,.04,0,-.164);
 const back=at(a.root,.041,0,-.516);
 grit(ink,hip,age(q,.46,.41),.97,false,true);
 grit(ink,back,age(q,.724,.273),1.25,false,true);
 const random=rng(1242);
 for(let i=0;i<18;i++){
  const theta=random(0,TAU),reach=random(.124,.555),rise=random(.32,1.07);
  const r=random(.01,.031),k=age(q,random(.27,.53),.448);
  if(k<0||k>1)continue;
  const f=pulse(k,0,.23,1);
  const p=offset(base,reach*cos(theta)+.051*sin(9*k),.12+rise*k,reach*sin(theta));
  ink.shard(p,r*f,r*.41*f,k*6+theta,i%4?GOLD:RED,-f);
  if(i%4===0)star(ink,p,.071,f*.67,WHITE,theta+k);
 }
}

function collision(ink,art,a,e,t,point,off,block,power,venom=false){
 const elapsed=t-off;
 spark(art,ink,point,elapsed,power,block,venom);
 if(!a||elapsed<0||elapsed>.244)return;
 if(block||e.kind==='bash'||e.kind==='charge'){
  const axis=at(a.root,1,0,0).sub(a.root.position).normalize();
  const travel=elapsed/.244;
  const r=.062+.408*(1-(1-travel)**2);
  shock(ink,point,axis,Y,r,.054*(1-travel),block?ICE:GOLD,-.94*(1-travel),-.62+travel,5.48);
 }
}
function edgePoint(actor,target){
 const hand=at(actor.sword),tip=at(actor.sword,0,actor.fen?1.305:.844,0);
 const axis=tip.clone().sub(hand);
 // First contact is at the front of the breastplate, slightly before the
 // blade reaches the centre of the opponent.
 const fraction=target.clone().sub(hand).dot(axis)/axis.lengthSq();
 return hand.lerp(tip,clamp(fraction-.127/axis.length()));
}

const physical=new Set(['strike','lunge','bash','parry','counter','dodge','spear','arrow','charge','guard','move','enemy-move','jump','defeat']);
export function impacts(art,units,giant=null){
 const get=id=>units[id]??units.get?.(id);
 const ink=marks(art.hidden);
 let arrow=null;
 const ghosts=new WeakMap();
 function copy(a){
  if(!ghosts.has(a))ghosts.set(a,swordRig(a));
  return ghosts.get(a);
 }
 function cut(a,e,t,seconds,height,distance){
  if(a?.sword)bladeTrail(ink,copy(a),a,e,t,seconds,height,distance);
 }
 return function update(e,progress,seconds=0,reduce=false){
  if(arrow)arrow.visible=false;
  if(!e||reduce){ink.finish();return}
  const t=clamp(progress),kind=e.kind,a=get(e.actor);
  const reaction=kind==='parry'||kind==='counter'||kind==='dodge';
  const attacker=reaction?get(e.attacker):a;
  const action=reaction?e.attack:kind;
  const blocked=kind==='parry'||kind==='counter';
  if(a&&physical.has(kind)){
   const from=tile(e.from,e.frame)||a.root.position;
   const to=tile(reaction?e.origin:e.to,e.frame)||from;
   const feet=kind==='lunge'?tile(e.landing,e.frame)||a.root.position:from;
   const height=to.y-feet.y,distance=Math.hypot(to.x-feet.x,to.z-feet.z)||1;
   function sample(unit,beat){
    const ghost=copy(unit);
    match(ghost,unit);
    const span=e.defeated?timeFor(e):1;
    animate(ghost,seconds-(t-beat)*span,e,beat,{height:unit===a?height:-height,distance});
    return ghost;
   }
   if(kind==='move'||kind==='enemy-move')steps(ink,a,e,t);
   if(kind==='jump'){
    grit(ink,from,age(t,.089,.37),1.07,cell(e.from)?.kind==='~',true);
    grit(ink,to,age(t,.804,.196),1.22,cell(e.to)?.kind==='~',true);
   }
   if(kind==='guard')halo(ink,a,t,e.guard);
   if(kind==='lunge')rush(ink,a,e,t,from,feet);
   if(kind==='dodge')dodge(ink,a,e,t);
   if(action==='arrow'&&attacker&&t>=.316&&t<=.724){
    // Both sides use the same release. A hit follows the actual victim's
    // recoil. Parts of the colossus can be several floors above their tile.
    arrow??=arrowMesh(art);
    const id=reaction?e.actor:e.damage?.[0]?.id||e.hits?.[0];
    const victim=get(id);
    const high=giant&&['hammer','halo','heart','censer'].includes(id);
    const release=sample(attacker,.3449);
    const target=high?V(...giant.anchor(id)):blocked&&a.guard?at(sample(a,.46).guard,0,0,.134):
      offset(reaction?from:to,0,id==='thorn'?.61:.89,0);
    // The heart and halo expose their front faces. The hand anchors sit
    // inside solid stone, so stop the shaft on the metal facing the bow.
    if(high&&(id==='hammer'||id==='censer')){
     const normal=at(release.nocked).sub(target).normalize();
     target.addScaledVector(normal,.665);
    }
    archery(ink,arrow,attacker,target,t,kind==='dodge',release,victim,blocked);
    if(!reaction)collision(ink,art,a,e,t,target,.46,false,high?1.17:.81,attacker.id==='extra');
   }
   if(action==='spear')cut(attacker,e,t,seconds,reaction?-height:height,distance);
   if(action==='charge'&&attacker){
    const base=attacker.root.position;
    grit(ink,base,age(t,.188,.345),1.13,false,true);
    const horn=at(attacker.neck,0,.382,-.008);
    star(ink,horn,.149,pulse(t,.16,.34,.482),GOLD,.53);
   }
   if((action==='charge'||action==='spear')&&!reaction&&t>.417&&t<.8){
    const point=action==='spear'?edgePoint(sample(a,.46),offset(to,0,.89,0)):at(a.neck,0,.013,.254);
    collision(ink,art,a,e,t,point,.46,false,action==='charge'?1.34:1.04);
   }
   if(blocked&&a.guard){
    const counter=kind==='counter';
    const contact=at(sample(a,.46).guard,0,0,.134);
    if(action==='spear'&&attacker)contact.lerp(at(sample(attacker,.46).sword,0,1.305,0),.63);
    if(action==='charge'&&attacker)contact.lerp(at(attacker.neck,0,.382,-.008),.61);
    halo(ink,a,age(t,.281,.388),kind);
    collision(ink,art,a,e,t,contact,.46,true,counter?1.06:1.31);
   }
   if(kind==='strike'||kind==='counter'||kind==='lunge'){
    const off=kind==='counter'?.61:.46;
    cut(a,e,t,seconds,height,distance);
    if(t>off-.04&&t<off+.335){
     const contact=edgePoint(sample(a,off),offset(to,0,.89,0));
     if(a.id==='smith'){
      const k=clamp((t-off)/.294),fade=pulse(k,0,.138,1);
      const ring=offset(to,0,.101,0);
      shock(ink,ring,X,Z,.129+.995*(1-(1-k)**2),.065,GOLD,-fade,.38*k);
      shock(ink,ring,X,Z,.127+.734*k,.031,WHITE,-.66*fade,-1.47+.28*k);
      for(const hit of (e.damage??[]).slice(1)){
       const tileAt=tile(hit.at,e.frame);
       if(tileAt)spark(art,ink,offset(tileAt,0,.571,0),t-off-.03,.747);
      }
     }
     collision(ink,art,a,e,t,contact,off,false,kind==='strike'?1.13:1.27);
    }
   }
   if(kind==='bash'&&a.guard){
    halo(ink,a,age(t,.139,.471),'counter');
    const point=at(sample(a,.46).guard,0,0,.152);
    collision(ink,art,a,e,t,point,.46,false,1.29);
   }
  }
  // The hero can block while a companion is caught by the same pulse.
  // Keep the glint local to each wounded ally so it reads on a wide shot.
  if(giant&&['slam','incense','toll','judgment'].includes(action)&&t>.426&&t<.797){
   for(const hit of e.damage||[]){
    const victim=get(hit.id);
    if(victim?.ally&&hit.amount>0)spark(art,ink,at(victim.torso,0,.231,.107),t-.46,.69,action==='toll');
   }
  }
  const fallen=e.defeated?.length?e.defeated:kind==='defeat'?[e.actor]:[];
  for(const id of fallen){
   const when=kind==='counter'&&id===e.attacker?.61:.46;
   fall(ink,get(id),age(t,when,1-when));
  }
  ink.finish();
 };
}
