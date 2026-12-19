import {Forge,group,rng,arc,shift,lerp,tint,zero,sin,cos,PI,TAU,
 METAL,WOOD,GLAZE,LEAF,CLOTH,GLOW,BROCADE,FOAM,FUR,gilt,gold,brass,ivory,ink} from '../../shrine/forge.mjs';
import {strut,star,lantern,oak,cord} from '../../shrine/road-craft.mjs';
import {both} from '../../shrine/winter-trim.mjs';
import {villager} from './people.mjs';

export const scarlet='bd271e',azure='17598a',pine='11645b',honey='e79022',plum='6d2347';
const petals=['ffeab6','ffc44e','d8211b','ef4d16','fff6dd'];
const leaves=['1e6844','7a8a2c','516e21','18916f','9c8b32'];
const row=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n,i));
export function piece(parent,mat,name,draw,p=zero){
 const m=new Forge();draw(m);
 const mesh=m.bake(parent,mat,p);mesh.name=name;return mesh;
}

export function flowers(m,r,p,radius=.31,n=13,warm=false){
 const center=shift(p,0,.026);
 for(let i=0;i<n;i++){
  const a=i*2.399,w=radius*Math.sqrt((i+.5)/n),h=.118+(.35-.17*w/radius)*r(.13,.96);
  const tip=arc(p,a,w,h*.754);
  const halfway=lerp(center,tip,.61);
  m.quad(center,arc(halfway,a+PI/2,.055),arc(tip,a,.038,.061),arc(halfway,a-PI/2,.039),r.pick(leaves),LEAF);
  m.quad(center,arc(halfway,a+1.6,.049),arc(tip,a,.161,-.047),arc(halfway,a-1.6,.091),r.pick(leaves),LEAF);
  const col=warm?i%3?'e1341a':'f98517':r.pick(petals);
  const bud=shift(tip,0,.042,.019);
  for(let j=0;j<5;j++){
   const k=a+j*TAU/5;
   m.quad(bud,shift(bud,.032*cos(k-.59),.031*sin(k-.59),-.002),shift(bud,.061*cos(k),.05*sin(k),.013),shift(bud,.033*cos(k+.55),.034*sin(k+.55),.007),col,CLOTH);
  }
  star(m,shift(bud,0,0,.014),.018,'ffc844',5,'xy',GLOW);
 }
}
export function pot(m,r,p,k=1){
 m.lathe(p,[[0,.127],[.031,.137],[.146,.212],[.204,.191],[.217,.224],[.242,.224],[.246,.163]].map(([h,d])=>[h*k,d*k]),
  j=>[brass,'a04d29','b95c25',gold,azure,ink][j],GLAZE,10);
 flowers(m,r,shift(p,0,.212*k),.281*k,11,true);
}
export function candle(m,p,h=.17){
 m.rod(p,shift(p,0,h),.023,.019,'fde6a1',CLOTH,6);
 m.oval(shift(p,0,h+.048),[.019,.051,.021],'ffbe36',GLOW,5,3);
}

export function parcel(m,p,k=.3,cloth='d3a462'){
 m.lathe(p,[[0,.818,.606],[.13,.968,.711],[.81,.94,.717],[1.09,.746,.632],[1.17,.071,.082]].map(row=>row.map(v=>v*k)),
  (j,i)=>i%5===0?tint(cloth,.91):cloth,CLOTH,10,0,.49);
 const P=(x,y,z)=>shift(p,k*x,k*y,k*z);
 for(const s of both){
  const u=s*.371;
  m.tube([P(u,.018,-.63),P(u,.23,-.711),P(u,.891,-.69),P(u,1.091,-.554),P(u,1.18,0),P(u,1.081,.567),P(u,.91,.686),P(u,.231,.74),P(u,.018,.646)],.041*k,'6d421d',WOOD,4);
 }
 m.tube([P(-1,0,0),P(-.961,.847,0),P(-.738,1.115,0),P(0,1.18,0),P(.745,1.115,0),P(.96,.846,0),P(1,0,0)],.034*k,brass,WOOD,4);
}
export function votives(art,where){
 const r=rng(7975),carvings=[];
 for(const [x,z,count,color] of where){
  const mesh=piece(art.actors,art.paint,'Little offerings on the tide',m=>{
   for(let j=0;j<count;j++){
    const p=[r(-.619,.626),.016,r(-.496,.471)];
    m.lathe(p,[[0,.056],[.034,.112],[.046,.104],[.052,.088]],j=>j===2?gold:color,GLAZE,8);
    candle(m,shift(p,0,.046),r(.043,.105));
   }
  });
  carvings.push({x,z,mesh});
 }
 return t=>{
  for(const {x,z,mesh} of carvings){
   mesh.position.set(x+.193*sin(.381*t+x),.003+.012*sin(1.678*t+z),z+.23*cos(.421*t+z));
   mesh.rotation.y=.27*sin(.371*t+x);
  }
 };
}

// A single curved strip of scarlet cloth with a raised gilt stem and
// applied leaves. Both edges are laced to their own spar.
function sail(m){
 const cloth=(u,v)=>[.31+.138*v+u*(1.241-.27*v),.612+.082*u+v*(.94+.23*u)+.056*sin(PI*u),
  .024+.145*sin(PI*u)*sin(PI*v)+.039*sin(PI*3*u)*v];
 for(let i=0;i<11;i++){
  const a=i/11,b=(i+1)/11;
  for(let j=0;j<6;j++){
   const c=j/6,d=(j+1)/6;
   m.quad(cloth(a,c),cloth(b,c),cloth(b,d),cloth(a,d),i%3?'ad121f':'c71e22',BROCADE);
  }
 }
 for(const i of [0,1]){
  const p=row(12,t=>cloth(t,i));
  m.tube(p,.026,brass,WOOD,5);
  m.tube(row(12,t=>shift(cloth(t,i===0?.049:.953),0,0,.015)),.012,gilt,METAL,5);
  m.tube(row(8,t=>cloth(i,t)),.013,gilt,METAL,5);
 }
 const root=(u,v)=>shift(cloth(u,v),0,0,.017);
 m.tube(row(10,u=>root(.5,.112+.709*u)),.013,gilt,METAL,4);
 for(const s of both)for(let i=0;i<4;i++){
  const y=.141+i*.144;
  const a=root(.5,y),b=root(.5+s*.092,y+.115),c=root(.5+s*(.292-.033*i),y+.188),d=root(.5+s*.156,y+.055);
  m.quad(a,b,c,d,i%2?gold:gilt,METAL);
 }
 star(m,root(.5,.818),.103,gilt);
 strut(m,[.327,.18,0],[.462,1.733,0],.033,'88421b',WOOD,7);
 m.oval([.465,1.743,0],[.041,.071,.045],gilt,METAL,6,3);
 cord(m,[-1.57,.54,0],[.451,1.64,0],.009,.122,brass);
}
function hull(m,goods,color){
 const r=rng(7137);
 // Rocker rises at the two ends of each plank, where the rubbing
 // strakes meet the curved, gilded stems.
 const points=(s,x,y,beam)=>[x*1.711,y+.258*x**6,s*beam*Math.sqrt(Math.max(0,1-x*x))];
 const rim=(side,y,k)=>row(20,u=>points(side,u*2-1,y,k));
 for(const side of both){
  const rows=[[-.148,.193],[.04,.337],[.124,.386],[.229,.422],[.272,.433],[.347,.443],[.379,.446],[.37,.401],[.109,.319]];
  for(let j=0;j<rows.length-1;j++){
   const a=rim(side,...rows[j]),b=rim(side,...rows[j+1]);
   const c=[ink,'6b3726','874224',gold,color,gilt,brass,oak[2]][j];
   m.join(a,b,c,j===3||j===5?METAL:WOOD,false);
  }
  for(let i=-8;i<=8;i+=2){
   const p=points(side,i*.1,.309,.442);
   m.oval(p,[.018,.018,.018],gilt,METAL,5,3);
  }
  const end=row(11,t=>[side*(1.696+.094*sin(PI*t)),.279+.563*t,0]);
  m.tube(end,.051,color,GLAZE,7);
  m.tube(end.map(v=>shift(v,0,0,.052)),.013,gold,METAL,4);
  m.ring(shift(end.at(-1),0,.047,.015),.042,.084,gold,METAL,14,'xy');
 }
 m.join(rim(1,.109,.319),rim(-1,.109,.319),oak[2],WOOD,false);
 for(const x of [-1.12,-.693,-.219,.25,.719,.963]){
  const w=Math.sqrt(1-(x/1.68)**2)*.718;
  m.box([x,.164,0],[.157,.041,w],r.pick(oak),WOOD);
 }
 if(goods==='flowers'){
  for(let i=0;i<4;i++)flowers(m,r,[i*.326-.117,.293,.051],.25,10,i%2);
  for(const x of [-1.3,1.28])lantern(m,[x,.293,0],.642,true,pine);
 }else if(goods==='grain'){
  sail(m);
  for(let i=-1;i<=2;i++)parcel(m,[.35*i+.279,.199,.126],.204,i%2?'ebd8a4':'ad7b4e');
  parcel(m,[.71,.41,.109],.194);
  lantern(m,[-1.33,.291,0],.813,true,scarlet);
 }
}
export function ferry(art,{name='Tide ferry',x,z,heading=0,size=1,phase=0,goods='grain',run=.617,deck}){
 const vessel=group(art.actors),color=goods==='grain'?scarlet:goods==='pilgrims'?azure:pine;
 vessel.name=name;vessel.scale.setScalar(size);
 piece(vessel,art.paint,'Bent oak · '+name,m=>{hull(m,goods,color);deck?.(m)});
 const pilot=villager(art,name+' · oarsman',[-.636,.187,0],{
  parent:vessel,size:.834,angle:-1.38,task:'oar',hat:goods==='catch'?'fur':'cap',
  color:goods==='grain'?azure:goods==='catch'?'b87727':scarlet,wrap:goods==='pilgrims'?ivory:'bd3817',phase
 });
 const wake=piece(art.actors,art.paint,'Wake · '+name,m=>{
  const r=rng(63142);
  for(const side of both)for(let j=0;j<41;j++){
   const a=r(-1.75,1.73),beam=.511*Math.sqrt(Math.max(.02,1-(a/1.75)**2));
   const p=[a,.013,side*(beam+r(.014,.093))];
   m.tri(p,shift(p,r(.044,.231),0,.031),shift(p,r(.031,.153),0,-.013),j%3?'93b1a2':'efda96',FOAM);
  }
 });
 wake.scale.setScalar(size);
 return {root:vessel,pilot,tick(t){
  const u=t+phase,drift=.197*u;
  vessel.position.set(x+run*sin(drift),.013+.038*sin(1.31*u),z+.149*sin(.439*u));
  vessel.rotation.set(.048*cos(1.17*u),heading+.053*sin(drift),.027*sin(.889*u),'YXZ');
  wake.position.set(vessel.position.x,0,vessel.position.z);
  wake.rotation.y=vessel.rotation.y;
  pilot.tick(t);
 }};
}

export function yardCat(art,p,yaw=0,color='c68446'){
 const animal=group(art.actors,p);animal.name='The market cat';animal.rotation.y=yaw;
 const dark='4b291d';
 piece(animal,art.paint,'Paws and winter coat',m=>{
  m.oval([0,.148,0],[.095,.108,.193],color,FUR,9,5);
  m.oval([0,.153,.094],[.087,.092,.116],ivory,FUR,8,4);
  for(const s of both)for(const d of both){
   m.rod([.054*s,.022,.111*d],[.064*s,.158,.112*d],.027,.041,color,FUR,6);
   m.oval([.054*s,.021,.111*d+.012],[.035,.021,.056],ivory,FUR,6,3);
  }
 });
 const head=piece(animal,art.paint,'Amber eyes',m=>{
  m.oval(zero,[.094,.088,.083],color,FUR,9,5);
  for(const s of both){
   m.rod([s*.048,.045,0],[s*.078,.131,-.011],.049,0,dark,FUR,5);
   m.oval([s*.029,-.021,.067],[.037,.028,.027],ivory,FUR,6,3);
   m.oval([s*.038,.016,.072],[.012,.013,.008],ink,GLAZE,5,3);
  }
  m.oval([0,-.012,.093],[.012,.01,.01],dark,GLAZE,4,3);
 },[0,.221,.149]);
 const tail=piece(animal,art.paint,'Curling tail',m=>{
  m.tube([[0,0,0],[0,.058,-.084],[.023,.139,-.132],[.061,.217,-.125],[.089,.249,-.081],[.091,.251,-.031]],
   [.029,.038,.034,.029,.028,.019],color,FUR,7,true);
 },[0,.17,-.161]);
 return t=>{
  head.rotation.set(.104+.139*cos(1.4*t),.546*sin(1.26*t),.101*sin(1.9*t));
  tail.rotation.z=.581*sin(t*2.093);tail.rotation.x=.177*cos(t*1.091);
 };
}
