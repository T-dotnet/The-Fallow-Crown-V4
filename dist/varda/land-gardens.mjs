import {PI,TAU,arc,shift,zero,sin,cos,lerp,tint,smooth,rng,METAL,GLAZE,WOOD,LEAF,CLOTH,GLOW,ivory,gold,
 gilt,brass,ink} from '../shrine/forge.mjs';
import {strut,star,stamp,ray,lantern,oak,crag,tassels} from '../shrine/road-craft.mjs';
import {both,marine,ridge,cupola,rime,aperture,jade,russet} from '../shrine/winter-trim.mjs';
import {crossKey} from '../shrine/foreshore-bridge-stone.mjs';
import {pier,gate,shrine,silk,lamp} from './land-craft.mjs';
import {skiff} from './land-water.mjs';
import {spruce,tooth,cypress} from '../shrine/winter-wilds.mjs';
import {rosette,waterWindows} from './land-guilds.mjs';
import {tree} from './land-estuary.mjs';
import {arcade,crest,laundry} from './land-cloister.mjs';

// The canal freezes last under the nursery. Pines and exposed roots crowd
// the two feeder streams, but leave the two orange trees in the light.
function nursery({landmark,base:m}){
 const r=rng(19485);
 for(const s of both){
  landmark('Winter pines',[s*7.891,0,-3.011],3.263,4.43,4.991,t=>{
   for(const [dx,z,h,w] of [[.339,-1.018,3.336,.912],[-.561,-.253,1.554,.718],[.46,.841,1.049,.789]]){
    const p=[dx*s,0,z];
    tooth(t,r,p,w,h*.687);
    spruce(t,r,shift(p,0,h*.639),h*.827,h*.193);
   }
   for(const [x,z,h] of [[-.371,-1.217,3.519],[.973,.096,2.319],[.073,.213,3.138],[-.402,.836,1.962]]){
    const p=[x*s,.317,z];
    crag(t,r,p,1.107,.933,.57,r.pick(rime));
    spruce(t,r,p,h,h*.194);
   }
   for(let i=0;i<8;i++){
    const a=i*PI/4,p=arc(zero,a,1.097,.121);
    tooth(t,r,p,r(.186,.398),r(.494,1.335));
   }
  });
  for(let j=0;j<5;j++){
   const p=[s*(6.321+j*.393),.264+.108*cos(3*j),1.265+j*.207];
   crag(m,r,p,.813,.873,.58,r.pick(rime));
   for(let n=0;n<3;n++){
    const tip=arc(p,n*2.43,.248,r(.096,.328));
    m.rod(arc(p,n*2.43,.17,-.163),tip,r(.078,.136),0,n===1?'599cb4':'a5e1ed',GLAZE,5,false);
   }
  }
 }
}

function orangeTree(m,r,p,k=1){
 stamp(m,p,0,k,t=>{
  t.lathe(zero,[[0,.151],[.118,.18],[.319,.25],[.373,.256],[.386,.24]],j=>j===2?gold:'983e21',GLAZE,10);
  const spine=[[0,.356,0],[-.093,.639,0],[.013,.922,-.032],[-.048,1.141,-.011]];
  t.tube(spine,[.065,.052,.038,.018],r.pick(oak),WOOD,7);
  for(let j=0;j<8;j++){
   const a=j*2.4,q=arc(spine[2],a,r(.125,.344),r(-.052,.474));
   t.rod(spine[1],q,.028,.012,'614221',WOOD,4);
   for(let i=0;i<14;i++){
    const theta=a+i*2.4;
    const u=arc(q,theta,.081,r(-.062,.089)),w=.069;
    const mid=arc(u,theta,.098,.052),tip=arc(u,theta,.22,r(-.067,.121));
    const c=r.pick(['166548','344f28','256133','667b32','448156','225e48']);
    for(const s of both)t.quad(u,arc(mid,theta+s*PI/2,w,-.022),tip,mid,s<0?c:tint(c,1.183),LEAF);
   }
   const fruit=arc(q,a,.147,-.112);
   t.oval(fruit,[.086,.091,.086],r.pick(['f97417','f98212','da4c0a']),GLAZE,8,4);
   t.oval(shift(fruit,0,.073),[.029,.014,.029],brass,LEAF,5,2);
  }
 });
}
function glasshouse(ctx,p,yaw){
 const {r,k,landmark,board}=ctx;
 const iron='175854',pane=['326b7c','579ba1','36687d','7fbbc9','296e7a','397783'];
 const base=board.cell(p[0]<0?'D2':'K2').y+.146;
 const house=landmark('Royal orangery',p,3.953,2.17,base+2.82,m=>{
  pier(m,r,k,zero,3.932,2.09,base);
  for(let i=-2;i<=2;i++){
   const q=[i*.742,base-.502,1.01];
   m.box(q,[.641,.598,.072],iron,GLAZE);
   m.ring(shift(q,0,0,.04),.19,.22,gold,METAL,12,'xy');
   star(m,shift(q,0,0,.05),.18,'ebae4a',8);
  }
  stamp(m,[0,base-1.018,0],0,1,vault);
 });
 house.rotation.y=yaw;
 function vault(m){
  m.box([0,1.762,-.822],[3.719,1.472,.144],iron,GLAZE);
  for(const s of both){
   m.box([0,2.398,s*.894],[3.864,.087,.128],iron,METAL);
   m.box([0,2.461,s*.894],[3.914,.062,.157],gilt,METAL);
  }
  // Barrel vault, six glass bays with lead cames. The central two
  // windows are open, revealing the winter citrus under the roof.
  const path=(i,j)=>[-1.823+.6076*i,2.446+.999*sin(PI*j/12),.932*cos(PI*j/12)];
  for(let i=0;i<=6;i++){
   const x=path(i,0)[0];
   const pts=Array.from({length:13},(_,j)=>path(i,j));
   m.tube(pts,.041,iron,METAL,6);
   strut(m,[x,1.018,.932],pts[0],.038,gold);
   strut(m,[x,1.018,-.932],pts[12],.039,iron,METAL);
   if(i===6)break;
   for(let j=0;j<12;j++){
    const a=path(i,j),b=path(i+1,j),c=path(i+1,j+1),d=path(i,j+1);
    m.quad(a,b,c,d,r.pick(pane),GLAZE);
    strut(m,a,b,.017,brass);
    if((i+j)%2)strut(m,b,d,.009,ivory,GLAZE,3);
    if(j===1||j===9){
     const f=r(.087,.537);
     m.quad(shift(a,0,.019),shift(b,0,.019),shift(lerp(b,c,f),0,.019),shift(lerp(a,d,.44),0,.019),r.pick(rime));
    }
   }
   if(i===2||i===3)continue;
   for(let j=0;j<3;j++){
    const a=[x,1.027+j*.452,.932],b=shift(a,.601),c=shift(b,0,.445),d=shift(a,0,.445);
    m.quad(a,b,c,d,r.pick(pane),GLAZE);
    strut(m,a,c,.011,gold);
    strut(m,b,d,.012,iron);
    strut(m,c,d,.013,brass);
   }
  }
  strut(m,[-1.966,3.47,0],[1.966,3.47,0],.057,gold);
  for(const s of both){
   const q=[s*1.802,3.47,0];
   m.rod(q,shift(q,0,.346),.071,0,gold,METAL);
   m.box([s*1.842,1.671,0],[.072,1.29,1.744],r.pick(pane),GLAZE);
   for(let j=0;j<12;j++)m.tri([s*1.824,2.446,0],path(s===1?6:0,j),path(s===1?6:0,j+1),r.pick(pane),GLAZE);
  }
  orangeTree(m,r,[0,1.027,.669],1.249);
  lantern(m,[.767,1.053,1.018],.731);
 }
}

// Both towers sit behind the top step. Their rotating rings and pendants
// inherit the plinth's visibility when the player turns the garden around.
function sunWheel(ctx,id,side){
 const {board,landmark,make,mechanism}=ctx;
 const shoulder=board.cell(side<0?'F1':'I1').y+.11;
 const hub=shoulder+.762;
 const jade='154d55',honey=side<0?'ffa23a':'ffc951';
 const tower=landmark('Solar tower · '+id,[side<0?-1.565:1.947,0,-5.87],1.53,1.21,hub+.821,m=>{
  m.lathe(zero,[[0,.428],[.34,.46],[.43,.37],[shoulder-.388,.319],
   [shoulder-.27,.403],[shoulder-.18,.353],[shoulder,.419]],
   j=>[jade,gold,'447880',gold,ink,jade][j%6],GLAZE,8,PI/8);
  for(const y of [shoulder-.394,shoulder-.215,shoulder]){
   m.rod([0,y-.04,0],[0,y,0],.426,.43,gold,METAL,8,false);
  }
  strut(m,[0,shoulder,.442],[0,shoulder-1.06,.442],.015,gold);
  for(const s of both){
   const x=s*.619;
   strut(m,[s*.253,shoulder,0],[x,hub-.09,0],.055,brass);
   m.rod([x,hub-.12,0],[x,hub+.216,0],.067,0,gilt,METAL,6);
   m.oval([x,hub,0],[.107,.112,.104],jade,GLAZE,7,3);
  }
  strut(m,[-.631,hub,-.013],[.631,hub,-.013],.029,brass);
  strut(m,[0,hub,0],[0,hub,.109],.085,gilt);
 });
 const ring=make('Sun wheel · '+id,[0,hub,.11],m=>{
  m.ring(zero,.502,.596,jade,GLAZE,36,'xy');
  for(const radius of [.499,.582])m.ring([0,0,.009],radius,radius+.018,gilt,METAL,36,'xy');
  // Twelve alternating enamel petals with polished edges and a central
  // fold. Their silhouette stays open against the blue glacier behind.
  for(let i=0;i<12;i++){
   const a=i*TAU/12;
   const at=(radius,theta=0,z=.022)=>ray(zero,radius,a+theta,z);
   const stem=at(.096,0,.11),tip=at(.507),mid=at(.34,0,.096);
   for(const s of both){
    const edge=at(.319,s*.158);
    m.tri(stem,edge,mid,s<0?'0d7685':'96e2e3',GLAZE);
    m.tri(mid,edge,tip,s<0?'4199ab':'cfecdd',GLAZE);
   }
   strut(m,stem,tip,.012,gold,METAL,4);
   m.tri(at(.588,-.074),at(i%2?.634:.745),at(.588,.074),i%2?ivory:gold,METAL);
   m.oval(at(.545,0,.029),[.029,.029,.029],i%2?ivory:honey,GLAZE,5,2);
  }
  m.rod([0,0,.019],[0,0,.151],.143,.113,brass,METAL,12);
  m.ring([0,0,.154],.075,.121,gilt,METAL,20,'xy');
 },tower);
 const light=make('Sunburst · '+id,[0,0,.163],m=>{
  star(m,zero,.446,honey,16,'xy',GLOW);
  star(m,[0,0,.009],.281,'fff4bd',12,'xy',GLOW);
  m.oval([0,0,.019],[.091,.091,.065],'fff5cb',GLOW,8,3);
 },ring);
 const bob=make('Solar weight · '+id,[0,shoulder-.28,.442],m=>{
  m.lathe(zero,[[-.211,0],[-.04,.111],[.026,.099],[.096,.031]],j=>j===1?gilt:honey,GLAZE,7);
 },tower);
 mechanism(id,(a,t)=>{
  ring.rotation.y=side*(.46*(1-a)+.039*sin(t*.888+side));
  ring.rotation.z=side*(.075*sin(t*.642)+a*PI*.89);
  light.scale.setScalar(.23+.77*a);
  bob.position.y=shoulder-.18-a*.598;
 });
}
export function glass(ctx){
 const {k,r,board,make,landmark,mechanism,base:m}=ctx;
 if(!ctx.art.diorama)nursery(ctx);
 const gateId=board.goal;
 gate(ctx,gateId,[.477,0,-6.041],{w:1.61,h:1.489,ice:true});
 for(const s of both){
  glasshouse(ctx,[s*4.391,0,-5.482],-s*.251);
  if(!ctx.art.diorama)landmark('Orchard',[s*7.312,0,.191],1.186,1.496,2.695,t=>{
   pier(t,r,k,zero,1.179,1.49,.794);
   orangeTree(t,r,[0,.794,0],1.289);
   rosette(t,[0,.432,.719],.219,k.lacquer);
   for(const sign of both)strut(t,[sign*.415,.058,.713],[sign*.415,.697,.713],.051,gold,METAL,6);
  });
  const id=board.goals[s<0?0:1],p=shift(board.point(id),s*.233,0,-.236);
  sunWheel(ctx,id,s);
  m.lathe(p,[[0,.193],[.076,.17],[.116,.088],[.325,.061],[.403,.117]],j=>j%2?gold:k.lacquer,METAL,8);
  const mirror=make('Burning mirror · '+id,shift(p,0,.572),t=>{
   t.rod([0,0,-.067],zero,.228,.267,brass,METAL,20);
   for(let j=0;j<16;j++){
    t.tri([0,0,.003],ray(zero,.233,j*PI/8,.003),ray(zero,.233,(j+1)*PI/8,.003),
     r.pick(['a2e4eb','78b3c7','d1f1ee','bfdee8']),GLAZE);
   }
   t.ring([0,0,.01],.232,.267,gilt,METAL,24,'xy');
   for(let j=0;j<8;j++)t.oval(ray(zero,.269,j*PI/4,.007),[.024,.024,.019],gold,METAL,6,3);
   star(t,[0,0,.016],.114,'fff5bc',8,'xy',GLOW);
   star(t,[0,0,-.076],.186,gold,8);
  });
  mechanism(id,a=>mirror.rotation.y=-s*(.316+a*1.706));
  for(let j=0;j<4;j++){
   const p=[s*(.82+.778*j),0,-6.925];
   const shard=landmark('Dam floe',p,2.46,1.768,5.381,t=>{
    for(let i=0;i<6;i++){
     const h=r(2.328,5.316);
     t.lathe([r(-.657,.665),0,r(-.263,.366)],[[0,.511],[h*.638,.354,.382,s*.116],[h,.026,.039,s*.36]],
      (n,i)=>r.pick(['4a91a3','6795ad','6eacbf','aecfd3','adaece']),GLAZE,5,.111);
    }
   });
   mechanism(id,a=>shard.rotation.y=s*a*(.194+.068*j));
   // Let the ice sink more steeply so its tip clears the bevel.
   const tilt=ctx.art.diorama ? .27+.079*j : .397+.191*j;
   mechanism(gateId,a=>{shard.rotation.z=-s*a*tilt;shard.position.y=-a*a*5.46});
  }
 }
 if(ctx.art.diorama)return;
 for(let j=0;j<26;j++){
  const x=r(-7.4,7.4),z=r(2.301,5.55);
  if(Math.abs(x)<4.237)continue;
  crag(m,r,[x,r(.213,.458),z],r(.422,1.134),r(.316,.763),.541,r.pick(rime));
 }
}

// The two lay chapels share a physic garden. A walled bed of feverfew
// and the convent fruit tree run down to the ferry approach.
function physicGarden({landmark,k}){
 const r=rng(99224);
 const flowers=['e2a950','ffdf81','f5e9c8','e6832e','e8d895'];
 for(const s of both){
  const p=s<0?[-7.171,0,-5.282]:[7.229,0,-5.857];
  landmark(s<0?'The sisters’ apricot':'Cypress close',p,4.482,3.791,4.883,m=>{
   pier(m,r,k,zero,2.942,2.026,.727);
   m.box([0,.773,0],[2.576,.151,1.887],k.stone[2]);
   m.box([0,.852,0],[2.413,.054,1.734],'5b3c2c');
   if(s<0)tree(m,r,[0,.825,0],1.006,true);
   else for(let i=-1;i<=1;i++)cypress(m,r,[i*.78,.841,i*.286],i===0?3.852:i<0?2.707:3.145);
   for(let i=-4;i<=4;i++){
    const q=[i*.317,.872,.961];
    m.box(q,[.307,.137,.167],i%2?ivory:k.lacquer,GLAZE);
    tassels(m,r,q,r(.316,.687),i%2?flowers:['437047','659145','557338'],4);
    const root=shift(q,0,-.026,-.278);
    for(let j=0;j<7;j++){
     const tip=arc(root,j*2.4,.14,r(.114,.26));
     m.tri(root,shift(tip,-.061,-.078),tip,j%2?'4b7844':'748e38',LEAF);
     if(j%3)star(m,tip,.067,r.pick(flowers),6,'xy',CLOTH);
    }
   }
   waterWindows(m,[0,.15,.981],4,2.217,.429,k.lacquer);
  });
 }
}

// Supply lifts are built into the stonework on the river side of the
// wards. The drum pays out exactly as much cable as the basket descends.
function lift(ctx,id,building,side,width,plinth,colour){
 const {art,make,mechanism}=ctx;
 const x=(side||1)*(width/2-.174),top=plinth+1.989,z=1.18;
 const drum=make('Windlass · '+id,[x,top,z+.076],m=>{
  m.rod([0,0,-.13],[0,0,.004],.146,.146,brass,METAL,12);
  m.ring([0,0,.011],.104,.162,gilt,METAL,16,'xy');
  star(m,[0,0,.017],.12,colour,8,'xy',GLAZE);
  m.oval([0,0,.036],[.041,.041,.034],gold,METAL,6,3);
  strut(m,[0,0,.046],[.126,0,.046],.014,gold);
  strut(m,[.126,0,.032],[.126,0,.132],.021,ink,WOOD);
 },building);
 const line=make('Hoist cable · '+id,[x,top,z],m=>{
  strut(m,zero,[0,-1,0],.011,'d4ad6d',WOOD,5);
 },building);
 const basket=make('Medical supplies · '+id,[x,top-.64,z],m=>{
  m.box([0,-.38,0],[.519,.111,.338],colour,GLAZE);
  m.box([0,-.33,0],[.551,.029,.359],gilt,METAL);
  for(const s of both){
   for(const n of both)strut(m,[s*.237,-.337,n*.147],zero,.012,'cba56c',WOOD);
   m.box([s*.17,-.38,.176],[.036,.121,.015],gold,METAL);
   m.rod([-.188,-.28,.069*s],[.191,-.28,.069*s],.063,.063,ivory,CLOTH,7);
   m.box([s*.11,-.28,0],[.028,.148,.259],colour,CLOTH);
  }
  m.box([0,-.28,.158],[.164,.14,.021],'f7f1dc',CLOTH);
  m.box([0,-.281,.177],[.104,.033,.017],'9b261d',CLOTH);
  m.box([0,-.281,.178],[.033,.104,.017],'9b261d',CLOTH);
 },building);
 mechanism(id,(amount,t)=>{
  const travel=smooth(.08,.96,amount),drop=top-art.u.sea.value-.54;
  const length=.64+travel*(drop-.64);
  line.scale.y=length;
  basket.position.y=top-length;
  basket.rotation.z=.039*sin(1.75*t+x)*(1-.72*travel);
  drum.rotation.z=(side||1)*(length-.64)/.146;
 });
}

function ward(ctx,id,p,side){
 const {r,k,landmark,make,mechanism,board}=ctx;
 const centre=!side,w=centre?4.372:2.297;
 const plinth=board.cell(centre?'G1':id).y;
 const colour=side<0?'962932':centre?'26487e':'226358';
 const building=landmark('Infirmary · '+id,p,w+.14,2.156,plinth+3.044,m=>{
  pier(m,r,k,zero,w,1.685,plinth);
  const pos=(x,y,z=0)=>[x,plinth+y,z];
  m.box(pos(0,.862),[w-.131,1.718,1.401],r.pick(k.stone));
  for(const hand of both)stamp(m,pos(hand*(w-.127)*.5,0),hand*PI*.5,1,t=>{
   waterWindows(t,[0,.274,0],2,1.202,.989,colour);
   m.box(pos(hand*(w-.074)*.5,.14),[.078,.119,1.451],colour,GLAZE);
   rosette(t,[0,1.432,.039],.181,colour);
   for(const sign of both)strut(t,[sign*.643,.033,.024],[sign*.643,1.703,.024],.036,brass);
  });
  m.box(pos(0,.143,.697),[w-.112,.21,.056],k.lacquer,GLAZE);
  m.box(pos(0,1.736),[w+.024,.071,1.514],gold,METAL);
  if(centre){
   for(const s of both){
    aperture(m,r,pos(s*1.519,.267,.715),.445,1.084);
    m.box(pos(s*.943,.969,.714),[.475,1.158,.064],k.lacquer,GLAZE);
    crossKey(m,pos(s*.943,1.101,.751),.227);
    for(const n of both)strut(m,pos(s*.943+n*.231,.411,.756),pos(s*.943+n*.231,1.491,.756),.016,gold);
   }
   cupola(m,r,pos(0,2.113),.763,russet);
  }else{
   for(const s of both)aperture(m,r,pos(s*.786,.358,.711),.219,.734);
  }
  aperture(m,r,pos(0,.479,.714),.747,1.073,ink);
  m.box(pos(0,.446,.794),[1.113,.167,.325],r.pick(k.stone));
  m.box(pos(0,.542,.806),[1.176,.046,.349],gold,METAL);
  ridge(m,r,pos(0,1.789),w+.149,1.646,.481,russet,false);
  crest(m,pos(0,2.113,.883));
  for(const s of both)strut(m,pos(s*.475,.503,.982),pos(s*.475,1.625,.982),.026,gilt);
  strut(m,pos(-.614,1.61,.983),pos(.614,1.61,.983),.028,brass);
  const x=(side||1)*(w/2-.174);
  m.box(pos(x,1.51,.799),[.123,1.213,.135],ink,WOOD);
  strut(m,pos(x,1.437,.795),pos(x,1.988,1.155),.046,brass);
  m.box(pos(x,1.988,.96),[.129,.127,.667],colour,GLAZE);
  m.rod(pos(x,2.016,.801),pos(x,2.252,.801),.073,0,gold,METAL,6);
  for(const s of both){
   const edge=s*(w*.5-.059);
   strut(m,pos(edge,.104,.715),pos(edge,1.729,.715),.043,gilt);
   for(const v of [.056,.207,1.61])m.box(pos(edge,v,.716),[.146,.084,.119],colour,GLAZE);
  }
 });
 building.rotation.y=-side*.963;
 lift(ctx,id,building,side,w,plinth,colour);
 const shutters=both.map(s=>make('Ward shutter · '+id,[s*.477,plinth+.555,.906],m=>{
  const x=-s*.23;
  m.box([x,.493,0],[.448,.986,.054],colour,GLAZE);
  for(const y of [.059,.926])m.box([x,y,.031],[.451,.042,.022],gold,METAL);
  for(const edge of both)m.box([x+.188*edge,.493,.033],[.026,.896,.019],brass,METAL);
  m.ring([x,.493,.035],.117,.136,gilt,METAL,12,'xy');
  star(m,[x,.493,.048],.116,ivory,8);
  for(const y of [.211,.777])m.box([x,y,.033],[.084,.084,.022],gold,METAL,.32);
 },building));
 // The quay flag is visible even if the bank is cropped by a portrait
 // viewport, or the camera cuts the building away to reveal a unit.
 const pole=shift(board.point(id),side?side*.319:.321,.015,-.311);
 strut(ctx.base,pole,shift(pole,0,.651),.019,brass,METAL,6);
 ctx.base.rod(shift(pole,0,.626),shift(pole,0,.732),.043,0,gilt,METAL,6);
 const flag=make('Boat signal · '+id,pole,m=>{
  const dir=side>0?-1:1;
  const q=(u,v)=>[dir*u,-v,.031*sin(u*19.72)+v*.29];
  for(let j=0;j<6;j++){
   const x=j*.046;
   m.quad(q(x,0),q(x+.046,0),q(x+.046,.161),q(x,.161),j===0?gold:'f3f1e6',CLOTH);
  }
 });
 const sheet=make('Rescue sheet · '+id,[0,plinth+1.612,.995],m=>{
  silk(m,r,zero,.874,.151,.916,'e1e5dd','fff3db');
  crossKey(m,[0,-.468,.252],.267,'ad241a','xy',CLOTH);
 },building);
 mechanism(id,(amount,time)=>{
  flag.position.y=pole[1]+.171+.439*amount;
  flag.scale.x=.139+.861*amount;
  flag.rotation.y=-.291+.154*sin(time*3.17+p[0]);
  const open=smooth(0,.52,amount);
  shutters.forEach((o,i)=>o.rotation.y=both[i]*open*2.241);
  const unfurl=smooth(.45,1,amount);
  sheet.visible=unfurl>.011;
  sheet.scale.y=.061+unfurl*.939;
  sheet.rotation.x=.053*sin(time*3.22+p[0]);
 });
}
export function hospice(ctx){
 const {board,r,k,base:m,mechanism,landmark}=ctx;
 if(!ctx.art.diorama)physicGarden(ctx);
 ward(ctx,board.goals[0],[-8.218,0,-1.427],-1);
 ward(ctx,board.goals[1],[0,0,-5.956],0);
 ward(ctx,board.goals[2],[7.808,0,-3.064],1);
 for(const s of both){
  const chapel=landmark('Hospital chapel',[s*4.208,0,-5.442],4.583,2.659,3.989,t=>{
   arcade(t,s);
   pier(t,r,k,zero,1.885,1.864,.782);
   shrine(t,r,k,[0,.781,0],.967,s<0?marine:jade,s<0);
  });
  laundry(ctx,chapel,s);
  lamp(ctx,[s*1.84,0,4.786],.552,.636);
 }
 for(const [i,p] of [[0,[-6.848,0,2.978]],[1,[1.114,0,4.576]],[2,[7.927,0,1.467]]]){
  const boat=skiff(ctx,p,i===1?.282:1.013,.953,'dddfd4');
  mechanism(board.goals[i],a=>{
   const travel=ctx.art.diorama ? .28*a : a;
   boat.position.x=p[0]+travel*(i===0?-1.433:i===1?0:1.369);
   boat.position.z=p[2]+travel*1.582;
  });
 }
 // Waterborne debris on the hospital steps.
 for(const pos of [[-3,.184,5.115],[-5.48,.317,4.398],[1.265,.239,5.464],[-7.682,.204,1.625]]){
  const yaw=r(-1,1);
  stamp(m,pos,yaw,1,t=>{
   t.box(zero,[1.018,.163,.274],r.pick(oak),WOOD);
   for(const s of both)t.box([s*.324,0,0],[.054,.181,.291],brass,METAL);
   t.box([-.113,-.067,0],[.099,.119,.559],r.pick(oak),WOOD);
  });
 }
}
