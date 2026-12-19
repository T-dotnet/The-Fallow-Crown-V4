// The Glassfen workshop stamps a small water lily into the queen’s fittings.
// Bright facets sit beside a dark line of enamel. All of these pieces bake
// into the original batches, including the back and the rim of the shield.
import {PI,TAU,sin,cos,shift,zero,tint,blend,gold,gilt,brass,METAL} from './forge.mjs';
import {ENAMEL,STEEL,LEATHER} from './materials.mjs';

const both=[-1,1],rose='9d291a',bronze='784321',sky='315782',navy='152942',
  ink='0a1a2c',teal='075362',light='ffecab',steel='859ba2',silver='d3e2dd';
const loop=(n,F)=>Array.from({length:n},(_,i)=>F(TAU*i/n,i));
const jade=['0a3e4c','0f6a71','1b9492','56d7bd','a6f6d5'];
const garnet=['5a1417','98201c','bf3219','f56120','ffae60'];

// A low, flat-topped stone and two rings of metal. Local (+x,+y) is the
// plane of the setting. The outside lip is the exact radius of the socket.
export function jewel(m,p,w,h,d,red=false,front=1,n=8){
 const palette=red?garnet:jade;
 const P=(u,v,z)=>shift(p,w*u,h*v,front*z*d);
 const row=(r,z)=>loop(n,a=>P(r*sin(a),r*cos(a),z));
 const foot=row(1,0),rim=row(.94,.24),dark=row(.78,.28),cut=row(.7,.43),top=row(.42,.89);
 m.join(foot,rim,brass,METAL);
 m.join(rim,dark,i=>i<n/2?gold:gilt,METAL);
 m.join(dark,cut,palette[0],ENAMEL);
 m.join(cut,top,i=>palette[[1,2,1,3,2,1,2,3][Math.floor(i*8/n)]],ENAMEL);
 m.fan(top,palette[2],ENAMEL,P(-.07,.066,1));
 m.tri(P(-.45,.31,.89),P(-.13,.51,.85),P(-.21,.17,1.016),palette[4],ENAMEL);
}

// A small four-facet lozenge. Most narrow bands read as a single gold line
// from the tactical camera and reveal the darker cuts when the guard turns.
export function facet(m,p,q,r,s,top,a=gilt,b=gold,c=brass,mat=METAL){
 m.tri(p,q,top,a,mat);m.tri(q,r,top,b,mat);
 m.tri(r,s,top,c,mat);m.tri(s,p,top,b,mat);
}

function back(m,at,rim){
 const levels=[[-.034,1],[-.033,.963],[-.031,.935],[-.029,.884]];
 for(let i=1;i<levels.length;i++){
  const [a,r]=levels[i-1],[b,s]=levels[i];
  m.join(rim(r,a),rim(s,b),i===2?bronze:brass,METAL);
 }
 m.fan(rim(.884,-.029),'4c2b1d',LEATHER,[0,0,-.026]);
 // Buckled reinforcement over the original two sockets. Leave the palm
 // and the full height of the central hand grip free for the fingers.
 for(const side of both){
  const strap=(x,k,z)=>[x,side*(.091+.017*k+.012*x*x),z];
  for(let j=0;j<3;j++){
   const k=[-1,-.81,.81,1];
   m.quad(strap(-.134,k[j],-.033),strap(.134,k[j],-.033),
          strap(.134,k[j+1],-.033),strap(-.134,k[j+1],-.033),
          j===1?'72341d':brass,j===1?LEATHER:METAL);
  }
  for(const x of [-.118,.118]){
   const p=(u,v)=>[x+u,side*.091+v,-.034];
   facet(m,p(0,.014),p(.014,0),p(0,-.014),p(-.014,0),[x,side*.091,-.039]);
  }
 }
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  m.quad(at(a-.074,.943,-.034),at(a,.957,-.035),at(a+.074,.943,-.034),
         at(a,.922,-.034),i%2?gold:brass,METAL);
 }
}
export function sunShield(m){
 const at=(a,r,z)=>[.232*r*sin(a),.243*r*cos(a),z];
 const section=(r,z)=>loop(48,a=>at(a,r,z));
 const height=r=>.096-.084*r*r;
 const point=(a,r,h=0)=>at(a,r,height(r)+h);
 back(m,at,section);
 // Rolled bronze edge, gold highlight, dark enamel inlay and thin inner
 // wire. Each section shares its edge with the next. No coplanar decals.
 const profile=[
  [1,-.034,bronze],[1,-.02,brass],[1,.011,gold],[.989,.021,gilt],
  [.972,.029,brass],[.963,.029,navy,ENAMEL],[.896,.033,bronze],
  [.886,.038,gilt],[.87,.041,gold],[.858,height(.858),ink,ENAMEL]
 ];
 for(let i=1;i<profile.length;i++){
  const [r,h,c,mat]=profile[i-1],[s,z]=profile[i];
  m.join(section(r,h),section(s,z),k=>tint(c,.958+.057*sin(k*.83+i*.5)),mat??METAL);
 }
 // Each tiny diamond in the binding corresponds to one of the casting
 // marks on the steel backing. Four red marks locate the cardinal points.
 for(let i=0;i<48;i++){
  const a=TAU*i/48;
  const p=(x,r,h=0)=>at(a+x,r,.0315+(.932-r)*.063+h);
  if(i%3===0) {
   facet(m,p(0,.965),p(.058,.932,.002),p(0,.894),p(-.058,.932,.002),p(0,.932,.008));
   if(i%12===0)m.tri(p(-.024,.928,.006),p(.024,.928,.006),p(0,.95,.009),rose,ENAMEL);
  } else {
   const d=i%3===1?1:-1;
   m.quad(p(-.049*d,.909),p(-.023*d,.908),p(.048*d,.947),p(0,.945),gold,METAL);
  }
 }
 const field=[.858,.828,.785,.736,.594,.444,.228];
 for(let i=1;i<field.length;i++){
  const a=field[i-1],b=field[i];
  const glaze=j=>blend(ink,sky,.18+.12*cos(j*PI/3)+.39*(a+b)/2+.044*sin(j*1.651));
  m.join(section(a,height(a)),section(b,height(b)),i===1?ink:i===3?navy:glaze,ENAMEL);
 }
 m.fan(section(.228,height(.228)),ink,STEEL,[0,0,.097]);
 // Sixteen gilded rays. The long rays are split down the ridge. Dark
 // red-gold undercuts separate the silhouette from sky blue at distance.
 for(let i=0;i<16;i++){
  const t=TAU*i/16,short=i%2,reach=short?.531:i%4?.757:.8;
  const q=(a,r,h=0)=>point(t+a,r,h);
  const a=q(0,.214,.012),b=q(.166,.313,.006),tip=q(0,reach,.004),d=q(-.166,.313,.006);
  const center=q(0,.314,.019);
  facet(m,a,b,tip,d,center,brass,gold,gilt);
  if(!short){
   m.tri(q(-.063,.385,.018),q(0,.659,.014),q(0,.415,.018),light,METAL);
  } else {
   // Three little lily petals sit in the open space above the shorter rays.
   facet(m,q(0,.572,.004),q(.048,.64,.004),q(0,.739,.004),q(-.048,.64,.004),q(0,.642,.012),
         brass,gold,gilt);
   for(const s of both)m.tri(q(s*.024,.598,.005),q(s*.101,.641,.005),q(s*.068,.689,.005),gold,METAL);
  }
 }
 // The raised rondel goes only as high as the original central boss.
 const cap=[[.254,.096,brass],[.261,.107,gold],[.236,.118,gilt],
            [.222,.119,ink,ENAMEL],[.169,.126,gold],[.151,.131,gilt],[.139,.13,teal,ENAMEL]];
 for(let i=1;i<cap.length;i++){
  const [r,h,c,mat]=cap[i-1],[s,z]=cap[i];
  m.join(section(r,h),section(s,z),c,mat??METAL);
 }
 for(let i=0;i<16;i++){
  const p=(u,r,h)=>at(i*PI/8+u,r,h);
  m.quad(p(0,.22,.121),p(.123,.193,.125),p(0,.17,.128),p(-.123,.193,.125),
    i%2?'6cb7ad':gold,i%2?ENAMEL:METAL);
 }
 jewel(m,[0,0,.127],.034,.036,.024,false,1,12);
}

// The pommel, guard and both faces of the blade surround the original
// hand socket. The edge converges on the combat solver's exact tip.
export function crownSword(m){
 m.rod([0,-.137,0],[0,.126,0],.019,.02,'49221b',LEATHER,10);
 for(let i=0;i<8;i++){
  const h=-.097+i*.024;
  m.lathe(zero,[[h,.02],[h+.004,.021],[h+.009,.02]],i%2?'824327':'66301c',LEATHER,8,0,.3,
    (v,a)=>shift(v,0,.007*sin(a)),false);
 }
 m.lathe(zero,[[-.156,.009],[-.146,.025],[-.13,.031],[-.114,.029],[-.106,.02],[-.096,.022]],
  j=>[gilt,gold,brass,gold,gilt][j],METAL,10);
 const guard=[
  [-.118,.075,0],[-.099,.088,0],[-.083,.11,0],[-.045,.117,0],
  [0,.119,0],[.045,.117,0],[.083,.11,0],[.099,.088,0],[.118,.075,0]
 ];
 m.tube(guard,[.008,.013,.011,.014,.017,.014,.011,.013,.008],gold,METAL,8,true);
 const sections=[[.119,.043,.013],[.168,.045,.015],[.208,.037,.0145],
                 [.42,.034,.013],[.651,.028,.009],[.724,.024,.007],[.797,.012,.003]];
 const tip=[0,.844,0];
 for(const front of both){
  const P=(x,y,z)=>[x,y,z*front];
  let prev;
  const tones=[silver,'6e8494',steel,'465876','122f4a','52697f','a2b3b0','c6d6d3','fcf4dc'];
  for(const [y,w,d] of sections){
   const row=[[-1,0],[-.71,.78],[-.65,.85],[-.31,1],[-.23,.86],[.23,.86],[.31,1],[.65,.85],[.71,.78],[1,0]]
    .map(([u,h])=>P(w*u,y,d*h));
   if(prev)m.join(prev,row,j=>tones[j],STEEL,false);
   prev=row;
  }
  for(let i=0;i<prev.length-1;i++)m.tri(prev[i],prev[i+1],tip,tones[i],STEEL);
  // Sky reflected in the narrow fuller, with a run of inlaid lily seeds.
  for(const [h,w,r,z] of [[.244,.006,.029,.0136],[.303,.005,.021,.0134],[.351,.004,.014,.0131]]) {
   facet(m,P(0,h+r,z),P(w,h,z),P(0,h-r,z),P(-w,h,z),P(0,h,z+.002));
  }
  for(const s of both){
   m.tri(P(.006*s,.176,.016),P(.019*s,.196,.016),P(.006*s,.239,.014),gold,METAL);
   const v=(x,y,z)=>P(s*x,y,z);
   facet(m,v(.016,.117,.016),v(.06,.127,.013),v(.105,.092,.012),v(.05,.101,.012),v(.051,.114,.019));
   m.tri(v(.036,.113,.02),v(.065,.119,.018),v(.086,.102,.016),ink,ENAMEL);
  }
  facet(m,P(0,.21,.016),P(.038,.133,.016),P(0,.075,.016),P(-.038,.133,.016),P(0,.124,.026));
  jewel(m,P(0,.127,.023),.021,.031,.011,false,front);
  jewel(m,P(0,-.13,.027),.013,.014,.006,true,front);
 }
}
