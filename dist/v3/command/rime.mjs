import {PI,TAU,sin,cos,arc,add,mul,lerp,shift,smooth} from '../../shrine/forge.mjs';
import {pearl,ice,sea} from '../../v2/effects-paint.mjs';
import {grain,place} from '../../v2/effects-strokes.mjs';

const deep=[.021,.151,.33],azure=[.019,.474,.749],quartz=[.514,.857,1];
const facets=[deep,azure,quartz,ice,azure,quartz];

// A tiny drop with a dark side and a silver reflection. The ink edge
// keeps the water visible on a snow-white coat and in direct sunlight.
function bead(f,p,r,a){
 const v=(x,y)=>add(p,add(mul(f.x,r*x),mul(f.y,r*y)));
 const top=v(0,1.52),left=v(-.701,-.144),right=v(.702,-.144),point=v(0,-.965);
 f.ink.facet(top,left,point,azure,deep,ice,.92*a);
 f.ink.facet(top,point,right,deep,quartz,azure,.94*a);
 f.light.tri(top,v(-.537,-.202),v(-.138,-.233),pearl,.92*a);
 f.light.tri(right,point,v(.109,-.39),ice,.77*a);
}

// Use the same articulated shoulder as the sleeve, even during a step.
// A second, smaller bead clings to the opposite cuff. The bodies without
// a human skeleton have drops at the outer edges of their breastplate.
export function dew(f,rig,p,time,seed,small,still,a){
 const sign=seed<.5?-1:1;
 // One larger drop on phones, on the nearer sleeve. Crossfade between
 // the two shoulders as the camera passes the front of the coat.
 const yaw=rig.root.rotation?.y||0;
 const near=small&&rig.arms?.[0]?.shoulder&&rig.arms[1]?.shoulder?
  smooth(-.162,.162,cos(yaw)*f.eye[0]-sin(yaw)*f.eye[2]):null;
 for(let i=0;i<(small&&near===null?1:2);i++){
  const side=i?-sign:sign,arm=rig?.arms?.[side<0?0:1];
  const opacity=near===null?1:side>0?near:1-near;
  if(opacity<.012)continue;
  const cuff=i&&!small;
  const phase=still?.327:(time*.413+seed+(cuff?.534:0))%1;
  const slip=smooth(.598,.971,phase);
  const flash=still?0:smooth(.236,.476,phase)*(1-smooth(.476,.674,phase));
  const root=cuff?arm?.elbow:arm?.shoulder;
  const anchor=root?place(root,[side*(cuff?.049:.096),cuff?-.085:.017,0]):
   add(shift(p,0,cuff?.644:1.027),mul(f.x,side*(cuff?.254:.284)));
  const q=add(shift(anchor,0,-.152*slip),mul(f.eye,root?.113:.154));
  const k=opacity*a*(still?.891:.44+.56*sin(phase*PI))*(1-smooth(.846,.986,phase));
  const size=(small?.061:i?.034:.044)*(.87+.22*flash);
  bead(f,q,size,k);
  if(!i&&!still&&!small)f.glow(q,size*1.758,sea,.237*k*flash);
 }
}

// A six-sided crystal leans away from the boot. Cull its far faces
// before blending so the facets retain a sharply cut silver edge.
function splinter(f,p,angle,h,r,a){
 const tip=arc(p,angle,r*.917,h);
 const edge=(q,u,w)=>arc(lerp(p,tip,u),q,w*r);
 for(let i=0;i<6;i++){
  const q=angle+i*PI/3,b=q+PI/3;
  if(sin(q+PI/6)*f.eye[0]+cos(q+PI/6)*f.eye[2]<-.015)continue;
  const lo=edge(q,0,.732),low=edge(b,0,.732);
  const left=edge(q,.586,1),right=edge(b,.586,1);
  const face=facets[i];
  f.ink.facet(lo,low,left,deep,azure,face,.861*a);
  f.ink.facet(low,right,left,deep,face,quartz,.881*a);
  f.ink.facet(left,right,tip,azure,face,pearl,.967*a);
  f.line(left,tip,.008,pearl,.647*a,.851*a);
  if(i%2===0)f.line(left,right,.008,ice,.442*a,.78*a);
 }
 return tip;
}

// The same shards sprout after a successful freeze, hold their place
// through the next order and fall apart as the lost activation passes.
export function rime(f,p,size,time,seed,small,still,a,thaw=0){
 if(a<.018)return;
 const count=small?4:6;
 const width=size*(.257+.112*thaw);
 const h=size*(.21+.79*a);
 for(let i=0;i<count;i++){
  const q=TAU*(i/count+seed),k=grain(i+seed);
  const reach=width*(.966+.319*k)+.361*thaw;
  const lift=thaw*(1-thaw)*(.814+.586*grain(i+3));
  const root=arc(p,q,reach,lift);
  const tip=splinter(f,root,q,(.272+.391*k)*h,(.067+.063*grain(i+2))*size*a,a);
  if(i%2===0){
   const shine=still?.54:.521+.32*sin(1.936*time+q);
   f.glow(tip,.113*size,ice,.58*shine*a);
   if(!small&&!still)f.gleam(tip,.092*size,pearl,.919*shine*a,q);
  }
  if(thaw>0){
   const fleck=arc(tip,q+.678,.251*thaw,.147*sin(PI*thaw));
   f.line(tip,fleck,.013,quartz,.03,.87*a);
  }
 }
 // Fractured blue edges meet between the crystals, low enough to
 // preserve the figure's stance, upper body and allegiance colours.
 for(let i=0;i<6;i++){
  const q=TAU*(i/6+seed);
  const A=arc(p,q,width*1.119,.043),B=arc(p,q+.824,width*1.117,.043);
  f.light.tri(A,B,arc(p,q+.412,width*1.264,.138*h),ice,.451*a);
  f.line(A,B,.013,pearl,.615*a,.721*a);
 }
}
