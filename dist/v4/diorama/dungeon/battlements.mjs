// The four silhouettes of the strongholds. All movement is sampled at the
// current clip time, so seeking and reduced motion never leave a prop behind.
import {TAU,PI,sin,cos,shift,arc,zero,rng,smooth,tint,STONE,WOOD,METAL,GLOW,CLOTH,GLAZE,gold,gilt,brass} from '../../../shrine/forge.mjs';
import {stamp,strut,ray,star,crag} from '../../../shrine/road-craft.mjs';
import {bell,dome} from '../../../siege/fields/holy.mjs';
import {sides,path,cord,seal,lamp,ivy,disk} from './goldwork.mjs';
import {verges} from './verges.mjs';

const iron='35364a',oak='77472e',dark='48281f',stone=['b3a992','c7bea9','9d9488'];
// A long fork-tailed silk. Its gold piping and the sun on both faces use
// exactly the folds of the cloth. The halyard turns about its own staff.
function silk(m,w,h,k){
 const at=(u,v,d=0)=>[w*(u-.272*u**5*(1-Math.abs(2*v-1))),-h*v+.116*h*sin(u*8+v)+.17*h*u,
   .117*w*u*sin(u*9-v*1.43)+d];
 for(let i=0;i<16;i++)for(let j=0;j<6;j++){
  const a=i/16,b=j/6,u=(i+1)/16,v=(j+1)/6;
  const q=[[a,b],[a,v],[u,v],[u,b]];
  m.quad(...q.map(t=>at(...t)),tint(k.cloth[1],.97+.19*cos(a*8-b)),CLOTH,null,q.map(([x,y])=>[32.04+x*.92,.05+.9*y]));
 }
 for(const v of [0,.084,.916,1])m.tube(path(16,u=>at(u,v)),h*(v===0||v===1?.021:.011),gilt,METAL,5);
 for(const u of [.035,.718,.968])m.tube(path(8,v=>at(u,v)),h*.011,gold,METAL,5);
 for(const s of sides){
  const sun=(a,r)=>at(.333+r*h/w*cos(a),.489-r*sin(a),.014*s);
  for(let i=0;i<16;i++){
   const a=i*PI/8;
   m.quad(sun(a,.048),sun(a-.17,.177),sun(a,i%2?.231:.343),sun(a+.17,.177),i%2?gold:gilt,METAL);
  }
  m.oval(at(.333,.489,.021*s),[.095*h,.11*h,.032],k.cloth[2],GLAZE,10,5);
 }
}
function standards({landmark,make,updates},k,keep){
 for(const s of sides){
  const p=keep?[s*12.18,5.721,-13.251]:[s*5.79,4.528,-6.707];
  const h=keep?3.12:2.598,w=keep?2.36:1.817;
  const mast=landmark('Diorama · Banner staff '+s,p,m=>{
   for(const y of [.054,.394]){
    m.box([-s*.083,y,-.125],[.256,.112,.376],iron,METAL);
    disk(m,[0,y,.09],.051,gold,METAL,8);
   }
   m.rod(zero,[0,h,0],.059,.038,oak,WOOD,8);
   m.rod([0,h-.19,0],[0,h+.16,0],.075,.008,gold,METAL,8);
   m.oval([0,h-.136,0],[.09,.078,.09],gilt,METAL,8,5);
  });
  const flag=make('Diorama · Sun pennon '+s,[0,h-.272,0],m=>silk(m,w,w*.516,k),mast);
  updates.push((t,state,view,still)=>{
   flag.rotation.y=(s<0?PI:0)-.12+(still?0:.092*sin(t*1.71+s));
   flag.rotation.x=still?0:.053*cos(t*2.71+s);
  });
 }
}
// A fire basket bolted to a projecting beam. Its sparks flare when a ram
// hits either gate leaf. The two sides move out of phase.
function beacons({board,landmark,make,updates},k,keep){
 const {gate}=board.dungeon.works;
 for(const s of sides){
  const p=keep?[s*2.119,2.939,6.972]:[s*2.056,2.558,4.681];
  const cradle=landmark('Diorama · Fire basket '+s,p,m=>{
   m.box([0,-.116,-.249],[.23,.212,.909],dark,WOOD);
   strut(m,[0,-.623,-.587],[0,-.15,.026],.073,oak,WOOD,7);
   for(const z of [-.347,.044])m.box([0,-.136,z],[.274,.261,.071],brass,METAL);
   m.lathe(zero,[[-.035,.13],[.035,.192],[.098,.213],[.112,.263],[.154,.267]],j=>j===2?gold:iron,METAL,10);
   for(let j=0;j<10;j++){
    const a=TAU*j/10;
    strut(m,arc(zero,a,.215,.126),arc(zero,a,.321,.449),.025,iron);
    m.rod(arc(zero,a,.316,.421),arc(zero,a,.335,.557),.036,0,brass,METAL,6);
   }
   m.lathe(zero,[[.339,.31],[.391,.321]],brass,METAL,10,0,0,null,false);
  });
  const fire=make('Diorama · Beacon flame '+s,[0,.111,0],m=>{
   for(let i=0;i<8;i++){
    const p=arc(zero,i*TAU/7,i===7?0:.169),h=i===7?.842:.334+.331*(.5+.5*sin(i*3.82));
    m.tube([p,shift(p,.033,.25*h),shift(p,-.034,.587*h),shift(p,.103,h)],
     [.126,.116,.086,.004],i===7?'fff3a1':i%2?'ff9e14':'ff5313',GLOW,7);
   }
   for(let i=0;i<14;i++){
    const a=arc([.137,0,0],i*2.4,.155+.135*sin(i),.64+.495*sin(i*3.239));
    m.rod(a,shift(a,.033,.06),.016,0,'ffcc44',GLOW,4);
   }
  },cradle);
  updates.push((t,state,view,still,clip)=>{
   const e=clip?.event,ram=e?.order==='use'&&gate.includes(e.to)&&state.siege?.gate<4;
   const flash=ram?sin(PI*smooth(.42,.93,clip.progress)):0;
   fire.scale.y=(still?1:1+.105*sin(6.81*t+s)+.128*sin(4.44*t+s))+.57*flash;
   fire.rotation.z=still?0:-.123+.136*sin(4.58*t+s);
  });
 }
}
function entrench({landmark},k,r){
 // Both banks remain passable. The pavises and their stakes sit on the
 // rock outside the last rank, in front of the campaign tents.
 for(const s of sides)landmark('Diorama · Pavises '+s,[s*10.99,.23,13.314],m=>{
  crag(m,r,zero,3.396,.96,.53,'555744',true);
  for(let i=-2;i<=2;i++){
   const p=[i*.608,.154+.056*cos(i*2),r(-.15,.034)];
   stamp(m,p,r(-.138,.117),1,f=>{
    for(const x of [-.2,.2]){
     f.rod([x,-.21,0],[x,.941,-.099],.058,.057,oak,WOOD,7);
     f.rod([x,.941,-.099],[x,1.19,-.135],.058,0,'c59865',WOOD,7);
    }
    const edge=[[-.254,0],[-.273,.714],[0,.895],[.273,.714],[.254,0]];
    const board=edge.map(([x,y])=>[x,y,.11-y*.116]);
    f.panel(board,i%2?k.edge[0]:k.cloth[1],GLAZE,.067,gold);
    f.tube([...board,board[0]],.022,gilt,METAL,5);
    seal(f,[0,.441,.122],.172,k,6);
    for(const x of [-.166,.166])for(const y of [.101,.698])disk(f,[x,y,.16-.116*y],.027,brass,METAL,6);
   });
  }
 });
}
function carillon({landmark,make,board,updates},k,r){
 // The four bells at the belfry are answered by five over the holy gates.
 const gate=landmark('Diorama · Bell bridge',[0,0,4.168],m=>{
  const y=x=>2.736+.693*cos(PI*x/4.44);
  for(const s of sides){
   for(const v of [-1,1]){
    const x=s*2.286,z=.137*v;
    m.lathe([x,2.039,z],[[0,.121],[.13,.109],[.19,.069],[.617,.072],[.709,.126],[.766,.132]],
     j=>j===2?k.edge[1]:j%2?gold:stone[2],GLAZE,8);
   }
   ivy(m,r,[s*2.256,2.716,.226],1.487,['124534','34714d','72ac5b'],['f3b473','f39db7']);
  }
  for(const z of [-.126,.126])for(const h of [-.097,.058]){
   m.tube(path(32,u=>{const x=(2*u-1)*2.429;return [x,y(x)+h,z]}),h<0?.069:.042,h<0?k.edge[0]:gold,METAL,7);
  }
  for(let i=-10;i<=10;i++){
   const x=i*.225;
   m.box([x,y(x),0],[.22,.133,.4],i%2?k.cloth[1]:k.edge[1],GLAZE);
   disk(m,[x,y(x),.213],.044,gilt,METAL,7);
  }
  seal(m,[0,y(0),.241],.235,k,9);
  for(const d of sides)cord(m,[0,y(0)+.032,.178],[d*2.297,2.773,.135],.383,brass,.019);
 });
 const bells=[];
 for(let i=-2;i<=2;i++){
  const x=i*.777,y=2.58+.693*cos(PI*x/4.44);
  bells.push(make('Diorama · Gate bell '+(i+3),[x,y,0],m=>{
   m.rod([0,.146,0],zero,.037,.036,oak,WOOD,6);
   bell(m,zero,1.284-.196*Math.abs(i),i%2?'ca7f30':gold);
  },gate));
 }
 const light=make('Diorama · Carillon answer',[0,3.43,.312],m=>star(m,zero,.216,'fff1ac',9),gate);
 updates.push((t,state,view,still,clip)=>{
  const e=clip?.event,use=e?.order==='use'&&e.to===board.dungeon.works.bell;
  light.visible=!!state.siege?.rung||use&&clip.progress>.32;
  bells.forEach((bell,i)=>{
   const q=use?Math.max(0,clip.progress-.051*Math.abs(i-2)):0;
   bell.rotation.x=still?0:use?.868*sin(q*TAU*(2.5+.157*i))*(1-smooth(.478,.872,q)):.032*sin(t*1.27+i);
  });
 });
}
function spring({make,landmark,updates},k,r){
 // The central water chapel is flanked by two smaller copper cupolas.
 for(const s of sides)landmark('Diorama · Source chapel '+s,[s*1.953,7.955,-7.03],m=>{
  m.lathe(zero,[[0,.521],[.19,.483],[.26,.432],[1.662,.402],[1.721,.46],[1.846,.474]],
   j=>j===1||j===3?brass:stone[j%3],STONE,8,PI/8);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   stamp(m,arc(zero,a,.393,.366),a,1,f=>{
    f.box([0,.51,0],[.193,.892,.041],k.edge[0],GLAZE);
    f.oval([0,.958,0],[.096,.158,.037],k.edge[0],GLAZE,9,6);
    strut(f,[0,.305,.034],[0,.945,.034],.025,k.glint,GLOW);
   });
  }
  dome(m,[0,1.823,0],.484,{kind:'blue',drum:.452,lit:k.glint});
  ivy(m,r,[s*.233,.75,.354],.981);
  lamp(m,[0,.051,.572],.914,k);
 });
 // An undershot mill below the last cascade. The blades occupy only water,
 // between the dry ledges. The axle stays still while both rims turn.
 const p=[-.678,.672,3.218];
 make('Diorama · Mill race',p,m=>{
  for(const z of [-.357,.357]){
   for(const s of sides)strut(m,[s*.361,-.755,z],[0,.071,z],.081,dark,WOOD,7);
   m.box([0,0,z],[.23,.218,.193],oak,WOOD);
   disk(m,[0,0,z+.123],.092,gold,METAL,9);
  }
  strut(m,[0,0,-.522],[0,0,.521],.058,brass,METAL,8);
 });
 const wheel=make('Diorama · Mill wheel',p,m=>{
  for(const z of [-.205,.205]){
   const q=[0,0,z];
   for(const [a,b,c,material] of [[.487,.594,oak,WOOD],[.562,.583,gilt,METAL],[.102,.184,brass,METAL]])
    m.ring(q,a,b,c,material,36,'xy');
   for(let i=0;i<12;i++){
    const a=i*PI/6;
    strut(m,ray(q,.131,a),ray(q,.559,a),.038,oak,WOOD,6);
    disk(m,ray(q,.531,a,.028),.03,gold,METAL,6);
   }
  }
  for(let i=0;i<12;i++){
   const a=i*PI/6,b=ray(zero,.532,a),e=ray(zero,.761,a+.046);
   m.panel([shift(b,0,0,-.25),shift(e,0,0,-.25),shift(e,0,0,.25),shift(b,0,0,.25)],oak,WOOD,.037);
   strut(m,shift(e,0,0,-.25),shift(e,0,0,.25),.026,gold,METAL,5);
  }
 });
 const spray=make('Diorama · Wheel spray',shift(p,0,-.628,.094),m=>{
  for(let i=0;i<39;i++){
   const a=[r(-.583,.615),r(.013,.161),r(-.349,.386)],w=r(.031,.084);
   m.oval(a,[w,w*.7,w*1.33],r.pick(['9cdeed','ddfbf4','61babc']),GLAZE,6,4);
  }
 });
 updates.push((t,state,view,still,clip)=>{
  const surge=clip?.event?.name==='River surge'?sin(PI*smooth(.05,.95,clip.progress)):0;
  wheel.rotation.z=still?0:-.814*t;
  spray.scale.y=still?1:1.12+.293*cos(9.768*t)+surge*1.71;
 });
}
export function battlements(ctx,k){
 const {place}=ctx.board.dungeon,r=rng(1138);
 verges(ctx);
 if(place==='gate'||place==='keep'){
  const keep=place==='keep';
  standards(ctx,k,keep);
  beacons(ctx,k,keep);
  if(keep)entrench(ctx,k,r);
 }
 if(place==='abbey')carillon(ctx,k,r);
 if(place==='falls')spring(ctx,k,r);
}
