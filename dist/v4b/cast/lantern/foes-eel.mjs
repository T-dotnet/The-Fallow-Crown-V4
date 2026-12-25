// A winding of copper plates grows out of the insulator. Each scale
// follows the spine's frame, including its seam and a splash of verdigris.
import {PI,TAU,sin,cos,zero,front,up,add,mul,lerp,sub,shift,unit,cross,
 tint,blend,rgb,clamp,gold,gilt,brass,ENAMEL,METAL,GLOW,HORN,SCALE} from '../../../shrine/forge.mjs';
import {sides,figure,crystal,night,spark,stud,line,bronze} from '../../../lantern/foes-work.mjs';
import {egg,bone,carve,mottle,grain,sweep,emit} from '../v3/command/spirit-sculpt.mjs';
import {mould,cord,tuft} from './foes-sculpt.mjs';

const red='cb2c12',oxide='096c76',copper='f66e23',ember='ffaf41',azure='248ac2',glaze=[oxide,azure,spark];
function winding(m,path,width,n,fin=false){
 // Parallel transport about the turn avoids kinks in the two long dorsal
 // wires. The last ring is buried inside the next section's ball socket.
 const fine=grain(m)===1,step=fine?3:2,around=fine?20:12,count=n*step;
 let axis=path(0)[1]>.1?front:up;
 const Q=line(count,t=>{
  const p=path(t),d=unit(sub(path(t+.001),path(t-.001))),x=unit(cross(d,axis));
  axis=cross(x,d);
  const z=axis,r=width(t);
  return (a,k=1)=>add(p,add(mul(x,sin(a)*k*r),mul(z,cos(a)*k*r)));
 });
 const rows=Q.map((K,i)=>{
  // Each plate swells towards its trailing edge, where the next laps it.
  const swell=i===count?1:.93+.07*((i%step)/(step-1||1));
  return Array.from({length:around},(_,j)=>K(TAU*j/around,swell));
 });
 const normals=rows.map((row,i)=>{
  const centre=path(i/count);
  return row.map(v=>unit(sub(v,centre)));
 });
 m.fan(rows[0],oxide,ENAMEL);
 m.fan(rows[count],bronze,ENAMEL);
 for(let i=0;i<count;i++){
  const plate=Math.floor(i/step);
  for(let j=0;j<around;j++){
   const k=(j+1)%around,a=TAU*(j+.5)/around;
   // The belly is verdigris; the flanks alternate copper and bronze in a
   // staggered course of scales.
   const belly=cos(a)<-.55,odd=(plate+Math.floor((j+(plate%2)*2)/(around/5)))%2;
   const c=rgb(belly?oxide:tint(odd?copper:bronze,.9+.13*sin(plate*2.83+a*3)));
   for(const [r,q] of [[i,j],[i,k],[i+1,k],[i,j],[i+1,k],[i+1,j]])emit(m,rows[r][q],normals[r][q],c,SCALE);
  }
 }
 for(let i=0;i<n;i++){
  // A brass seam rings every plate.
  const K=Q[(i+1)*step],V=Q[(i+1)*step-1];
  cord(m,line(around,t=>K(TAU*t,1.004)),.0042,i%4?brass:gilt,METAL,4,around);
  for(const s of sides){
   const a=s*1.587,root=Q[i*step](a,.99);
   tuft(m,root,K(a,1.06),width((i+.5)/n)*.36,sub(V(a,1),path((i+.6)/n)),zero,i%3?red:gilt,i%3?copper:ember,
    ENAMEL,.16,5);
  }
  if(fin&&i%2===0){
   const q=Q[i*step](PI,.814),v=Q[(i+1)*step](PI,.811),tip=shift(q,0,-.065,-.164);
   tuft(m,v,tip,.038,[1,.09,0],[0,.047,-.022],red,gilt,METAL,.14,12);
   cord(m,[v,add(lerp(v,tip,.5),[0,.06,-.022]),tip],[.005,.004,.0008],gilt,METAL,5);
  }
 }
 for(const s of sides){
  cord(m,Q.map(P=>P(s*.831,1.03)),.007,gilt,METAL,5,count);
  cord(m,Q.map(P=>P(s*.627,1.01)),.0047,spark,GLOW,4,count);
 }
}
const turn=t=>TAU*(1.63*t-.856);
const coil=t=>[(.336-.138*t)*sin(turn(t)),.037+.406*t,(.326-.189*t)*cos(turn(t))];
const lower=t=>[.212*sin(t*PI)-.196*t,.344*t,-.078*sin(t*PI)];
const upper=t=>[-.118*sin(t*PI)+.217*t,.279*t+.043*sin(t*PI),.218*t];
function stormEye(m,s){
 // Build along the cheek, with a swept outer corner under the gold crest.
 // The iris has a dark limbal ring and a thin band of light under the lid.
 const point=(u,v,d)=>[s*(.12+.031*u+.042*d),.063+.048*v+.012*u,.15-.042*u+.031*d];
 const ring=(w,h,z,k=0)=>line(28,t=>{
  const u=cos(t*TAU),v=sin(t*TAU);
  return point(w*u,h*v*(1-k*Math.abs(u)),z-.166*u*u*w*w);
 }).slice(1);
 const brow=ring(1.34,.83,-.25,.25),rim=ring(1.16,.64,.18,.39);
 const lid=ring(1.04,.529,.29,.45),edge=ring(.86,.417,.33,.47);
 const iris=ring(.462,.374,.39),disc=ring(.38,.337,.444),slit=ring(.122,.306,.484);
 m.fan(brow,bronze,SCALE,point(0,0,-.66));
 m.join(brow,rim,i=>i<13?oxide:bronze,ENAMEL);
 m.join(rim,lid,i=>i<13?gilt:gold,METAL);
 m.join(lid,edge,night,ENAMEL);
 m.join(edge,iris,i=>i<13?'03142c':'163852',ENAMEL);
 m.join(iris,disc,i=>i<13?'0a595f':'208da4',ENAMEL);
 m.join(disc,slit,i=>blend(i<13?'1d939c':spark,'fec566',i%3===0?.37:.096),ENAMEL);
 m.fan(slit,'02081d',ENAMEL,point(0,0,.524));
 const x=-s*.155;
 m.quad(point(x-.113,.087,.55),point(x,.244,.55),point(x+.116,.105,.55),point(x,.009,.55),'fffbd7',GLOW);
 m.tri(point(.084,-.254,.514),point(.271,-.205,.514),point(.21,-.104,.514),spark,GLOW);
}
function barbel(m,X){
 // Two continuous arcs, sweeping clear of the teeth even on the lunge.
 // A luminous pearl marks the end of each long, flexible conductor.
 const curve=(a,b,c,d,t)=>lerp(lerp(lerp(a,b,t),lerp(b,c,t),t),lerp(lerp(b,c,t),lerp(c,d,t),t),t);
 const root=X(.042,.004,.308),turn=X(.347,-.045,.255),tip=X(.373,-.193,-.06);
 const path=[...line(8,t=>curve(root,X(.133,.101,.37),X(.328,.043,.361),turn,t)),
  ...line(10,t=>curve(turn,X(.371,-.155,.123),X(.231,-.298,-.077),tip,t)).slice(1)];
 cord(m,path,path.map((_,i)=>.0023+.013*(1-i/18)**1.43),gilt);
 m.oval(tip,[.018,.018,.016],spark,GLOW,16,10);
}
// Domed brow, long snout and flared copper lips, moulded as one head.
function face(m){
 const solids=[egg([0,.045,.052],[.134,.108,.15],0),egg([0,.092,-.015],[.092,.078,.092],.04),
  egg([0,.008,.17],[.092,.072,.11],.05),egg([0,.012,.272],[.07,.052,.07],.03),
  egg([0,-.012,.3],[.075,.034,.05],.02),
  bone([0,.075,.13],[0,.038,.29],.03,.022,.028)];
 for(const s of sides)solids.push(egg([s*.066,-.014,.085],[.074,.062,.095],.04),
  bone([s*.052,.105,.17],[s*.13,.125,.09],.022,.018,.022),
  egg([s*.038,.024,.318],[.026,.022,.026],.014));
 for(const s of sides)solids.push(carve(egg([s*.148,.064,.163],[.058,.05,.052],.016)),
  carve(egg([s*.042,.018,.345],[.014,.012,.02],.005)));
 const f=mould(m,solids,.0115);
 f.skin(m,([x,y,z])=>{
  if(Math.hypot((Math.abs(x)-.042)/.019,(y-.018)/.017,(z-.338)/.028)<1)return night;
  if(y<-.028&&z>.1)return '1d4b52';
  // Overlapping scales, a copper crown and a bronze cheek.
  const row=Math.floor(z*34),cell=(Math.abs(x)*30+row*.5)%1,rim=((z*34)%1)<.2||cell<.13;
  const wash=.9+.2*mottle(x*48,y*48,z*30);
  const base=y>.108?oxide:Math.abs(mottle(x*11,y*11,z*9)-.5)>.11?copper:bronze;
  return mul(rgb(base),wash*(rim&&z<.24?.72:1));
 },SCALE);
 for(const s of sides){
  const X=(x,y,z)=>[s*x,y,z];
  stormEye(m,s);
  cord(m,line(14,t=>X(.042+.019*cos(TAU*t),.019+.015*sin(TAU*t),.338)),.0042,gilt,METAL,6);
  // Two rows of soldered gill covers angle towards the eye.
  for(let i=0;i<3;i++){
   const z=.059-i*.031;
   cord(m,[X(.12,.077,z+.008),X(.15,.034,z-.013),X(.144,.004,z),X(.102,-.027,z+.043)],
    [.002,.006,.007,.001],i===1?oxide:gilt);
  }
  cord(m,[X(.024,.092,.228),X(.089,.128,.14),X(.156,.149,.019),X(.217,.213,-.159)],
   [.009,.026,.016,.002],gilt);
  for(let j=0;j<4;j++){
   const q=X(.107,.038-.016*j,.032),p=X(.296+j*.019,.187-.096*j,-.246+j*.026);
   tuft(m,q,p,.05,[s*.55,.29,1],X(.043,.037,-.039),j%2?oxide:red,j%2?spark:gilt,ENAMEL,.14,14);
   cord(m,[lerp(q,p,.05),add(lerp(q,p,.5),X(.049,.042,-.031)),p],[.006,.0045,.0008],j%2?spark:gilt,METAL,5);
  }
  const horn=[X(.071,.116,0),X(.137,.253,-.162),X(.12,.311,-.289)];
  cord(m,horn,[.035,.025,.002],bronze,HORN,14);
  crystal(m,horn[1],X(.159,.391,-.132),.028,glaze,s,true);
  barbel(m,X);
  for(let i=0;i<6;i++){
   const q=X(.066-.008*i,-.026,.13+.03*i);
   cord(m,[q,shift(q,s*.003,-.025,0),shift(q,0,-.052+.018*(i%3),-.004)],[.012,.007,.0006],gilt,HORN,8);
  }
 }
 stud(m,[0,.152,.122],.029,.071,spark,true);
}
export function eel(art){
 const r=figure(art,'The lightning coil'),{part,base}=r;
 const tail=part(base,'Tail winding',zero,m=>winding(m,coil,t=>.029+.065*Math.min(1,2*t),39));
 const fin=part(tail,'Forked tail',coil(0),m=>{
  for(let i=0;i<5;i++){
   const tip=[-.196+.083*i,.393-.033*i,.086*i],bow=[.014,.063,.037];
   tuft(m,zero,tip,.048,[0,.1,1],bow,i%2?oxide:red,i%2?spark:gilt,ENAMEL,.14,14);
   cord(m,[zero,add(mul(tip,.5),add(bow,[0,0,.008])),tip],[.006,.004,.0008],i===1?spark:gilt,METAL,5);
  }
 });
 const trunk=part(tail,'Scales',coil(1),m=>{
  m.oval(zero,[.102,.102,.085],bronze,METAL,24,16,.95);
  winding(m,lower,t=>.094-.017*t,16,true);
 });
 const throat=part(trunk,'Crest',lower(1),m=>{
  m.oval(zero,[.082,.082,.068],bronze,METAL,22,14,.95);
  winding(m,upper,t=>.081+.027*t,11,true);
 });
 const head=part(throat,'Antennae',upper(1),face);
 const jaw=part(head,'Fangs',[0,-.054,.036],m=>{
  const f=mould(m,[egg([0,-.012,.075],[.092,.036,.085],0),bone([0,-.014,.11],[0,-.006,.245],.044,.028,.04),
   carve(egg([0,.028,.16],[.05,.022,.11],.012))],.011);
  f.skin(m,([x,y,z])=>y>-.004&&Math.abs(x)<.045&&z>.07?'7d2a3e':
   mul(rgb(bronze),(z*34)%1<.2?.7:.92+.2*mottle(x*48,y*48,z*30)),METAL);
  for(const s of sides){
   cord(m,[[s*.036,-.013,.243],[s*.047,-.064,.172],[s*.074,-.182,.067]],[.011,.012,.002],gilt,METAL,10);
   cord(m,[[s*.05,-.004,.212],[s*.052,.034,.214],[s*.049,.08,.206]],[.014,.009,.0007],'c9faff',HORN,9);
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
