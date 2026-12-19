import {PI,TAU,sin,cos,zero,arc,shift,lerp,clamp,smooth,gold,gilt,brass,ivory,ink,
 STONE,METAL,GLOW,WOOD,GLAZE,CLOTH} from '../../shrine/forge.mjs';
import {strut,stamp,ray} from '../../shrine/road-craft.mjs';
import {rim,sheave} from '../../lantern/land-tools.mjs';
import {stage} from '../../lantern/finale-release.mjs';
import {pair,oak,cedar,ruby,blue,pine,curve,doorway,hull,worker,ripple,
 scale,landing,cottage,evergreen,lamp,fruitTree,finial,cupola,sack,worked} from './craft.mjs';

const wine='831b2c',navy='142746',plaster='d3a578',tide='288b92';

function shield(state,clip,s){
 const id=s<0?'left':'right';
 const unit=state.units.find(u=>u.id===id);
 const hit=clip?.event?.hits?.find(h=>h.id===id&&h.damage>0);
 const u=hit?smooth(.44,.881,clip.progress):1;
 const health=hit?hit.hp+hit.damage*(1-u):unit?.hp;
 return {strength:unit?clamp(health/unit.max):1,release:(hit?.hp??health)===0?u:0};
}

// Gold wheat sewn on Dask's red standard. Two lit planes per ear make
// the embroidery read against the dark tower when the wind turns it.
function sheaf(m,p,k,dye=gilt){
 scale(m,p,k,f=>{
  for(const s of [-1,0,1]){
   const stem=[0,0,0],head=[s*.343,s?.676:.921,0];
   strut(f,stem,head,.029,gold);
   for(let j=0;j<4;j++)for(const d of pair){
    const v=j*.144+.366,root=lerp(stem,head,v);
    const tip=shift(root,d*(.164-.016*j)+s*.089,.167);
    f.tri(root,shift(root,-.009,.122,.042),tip,dye,METAL);
    f.tri(root,shift(root,d*.119,.052,.025),tip,gold,METAL);
   }
  }
  strut(f,[-.17,.196,.035],[.17,.196,.035],.041,dye);
 });
}
function ensign(f){
 const at=(u,v)=>[u*.741,-1.72*v-.286*(1-Math.abs(u))*v,.139*v*sin(4.621*u+.745*v)];
 strut(f,[-.929,0,0],[.929,0,0],.053,gilt);
 for(let i=0;i<10;i++){
  const a=i/5-1,b=a+.2;
  for(let j=0;j<5;j++){
   const k=j/5,l=(j+1)/5;
   f.quad(at(a,k),at(b,k),at(b,l),at(a,l),i%3?ruby:wine,CLOTH);
  }
  f.quad(at(a,.957),at(b,.957),at(b,1.02),at(a,1.02),gold,METAL);
 }
 for(const s of pair)strut(f,at(s,0),at(s,1),.027,gold);
 sheaf(f,[0,-1.473,.151],1.085);
}
function bastion({m,moving,tick},r,s){
 const wall=['754039','983d2b','ac5431','944a3a'];
 // Build the octagon in offset courses so the corners bond.
 for(let j=0;j<6;j++){
  const y=-.157+j*.586,w=1.491-j*.036;
  m.lathe([0,y,0],[[0,w],[.479,w-.029],[.584,w-.011]],(k,i)=>k?wall[0]:r.pick(wall.slice(1)),
   STONE,8,PI/8);
 }
 for(const [h,w] of [[.433,1.461],[1.718,1.402],[3.177,1.388],[3.486,1.513]]){
  m.rod([0,h,0],[0,h+.153,0],w,w+.038,plaster,STONE,8);
 }
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  stamp(m,arc(zero,a,1.259,1.967),a,1,f=>{
   f.box([0,.233,-.041],[.303,.916,.143],plaster);
   f.box([0,.244,.045],[.132,.724,.045],navy,GLAZE);
  });
  const point=arc(zero,a+.352,1.353,3.535);
  m.box(shift(point,0,.319),[.594,.679,.41],r.pick(wall.slice(1)),STONE,a+.352);
  m.box(shift(point,0,.622),[.639,.123,.45],plaster,STONE,a+.352);
  strut(m,arc(zero,a,1.211,3.017),arc(zero,a,1.53,3.491),.081,brass);
 }
 m.lathe(zero,[[3.424,.964],[4.664,.964],[4.851,1.233],[4.951,1.202],[5.817,.298],[6.217,.107]],
  (j,i)=>j===0?navy:j===3?i%2?'293151':'404360':gold,GLAZE,8,PI/8);
 for(let j=0;j<8;j++){
  const a=(j+.5)*PI/4;
  strut(m,arc(zero,a,1.211,4.942),arc(zero,a,.319,5.824),.033,gilt);
  strut(m,arc(zero,a,.922,4.621),arc(zero,a,.924,4.129),.061,'ffc976',GLOW,6);
 }
 finial(m,[0,6.176,0],.607);
 for(const d of pair){
  strut(m,[d*.79,3.124,.962],[d*.849,3.238,1.827],.068,brass);
  strut(m,[d*.76,.739,1.643],[d*.826,3.256,1.627],.037,gold);
 }
 const standard=moving('Crown standard',[0,3.238,1.686],ensign);
 tick((t,state,clip)=>{
  const {strength}=shield(state,clip,s);
  standard.position.y=1.676+1.562*strength;
  standard.rotation.x=-.181+.088*sin(t*2.581+s);
  standard.rotation.z=.049*sin(t*1.382);
 });
}

function boom({m,moving,tick},s){
 // A chain boom across the navigation channel, raised to admit the
 // galleys as the guard falls. The chain stays tied to both endpoints.
 m.lathe(zero,[[-.209,.792],[.952,.772],[1.098,.922],[1.243,.911],[1.476,.691]],
  j=>j===2?gold:j===3?navy:'954432',STONE,8,PI/8);
 doorway(m,[0,.184,.727],.717,.689,ink,plaster,false);
 for(const d of pair){
  strut(m,[d*.342,1.44,.037],[d*.342,3.194,.047],.085,oak,WOOD);
  strut(m,[d*.342,2.967,.046],[d*.342,1.328,-.567],.063,cedar,WOOD);
 }
 m.box([0,3.139,.058],[1.113,.201,.347],oak,WOOD);
 sheave(m,[0,3.041,.262],.307,navy);
 lamp(m,[-s*.714,2.873,.056],.243);
 strut(m,[-s*.339,3.077,.049],[-s*.749,3.054,.049],.031,gold);
 const foot=[0,1.359,.153];
 const bar=moving('Harbour chain',foot,f=>{
  for(let j=0;j<18;j++){
   const z=j*.178;
   f.rod([0,0,z],[0,0,z+.184],.083,.084,j%3===0?gold:brass,METAL,6,false);
   if(j%3===0)f.box([0,0,z],[.378,.249,.174],j%2?ruby:navy,WOOD);
  }
  f.rod([0,0,3.167],[0,0,3.332],.189,.137,gilt,METAL,8);
 });
 const pulley=shift(foot,0,1.697,.237);
 const rope=moving('Harbour fall',pulley,f=>strut(f,zero,[0,0,1],.028,brass));
 tick((t,state,clip)=>{
  const angle=.42-.638*shield(state,clip,s).release+.026*sin(1.173*t+s);
  bar.rotation.x=angle;
  const h=-3.238*sin(angle)-1.697,d=3.238*cos(angle)-.237;
  rope.scale.z=Math.hypot(d,h);rope.rotation.x=-Math.atan2(h,d);
 });
}

function guardBoat({m,moving,tick,mount},s){
 hull(m,4.521,1.162,navy);
 for(const d of pair){
  for(let j=-2;j<=2;j++){
   const p=[j*.548,.481,d*.522];
   stamp(m,p,d<0?PI:0,1,f=>{
    f.rod([0,0,-.013],[0,0,.091],.245,.239,j%2?wine:blue,GLAZE,10);
    f.rod([0,0,.091],[0,0,.159],.095,.076,gold,METAL,8);
    f.ring([0,0,.099],.204,.246,gold,METAL,10,'xy');
   });
  }
  const bank=moving('Oars · '+d,[0,.371,d*.526],f=>{
   for(let i=-1;i<=1;i++){
    const p=[-.274+i*.546,0,0],q=shift(p,-.216,-.377,d*.914);
    strut(f,p,q,.026,cedar,WOOD);
    f.rod(q,shift(q,-.148,-.167,d*.347),.049,.085,gold,WOOD,5);
   }
  });
  tick(t=>{bank.rotation.x=d*.116*sin(2.36*t);bank.position.x=.062*cos(2.36*t)});
 }
 for(let i=0;i<2;i++)worker(m,[-.345+i*.654,.307,0],.827,i?wine:blue,.356,PI/2);
 for(const x of [-1.128,1.032])sack(m,[x,.286,.043],.896);
 const tip=[1.926,.643,0];
 m.tube([tip,shift(tip,.361,.396),shift(tip,.239,.607),shift(tip,.034,.623),shift(tip,-.031,.453)],.082,gold,METAL,6);
 ripple(m,zero,2.44,.729,'bfcec3');
 tick(t=>{mount.rotation.x=.058*sin(t*1.442+s);mount.position.y=.044+.024*cos(t*2.634)});
}
export function rampart({site,r}){
 for(const s of pair){
  site('Dask’s bastion · '+s,[s*8.116,0,-2.841],-.391*s,ctx=>bastion(ctx,r,s),.217);
  site('Chain keeper · '+s,[s*8.897,0,.152],-.089*s,ctx=>boom(ctx,s),.816);
  site('The bread guard · '+s,[s*6.927,.044,5.288],s*1.087,ctx=>guardBoat(ctx,s),.226);
 }
}

// In the vault the grain train has three parts. Copper jaws turn inside
// the hopper, the milled corn falls under gravity, and an open basket
// catches it. The crew can shut down either side as its ferry departs.
function silo({m,tick,moving},r,s,control){
 landing(m,[0,.529,0],2.518,2.911,oak);
 for(const d of pair)for(const e of pair){
  const foot=[d*.843,.486,e*.757];
  m.rod(foot,shift(foot,0,2.313),.157,.132,navy,GLAZE,8);
  for(const y of [.336,1.832])m.rod(shift(foot,0,y),shift(foot,0,y+.107),.167,.17,gold,METAL,8);
  strut(m,shift(foot,0,1.421),shift(foot,-d*.442,2.116),.061,brass);
 }
 const body=[[1.953,.264],[2.116,.342],[2.714,1.18],[2.921,1.213],[4.171,1.203],[4.317,1.302]];
 m.lathe(zero,body,(j,i)=>j===3?i%2?'12626e':tide:j===1?'a35a35':gold,GLAZE,16,PI/16);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  strut(m,arc(zero,a,1.196,2.727),arc(zero,a,1.201,4.27),.049,gilt);
  strut(m,arc(zero,a,.373,2.131),arc(zero,a,1.222,2.742),.034,gold);
  const mid=a+PI/8;
  stamp(m,arc(zero,mid,1.193,3.027),mid,1,f=>{
   f.panel([[-.245,.114,0],[0,0,0],[.245,.114,0],[.236,.814,0],[0,1.061,0],[-.236,.814,0]],navy,GLAZE);
   sheaf(f,[0,.191,.031],.566);
  });
 }
 // A cutaway at the eaves shows what the silo contains.
 m.lathe([0,4.277,0],[[0,1.234],[.197,1.213],[.423,.84],[.59,.396],[.668,.173]],
  (j,i)=>i%3?gold:'edb341',STONE,12);
 for(let j=0;j<48;j++){
  const a=j*2.39,w=r(.31,1.156);
  const p=arc(zero,a,w,5.08-.521*w);
  m.rod(p,arc(p,a+.871,.134,.069),.056,.032,r.pick([ivory,'d49c34',gilt]),GLAZE,5);
 }
 const jaw=moving('Crown mill',[0,2.134,.346],f=>sheave(f,zero,.363,navy));
 tick((t,state,clip)=>{jaw.rotation.z=t*1.631+.698*worked(state,clip,control)});
 const basket=[0,.557,.257];
 m.lathe(basket,[[0,.467],[.164,.588],[.473,.614],[.553,.646],[.628,.636]],
  (j,i)=>j===3?brass:i%2?oak:cedar,WOOD,12);
 m.lathe(shift(basket,0,.634),[[0,.578],[.111,.34],[.141,.163]],gold,GLAZE,9);
 for(let j=0;j<3;j++){
  const granules=moving('Falling corn · '+j,[0,1.987,.048],f=>{
   for(let i=0;i<15;i++){
    const p=arc(zero,i*2.399,r(.037,.184),r(-.047,.042));
    f.rod(p,shift(p,.034,-.074,.039),.031,.02,r.pick([ivory,gilt,'e59438']),GLAZE,5);
   }
  });
  tick((t,state,clip)=>{
   const closed=worked(state,clip,control);
   const v=(t*1.798+j/3)%1;
   granules.visible=closed<1;
   granules.scale.setScalar(1-.971*closed);
   granules.position.y=1.987-.769*v*v;granules.position.z=.051+.271*v;
   granules.rotation.y=v*.971+j*2.61;
  });
 }
}

// Dask counted thirty sacks, the dry ones on top. The lower two rows
// are already soaked through, the tide visible on the bleached cloth.
function seedRow(m,r){
 landing(m,[0,.223,0],2.996,1.814,oak);
 for(let row=0;row<5;row++){
  const n=5-row;
  for(let i=0;i<n;i++){
   const k=r(.873,1.036),p=[.498*(i-(n-1)/2),.219+row*.358,-.137+.098*sin(i*3.438)];
   sack(m,p,k,row<2?'976039':row===2?'cea56b':ivory);
  }
 }
 for(const s of pair){
  const p=[s*1.36,.213,-.682];
  strut(m,p,shift(p,0,1.671),.047,oak,WOOD);
  lamp(m,shift(p,0,1.564),.192,'ff8e27');
 }
 m.tube(curve(10,t=>[-1.36+t*2.72,1.843+.726*4*t*(1-t),-.682]),.03,brass,METAL,5);
 worker(m,[.851,.218,.534],1.012,'a23824',.441,-2.36);
}
function cutting({m,tick,mount},r,s){
 const p=[0,.232,0];
 m.lathe(zero,[[-.169,.481],[.118,.697],[.262,.701],[.316,.614]],j=>j===2?gold:oak,WOOD,10);
 m.lathe(p,[[0,.423],[.25,.573],[.41,.577],[.507,.551]],j=>j===1?gold:cedar,WOOD,8);
 fruitTree(m,r,[0,.648,0],.826,true,true);
 ripple(m,zero,.847,.896,'72dfd1');
 tick(t=>{
  mount.position.y=.044+.053*sin(t*1.469+s);
  mount.rotation.z=.049*cos(t*1.882);
  mount.rotation.x=.063*sin(t*1.971);
 });
}
export function seedvault({site,r,board}){
 for(const [i,s] of pair.entries()){
  site('Granary hopper · '+s,[s*10.498,0,-1.426],-.311*s,ctx=>silo(ctx,r,s,board.controls[i]),.251);
  site('Thirty sacks · '+s,[s*10.212,0,2.016],-.447*s,({m})=>seedRow(m,r));
  site('Orchard tubs · '+s,[s*5.396,.044,8.269],s*.643,ctx=>cutting(ctx,r,s),.236);
 }
}


// The lower city faces the dam. A gilded roundel survives above the
// waterline. The arch recalls the eight-petalled rose in the seed vault.
function icon(m,p,k){
 scale(m,p,k,f=>{
  rim(f,zero,.901,1,.079,gold,20);
  f.rod([0,0,-.078],[0,0,-.014],.905,.904,navy,GLAZE,20);
  const halo=[0,.234,.016];
  f.rod(halo,shift(halo,0,0,.027),.531,.536,gold,METAL,20);
  f.ring(shift(halo,0,0,.044),.413,.48,gilt,METAL,18,'xy');
  for(let i=0;i<8;i++){
   const q=ray(zero,.793,TAU*i/8,.052);
   f.rod(q,shift(q,0,0,.047),.048,.033,i%2?ivory:ruby,GLAZE,6);
  }
  f.panel([[-.634,-.474,.062],[-.356,-.737,.062],[0,-.824,.062],[.346,-.747,.062],
   [.619,-.477,.062],[.274,-.114,.062],[0,.111,.062],[-.374,-.172,.062]],wine,CLOTH,.041);
  f.oval([0,.197,.082],[.284,.372,.059],ink,CLOTH,10,5);
  f.oval([0,.18,.108],[.195,.272,.096],'c77b42',STONE,9,5);
  for(const s of pair){
   strut(f,[s*.064,.231,.197],[s*.139,.245,.178],.018,ink,WOOD);
   strut(f,[s*.151,-.086,.096],[s*.442,-.626,.091],.042,gilt);
  }
  f.rod([0,.228,.176],[0,.117,.218],.039,.02,'f4b161',STONE,5);
  f.box([-.013,-.492,.084],[.282,.339,.11],gold,METAL);
  f.box([-.013,-.493,.147],[.169,.227,.03],navy,GLAZE);
 });
}

function lowerChurch(m,s){
 const tile=s>0?pine:blue;
 // Barrel of the nave and projecting cross arms. The arch is built in
 // courses with a curved roof over it, so there is no square backing.
 const at=(a,z)=>[1.151*cos(a),2.394+1.151*sin(a),z];
 m.box([0,1.055,0],[2.303,2.677,2.421],plaster);
 for(let i=0;i<14;i++){
  const a=i*PI/14,b=(i+1)*PI/14;
  for(const z of [-1.21,1.21])m.tri(at(a,z),at(b,z),[0,2.39,z],i%3?plaster:ivory);
  m.quad(at(a,-1.215),at(b,-1.215),at(b,1.215),at(a,1.215),tile,GLAZE);
  if(i%2===0)strut(m,at(a,-1.247),at(a,1.29),.032,gold);
 }
 m.ring([0,2.394,1.224],1.037,1.197,gold,METAL,16,'xy',0,PI);
 m.ring([0,2.394,1.229],.97,1.04,tile,GLAZE,16,'xy',0,PI);
 for(const d of pair){
  const x=d*1.231;
  m.box([x,1.023,-.214],[1.107,2.543,1.766],d>0?'ad704b':'c8845c');
  m.box([x,2.231,-.214],[1.191,.148,1.928],ivory);
  m.lathe([x,2.301,-.333],[[0,.646],[.174,.661],[.281,.548],[.592,.516]],i=>i===1?gold:tile,GLAZE,8);
  cupola(m,[x,2.872,-.333],.576,gold);
  doorway(m,[x,.647,.689],.612,1.346,'ffbd49',ivory);
  m.box([d*.996,1.197,1.194],[.199,2.49,.246],ivory);
  for(const y of [.186,.432,1.311,2.371])m.box([d*.991,y,1.216],[.267,.128,.321],tile,GLAZE);
  doorway(m,[d*.638,.21,1.225],.342,1.273,navy,gold,false);
 }
 icon(m,[0,2.374,1.247],.722);
 doorway(m,[0,.022,1.23],.881,1.526,'753120',ivory,false);
 for(const d of pair)strut(m,[d*.186,.786,1.279],[d*.186,.787,1.346],.041,gold);
 m.lathe([0,0,-.087],[[2.96,1.116],[3.396,1.065],[3.508,.893],[4.249,.833],[4.478,1.023]],
  i=>i===2?tile:i===0?ivory:gold,GLAZE,12,PI/12);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  strut(m,arc([0,0,-.087],a,.847,3.682),arc([0,0,-.087],a,.842,4.104),.082,'ffbd47',GLOW,6);
 }
 cupola(m,[0,4.462,-.087],1.061,s<0?gold:'217f7a');
}

// Each bird flaps at its own shoulder. The doves circle over the eaves
// until the sluices open, then climb out over the church as a flock.
function flight({moving,tick},s){
 for(let i=0;i<3;i++){
  const body=moving('White dove · '+i,[0,i*.321,0],f=>{
   f.oval(zero,[.092,.085,.219],'ffeece',CLOTH,7,4);
   f.oval([0,.052,.171],[.064,.074,.071],'fff7e2',CLOTH,7,3);
   f.rod([0,.067,.196],[0,.064,.305],.046,.009,gold,METAL,5);
   f.tri([0,0,-.021],[-.14,.026,-.355],[.14,.026,-.355],ivory,CLOTH);
  });
  const wings=pair.map(d=>moving('Feathers · '+d,[d*.036,.032,.024],f=>{
   const elbow=[d*.214,.077,.034],tip=[d*.466,.02,-.124];
   f.tri([0,0,.081],elbow,[0,0,-.166],'fff5df',CLOTH);
   for(let j=0;j<4;j++)f.tri(elbow,lerp([0,0,-.166],tip,j/4),
    shift(lerp([0,0,-.166],tip,(j+1)/4),0,0,-.055),j%2?'f5dfb6':'fff4d8',CLOTH);
  },body));
  tick((t,state,clip)=>{
   const a=t*.942+i*2.081,v=stage(state,clip).breach;
   body.position.set(.786*sin(a)+s*.562*v,i*.326+.157*cos(a*3.721)+v*1.212,.639*cos(a));
   body.rotation.y=PI/2+a;body.rotation.z=.188*sin(a);
   const rise=.123+.629*sin(t*(8.304+i*.334)+i*2.61);
   for(const [j,d] of pair.entries())wings[j].rotation.z=d*rise;
  });
 }
}

function drownedWard(m,s){
 const colours=s<0?[wine,navy]:[pine,'ae4e25'];
 cottage(m,[-s*.257,-.774,.549],1.003,navy,colours[1],plaster);
 cottage(m,[s*.716,-.339,-1.085],.884,oak,colours[0],ivory,false);
 for(let i=0;i<3;i++){
  const p=[s*(1.304+.328*i),-.321,.493+i*.311];
  evergreen(m,p,2.506+.551*i,'102f37',pine);
 }
 ripple(m,[0,.068,.784],1.362,1.012,'a4d6ca');
}

// Under the arch the game already simulates the flood of wheat. On
// either side, part of a sunken door rocks between the empty houses.
function debris({m,tick,mount},r,s){
 for(let j=-2;j<=2;j++){
  const x=j*.224;
  m.box([x,.061,0],[.212,.125,1.614+r(-.06,.062)],j%2?cedar:oak,WOOD);
 }
 for(const d of pair){
  m.box([0,.148,d*.483],[1.143,.047,.106],brass,METAL);
  for(let j=-1;j<=1;j++)m.rod([j*.449,.163,d*.483],[j*.449,.19,d*.483],.028,.024,gilt,METAL,5);
 }
 m.ring([-.309,.166,.101],.095,.141,gold,METAL,12);
 for(let i=0;i<21;i++){
  const p=arc(zero,i*2.387,r(.793,1.341),.062);
  m.rod(p,shift(p,.077,.006,.136),.036,.022,i%2?gold:gilt,GLAZE,5);
 }
 ripple(m,[0,.047,0],.926,1.167,'eeb168');
 tick((t,state,clip)=>{
  const v=stage(state,clip).breach;
  mount.position.z=6.125+.18*sin(t*1.472+s)+.371*v;
  mount.rotation.x=.096*cos(t*1.514+s);
  mount.rotation.y=s*.606+.185*sin(t*.718);
 });
}

export function daybreak({site,r}){
 for(const s of pair){
  site('Sanctuary of the ovens · '+s,[s*10.763,0,-2.116],-s*.394,({m})=>lowerChurch(m,s));
  site('The flooded ward · '+s,[s*10.594,0,1.907],s*.394,({m})=>drownedWard(m,s));
  site('The bells at dawn · '+s,[s*11.917,3.565,.762],0,ctx=>flight(ctx,s),1.416);
  site('Washed out door · '+s,[s*6.353,.016,6.125],s*.606,ctx=>debris(ctx,r,s),.583);
 }
}
