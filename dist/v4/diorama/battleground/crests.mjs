// Silhouettes for the small, cached tabletop. Each figure fits the arch
// without extending over a tile or the order-of-play portraits.
import {shift,cos,sin,lerp,tint,gold,brass,gilt,ink,ivory,
 WOOD,STONE,METAL,GLAZE,GLOW} from '../../../shrine/forge.mjs';
import {star,strut} from '../../../shrine/road-craft.mjs';

export function bells(m,k,pair){
 m.box([0,2.396,.022],[1.976,.146,.168],'522518',WOOD);
 for(const s of [-1,1])m.box([s*.87,2.396,.032],[.134,.183,.211],gilt,METAL);
 for(const x of pair?[-.463,.463]:[0]){
  const scale=pair?.631:1,y=2.32-1.42*scale,p=[x,y,.096];
  const P=(h,z=0)=>shift(p,0,h*scale,z*scale);
  m.rod(P(1.174),P(1.526),.106*scale,.091*scale,gold,METAL,7);
  m.lathe(p,[[0,.763],[.095,.756],[.162,.632],[.341,.536],[.792,.419],[.962,.412],[1.04,.454],[1.15,.354],[1.22,.146]].map(a=>a.map(v=>v*scale)),
   (j,i)=>[0,2,5,7].includes(j)?gilt:tint(brass,i%3?.91:1.21),METAL,18);
  m.rod(P(0),P(-.21),.066*scale,.079*scale,brass,METAL,6);
  m.oval(P(-.227),[.161,.164,.156].map(v=>v*scale),gold,METAL,8,5);
  star(m,P(.63,.492),scale*.269,k.cloth,8);
 }
}

export function hart(m,k){
 const p=[0,1.796,.527],P=(x,y,z)=>shift(p,x,y,z);
 const bone=k.shore==='frost'?'d6eff1':ivory;
 // A tapered muzzle, enamel eyes, outspread ears and a gold leaf collar.
 m.lathe(p,[[-.65,.119,.115,0,.289],[-.541,.178,.164,0,.253],[-.166,.211,.222,0,.161],
  [.09,.34,.256,0,.089],[.294,.37,.249],[.493,.211,.211]],(j,i)=>i===0||i===9?gold:tint(bone,.84+.094*(i%3)),STONE,10);
 m.oval(P(0,-.499,.436),[.131,.083,.084],ink,GLAZE,8,4);
 for(const s of [-1,1]){
  const Q=(x,y,z=0)=>P(x*s,y,z);
  m.panel([Q(.26,.155),Q(.488,.184),Q(.884,.449),Q(.504,.423),Q(.246,.312)],bone,STONE,.052,gold);
  m.tri(Q(.309,.23,.023),Q(.646,.366,.021),Q(.38,.322,.033),k.cloth,GLAZE);
  m.oval(Q(.227,.08,.278),[.077,.059,.061],ink,GLAZE,7,4);
  m.oval(Q(.21,.092,.336),[.019,.021,.024],gilt,GLOW,5,3);
  const beam=[[.147,.42],[.372,.736],[.775,.907],[1.034,1.238],[1.091,1.568],[.948,1.85]];
  m.tube(beam.map(([x,y])=>Q(x,y,.076)),[.092,.085,.066,.047,.035,.009],gilt,METAL,7,true);
  for(const [x,y,u,v] of [[.394,.745,.366,1.277],[.64,.845,.698,1.459],[.866,1.028,1.379,1.281],[1.073,1.45,1.37,1.781],[1.06,1.54,.755,1.809]]){
   m.tube([Q(x,y,.073),Q((x+u)/2,(y+v)/2-.041,.131),Q(u,v,.159)],[.056,.039,.004],gold,METAL,5);
  }
  for(let j=0;j<6;j++){
   const a=.21+j*.26;
   const leaf=(d,angle=a)=>Q(d*sin(angle),-.224-d*cos(angle),-.057);
   m.panel([leaf(.285),leaf(.64,a-.142),leaf(.979),leaf(.636,a+.142)],j%2?k.cloth:gold,GLAZE,.04,gilt);
  }
 }
 star(m,P(0,.329,.283),.128,gilt,6);
}

export function firebird(m){
 const p=[0,1.735,.871];
 // Fold each vane about a bright shaft. Longer outer primaries form
 // the sweep over the two piers. The couched feathers overlap the roots.
 function feather(a,b,w,c){
  const mid=lerp(a,b,.563);
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const wing=s=>shift(mid,-s*w*(b[1]-a[1])/len,s*w*(b[0]-a[0])/len,-.073);
  m.tri(a,wing(-1),b,c,GLAZE);
  m.tri(a,b,wing(1),tint(c,.69),GLAZE);
  m.rod(a,b,.016,.004,gold,METAL,4);
 }
 m.ring(shift(p,0,.399,-.354),.602,.671,gilt,METAL,32,'xy');
 for(const s of [-1,1]){
  const P=(x,y,z=0)=>shift(p,x*s,y,z);
  for(let j=0;j<9;j++){
   const a=1.192-.181*j;
   const lift=1.493-.093*j;
   const A=P(.405+.074*j,.242-.048*j,-.206);
   const B=P(.938+lift*cos(a),.56+lift*sin(a)-.095*j,-.45);
   feather(A,B,.238,['ffb426','ff6218','d73615'][j%3]);
   feather(P(.042,.059,.051),lerp(A,B,.674),.156,['b21a14','e5460b','ff891b'][j%3]);
  }
  for(let j=0;j<4;j++)feather(P(.092,-.108,.012),P(.184+j*.233,-1.397+.227*j,.246),.135,j%2?'ce2914':'ff8019');
 }
 m.oval(p,[.293,.592,.23],'b62017',GLAZE,9,6);
 m.tube([p,shift(p,.094,.314,.136),shift(p,.029,.653,.158),shift(p,-.18,.775,.156)],[.215,.185,.133,.156],'e54b0d',GLAZE,9);
 const head=shift(p,-.176,.758,.166);
 m.oval(head,[.229,.17,.184],gold,METAL,9,4);
 m.oval(shift(head,-.072,.034,.159),[.053,.046,.037],ink,GLAZE,7,4);
 m.rod(shift(head,-.12,0,.071),shift(head,-.496,-.115,.094),.094,.014,gilt,METAL,6);
 for(const h of [.29,.48,.66])feather(head,shift(head,.41,h,-.034),.057,'ec5417');
 star(m,shift(p,0,-.082,.241),.197,'ffab25',8,'xy',GLOW);
}

export function portcullis(m,k){
 for(let j=-4;j<=4;j++){
  const x=j*.203,h=1.818+Math.sqrt(.92*.92-x*x),y=.684+.054*Math.abs(j);
  m.box([x,(h+y)/2,.074],[.093,h-y,.133],ink,GLAZE);
  m.rod([x,y,.074],[x,y-.261,.074],.082,.005,gold,METAL,4);
  for(const u of [1.07,1.854])m.oval([x,u,.211],[.051,.051,.043],gilt,METAL,6,3);
 }
 for(const h of [1.07,1.854])m.box([0,h,.156],[1.979,.119,.074],brass,METAL);
 for(const s of [-1,1]){
  const x=s*1.218;
  m.box([x,2.287,.019],[.789,.318,.816],k.edge,STONE);
  for(const i of [-1,0,1])m.box([x+i*.319,2.552,.281],[.187,.251,.266],k.stone,STONE);
  strut(m,[x,2.42,0],[x,3.361,0],.029,gold,METAL);
  m.panel([[x,3.317,.018],[x+s*.667,3.175,.026],[x,2.975,.023]],k.cloth,GLAZE,.032,gilt);
 }
}
