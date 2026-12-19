import {Forge,PI,TAU,sin,cos,rng,add,sub,mul,lerp,arc,shift,spin,tint,blend,group,STONE,METAL,GLOW,WOOD,MOSAIC,LEAF,CLOTH,FOAM,gold,gilt,brass,ink,ivory,red} from './forge.mjs';
import {willow,hanging,reeds,pennant,leaf} from './garden.mjs';
import {cell,field,point,near,stairs,stair} from './glassfen-board.mjs';
const slate=['495463','535965','636269','4b5864','605f64','585967','4a5261'];
const rock=['343d4a','414956','4d505d','494d55','535158','60616a'];
const marble=['c9ae8c','a99277','b6a48c','d7bc91','f0d9ae'];
const autumn=['b6270b','d3360e','9b1911','e74a15','671316','ff7213'];
const r=rng(3568568);
const flat=(p,x,z,y=0)=>shift(p,x,y,z);
const stone=(m,p,w,d,h,c,yaw=0,ch=.065)=>{
 const a=w*.5,b=d*.5,o=Array.from({length:8},()=>r(.48,1.42)*ch);
 const outline=[[-a,-b+o[0]],[-a,b-o[1]],[-a+o[2],b],[a-o[3],b],[a,b-o[4]],[a,-b+o[5]],[a-o[6],-b],[-a+o[7],-b]];
 const ring=(y,k)=>outline.map(([x,z])=>add(p,spin([x*k,y,z*k],yaw)));
 const top=ring(0,.962),bevel=ring(-Math.min(ch*.48,h*.27),1);
 m.fan(top,c);m.join(top,bevel,tint(c,1.26));m.join(bevel,ring(-h,.98),tint(c,.75));
};
function vine(m,p,w,h,ang,col=gold){
 const P=(x,y)=>add(p,spin([x*w,y*h,0],ang));
 m.quad(P(-.02,0),P(.02,0),P(.012,.98),P(-.012,.98),col,METAL);
 m.quad(P(.0,.76),P(.083,.91),P(0,1.04),P(-.083,.91),gilt,METAL);
 for(const sign of [-1,1])for(let i=0;i<3;i++){
  const y=.07+i*.21;
  m.quad(P(0,y),P(sign*.15,y+.136),P(sign*.32,y+.18),P(sign*.24,y+.093),col,METAL);
 }
}
function arcWall(m,p,R,outer,h,a0,a1,thick,c,rot=0,n=16,material=STONE){
 for(let j=0;j<n;j++){
  const at=(a,k,z)=>add(p,spin([k*cos(a),h+k*sin(a),z],rot));
  const A=a0+(a1-a0)*(j+.012)/n,B=a0+(a1-a0)*(j+.988)/n;
  const edge=(z)=>[at(A,R,z),at(A,outer,z),at(B,outer,z),at(B,R,z)];
  const color=Array.isArray(c)?r.pick(c):c;
  m.quad(...edge(0),color,material);m.quad(...edge(-thick).reverse(),color,material);
  m.join(edge(0),edge(-thick),tint(color,.8),material);
 }
}
function column(m,p,h,w,broken=false){
 const v=(y)=>shift(p,0,y);
 for(const [a,b,k,c] of [[.055,.11,2.9,'998571'],[.13,.061,2.55,ivory],[h-.07,.14,2.63,'caac80']])m.box(v(a),[k*w,b,k*w],c);
 m.lathe(p,[[.15,w*1.3],[.22,w],[h*.76,w*.84],[h-.18,w*1.24],[h-.10,w*1.27]],r.pick(marble),0,12,0,.26,(q,a,i,j)=>broken&&j>1?shift(q,0,w*(cos(a)*.58+r(-.1,.1))):q);
 for(let i=0;i<10;i++){
  const t=TAU*i/10;
  m.rod(arc(p,t,w*.95,.22),arc(p,t,w*.8,h-.21),w*.134,w*.12,i%3===0?'836d5d':'c6ab87',STONE,5,false);
 }
 for(const y of [.205,h-.24,h-.125])
  m.lathe(v(y),[[0,w*1.19],[.035,w*1.29],[.058,w*1.18]],gold,METAL,12);
}
function bridge(m,p,k){
 for(let i=0;i<7;i++){
  const q=shift(p,(i-3)/7,r(-.013,.014),r(-.047,.047));
  m.box(q,[r(.123,.14),.089,r(.9,1.07)],r.pick(['855835','634839','784827','91643f']),WOOD,r(-.021,.021));
  for(const z of [-.36,.36])m.box(shift(q,0,.046,z),[.03,.009,.03],brass,METAL);
 }
 for(const sign of [-1,1]){
  const a=shift(p,-.5,-.21,.51*sign);
  m.box(shift(a,.5,.136),[1.04,.118,.074],'543420',WOOD);
  for(const i of k===4?[0,1]:[0]){
   const b=shift(a,i);m.rod(shift(b,0,-.16),shift(b,0,.54),.072,.061,'643c23',WOOD,7);
   for(let j=0;j<3;j++)m.rod(shift(b,0,.38+j*.028),shift(b,0,.405+j*.028),.079,.077,'c19a5e',0,8);
  }
  m.tube(Array.from({length:8},(_,j)=>shift(a,j/7,.4-sin(PI*j/7)*.105)),.014,'bd925b',0,4);
 }
}
function fallWall(m,p,ang,h){
 const F=(x,y,z)=>add(p,spin([x,y,z],ang));
 m.box(F(0,-h/2,0),[1.01,h+.26,.12],'313847',0,ang);
 if(h>1.3){
  m.box(F(0,-.61,.083),[.64,1.19,.028],'183441',0,ang);
  vine(m,F(0,-1.14,.11),.73,.79,ang);
  arcWall(m,F(0,-.55,.14),.31,.41,0,0,PI,.16,gold,ang,11,METAL);
  for(const x of [-.364,.364])m.box(F(x,-h*.5-.27,.093),[.084,h-.48,.08],gold,METAL,ang);
 }
}
function base(m){
 for(const t of field){
  const p=point(t.id);
  if(t.kind==='~')continue;
  if(t.kind==='='){bridge(m,p,t.col-3);continue}
  m.box(shift(p,0,-t.y*.5-.23),[1.006,t.y+.22,1.006],r.pick(rock));
  stone(m,p,1,1,.17,r.pick(slate),0,.055);
  for(let i=0;i<2;i++){
   let x=r(-.42,.42),z=r(-.4,.4);
   for(let k=0;k<3;k++){
    const a=flat(p,x,z,.002);x+=r(-.086,.072);z+=r(.025,.073);
    m.tri(a,shift(a,.01,0,-.007),flat(p,x,z,.002),k===2?gold:'363947',k===2?1:0);
   }
  }
  for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const b=cell(near(t.id,dx,dz)),ang=Math.atan2(dx,dz),P=(x,y,z)=>add(p,spin([x,y,z],ang));
   if(b&&b.y<t.y&&stair(b.id,t.id)){
    const n=b.level===t.level-1?4:6;
    for(let i=1;i<n;i++){
     const y=-(t.y-b.y)*i/n,z=.51+(i-.5)*.62/n;
     stone(m,P(0,y,z),.87,.63/n,.19,r.pick(['958575','847975','aa9881','8b7d6a']),ang,.013);
     m.box(P(0,y-.012,z+.303/n),[.84,.018,.012],i%3===0?gold:'beaa8a',0,ang);
     for(const sign of [-1,1])stone(m,P(sign*.429,y+.05,z),.102,.67/n,.32,r.pick(marble),ang,.016);
    }
   }
   if(!b||b.kind==='~'||(b.y<t.y-.33&&!stair(b.id,t.id))){
    if(t.y>1&&(dz===1||dx===1)&&(t.col+t.row)%2===0)fallWall(m,P(0,0,.49),ang,t.y);
    else for(let j=0;j<3;j++){
     const x=(j-1)*.32;
     for(let k=0;k<Math.ceil(t.y/.52);k++){
      const n=P(x+r(-.08,.08),-.12-k*.54,.5+r(-.03,.09));
      stone(m,n,r(.38,.6),r(.21,.41),.65,r.pick(rock),ang+r(-.19,.19),.084);
     }
    }
    if(r()<.37&&t.y>1)hanging(m,P(0,.04,.68),ang,.82);
    m.box(P(0,.009,.435),[1,.021,.105],brass,METAL,ang);
    for(const z of [.365,.49])m.box(P(0,.012,z),[1,.012,.014],gold,METAL,ang);
    for(let i=0;i<6;i++)m.box(P((i-2.5)/6,.022,.435),[.057,.008,.057],gilt,METAL,ang+PI/4);
   }
  }
 }
}
function sanctuary(m){
 const p=[2.6,2.23,-3.95],yaw=-.41;
 const P=(x,y,z=0)=>add(p,spin([x,y,z],yaw));
 m.box(P(0,-.71,-.27),[4.46,2.37,.41],'45444b',0,yaw);
 for(let i=-5;i<=5;i++){
  const t=P(i*.77,-.501,-.04);
  stone(m,t,.93,1.33,2.26,r.pick(rock),yaw);
  for(let j=0;j<3;j++)stone(m,shift(t,r(-.21,.2),r(-1.3,-.08),.5),r(.3,.91),1.36,1.93,r.pick(rock),r(-.56,.36),.14);
  if(Math.abs(i)>2)stone(m,shift(t,0,.056),.85,.86,.27,r.pick(slate),yaw);
 }
 const R=1.945,at=(a,t,z)=>P(t*cos(a),.52+t*sin(a),z);
 const tex=(a,k)=>[.5+.497*cos(a)*k,.437+.534*sin(a)*k];
 for(let i=0;i<54;i++){
  const a=i/54*PI,b=(i+1)/54*PI;
  m.tri(P(0,.52),at(a,R,0),at(b,R,0),ivory,MOSAIC,[[sin(yaw),0,cos(yaw)],[sin(yaw),0,cos(yaw)],[sin(yaw),0,cos(yaw)]],[[.5,.437],tex(a,1),tex(b,1)]);
  m.tri(P(0,.52,-.35),at(a,R,-.35),at(b,R,-.35),r.pick(rock));
 }
 m.quad(P(-R,-.7),P(R,-.7),P(R,.52),P(-R,.52),ivory,MOSAIC,null,[[0,.054],[1,.054],[1,.437],[0,.437]]);
 for(const [a,b] of [[.009,.8],[.84,2.75],[2.76,3.14]]){
  arcWall(m,P(0,0,.073),R-.03,R+.081,.52,a,b,.51,gold,yaw,Math.ceil(10*(b-a)),METAL);
  arcWall(m,P(0,0,.095),R+.08,R+.28,.52,a,b,.57,marble,yaw,Math.ceil(7*(b-a)));
  arcWall(m,P(0,0,.13),R+.28,R+.32,.52,a,b,.6,ivory,yaw,Math.ceil(10*(b-a)));
 }
 for(let i=0;i<65;i++)m.rod(at(PI*i/64,R+.01,.072),at(PI*i/64,R+.01,.098),.024,.018,gilt,METAL,5);
 for(const s of [-1,1]){
  column(m,P(s*2.091,-.45,.12),1.24,.166);
  column(m,P(s*2.26,-.47),1.85,.115);
  for(let i=0;i<2;i++){
   const off=s*(2.68+i*.93);
   column(m,P(off+s*.461,-.47),1.85,.115);
   arcWall(m,P(off,0,.028),.355,.5,1.33,0,PI,.28,marble,yaw,9);
   arcWall(m,P(off,0,.05),.331,.355,1.33,0,PI,.28,gold,yaw,9,METAL);
  }
  m.box(P(s*2.09,.21,.33),[.38,.69,.072],ink,0,yaw);
  vine(m,P(s*2.09,-.055,.373),.43,.563,yaw);
 }
}
function brazier(m,p){
 m.lathe(p,[[0,.48],[.08,.51],[.15,.42],[.26,.36],[.36,.38],[.4,.33],[.49,.21],[.61,.39]],(i)=>[ivory,gold,'485157',brass,ivory,ink,brass][i],0,16);
 for(const y of [.15,.34,.57,.65])m.lathe(shift(p,0,y),[[0,.4],[.034,.414],[.05,.399]],gold,METAL,20);
 for(let i=0;i<10;i++){
  const a=TAU*i/10;
  const v=arc(p,a,.474,.86+.13*(i%2));
  m.tri(arc(p,a-.28,.4,.6),arc(p,a+.28,.4,.6),v,gold,METAL);
  m.oval(v,[.039,.061,.039],gilt,METAL,6,3,0);
 }
 for(let i=0;i<12;i++){
  const b=arc(p,i*2.399,r(.0,.19),.62);
  m.rod(b,shift(b,r(-.079,.084),r(.24,.62),.031),r(.061,.098),.002,r.pick(['ff870d','ffce51','fff991']),GLOW,6);
 }
}
function details(m){
 for(const [x,y,z,h,w] of [[-5.65,.53,3.25,1.15,.162],[-4.8,1.13,-1.14,1.26,.158],[5.79,1.82,-1.56,1.56,.156],[5.64,.28,3.25,.74,.128],[-3.12,.38,3.66,.47,.12]]){
  stone(m,[x,y,z],.82,.85,y+.1,'676262');column(m,[x,y,z],h,w);
 }
 brazier(m,[5.49,.47,2]);
 stone(m,[5.53,.461,2],1.29,1.8,.72,'756653');
 for(const [x,y,z,h] of [[-2.75,1.26,-2.36,1.56],[5.62,1.22,-.02,2.47],[.34,2,-2.58,1.82],[5.2,2,-2.77,1.62]]){
  if(x>5.5)stone(m,[x,y,z],.46,.75,y+.12,r.pick(rock));
  pennant(m,[x,y,z],h,-.3,h<1.6);
 }
 for(const t of field){
  if(t.kind==='r'&&t.id!=='B6')for(const s of [-1,1])reeds(m,shift(point(t.id),s*.32,0,-.28),.93);
 }
 for(let i=0;i<28;i++){
  const t=r.pick(field),p=point(t.id);
  if(t.kind==='~'||t.kind==='=')continue;
  const h=r(.03,.16);
  stone(m,shift(p,r(-.39,.39),h*.43,r(.32,.44)),r(.06,.25),r(.06,.19),h,r.pick(rock),r(0,4),.016);
 }
 for(let i=0;i<260;i++){
  const k=r.pick([[-4.8,3.92],[-5.2,.7],[.3,.24],[1.8,.16],[4.35,3.87],[3.62,.35],[-2.4,2.77],[-.46,3.38],[5.94,1.32]]);
  const p=[k[0]+r(-.95,.95),.024,k[1]+r(-.37,.37)];
  leaf(m,p,arc(p,r(0,6.28),r(.057,.133)),r(.015,.044),0,r.pick(autumn));
 }
 for(let i=0;i<440;i++){
  const t=r.pick(field);if(t.kind==='~'||t.kind==='=')continue;
  const p=point(t.id),a=r(0,TAU),dist=r(.28,.61);
  const c=arc(p,a,dist,.03);
  if(Math.abs(c[0]-p[0])>.5||Math.abs(c[2]-p[2])>.5)continue;
  const n=arc(c,a,.07);
  m.tri(n,arc(c,a-1.6,.026),arc(c,a+1.6,.028),r.pick(autumn),LEAF);
 }
}
export function buildIsland(art){
 const m=new Forge();base(m);const floor=m.bake(art.solids,art.paint);
 const garnish=new Forge();details(garnish);const decor=garnish.bake(art.solids,art.paint);
 const high=new Forge();tower(high);const bell=high.bake(art.solids,art.paint);
 const altar=new Forge();sanctuary(altar);
 const arch=altar.bake(art.solids,art.paint);
 const canopy=new Forge();
 stone(canopy,[-6,.43,.29],1.41,1.32,.62,'534438',.5,.18);
 willow(canopy);
 const tree=canopy.bake(art.solids,art.paint);tree.position.set(-.67,.43,-.39);
 return {floor,arch,tree,decor,bell};
}

function tower(m){
 const p=[-1.85,1.27,-2.62],P=(x,y,z)=>shift(p,x,y,z);
 stone(m,p,1.38,1.38,1.55,r.pick(rock));
 for(let k=0;k<2;k++){
  const a=k===0?0:1.04,h=k===0?1.09:.94;
  for(const s of [-1,1])for(const t of [-1,1])column(m,P(s*.461,a,t*.46),h,.085);
  if(!k)m.box(P(0,.48,0),[.83,1,.85],'7b6c60');
  for(let i=0;i<4;i++){
   const yaw=i*PI/2;
   arcWall(m,arc(p,yaw,.51,a+h-.17),.296,.425,0,0,PI,.156,marble,yaw,9);
  }
  for(const [y,w,c] of [[-.047,1.23,brass],[.017,1.24,ivory],[.089,1.12,'8a5431']])m.box(P(0,a+h+y,0),[w,.062,w],c);
 }
 m.lathe(p,[[1.25,.269],[1.29,.29],[1.33,.24],[1.46,.16],[1.64,.145],[1.7,.067],[1.85,.046]],gold,METAL,12);
 m.oval(P(0,1.215,0),[.065,.075,.065],gold,METAL);
 m.lathe(p,[[2.14,.86],[2.25,.74],[2.45,.44],[2.73,.093]],i=>['733124','a64219','9d3314'][i],0,4,PI/4);
 for(let i=0;i<4;i++)m.rod(arc(p,i*PI/2+PI/4,.86,2.147),P(0,2.736,0),.026,.018,gold,METAL,6);
 m.rod(P(0,2.69,0),P(0,3.06,0),.052,.008,gold,METAL);
 pennant(m,P(0,0,.61),1.14,-.27,true);
}

// Other encounters only need the painted apse when visiting the fitting room.
export function fittingRoom(art){
 const m=new Forge();sanctuary(m);
 return m.bake(art.solids,art.paint);
}
