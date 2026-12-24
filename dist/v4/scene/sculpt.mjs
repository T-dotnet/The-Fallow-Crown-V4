// Mara's limbs, modelled again at a higher density. The colours, trim and
// proportions match cuirass.mjs. Everything is authored in the space of the
// piece it replaces, before the stance is fitted, so no joint moves.
import {Forge,PI,TAU,sin,cos,add,sub,mul,unit,cross,clamp,smooth,tint,lerp,METAL,CLOTH,gold,gilt,brass} from '../../shrine/forge.mjs';
import {LEATHER,STEEL,ENAMEL} from '../../shrine/materials.mjs';
import {pauldron} from '../../shrine/vestments.mjs';

const night='132335',navy='1a304a',sky='364f6a',black='191b24',clay='6a3520',leather='50211a',welt='9e5529',sole='291821',jade='17646e';
const bell=(x,at,w)=>Math.exp(-(((x-at)/w)**2));
const track=(rows,y,k)=>{
 let i=0;while(i<rows.length-2&&rows[i+1][0]<y)i++;
 const a=rows[i],b=rows[i+1],p=rows[i-1]||a,n=rows[i+2]||b,h=b[0]-a[0],t=clamp((y-a[0])/h);
 const m=(b[k]-p[k])/(b[0]-p[0]||1)*h,q=(n[k]-a[k])/(n[0]-a[0]||1)*h;
 return a[k]*(2*t**3-3*t*t+1)+m*(t**3-2*t*t+t)+b[k]*(3*t*t-2*t**3)+q*(t**3-t*t);
};

// A continuous surface. The angle runs along u and the height along v.
function skin(P){
 const S=(u,v,h=0)=>{
  const p=P(u,v);
  return h?add(p,mul(S.normal(u,v),h)):p;
 };
 S.normal=(u,v)=>unit(cross(sub(P(u+.004,v),P(u-.004,v)),sub(P(u,v+.004),P(u,v-.004))));
 return S;
}
function loft(m,S,[u0,u1,nu],[v0,v1,nv],colour,tag,h=0){
 const row=j=>Array.from({length:nu+1},(_,i)=>{
  const u=u0+(u1-u0)*i/nu,v=v0+(v1-v0)*j/nv;
  return {p:S(u,v,h),n:S.normal(u,v)};
 });
 let last=row(0);
 for(let j=1;j<=nv;j++){
  const next=row(j);
  for(let i=0;i<nu;i++){
   const q=[last[i],last[i+1],next[i+1],next[i]];
   m.quad(...q.map(o=>o.p),typeof colour==='function'?colour(i/nu,(j-.5)/nv):colour,tag,q.map(o=>o.n));
  }
  last=next;
 }
}
// Raised trim laid on the surface along a path of [u,v] points.
function trim(m,S,path,w,h,colour=gold,tag=METAL,closed=false,steps=8){
 const pts=[];
 for(let i=0;i<path.length-(closed?0:1);i++){
  const a=path[i],b=path[(i+1)%path.length];
  for(let k=0;k<steps;k++)pts.push([a[0]+(b[0]-a[0])*k/steps,a[1]+(b[1]-a[1])*k/steps]);
 }
 if(!closed)pts.push(path.at(-1));
 const p=pts.map(q=>S(...q)),n=pts.length;
 const rows=pts.map((q,i)=>{
  const a=p[closed?(i+n-1)%n:Math.max(0,i-1)],b=p[closed?(i+1)%n:Math.min(n-1,i+1)];
  const up=S.normal(...q),side=unit(cross(up,sub(b,a)));
  const width=typeof w==='function'?w(i/(n-1)):w;
  return [[-1,-.5],[-.8,.62],[0,1],[.8,.62],[1,-.5]].map(([x,y])=>add(p[i],add(mul(side,x*width),mul(up,y*h))));
 });
 for(let i=0;i<n-(closed?0:1);i++){
  const a=rows[i],b=rows[(i+1)%n];
  for(let k=0;k<4;k++)m.quad(a[k],a[k+1],b[k+1],b[k],colour,tag);
 }
 if(!closed){m.fan(rows[0],colour,tag);m.fan(rows.at(-1),colour,tag)}
}
const border=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
function plate(m,S,[u0,u1,nu],[v0,v1,nv],colour,h,edge=.0038){
 loft(m,S,[u0,u1,nu],[v0,v1,nv],colour,STEEL,h);
 const R=skin((u,v)=>S(u,v,h));
 // Close the underside, so the turned edge has real thickness.
 for(const [a,b] of [[[u0,v0],[u1,v0]],[[u1,v0],[u1,v1]],[[u1,v1],[u0,v1]],[[u0,v1],[u0,v0]]]){
  const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  for(let i=0;i<20;i++){const p=at(i/20),q=at((i+1)/20);m.quad(S(...p,-.003),S(...q,-.003),S(...q,h),S(...p,h),brass,METAL)}
 }
 trim(m,R,border(u0,u1,v0,v1),edge,.0032,gold,METAL,true,20);
 return R;
}
function buckle(m,S,u,v,w=.012){
 const p=S(u,v),n=S.normal(u,v),x=unit(cross([0,1,0],n)),y=cross(n,x);
 const at=(a,b,d)=>add(p,add(mul(x,a*w),add(mul(y,b*w),mul(n,d))));
 const path=Array.from({length:24},(_,i)=>{const t=i*TAU/24,c=cos(t),s=sin(t),r=1/Math.pow(c**4+s**4,.25);return at(c*r,s*r*.88,.006)});
 m.tube([...path,path[0]],.0026,gilt,METAL,7);
 m.rod(at(-1,0,.007),at(.9,0,.008),.002,.0014,gold,METAL,7);
}
const stud=(m,S,u,v,r,c=gilt)=>m.oval(S(u,v,.001),[r,r,r],c,METAL,12,8,1);

export function thigh(m,s){
 const rows=[[-.262,.052,.058],[-.225,.061,.068],[-.163,.074,.083],[-.09,.071,.081],[-.03,.058,.069],[.017,.044,.056]];
 const S=skin((u,v)=>{
  const y=-.262+.279*v,a=u*TAU;
  // Slack cloth gathers above the garter and twists toward the hip.
  const fold=.0032*sin(3*a+40*y*s+1.4*sin(2*a))*smooth(-.03,-.19,y)+.0027*sin(118*y+1.8*sin(a*2+s))*bell(y,-.19,.036);
  return [(track(rows,y,1)+fold)*sin(a),y,(track(rows,y,2)+fold)*cos(a)+.004*bell(y,-.13,.07)];
 });
 loft(m,S,[0,1,56],[0,1,44],(u,v)=>tint(black,1+.12*sin(v*31+u*19)),CLOTH);
 // The outside seam, then a stitched garter with a small buckle.
 trim(m,S,[[.25*s,.24],[.25*s,.97]],.0017,.0012,'33303a',CLOTH,false,40);
 const y=v=>(v+.262)/.279;
 trim(m,S,[[0,y(-.214)],[1,y(-.214)]],.0125,.0052,clay,LEATHER,false,56);
 for(const d of [-.0125,.0125])trim(m,S,[[0,y(-.214+d)],[1,y(-.214+d)]],.0027,.0066,d<0?brass:gold,METAL,false,56);
 buckle(m,skin((u,v)=>S(u,v,.005)),.12*s,y(-.214));
}

export function shin(m,s){
 const rows=[[-.256,.044,.052,.002],[-.222,.043,.052,.001],[-.18,.047,.058,-.001],[-.125,.058,.071,-.007],[-.08,.063,.076,-.008],[-.035,.058,.067,-.001],[.01,.057,.062,.004],[.034,.043,.047,.004],[.045,.012,.014,.004]];
 const S=skin((u,v)=>{
  const y=-.256+.301*v;
  const crease=.0016*sin(y*170+2*sin(u*2))*bell(y,-.02,.03)*(cos(u)<0?1:.2);
  return [(track(rows,y,1)+crease)*sin(u),y,track(rows,y,3)+(track(rows,y,2)+crease)*cos(u)];
 });
 const at=y=>(y+.256)/.301;
 loft(m,S,[-PI,PI,56],[0,1,48],night,LEATHER);
 // Greave. A raised keel and a flared lip keep a crisp light along the shin.
 const G=skin((u,v)=>{
  const y=-.212+.13*v,p=S(u,at(y)),n=[sin(u),0,cos(u)];
  const lift=.004+.0075*Math.pow(1-Math.min(1,Math.abs(u)/1.3),2.2)+.004*smooth(.82,1,v)+.005*smooth(.2,0,v);
  return add(p,mul(n,lift));
 });
 const R=plate(m,G,[-1.24,1.24,40],[0,1,24],u=>Math.abs(u-.5)<.12?sky:navy,.005);
 for(const d of [-1,1]){
  trim(m,R,[[d*.78,.05],[d*.72,.95]],.0021,.0016,gold,METAL,false,24);
  const point=[[d*.1,.09],[d*.43,.82],[d*.34,.42]];
  m.tri(R(...point[0],.0022),R(...point[1],.0022),R(...point[2],.0034),brass,METAL);
  trim(m,R,[[d*.1,.08],[d*.43,.86]],t=>.0008+.0021*sin(PI*t),.0022,gold,METAL,false,20);
  for(const v of [.12,.88])stud(m,R,d*1.09,v,.0043);
 }
 trim(m,R,[[0,.05],[0,.84]],t=>.0016+.0012*t,.0016,gilt,METAL,false,20);
 trim(m,R,[[0,.79],[.13,.88],[0,.97],[-.13,.88]],.002,.0026,gold,METAL,true,6);
 m.fan([[0,.81],[.1,.88],[0,.95],[-.1,.88]].map(p=>R(...p,.0015)),jade,ENAMEL,R(0,.88,.0045));
 // Two straps close the plate over the calf.
 for(const y of [-.186,-.112]){
  trim(m,S,[[1.2,at(y)],[2*PI-1.2,at(y)]],.0075,.0034,clay,LEATHER,false,40);
  buckle(m,S,PI-.5*s,at(y),.0088);
 }
 // Rolled fillets under the knee and above the boot.
 for(const [y,w,c] of [[-.069,.0066,gold],[-.235,.0056,brass]]){
  trim(m,S,[[-PI,at(y)],[PI,at(y)]],w,.0085,c,METAL,false,64);
  trim(m,S,[[-PI,at(y-.009)],[PI,at(y-.009)]],.0022,.0078,gilt,METAL,false,64);
 }
 // Poleyn: a deep dome, with a keel and a shell over the outside tendon.
 const K=skin((u,v)=>{
  const c=Math.sqrt(Math.max(0,1-.6*v*v)),wing=.012*smooth(.7,1.4,u*s)*(1-v*v);
  const keel=.007*Math.pow(1-Math.min(1,Math.abs(u)/1.5),2);
  return [(.066+wing)*sin(u)*c,.004+.062*v,.014+(.07+keel)*cos(u)*c+.006*(1-v*v)];
 });
 const Q=plate(m,K,[-1.45,1.45,44],[-.94,.94,26],(u,v)=>Math.abs(v-.5)<.36&&Math.abs(u-.5)<.37?navy:night,.005);
 trim(m,Q,[[0,-.8],[.42,0],[0,.8],[-.42,0]],.0052,.005,gold,METAL,true,12);
 trim(m,Q,[[0,-.52],[.26,0],[0,.52],[-.26,0]],.002,.0034,gilt,METAL,true,12);
 m.fan([[0,-.45],[.22,0],[0,.45],[-.22,0]].map(p=>Q(...p,.001)),night,ENAMEL,Q(0,0,.005));
 for(const d of [-1,1])for(const v of [-.62,.62])stud(m,Q,d*1.2,v,.0046);
}

// A turned leather boot. The outline narrows through the arch and the toe
// springs clear of the ground, on the same sole height as the original.
export function boot(m,s){
 const rows=[[-.066,.060,.116,.043],[-.05,.0635,.117,.043],[-.034,.0615,.111,.040],[-.018,.056,.096,.031],[-.002,.0505,.077,.018],[.014,.048,.064,.009],[.032,.049,.059,.006],[.046,.051,.06,.005]];
 const outline=c=>1-.17*bell(c,-.22,.3)-.13*smooth(-.35,-1,c)-.10*smooth(.6,1,c);
 const S=skin((a,v)=>{
  const y=-.066+.112*v,low=1-smooth(-.03,.012,y),c=cos(a);
  const width=track(rows,y,1)*(1-low+low*outline(c));
  // The ball of the foot sits outside, the big toe carries further forward.
  const lean=.007*s*low*smooth(.1,.9,c);
  const flex=.0024*sin(y*225+2*c)*bell(y,-.008,.02)*smooth(-.2,.6,c)+.002*sin(y*190)*bell(y,.01,.02);
  return [(width+flex)*sin(a)-lean,y+.005*low*smooth(.7,1,c),track(rows,y,3)+(track(rows,y,2)+flex)*c];
 });
 const at=y=>(y+.066)/.112;
 loft(m,S,[-PI,PI,72],[0,1,40],(u,v)=>v>.86?leather:clay,LEATHER);
 // Sole, welt and a separate heel. The arch stays clear of the floor.
 const N=72,edge=(grow,y,lift=0)=>Array.from({length:N},(_,i)=>{
  const a=i*TAU/N,p=S(a,.01),n=unit([p[0],0,(p[2]-.043)*.4]);
  const arch=lift*bell(cos(a),-.2,.24)+.004*smooth(.75,1,cos(a));
  return [p[0]+n[0]*grow,y+arch,p[2]+n[2]*grow];
 });
 const rings=[edge(-.004,-.074,.012),edge(.0035,-.073,.012),edge(.005,-.068,.004),edge(.0045,-.0635),edge(-.002,-.061)];
 rings.slice(1).forEach((r,i)=>m.join(rings[i],r,i>1?welt:sole,LEATHER));
 m.fan([...rings[0]].reverse(),sole,LEATHER,[0,-.069,.043]);
 for(let i=0;i<N;i+=2){
  const a=i*TAU/N,b=a+TAU/N*.9,q=(t,y)=>add(S(t,.01),mul(unit([sin(t),0,cos(t)*.6]),y));
  m.rod(add(q(a,.0025),[0,.0062,0]),add(q(b,.0025),[0,.0062,0]),.0011,.0011,'d09454',CLOTH,5);
 }
 // Steel toe cap with a rolled brass edge, cut as a shallow point.
 const tip=u=>.52-.15*Math.abs(u)**1.5;
 const T=skin((u,v)=>S(u,.05+v*tip(u)));
 loft(m,T,[-1.02,1.02,40],[0,1,16],(u,v)=>v>.7?sky:navy,STEEL,.0048);
 const C=skin((u,v)=>T(u,v,.0045)),row=(v,n=24)=>Array.from({length:n+1},(_,i)=>[-1.02+2.04*i/n,v]);
 trim(m,C,row(1),.0042,.0034,gold,METAL,false,2);
 trim(m,C,row(.84),.0016,.0018,brass,METAL,false,2);
 for(const d of [-1,1])trim(m,C,[[d*1.02,0],[d*1.02,1]],.0032,.003,brass,METAL,false,12);
 // Instep straps, a folded cuff and a heel seam.
 for(const [y,k] of [[-.004,.0072],[.019,.0062]]){
  trim(m,S,[[-PI,at(y)],[PI,at(y)]],k,.0042,leather,LEATHER,false,72);
  buckle(m,skin((u,v)=>S(u,v,.003)),.95*s,at(y),.0085);
 }
 trim(m,S,[[-PI,at(.04)],[PI,at(.04)]],.0085,.0062,clay,LEATHER,false,72);
 trim(m,S,[[-PI,at(.033)],[PI,at(.033)]],.0024,.0072,gold,METAL,false,72);
 trim(m,S,[[PI,.05],[PI,.6]],.003,.002,welt,LEATHER,false,16);
}

export function sleeve(m,s){
 const rows=[[-.228,.05,.05],[-.17,.056,.057],[-.1,.063,.065],[-.03,.069,.07],[.02,.061,.062],[.052,.03,.031]];
 const S=skin((u,v)=>{
  const y=-.228+.28*v,a=u*TAU;
  const fold=.0034*sin(96*y+1.9*sin(a+s)+a)*bell(y,-.185,.055);
  return [(track(rows,y,1)+fold)*sin(a),y,(track(rows,y,2)+fold)*cos(a)];
 });
 loft(m,S,[0,1,48],[0,1,36],(u,v)=>tint(black,1+.1*sin(v*37+u*17)),CLOTH);
 pauldron(m,s);
}

// Swap the four low density limb pieces on a newly built rig. Leave the
// face, armour, cloak, shield and sword to the curved subdivision.
export function sculptLimbs(actor){
 const swap=(joint,make,sign)=>{
  const mesh=joint.children.find(o=>o.isMesh),m=new Forge();
  make(m,sign);
  mesh.geometry.dispose();
  mesh.geometry=m.geometry();
 };
 for(const {thigh:t,shin:k,foot,sign} of actor.legs){swap(t,thigh,sign);swap(k,shin,sign);swap(foot,boot,sign)}
 for(const {shoulder,sign} of actor.arms)swap(shoulder,sleeve,sign);
 return actor;
}
