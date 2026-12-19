// The keeper at the ford. The crown of reeds, the two tears and the little
// travelling icon all echo the damaged mosaic lodged in the cliff.
import {Forge,PI,TAU,sin,cos,shift,lerp,zero,rng,tint,blend,
        METAL,CLOTH,WOOD,MOSAIC,GLOW} from './forge.mjs';

import {LEATHER,ENAMEL,BROCADE,STEEL,FUR} from './materials.mjs';

const iron='242732',black='11151e',umber='47332b',bronze='735038',copper='a96932',
      gold='d79948',leaf='f8ca75',ruby='ae2017',oxblood='561620',velvet='801822',hide='48251e';
const signs=[-1,1];
const band=(m,points,r,c=gold)=>m.tube(points,r,c,METAL,5);
const rim=(m,points,r,c)=>band(m,[...points,points[0]],r,c);
// Small gilded nail heads need only eight reflecting facets each.
function stud(m,v,r,c=gold){
 const q=[shift(v,-r),shift(v,0,r),shift(v,r),shift(v,0,-r)];
 m.fan(q,c,c===ruby?ENAMEL:METAL,shift(v,0,0,r));m.fan(q.reverse(),c,METAL,shift(v,0,0,-r));
}
const disc=(m,v,r,c,d=0)=>m.rod(v,shift(v,0,0,d||.004),r,r*.94,c,c===black?STEEL:METAL,14);
const lozenge=(m,p,w,h,c=gold,d=.005)=>{
 const [x,y,z]=p;
 m.fan([[x-w,y,z],[x,y+h,z],[x+w,y,z],[x,y-h,z]],c,c===ruby?ENAMEL:METAL,[x,y,z+d]);
};
function hammered(m,path,c=iron,edge=bronze,depth=.009){
 const center=path.reduce((p,a)=>p.map((v,i)=>v+a[i]/path.length),[0,0,0]);
 const inner=path.map(p=>shift(lerp(p,center,.105),0,0,.002));
 m.join(path,inner,edge,METAL);
 m.fan(inner,c,c===iron?STEEL:c==='391c21'?ENAMEL:METAL,shift(center,0,0,depth));
}

function helmet(m){
 // Riveted skull, fluted and swept into a narrow crest socket.
 const shape=[[.061,.099,.098,0,-.008],[.125,.104,.108],[.16,.101,.103],
              [.187,.09,.093],[.218,.066,.071],[.235,.037,.046],[.244,.018,.028]];
 m.lathe(zero,shape,(j,i)=>j<1?black:[iron,'32323a','393035',iron][i%4],STEEL,24,0,.6);
 for(let i=0;i<12;i++){
  const t=TAU*i/12;
  const path=shape.slice(1).map(([y,x,z])=>[(x+.001)*sin(t),y,(z+.001)*cos(t)]);
  band(m,path,[.004,.0035,.003,.0026,.002,.001],i%3?bronze:gold);
 }
 // Overlapping neck splints reach the gorget.
 for(let i=0;i<3;i++){
  const h=.023+.036*i,r=.109-.004*i;
  const row=(y,s)=>Array.from({length:15},(_,j)=>{
   const a=PI+(j-7)*.244;
   return [sin(a)*s,y+h+.017*cos(a),cos(a)*(s+.012)-.004];
  });
  m.join(row(-.017,r+.004),row(-.009,r+.005),i===0?gold:bronze,METAL,false);
  m.join(row(-.009,r+.005),row(.046,r-.009),i===1?'33313a':iron,STEEL,false);
 }
 // A dark socket sits behind the visor. Its high outer corners keep a
 // threatening expression even at a distant three-quarter angle.
 m.oval([0,.086,.051],[.091,.055,.063],'080913',CLOTH,16,6);
 for(const s of signs){
  const pt=(x,y,z)=>[x*s,y,z];
  const cheek=[pt(.096,.126,.055),pt(.108,.105,.006),pt(.105,.026,-.008),pt(.077,-.016,.047),pt(.064,.024,.085),pt(.069,.09,.084)];
  hammered(m,cheek,umber,copper);
  rim(m,cheek,.0034,gold);
  m.rod(pt(.092,.099,.038),pt(.112,.099,.038),.021,.018,copper,METAL,12);
  m.rod(pt(.112,.099,.038),pt(.115,.099,.038),.013,.011,gold,METAL,9);
  stud(m,pt(.115,.099,.038),.007,ruby);
  const brow=[pt(0,.154,.112),pt(.054,.161,.099),pt(.097,.154,.055),
              pt(.112,.119,.021),pt(.08,.121,.092),pt(.042,.114,.117),pt(0,.101,.128)];
  hammered(m,brow,'4b3531',gold,.007);
  band(m,brow.slice(3),[.003,.005,.006,.007],gold);
  band(m,brow.slice(0,3),.0035,copper);
  for(const [x,y,z] of [[.024,.134,.117],[.055,.141,.098],[.083,.139,.074]])stud(m,pt(x,y,z),.004,leaf);
  const jaw=[pt(0,.084,.132),pt(.046,.092,.116),pt(.077,.101,.09),
             pt(.087,.054,.074),pt(.063,.008,.071),pt(0,-.022,.104)];
  hammered(m,jaw,iron,bronze,.013);
  band(m,jaw.slice(0,3),.0035,copper);
  band(m,jaw.slice(3),.004,gold);
  m.tri(pt(.016,.095,.123),pt(.062,.11,.099),pt(.039,.097,.114),'f24616',GLOW);
  m.tri(pt(.025,.097,.123),pt(.049,.104,.111),pt(.037,.098,.118),'ffbe61',GLOW);
  for(let i=0;i<4;i++){
   const k=i/4,x=.017+.061*k,z=.135-.034*k;
   band(m,[pt(x,.072+.012*k,z),pt(x*.94,.048+.014*k,z-.005),pt(x*.71,.005+.036*k,z-.021)],[.001,.0035,.001],i?bronze:gold);
  }
  // Raised wings frame the long nasal.
  const feather=[pt(.006,.121,.128),pt(.019,.151,.117),pt(.052,.185,.092),pt(.032,.145,.116)];
  m.fan(feather,gold,METAL,pt(.024,.146,.119));
 }
 hammered(m,[[0,.221,.074],[.016,.156,.118],[.009,.095,.139],[0,.044,.141],
             [-.009,.095,.139],[-.016,.156,.118]],gold,bronze,.011);
 lozenge(m,[0,.15,.13],.012,.021,ruby,.008);
 // A red horsehair fan with separately tapered locks and an arched bronze comb.
 const anchor=(t,d,x=0)=>[x,.15+cos(t)*d,-.019+sin(t)*d];
 const row=d=>Array.from({length:17},(_,j)=>anchor(1.02-2.65*j/16,d));
 for(const side of signs){
  const arch=(d,w)=>row(d).map(p=>shift(p,side*w));
  m.join(arch(.089,.019),arch(.114,.022),bronze,METAL,false);
  band(m,arch(.116,.022),.0045,gold);
  for(let i=0;i<7;i++)stud(m,anchor(.9-.392*i,.103,.023*side),.0045,leaf);
 }
 // Joined cuts of horsehair. Each bundle tapers back and varies just
 // slightly in length so the silhouette breaks without gaps between locks.
 const rand=rng(439);
 const locks=Array.from({length:37},(_,i)=>{
  const t=i/36,angle=.97-t*2.53;
  const length=.161+.046*sin(t*PI)+rand(-.004,.005);
  const p=(u,side)=>{
   const width=.022+.004*sin(u*PI)+.002*cos(i*PI);
   const v=anchor(angle-u*(.12+.32*t),.106+u*(length-.106),side*width);
   return shift(v,0,-.031*u*u*t,-.012*u);
  };
  return p;
 });
 for(let i=1;i<locks.length;i++){
  const a=locks[i-1],b=locks[i],c=['98101a','b71f1e','c6291f','971619'][i%4];
  for(const s of signs){
   m.quad(a(0,s),b(0,s),b(.64,s),a(.64,s),tint(c,.87),FUR);
   m.quad(a(.64,s),b(.64,s),b(1,s),a(1,s),tint(c,1.04),FUR);
  }
  m.quad(a(1,-1),b(1,-1),b(1,1),a(1,1),c,FUR);
 }
 for(const p of [locks[0],locks.at(-1)])m.quad(p(0,-1),p(0,1),p(1,1),p(1,-1),ruby,FUR);
}
function reliquary(m){
 // A convex wooden kite with an iron spine and three chased border steps.
 const outline=[[0,.407],[.086,.364],[.158,.315],[.206,.244],[.226,.143],
  [.224,-.021],[.205,-.149],[.151,-.273],[.074,-.39],[0,-.483]];
 outline.push(...outline.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
 const shape=(k,d)=>outline.map(([x,y])=>[x*k,y*k,d-.022*(x/.226)**2]);
 const back=shape(.976,-.018),edge=shape(1,.018);
 m.fan(back,hide,WOOD,[0,0,.001]);
 m.join(back,edge,bronze,METAL);
 m.join(edge,shape(.966,.032),gold,METAL);
 m.join(shape(.966,.032),shape(.892,.035),'582921',ENAMEL);
 m.join(shape(.892,.035),shape(.865,.038),gold,METAL);
 m.fan(shape(.865,.038),velvet,BROCADE,[0,0,.066]);
 rim(m,shape(.963,.032),.0045,leaf);
 rim(m,shape(.888,.036),.004,copper);
 const studs=shape(.925,.035);
 for(const [i,p] of studs.entries()){
  stud(m,p,.0066,gold);
  if(i>=3&&i<=14)stud(m,lerp(p,studs[i+1],.5),.0045,copper);
 }
 for(const s of signs){
  const pt=(x,y,z)=>[x*s,y,z];
  m.rod(pt(.022,-.351,-.025),pt(.139,.246,-.035),.014,.012,umber,WOOD,6);
  m.rod(pt(.008,-.315,-.027),pt(.136,.225,-.038),.005,.004,bronze,METAL,5);
  for(const h of [-.133,.075])m.box([s*.079,h,-.028],[.049,.037,.021],bronze,METAL);
  // A pair of engraved leaves at each side of the icon.
  for(let i=0;i<5;i++){
   const h=.19-i*.061,x=.173-.012*(i===0);
   m.fan([pt(x-.008,h-.032,.058),pt(x+.014,h+.009,.05),pt(x+.011,h+.026,.052),pt(x-.008,h,.058)],
     i%2?copper:gold,METAL,pt(x+.002,h,.061));
  }
  band(m,[pt(.157,.165,.058),pt(.163,-.061,.056),pt(.14,-.146,.053),pt(.019,-.346,.054)],.0037,gold);
  const blade=[pt(.018,-.141,.089),pt(.148,-.079,.057),pt(.106,-.179,.057),pt(.018,-.32,.06)];
  hammered(m,blade,'391c21',copper,.009);
  for(let i=0;i<4;i++){
   const p=lerp(blade[1],blade[3],.15+.16*i);
   m.tri(pt(.024,-.15-i*.039,.088-.005*i),p,shift(p,-.021*s,.004,.006),gold,METAL);
  }
 }
 m.rod([0,-.169,-.055],[0,.046,-.055],.017,.018,hide,LEATHER);
 for(const h of [-.166,.043])m.rod([0,h,-.055],[0,h,.011],.018,.014,bronze,METAL);
 // The cropped queen is recessed within a gilded arch. The base of this
 // painted panel forms a point, as on a processional banner.
 const arc=(r,d)=>Array.from({length:25},(_,i)=>[r*cos(i*PI/24),.146+r*sin(i*PI/24),d]);
 const nave=(r,d)=>[...arc(r,d),[-r,-.035,d],[-.65*r,-.085,d],[0,-.121,d],[r*.65,-.085,d],[r,-.035,d]];
 const panel=nave(.133,.078);
 m.join(nave(.163,.051),nave(.153,.072),bronze,METAL);
 m.join(nave(.153,.072),nave(.146,.083),gold,METAL);
 m.join(nave(.146,.083),nave(.137,.082),black,STEEL);
 m.join(nave(.137,.082),panel,leaf,METAL);
 const uv=([x,y])=>[.5+x*2.39,.33+y*2.39];
 const center=[0,.119,.078];
 for(let i=0;i<panel.length;i++){
  const a=panel[i],b=panel[(i+1)%panel.length];
  m.tri(center,a,b,leaf,MOSAIC,null,[uv(center),uv(a),uv(b)]);
 }
 // Small enamel tesserae form a second, blue arch inside the nails.
 // Their inner radius clears the painted queen even at the keystone.
 for(const [i,p] of arc(.151,.081).entries()){
  if(i%2===0)stud(m,p,.0058,i%4?gold:leaf);
  else{
   const at=(d,r,z)=>[cos((i+d)*PI/24)*r,.146+sin((i+d)*PI/24)*r,z];
   m.fan([at(0,.138,.083),at(-.68,.142,.083),at(0,.146,.084),at(.68,.142,.083)],
    i%4===1?'327c84':'255769',ENAMEL,at(0,.142,.086));
  }
 }
 for(const s of signs)for(const h of [-.031,.137]){
  const p=[.146*s,h,.079];m.box(p,[.039,.014,.017],gold,METAL);
  lozenge(m,shift(p,0,0,.009),.009,.013,ruby);
 }
 lozenge(m,[0,.318,.069],.033,.048,gold,.013);
 lozenge(m,[0,.318,.083],.014,.025,ruby,.009);
 lozenge(m,[0,-.219,.071],.046,.155,copper,.02);
 lozenge(m,[0,-.206,.084],.028,.121,leaf,.018);
 disc(m,[0,-.167,.078],.048,bronze,.019);
 disc(m,[0,-.167,.097],.04,gold,.01);
 disc(m,[0,-.167,.108],.029,black,.006);
 m.oval([0,-.167,.114],[.02,.024,.016],ruby,ENAMEL,9,5);
}
// Overlapping waist lames, then a blackened cuirass with a chased wing on
// each side of the keel. Their lower edges curve down over the belt.
function breastplate(m){
 m.lathe(zero,[[-.033,.136,.096],[.147,.117,.091],[.286,.162,.116],
                [.37,.15,.097],[.46,.079,.077]],black,CLOTH,16);
 m.lathe(zero,[[.008,.145,.112],[.016,.147,.114],[.067,.14,.109],[.074,.136,.106]],
          j=>[copper,hide,bronze][j],LEATHER,18);
 for(let i=-3;i<=3;i++){
  const t=i*.44;
  m.box([.145*sin(t),.042,.115*cos(t)],[i===0?.077:.018,.059,.011],i===0?copper:bronze,METAL,t);
  stud(m,[.146*sin(t),.043,.12*cos(t)],.006,leaf);
 }
 m.box([0,.043,.123],[.063,.043,.008],black,STEEL);
 lozenge(m,[0,.043,.129],.028,.018,gold);
 for(let i=0;i<3;i++){
  const y=.068+i*.042,r=.139+.01*i;
  const warp=(p,t)=>shift(p,0,.017*Math.abs(sin(t))-.019*cos(t*2),0);
  m.lathe([0,y,0],[[0,r,r*.788],[.007,r+.003,r*.805],[.019,r,.788*r],[.069,r-.006,r*.771]],
     j=>j===0?copper:j===1?bronze:i===1?'303039':iron,STEEL,18,0,.3,warp,false);
 }
 const ribs=[[.18,.148,.126],[.189,.157,.132],[.204,.159,.133],
             [.26,.181,.147],[.32,.19,.139],[.361,.179,.116],[.396,.123,.093],[.418,.077,.072]];
 const shell=(p,t,i,j)=>shift(p,0,-.045*Math.pow(Math.max(cos(t),0),6)*(1-j/7),.007*cos(2*t));
 m.lathe(zero,ribs,j=>[gold,bronze,'343138',iron,'302e35',bronze,black][j],STEEL,24,0,.53,shell,false);
 const at=(t,j,d=0)=>{
  const [y,x,z]=ribs[j];
  return shell([(x+d)*sin(t),y,(z+d)*cos(t)],t,0,j);
 };
 for(const s of signs){
  const pt=(x,y,z)=>[x*s,y,z];
  for(let i=0;i<5;i++){
   const k=i*.103;
   const source=pt(.013,.233+.014*i,.159);
   const tup=at(s*(.29+k),4,.005),end=at(s*(.42+.143*i),5,.008);
   const lower=at(s*(.33+k),3,.012);
   m.fan([source,tup,end,lower],i%2?copper:bronze,METAL,shift(lerp(lower,tup,.52),0,0,.009));
   band(m,[source,lower,end],[.001,.002,.001],gold);
  }
  for(const t of [.86,1.22,1.56,1.86]){
   band(m,[1,2,3,4,5].map(j=>at(s*t,j,.002)),[.002,.003,.004,.003,.002],bronze);
   stud(m,at(s*t,2,.005),.005,gold);
  }
  const pos=pt(.135,.353,.094);
  disc(m,pos,.034,bronze,.013);
  disc(m,shift(pos,0,0,.014),.028,gold,.007);
  disc(m,shift(pos,0,0,.021),.021,black,.004);
  lozenge(m,shift(pos,0,0,.025),.012,.02,ruby);
 }
 const heart=[0,.265,.164];
 lozenge(m,[0,.253,.148],.039,.109,bronze,.034);
 lozenge(m,heart,.033,.061,gold,.022);
 lozenge(m,[0,.265,.183],.019,.039,ruby,.014);
 // Heavy folded collar forms a distinct red band beneath the mask.
 m.lathe(zero,[[.374,.141,.098],[.412,.123,.105],[.467,.088,.08],[.513,.071,.068]],oxblood,CLOTH,18);
 for(let i=0;i<3;i++){
  const y=.366+i*.027,x=.161-.02*i,z=.129-.007*i;
  m.lathe([0,y,0],[[0,x*.88,z*.93],[.014,x,z],[.034,x*.96,z*.979],[.052,x*.75,z*.87]],
   j=>tint([velvet,'961921','a21c17'][i],[.72,1.06,1][j]),i===1?CLOTH:BROCADE,24,0,.68,
   (p,t)=>shift(p,0,-.035*cos(t)+.018*sin(2*t+.98*i)+.008*cos(3*t),.005*sin(4*t+i)),false);
 }
}

function shoulders(m,s){
 m.rod(zero,[0,-.224,0],.073,.052,black,CLOTH,10);
 for(let i=0;i<3;i++){
  const y=i*.045-.129,r=.092-i*.002;
  const warp=(p,t)=>shift(p,s*.018,-s*.032*sin(t)+.008*cos(3*t),0);
  m.lathe([0,y,0],[[0,r,r+.012],[.006,r+.003,r+.014],[.017,r+.001,r+.012],[.068,r-.01,r]],
     j=>[copper,bronze,i%2?'3b3234':iron][j],STEEL,16,0,.36,warp,false);
  for(let k=-2;k<=2;k++){
   const t=s*PI*.5+.52*k;
   stud(m,warp([(r+.001)*sin(t),y+.015,(r+.015)*cos(t)],t),.0048,gold);
  }
 }
 const profile=[[-.049,.101],[-.04,.113],[-.032,.113],[-.018,.107],[.029,.102],[.067,.076],[.076,.045],[.078,.011]];
 const cap=(p,t)=>shift(p,s*.022,-.032*s*sin(t)+.003*cos(5*t),0);
 m.lathe(zero,profile,j=>[bronze,gold,bronze,iron,'403238',copper,bronze][j],STEEL,18,0,.44,cap);
 for(let i=-3;i<=3;i++){
  const t=i*.4+s*PI/2;
  const pt=(a,d,r)=>cap([r*sin(a),d,r*cos(a)],a);
  const blade=[pt(t,-.024,.112),pt(t-.13,.024,.104),pt(t,.072,.062),pt(t+.13,.024,.104)];
  m.fan(blade,i%2?bronze:copper,METAL,pt(t,.026,.119));
 }
}

// Each limb is one continuous draw. Keep the original joint planes so the
// spear hand, boot sole and fitted shield can follow the existing rig.
function binding(m,y,h,x,z,c,tag=METAL){
 m.lathe(zero,[[y,x,z],[y+h,x,z]],c,tag,12,0,.24,null,false);
}
function bracer(m,s){
 m.oval(zero,[.059,.056,.058],iron,STEEL,9,5);
 m.lathe(zero,[[-.187,.042,.042],[-.08,.059,.063],[-.023,.064,.068]],hide,LEATHER,12);
 for(const y of [-.18,-.147,-.053]){
  const r=.048+(y+.18)*.14;
  binding(m,y,.013,r,r+.004,copper);
  binding(m,y+.002,.004,r+.001,r+.005,gold);
 }
 // The central ridge of the vambrace mirrors the flutes in the visor.
 const p=(u,v,d=0)=>{
  const t=s*(.76+u*.88),r=.053+v*.019+d;
  return [r*sin(t),-.154+.125*v-.016*Math.abs(u),r*cos(t)];
 };
 for(let i=0;i<6;i++){
  const u=i/3-1,v=(i+1)/3-1;
  m.quad(p(u,0),p(v,0),p(v,1),p(u,1),i%2?iron:'343138',STEEL);
  band(m,[p(u,.03,.002),p(u,.95,.002)],[.0014,.0025],i===3?gold:bronze);
 }
 for(const v of [.17,.84])stud(m,p(0,v,.004),.005,leaf);
}
function greave(m,s){
 m.lathe(zero,[[-.248,.053,.059],[-.178,.047,.061],[-.079,.066,.082],[-.013,.067,.073]],
  '44352a',LEATHER,12,0,.34);
 m.oval([0,0,.05],[.069,.072,.062],iron,STEEL,10,5,.32);
 lozenge(m,[0,.004,.106],.041,.051,gold,.013);
 lozenge(m,[0,.004,.116],.021,.031,ruby,.009);
 for(const y of [-.22,-.074]){
  const r=y===-.22?.056:.068;
  binding(m,y,.019,r,r+.015,bronze);
  binding(m,y+.004,.004,r+.001,r+.016,gold);
  stud(m,[s*r*.7,y+.011,(r+.015)*.71],.006,gold);
 }
 const p=(t,u)=>{
  const a=u*1.155;
  return [sin(a)*(.056+.014*t),-.213+.152*t+.023*Math.abs(u),cos(a)*(.074+.015*t)];
 };
 for(let i=-3;i<3;i++)m.quad(p(0,i/3),p(1,i/3),p(1,(i+1)/3),p(0,(i+1)/3),
  i%2?iron:'303039',STEEL);
 for(const u of [-1,0,1])band(m,[p(0,u),p(1,u)],u?.002:.004,u?copper:gold);
 for(const d of signs)for(const y of [.23,.52]){
  m.tri(p(y,0),p(y+.26,d*.5),p(y+.17,0),gold,METAL);
 }
}
function boot(m,s){
 const center=[0,0,.043];
 m.lathe(center,[[-.074,.061,.116],[-.058,.064,.115],[-.052,.065,.115],[-.048,.065,.114],
  [-.014,.059,.096,0,-.01],[.018,.054,.064,0,-.036]],j=>[black,bronze,umber,hide,'44251d'][j],LEATHER,12);
 m.oval([0,-.039,.114],[.056,.032,.048],iron,STEEL,10,5,.3);
 for(let i=0;i<2;i++){
  const line=Array.from({length:7},(_,k)=>{
   const a=PI*(k/6-.5),r=.062-.003*i;
   return [sin(a)*r,-.048+cos(a)*(.034+.014*i),.111-.034*i];
  });
  band(m,line,.003,i?bronze:gold);
 }
 binding(m,-.009,.014,.056,.078,oxblood,LEATHER);
 stud(m,[.044*s,.002,.048],.009,copper);
}

function surcoat(m){
 m.lathe(zero,[[-.226,.184,.146],[-.137,.167,.134],[.024,.131,.103]],oxblood,BROCADE,20,0,.29,
  (p,t)=>shift(p,0,.012*sin(t*4),.011*sin(t*6)));
 for(let i=1;i<14;i++){
  const t=i*TAU/14;
  for(let j=0;j<3;j++){
   const y=-.204+j*.067+.021*(1-Math.abs(sin(t)));
   const p=(a,h,d=0)=>{
    const x=.148-(y+h)*.208+d;
    return [sin(t+a)*x,y+h,cos(t+a)*(x-.029)];
   };
   const bottom=[p(-.22,.026),p(-.147,.005),p(0,-.012),p(.147,.005),p(.22,.026)];
   const top=[p(-.22,.103,-.012),p(-.147,.095,-.012),p(0,.098,-.012),p(.147,.095,-.012),p(.22,.103,-.012)];
   const mid=bottom.map(v=>shift(v,0,.009));
   m.join(bottom,mid,j?bronze:copper,METAL,false);
   m.join(mid,top,j===1?'363036':iron,STEEL,false);
   if(j===0)stud(m,p(0,.019,.004),.0045,gold);
  }
 }
 const panel=[[-.052,.01,.111],[.052,.01,.111],[.06,-.195,.172],[0,-.262,.18],[-.06,-.195,.172]];
 m.panel(panel,velvet,BROCADE,.006);
 rim(m,panel,.0045,copper);
 lozenge(m,[0,-.13,.168],.017,.09,gold);
 for(const s of signs)band(m,[[s*.017,-.02,.13],[s*.036,-.112,.16],[s*.018,-.179,.174]],[.004,.003,.001],gold);
}

function cloak(m){
 // Cut deep, unequal tears through the trailing hem. All vertices remain in
 // chest space, so the existing wind and ground solver can fold the cloth.
 const rand=rng(206),n=38,heights=Array.from({length:n+1},(_,i)=>
  .866+.049*sin(i*.54)+rand(-.018,.021)-({3:.085,8:.168,11:.063,19:.115,22:.046,28:.173,33:.089,36:.15}[i]||0));
 const silk=(i,v)=>{
  const t=i/n,u=2*t-1;
  const h=.853*v+(heights[i]-.853)*v**12;
  const w=u*(.144+.236*v)+v*v*.052;
  const fold=sin(u*14+v*1.94)+.41*sin(u*24-v*3.2);
  return [w,.401-h+.084*v*v*u+.013*fold*v,-.126-.34*v*v-.157*v+u*u*(.066+.026*v)+(.006+.027*v)*fold-.033*sin(Math.min(1,v*3.4)*PI)];
 };
 const knot=[0,.09,.19,.272,.355,.438,.52,.601,.681,.763,.803,.823,.859,.87,.94,1];
 for(let i=0;i<n;i++)for(let j=1;j<knot.length;j++){
  const lo=knot[j-1],hi=knot[j],edge=i===0||i===n-1;
  const dye=blend('6d131e','b11f1f',.48+.38*sin(i*.93)+.14*cos(3*i));
  const trim=j===11||j===13||edge;
  const c=trim?(edge?'a05732':'d39848'):j===12?'481926':tint(dye,1.08-.15*hi);
  m.quad(silk(i,lo),silk(i+1,lo),silk(i+1,hi),silk(i,hi),c,trim||j>13?CLOTH:BROCADE);
 }
 for(let i=2;i<n-1;i+=2){
  const pt=(i,t)=>shift(silk(i,t),0,0,-.002);
  m.quad(pt(i-1,.842),pt(i,.814),pt(i+1,.842),pt(i,.865),gold,CLOTH);
 }
}
function spear(m){
 // Keep the pivot, tip and ferrule exactly where the combat IK expects.
 m.rod([0,-.616,0],[0,.946,0],.018,.015,hide,WOOD,10);
 m.lathe(zero,[[-.64,.006],[-.591,.023],[-.579,.024],[-.565,.021],[-.521,.018]],
   j=>[bronze,gold,copper,iron][j],METAL,10);
 for(const y of [-.54,-.27,-.112,.13,.31,.695,.761,.833,.932]){
  m.lathe([0,y,0],[[0,.021],[.005,.023],[.013,.023],[.018,.02]],j=>[bronze,gold,copper][j],METAL,9);
 }
 for(const s of signs){
  const helix=Array.from({length:34},(_,i)=>[.018*cos(i*.61*s),-.106+.0069*i,.018*sin(i*.61*s)]);
  m.tube(helix,.003,s===1?bronze:umber,LEATHER,3);
 }
 m.lathe(zero,[[.747,.018],[.829,.022],[.868,.024],[.896,.017],[.951,.028],[.966,.023]],
   j=>[iron,bronze,gold,iron,bronze][j],METAL,10);
 for(const s of signs){
  const base=[0,.93,s*.019],mid=[0,1.036,s*.025],tip=[0,1.305,0];
  for(const k of signs){
   const barb=[.056*k,1.013,0],root=[.021*k,.939,0],edge=[.037*k,1.134,0];
   m.quad(base,root,barb,mid,k===1?'81736a':'d5cab2',STEEL);
   m.quad(mid,barb,edge,[0,1.126,s*.019],k===1?'a8977c':'f6e2b9',STEEL);
   m.tri(edge,tip,[0,1.126,s*.019],k===1?'d1be9f':'ece3c8',STEEL);
   m.tri([.01*k,.977,.022*s],[.039*k,1.019,.011*s],[.008*k,1.106,.02*s],bronze,METAL);
   m.fan([[k*.018,.939,0],[k*.067,.868,0],[k*.052,.91,0],[k*.069,.952,0]],gold,METAL,[k*.043,.928,s*.008]);
  }
  band(m,[base,mid,[0,1.207,s*.009]],[.011,.005,.001],gold);
 }
 lozenge(m,[0,.98,.028],.017,.041,ruby,.009);
 // Two cut streamers bound beneath the wings of the spear. The fold is
 // biased outward to clear the visor when the haft slides through the hand.
 for(let k=0;k<2;k++){
  const p=(u,v)=>{
   const t=u*(1-.15*u**4*(1-Math.abs(v)));
   const wave=sin(7.5*t+k*.96);
   const w=.026*t+.013;
   return [.015+(.286-k*.097)*t+.019*wave,.803-t*(.214+.149*k)+wave*t*.07+w*v,-t*(.172+.068*k)+wave*.04+t*v*.016];
  };
  for(let i=0;i<16;i++)for(let j=0;j<4;j++){
   const lo=i/16,hi=(i+1)/16,f=[-1,-.77,0,.85,1];
   m.quad(p(lo,f[j]),p(lo,f[j+1]),p(hi,f[j+1]),p(hi,f[j]),[copper,k?velvet:ruby,k?oxblood:'9f1213',gold][j],j===1||j===2?BROCADE:CLOTH);
  }
 }
 m.oval([0,.813,0],[.03,.026,.03],ruby,LEATHER,9,5);
}

function replace(mesh,make){
 const batch=new Forge();make(batch);
 mesh.geometry.dispose();mesh.geometry=batch.geometry();mesh.scale.setScalar(1);
}
export function dressWarden(a,art){
 if(a.id!=='mire')return a;
 const skin=g=>g.children.find(c=>c.isMesh);
 replace(skin(a.neck),helmet);
 replace(skin(a.torso),breastplate);
 replace(skin(a.rig),surcoat);
 replace(a.cape,cloak);
 replace(a.sword,spear);
 for(const {shoulder,elbow,sign} of a.arms){
  replace(skin(shoulder),m=>shoulders(m,sign));
  replace(skin(elbow),m=>bracer(m,sign));
  skin(elbow).scale.set(.91,1,.91);
 }
 for(const {shin,thigh,foot,sign} of a.legs){
  replace(skin(shin),m=>greave(m,sign));
  replace(skin(foot),m=>boot(m,sign));
  skin(shin).scale.set(.907,1.206,.926);
  skin(thigh).scale.set(.94,1.19,.94);
  skin(foot).scale.set(.941,1,1);
 }
 replace(a.guard,m=>{const panel=new Forge();reliquary(panel);m.stamp(panel,zero,.16)});
 // The higher grip keeps the point clear as the hand descends to the floor.
 a.guard.position.set(-.023,.074,.057);
 a.guard.scale.setScalar(.9);
 return a;
}
