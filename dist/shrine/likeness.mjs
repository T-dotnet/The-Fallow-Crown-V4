import * as T from './vendor/three.module.min.js';
import {PI,TAU,sin,cos,rng,add,sub,mul,lerp,shift,tint,blend,unit,cross,clamp,smooth,FACE,SKIN,METAL,GLAZE,gilt,gold} from './forge.mjs';
const colors=['321916','4c2318','412015','2c1713','271110','5a2a19'];
const scarGold='dcab56';
// Cross sections through chin, lower jaw, zygoma, temples and crown. The
// painted eyebrows, eyes, philtrum and scar share a continuous UV mapping.
const rows=[
 // Turn the underside of the jaw back into the nape, centred around
 // the head pivot. The last roll is buried inside the moving collar.
 [-.033,.027,.024,-.005],[-.021,.036,.032,-.004],[-.013,.041,.038,-.003],
 [-.008,.043,.043,-.002],[-.005,.04,.051,.001],[-.003,.036,.056,.009],
 [-.0015,.032,.06,.017],[0,.031,.063,.023],[.005,.037,.066,.025],
 [.013,.046,.07,.024],[.024,.055,.071,.021],[.039,.063,.074,.016],[.058,.067,.078,.012],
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
 const flank=sin(t),front=cos(t);
 const angle=Math.exp(-(((y-.037)/.022)**2+((front+.28)/.42)**2));
 const chin=.014*smooth(.92,-.22,front)*smooth(-.022,-.001,y)*(1-smooth(.006,.055,y));
 const x=(section(y,1)+.004*angle)*flank,z=section(y,3)+section(y,2)*front;
 const f=(a,b,c,d)=>Math.exp(-(((Math.abs(x)-a)/c)**2+((y-b)/d)**2));
 const nose=.026*f(0,.078,.0118,.011)+.014*f(0,.092,.0085,.022)+.0075*f(.011,.074,.006,.006);
 const mouth=.006*f(0,.049,.021,.005)+.006*f(0,.039,.018,.004)+.004*f(0,.016,.018,.01);
 const cheek=.011*f(.051,.095,.023,.023)+.004*f(.023,.077,.016,.014);
 const brow=.005*f(.036,.131,.026,.008)-.009*f(.035,.117,.022,.012)+.003*f(.035,.117,.009,.006);
 const temple=.003*f(.064,.142,.019,.026);
 return [x,y+.003*angle+chin,z+(nose+mouth+cheek+brow+temple)*clamp(front)];
}
function sweep(path,radii,count){
 const cr=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)),false,'centripetal');
 const pp=cr.getPoints(count).map(v=>v.toArray());
 const rr=pp.map((v,i)=>{
  const t=(radii.length-1)*i/count,j=Math.min(radii.length-2,Math.floor(t)),k=t-j;
  return radii[j]*(1-k)+radii[j+1]*k;
 });
 return [pp,rr];
}
function curve(m,path,radii,c,mat=GLAZE,n=6,count=14){
 const [pp,rr]=sweep(path,radii,count);
 m.tube(pp,rr,c,mat,n);
}

// Each lock is a flattened curl. Brush marks twist with the broad face
// and die out as the lock tucks under its neighbour, including at the bun.
function tress(m,path,widths,dye,phase,bun=false){
 const steps=bun?12:15,[points,radii]=sweep(path,widths,steps);
 const centre=bun?[0,.087,-.126]:[0,.146,-.035];
 // Keep the rear sweep on the dome as its width tapers into the knot.
 if(!bun)for(const p of points){
  const [x,y,z]=sub(p,centre);
  const d=Math.hypot(x/.094,y/.103,z/.097);
  const lift=clamp(1.018/d-1,0,.27)*smooth(.041,-.019,p[2]);
  p[0]+=lift*x;p[1]+=lift*y;p[2]+=lift*z;
 }
 const sections=[0,.25,.34,.66,1.42,2.55,3.82,4.95,5.86];
 let prev;
 for(let j=0;j<=steps;j++){
  const t=j/steps,p=points[j],r=radii[j];
  const tangent=unit(sub(points[j+1]||p,points[j-1]||p));
  const plane=unit(cross(tangent,sub(p,centre))),normal=unit(cross(plane,tangent));
  const twist=.42*sin(phase+5.77*t)+.22*cos(t*8.7-phase);
  const lift=(.55+.11*sin(phase+3.1*t))*Math.sin(PI*t);
  const gleam=.54+.46*cos(phase+9*t);
  const row=sections.map((a,k)=>{
   const u=sin(a+twist),v=cos(a+twist);
   const light=clamp(.19+.81*v),depth=bun?.72:.63;
   const off=add(mul(plane,r*u),mul(normal,r*v*depth));
   const n=unit(add(mul(plane,u*depth),mul(normal,v)));
   const glaze=tint(dye,.58+.39*light+.27*lift);
   const brush=(k===1?.84:k===2?.11:k===8?.36:k===7?.02:.08);
   const c=blend(glaze,'bc6b33',brush*lift*gleam);
   return {p:add(p,off),c,n};
  });
  if(prev)for(let i=0;i<row.length;i++){
   const k=(i+1)%row.length;
   for(const v of [prev[i],prev[k],row[k],prev[i],row[k],row[i]])m.v(v.p,v.n,v.c,GLAZE);
  }
  prev=row;
 }
}
// The frontal painting ends before the helix. Keep the projection of the
// eyes, nose, lips and scar, easing only the edges onto the cheek planes.
// Ochre, sienna and raw umber at the portrait's two margins. Carry their
// local values around the masseter without projecting a second painted ear.
const edges=[
 '59260b a6551e b05e24 aa5c25 ad5e25 af5f26 b46328 ac5c22 a7581f aa5b22 a6571e 9a4d1b 8a3f14 813b14 924518 a8551e ab5720 b76125 b86125 b96429 a1541f 89471b 83441a 9a5322 8f4718 643315 542910 421d0b',
 '5e290c a65722 ac5f27 a05621 a0561f a55822 aa5d25 a95b23 a25520 a1541f 964e1e 8f4a1c 85421a 8a451c 86401a 94481e a05223 a35625 aa5d2b a65a28 964f22 84441c 6e3716 8b491e 814119 3c1c0b 3e1c0b 3c1a0a'
].map(row=>row.split(' '));
const projection=[.755,.788,.815,.841];
function sculpt(m){
 const N=48,H=42,chin=7,edge=10;
 const pt=(i,j)=>{
  const k=i-N/2,t=k*TAU/N,y=j<chin?rows[j][0]:(j-chin)*.246/H,p=shape(t,y);
  const n=unit(cross(sub(shape(t+.012,y),shape(t-.012,y)),sub(shape(t,y+.0007),shape(t,y-.0007))));
  const chinWidth=1-.49*(1-smooth(0,.027,y));
  const x=chinWidth*(Math.abs(k)<=6?p[0]:Math.sign(k)*section(y,1)*(projection[Math.abs(k)-7]??.841));
  const uv=[(632+x*4430)/1254,clamp(1-(1124-Math.max(0,y)*4580)/1254)];
  const back=smooth(edge,edge+5,Math.abs(k)),cheek=edges[k<0?0:1][j-chin]||'30150a';
  const jaw=smooth(.018,.046,y+.31*p[2]);
  const cut=smooth(.06,.009,p[2])*(1-smooth(.025,.064,y));
  const tone=blend('672e1a','a85328',jaw);
  const plane=blend(tone,'3a1910',smooth(.099,.161,y));
  const fold=blend(cheek,plane,back);
  const bounce=smooth(.019,.044,Math.abs(p[0]))*smooth(0,-.008,y);
  const underside=blend(blend('70331e','9a4726',bounce),'602b10',smooth(-.012,0,y));
  const c=tint(blend(underside,fold,smooth(-.001,.003,y)),(1.053-.11*cut)+.034*sin(i*8.4+j*9.3));
  return {p,n,uv,c};
 };
 const shell=Array.from({length:H+1+chin},(_,j)=>Array.from({length:N+1},(_,i)=>pt(i%N,j)));
 for(let j=0;j<H+chin;j++)for(let i=0;i<N;i++){
  const q=[shell[j][i],shell[j][i+1],shell[j+1][i+1],shell[j+1][i]];
  if(j>=chin&&i>=N/2-edge&&i<N/2+edge){
   m.quad(...q.map(o=>o.p),'ad7045',FACE,q.map(o=>o.n),q.map(o=>o.uv));
  }else{
   for(const index of [0,1,2,0,2,3]){
    const {p,n,uv,c}=q[index];
    m.v(p,n,c,SKIN,uv);
   }
  }
 }
}
export function likeness(m){
 sculpt(m);
 // The ears end behind the visible helix so there is no seam across the cheek.
 for(const s of [-1,1]){
  const ear=(x,y,z)=>[x*s,y,z];
  m.oval(ear(.079,.093,.005),[.011,.025,.014],'a04b26',SKIN,10,6,.89,
    ([x,y,z])=>[x+s*y*.12,y,z-y*.24]);
  m.oval(ear(.087,.092,.007),[.004,.015,.008],'753213',SKIN,8,4,.75);
  curve(m,[ear(.082,.071,.009),ear(.088,.08,0),ear(.094,.104,-.008),ear(.092,.115,-.004),ear(.088,.116,.011),ear(.084,.105,.017)],[.002,.003,.0036,.004,.003,.0013],'c57337',SKIN,6,12);
  curve(m,[ear(.086,.079,.012),ear(.091,.087,.004),ear(.092,.099,.004),ear(.091,.106,0)],[.001,.0023,.0021,.0004],'b96733',SKIN,5,7);
  m.oval(ear(.083,.072,.01),[.006,.007,.006],'ae5c30',SKIN,7,4,.89);
  m.oval(ear(.087,.07,.012),[.0044,.005,.0044],gilt,METAL,7,4,.75);
  m.rod(ear(.087,.067,.012),ear(.087,.046,.012),.0014,.001,gold,METAL,6);
  m.oval(ear(.087,.046,.012),[.0042,.008,.0042],'ad3415',METAL,6,4);
 }
 // Layered, swept hair masses. Fine curls and the gilded pin stay attached
 // to the head joint, including during parries, shoulder checks and falls.
 m.oval([0,.146,-.035],[.094,.103,.097],colors[3],GLAZE,17,12,.77);
 m.oval([0,.088,-.13],[.078,.069,.061],colors[0],GLAZE,14,9,.65);
 const r=rng(1234);
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   const k=i/7,phase=1.357*i+s*.367;
   const lift=.005*sin(phase)+.003*s;
   const path=[
    [.009*(1-k)+s*.066*k,.191-.054*k*k,.078-.022*k*k],
    [.008*(1-k)+s*(.028+.046*k),.214-.063*k*k+lift,.069-.02*k],
    [s*(.051+.034*k),.226-.085*k*k+lift,.041-.012*k*k+.003*sin(phase)],
    [s*(.071+.023*k),.218-.09*k+.004*cos(phase),.001],
    [s*(.068+.02*k),.198-.104*k+lift,-.052],
    [s*(.059+.013*k),.155-.088*k,-.1+.006*sin(phase)],
    [s*(.025+.017*k),.121-.049*k,-.139]
   ];
   tress(m,path,[.001,.011-.005*k,.021-.008*k,.019,.019,.016,.005],colors[(i+2)%colors.length],phase);
  }
  for(let i=0;i<3;i++){
   const d=i*.004,w=i===1?.0058:.0037,z=.037-.006*i-.003*s;
   const lock=[[s*.065,.172,.043],[s*(.069+d),.129,.052-d],[s*(.078+d),.105,z],
    [s*(.073+d),.084,z+.004],[s*(.073+d),.074-d,z+.014],[s*(.065+d*1.7),.055-2*d+.009*s,z+.006]];
   curve(m,lock,[w,w,w*.92,w*.51,w*.23,.00009],colors[i*2],GLAZE,5,15);
   if(i===1)curve(m,lock.map((p,j)=>shift(p,s*w*(j<3?.92:.32),0,.002)),[.0003,.0008,.00065,.0006,.0002,.00004],'95512b',GLAZE,3,15);
  }
  // Finer loose wisps sweep down behind the ear and into the scarf.
  curve(m,[[s*.072,.122,-.048],[s*.078,.081,-.042],[s*.066,.054,-.028],[s*.058,.039,-.034],[s*.059,.021,-.039]],
   [.006,.007,.004,.002,.00007],colors[2],GLAZE,6,12);
 }
 curve(m,[[.021,.21,.061],[.036,.212,.07],[.061,.191,.062],[.067,.173,.049],[.056,.16,.062]],
  [.002,.0024,.0017,.0009,.00007],'67301a',GLAZE,4,13);
 curve(m,[[-.009,.211,.067],[-.033,.197,.076],[-.062,.183,.058],[-.073,.154,.039],[-.065,.137,.055]],
  [.001,.002,.0019,.0011,.00007],'452015',GLAZE,4,13);
 for(let i=0;i<10;i++){
  const a=i/10*TAU,spiral=(u,v,z)=>[u*sin(a+v),.087+u*cos(a+v),z];
  const fold=.006*sin(a*4);
  tress(m,[spiral(.061,0,-.1),spiral(.074+fold,.27,-.142),spiral(.051,.74,-.174+fold),spiral(.027,1.32,-.188),spiral(.004,1.93,-.181)],
   [.009,.024,.023,.014,.003],r.pick(colors),i*1.76,true);
 }
 for(let i=0;i<5;i++){
  const x=(i-2)*.015;
  tress(m,[[.009+x*.23,.194,.076],[x*.7+.009,.213,.062],[x+.007,.239,.026],[x,.246,-.016],[x-.017,.212,-.087],[x+.018,.135,-.124]],
   [.001,.014,.02,.019,.022,.007],r.pick(colors),i*2.244);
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
  [.458,.036,.035,-.007,'914024'],[.469,.036,.035,-.008,'81391f'],
  [.481,.038,.037,-.009,'75321a'],[.494,.04,.038,-.009,'853e21'],
  [.508,.035,.034,-.007,'9c4e2c'],[.522,.026,.027,-.005,'934021']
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
