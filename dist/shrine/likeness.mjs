import * as T from './vendor/three.module.min.js';
import {PI,TAU,sin,cos,rng,add,sub,mul,lerp,shift,tint,blend,unit,cross,up,clamp,smooth,FACE,SKIN,METAL,CLOTH,GLAZE,gilt,gold} from './forge.mjs';
const colors=['321916','4c2318','412015','2c1713','271110','5a2a19'];
const scarGold='dcab56';
const browShadow='542219';
// Cross sections through chin, lower jaw, zygoma, temples and crown. The
// painted eyebrows, eyes, philtrum and scar share a continuous UV mapping.
const rows=[
 [0,.013,.024,.062],[.005,.027,.037,.054],[.013,.041,.046,.048],
 [.024,.055,.061,.031],[.039,.063,.071,.019],[.058,.067,.078,.012],
 [.074,.071,.084,.006],[.092,.078,.089,.002],[.105,.08,.092,.000],
 [.122,.078,.094,-.002],[.134,.077,.096,-.003],[.15,.079,.095,-.005],
 [.177,.08,.089,-.007],[.197,.076,.085,-.009],[.217,.063,.073,-.012],
 [.232,.043,.053,-.012],[.241,.023,.031,-.018],[.246,.002,.003,-.019]
];
const section=(y,k)=>{
 let j=0;while(j<rows.length-2&&rows[j+1][0]<y)j++;
 const b=rows[j],c=rows[j+1],a=rows[Math.max(j-1,0)],d=rows[Math.min(j+2,rows.length-1)];
 const h=c[0]-b[0],t=clamp((y-b[0])/h);
 return (1-t)*(1-t)*((1+2*t)*b[k]+t*h*(c[k]-a[k])/(c[0]-a[0]))+
  t*t*((3-2*t)*c[k]+(t-1)*h*(d[k]-b[k])/(d[0]-b[0]));
};
function shape(t,y){
 const x=section(y,1)*sin(t),z=section(y,3)+section(y,2)*cos(t);
 const f=(a,b,c,d)=>Math.exp(-(((Math.abs(x)-a)/c)**2+((y-b)/d)**2));
 const nose=.026*f(0,.078,.0118,.011)+.014*f(0,.092,.0085,.022)+.0075*f(.011,.074,.006,.006);
 const mouth=.006*f(0,.049,.021,.005)+.006*f(0,.039,.018,.004)+.004*f(0,.016,.018,.01);
 const cheek=.011*f(.051,.095,.023,.023)+.004*f(.023,.077,.016,.014);
 const brow=.005*f(.036,.131,.026,.008)-.009*f(.035,.117,.022,.012)+.003*f(.035,.117,.009,.006);
 const temple=.003*f(.064,.142,.019,.026);
 return [x,y,z+(nose+mouth+cheek+brow+temple)*clamp(cos(t))];
}
function curve(m,path,radii,c,mat=GLAZE,n=6,count=14){
 const cr=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)),false,'centripetal');
 const pp=cr.getPoints(count).map(v=>v.toArray());
 const rr=pp.map((v,i)=>{
  const t=(radii.length-1)*i/count,j=Math.min(radii.length-2,Math.floor(t)),k=t-j;
  return radii[j]*(1-k)+radii[j+1]*k;
 });
 m.tube(pp,rr,c,mat,n);
}
export function likeness(m){
 const N=48,H=42;
 const pt=(i,j)=>{
  const t=(i/N-.5)*TAU,y=j*.246/H,p=shape(t,y);
  const n=unit(cross(sub(shape(t+.012,y),shape(t-.012,y)),sub(shape(t,y+.0007),shape(t,y-.0007))));
  const u=(632+p[0]*4430)/1254;
  return {p,n,uv:[u,1-(1124-y*4580)/1254]};
 };
 const shell=Array.from({length:H+1},(_,j)=>Array.from({length:N+1},(_,i)=>pt(i,j)));
 for(let j=0;j<H;j++)for(let i=0;i<N;i++){
  const q=[shell[j][i],shell[j][i+1],shell[j+1][i+1],shell[j+1][i]];
  m.quad(...q.map(o=>o.p),'ad7045',i>=12&&i<36?FACE:SKIN,q.map(o=>o.n),q.map(o=>o.uv));
 }
 m.fan(shell[0].map(o=>o.p),'80422e',SKIN);
 // The ears end behind the visible helix so there is no seam across the cheek.
 for(const s of [-1,1]){
  const ear=(x,y,z)=>[x*s,y,z];
  m.oval(ear(.078,.095,.002),[.012,.025,.013],'945037',SKIN,9,6,.86);
  curve(m,[ear(.081,.073,.008),ear(.089,.09,.009),ear(.092,.119,.003),ear(.081,.123,.001),ear(.077,.116,.012)],[.003,.0035,.004,.003,.001],'c38150',SKIN);
  m.oval(ear(.083,.067,.005),[.004,.008,.004],gilt,METAL,7,5,.75);
  m.rod(ear(.083,.063,.005),ear(.083,.044,.005),.0014,.001,gilt,METAL,6);
  m.oval(ear(.083,.045,.005),[.0037,.008,.0037],'ac3316',METAL,5,4);
 }
 // Layered, swept hair masses. Fine curls and the gilded pin stay attached
 // to the head joint, including during parries, shoulder checks and falls.
 m.oval([0,.146,-.035],[.094,.103,.097],colors[3],GLAZE,17,12,.77);
 m.oval([0,.088,-.13],[.078,.069,.061],colors[0],GLAZE,14,9,.65);
 const r=rng(1234);
 for(const s of [-1,1]){
  for(let i=0;i<9;i++){
   const k=i/8,x=(v)=>v*s;
   const path=[
    [.006+x(.069*k),.192-.052*k*k,.078-.041*k*k],
    [.006+x(.032+.047*k),.212-.067*k*k,.064-.031*k],
    [x(.061+.024*k),.219-.107*k*k,.035-.007*k],
    [x(.073+.02*k),.218-.11*k,-.005],
    [x(.071+.017*k),.201-.113*k,-.058],
    [x(.062+.01*k),.155-.073*k,-.102],
    [x(.025+.017*k),.088+.013*cos(k*8),-.142]
   ];
   const radii=[.001,.008,.014,.017,.017,.014,.006];
   const color=colors[(i+2)%colors.length];
   curve(m,path,radii,color,GLAZE,7,15);
   const edge=path.map((v,j)=>shift(v,x(radii[j]*(.4+k*.45)),radii[j]*(1-k)*.9,radii[j]*.32));
   curve(m,edge,[.0001,.001,.0011,.0017,.0007,.0008,.0001],i%3===0?'97512c':'64331e',GLAZE,3,14);
  }
  for(let i=0;i<4;i++){
   const d=i*.0036;
   curve(m,[[s*.069,.17,.047],[s*(.071+d),.128,.054],[s*(.079+d),.097,.03],[s*(.076+d),.084,.033],[s*(.079+d),.067-d,.043],[s*(.074+d),.055-2*d,.044]],[.004,.004,.003,.002,.001,.0001],r.pick(colors),GLAZE,5,19);
  }
 }
 for(let i=0;i<14;i++){
  const a=i/14*TAU;
  const spiral=(u,v,z)=>[u*sin(a+v),.083+u*cos(a+v),z];
  curve(m,[spiral(.061,0,-.106),spiral(.072,.29,-.142),spiral(.054,.66,-.177),spiral(.029,1.26,-.187),spiral(.004,1.68,-.184)],[.011,.016,.018,.013,.004],r.pick(colors),GLAZE,7,12);
 }
 for(let i=0;i<5;i++){
  const x=(i-2)*.012;
  curve(m,[[x,.204,.052],[x+.013,.233,.011],[x+.006,.244,-.022],[x-.012,.215,-.088],[x+.017,.136,-.126]],[.012,.016,.014,.013,.007],r.pick(colors),GLAZE,7,15);
 }
 const pin=(z,y)=>[-.103+.14*z,.155+y+.39*z,z];
 for(let i=-1;i<=1;i++){
  const z=.012+i*.017,p=pin(z,.028-.006*Math.abs(i));
  m.rod(pin(z,0),p,.0017,.0011,scarGold,METAL,6);
  m.oval(p,[.0029,.005,.0028],gilt,METAL,5,4);
 }
 m.rod(pin(-.018,0),pin(.04,0),.0025,.0018,gold,METAL,7);
}
