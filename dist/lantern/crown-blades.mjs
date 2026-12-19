// Wing-shaped sluice knives. Each fan sits on the elbow of a two-sided
// truss with a toothed axle. The hydraulic ram and weighted wrist have
// separate pivots, allowing one side to collapse while the other attacks.
import {group,shift,lerp,zero,TAU,cos,sin,smooth,METAL,STEEL,ENAMEL,GLOW} from '../shrine/forge.mjs';
import {both,ear,grain,wheel,ray,row,leaf,saffron,bronze,lapis,iron,night,
 edge,brass,pale,garnet,verdigris,ice,cast,stone,bolt,relief,wheelwork,blade,links,rim} from './crown-work.mjs';

function beam(m,s){
 const P=(x,y,z=0)=>[x*s,y,z];
 for(const d of both){
  const p=(x,y,z=0)=>P(x-d*.186,y+d*.175,z);
  const a=p(.079,.047),b=p(1.483,1.511);
  m.rod(a,b,.091,.122,iron,STEEL,10);
  m.rod(lerp(a,b,.098),lerp(a,b,.814),.116,.127,brass,METAL,9);
  m.rod(shift(a,0,0,.115),shift(b,0,0,.121),.031,.028,edge,STEEL,6);
  for(const t of [.116,.281,.608,.811])m.rod(lerp(a,b,t),lerp(a,b,t+.036),.146,.144,saffron,METAL,9,false);
 }
 const face=[P(-.244,.287,.147),P(.923,1.524,.154),P(1.537,1.693,.139),
  P(1.774,1.292,.138),P(.651,.119,.153)];
 relief(m,face,P(.952,.803,.272),lapis,ENAMEL,.261,saffron,.898);
 ear(m,P(.267,.393,.248),P(1.281,1.435,.313),1.109,5,leaf);
 wheel(m,P(0,0,.181),.294,.327,iron,STEEL,17);
 rim(m,P(0,0,.201),.258,.063,.028,saffron,14);
 stone(m,P(0,0,.209),.141,.144,garnet);
}

function knives(m,s,upper){
 const start=upper?4:0,end=upper?8:4;
 for(let i=start;i<end;i++){
  const a=-.49+i*.246,length=[2.139,2.324,2.453,2.454,2.482,2.684,2.748,2.963][i];
  const p=(r,z=0,u=0)=>[s*r*cos(a+u),r*sin(a+u),z];
  const root=p(.27,-.086-i*.029),tip=p(length,-.124-i*.021);
  const c=i%3===0?lapis:i%3===1?iron:verdigris;
  blade(m,root,tip,.231+i*.006,s*.164,c);
  // Etched side blades cross the dark outer edge. The pointed cut-outs
  // leave clear sky between the main knives, even at tactical scale.
  const z=-.045-i*.021;
  blade(m,p(.397,z,.03),p(length*.809,z,-.111),.087,-s*.032,i%2?iron:edge,false);
  grain(m,p(.682,z+.091,.067),p(length*.522,z+.071,.031),.061,saffron);
  const a0=p(.586,z+.046,.016),b=p(1.106,z+.037,.114);
  m.rod(a0,b,.052,.027,bronze,METAL,6);
  stone(m,p(.776,z+.101,.126),.071,.116,i%2?garnet:verdigris);
 }
 const arc=(u,r)=>[s*r*cos(u),r*sin(u),.031];
 const a=upper?.369:-.71;
 m.tube(row(13,t=>arc(a+t*1.049,.658)),.067,brass,METAL,6);
 m.tube(row(13,t=>arc(a+t*1.049,.723)),.018,leaf,METAL,5);
}

function brace(m,s){
 const p=(x,y,z=0)=>[x*s,y,z];
 const path=[p(-.522,.221),p(-.018,.903),p(.596,.732),p(.745,.034),p(.527,-.583),p(-.14,-.591)];
 relief(m,path,p(.046,.08,.112),night,STEEL,.264,brass,.934);
 for(let i=0;i<path.length;i++)bolt(m,shift(path[i],0,0,.023),.073,saffron);
 for(const d of both)blade(m,p(.011,.266,-.064),p(d*.341,1.401,-.107),.142,-s*d*.139,iron);
}

function counter(m,s){
 // A suspended, fluted weight. Its upper pivot stays on the elbow, and
 // the mass keeps hanging vertically while the arm changes angle.
 links(m,zero,[0,-.931,0],.067,6);
 m.lathe([0,-1.311,0],[[-.522,.043],[-.231,.238],[-.197,.241],[-.167,.216],[.143,.232],
  [.174,.251],[.229,.227],[.394,.076]],(j,i)=>j===3?i%2?lapis:iron:j%2?leaf:bronze,METAL,10);
 stone(m,[0,-1.311,.25],.109,.173,s<0?garnet:verdigris);
}

export function arm(root,paint,s){
 const id=s===-1?'left':'right',joint=group(root,[s*1.041,1.28,-.099]);
 joint.name=id+' arm';
 cast(joint,paint,'Bronze reach',m=>beam(m,s));
 const wrist=group(joint,[s*1.477,1.523,.116]);
 const bracket=cast(wrist,paint,'Sprung claw',m=>brace(m,s));
 const upper=cast(bracket,paint,'Upper knives',m=>knives(m,s,true),[0,0,-.101]);
 const lower=cast(bracket,paint,'Lower knives',m=>knives(m,s,false),[0,0,-.081]);
 const gear=cast(wrist,paint,'Wrist escapement',m=>wheelwork(m,zero,.584,14,lapis),[0,0,.234]);
 const flare=cast(wrist,paint,'Blade warning',m=>{
  rim(m,zero,.501,.044,.017,ice,24,GLOW);
  for(let i=0;i<7;i++)m.tri(ray(zero,.422,i*TAU/7-.274),ray(zero,.989,i*TAU/7),
   ray(zero,.422,i*TAU/7+.274),pale,GLOW);
  stone(m,zero,.266,.266,ice,GLOW);
 },[0,0,.352]);
 const weight=cast(wrist,paint,'Counterpoise',m=>counter(m,s),[s*.568,-.039,.04]);
 return (t,state)=>{
  const down=Math.max(smooth(.14,0,state[id]),state.loss,state.breach);
  const focus=state.side===0?.637:state.side===s?1:0;
  const live=1-down,wind=focus*state.wind*live,fire=focus*state.fire*live;
  const hit=focus*state.hit*live,cycle=sin(t*.989+s*.286)*live;
  const elbow=.029*cycle+.211*wind-.231*fire-.107*hit-.571*down;
  joint.rotation.z=s*elbow;
  const angle=.024*cycle+.183*wind-.103*fire-.032*hit;
  bracket.rotation.z=s*(angle+.026*cycle+.054*down);
  bracket.rotation.y=s*(.018*cycle+.167*wind-.217*fire+.815*down);
  // The carriers retract inside the axle as the steel blades strike.
  upper.position.x=lower.position.x=-s*(.19*fire+.078*down);
  lower.rotation.z=s*(.018*cycle+.142*wind-.197*fire+.727*down);
  upper.rotation.z=s*(.031*cycle+.331*wind-.222*fire-.604*down);
  gear.rotation.z=s*(1.761*elbow-.189*cycle+.19*wind+.481*fire);
  weight.rotation.z=-s*(elbow+.067*cycle+.171*fire);
  weight.scale.y=1-.379*down;
  flare.visible=wind+fire>.083;
  flare.scale.setScalar(.681+.383*wind+.726*fire);
  flare.rotation.z=.37*t+.628*s*fire;
 };
}
