// The water still drives the quarry machines after the terrace has split.
// Each tall span and its suspended fittings cut away as one on rotation.
import {PI,sin,cos,zero,arc,shift,lerp,STONE,METAL,GLOW,GLAZE,WOOD,FOAM,ENAMEL} from '../../shrine/forge.mjs';
import {sheave,shard} from '../../lantern/land-tools.mjs';
import {sides,brass,gold,leaf,slate,iron,red,lapis,peacock,turquoise,ash,sun,chain,jewel,
 halo,blade,polar,path} from './kamen-craft.mjs';

const sandstone=['866854','9a755a','b99566','b5845d','8b7059','c49565'];
const jade=['164755','598688','65b9b9','167872','348b89','72c7bc'];
const limestone='bea578',pitch='362337',oak='834626';

function barrel(m,r){
 const n=19;
 const p=(j,r,z)=>[r*sin(j*PI/n-PI/2),2.067+r*cos(j*PI/n-PI/2),z];
 for(let i=0;i<n;i++){
  const keystone=i===9;
  const row=z=>[p(i+.012,keystone?1.63:1.739,z),p(i+.993,keystone?1.63:1.739,z),p(i+.993,2.117,z),p(i+.012,2.117,z)];
  const A=row(keystone?.714:.592),B=row(-.586);
  m.fan(A,keystone?gold:r.pick(sandstone),keystone?METAL:STONE);
  m.fan(B.reverse(),r.pick(sandstone),STONE);
  m.join(A,B.reverse(),j=>j?'674f47':'614544',STONE);
  for(const s of sides){
   const z=s*.619;
   m.quad(p(i+.015,1.851,z),p(i,1.771,z),p(i+1,1.771,z),p(i+.985,1.851,z),i%3?gold:leaf,METAL);
  }
  m.quad(p(i,2.128,.598),p(i,2.06,.598),p(i+1,2.06,.598),p(i+1,2.128,.598),brass,METAL);
  const a=p(i,2.053,.497),b=p(i+1,2.053,.497);
  const edge=[a,b,[b[0],4.21,.497],[a[0],4.21,.497]];
  m.panel(edge,i%3?'826051':'997452',STONE,.992);
 }
 for(const s of sides){
  const center=[s*1.613,3.717,.549];
  halo(m,center,.318,.053,.111,gold,METAL,12);
  jewel(m,center,.252,.252,peacock,GLAZE,8);
 }
 jewel(m,[0,3.962,.72],.143,.216,lapis,GLAZE,8);
 // A water channel with a parapet on each bank and gilded dog-toothing.
 m.box([0,4.173,0],[4.394,.131,1.297],brass,METAL);
 m.box([0,4.271,0],[4.42,.128,1.319],limestone);
 m.box([0,4.356,0],[4.461,.079,.896],'2c999d',GLAZE);
 for(const s of sides){
  m.box([0,4.36,s*.554],[4.434,.236,.227],lapis,GLAZE);
  m.box([0,4.476,s*.554],[4.467,.061,.284],gold,METAL);
  for(let i=-6;i<=6;i++){
   const x=i*.331;
   m.tri([x-.132,4.274,.687*s],[x,4.442,.687*s],[x+.132,4.274,.687*s],i%2?leaf:gold,METAL);
  }
 }
 for(let i=-5;i<=5;i++){
  const x=i*.392;
  m.box([x,4.587,-.58],[.127,.211,.242],limestone);
  m.box([x,4.715,-.58],[.171,.051,.264],brass,METAL);
 }
 for(let i=0;i<17;i++){
  const x=r(-2.141,1.937),z=r(-.409,.406);
  m.tri([x,4.401,z],[x+.191,4.405,z+.026],[x+.319,4.403,z],i%3?turquoise:'aff8e1',GLAZE);
 }
}

function spire(m,r,high){
 for(let i=0;i<11;i++){
  const q=[0,.18+i*.373,0];
  const d=i%4===0?.81:.713;
  m.box(q,[1.011,.362,d*2],r.pick(sandstone));
  if(i===5||i===0)m.box(shift(q,0,.167),[1.283,.12,d*2+.123],gold,METAL);
 }
 m.box([0,1.158,.747],[.462,2.174,.207],'714b40');
 for(const s of sides)m.box([s*.199,1.137,.869],[.063,2.219,.053],brass,METAL);
 m.box([0,3.009,.751],[.372,1.709,.064],peacock,GLAZE);
 blade(m,[0,3.792,.819],[0,2.112,.829],.138,.079,gold,METAL,leaf);
 jewel(m,[0,3.397,.879],.094,.139,red,ENAMEL,6);
 m.box([0,4.189,0],[1.098,.131,1.764],brass,METAL);
 m.box([0,4.337,0],[1.19,.166,1.807],limestone);
 m.box([0,4.438,0],[1.147,.071,1.801],gold,METAL);
 // Two octagonal water shrines cap the outer piers.
 if(!high)return;
 const summit=[0,4.467,0];
 m.lathe(summit,[[0,.643],[.117,.681],[.186,.541],[.792,.541],[.817,.591],[.937,.602]],
  j=>[brass,gold,'b29d7e',oak,gold][j],STONE,8,PI/8);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  m.rod(arc(summit,a,.486,.223),arc(summit,a,.486,.696),.106,.102,pitch,WOOD,6);
  m.rod(arc(summit,a,.556,.267),arc(summit,a,.556,.649),.041,.039,sun,GLOW,5);
 }
 const crown=m.lathe(summit,[[.943,.311],[1.063,.477],[1.287,.572],[1.506,.531],[1.781,.212],[2.011,.043]],
  (j,i)=>i%2?lapis:peacock,GLAZE,12);
 for(let i=0;i<12;i+=2)m.tube(crown.map(row=>row[i]),.028,gold,METAL,5);
 m.rod([0,6.463,0],[0,7.084,0],.051,.021,leaf,METAL);
 for(const [w,h] of [[.19,6.819],[.102,6.956]])m.rod([-w,h,0],[w,h,0],.028,.028,leaf,METAL,5);
}

function fall(ctx,pier,x){
 const {make,updates}=ctx;
 const q=[0,4.527,.697];
 const at=(d,t,z=0)=>[d*(.961+.19*t),-.19*t-4.431*t*t+.052*sin(12*t+d*9),.121+1.236*t+z];
 const sheet=make('The spilling channel',q,m=>{
  m.box([0,-.116,0],[.644,.141,.608],brass,METAL);
  for(let i=-4;i<4;i++){
   const d=i*.072;
   const A=path(13,t=>at(d,t)),B=path(13,t=>at(d+.076,t));
   m.join(A,B,i%2?'398e9b':'208594',GLAZE,false);
   if(i%2===0)m.tube(path(8,t=>at(d+.017,t,.021)),.019,i%4?turquoise:ash,GLAZE,4);
  }
  for(let i=0;i<16;i++){
   const a=arc([0,-4.436,1.342],i*2.381,.39+.125*sin(i*8.373));
   m.rod(a,shift(a,.089*cos(i*.473),.086+.148*sin(i)**2),.066,0,'b6d6c6',FOAM,5);
  }
 },pier);
 const drops=[];
 for(let i=0;i<3;i++){
  const line=make('Bright water · '+i,[0,0,0],m=>{
   for(let j=0;j<7;j++){
    const a=arc(zero,j*2.321,.187+.071*sin(j*1.731));
    m.rod(a,shift(a,.01,.129+.229*sin(j+1.724)**2,-.051),.021,0,j%3?turquoise:'c4ffeb',FOAM,4);
   }
  },sheet);
  drops.push(line);
 }
 updates.push(t=>drops.forEach((g,i)=>{
  const u=(t*.652+i/3+x*.093)%1;
  g.position.set(...at(.039*sin(i+u*5.73),u,.081));
  g.scale.y=.25+u;
 }));
}

export function aqueduct(ctx){
 const {r,landmark}=ctx;
 const end=ctx.art.diorama?1:0;
 for(let i=end;i<4-end;i++){
  landmark('The four spans · '+i,[(i-1.5)*4.438,0,-6.842],m=>barrel(m,r));
 }
 for(let i=end;i<5-end;i++){
  const x=(i-2)*4.438;
  const pier=landmark('Aqueduct · pier '+(i+1),[x,0,-6.842],m=>spire(m,r,i===end||i===4-end));
  if(i%2)fall(ctx,pier,i);
 }
}

function mill(m){
 // Paddles are wedges, pale in front and black on the wet underside.
 for(let i=0;i<20;i++){
  const a=i*PI/10;
  const at=(d,r,z)=>polar(zero,a+d,r,z);
  const A=[at(0,.944,-.413),at(.073,1.272,-.413),at(.111,1.261,-.413),at(.048,.961,-.413)];
  const B=A.map(p=>shift(p,0,0,.683));
  m.join(A,B,j=>j===2?oak:pitch,WOOD);
  m.fan(B,oak,WOOD);
  m.fan(A.reverse(),oak,WOOD);
  if(i%2===0)m.rod(at(0,.103,-.336),at(0,.997,-.33),.066,.071,brass,METAL,6);
 }
 sheave(m,[0,0,.283],1.09,'80502b',10);
 halo(m,[0,0,-.353],1.081,.114,.085,brass,METAL,24);
}

export function workings(ctx){
 const {r,base:m,landmark,make,updates}=ctx;
 // Water wheel supplying a pair of stamp mills on the east ledge.
 const axle=[6.978,1.221,-.451];
 const works=landmark('Stamp mill',axle,q=>{
  for(const s of sides){
   q.box([s*.854,-.784,-.541],[.259,1.79,.406],oak,WOOD);
   q.box([s*.854,.071,-.53],[.314,.173,.477],brass,METAL);
   q.rod([s*.916,-1.327,.36],[0,-.031,.528],.116,.076,oak,WOOD,5);
   q.rod([s*.924,-1.327,-.54],[0,-.031,-.576],.116,.076,pitch,WOOD,5);
   q.rod([s*.941,-1.152,-.139],[s*.941,.733,-1.042],.051,.047,brass,METAL,6);
  }
  q.box([0,.021,-.602],[1.986,.179,.318],oak,WOOD);
  q.rod([0,0,-.841],[0,0,.706],.171,.141,iron,METAL,8);
  q.rod([0,0,.621],[0,0,.778],.213,.154,gold,METAL,8);
  q.rod([0,0,.746],[0,0,.832],.134,.109,turquoise,GLOW,7);
  for(let i=0;i<8;i++)q.box([-.178,.763-i*.047,-1.21-i*.361],[1.136,.16,.369],i%3?oak:pitch,WOOD);
 });
 const wheel=make('The water wheel',zero,mill,works);
 updates.push(t=>{wheel.rotation.z=.347*t});
 // A chain hoist and its moving load on the west bank.
 const foot=[-7.068,0,.129];
 const crane=landmark('The weigh house',foot,q=>{
  for(const s of sides)for(const d of sides){
   const base=[s*.781,.073,d*.374],top=[s*.365,3.171,d*.173];
   q.rod(base,top,.172,.12,oak,WOOD,6);
   q.rod(base,shift(top,-s*.631,-1.511),.093,.082,pitch,WOOD,5);
   for(const t of [.163,.719,.901])q.rod(lerp(base,top,t),lerp(base,top,t+.037),.201-.047*t,.201-.047*t,gold,METAL,6);
  }
  for(let i=0;i<5;i++)q.box([0,.421,(i-2)*.279],[2.36,.137,.258],i%3?oak:pitch,WOOD);
  q.box([0,3.266,0],[2.862,.293,.386],pitch,WOOD);
  q.box([0,3.424,0],[2.945,.061,.453],brass,METAL);
  q.rod([-.987,3.451,0],[0,4.192,0],.084,.109,oak,WOOD,6);
  q.rod([1.116,3.438,0],[0,4.192,0],.084,.109,oak,WOOD,6);
  chain(q,[-1.222,3.451,.126],[.956,3.434,.13],.412,14,.076);
  q.box([-1.112,2.94,-.093],[.462,.494,.449],slate);
  q.box([-1.112,2.893,-.093],[.493,.114,.476],gold,METAL);
  q.rod([0,4.122,0],[0,4.623,0],.039,.028,leaf,METAL,5);
  q.tri([0,4.621,0],[-.542,4.517,.046],[0,4.403,0],red,ENAMEL);
 });
 const pulley=make('The load chain',[1.086,3.293,.356],q=>sheave(q,zero,.334,'854828',7),crane);
 const line=make('Hoist rope',[1.102,3.212,.189],q=>q.rod(zero,[0,-1,0],.031,.028,gold,METAL,6),crane);
 const load=make('A measure of jade',[1.102,1.719,.189],q=>{
  for(const s of sides)for(const d of sides)q.rod([s*.257,.269,d*.186],zero,.019,.019,gold,METAL,4);
  for(let i=0;i<5;i++)shard(q,[r(-.132,.128),.219,r(-.114,.112)],r(.143,.339),.085,jade,r(-.099,.098));
  q.lathe(zero,[[-.062,.153],[.013,.228],[.257,.346],[.308,.355]],j=>j===1?oak:gold,WOOD,8);
  q.lathe(zero,[[.136,.305],[.169,.325]],gold,METAL,8);
  for(const s of sides)q.rod([s*.303,.276,0],[0,.721,0],.024,.019,gold,METAL,5);
 },crane);
 updates.push(t=>{
  const y=1.392+.527*sin(t*.718+.247);
  line.scale.y=3.212-y-.696;
  pulley.rotation.z=-y*3.556;
  load.position.y=y;
  load.rotation.y=.157*cos(t*1.676);
 });
 // Inhabited board-edge details stay below the player figures, even in
 // the foreground with the pitch at its lowest.
 for(const s of sides){
  for(let i=0;i<5;i++){
   const p=[s*(4.368-.251*i),.171,3.801+.357*i];
   m.box(p,[1.089,.091,.314],i%2?oak:pitch,WOOD,.57*s);
   if(i%2)for(const sign of sides){
    const base=shift(p,sign*.453,-.34,-s*sign*.227);
    m.rod(base,shift(base,0,.681),.069,.061,oak,WOOD,5);
    m.rod(shift(base,0,.576),shift(base,0,.619),.079,.077,gold,METAL,5);
   }
  }
  const boat=[s*4.86,.119,4.749];
  const scow=make('Miner’s punt · '+s,boat,q=>{
   q.lathe(zero,[[-.113,.51,.188],[.038,.883,.317],[.186,1.086,.352],[.193,.951,.308],[.045,.813,.28]],
    j=>[pitch,oak,brass,pitch][j],WOOD,8,.117,0,([x,y,z])=>[x,y+.227*x*x,z]);
   for(const d of sides)q.box([d*.446,.183,0],[.111,.079,.509],oak,WOOD);
   for(let i=0;i<4;i++)shard(q,[r(-.32,.303),.081,r(-.114,.18)],r(.19,.331),.094,jade,r(-.081,.09));
   q.rod([-.571,.209,-.317],[.061,.026,.713],.027,.023,brass,WOOD,6);
   q.rod([.018,.038,.639],[.219,-.024,.919],.072,.053,oak,WOOD,5);
   q.box([.696,.337,.019],[.108,.178,.116],sun,GLOW);
   q.box([.696,.429,.016],[.126,.049,.119],brass,METAL);
  });
  updates.push(t=>{
   scow.position.y=ctx.art.u.sea.value+.031+.024*sin(t*1.186+s);
   scow.rotation.set(.036*sin(t*2.088),s*.894+.043*cos(t*.829),.054*sin(t*1.276+s));
  });
 }
}
