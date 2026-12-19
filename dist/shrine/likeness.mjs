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
  if(i>=12&&i<36){
   m.quad(...q.map(o=>o.p),'ad7045',FACE,q.map(o=>o.n),q.map(o=>o.uv));
  }else{
   // Carry the deep plane of the jaw behind the ear. The frontal
   // projection of the portrait should never wrap up under the chin.
   for(const index of [0,1,2,0,2,3]){
    const {p,n,uv}=q[index];
    const plane=smooth(.011,.092,p[1]+.22*p[2]);
    const col=blend('6f301d','b86237',plane);
    m.v(p,n,tint(col,.86+.14*smooth(-.034,.005,p[2])),SKIN,uv);
   }
  }
 }
 m.fan(shell[0].map(o=>o.p),'6f301d',SKIN);
 // The ears end behind the visible helix so there is no seam across the cheek.
 for(const s of [-1,1]){
  const ear=(x,y,z)=>[x*s,y,z];
  m.oval(ear(.078,.095,.002),[.012,.025,.013],'9e492a',SKIN,12,7,.86);
  curve(m,[ear(.081,.073,.008),ear(.089,.09,.009),ear(.092,.119,.003),ear(.081,.123,.001),ear(.077,.116,.012)],[.003,.0035,.004,.003,.001],'af5b35',SKIN);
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

// The portrait moves about the atlas at y=.465. The nape belongs to the
// torso, with its top inside the skull so turning never exposes an end cap.
// The colour of the throat shares the jaw's deep ochres and reflected red
// from the collar, with the hollow below the chin kept in soft shadow.
export function throat(m,scaled=false){
 const profile=[
  [.369,.059,.049,-.004,'6d2a1c'],[.406,.047,.041,-.004,'863721'],
  [.425,.042,.039,-.005,'a24929'],[.442,.039,.037,-.006,'a2502e'],
  [.458,.038,.036,-.008,'984728'],[.469,.039,.036,-.009,'874125'],
  [.481,.042,.038,-.009,'77361f'],[.494,.043,.040,-.008,'944724'],
  [.508,.036,.034,-.006,'a95430'],[.522,.026,.027,-.005,'994324']
 ];
 const scale=scaled?[.83,1.055,.84]:[1,1,1],count=28;
 const rings=profile.map(([h,w,d,z,clay],j)=>Array.from({length:count},(_,i)=>{
  const a=TAU*i/count,f=cos(a),s=sin(a);
  const k=clamp((h-.412)/.08);
  const tendon=Math.exp(-((f-.81+.69*k)**2)/.027)*smooth(.394,.431,h)*(1-smooth(.48,.515,h));
  const ridge=.0022*tendon;
  const y=h+.005*(1-f)*smooth(.424,.467,h);
  const p=[(w+ridge)*s/scale[0],y/scale[1],(z+(d+ridge)*f)/scale[2]];
  const shade=.88+.12*f+.086*tendon-.2*smooth(.44,.476,h)*smooth(-.07,.73,f);
  const c=tint(blend(clay,'c36137',.24*Math.abs(s)*smooth(.429,.472,h)),shade);
  return {p,c};
 }));
 for(let j=0;j<rings.length;j++)for(let i=0;i<count;i++){
  const ring=rings[j];
  const side=sub(ring[(i+1)%count].p,ring[(i+count-1)%count].p);
  const rise=sub((rings[j+1]||ring)[i].p,(rings[j-1]||ring)[i].p);
  ring[i].n=unit(cross(side,rise));
 }
 for(let j=1;j<rings.length;j++)for(let i=0;i<count;i++){
  const a=rings[j-1],b=rings[j],u=(i+1)%count;
  for(const v of [a[i],a[u],b[u],a[i],b[u],b[i]])m.v(v.p,v.n,v.c,SKIN,[.33,.22]);
 }
}
