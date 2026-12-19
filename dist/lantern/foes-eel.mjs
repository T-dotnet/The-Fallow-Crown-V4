// A winding of copper plates grows out of the insulator. Each scale
// follows the spine's frame, including its seam and a splash of verdigris.
import {PI,TAU,sin,cos,zero,front,up,add,mul,lerp,sub,shift,unit,cross,
 tint,gold,gilt,brass,ENAMEL,METAL,GLOW,HORN,SCALE} from '../shrine/forge.mjs';
import {sides,figure,wire,eye,crystal,vane,night,spark,stud,line,bronze} from './foes-work.mjs';

const red='cb2c12',oxide='096c76',copper='f66e23',azure='248ac2',glaze=[oxide,azure,spark];
function winding(m,path,width,n,fin=false){
 // Parallel transport about the turn avoids kinks in the two long dorsal
 // wires. The last ring is buried inside the next section's ball socket.
 let axis=path(0)[1]>.1?front:up;
 const Q=line(n,t=>{
  const p=path(t),d=unit(sub(path(t+.001),path(t-.001))),x=unit(cross(d,axis));
  axis=cross(x,d);
  const z=axis,r=width(t);
  return (a,k=1)=>add(p,add(mul(x,sin(a)*k*r),mul(z,cos(a)*k*r)));
 });
 const loop=(i,r)=>line(10,t=>Q[i](t*TAU,r)).slice(1);
 m.fan(loop(0,1),oxide,ENAMEL);
 m.fan(loop(n,1),bronze,ENAMEL);
 for(let i=0;i<n;i++){
  const A=loop(i,.924),B=loop(i+1,1);
  m.join(A,B,j=>j<2||j>7?oxide:tint(j%2?copper:bronze,.88+.166*sin(i*2.83+j)),SCALE);
  m.join(B,loop(i+1,.918),i%4?brass:gilt,METAL);
  for(const s of sides){
   const a=s*1.587,K=Q[i],V=Q[i+1];
   m.tri(K(a,1),V(a-.424,1.01),V(a+.424,1.01),i%3?red:gilt,ENAMEL);
  }
  if(fin&&i%2===0){
   const q=Q[i](PI,.814),v=Q[i+1](PI,.811);
   vane(m,v,shift(q,0,-.065,-.164),.058,[1,.09,0],
    [red,bronze,gilt],[0,.047,-.022],true,METAL);
  }
 }
 for(const s of sides){
  wire(m,Q.map(P=>P(s*.831,1.03)),.007,gilt);
  wire(m,Q.map(P=>P(s*.627,1.01)),.0047,spark,GLOW,4);
 }
}
const turn=t=>TAU*(1.63*t-.856);
const coil=t=>[(.336-.138*t)*sin(turn(t)),.037+.406*t,(.326-.189*t)*cos(turn(t))];
const lower=t=>[.212*sin(t*PI)-.196*t,.344*t,-.078*sin(t*PI)];
const upper=t=>[-.118*sin(t*PI)+.217*t,.279*t+.043*sin(t*PI),.218*t];
function face(m){
 m.lathe(zero,[[-.069,.07,.168,0,.052],[-.025,.136,.236,0,.098],
  [.032,.151,.226,0,.08],[.097,.131,.146],[.149,.071,.073,0,-.036]],
  (j,i)=>j===3?oxide:i%3?copper:bronze,SCALE,14,0,.39);
 m.oval([0,.003,.299],[.073,.035,.046],oxide,ENAMEL,12,6);
 for(const s of sides){
  const X=(x,y,z)=>[s*x,y,z];
  eye(m,X(.109,.059,.138),.047,night);
  eye(m,X(.123,.066,.163),.029,spark,GLOW);
  eye(m,X(.135,.068,.18),.014,night);
  wire(m,[X(.024,.073,.239),X(.089,.119,.13),X(.159,.149,.019),X(.217,.213,-.159)],
   [.009,.029,.016,.002],gilt);
  for(let j=0;j<4;j++){
   const q=X(.107,.038-.016*j,.032),p=X(.296+j*.019,.187-.096*j,-.246+j*.026);
   vane(m,q,p,.066,[s*.55,.29,1],j%2?glaze:[red,copper,gilt],X(.043,.037,-.039),j%2?spark:gilt);
  }
  const horn=[X(.071,.116,0),X(.137,.253,-.162),X(.12,.311,-.289)];
  wire(m,horn,[.035,.025,.002],bronze,HORN,8);
  crystal(m,horn[1],X(.159,.391,-.132),.028,glaze,s,true);
  const moustache=[X(.036,.002,.312),X(.122,.027,.319),X(.26,.031,.312),
   X(.348,-.031,.267),X(.341,-.163,.139),X(.296,-.234,.007),X(.366,-.214,-.053)];
  wire(m,moustache,[.017,.012,.011,.009,.008,.006,.003],gilt);
  eye(m,moustache.at(-1),.019,spark,GLOW);
  for(let i=0;i<6;i++){
   const q=X(.083-.008*i,-.032,.115+.026*i);
   m.rod(q,shift(q,0,-.052+.018*(i%3),-.004),.013,.001,gilt,HORN,5);
  }
 }
 stud(m,[0,.116,.128],.029,.071,spark,true);
}
export function eel(art){
 const r=figure(art,'The lightning coil'),{part,base}=r;
 const tail=part(base,'Tail winding',zero,m=>winding(m,coil,t=>.029+.065*Math.min(1,2*t),39));
 const fin=part(tail,'Forked tail',coil(0),m=>{
  for(let i=0;i<5;i++)vane(m,zero,[-.196+.083*i,.393-.033*i,.086*i],.068,[0,.1,1],
   i%2?glaze:[red,copper,gilt],[.014,.063,.037],i===1?spark:true);
 });
 const trunk=part(tail,'Scales',coil(1),m=>{
  eye(m,zero,.102,bronze,METAL);
  winding(m,lower,t=>.094-.017*t,16,true);
 });
 const throat=part(trunk,'Crest',lower(1),m=>{
  eye(m,zero,.082,bronze,METAL);
  winding(m,upper,t=>.081+.027*t,11,true);
 });
 const head=part(throat,'Antennae',upper(1),face);
 const jaw=part(head,'Fangs',[0,-.054,.036],m=>{
  m.oval([0,-.011,.111],[.104,.035,.159],bronze,METAL,12,5);
  for(const s of sides){
   wire(m,[[s*.036,-.013,.243],[s*.047,-.064,.172],[s*.074,-.182,.067]],
    [.011,.012,.002],gilt);
   crystal(m,[s*.051,0,.21],[s*.049,.086,.205],.016,glaze,1);
  }
 });
 r.contact=r.socket(head,[0,-.022,.342]);
 r.pose=({t,move,wind,push,hit,fall,guard})=>{
  const breathe=sin(t*2.083),writhe=sin(t*3.156),f=1-fall;
  tail.scale.y=1-.213*wind-.332*fall+.243*push+.053*breathe*f;
  tail.rotation.y=.136*breathe*f+.157*move*writhe;
  fin.rotation.set(.19*move-.226*hit,.124*breathe*f,.348*writhe*f-.91*fall);
  trunk.rotation.set(.137*sin(t*2.418)*f-.561*wind+.716*push+.948*fall,
   -.186*move+.233*writhe*f,.143*breathe*f+.136*hit+.611*fall);
  throat.rotation.set(.047*writhe*f+.275*push-.244*hit+.241*guard+.77*fall,
   .114*writhe*f+.537*wind+.69*fall,.069*sin(t*1.81)*f+.227*hit);
  head.rotation.set(.117+.047*breathe*f-.815*push+.336*wind-.232*hit-.074*guard-.719*fall,
   -.252*writhe*f-.229*wind,.17*wind-.436*fall-.11*breathe*f);
  jaw.rotation.x=.09+.13*move+.451*wind+.315*push+.048*writhe*f;
 };
 return r;
}
