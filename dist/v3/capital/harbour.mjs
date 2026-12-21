import {PI,TAU,sin,shift,smooth,rng,
 METAL,GLAZE,WOOD,CLOTH,ENAMEL,gold,gilt,ivory,brass} from '../../shrine/forge.mjs';
import {stamp,strut,star,ray,cord,oak} from '../../shrine/road-craft.mjs';
import {raised} from './atelier.mjs';
import {cupola,rosette,censer,ogee,jewel,sides,lapis,seaGreen,ruby} from './goldsmith.mjs';

// A sail on the repair frame, behind the two working jibs. The wind
// fills the belly from the luff out. Keep the boltrope sewn to the yard.
function sail(m,coarse){
 const P=(u,v)=>{
  const w=2*u-1;
  const x=w*(2.763-.364*v)-.371*v;
  const h=7.216-.571*w-v*(2.231-.773*w*w);
  return [x,h,.641*v*sin(PI*u)+.061*sin(48*u+1.4*v)*v];
 };
 const cols=coarse?18:32,n=coarse?8:14;
 for(let i=0;i<cols;i++){
  const a=i/cols,b=(i+1)/cols;
  for(let j=0;j<n;j++){
   const h=j/n,k=(j+1)/n;
   const band=j===n-1||i===0||i===cols-1;
   const stripe=i===3||i===cols-4||j===n-3;
   const c=band?seaGreen:stripe?ruby:i%3===0?'dcc39b':'f4e3ba';
   m.quad(P(a,h),P(a,k),P(b,k),P(b,h),c,CLOTH);
   if(i%4===0)strut(m,P(a,h),P(a,k),.009,brass,WOOD,3);
  }
  strut(m,P(a,1),P(b,1),.023,gold,METAL,4);
 }
 strut(m,P(0,0),P(1,0),.067,'75432b',WOOD,7);
 for(const u of [0,1]){
  const p=P(u,0),q=P(u,1);
  m.oval(p,[.094,.083,.086],gilt,METAL,6,3);
  cord(m,p,q,.017,.041,brass);
  strut(m,q,shift(q,.071,-.296),.021,gold,METAL,5);
 }
 rosette(m,[-.21,6.31,.362],.611,seaGreen);
}

export function salvage(ctx){
 const {make,board,site,move,coarse}=ctx;
 const dock=site('The sailmaker’s yard',[-.31,0,-6.991],[.111,.279,.504],'Half-built keel');
 make(dock,'Repair frame',[0,0,0],m=>{
  const head=[0,7.833,0];
  m.rod([0,2.4,0],head,.118,.074,'774527',WOOD,8);
  m.lathe([0,7.51,0],[[0,.087],[.084,.178],[.169,.126],[.381,.049]],gold,METAL,8);
  for(const s of sides){
   const q=[s*3.415,4.478,.484];
   cord(m,head,q,.023,.163,brass);
   cord(m,[0,7.27,.033],shift(q,-s*.426,-.312),.019,.13,gilt);
   strut(m,[0,3.126,.018],[s*1.272,3.87,.062],.054,'9d7143',WOOD);
  }
 });
 const cloth=make(dock,'The sail under repair',[0,7.216,0],m=>{
  stamp(m,[0,-7.216,0],0,1,t=>sail(t,coarse));
 });
 move((time,state,clip)=>{
  const loads=board.controls.reduce((n,id)=>n+raised(state,id,clip),0);
  cloth.rotation.x=-.088-.061*sin(time*1.821)+.116*sin(loads*PI);
 });
 for(const [i,id] of board.controls.entries()){
  const x=i===0?-3.362:i===1?-4.277:3.941;
  const post=site('Dock pennant · '+id,[x,0,-5.736],[.073,.081,.361]);
  make(post,'Hoist and tally',[0,0,0],m=>{
   const high=6.273-.309*(i%2);
   m.rod([0,-.224,0],[0,high,0],.086,.053,'60422f',WOOD,7);
   m.rod([0,high,0],[0,high+.282,0],.116,.01,gilt,METAL,6);
   for(const h of [1.124,2.721,high-.146])m.lathe([0,h,0],[[0,.099],[.121,.105]],gold,METAL,7);
   censer(m,[0,high-.761,.134],.526,coarse);
  });
  const sign=Math.sign(x);
  const flag=make(post,'Cargo colours · '+id,[0,5.941,0],m=>{
   for(let j=0;j<7;j++){
    const P=(u,v)=>[u*sign,-v*(.574-.246*u)-.062*sin(u*4),.072*sin(8*u)];
    const a=j/7,b=(j+1)/7;
    m.quad(P(a,0),P(b,0),P(b,1),P(a,1),j===5?gilt:[ruby,seaGreen,lapis][i],CLOTH);
   }
   star(m,[sign*.292,-.321,.083],.151,gilt,6);
  });
  move((time,state,clip)=>{
   const k=raised(state,id,clip);
   flag.position.y=4.379-.23*(i%2)+1.751*k;
   flag.rotation.y=.264*sin(time*2.166+i*2);
  });
 }
 if(ctx.miniature)return;
 // Working nets sit just offshore. The corks rise with the actual tide.
 const net=site('The net loft',[-.967,0,5.17],[.12,.414,.129]);
 const corks=make(net,'Tarred line and floats',[0,.133,0],m=>{
  const P=t=>[t*4.77-2.385,.062*sin(17*t),.09+.283*sin(9*t)];
  for(let i=0;i<16;i++){
   const p=P(i/16),q=P((i+1)/16);
   strut(m,p,q,.018,brass,WOOD,4);
   if(i%2===0)m.oval(p,[.124,.124,.091],i%4?ivory:ruby,GLAZE,6,3);
   strut(m,p,shift(q,0,-.055,.231),.011,seaGreen,GLAZE,3);
   strut(m,q,shift(p,0,-.055,.231),.011,seaGreen,GLAZE,3);
  }
 });
 move((time,s,clip,sea)=>{
  corks.position.y=sea+.072+.028*sin(time*2.316);
  corks.rotation.z=.022*sin(time*1.667);
 });
}

// The fare token shows a boat. When the captain loses the key, the
// reverse reveals the red shield Tovin actually steers through the gate.
function token(m){
 m.rod([0,0,-.112],[0,0,.112],.872,.872,'bd5932',METAL,32);
 for(const s of sides)stamp(m,[0,0,s*.118],s===1?0:PI,1,t=>{
  t.ring([0,0,0],.784,.871,gilt,METAL,32,'xy');
  t.ring([0,0,.011],.011,.623,lapis,GLAZE,32,'xy');
  t.ring([0,0,.023],.596,.634,gold,METAL,32,'xy');
  for(let i=0;i<16;i++){
   const p=ray([0,0,.046],.708,TAU*i/16);
   jewel(t,p,.047,.068,i%2?seaGreen:ruby);
  }
  if(s>0){
   t.panel([[-.491,-.093,.079],[.487,-.093,.079],[.292,-.306,.079],[-.273,-.306,.079]],gold,METAL,.054,gilt);
   t.box([-.088,.146,.069],[.037,.571,.056],gilt,METAL);
   t.tri([-.038,.396,.083],[.394,-.029,.083],[-.033,-.029,.083],ivory,METAL);
   t.tri([-.145,.293,.083],[-.414,-.029,.083],[-.148,-.029,.083],ruby,ENAMEL);
   t.box([0,-.214,.132],[.524,.044,.047],ruby,ENAMEL);
   star(t,[.277,.271,.092],.127,gilt,8);
   return;
  }
  t.panel([[-.453,.202,.089],[.453,.202,.089],[.334,-.201,.089],[0,-.468,.089],[-.334,-.201,.089]],ruby,ENAMEL,.04,gilt);
  t.box([0,.208,.112],[.941,.069,.061],gilt,METAL);
  star(t,[0,-.047,.139],.216,gilt,8);
 });
}

function ferry(ctx,s){
 const {make,site,move}=ctx;
 const g=site('Waiting for the ferry · '+s,[s*7.772,0,4.921],[.476,.373,.465]);
 g.rotation.y=s*.713;
 const boat=make(g,'Coppers on the crossing',[0,.122,0],m=>{
  const r=rng(413+s);
  const P=(a,level)=>[1.524*a,.041+.239*level+.29*a*a,level*(1-.921*a*a)*.431];
  for(let i=0;i<10;i++){
   const a=i*.2-1,b=a+.2;
   for(const k of sides){
    const U=(x,lev)=>{const p=P(x,lev);p[2]*=k;return p};
    m.quad(U(a,0),U(b,0),U(b,1),U(a,1),i%2?'774229':'4f372e',WOOD);
    strut(m,U(a,1),U(b,1),.038,gilt,METAL,4);
   }
  }
  for(const x of [-.643,0,.643]){
   m.box([x,.212,0],[.22,.056,.728],r.pick(oak),WOOD);
   m.oval([x,.368,0],[.25,.182,.284],r.pick(['9d5a28','c48146','debc83']),CLOTH,7,4);
   m.box([x,.418,0],[.047,.26,.532],brass,WOOD);
  }
  strut(m,[-1.149,.382,.009],[.935,.492,.391],.028,brass,WOOD,5);
 });
 move((time,s,clip,sea)=>{
  const k=raised(s,'K4',clip);
  boat.position.y=sea+.019+.031*sin(time*1.89+g.position.x);
  boat.position.x=.347*k;
  boat.rotation.z=.037*sin(time*1.41+g.position.x);
 });
}
export function toll(ctx){
 const {site,make,move,coarse}=ctx;
 const frame=site('Little Hen',[0,4.104,-5.129],[.142,.177,.956],'Penny Gate');
 make(frame,'The keeper’s arch',[0,0,0],m=>{
  for(const s of sides){
   const x=s*1.112;
   m.lathe([x,0,0],[[-.388,.184],[.172,.152],[1.339,.116],[1.427,.189]],
    (j,i)=>j===1?i%2?seaGreen:lapis:gilt,GLAZE,8);
   cupola(m,[x,1.535,0],.284,seaGreen,coarse);
   m.box([x,.063,0],[.409,.151,.468],gold,METAL);
   m.box([x,1.173,0],[.324,.152,.381],gold,METAL);
   rosette(m,[x,1.171,.203],.147,ruby);
   strut(m,[x,.97,0],[0,.97,0],.061,gold,METAL,7);
   m.lathe([1.964*s,0,0],[[-.351,.128],[.326,.095],[.413,.141]],gold,METAL,7);
   strut(m,[x,1.381,0],[1.984*s,.33,0],.096,lapis,GLAZE,7);
   strut(m,[x,1.513,.091],[2.104*s,.288,.091],.034,gold);
  }
  ogee(m,[0,1.334,0],2.352,.932,lapis,coarse);
  rosette(m,[0,2.121,.186],.242,ruby);
 });
 const penny=make(frame,'Penny · shield and ferry',[0,.969,0],token);
 move((time,s,clip)=>{
  const captain=s.units?.find(u=>u.id==='mire');
  const e=clip?.event;
  const released=e?.hits?.some(hit=>hit.id==='mire'&&hit.dead)||e?.loot?.blade;
  const turn=released?smooth(.365,.942,clip.progress):
   +(captain?.hp===0||s.contracts===2&&!!captain?.disarmed);
  const k=raised(s,'K4',clip);
  penny.rotation.y=.247*sin(time*1.321)+PI*turn+k*TAU;
  penny.rotation.x=.114*sin(time*1.743);
 });
 if(!ctx.miniature)for(const s of sides)ferry(ctx,s);
}
