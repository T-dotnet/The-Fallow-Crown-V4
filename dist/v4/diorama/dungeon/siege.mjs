// Dress siege works after the castle has placed its moveable parts.
// Fasten the ornaments to the actual hinges, arms and cage frames. Opening
// a door, firing a shot or rescuing someone takes everything along with it.
import {PI,TAU,arc,shift,sin,cos,zero,rng,smooth,STONE,METAL,GLAZE,WOOD,gold,gilt,brass} from '../../../shrine/forge.mjs';
import {arch,ray,strut,stamp,crag} from '../../../shrine/road-craft.mjs';
import {rim,firepot} from '../../../lantern/land-tools.mjs';
import {sides,cord,disk,lamp,ivy,seal,rose,standard,path} from './goldwork.mjs';
import {battlements} from './battlements.mjs';

const iron='333241',steel='525661',oak='593425',lime=['b3a590','897b75','aca194','c9b99f'];
function gateLeaf(m,s,k){
 const at=(x,y,z=.163)=>[-s*x,y,z];
 for(const x of [.051,.925])m.box(at(x,.95,.119),[.095,1.88,.062],iron,METAL);
 for(const y of [.18,1.729]){
  m.box(at(.49,y,.139),[.947,.118,.043],iron,METAL);
  for(let j=0;j<5;j++)disk(m,at(.097+.197*j,y,.179),.034,gold,METAL,6);
  m.rod(at(.051,y-.127),at(.051,y+.127),.078,.078,brass,METAL,8);
 }
 for(const d of sides){
  const p=at(.05,.957+d*.32);
  m.panel([p,at(.156,.954+d*.254),at(.762,.957+d*.583),at(.454,.957+d*.586)],iron,METAL,.047);
  strut(m,p,at(.667,.957+d*.589),.025,brass);
 }
 // A cast escutcheon and a heavy ring on a hinge through its centre.
 const p=at(.614,1.053,.184);
 disk(m,p,.276,iron,METAL,8);
 rim(m,shift(p,0,0,.035),.199,.255,.047,brass,8);
 seal(m,shift(p,0,0,.041),.185,k);
 m.rod(shift(p,-.11,0,.126),shift(p,.11,0,.126),.059,.059,gilt,METAL,7);
 rim(m,shift(p,0,-.182,.19),.141,.2,.066,gold,16);
}
// One range per blow. Recompute from the saved damage on every pose, so
// leaving, rewinding or fast-forwarding the battle never leaves old cracks.
function breach(ctx,s,parent,r){
 const count=[0],cracks=ctx.make('Diorama · Shattered oak '+s,zero,m=>{
  for(let j=0;j<3;j++){
   for(let l=0;l<j+2;l++){
    const y=r(.65,1.21),x=r(.13,.44);
    const tear=path(7,u=>[-s*(x+.089*sin(u*7+j)+r(-.074,.079)),y+(l%2?1:-1)*u*(.29+.137*j),.186]);
    m.tube(tear,[.021,.033,.042,.037,.022,.026,.017,.006],'201219',GLAZE,4);
    m.tri(tear[1],tear[4],shift(tear[1],-.05*s,.11,.064),'eead69',WOOD);
   }
   count.push(m.tags.length);
  }
 },parent);
 ctx.updates.push((t,state,view,still,clip)=>{
  const now=clip?.progress>=.5?clip.event?.frame||state:state;
  const n=Math.min(3,now.siege?.gate??0);
  cracks.visible=n>0;cracks.geometry.setDrawRange(0,count[n]);
 });
}
function captive(m,k){
 for(const s of sides){
  for(const z of [-.436,.436]){
   const p=[s*.433,0,z];
   m.rod(p,shift(p,0,1.786),.046,.052,iron,METAL,6);
   for(const y of [.124,.884,1.688])m.box(shift(p,0,y),[.111,.099,.105],brass,METAL);
   m.rod(shift(p,0,1.75),shift(p,0,1.98),.079,.006,gold,METAL,6);
   strut(m,shift(p,0,1.741),[0,1.91,0],.025,steel);
  }
  m.box([0,1.708,s*.435],[.854,.088,.068],iron,METAL);
 }
 m.ring([0,2.003,0],.076,.126,brass,METAL,12,'xy');
 m.oval([0,1.915,0],[.091,.045,.091],gold,METAL,7,4);
 const p=[.2,.966,.526];
 disk(m,p,.114,k.ink,METAL,8);
 m.ring(shift(p,0,.092,-.01),.05,.081,gold,METAL,12,'xy',0,PI);
 disk(m,shift(p,0,0,.019),.09,gilt,METAL,8);
 disk(m,shift(p,0,.019,.033),.029,iron,METAL,6);
 m.box(shift(p,0,-.021,.031),[.031,.061,.012],iron,METAL);
}
function chassis(m,k){
 for(const s of sides){
  for(const z of [-.42,.42])stamp(m,[s*.506,.147,z],s*PI/2,1,f=>{
   rim(f,zero,.142,.185,.119,iron,12);
   for(let i=0;i<6;i++)strut(f,zero,ray(zero,.141,i*PI/3),.021,brass);
   disk(f,[0,0,.035],.068,gold,METAL,6);
  });
  strut(m,[s*.345,.18,-.38],[s*.351,.18,.38],.035,brass);
  for(const z of [-.25,.25])m.box([s*.324,.598,z],[.143,.076,.145],steel,METAL);
  m.rod([s*.3,1.12,0],[s*.409,1.12,0],.091,.073,brass,METAL,8);
 }
 for(let j=-4;j<=4;j++)m.rod([j*.044,.296,.358],[j*.044+.04,.296,.358],.081,.081,j%2?'a0805e':'cca878',GLAZE,8,false);
 m.rod([-.4,.296,.358],[.4,.296,.358],.06,.06,oak,WOOD);
 m.box([0,.171,-.416],[.531,.058,.252],k.edge[0],GLAZE);
 for(const x of [-.146,0,.146])m.oval([x,.285,-.405],[.097,.104,.118],'696669',STONE,7,4);
}
function lever(m){
 for(const s of sides){
  m.box([s*.157,-.189,.545],[.055,.441,.36],brass,METAL);
  strut(m,[s*.152,.035,.49],[0,.07,-.143],.017,iron);
 }
 for(let j=1;j<7;j++){
  const z=-.83-.045*j;
  m.rod([0,0,z],[0,0,z-.031],.062,.063,j%2?'9d774f':gilt,GLAZE,7,false);
 }
 m.lathe([0,0,-1.25],[[.06,.183],[.11,.197],[.105,.177]],brass,METAL,10,0,0,null,false);
}
// The fortress banners are set below the parapet. Only a plain stretch of
// curtain wall is eligible. Stairs, ladders and breaches remain visible.
function curtain(ctx,k,r){
 const {board:b}=ctx;
 ctx.make('Diorama · Curtain wall',zero,m=>{
  for(const t of b.cells){
   if(t.zone!=='walk'&&t.zone!=='tower')continue;
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const next=b.cell(b.near(t.id,dx,dz)),h=t.y-(next?.y??0);
    if(h<1.6||next&&t.links.includes(next.id))continue;
    const a=Math.atan2(dx,dz);
    stamp(m,t.p,a,1,f=>{
     f.box([0,-.142,.612],[1.013,.097,.133],lime[0],STONE);
     for(const x of [-.372,0,.372]){
      f.box([x,-.308,.588],[.123,.231,.15],lime[2],STONE);
      f.box([x,-.441,.585],[.085,.071,.102],lime[1],STONE);
     }
     if(!next&&(t.col+t.row)%4===1)standard(f,[0,-.305,.76],.732,Math.min(1.441,h-.56),k,{phase:r(0,PI)});
     else if(!next&&r()<.51)ivy(f,r,[r(-.38,.37),-.136,.741],r(.645,1.312));
    });
   }
  }
 });
}

function bastions(ctx,k,r,keep){
 const {make,board:b}=ctx;
 const gate=b.point(b.dungeon.works.gate[0]);
 make('Diorama · Gatehouse',zero,m=>{
  for(const s of sides){
   const [x,z,w,top]=keep?[2.02,5.55,.92,3.95]:[1.92,3.42,.78,3.5];
   // Machicolations and a ring of lead flashing under the red brick crown.
   for(const [a,d,radius,h] of [[x,z,w,top],keep?[12.05,5.5,1.1,3.95]:[6.75,3.25,.95,3.5]]){
    const p=[s*a,h,d];
    m.lathe(p,[[-.596,radius*1.02],[-.513,radius*1.08],[-.46,radius*1.09],[-.338,radius*1.09],[-.244,radius*1.19],[-.197,radius*1.19]],
     i=>i===2?k.cloth[0]:i%2?gold:lime[2],GLAZE,16,0,0,null,false);
    for(let i=0;i<16;i++){
     const angle=i*PI/8;
     m.box(arc(p,angle,radius*1.025,-.68),[.131,.33,.171],lime[1],STONE,angle);
    }
    standard(m,shift(p,0,-.48,radius*1.206),radius*1.146,Math.min(1.86,h*.52),k,{phase:.31*s});
    for(const u of sides){
     const c=arc(p,.868*u,radius*1.09,-1.506);
     m.box(c,[.236,.191,.356],iron,METAL,.868*u);
     lamp(m,shift(c,0,.08),1.01,{glint:'ffbd52'});
     if(a!==x)ivy(m,r,arc(p,.753*u,radius*1.161,-.251),r(1.1,2.455));
    }
   }
   const q=[s*1.024,gate[1]-.177,gate[2]+.124];
   m.box(shift(q,0,1.116),[.158,2.283,.41],lime[1],STONE);
   for(const y of [.12,.68,1.46,2.114])m.box(shift(q,0,y),[.211,.124,.491],brass,METAL);
   firepot(m,shift(q,0,2.166,.114),.603);
  }
  m.box([0,gate[1]+1.968,gate[2]+.112],[2.227,.131,.44],iron,METAL);
  for(let i=-3;i<=3;i++)m.rod([i*.263,gate[1]+1.912,gate[2]+.335],[i*.263,gate[1]+1.739,gate[2]+.335],.075,0,brass,METAL,5);
 });
}
function camp(ctx,k,r){
 // Pavilions pitched on the two strips of empty shore beyond the camp.
 for(const s of sides){
  ctx.landmark('Diorama · Supply pavilion '+s,[s*11.18,.064,12.58],m=>{
   crag(m,r,[0,.33,0],2.989,2.42,.8,'57664c',true);
   const p=[0,.293,0];
   m.lathe(p,[[0,1.14,.88],[.802,1.01,.74],[.924,1.247,.941],[1.278,.727,.55],[1.861,.059,.05]],
    (j,i)=>j===1?gold:i%2?k.cloth[1]:'d4bf91',GLAZE,12);
   for(let j=0;j<12;j++){
    const a=j*TAU/12;
    strut(m,[1.201*sin(a),1.19,.93*cos(a)],[.056*sin(a),2.147,.049*cos(a)],.019,brass);
   }
   m.box([0,.704,.78],[.537,.838,.111],k.ink,GLAZE);
   for(const d of sides)lamp(m,[d*.516,.319,.819],.86,{glint:'ffb543'});
   strut(m,[0,1.936,0],[0,2.911,0],.037,gold);
   m.panel([[0,2.854,0],[-s*.921,2.738,-.136],[0,2.509,0]],k.cloth[1],GLAZE,.028,gold);
  });
 }
}
export function fortify(ctx,k){
 const {board:b,make,root}=ctx,{works,place}=b.dungeon,r=rng(732);
 const fit=(title,draw)=>{
  const o=root.getObjectByName(title);
  return make('Diorama · '+title,zero,draw,o);
 };
 fit('Door leaf',m=>{
  for(const x of [.076,.65])m.box([x,.763,.075],[.057,1.46,.04],iron,METAL);
  seal(m,[.371,1.023,.091],.161,k);
  for(let i=0;i<4;i++)disk(m,[.126+.147*i,.305,.091],.035,gilt,METAL,6);
 });
 for(const id of works.cages)fit('Cage '+id,m=>captive(m,k));
 for(const id of [works.own,works.enemy])if(id){
  fit('Stone thrower '+id,m=>chassis(m,k));
  fit('Throwing arm '+id,lever);
 }
 if(works.gate.length){
  for(const s of sides){
   const title='Gate leaf '+s;
   fit(title,m=>gateLeaf(m,s,k));
   breach(ctx,s,root.getObjectByName(title),r);
  }
  curtain(ctx,k,r);bastions(ctx,k,r,place==='keep');
  if(place==='keep')camp(ctx,k,r);
 }
 if(place==='abbey')monastery(ctx,k,r,fit);
 if(place==='falls')cascades(ctx,k,r);
 battlements(ctx,k);
}

function blossoms(m,r,p,w,colours){
 for(let j=0;j<11;j++){
  const a=j*TAU/11,d=r(.34,1)*w;
  const q=arc(p,a,d,r(.07,.17)),u=arc(p,a+.51,d*.423);
  m.tri(u,shift(q,-.063,-.019),shift(q,.043,.02),r.pick(['436349','608047','829348']),GLAZE);
  m.tri(u,q,arc(p,a-.451,d*.673,.163),r.pick(['4a7657','7a9544','719652']),GLAZE);
  if(j%2)m.oval(q,[.047,.05,.048],r.pick(colours),GLAZE,5,3);
 }
}
function monastery(ctx,k,r,fit){
 fit('Abbey church',m=>{
  rose(m,[0,6.049,2.31],.961,k,9);
  arch(m,r,[0,6.049,2.271],1.001,1.136,0,TAU,.26,lime,STONE,21);
  for(const s of sides){
   standard(m,[s*1.624,4.367,2.252],.828,1.913,k,{phase:.68*s});
   for(let j=0;j<4;j++)ivy(m,r,[s*(2.165-j*.126),5.312,2.147],r(.86,2.043),undefined,['ef9878','fff7d9']);
  }
 });
 const b=ctx.board,altar=b.point('G6');
 ctx.make('Diorama · Garden of nine bells',zero,m=>{
  // A nine-lobed mosaic spanning the four corners of the raised shrine.
  const p=shift(altar,0,.012);
  for(const w of [.518,.88,1.217,1.303])m.ring(p,w,w+.042,w>1.23?k.ink:brass,METAL,54);
  for(let i=0;i<9;i++){
   const a=i*TAU/9;
   for(const s of sides){
    const petal=[arc(p,a,.422),arc(p,a+s*.236,.825),arc(p,a,1.193)];
    m.tri(...petal,s===1?k.cloth[1]:k.cloth[0],GLAZE);
    m.tube(petal,.013,gilt,METAL,4);
   }
   m.ring(arc(p,a,.798,.006),.056,.093,gilt,METAL,9);
  }
  for(const s of sides)for(const d of sides){
   const q=shift(p,s*1.316,0,d*1.311);
   m.lathe(q,[[0,.138],[.107,.124],[.159,.083],[.297,.074],[.314,.14]],i=>i%2?lime[1]:brass,METAL,8);
   lamp(m,shift(q,0,.317),.661,k);
  }
  for(const t of b.cells)if(t.zone==='garden'){
   for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
    const other=b.cell(b.near(t.id,dx,dz));
    if(other&&(t.links.includes(other.id)||other.y<t.y+.2))continue;
    const q=shift(t.p,dx*.36,.012,dz*.36);
    m.box(q,[dx?.241:.964,.072,dz?.241:.964],lime[1],STONE);
    for(const side of [-.316,0,.316])blossoms(m,r,shift(q,side*dz,.01,side*dx),.18,['ffcb76','ffd2ab','cc3348','f8637b']);
   }
  }
  for(const s of sides){
   const p=[s*3.913,2.087,4.119];
   standard(m,p,.834,1.42,k);
   for(const x of [-1.17,-.878,-.644,.69,.996])ivy(m,r,shift(p,x,0,.027),r(.71,1.366));
  }
 });
}
function cascades(ctx,k,r){
 const {make,board:b,updates}=ctx;
 make('Diorama · Spans of Veil Falls',zero,m=>{
  for(const row of [5,8]){
   const [x,h,z]=b.point('G'+row);
   for(const s of sides){
    for(const d of sides){
     const q=[s*1.548,h-.19,z+.427*d],p=shift(q,-s*.759,0);
     strut(m,shift(q,0,-.626),p,.068,oak,WOOD);
     for(const t of [q,p])m.box(t,[.117,.22,.17],brass,METAL);
     strut(m,[s*1.609,h+.542,z+.432*d],[0,h+.351,z+.432*d],.022,brass);
    }
   }
   const p=[x,h-.188,z+.523];
   cord(m,shift(p,-1.44),shift(p,1.44),.243,brass,.027);
   seal(m,shift(p,0,-.263,.034),.162,k);
   for(const s of sides)lamp(m,shift(p,s*1.46,.192),.79,k);
  }
  for(const [top,z,foot] of [[7.862,-4.825,5.19],[5.224,-.892,2.094],[2.129,2.093,0]]){
   for(const s of sides){
    for(let i=0;i<6;i++){
     const x=s*r(1.321,1.812),y=top-r(.098,.46);
     crag(m,r,[x,y,z+r(-.06,.15)],r(.39,.63),.64,y-foot+.041,r.pick(['344452','3e5a61','3d6765','365558']),true);
     ivy(m,r,[x,y,z+.431],r(.551,1.78),['164b46','357a61','71a066'],['b7d2eb','b891f4']);
    }
    blossoms(m,r,[s*1.421,top-.059,z+.083],.33,['f7cd8a','efbde9','efa8ef']);
   }
   // Break up the curtain with broad curved sheets and narrow side streams
   // which fan out into white water on the ledges.
   for(let j=0;j<11;j++){
    const x=r(-1.41,1.41),w=r(.016,.052),offset=r(.05,.21),off=r(-.33,.33);
    const fall=path(8,t=>[x+off*t*t,top-(top-foot)*t*t,z+offset+.349*t+.108*sin(t*PI)]);
    m.tube(fall,path(8,t=>w*(1.2+.62*sin(t*9+x))),j%4?'8ad6e1':'d7f0ef',GLAZE,5);
   }
  }
 });
 const boils=make('Diorama · White water',zero,m=>{
  for(const [h,z] of [[5.177,-4.169],[2.123,-.193],[.016,2.812]]){
   for(let j=0;j<38;j++){
    const a=r(-1.397,1.401),w=r(.071,.243);
    m.oval([a,h+r(.001,.084),z+r(-.234,.162)],[w,w*.72,w*.78],r.pick(['afd8dc','86cbd3','edfaff']),GLAZE,6,4);
   }
   for(let j=0;j<37;j++){
    const p=[r(-1.21,1.21),h+r(.075,.487),z+r(-.08,.256)];
    m.rod(p,shift(p,.011,.062,-.031),r(.014,.037),.01,'e5fbff',GLAZE,4);
   }
  }
 });
 updates.push((t,state,view,still,clip)=>{
  const surge=clip?.event?.name==='River surge'?sin(smooth(.05,.95,clip.progress)*PI):0;
  boils.position.set(still?0:.052*cos(t*2.83),surge*.411+(still?0:.045*sin(t*4.32)),surge*.29);
 });
}
