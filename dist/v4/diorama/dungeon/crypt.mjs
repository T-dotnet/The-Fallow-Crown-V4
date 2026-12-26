// The Drowned Crypt. A broken cloister backed by the chapel of the tide.
// Each bay stands by itself, so turning the camera only opens the near wall.
import {PI,arc,shift,sin,cos,zero,tint,STONE,METAL,GLAZE,gold,gilt,brass} from '../../../shrine/forge.mjs';
import {arch,slab,stamp,strut,crag} from '../../../shrine/road-craft.mjs';
import {sides,cord,ivy,lamp,lancet,rose,seal,taper} from './goldwork.mjs';

const quarry=['49676a','5a7978','738b84','617a74'],verdigris='29665d';
function steeple(m,p,h,k){
 m.lathe(p,[[0,.29],[.085,.31],[.13,.22],[h*.44,.18],[h*.81,.045],[h,.008]],
  j=>j===1?gold:verdigris,METAL,8);
 for(let i=0;i<4;i++)strut(m,arc(p,i*PI/2,.23,.12),shift(p,0,h),.016,brass);
 m.oval(shift(p,0,h-.075),[.076,.082,.076],k.edge[2],GLAZE,7,4);
}
function pier(m,r,p,h,k){
 const rings=[[0,.59],[.58,.55],[.67,.43],[h-.59,.39],[h-.51,.52],[h-.32,.52],[h-.26,.46],[h,.59]];
 m.lathe(p,rings,j=>j===4?k.edge[0]:quarry[j%4],STONE,4,PI/4);
 for(const s of sides){
  m.lathe(shift(p,s*.18,0,.275),[[.51,.13],[.74,.135],[.86,.078],[h-.74,.078],[h-.59,.153],[h-.5,.153]],
   i=>i===1||i===3?verdigris:quarry[2],GLAZE,8);
 }
 for(const y of [.58,h-.37,h])m.box(shift(p,0,y),[.85,.046,.85],brass,METAL);
 seal(m,shift(p,0,h-.285,.393),.14,k,6);
 if(r()<.7)ivy(m,r,shift(p,r(-.25,.24),h,.437),r(.57,1.64));
}
function chapel(m,k,r,boss){
 const h=boss?3.32:3.82;
 m.box([0,h*.5,-.5],[3.36,h,1.39],k.ink);
 // Gable, leaded roof, stepped brass drip edge.
 m.panel([[-1.68,h,0],[0,h+1.43,0],[1.68,h,0]],quarry[0],STONE,1.26);
 for(const s of sides){
  const a=[0,h+1.5],b=[1.86*s,h-.11];
  for(let i=0;i<6;i++){
   const z=.38-.313*i;
   m.quad([...a,z],[...b,z],[...b,z-.32],[...a,z-.32],i%2?verdigris:k.edge[0],GLAZE);
   strut(m,[...a,z],[...b,z],i? .036:.075,i?verdigris:gold);
  }
  pier(m,r,[s*1.65,0,.22],h+.22,k);
  steeple(m,[s*1.65,h+.24,.22],1.01,k);
  ivy(m,r,[s*1.37,h+.05,.42],r(1,1.81));
 }
 const y=h-.62;
 arch(m,r,[0,y,.32],1.225,1.459,0,PI,.43,quarry,STONE,17);
 rose(m,[0,y,.318],1.17,k,12);
 for(const s of sides)m.box([s*1.09,(y-1.27)/2,.27],[.17,y-1.27,.27],quarry[1]);
 for(let i=-3;i<=3;i++)strut(m,[i*.23,0,.31],[i*.23,y-1.26,.31],.051,verdigris);
 slab(m,r,[0,y-1.19,.29],2.57,.64,.17,quarry[2]);
 for(const x of [-.92,-.67,.72,.96])taper(m,[x,y-1.18,.45],r(.19,.44));
 m.lathe([0,h+1.49,.36],[[0,.16],[.21,.1],[.43,.018]],gold,METAL,8);
}
function cloister(m,k,r,i,open){
 const h=(Math.abs(i)===2?3.33:3.7)+r(-.15,.17),s=Math.sign(i),c=[0,h-1.31,.275];
 for(let j=0;j<2;j++)slab(m,r,[0,.19+j*.19,-.04],2.56-j*.16,1.66-j*.4,.35,quarry[j]);
 if(!open){
  m.box([0,h*.48,-.58],[2.43,h*.96,.66],k.ink);
  lancet(m,[0,.64,-.19],1.53,h-.83,k);
 }else{
  for(const side of sides)strut(m,[.73*side,.23,-.29],[.73*side,h-1.21,-.29],.11,quarry[0],STONE);
  const hook=cord(m,[-1.19,h-.14,.32],[1.19,h-.14,.32],.69);
  strut(m,hook,shift(hook,0,-.58),.019,brass);
  lamp(m,shift(hook,0,-1.24),1.42,k);
 }
 arch(m,r,c,.98,1.244,0,PI,.86,quarry,STONE,13);
 m.ring(shift(c,0,0,.006),.93,.99,verdigris,METAL,24,'xy',0,PI);
 for(const x of [-1.09,1.09])m.box([x,h*.5-.45,-.12],[.28,h-.9,.75],quarry[0]);
 pier(m,r,[s*1.19,0,.11],h+.14,k);
 if(!open||Math.abs(i)===1)steeple(m,[s*1.19,h+.14,.11],r(.79,1.58),k);
 for(let j=-2;j<=2;j++){
  if(open&&j*s>0)continue;
  slab(m,r,[j*.47,h+r(.035,.15),-.1],.464,1.08,.21,r.pick(quarry));
  if(r()<.51)ivy(m,r,[j*.47,h+.07,.48],r(.47,1.35));
 }
 if(!open){
  const a=cord(m,[-1.14,h-.24,.55],[1.13,h-.24,.55],.53);
  strut(m,a,shift(a,0,-.24),.012);
  lamp(m,shift(a,0,-.67),1.01,{glint:'ffbe52'});
 }
}
// An empty cowl, folded stone sleeves and two ranks of overlapping wings.
function sentinel(m,r,k){
 for(let i=0;i<3;i++)slab(m,r,[0,.19+i*.23,0],1.65-i*.23,1.67-i*.23,.29,i===1?k.ink:quarry[1]);
 const robe='789588',p=[0,.63,0];
 m.lathe(p,[[0,.52,.46],[.58,.37,.38],[1.18,.33,.27],[1.48,.44,.28],[1.63,.3,.28]],(j,i)=>i%2?tint(robe,.85):robe,STONE,24,0,.18,
  (q,a,i,j)=>shift(q,sin(a)*cos(i*PI)*.044*(1-j*.19),0,cos(a)*cos(i*PI)*.05));
 for(const s of sides){
  for(let i=0;i<6;i++){
   const a=[s*.17,1.79,-.17],b=[s*(.76+.035*i),2.39-.18*i,-.42],d=[s*(1.03-.028*i),3.21-.315*i,-.48];
   m.panel([a,shift(b,-s*.16,.09),d,shift(b,s*.11,-.13),shift(a,0,-.22)],i%2?'91aa99':'637e76',STONE,.1);
   m.tube([a,b,d],[.054,.042,.009],i%2?verdigris:quarry[2],GLAZE,5);
  }
  m.tube([[s*.31,2.09,0],[s*.51,1.69,.15],[s*.23,1.81,.44]],[.23,.2,.15],robe,STONE,9,true);
  m.oval([s*.17,1.86,.48],[.13,.084,.144],quarry[2],GLAZE,7,4);
  m.tube([[s*.24,2.3,.166],[s*.221,2,.26],[s*.117,1.469,.29],[s*.28,.71,.417]],.036,verdigris,METAL,5);
 }
 m.lathe([0,2.08,0],[[0,.42,.28],[.4,.33,.33],[.66,.22,.22,0,.08],[.76,.046,.075,0,.088]],robe,STONE,12);
 m.oval([0,2.395,.29],[.206,.24,.092],k.ink,GLAZE);
 m.tube([[-.27,2.13,.22],[-.24,2.51,.3],[0,2.72,.276],[.24,2.51,.3],[.27,2.13,.22]],.046,'bac2a0',GLAZE,6);
 m.ring([0,2.46,-.26],.51,.565,gold,METAL,32,'xy');
 m.ring([0,2.46,-.26],.601,.617,gilt,METAL,32,'xy');
 lamp(m,[0,1.84,.55],1,k);
 for(const s of sides)taper(m,[s*.429,.65,.46],r(.18,.38));
}
function bier(m,r,k,broken){
 slab(m,r,[0,.048,0],1.47,2.11,.4,quarry[0]);
 slab(m,r,[0,.31,0],1.058,1.73,.34,k.ink);
 for(const s of sides)for(const z of [-.72,0,.72])m.box([s*.525,.234,z],[.112,.37,.136],verdigris,METAL);
 const yaw=broken?r(.22,.48):r(-.036,.036);
 stamp(m,[broken?-.18:0,.39,0],yaw,1,t=>{
  slab(t,r,zero,1.19,1.86,.15,quarry[2]);
  slab(t,r,[0,.044,0],1.013,1.73,.05,quarry[0]);
  t.oval([0,.118,-.48],[.191,.154,.171],'adbcac',STONE,8,5);
  t.ring([0,.164,-.492],.237,.274,gold,METAL,12);
  t.oval([0,.098,.099],[.271,.146,.5],'8ea59c',STONE);
  for(const s of sides){
   strut(t,[s*.24,.191,-.16],[0,.277,.06],.07,'abb8a3',STONE,7);
   t.box([s*.447,.063,0],[.023,.035,1.58],brass,METAL);
  }
  strut(t,[0,.28,-.18],[0,.226,.55],.033,gilt);
  strut(t,[-.17,.279,-.044],[.17,.279,-.044],.031,gilt);
 });
 for(const x of [-.31,-.13,.04])taper(m,[x,.434,.739],r(.105,.296));
 for(let i=0;i<4;i++)crag(m,r,[r(-.66,.66),r(.04,.17),r(.76,1)],r(.09,.26),.23,.31,r.pick(quarry));
}
export function crypt({board,r,landmark},k){
 landmark('Diorama · Tide chapel',[0,-.13,-7.76],m=>chapel(m,k,r,board.heroic));
 for(const s of sides){
  for(const i of [1,2]){
   const x=s*(1.65+(i-.5)*2.38),z=-7.65+.18*i*i;
   const open=i===2&&r()<.71;
   const bay=landmark('Diorama · Choir aisle '+i*s,[x,-.13,z],m=>cloister(m,k,r,i*s,open));
   bay.rotation.y=-s*(i===1?.08:.28);
  }
  const post=landmark('Diorama · Vigil '+s,[s*7.22,-.13,-4.71],m=>sentinel(m,r,k));
  post.rotation.y=-.48*s;
  for(let i=0;i<3;i++){
   const grave=landmark('Diorama · Sunken bier '+s+' '+i,[s*r(7.36,7.61),r(-.32,-.054),-2.48+i*2.48],
    m=>bier(m,r,k,r()<.34));
   grave.rotation.y=r(-.23,.23);
  }
 }
}
