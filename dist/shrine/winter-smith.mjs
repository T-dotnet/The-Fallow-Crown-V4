// Forge all six weapons and six shields directly around Mara’s existing hand
// sockets. The tip at .844 is the contact and spell origin for every weapon.
import {PI,TAU,sin,cos,shift,tint,blend,zero,METAL,GLOW,gold,gilt,brass,ivory} from './forge.mjs';
import {ENAMEL,LEATHER,BROCADE,STEEL} from './materials.mjs';
import {bevel,chase,handloop,courses} from './gilding.mjs';
const ink='111c32',jade='32e7bd',teal='10676c',ruby='dc2c14',amber='ff9220',
 copper='b04b21',plum='562241',frost='c6f4ff',steel='5a859d',cream='fff4cd';
const both=[-1,1],tip=[0,.844,0];
const points=(n,f)=>Array.from({length:n},(_,i)=>f(i*TAU/n,i));
const line=(m,path,r=.0035,c=gold,mat=METAL)=>m.tube(path,r,c,mat,5);
const stud=(m,p,r,c=gilt)=>m.oval(p,[r,r,r],c,METAL,6,3);
function jewel(m,p,w,h,c,d=.014){
 const depth=p[2]<0?-d:d;
 const rim=(k,z)=>points(8,t=>shift(p,k*w*sin(t),k*h*cos(t),z*depth));
 m.join(rim(1,0),rim(.86,.43),gilt,METAL);
 m.join(rim(.86,.43),rim(.61,.53),ink,METAL);
 m.fan(rim(.61,.53),c,ENAMEL,shift(p,0,0,depth));
 m.tri(...rim(.53,.71).slice(5,7),shift(p,0,0,depth*1.061),cream,GLOW);
}
function star(m,p,r,n,c=gilt){
 const v=(a,k,h)=>shift(p,r*k*sin(a),r*k*cos(a),r*h*(p[2]<0?-1:1));
 for(let j=0;j<n;j++){
  const t=TAU*j/n,q=v(t,j%2?.68:1,0);
  for(const s of both)m.tri(q,v(t+s*2.7/n,.42,.032),v(t,.19,.196),s<0?c:gold,METAL);
 }
}
function shaft(m,y,col,surface=ENAMEL){
 // The spiral wires stand proud of a wrapped or lacquered core. Keep the
 // five courses on the same rings so they cannot pull apart in a swing.
 courses(m,zero,[[.089,.028],[.113,.037],[.133,.029],[.166,.021],[y-.024,.019],[y,.033]],
  [gold,gilt,brass,col,gold],[METAL,METAL,METAL,surface,METAL],10);
 for(let i=0;i<6;i++){
  const a=i*PI/3;
  const path=Array.from({length:15},(_,j)=>{
   const t=j/14,r=.021-.002*t;
   return [r*sin(a+t*PI),.161+t*(y-.173),r*cos(a+t*PI)];
  });
  line(m,path,.0021,i%2?brass:gilt);
 }
 for(const h of [.153,y-.063,y-.046])m.lathe([0,h,0],[[0,.021],[.005,.028],[.012,.025]],gilt,METAL,9);
}
// Double-bevel sections sampled along the forged blade. Split faces keep a
// sharp glint at the edge and a darker hollow beneath the stripe of enamel.
function blade(m,rows,colors,end=tip){
 const tags=[STEEL,STEEL,ENAMEL,METAL,ENAMEL,STEEL,STEEL];
 for(const s of both){
  let prev;
  for(const [x,y,w,d] of rows){
   const next=[[-1,0],[-.83,.48],[-.591,.91],[-.319,.83],[0,1],[.28,.97],[.66,.68],[1,0]].map(([u,z])=>[x+u*w,y,z*d*s]);
   if(prev)bevel(m,prev,next,colors,tags);
   prev=next;
  }
  for(let i=0;i<7;i++)m.tri(prev[i],prev[i+1],end,colors[i],tags[i]);
 }
}
function hook(m){
 shaft(m,.457,'663728',LEATHER);
 const arc=(t,r,z=0)=>[-.029+r*cos(t),.646+r*sin(t),z];
 for(const s of both){
  let last;
  for(let i=0;i<=24;i++){
   const a=(i/24)*PI*1.04-PI*.44;
   const w=.044*sin(i/25*PI)**.7;
   const v=[[-1,0],[-.66,.74],[-.15,1],[.43,.93],[.74,.61],[1,0]].map(([u,h])=>arc(a,.154+w*u,.016*s*h));
   if(last)bevel(m,last,v,[cream,gold,teal,copper,gilt],[STEEL,METAL,ENAMEL,METAL,STEEL]);
   if(i%4===2)stud(m,arc(a,.155,.016*s),.007,gilt);
   last=v;
  }
  for(let i=0;i<last.length-1;i++)m.tri(last[i],last[i+1],[-.158,.469,0],i%2?gold:cream,METAL);
 }
 m.rod([0,.798,0],tip,.016,0,gilt,METAL,8);
 m.rod([0,.427,0],[.01,.555,0],.033,.019,gold,METAL,9);
 for(const s of both)jewel(m,[0,.469,.027*s],.022,.033,amber);
}
function mallet(m){
 shaft(m,.604,'692517',LEATHER);
 for(const s of both){
  const at=x=>[s*x,.688,0];
  const radii=[[0,.073],[.057,.073],[.071,.058],[.112,.059],[.138,.079],[.147,.082],[.166,.078],[.172,.067]];
  for(let i=1;i<radii.length;i++){
   const [x,r]=radii[i-1],[u,q]=radii[i];
   const loop=(a,k)=>points(8,t=>shift(at(a),0,k*cos(t+PI/8),k*.52*sin(t+PI/8)));
   m.join(loop(x,r),loop(u,q),[null,'822114',gilt,ink,copper,gilt,'be3822',gold][i],i===3?STEEL:i===1||i===6?ENAMEL:METAL);
   if(i===7)m.fan(loop(u,q),copper,METAL);
  }
  for(const h of [-.053,.053]){
   const cut=(x,y)=>[x+h,.688+y,.037*s];
   m.quad(cut(-.004,.03),cut(.004,.03),cut(.004,-.03),cut(-.004,-.03),brass,METAL);
   m.tri(cut(-.007,.03),cut(.007,.03),cut(0,.048),gilt,METAL);
  }
  m.ring(at(0).map((v,i)=>i===2?.041*s:v),.048,.062,gilt,METAL,20,'xy');
  star(m,[0,.688,.042*s],.045,8);
  jewel(m,[0,.688,.047*s],.026,.028,ruby);
 }
 m.lathe(zero,[[.594,.034],[.621,.042],[.762,.037],[.784,.03],[.796,.018]],j=>[gold,copper,gold,brass][j],METAL,10);
 m.rod([0,.788,0],tip,.026,0,gilt,METAL,8);
}
function quill(m){
 shaft(m,.317,teal);
 const quill=(t,u,z)=>[.054*sin(t*PI)+u,.289+.555*t,z];
 for(const s of both){
  for(let j=0;j<12;j++){
   const t=j/13;
   const w=(.076+.047*sin(t*PI))*(1-t*t);
   const p=quill(t,0,.002),q=quill(t+.072,0,.002);
   const end=quill(t+.21*(1-t)+.058,s*w,0);
   const top=quill(t+.088,s*w*.62,.018),low=shift(top,0,0,-.036);
   for(const v of [top,low]){
    m.tri(p,end,v,j%3===0?teal:'157f68',ENAMEL);
    m.tri(q,end,v,j%3===0?gold:'4fe3b1',j%3===0?METAL:ENAMEL);
    m.tri(p,q,v,teal,ENAMEL);
   }
   line(m,[q,end],.0025,j%3?jade:gilt);
  }
 }
 m.tube(Array.from({length:17},(_,j)=>quill(j/16,0,0)),Array.from({length:17},(_,j)=>.017-.00092*j),gilt,METAL,7);
 m.rod(quill(.946,0,0),tip,.009,0,gilt,METAL,7);
 for(const s of both)jewel(m,[0,.316,.022*s],.028,.051,jade);
}
function lance(m){
 shaft(m,.482,'283897');
 blade(m,[[0,.461,.024,.021],[0,.524,.071,.022],[0,.583,.058,.02],[0,.62,.042,.017],[0,.743,.031,.011]],
  [frost,steel,'293c8a',gilt,ink,steel,cream]);
 for(const s of both){
  line(m,[[.011*s,.451,0],[.039*s,.436,0],[.084*s,.486,0],[.091*s,.563,0]],.007,gilt);
  jewel(m,[0,.541,.02*s],.021,.038,'8edcff');
 }
 for(const k of both){
  const path=(t,u)=>[.014+t*(.152+k*.016),.459+.032*u*(1-t**4)-t*(.092+.048*k)+.022*sin(7*t+k),.014*sin(PI*t)];
  for(let i=0;i<12;i++){
   const a=i/12,b=(i+1)/12;
   m.quad(path(a,-1),path(a,1),path(b,1),path(b,-1),k>0?'af1e24':'293993',BROCADE);
  }
  line(m,Array.from({length:13},(_,i)=>path(i/12,-.75)),.0025,gilt);
 }
}
function nightstar(m){
 shaft(m,.529,plum);
 const p=[0,.667,0];
 for(const s of both){
  const q=(x,y)=>[s*x,y,0];
  m.tube([q(0,.499),q(.063,.524),q(.122,.568),q(.149,.62),q(.152,.69)],[.034,.029,.021,.015,.001],gold,METAL,8);
  line(m,[q(.009,.507),q(.048,.481),q(.087,.486),q(.122,.568)],.005,gilt);
  m.ring(shift(p,0,0,.008*s),.101,.112,gilt,METAL,32,'xy');
  m.ring(shift(p,0,0,.01*s),.112,.119,plum,ENAMEL,32,'xy');
  jewel(m,shift(p,0,0,.023*s),.024,.048,jade);
 }
 star(m,p,.109,8,cream);
 for(const v of points(12,t=>shift(p,.114*sin(t),.114*cos(t))))stud(m,v,.009,gold);
 m.rod([0,.752,0],tip,.024,0,gilt,METAL,6);
}
function sickle(m){
 shaft(m,.299,'7d241b',LEATHER);
 const rows=[[0,.321,.048,.022],[.012,.389,.072,.022],[.043,.449,.082,.021],
  [.081,.534,.077,.02],[.103,.602,.062,.015],[.104,.676,.048,.013],
  [.083,.739,.038,.011],[.048,.797,.021,.008]];
 blade(m,rows,[cream,amber,ink,'821b10','cb4020',gold,gilt]);
 for(const s of both){
  const path=rows.map(([x,y,w,d])=>[x-.31*w,y,d*s]);
  line(m,path,.0035,amber,GLOW);
  for(let i=1;i<6;i++){
   const [x,y,w,d]=rows[i];
   const p=[x+.09*w,y,d*s];
   jewel(m,p,.012,.021,amber,.005);
   // Each tooth is folded, with a bright edge on the reverse as well.
   const a=[x+w*.7,y,0],b=[x+w*1.42,y-.032,0],c=[x+w*.84,y+.044,0];
   const fold=[x+w*.969,y+.005,d*.436*s];
   m.tri(a,b,fold,brass,METAL);m.tri(b,c,fold,gilt,METAL);m.tri(c,a,fold,gold,METAL);
  }
 }
 const p=[-.024,.308,0];
 for(const s of both){
  const q=shift(p,0,0,.022*s);
  m.ring(q,.068,.084,gold,METAL,28,'xy');
  star(m,q,.073,12,gilt);
  jewel(m,shift(q,0,0,.013*s),.032,.04,ruby);
 }
}
export const winterWeapons={hook,mallet,quill,lance,nightstar,sickle};

// Convex wood backs, hand straps, bronze ferrules and painted fields laid
// in courses along the actual rim, including the toothed and scalloped ones.
const face=(x,y,d=0)=>[x,y,.086-.72*x*x-.47*y*y+d];
function shell(m,outline,shade,trim=gold){
 const row=(k,d)=>outline.map(([x,y])=>face(x*k,y*k,d));
 const back=outline.map(([x,y])=>[x,y,-.021]);
 m.fan(back,'44231d',LEATHER,[0,0,-.013]);
 m.join(back,row(1,0),brass,METAL);
 m.join(row(1,0),row(.958,.013),trim,METAL);
 m.join(row(.958,.013),row(.921,.016),gilt,METAL);
 chase(m,row(.958,.013),row(.921,.016),trim===frost?teal:'71401e');
 m.join(row(.921,.016),row(.877,.003),brass,METAL);
 for(let j=0;j<7;j++){
  const c=i=>tint(shade,.92+.081*cos(i*.64+j)+.046*sin(i*1.891));
  if(!j)m.fan(row(.877/7,0),shade,ENAMEL,face(0,0));
  else m.join(row(.877*j/7,0),row(.877*(j+1)/7,0),c,ENAMEL);
 }
 const edge=row(.827,.005);
 line(m,[...edge,edge[0]],.0033,trim);
 for(const p of outline.filter((v,i)=>i%Math.ceil(outline.length/14)===0)){
  stud(m,face(.941*p[0],.941*p[1],.017),.006,ivory);
 }
 for(const s of both){
  const strap=[[-.087,s*.089,-.024],[-.037,s*.088,-.036],[.036,s*.088,-.036],[.087,s*.089,-.024]];
  handloop(m,strap,'7c4328');
  for(const p of [strap[0],strap[3]])stud(m,p,.008,brass);
 }
}
function wheat(m,x,y,h,c){
 const at=(u,v,d=.014)=>face(x+u*h,y+v*h,d);
 line(m,[at(0,-.994),at(0,.776)],.004,gilt);
 for(const s of both){
  for(let i=0;i<4;i++){
   const k=i*.291-.545,r=.525-.057*i;
   m.fan([at(0,k),at(r*s*.641,k+.098),at(r*s,k+.404),at(.128*s,k+.277)],s>0?c:gold,METAL,at(r*.506*s,k+.192,.034));
  }
  line(m,[at(.083*s,.49),at(.227*s,.84),at(.31*s,.994)],.0026,gilt);
 }
 jewel(m,at(0,.79),.112*h,.279*h,c);
}
function pavise(m){
 const right=[[0,.298],[.086,.278],[.18,.231],[.195,.191],[.195,.013],[.189,-.206],[.132,-.252],[0,-.279]];
 shell(m,[...right,...right.slice(1,-1).reverse().map(([x,y])=>[-x,y])],'843022');
 for(const s of both){
  const x=s*.127;
  line(m,[face(x,-.183,.009),face(x,0,.009),face(x,.184,.009)],.007,brass);
  for(let j=-3;j<4;j++)stud(m,face(x,j*.056,.015),.007,gilt);
 }
 wheat(m,0,.011,.183,cream);
 jewel(m,face(0,-.161,.021),.036,.036,amber);
}
function briar(m){
 shell(m,points(48,(a,i)=>{
  const r=i%4===0?.266:i%4===1?.218:.202;
  return [r*sin(a),r*cos(a)];
 }),plum);
 for(let j=0;j<12;j++){
  const a=TAU*j/12;
  const v=(u,r,h=.013)=>face(r*sin(a+u),r*cos(a+u),h);
  const pts=[v(0,.132),v(.114,.162),v(0,.209),v(-.192,.166)];
  m.fan(pts,j%2?teal:gold,j%2?ENAMEL:METAL,v(0,.164,.035));
  line(m,[v(-.37,.15),v(.04,.119),v(.326,.148)],.006,copper);
  stud(m,v(.14,.126,.024),.011,gilt);
 }
 const p=face(0,-.013,.01);
 m.oval(p,[.1,.084,.039],ruby,ENAMEL,15,7);
 for(const s of both){
  const q=(x,y)=>face(s*x,y,.056-y*.22);
  m.fan([q(0,.042),q(.052,.098),q(.079,.067),q(.097,.014)],teal,ENAMEL,q(.044,.045));
 }
 line(m,[face(0,.044,.05),face(.021,.097,.04),face(.017,.129,.027)],.009,brass);
 star(m,face(-.041,.001,.048),.035,4,cream);
}
function rime(m){
 shell(m,points(36,(a,i)=>{
  const r=[.283,.216,.224,.183,.224,.216][i%6];
  return [r*sin(a),r*cos(a)];
 }),teal,frost);
 for(let j=0;j<6;j++){
  const a=TAU*j/6;
  const v=(u,r,h=.012)=>face(r*sin(a)+u*cos(a),r*cos(a)-u*sin(a),h);
  for(const s of both){
   m.fan([v(0,.01),v(s*.051,.084),v(s*.026,.154),v(0,.221)],s>0?steel:frost,STEEL,v(0,.109,.036));
   line(m,[v(0,.089,.033),v(.066*s,.135,.021)],.005,frost);
  }
  line(m,[v(0,.027,.039),v(0,.111,.038),v(0,.217,.015)],.0035,'8feafa',GLOW);
 }
 jewel(m,face(0,0,.043),.069,.08,jade,.022);
}
function chime(m){
 shell(m,points(48,a=>[.223*sin(a),.259*cos(a)]),ink);
 const p=(x,y,z=.02)=>face(x,y,z);
 m.ring(p(0,.134),.024,.034,gilt,METAL,14,'xy');
 for(const s of both){
  const q=(x,y)=>p(s*x,y);
  const edge=[q(0,.116),q(.061,.098),q(.084,.062),q(.091,-.019),q(.136,-.096),q(0,-.092)];
  m.fan(edge,s>0?gold:copper,METAL,p(0,0,.053));
  line(m,edge,.006,gilt);
  for(const x of [.115,.14])line(m,[q(x,.083),q(x+.014,.049),q(x+.021,-.007)],.004,jade);
 }
 stud(m,p(0,-.125,.031),.033,gold);
 line(m,[p(-.132,-.095),p(0,-.095,.053),p(.132,-.095)],.013,gilt);
 line(m,[p(0,.133,.04),p(-.023,.047,.061),p(.022,.016,.063),p(-.037,-.102,.058)],.008,'42dfef',GLOW);
}
function sheaf(m){
 shell(m,points(64,(a,i)=>{
  const r=i%4<2?.257:.224;
  return [r*sin(a),r*cos(a)];
 }),'6d1a13');
 for(const r of [.151,.166]){
  const loop=points(40,t=>face(r*sin(t),r*cos(t),.012));
  line(m,[...loop,loop[0]],.005,gilt);
 }
 for(let j=0;j<16;j++){
  const t=(j*4+.5)*TAU/64;
  jewel(m,face(.192*sin(t),.192*cos(t),.012),.013,.015,j%2?amber:jade);
 }
 wheat(m,0,0,.13,cream);
 for(const s of both)line(m,[face(s*.097,-.049,.021),face(s*.051,-.071,.041),face(0,-.074,.042)],.009,gold);
 jewel(m,face(0,-.076,.05),.031,.033,ruby);
}
function comb(m){
 shell(m,points(6,t=>[.272*sin(t),.272*cos(t)]),'9e501d');
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
  if(Math.abs(i+j)>1)continue;
  const loop=points(6,t=>face(.126*i+.063*j+.069*sin(t),.106*j+.069*cos(t),.012));
  line(m,[...loop,loop[0]],.0036,gilt);
 }
 for(const s of both){
  const q=(x,y)=>face(x*s,y,.032);
  m.fan([q(.02,.016),q(.059,.103),q(.123,.107),q(.14,.037),q(.099,.017)],cream,METAL,q(.073,.057));
  m.fan([q(.024,.012),q(.112,-.021),q(.079,-.078),q(.041,-.07)],ivory,METAL,q(.06,-.034));
  line(m,[q(.009,.058),q(.041,.114),q(.069,.129)],.004,ink);
 }
 m.lathe(face(0,-.018,.046),[[-.111,.004],[-.088,.028],[-.069,.041],[-.046,.043],[-.021,.042],[0,.039],[.02,.024],[.044,.039],[.072,.026],[.08,.011]],
  i=>i%2?ink:gilt,METAL,14);
 jewel(m,face(0,.033,.08),.018,.028,amber);
}
export const winterShields={pavise,briar,rime,chime,sheaf,comb};
