import {METAL,CLOTH,GLOW,GLAZE,sin,cos,shift,lerp,zero,PI} from '../shrine/forge.mjs';
import {ink,iron,steel,gold,leaf,brass,dark,blue,glass,sea,red,fire,wine,soot,hide,sides,rod,wire,loop,jewel,stud,star,rosette,raised,fringe,bell} from './foes-craft.mjs';

export function casque(m){
 const p=[0,.188,0];
 // An arched slit in the bell-shaped visor. Four flutes on each cheek
 // emphasise its convex shape even when the head is turned away from light.
 m.lathe(p,[[-.191,.098,.134,0,.026],[-.166,.149,.158],[-.136,.16,.177],[-.012,.164,.19],[.012,.174,.198],[.143,.16,.176],[.199,.099,.12],[.239,.028,.04]],
  i=>[brass,steel,dark,ink,steel,iron,gold][i],METAL,16,0,.25);
 const brow=[[-.169,.197,.09],[-.118,.21,.157],[-.039,.207,.201],[0,.179,.221],[.039,.207,.201],[.118,.21,.157],[.169,.197,.09]];
 const visor=[[-.169,.135,.096],[-.118,.141,.161],[-.039,.148,.205],[0,.129,.229],[.039,.148,.205],[.118,.141,.161],[.169,.135,.096]];
 m.join(brow,visor,'0a0a13',GLAZE,false);
 wire(m,brow,.014,leaf);wire(m,visor,.009,brass);
 for(const side of sides){
  const poly=[[side*.165,.146,.096],[side*.106,.146,.177],[0,.129,.23],[0,-.015,.202],[side*.121,.028,.124],[side*.166,.067,.036]];
  raised(m,poly,steel,brass,.039);
  for(let i=0;i<4;i++){
   const j=i/3;
   const a=[side*(.033+.103*j),.125,.236-.099*j];
   const b=[side*(.031+.087*j),.021+.042*j,.211-.079*j];
   wire(m,[a,lerp(a,shift(b,0,0,.022),.54),b],.008,ink);
  }
  const lamp=[side*.066,.176,.196];
  m.rod(lamp,[side*.031,.164,.219],.006,.002,'ffd68c',GLOW,5);
  const t=[side*.161,.208,.006];
  m.rod(t,shift(t,side*.025),.072,.053,gold,METAL,9);
  stud(m,shift(t,side*.031),.028,brass);
  wire(m,[[side*.142,.094,.122],[side*.166,.251,.108],[side*.102,.368,.104],[0,.416,.036]],.011,gold);
  wire(m,[[side*.153,.118,-.083],[side*.154,.262,-.092],[side*.094,.377,-.056],[0,.415,0]],.01,brass);
 }
 const nose=[[0,.273,.194],[-.028,.187,.219],[-.013,.028,.226],[0,-.015,.206],[.013,.028,.226],[.028,.187,.219]];
 raised(m,nose,leaf,brass,.027);
 wire(m,[[0,.221,.208],[0,.307,.183],[0,.392,.115],[0,.433,0],[0,.397,-.119],[0,.24,-.184]],.017,gold);
 jewel(m,[0,.299,.192],.033,.061,leaf,.022);
 jewel(m,[0,.298,.212],.013,.025,glass,.007);
 m.lathe([0,.409,0],[[0,.047],[.025,.051],[.04,.028],[.124,.004]],i=>[brass,leaf,gold][i],METAL,9);
 // Inlaid neck guard. Its lower edge sweeps down at the back.
 m.lathe(p,[[-.204,.213,.2],[-.178,.207,.189],[-.113,.168,.177],[-.098,.177,.18]],i=>[gold,dark,brass][i],METAL,16,0,0,
  ([x,y,z])=>[x,y+z*.44,z-.02],false);
}

export function nimbus(m){
 // Raised from the backplate instead of the head. Concentric pierced rings
 // make a broken echo of the great bell and an exact silhouette on the sky.
 const p=[0,.762,-.203];
 const at=(a,r,z=0)=>shift(p,sin(a)*r,cos(a)*r,z);
 const extent=1.84;
 for(const [r,w,c] of [[.301,.014,brass],[.326,.024,gold],[.33,.007,leaf]]){
  wire(m,Array.from({length:35},(_,i)=>at(extent*(i/17-1),r)),w,c,6);
 }
 for(let i=-6;i<=6;i++){
  const t=i*.297,r=i===0?.493:i%2===0?.441:.378;
  const path=[at(t,.285,.022),at(t+.075,.342,.024),at(t,r,.018),at(t-.075,.342,.024)];
  m.fan(path,i%2?gold:leaf,METAL,at(t,.342,.064));
  m.fan([...path].reverse(),brass,METAL,at(t,.341,-.042));
  if(i%2===0){
   const q=at(t,.338,.065);
   stud(m,q,.016,blue);
   wire(m,[at(t,.258),at(t,.327),at(t,r+.028)],.008,gold);
   stud(m,at(t,r+.024),.014,leaf);
  }else stud(m,at(t,.346,.047),.008,leaf);
 }
 for(const side of sides)rod(m,at(side*1.72,.32),[side*.19,.407,-.17],.026,brass);
}

export function hood(m){
 // Deep wool in front of a lacquered bronze mouthpiece. Hood opening is
 // asymmetric by a few millimetres and has three rolled edges.
 const P=[0,.2,-.026];
 m.lathe(P,[[-.225,.215,.193],[-.184,.237,.194],[-.089,.21,.212],[.053,.195,.213],[.157,.143,.162,0,-.041],[.225,.089,.133,-.011,-.106],[.251,.039,.043,-.043,-.216]],
  (j,i)=>j===0?wine:i%5===1?'c93020':red,CLOTH,14,0,.48,
  ([x,y,z],a,i,j)=>[x+.012*sin(i*3+j*.81),y-.021*cos(2*a),z+.009*sin(3*a)-.057*(1+j/6)*Math.max(0,cos(a))]);
 m.oval([0,.154,.058],[.155,.188,.113],ink,CLOTH,12,6);
 const rim=[[0,.011,.182],[-.099,.02,.155],[-.169,.136,.136],[-.157,.23,.184],[-.079,.315,.207],[-.012,.361,.209],[.067,.331,.201],[.149,.238,.174],[.165,.134,.143],[.098,.027,.154]];
 const r=(size,depth)=>rim.map(([x,y,z])=>[size*x,.18+(y-.18)*size,z+depth]);
 const inner=r(.85,.002);
 m.fan(inner,ink,CLOTH,[0,.184,.146]);
 m.join(inner,r(.924,.018),wine,CLOTH);
 m.join(r(.924,.018),r(.981,.018),gold,METAL);
 m.join(r(.981,.018),r(1.13,.009),'d0321e',CLOTH);
 m.join(r(1.13,.009),r(1.26,-.072),red,CLOTH);
 loop(m,r(.87,.014),.009,leaf);
 for(const side of sides){
  const lid=[[side*.11,.209,.179],[side*.087,.222,.187],[side*.025,.201,.208],[side*.058,.187,.196],[side*.104,.198,.183]];
  raised(m,lid,gold,brass,.007);
  jewel(m,[side*.067,.206,.198],.014,.011,'fefabc',.006,GLOW);
  const mask=[[0,.214,.22],[side*.125,.17,.179],[side*.09,.047,.155],[0,.014,.185]];
  raised(m,mask,brass,gold,.021);
  wire(m,[[side*.114,.163,.186],[side*.071,.112,.206],[side*.02,.074,.211]],.009,leaf);
  wire(m,[[side*.108,.118,.181],[side*.055,.074,.199],[side*.035,.059,.197]],.007,dark);
 }
 jewel(m,[0,.151,.208],.029,.073,gold,.028);
 jewel(m,[0,.303,.229],.031,.057,gold,.015);
 jewel(m,[0,.305,.244],.012,.021,red);
 // Knotted satin ties at the nape.
 const seam=[[0,.348,.24],[-.009,.423,.111],[-.018,.451,-.124],[-.048,.443,-.231],[-.065,.366,-.289]];
 m.tube(seam,.013,wine,CLOTH,6);
 bell(m,[-.069,.353,-.291],.023);
}

export function cuirass(m,archer){
 const cloth=archer?red:blue;
 m.lathe(zero,[[-.043,.184,.144],[.112,.206,.156],[.268,.26,.185],[.367,.287,.201],[.478,.299,.174],[.544,.264,.155],[.614,.144,.146]],
  i=>archer?[hide,wine,hide,wine,red,soot][i]:[iron,iron,dark,blue,iron,steel][i],archer?CLOTH:METAL,14,0,.32);
 for(let j=0;j<3;j++){
  const y=.115+.055*j;
  const shape=[[-.213,y+.074,.076],[-.097,y+.029,.176],[0,y,.19],[.097,y+.029,.176],[.213,y+.074,.076]];
  m.join(shape,shape.map(a=>shift(a,0,.064)),archer?hide:steel,METAL,false);
  wire(m,shape,.008,j%2?brass:gold);
 }
 for(const side of sides){
  const panel=[[0,.243,.211],[side*.109,.251,.196],[side*.241,.327,.139],[side*.275,.503,.084],[side*.208,.541,.121],[0,.439,.192]];
  raised(m,panel,archer?hide:glass,gold,.048,archer?CLOTH:METAL);
  for(let i=0;i<3;i++){
   const y=.319+i*.038;
   wire(m,[[side*.032,y-.02,.222],[side*.124,y+.021,.239],[side*.194,y+.057,.191]],.007,leaf);
  }
  for(const k of [.078,.123,.163]){
   const h=.347+.039*cos(k*17);
   stud(m,[side*k,h,.243-.055*k],.008,leaf);
  }
  const crossing=[[side*.236,.515,.132],[side*.165,.45,.203],[0,.348,.25],[-side*.129,.269,.21]];
  m.tube(crossing,.024,archer?hide:brass,archer?CLOTH:METAL,6);
  wire(m,crossing.map(a=>shift(a,0,0,.019)),.01,gold);
  rosette(m,crossing[0],.052,archer?fire:sea);
  // Side lacing secures the two halves of the cuirass.
  for(let j=0;j<3;j++){
   const x=(.224+j*.013)*side;
   wire(m,[[x,.165+j*.076,-.073],[x+side*.022,.154+j*.076,0],[x,.177+j*.076,.058]],.012,brass);
  }
 }
 rosette(m,[0,.348,.253],archer?.071:.094,archer?fire:sea);
 jewel(m,[0,.262,.245],.037,.071,gold);
 m.lathe(zero,[[.438,.251,.154],[.468,.257,.185],[.517,.287,.204],[.56,.225,.184],[.608,.186,.162]],
  i=>archer?[gold,wine,red,'d73820'][i]:[gold,blue,dark,brass][i],archer?CLOTH:METAL,16,.22,.21,
  ([x,y,z],a,i)=>[x,y-.234*z+.011*sin(i*.94),z]);
 if(archer){
  m.lathe(zero,[[.539,.301,.214],[.571,.289,.219],[.628,.209,.19]],i=>i?'cb2d1f':wine,CLOTH,14,0,.31,([x,y,z])=>[x,y-.25*z-.12*x,z]);
 }else nimbus(m);
 // Double-ring belt and sun buckle.
 m.lathe(zero,[[.015,.224,.165],[.034,.23,.171],[.09,.224,.164],[.116,.229,.167],[.129,.207,.152]],
   i=>[gold,hide,brass,gold][i],METAL,14,0,.11);
 const buckle=[0,.067,.172];
 rosette(m,buckle,.066,archer?fire:sea);
 for(const side of sides){
  for(let j=1;j<=3;j++)stud(m,[side*.061*j,.059,.173-j*j*.007],.009,leaf);
  if(!archer){
   wire(m,[[side*.211,.082,.029],[side*.234,-.048,.089],[side*.206,-.12,.166]],.007,gold);
   bell(m,[side*.206,-.126,.166],.027);
  }
 }
}

export function apron(m,side,archer){
 const w=.155,h=archer?.47:.594;
 const path=[[-w,0,.033],[-w*.92,-h+.054,.11],[0,-h,.164],[w*.93,-h+.041,.109],[w,0,.02]];
 const p=path.map(([x,y,z])=>[x*.765+side*.056,y,z*.66]);
 raised(m,p,archer?red:blue,gold,.034,CLOTH);
 wire(m,p,.009,leaf);
 const l1=[side*.057,-h+.066,.128];
 star(m,l1,.052,gold);
 wire(m,[[side*.057,-.028,.06],[side*.057,-h+.166,.127]],.005,brass);
 for(let j=1;j<5;j++)jewel(m,[side*.056,-.077*j,.074+.013*j],.017,.026,leaf,.003);
 for(const k of [1,3]){
  const a=lerp(p[k],p[2],.23);
  fringe(m,a,p[2],4,.006,gold);
 }
}
export function flank(m,side,archer){
 // Lamellar plates overlap and swing with the nearer thigh.
 const c=archer?red:blue;
 for(let j=0;j<4;j++){
  const y=-j*.081,w=.128+j*.009,x=side*(.045+j*.027);
  const path=[[x,y-.121,.128],[x+side*w*.67,y-.08,.037],[x+side*w*.69,y-.082,-.117],[x+side*.044,y,-.132],[x-side*.067,y,.131]];
  raised(m,path,j%2?c:archer?wine:steel,gold,.021,archer?CLOTH:METAL);
  wire(m,path.slice(0,3),.007,gold);
  stud(m,[x,y-.042,.127],.012,leaf);
 }
}
export function mantle(m,archer){
 const h=archer?.89:1.291;
 const n=14;
 let previous;
 for(let j=0;j<=7;j++){
  const t=j/7;
  const row=Array.from({length:n+1},(_,i)=>{
   const u=2*i/n-1;
   return [u*(.275+t*(archer?.126:.221)), -t*h+.135*t*u*u+.035*t*cos(PI*3*u),
    -.147*t+.075*sin(t*PI)*Math.abs(u)-(.021+t*.038)*cos(3.55*PI*u)-.062*cos(u*PI*.5)];
  });
  if(j){
   m.join(previous,row,i=>[0,n-1].includes(i)?gold:i%4===0?(archer?wine:dark):archer?red:blue,CLOTH,false);
   for(const k of [1,n-1])wire(m,[previous[k],row[k]],.009,leaf);
   if(j===7){
    wire(m,row,.013,gold);
    wire(m,row.map((q,i)=>lerp(q,previous[i],.26)),.008,leaf);
   }
  }
  previous=row;
 }
 // Embroider the back. Shallow raised satin thread stands proud of folds.
 const starCenter=[0,-.34,archer?-.187:-.169];
 m.rod(starCenter,shift(starCenter,0,0,.099),.097,.078,archer?wine:blue,CLOTH,14);
 star(m,shift(starCenter,0,0,-.007),.134,leaf);
 m.ring(shift(starCenter,0,0,-.004),.091,.099,gold,METAL,18,'xy');
 jewel(m,shift(starCenter,0,0,-.013),.032,.073,archer?fire:sea,-.008);
}
