// Stormlift above the waterline. The winding gear and the conductor needles
// belong to this particular island. They are never hit targets. G4 remains
// a walkable deck even after its hoist has drawn Volnya into reach.
import {makeLand} from '../../lantern/land.mjs';
import {banks,rim,sheave} from '../../lantern/land-tools.mjs';
import {PI,TAU,sin,cos,shift,zero,arc,lerp,front,
 GLAZE,METAL,GLOW,WOOD,ENAMEL,smooth} from '../../shrine/forge.mjs';
import {ray,stamp,strut,local,star,lantern,cord,arch,oak} from '../../shrine/road-craft.mjs';
import {sides,ink,water,ice,mist,copper,gold,leaf,maroon,foil} from './volnya-gold.mjs';

const iron='1a283e',deep='142046',dark='28243e',patina='36677a',turret='253e5d';
const stop='a05025',lit='ffad43',cold='70cdfe',oldGold='c48040',jade='69ffd1';
const sky={
 dusk:.542,mist:.047,horizon:'182b47',sunrise:'c2695f',sky:'111a3d',deep:'091537',shoal:'0e5364',
 stone:['998278','897876','9b8673','897774','aa9081'],wall:['172341','24344f','273c5c','374668'],
 lacquer:'97412c',leaf:'ffe2a2',flame:[-1.42,3.98,-3.956],skyDistance:14.5,
 workshop:async()=>({landscape})
};

function pinnacle(m,p,size){
 stamp(m,p,0,size,g=>{
  const roof=g.lathe(zero,[[0,.818],[.142,.86],[.391,.689],[.508,.802],[.91,1.017],
   [1.328,.85],[1.776,.382],[2.114,.128],[2.352,.074]],(j,i)=>j<2?stop:i%3===0?patina:turret,GLAZE,16);
  for(let i=0;i<16;i++){
   const wire=roof.map((row,j)=>row[(i+Math.floor(j/3))%16]);
   g.tube(wire,i%2?.013:.027,i%2?oldGold:gold,METAL,4);
   if(i%2===0){
    const a=TAU*i/16;
    g.quad(arc(zero,a,.766,.591),arc(zero,a+.139,1.033,.896),arc(zero,a,.91,1.252),
     arc(zero,a-.139,1.033,.896),i%4?copper:oldGold,METAL);
   }
  }
  g.rod([0,2.067,0],[0,2.941,0],.086,.014,leaf,METAL,8);
  g.oval([0,2.32,0],[.151,.133,.151],gold,METAL,9,4);
  g.oval([0,2.68,0],[.078,.14,.078],cold,GLOW,7,5);
 });
}
function windows(m,y,r,h,n){
 for(let i=0;i<n;i++){
  const a=TAU*i/n,A=local(arc(zero,a,r,y),a);
  const w=r*1.517/n;
  const path=[A(-w),A(-w,h*.668),A(0,h),A(w,h*.668),A(w)];
  m.fan(path,i%3?lit:'ff722c',GLOW);
  m.tube(path,r*.018,oldGold,METAL,4);
  strut(m,A(0,0,.014),A(0,h,.014),w*.093,stop);
  strut(m,A(-w,.224*h,.013),A(w,.224*h,.013),w*.083,oldGold);
  strut(m,A(-w,.649*h,.013),A(w,.649*h,.013),w*.083,stop);
  m.quad(A(0,h*.467,.019),A(w*.514,h*.654,.019),A(0,h*.827,.019),A(-w*.514,h*.654,.019),oldGold,METAL);
  m.rod(A(0,h*.648,.024),A(0,h*.648,.062),w*.259,w*.137,leaf,METAL,5);
 }
}
function tower(m){
 const outline=[[-.18,1.037],[.317,1.051],[.603,.861],[1.463,.787],[1.526,.918],
  [1.675,.954],[1.789,.747],[3.78,.681],[3.999,.828],[4.133,.843],[4.238,.712],[5.234,.722]];
 m.lathe(zero,outline,(j,i)=>j===4||j===8?oldGold:i%2?iron:turret,GLAZE,12,PI/12);
 windows(m,.767,.827,.55,8);windows(m,4.355,.712,.682,12);
 // Under each gallery, a pierced bronze frieze and its corbels mark
 // the bases of the windows even against a rainy slate horizon.
 for(const [y,r] of [[.643,.85],[1.624,.967],[4.086,.86]]){
  m.lathe([0,y,0],[[-.063,r*.969],[-.039,r],[.019,r],[.049,r*.94]],
   j=>j===1?maroon:oldGold,METAL,16,PI/16);
  for(let i=0;i<16;i++){
   const a=TAU*i/16,at=(v,h,b)=>arc(zero,a+v,r+b,y+h);
   m.quad(at(0,.026,.008),at(-.112,0,.01),at(0,-.056,.012),at(.112,0,.01),leaf,METAL);
   if(i%2===0)m.tri(at(-.071,-.059,0),at(.071,-.059,0),at(0,-.284,-.125),stop,METAL);
  }
 }
 for(let i=0;i<12;i++){
  const a=TAU*(i+.5)/12;
  strut(m,arc(zero,a,.772,1.652),arc(zero,a,.727,4.126),.034,stop);
  if(i%2)continue;
  const p=arc(zero,a,.735,2.855);
  m.rod(p,arc(zero,a,.911,2.855),.154,.089,oldGold,METAL,7);
  strut(m,p,arc(zero,a,.764,3.549),.019,leaf);
 }
 pinnacle(m,[0,5.163,0],.815);
}
function windRose(m){
 for(let i=0;i<8;i++){
  const a=i*PI/4,p=(r,v,z=0)=>ray(zero,r,a+v,z);
  const vane=[p(.159,0),p(.606,.516),p(1.007,.583,.087),p(1.139,.42,.071),p(.858,.211),p(.476,.125)];
  m.fan(vane,i%2?patina:water,ENAMEL,p(.787,.374,.134));
  m.tube(vane.slice(0,4),.026,leaf,METAL,5);
  strut(m,p(.838,.111),p(.778,.467),.025,oldGold);
 }
 rim(m,[0,0,.031],.792,.841,.077,stop,32);
 m.rod([0,0,-.183],[0,0,.154],.22,.164,copper,METAL,9);
 star(m,[0,0,.166],.137,lit,8,'xy',GLOW);
}
function domes(ctx){
 const {landmark,make,updates}=ctx;
 for(const s of sides){
  const high=landmark('Cloud belfry · '+s,[s*6.947,0,-4.884],m=>{
   tower(m);
   sheave(m,[0,2.807,.913],.841,stop,10);
   for(const d of sides){
    const x=d*1.283;
    strut(m,[.69*d,1.562,0],[x,2.397,0],.065,oldGold);
    strut(m,[x,2.397,0],[.69*d,3.877,0],.049,oldGold);
    m.rod([x,.744,0],[x,4.57,0],.146,.053,patina,METAL,8);
    for(const y of [2.468,2.64,2.816,2.993,3.164]){
     m.lathe([x,y,0],[[0,.101],[.041,.25],[.121,.148]],i=>i?turret:oldGold,GLAZE,9);
    }
    m.oval([x,4.567,0],[.156,.264,.156],cold,GLOW,9,5);
    for(let i=0;i<3;i++)m.rod([x,3.65+.251*i,0],[x,3.774+.251*i,0],.093,.132,gold,METAL,9);
   }
  });
  const wheel=make('Collector · '+s,[0,2.814,1.088],windRose,high);
  const vane=make('Thunder vane · '+s,[0,7.263,0],m=>{
   for(const d of sides){
    const x=d*.976;
    m.rod([0,0,0],[x,.087,0],.058,.039,leaf,METAL,7);
    foil(m,[x-.147*d,.086,0],[x+.166*d,.115,0],.136,front,gold);
    m.oval([x,.105,0],[.061,.049,.079],ice,GLOW,7,4);
   }
  },high);
  if(!ctx.art.diorama)landmark('Lightning bridge · '+s,[s*8.15,0,-6.858],m=>{
   for(let j=0;j<3;j++){
    const p=[s*j*2.844,0,0],q=shift(p,s*1.411);
    m.lathe(p,[[-.156,.591],[.407,.509],[2.918,.407],[3.196,.528],[3.303,.363]],
     (i,k)=>i===1?k%2?iron:dark:patina,GLAZE,8);
    pinnacle(m,shift(p,0,3.291),j===1?.654:.461);
    if(j===2)continue;
    arch(m,ctx.r,shift(q,0,1.536,.281),1.098,1.466,0,PI,.631,[iron,deep,turret],GLAZE,19);
    m.box(shift(q,0,2.947),[2.893,.232,.674],deep,GLAZE);
    m.box(shift(q,0,3.08),[2.893,.061,.705],oldGold,METAL);
    for(let i=-1;i<=1;i++)lantern(m,shift(q,.622*i,3.111),.525);
   }
  });
  // An arc picks up charge from the outer spike, above the water. Its
  // endpoints stay on the porcelain while the bends drift in the wind.
  const spark=make('Needle discharge · '+s,[0,4.593,0],m=>{
   const cloud=Array.from({length:25},(_,i)=>{
    const t=i/24,u=sin(t*PI);
    return [s*1.291*(1-2*t),u*(1.412+.483*cos(9.86*t)+ctx.r(-.338,.392)),u*.993];
   });
   m.tube(cloud,.022,'478ed6',GLOW,4);
   m.tube(cloud.map(p=>shift(p,0,.012,.014)),.011,mist,GLOW,4);
  },high);
  updates.push((time,state,v,still,clip)=>{
   const surge=clip?.event?.heroic==='enrage'?smooth(.187,.804,clip.progress):Number(state.phase===2);
   wheel.rotation.z=s*(time*.394+.077*cos(time*1.553)+surge*1.212);
   vane.rotation.y=time*.561*s;
   const pulse=clip?.event?.kind==='decree'?sin(PI*clip.progress):0;
   spark.scale.y=.61+.068*sin(time*2.591+s)+.34*pulse;
   spark.rotation.x=.112*cos(.743*time+s);
   spark.visible=state.result!=='win';
  });
 }
}

// The wheel's open centre frames the creature. Its bearings and the four
// staggered weights are attached to a stationary gantry behind the board.
function hoist({r,landmark,make,updates,board}){
 const frame=landmark('The weight of thunder',[0,0,-6.228],m=>{
  for(const s of sides){
   const x=2.852*s;
   const post=[x,0,0];
   m.lathe(post,[[-.076,.692],[.446,.764],[.732,.518],[2.156,.391],[2.324,.597],[2.496,.632],
    [2.724,.429],[4.328,.337],[4.626,.541],[4.841,.497]],(i,j)=>i===4||i===8?stop:j%2?iron:turret,GLAZE,9);
   for(const d of sides)strut(m,[x+.376*d,.714,.218],[x+.338*d,4.45,.22],.061,oldGold);
   sheave(m,[x,4.53,.572],.539,stop,8);
   for(const dy of [0,.088,.526]){
    cord(m,[x+.224*s,4.56+dy,0],[s*6.418,5.048+dy,1.315],.031,dy===0?.563:.981,oldGold,METAL);
   }
   for(let j=1;j<=6;j++){
    const t=j/7,p=lerp([x+.224*s,4.56,0],[s*6.418,5.048,1.315],t);
    const q=shift(p,0,-.981*sin(t*PI));
    m.rod(q,shift(q,0,.581),.017,.026,oldGold,METAL,4);
    if(j%2)m.oval(q,[.042,.118,.053],lit,GLOW,7,4);
   }
   for(let j=0;j<2;j++){
    const width=1.092+.205*j;
    strut(m,[s*width,.109,.089],[s*width,4.358,.089],.036,oldGold);
    strut(m,[s*width,.109,.099],[s*width*.443,2.147,.099],.052,stop);
   }
  }
  m.box([0,4.354,-.181],[5.612,.167,.332],iron,GLAZE);
  m.box([0,4.29,-.014],[5.612,.074,.162],oldGold,METAL);
  arch(m,r,[0,4.282,.12],2.922,3.182,0,PI,.298,[turret,patina,iron],GLAZE,39);
  for(const rad of [2.953,3.143])m.ring([0,4.282,.13],rad-.018,rad+.018,gold,METAL,72,'xy',0,PI);
  for(let i=0;i<27;i++){
   const a=(i+.5)*PI/27,p=ray([0,4.282,.142],3.032,a);
   foil(m,p,ray([0,4.282,.142],i%3?3.244:3.453,a),i%3?.047:.079,front,oldGold);
   m.rod(p,shift(p,0,0,.033),.047,.032,i%3?cold:lit,GLOW,5);
  }
  star(m,[0,7.58,.144],.266,oldGold,8,'xy');
  m.box([0,.438,0],[4.832,.164,.706],iron,GLAZE);
 });
 const wheel=make('The wheel of winds',[0,4.242,.306],m=>{
  rim(m,zero,2.676,2.861,.177,oldGold,72);
  for(let i=0;i<24;i++){
   const a=TAU*i/24;
   const p=(r,u=0,z=.01)=>ray(zero,r,a+u,z);
   m.quad(p(2.694,-.115),p(2.839,-.114),p(2.839,.115),p(2.696,.115),i%2?maroon:ink,ENAMEL);
   foil(m,p(2.751,-.091,.028),p(2.751,.091,.028),.039,front,leaf);
   foil(m,p(2.678),p(i%3?2.524:2.331),.062,front,oldGold);
  }
 },frame);
 const cage=make('The descending barque',[0,2.084,.596],m=>{
  m.lathe(zero,[[0,.631,.517],[.167,.911,.556],[.312,.802,.573],[.938,.622,.481],[1.041,.847,.56],
   [1.49,.288,.225],[1.511,.174]],(j,i)=>j%2?oldGold:j===2?iron:turret,GLAZE,8,PI/8);
  for(let i=-2;i<=2;i++){
   const x=i*.249;
   strut(m,[x,.242,.53],[x,.95,.467],.027,leaf);
   m.rod([x,.392,.518],[x,.784,.496],.084,.076,lit,GLOW,6);
  }
  for(const s of sides)strut(m,[s*.927,.274,0],[s*.918,1.388,0],.043,gold);
 },frame);
 const chains=make('Hoist · four stays',[0,4.441,.617],m=>{
  for(const s of sides)for(const d of sides){
   const x=s*(.847+.039*d);
   strut(m,[x,0,.163*d],[x,-1,.163*d],.021,d===s?oldGold:leaf);
  }
 },frame);
 updates.push((time,state,v,still,clip)=>{
  const e=clip?.event,p=state.bells?.includes(board.hoist)?1:
   e?.kind==='charge'&&e.to===board.hoist?smooth(.203,.907,clip.progress):0;
  wheel.rotation.z=.068*time+.083*sin(time*.466)+p*1.379;
  cage.position.y=2.454-1.828*p+.062*sin(time*1.433);
  chains.scale.y=4.441-cage.position.y-1.242;
 });
}

function walks({base:m,board,r,make,updates}){
 const hot=[];
 for(const id of board.bridges){
  const center=board.point(id),a=['C6','K6','G6'].includes(id)?PI/2:0,P=local(center,a);
  for(const s of sides){
   strut(m,P(-.517,-.178,s*.306),P(.517,-.178,s*.306),.062,stop);
   strut(m,P(-.514,-.063,s*.436),P(.514,-.063,s*.436),.041,oldGold);
   for(const t of sides)strut(m,P(t*.489,-.147,s*.379),P(0,-.451,s*.363),.029,copper);
   const other=board.near(id,a?s:0,a?0:s);
   if(!board.cell(other)){
    const end=t=>P(t*.469,.221,s*.453);
    for(const t of sides)strut(m,shift(end(t),0,-.37),end(t),.027,oldGold);
    cord(m,end(1),end(-1),.012,.063,leaf,METAL);
   }
  }
  for(let i=-3;i<=3;i++){
   const x=.141*i;
   m.box(P(x,-.071,0),[.134,.144,r(.823,.89)],r.pick(oak),WOOD,a);
   for(const s of sides)m.box(P(x,.009,.311*s),[.046,.012,.046],oldGold,METAL,a+.39);
  }
 }
 for(const id of board.conductors){
  const p=board.point(id);
  for(let i=0;i<8;i++){
   const u=PI*i/4;
   m.ring(shift(p,0,.015),.321,.412,oldGold,METAL,5,'xz',u,u+.716);
   m.quad(arc(p,u,.326,.018),arc(p,u+.164,.391,.018),arc(p,u+.418,.444,.018),
    arc(p,u+.277,.331,.018),leaf,METAL);
  }
  const rotor=make('Storm conductor · '+id,shift(p,0,.041),f=>{
   for(let i=0;i<8;i++){
    const u=i*PI/4;
    f.tri(arc(zero,u,.388),arc(zero,u+.339,.427,.088),arc(zero,u+.651,.39),ice,GLOW);
   }
  });
  hot.push([id,rotor]);
 }
 updates.push((time,state)=>{
  for(const [id,rotor] of hot){
   rotor.visible=state.intents?.some(x=>x.element==='storm'&&x.tiles.includes(id))??false;
   rotor.rotation.y=time*.739;
  }
 });
}
function relays({base:m,make,board,control}){
 for(const id of [...board.relays,board.hoist]){
  const p=board.point(id),x=id==='C5'?-.363:.363,q=shift(p,x,.014,-.381);
  m.lathe(q,[[0,.121],[.035,.151],[.098,.124],[.401,.092],[.576,.109],[.608,.129]],
   j=>j%2?copper:iron,METAL,8);
  for(let i=0;i<4;i++){
   m.lathe(shift(q,0,.131+i*.101),[[0,.104],[.039,.146],[.078,.093]],j=>j?patina:turret,GLAZE,8);
  }
  const key=make('Relay trefoil · '+id,shift(q,0,.633),f=>{
   for(const s of sides)f.tube([[0,.007,0],[s*.147,.115,0],[s*.147,.273,0],[s*.078,.366,0]],
    [.031,.031,.023,.009],gold,METAL,6);
   f.oval([0,.196,0],[.083,.134,.083],lit,GLOW,8,5);
  });
  const seal=make('Grounded · '+id,shift(p,0,.026),f=>{
   f.ring(zero,.337,.383,jade,GLOW,24);
   for(let i=0;i<8;i++){
    const t=i*PI/4;
    f.tri(arc(zero,t,.356),arc(zero,t+.061,.458),arc(zero,t+.197,.364),leaf,GLOW);
   }
  });
  control(id,(open,time)=>{
   key.rotation.y=.73*time;
   key.scale.y=1-open*.79;
   seal.visible=open>.01;
   seal.scale.setScalar(.79+.21*open);
  });
 }
}
function anchors({landmark,make,updates}){
 for(const s of sides){
  const cradle=landmark('Low windlass · '+s,[s*6.454,0,.872],m=>{
   m.lathe(zero,[[-.148,.624],[.448,.691],[.585,.616],[1.615,.561],[1.733,.734],[1.844,.759]],
    j=>j===2?turret:stop,GLAZE,9);
   for(const d of sides)lantern(m,[d*.53,1.874,0],.841,true,water);
   windows(m,.937,.574,.501,9);
   cord(m,[0,1.944,-.16],[s*.493,3.013,-4.868],.051,.174,oldGold,METAL);
  });
  const vane=make('Harbour mill · '+s,[0,1.057,.702],windRose,cradle);
  vane.scale.setScalar(.749);
  updates.push(t=>{vane.rotation.z=-s*t*.673});
  landmark('Vigil lamps · '+s,[s*4.378,0,4.513],m=>{
   m.lathe(zero,[[-.227,.553],[.313,.458],[.441,.487],[.491,.462]],j=>j===1?oldGold:turret,GLAZE,8);
   lantern(m,[0,.494,0],1.463,true,water);
   cord(m,[0,.427,0],[-s*1.47,.371,-.54],.017,.192,oldGold,METAL);
   for(const d of sides)strut(m,[.34*d,.061,0],[.34*d,.557,0],.029,gold);
  });
 }
}
function landscape(ctx){
 walks(ctx);relays(ctx);hoist(ctx);domes(ctx);anchors(ctx);banks(ctx);
}

export const buildLand=(art,board)=>makeLand(art,board,sky);
