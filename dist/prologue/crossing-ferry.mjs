import {PI,TAU,sin,cos,shift,lerp,tint,arc,WOOD,METAL,CLOTH,ivory,gold,brass,gilt} from '../shrine/forge.mjs';

const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const oak='78442d',pitch='391e22',rope='d2a56b',lacquer='a12618',green='1b5963';
const sides=[-1,1];

// The bending strakes, bronze gunwales and hand-spliced painter share a
// single mesh. All coordinates are relative to the boatman's seat.
export function ferry(m){
 const gunwale=(s,t,d=0,h=0)=>[s*(1.146-.263*t-.854*t*t+d),.823+.246*t*t+.105*t**9+h,-.52-4.03*t];
 for(const s of sides){
  const rail=(d,h)=>path(20,t=>gunwale(s,t,d,h));
  let last=rail(-.21,-.693);
  for(const [d,h,c,mat] of [[-.108,-.412,oak,WOOD],[-.083,-.335,pitch,WOOD],[-.058,-.222,oak,WOOD],
    [-.075,-.188,gold,METAL],[-.084,-.058,'592722',WOOD],[-.107,-.041,brass,METAL],
    [-.102,.006,gold,METAL],[-.081,.026,oak,WOOD],[.063,.028,'b46c37',WOOD],
    [.076,.011,gold,METAL],[.041,-.557,pitch,WOOD]]){
   const next=rail(d,h);
   m.join(last,next,c,mat,false);last=next;
  }
  for(let i=0;i<17;i++){
   const t=.037+i*.056,q=gunwale(s,t,-.084,-.112);
   m.oval(q,[.018,.023,.022],gold,METAL,6,3);
   const stripe=(z,h)=>gunwale(s,t+z,-.032,h);
   m.fan([stripe(-.019,.032),stripe(0,.038),gunwale(s,t,.039,.032),stripe(.02,.032)],
    i%3?brass:gold,METAL,gunwale(s,t,.002,.039));
  }
  for(let k=0;k<5;k++){
   const f=(d,h)=>gunwale(s,.16+k*.14,d,h);
   m.tube([f(-.095,-.096),f(-.16,-.246),f(-.215,-.494)],[.041,.078,.083],pitch,WOOD,6,true);
  }
 }
 // Tarred inner skin behind the plank seams, so reflected sky never
 // flashes through the bottom of the boat as the water rises.
 const lining=s=>path(20,t=>gunwale(s,t,-.04,-.426+.231*t));
 m.join(lining(-1),lining(1),'21131a',WOOD,false);
 for(let i=0;i<19;i++){
  const a=i/19,b=(i+.971)/19;
  const plank=(s,t)=>gunwale(s,t,-.132,-.371+.24*t);
  m.quad(plank(-1,a),plank(1,a),plank(1,b),plank(-1,b),tint(oak,.81+.13*cos(i*1.29)),WOOD);
 }
 // Foredeck of quarter-sawn red oak, bordered in green lacquer.
 for(let i=0;i<6;i++){
  const a=.51+i*.08,b=a+.078;
  const P=(s,t)=>gunwale(s,t,-.072,-.094);
  m.quad(P(-1,a),P(1,a),P(1,b),P(-1,b),i%2?'915031':'87442b',WOOD);
 }
 const post=[0,.759,-3.237];
 m.lathe(post,[[0,.11],[.172,.105],[.206,.124],[.24,.084],[.421,.082],[.449,.127],[.478,.133],[.494,.115]],
  i=>[pitch,green,brass,oak,gold,'b07333',gilt][i],WOOD,10);
 for(let i=0;i<5;i++){
  m.tube(path(19,t=>arc(post,t*TAU,.104,.233+.038*i)),.021,tint(rope,1-.065*i),WOOD,6);
 }
 for(const s of sides){
  const p=shift(post,s*.102,.309);
  const q=gunwale(s,.302,-.043,.042);
  const knot=(t,h=0)=>shift(lerp(p,q,t),0,h-.212*sin(t*PI),0);
  m.tube(path(28,knot),.024,'543627',WOOD,7);
  for(const turn of [0,PI]){
   const strand=t=>shift(knot(t),cos(t*102+turn)*.019,sin(t*102+turn)*.019,-cos(t*102+turn)*.012);
   m.tube(path(124,strand),.021,turn?'d4ac73':'ab7540',WOOD,5);
  }
  m.tube([q,shift(q,.043*s,-.042,.016),shift(q,.148*s,-.39,.124)],.035,rope,WOOD,6);
 }
 // Carved kingfisher. The bird faces a little across the river so that
 // the bronze beak, enamel throat and pearl in the eye catch the dawn.
 const p=[0,.827,-4.413];
 m.lathe(p,[[0,.129,.151],[.294,.107,.184],[.366,.151,.174],[.422,.138,.154],[.531,.074,.106,.018,-.081],[.612,.077,.108,.061,-.115]],
  i=>[oak,green,gold,green,green][i],WOOD,9);
 const head=shift(p,.068,.634,-.134);
 m.oval(head,[.107,.089,.133],green,WOOD,11,6);
 m.rod(shift(head,.013,-.029,0),shift(head,.267,-.049,-.076),.063,.005,gold,METAL,6);
 m.oval(shift(head,.071,.005,.085),[.029,.024,.014],gilt,METAL,7,4);
 m.oval(shift(head,.075,.005,.094),[.014,.014,.01],pitch,WOOD,7,4);
 // Copper and ivory feathers on the back of the bird's head sweep
 // into the inlay between its wings.
 for(const s of sides){
  const line=[[.059,.609,.013],[.071,.529,.013],[.093,.404,.097],[.044,.344,.158],[0,.327,.169]];
  m.tube(line.map(([x,y,z])=>shift(p,x*s,y,z)),.011,gilt,METAL,5);
 }
 for(let i=0;i<3;i++){
  const tip=shift(head,-.101-i*.031,.059-i*.038,.058);
  m.tri(shift(head,-.049,.055-i*.039,.095),tip,shift(head,.047,.051-i*.041,.114),i?gold:ivory,METAL);
 }
 const feather=[[.344,.154],[.393,.163],[.453,.13],[.537,.046],[.623,.002]];
 for(const s of sides){
  for(let j=1;j<feather.length;j++){
   const [y,z]=feather[j],[v,w]=feather[j-1];
   m.quad(shift(p,0,v,w),shift(p,.023*s,v,w-.011),shift(p,.023*s,y,z-.011),shift(p,0,y,z),s>0?gilt:gold,METAL);
  }
 }
 m.oval(shift(p,0,.41,.163),[.048,.057,.013],gold,METAL,8,4);
 m.oval(shift(p,0,.41,.172),[.032,.042,.014],lacquer,CLOTH,8,4);
 for(const s of sides)for(let j=0;j<4;j++){
  const a=shift(p,s*.036,.49,.011),b=shift(p,s*(.193-j*.026),.652-j*.064,.166);
  const c=shift(p,s*.051,.359,.189);
  m.tri(a,b,c,j%2?'267689':brass,METAL);
  m.tri(shift(c,0,.014,.006),shift(b,-s*.021,-.012,.006),shift(lerp(c,b,.6),-.023*s,.017,.006),j?gold:ivory,METAL);
  m.tube([a,b,c],.007,gilt,METAL,4);
 }
 for(let i=0;i<4;i++){
  m.tube(path(18,t=>arc(p,t*TAU,.161,.225+.026*i)),.022,i===1?'da391a':lacquer,CLOTH,5);
 }
 for(const s of sides){
  const ribbon=d=>path(12,t=>shift(p,s*(.124+t*.273)+d,.241-.22*t+.047*sin(t*8.9),.713*t));
  m.join(ribbon(-.042),ribbon(.042),lacquer,CLOTH,false);
  m.join(ribbon(-.033),ribbon(-.026),gold,METAL,false);
 }
 // The long ash sounding pole, laid across the port gunwale.
 const a=[-1.14,.836,-.832],b=[-.397,1.174,-4.732],at=t=>lerp(a,b,t);
 m.rod(a,b,.049,.039,'c79657',WOOD,10);
 for(const t of [.254,.28,.306,.852,.871,.966])m.rod(at(t),at(t+.013),.052,.053,t>.83?brass:rope,t>.83?METAL:WOOD,9);
 m.rod(at(.98),at(1.028),.044,.026,gold,METAL,8);
}
