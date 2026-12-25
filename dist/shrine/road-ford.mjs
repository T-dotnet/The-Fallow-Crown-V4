// Alder Ford. The stone race runs high above the toll crossing. A little
// spillway drives a wheel which turns below the open gates.
import {Forge,PI,TAU,sin,cos,shift,arc,lerp,blend,tint,STONE,METAL,GLOW,WOOD,GLAZE,LEAF,CLOTH,FOAM,MOSAIC,
 gold,gilt,brass,ivory,ink} from './forge.mjs';
import {arch,basalt,chalk,oak,copper,slab,crag,star,crown,stamp,local,ray,strut,
 pillar,lantern,cord,pennon,tassels,rush} from './road-craft.mjs';
import {leaf} from './garden.mjs';
import {ledge} from './road-inlay.mjs';

const bark=['412421','2e1f21','542c20','643623','704126'];
const leaves=['b63c0d','c74b0a','dd6220','fc9022','f6b124','e79610','c4320c','eb7b13','ffc041','e2af39'];
const jasper=['5c1915','b83617','c52b12','952714','b2311c','741d16'];
const green='174444',teal='216c69';
const origin=[0,0,0];
const rim=(m,p,w,h,c=gold)=>m.lathe(p,[[0,w*.95],[h*.26,w],[h*.84,w],[h,w*.91]],(j,i)=>j===1?i%3?c:gilt:brass,METAL,16);
function stoneBank(ctx,p,k){
 const {base:m,r}=ctx;
 ledge(m,r,p,k*1.35,k*1.2,p[1]+.5,'504539',true);
 for(let i=0;i<13;i++){
  const a=i/13*TAU,q=arc(p,a,k*r(.38,.57),-r(.17,.61)*k);
  crag(m,r,q,k*r(.32,.68),k*r(.3,.52),Math.max(.47,q[1]+.37),r.pick(['51483d','5e523a','664e42','4e473d','534d3f']),i%2===0);
  if(i%2===1)rush(m,r,q,k*r(.24,.47),7,true);
 }
}
export function alder(ctx,p,k,main=false,lamp=main){
 const {r,prop,hues=leaves}=ctx;
 const trunk=shift(p,0,-.17);
 const mesh=prop(shift(p,-.16,k*1.96),1.32*k,m=>{
  const P=(x,y,z)=>shift(trunk,k*x,k*y,k*z);
  // Branches end inside the trunk or a spray. Only cap the trunk itself.
  const wood=(path,w,n=7)=>m.tube(path,w.map(v=>v*k),r.pick(bark),WOOD,n,n===10);
  for(let i=0;i<9;i++){
   const a=TAU*i/9;
   wood([P(.06,.68,.06),arc(trunk,a,.31*k,.35*k),arc(trunk,a-.17,.59*k,.19*k),arc(trunk,a+.22,.78*k,-.05*k)],[.124,.126,.069,.011],5);
  }
  const mainline=[P(0,0,0),P(.077,.64,.04),P(.38,1.02,-.04),P(.24,1.5,-.05),P(-.12,1.91,.094),P(-.27,2.38,-.1),P(-.02,2.85,-.37)];
  wood(mainline,[.32,.224,.24,.211,.167,.09,.015],10);
  for(let i=0;i<7;i++){
   const path=mainline.map((q,j)=>arc(q,i*.89-j*.24,k*[.32,.22,.236,.209,.16,.086,.015][j]));
   wood(path,[.044,.027,.02,.031,.023,.012,.002],4);
  }
  // The canopy is built in compact clusters around the end of each branch.
  // Between them is enough open sky to read the individual copper leaves.
  const n=main?14:10;
  for(let i=0;i<n;i++){
   const a=i*2.39,y=1.84+i*.094;
   const a0=mainline[i<6?2:i<10?3:4],reach=(i<9?r(1.02,1.62):r(.48,1.18))*k;
   const b=arc(a0,a-.32,reach*.39,k*r(.15,.43));
   const c=arc(P(-.14,y-.24,.06),a+.061,reach*.84);
   const end=arc(P(-.14,y,.06),a,reach);
   wood([a0,b,c,end],[.118,.085,.043,.012]);
   for(let j=0;j<3;j++){
    const t=a+j-1;
    const q=arc(end,t,r(.13,.5)*k,r(-.23,.29)*k);
    wood([lerp(b,c,.64),end,q],[.042,.022,.003],4);
    const hue=r.pick(hues),radius=r(.274,.461)*k;
    // Each branch carries a low, scalloped spray. Let the top catch
    // honey-coloured light over a broken skirt of russet underside.
    const layers=[[-.44,.29],[-.13,.94],[.19,.68],[.38,.24]].map(([y,w])=>[y*radius,w*radius,.86*w*radius]);
    const wash=l=>tint(blend(hue,['551d13','942611','f4b840'][l],r(.21,.54)),.81);
    m.lathe(q,layers,wash,LEAF,7,t,.27,(v,a,i,j)=>shift(v,r(-.16,.16)*radius,
     (r(-.14,.14)-(j===1&&i%2?.24:0))*radius,r(-.17,.17)*radius));
    for(let d=0;d<(main?34:19);d++){
     const angle=TAU*d*.618,spread=r(.38,1.08),lift=r(-.37,.38),high=d%4===0;
     const pos=arc(q,angle,spread*radius*(high?.46:1),(high?.35+.26*lift:lift)*radius);
     const tip=arc(pos,angle+.18*sin(d),r(.12,.313)*k,r(-.29,.022)*k);
     const w=k*r(.029,.072),roll=r(-1,1.24),c=tint(d%3?hue:r.pick(hues),r(.71,1.12));
     leaf(m,pos,tip,w,roll,blend(c,high?'ffd46a':'962e13',high?.29:.15));
    }
   }
  }
  if(lamp){
   const a=P(.38,1.16,.19);
   for(let i=0;i<3;i++)rim(m,shift(a,0,k*i*.055,-.206),.268*k,.035*k,i===1?'843020':gold);
   const b=P(.67,1.85,.56);
   strut(m,a,b,.027*k,brass);
   cord(m,b,P(.67,1.53,.56),.012,.03);
   lantern(m,P(.67,1.053,.56),.92*k,true,green);
  }
 });
 return mesh;
}
function toll(ctx){
 const {r,prop}=ctx;
 const center=[3.733,1.68,-2.929];
 stoneBank(ctx,[3.74,1.42,-2.98],1.881);
 const P=local(center);
 prop(P(0,1.08),1.32,m=>{
  for(let i=0;i<3;i++)slab(m,r,P(0,(i-2)*.128),2.02-.106*i,1.48-.072*i,.144,r.pick(chalk));
  // The toll packet under its red canopy can be seen above the east bank.
  m.box(P(0,.52,-.411),[1.75,1.04,.331],green,GLAZE);
  for(const s of [-1,1])for(const z of [-.473,.519]){
   pillar(m,r,P(.719*s,0,z),1.112,.101,chalk);
   if(z>0)lantern(m,P(.697*s,.16,.671),.706,true,'a75616');
  }
  for(const s of [-1,1]){
   const x=.496*s;
   m.box(P(x,.502,-.219),[.245,.97,.048],r.pick(jasper),CLOTH);
   strut(m,P(x-.112,.09,-.185),P(x-.112,.96,-.185),.014,gold);
   strut(m,P(x+.112,.09,-.185),P(x+.112,.96,-.185),.014,gold);
   star(m,P(x,.64,-.183),.101);
  }
  m.box(P(0,.29,.12),[1.07,.54,.42],ink,GLAZE);
  m.box(P(0,.556,.12),[1.17,.085,.5],gilt,METAL);
  m.box(P(0,.562,.12),[1.106,.094,.468],green,GLAZE);
  crown(m,P(0,.16,.335),.411);
  m.box(P(.02,.619,.13),[.63,.028,.297],ivory,CLOTH,.21);
  m.box(P(.02,.637,.13),[.11,.015,.309],'b11a0a',CLOTH,.21);
  m.lathe(P(0,.644,.178),[[0,.079],[.029,.073],[.031,.051]],'2076b7',GLAZE,10);
  for(const s of [-1,1]){
   const x=.44*s;
   m.rod(P(x,.696,-.047),P(x,.696,.297),.056,.056,'f9d99b',CLOTH);
   m.rod(P(x,.696,.057),P(x,.696,.098),.061,.061,brass,METAL);
  }
  m.box(P(0,1.151),[2.12,.119,1.65],green,GLAZE);
  m.box(P(0,1.223),[2.27,.063,1.75],gold,METAL);
  for(let i=0;i<15;i++)m.box(P((i-7)*.137,1.153,.829),[.049,.053,.019],gilt,METAL,PI/4);
  for(const s of [-1,1]){
   const E=(x,y)=>P(x,1.26+y*.619,(.895-.9*y)*s);
   for(let i=0;i<24;i++){
    const x=(i-12)*.095,w=.093;
    for(let j=0;j<5;j++){
     const a=j*.2,b=(j+1)*.2,d=j*.087/5;
     const q=(x,y)=>shift(E(x,y),0,0,d*s);
     m.quad(q(x,a),q(x+w,a),q(x+w,b),q(x,b),r.pick(jasper),GLAZE);
    }
    strut(m,E(x,0),E(x,1),.012,i%5?'902216':brass);
   }
   m.tri(P(1.07*s,1.246,.886),P(1.07*s,1.876),P(1.07*s,1.246,-.886),green,GLAZE);
   strut(m,P(s*1.118,1.26,.889),P(s*1.118,1.887),.026,gold);
  }
  strut(m,P(-1.16,1.884),P(1.16,1.884),.049,gilt);
  // A ribbed copper onion dome, with a ceramic drum and star finial.
  const prof=[[0,.38],[.071,.41],[.292,.375],[.344,.423],[.377,.401],[.47,.471],[.62,.49],[.759,.427],[.907,.261],[1.042,.059]];
  const q=P(0,1.736);
  m.lathe(q,prof,(j,i)=>j===0||j===3?gold:j<4?i%2?teal:green:j<7?'ca8023':'ffbf49',METAL,16,0,.24);
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   m.tube(prof.slice(4).map(([h,w])=>arc(q,a,w+.004,h)),.014,gilt,METAL,4);
   strut(m,arc(q,a,.402,.075),arc(q,a,.388,.284),.023,gold);
  }
  m.rod(P(0,2.71),P(0,3.126),.047,.015,gold,METAL);
  star(m,P(0,3.01,.028),.174,gilt);
  pennon(m,r,P(1.054,.215,.12),1.93,-.62,'90341a');
 });
}
export function race(ctx,wheelhouse=true){
 const {prop,r,base,art,animate}=ctx;
 const wet=['3b4c42','555548','575447','545945','675b50'];
 const F=local([-.95,0,-3.86]);
 prop(F(0,1.93),2.49,m=>{
  for(let j=-1;j<=1;j++){
   const x=j*1.55;
   const q=F(x,1.73,.41);
   arch(m,r,q,.598,.879,0,PI,.69,chalk,STONE,13);
   arch(m,r,shift(q,0,0,.031),.563,.601,0,PI,.114,gold,METAL,11);
   const e=shift(q,0,.697,.061);
   m.box(e,[.252,.249,.114],jasper[1],GLAZE);
   star(m,shift(e,0,0,.068),.141);
   for(const s of [-1,1])for(let i=0;i<4;i++){
    const p=shift(q,s*(.184+i*.161),.89,-.362);
    slab(m,r,p,.208,.699,.055+.183*i,r.pick(chalk),0,.017);
   }
   if(j!==0){
    for(let j=0;j<4;j++)tassels(m,r,shift(q,r(-.57,.57),1.053,.022),r(.36,.88),leaves,4);
   }
  }
  for(let i=0;i<4;i++){
   const x=(i-1.5)*1.55;
   for(let j=0;j<8;j++){
    const y=1.825-.271*j;
    slab(m,r,F(x,y,.04),j<2?.484:j<6?.357:.604,j<6?.895:1.04,.272,r.pick(j<3?chalk:wet),0,.039);
   }
   m.box(F(x,1.628,.493),[.229,.133,.029],green,GLAZE);
   crown(m,F(x,1.551,.519),.177);
   if(i!==1){
    pillar(m,r,F(x,2.722),.474,.084,wet);
    lantern(m,F(x,3.218),.906,true,green);
   }
  }
  slab(m,r,F(0,2.737),5.18,1.03,.161,'b69f70');
  m.box(F(0,2.72,.529),[5.153,.046,.032],gold,METAL);
  for(const side of [-1,1]){
   for(let i=-7;i<=7;i++){
    if(i===-2&&side===1)continue;
    const x=i*.337;
    slab(m,r,F(x,2.931,side*.42),.333,.208,.206,r.pick(chalk),0,.033);
   }
  }
  for(let j=0;j<11;j++)m.box(F((j-5)*.443,2.755,.044),[.439,.031,.579],r.pick(['297777','368985','439799']),FOAM);
  strut(m,F(-2.39,3.38),F(-.712,3.04),.024,gilt);
  pennon(m,r,F(-1.59,2.82,-.142),1.445,-.298);
  pennon(m,r,F(1.72,2.82,-.142),1.206,.298,green);
 });
 if(!wheelhouse)return;
 const wheel=[-1.18,1.031,-2.216],W=local(wheel);
 // Draft the race past the blades of the overshot wheel. Keep the stream
 // entirely beyond the playable shallows even while the wheel turns.
 const mill=prop(wheel,1.05,m=>{
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.079;
   for(let j=0;j<16;j++){
    const q=(s,t)=>F(-.69+s+.049*sin(t*4.29),2.779-2.772*t*t,.52+1.106*t-.067*t*t);
    const a=j/16,b=(j+1)/16;
    m.quad(q(x-.044,a),q(x+.044,a),q(x+.044,b),q(x-.044,b),r.pick(['bee4dd','528782','64a6ac','e3fff8']),FOAM);
   }
  }
  for(const s of [-1,1]){
   const p=W(.02+s*.331,-1.13,.205);
   strut(m,p,W(0,0,.206),.055,oak[2],WOOD,6);
   strut(m,W(s*.77,-.99,-.43),W(0,0,-.23),.059,oak[4],WOOD,6);
  }
  m.rod(W(0,0,-.513),W(0,0,.314),.097,.097,brass,METAL);
  // Vesna's icon belongs to the fixed axle. Only the enamel rays turn.
  const hub=W(0,0,.352),uv=a=>[.5+.456*cos(a),.523+.456*sin(a)];
  m.rod(W(0,0,.31),W(0,0,.348),.265,.251,green,GLAZE,20);
  m.ring(hub,.214,.249,gilt,METAL,20,'xy');
  for(let i=0;i<20;i++){
   const a=i*TAU/20,b=(i+1)*TAU/20;
   m.tri(hub,ray(hub,.214,a),ray(hub,.214,b),ivory,MOSAIC,null,[[.5,.523],uv(a),uv(b)]);
  }
 });
 const drum=new Forge();
 for(const s of [-1,1]){
  const p=[0,0,s*.175];
  drum.ring(p,.672,.799,'824120',WOOD,32,'xy');
  drum.ring(shift(p,0,0,.005),.771,.801,gold,METAL,32,'xy');
  for(let i=0;i<16;i++){
   const a=TAU*i/16;
   strut(drum,p,ray(p,.728,a),.031,i%2?oak[4]:gold,WOOD,5);
   if(s===1){
    const R=(w,a0,z)=>ray(origin,w,a+a0,z);
    drum.quad(R(.446,0,.208),R(.704,-.083,.208),R(.766,0,.208),R(.704,.083,.208),i%2?teal:jasper[1],GLAZE);
    drum.tri(R(.494,0,.212),R(.706,-.025,.212),R(.73,.027,.212),gilt,METAL);
    drum.quad(R(.704,0,-.214),R(.894,.069,-.214),R(.894,.069,.214),R(.704,0,.214),r.pick(oak),WOOD);
    strut(drum,R(.889,.063,-.226),R(.889,.063,.226),.021,gold);
   }
  }
 }
 const rotor=drum.bake(art.actors,art.paint,wheel);
 animate((t,view,reduce,state)=>{
  rotor.visible=mill.visible;
  rotor.rotation.z=t*.361+(state.turn-1)*.15;
 });
 for(let i=0;i<5;i++){
  const p=F(-.924-i*.131,.126,1.665);
  base.ring(p,.044,.087,'d2efdd',FOAM,8);
 }
}
export function ford(ctx){
 const {base:m,r,prop}=ctx;
 race(ctx);toll(ctx);
 for(const [x,y,z,k,primary] of [[-5.58,.773,-1.958,1.04,true],[-4.83,.52,-3.35,.73],[-3.81,.77,-3.78,.71],[5.16,.49,-1.63,.723],[5.07,.413,-3.21,.67],[1.43,.412,-4.46,.649]]){
  stoneBank(ctx,[x,y,z],k*1.049);
  alder(ctx,[x,y,z],k,primary);
 }
 for(const s of [-1,1]){
  const p=[s*4.793,.27,2.969];
  stoneBank(ctx,p,.678);
  prop(shift(p,0,.715),.477,m=>{
   pillar(m,r,p,1.04,.127,chalk);
   lantern(m,shift(p,0,1.05),.86,true,green);
   pennon(m,r,shift(p,.204*s,.115,-.25),1.702,s*.681,s===1?jasper[3]:green);
  });
 }
 for(let i=0;i<8;i++){
  const p=arc([-3.4,.11,3.65],i*.616+.6,r(.23,.82));
  rush(m,r,p,r(.35,.8),11,true);
  crag(m,r,shift(p,0,.023),r(.16,.42),r(.17,.54),.312,r.pick(basalt),true);
 }
}
