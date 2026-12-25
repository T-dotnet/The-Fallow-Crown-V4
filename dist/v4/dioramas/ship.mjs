// A galleon that has been sailing without a crew. An octopus has dragged her
// onto the reef. It hates the green light of her lanterns.
import {PI,TAU,sin,cos,smooth,zero,arc,shift,mix,tint,lerp,STONE,METAL,GLOW,GLAZE,CLOTH,WOOD,gold,gilt,brass} from '../../shrine/forge.mjs';
import {star,slab,strut,chain,local,rush} from '../../shrine/road-craft.mjs';
import {ENAMEL} from '../../shrine/materials.mjs';
import {tuft} from './terrain.mjs';
import {dome,church,cross,bell,ox} from './holy.mjs';
import {octopus,fronted} from './octopus.mjs';
import {sheet,drift,motes,fog} from './works.mjs';

const planks=['a3b3ab','93a59f','b2bfb3','87999a'],side=['34585f','3f676b','4d7776'],spar=['6f6a62','827a6c'],bone=['c9cdb6','dcdcc2','b3baa8'],ghost='8dffd0',pale='d6ffec';
export const look={
 name:'The Pale Galleon',table:4,crest:[[-1.5,7.45,-5.2],[1,5.3,-5.6],[5.6,5.75,-5.3],[-7.2,3.6,-3.2]],
 light:{act:'The Pale Galleon',kind:'stormlift',dusk:.3,mist:.05,horizon:'3a4a68',sunrise:'8fc7b4',sky:'252b52',deep:'0a1b34',shoal:'1f6470',skyDistance:11.4,
  stone:['8a8f9a','9da2a8','7c8290','aaa99a'],wall:['3b4354','4a5264','2f3748','596070'],lacquer:'1f4f5c',leaf:'c8ffe6',glow:ghost,metal:'b0843c',flame:[.5,3,-4.2]},
 ground:{beds:['3b3550','4c4262','2f3048','5a4a68','3a4a5e'],drape,rock:['4b5868','5a6776','414d5e','687583'],flag:['6a7c80','7b8c8f','60737a'],soil:['4c4048','5a4a50'],turf:['8d8672','9a917a','80796a','a59a80'],blades:['5f8f6a','7aa577','4b7a62','c07a8a'],
  wear:['c98a9a','b0c8a0'],enamel:'1f6f6a',tufts:26,tongue:1.2,
  zone:t=>t.paved||t.row<5&&!t.links?ship:look.ground,
  rough(m,r,p){for(let i=0;i<5;i++)coral(m,r,shift(p,r(-.38,.38),0,r(-.42,-.2)),r(.2,.34),r.pick(['c4607a','d98a5a','8a6ab0']))},
  dress(m,r,p){for(let i=0;i<4;i++){const q=shift(p,r(-.42,.42),0,r(-.42,.42));m.lathe(q,[[0,.045],[.03,.036],[.045,.018]],r.pick(bone),STONE,7)}if(r()<.3){const q=shift(p,r(-.3,.3),.01,r(-.3,.3));for(let i=0;i<5;i++)m.rod(q,arc(q,i*TAU/5+.3,.1,.004),.024,.006,'e08a5a',CLOTH,5)}}}
};
const ship={...look.ground,beds:null,deck:planks,side,glint:ghost};
// Weed hangs in the wet, over bands of barnacles.
function drape(m,r,P,drop){
 for(let i=0;i<6;i++){const x=r(-.46,.46),l=Math.min(drop,r(.25,.7)),w=r(.025,.05),c=r.pick(['3f7a5c','5c9468','2f6458','a85a72']);m.quad(P(x-w,.0,.55),P(x+w,.0,.55),P(x+w+.03,-l*.6,.61),P(x-w+.03,-l*.6,.6),c,GLAZE);m.tri(P(x-w+.03,-l*.6,.6),P(x+w+.03,-l*.6,.61),P(x-.02,-l,.57),tint(c,.75),GLAZE)}
 for(let i=0;i<9;i++){const q=P(r(-.46,.46),-drop+r(.02,.26),.57);m.oval(q,[.04,.032,.035],r.pick(bone),STONE,7,4)}
}
function coral(m,r,p,k,c){
 const grow=(q,a,l,w,n)=>{const e=shift(arc(q,a,l*.4),0,l*.85);m.rod(q,e,w,w*.7,c,CLOTH,6);if(n)for(const s of [-1,1])grow(e,a+s*r(.5,1.1),l*.72,w*.7,n-1);else m.oval(e,[w,w,w],tint(c,1.35),CLOTH,6,4)};
 grow(p,r(0,TAU),k*.45,k*.1,2);
}
const level=n=>.102+.38*n,mid=-3.2;
const beam=x=>2.62*Math.min(1,Math.max(0,(x+7)/3.5))**.55*(1-.05*smooth(3,6,x));
const sheer=x=>x<-2?mix(level(5),level(6)+.25,smooth(-3,-6.8,x)):x<3?level(3):mix(level(5),level(7),smooth(3,5.2,x));
const torn=(x,v)=>{const j=.16*sin(v*17+2)+.09*sin(v*41);return Math.abs(x-.5+j)<.58-.05*v&&v<.98||Math.abs(x+1.5+j)<.5-.42*v&&v<.72};
function hull(m,r){
 const at=s=>(u,v)=>{
  const x=mix(-7,6.05,u),top=sheer(x)+.2,y=mix(top,-.25,v);
  const curve=.13*sin(PI*Math.min(1,v*1.25))-.26*v**3*(x<-3?1.6:.7);
  return [x-(x<-5?.55*v**1.4*(1-smooth(-7,-5,x)*.6)*-1:0),y,mid+s*(beam(x)+curve*Math.min(1,beam(x)))];
 };
 const paint=s=>(u,v)=>{
  const x=mix(-7,6.05,u),row=Math.floor(v*15);
  if(s>0&&torn(x,v))return [null,GLAZE];
  if(row===0)return [gilt,METAL];if(row===1||row===5&&s>0)return [ox,ENAMEL];if(row===2||row===6)return [gold,METAL];
  if(row===4&&s>0){const q=((x+7)*1.55)%1;if(q>.36&&q<.62&&x>-4.6)return [ghost,GLOW]}
  const n=Math.floor((x+row*.71)*1.3);return [tint(side[((n*7+row*3)%3+3)%3],(row%2?.86:1.06)*(.85+.3*drift(x*2,row))*(v>.72?.72:1)),GLAZE];
 };
 const burst=(x,v)=>x>-.55-.2*sin(v*19)&&x<2.75+.2*sin(v*23)&&v<.8;
 for(const s of [1,-1])s>0?sheet(m,at(s),paint(s),130,30,GLAZE,true):sheet(m,(u,v)=>at(s)(1-u,v),(u,v)=>burst(mix(-7,6.05,1-u),v)?[null,GLAZE]:paint(s)(1-u,v),70,30,GLAZE,true);
 // The strips of deck between the square planking and the curved side.
 for(const s of [-1,1])for(let i=0;i<34;i++){const x=mix(-6.7,-2.6,i/34),z=x+.06<-5?.45:x<-3.02?1.45:2.45,w=.125,b=beam(x+.06);if(b>z)m.quad([x,level(x<-4.0?6:5)-.035,mid+s*z],[x+w,level(x<-4.0?6:5)-.035,mid+s*z],[x+w,level(x<-4.0?6:5)-.035,mid+s*b],[x,level(x<-4.0?6:5)-.035,mid+s*b],tint(planks[i%4],.9),GLAZE,[[0,1,0],[0,1,0],[0,1,0],[0,1,0]])}
 // Bow post, the scrolls behind it, and the bowsprit.
 m.tube([[-6.35,-.3,mid],[-6.75,.8,mid],[-6.98,1.8,mid],[-7.08,2.75,mid],[-6.98,3.0,mid]],[.13,.13,.12,.1,.05],gold,METAL,8,true);
 m.tube([[-5.6,2.62,mid],[-7.2,3.12,mid],[-8.35,3.62,mid]],[.12,.09,.04],spar[0],GLAZE,10,true);for(const x of [-7.1,-7.7])m.lathe([x,3.0+(-7.1-x)*.38,mid],[[0,.12],[.05,.13],[.1,.12]],gilt,METAL,10);
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){const c=[-6.35+.34*j,2.28-.12*j,mid+s*(beam(-6.35+.34*j)+.05)],path=Array.from({length:16},(_,i)=>{const a=i*.55,q=.21*Math.exp(-a*.2);return shift(c,-q*cos(a),q*sin(a),s*.01*i)});m.tube(path,path.map((_,i)=>.03-.0014*i),gilt,METAL,6,true);m.oval(shift(c,0,0,s*.04),[.04,.04,.03],ghost,GLOW,8,5)}
 }
 // Torn frames stand up through the breach.
 for(const [x,h,l] of [[-.02,1.15,-.16],[1.02,1.28,.14],[-1.95,1.3,-.1],[-1.05,1.02,.12]])m.tube([[x,.15,-.72],[x+l*.4,h*.6,-.5],[x+l,h,-.62]],[.07,.06,.012],spar[1],GLAZE,6,true);
 for(let i=0;i<9;i++){const x=.5+r(-.7,.7),q=[x,r(.12,.5),r(-.45,.1)];m.rod(q,shift(q,r(-.5,.5),r(-.05,.16),r(-.1,.3)),.035,.02,r.pick(planks),GLAZE,4)}
 // Rail posts on the far side, and a gilded rail round the stern.
 for(let i=0;i<26;i++){const x=mix(-5.6,5.9,i/25);if(x>-.6&&x<2.8)continue;const z=mid-beam(x)+.05,y=sheer(x)+.16;m.lathe([x,y,z],[[0,.035],[.1,.055],[.2,.03],[.3,.05]],i%2?gold:planks[2],i%2?METAL:GLAZE,8)}
 for(const [a,b] of [[-6.6,-2.1],[-2,-.7],[3.05,6.05]])m.tube(Array.from({length:13},(_,i)=>{const x=mix(a,b,i/12);return [x,sheer(x)+.48,mid-beam(x)+.05]}),.045,gilt,METAL,6,true);
 for(let i=0;i<8;i++){const z=mid-2.25+i*.64;m.lathe([6.02,level(7)+.02,z],[[0,.04],[.12,.065],[.26,.03],[.36,.055]],i%2?gold:planks[2],i%2?METAL:GLAZE,8)}
 m.rod([6.02,level(7)+.42,mid-2.4],[6.02,level(7)+.42,mid+2.4],.05,.05,gilt,METAL,8);
}
// The figurehead: a queen of bone and gold with her arms swept back.
function queen(m,r){
 m.lathe(zero,[[-1.0,.05,.05,.22],[-.7,.13,.13,.12],[-.35,.17,.16,.03],[-.05,.14,.13,0],[.16,.17,.15,-.02],[.34,.19,.15,-.03],[.44,.08,.08,-.03],[.52,.07,.07,-.04]],i=>i<3?(i%2?'2c7f78':'1d6a6a'):bone[0],STONE,14,0,.5);
 for(let j=0;j<5;j++)for(let i=0;i<9;i++){const y=-.12-.17*j,k=.17-.022*j,dx=[.01,.04,.08,.13,.19][j],a=i*TAU/9+j*.35;m.tri(arc([dx,y,0],a-.33,k),arc([dx,y,0],a+.33,k),arc([dx+.02,y-.19,0],a,k*1.05),(i+j)%2?gilt:gold,METAL)}
 m.oval([-.05,.68,0],[.13,.17,.13],bone[1],STONE,14,9,.7);for(const s of [-1,1]){m.oval([-.155,.7,s*.05],[.025,.034,.032],ghost,GLOW,8,5);m.tube([[-.05,.36,s*.17],[.16,.22,s*.3],[.42,.3,s*.36],[.6,.44,s*.32]],[.055,.045,.035,.02],bone[0],STONE,8,true)}
 m.lathe([-.04,.78,0],[[0,.14],[.05,.15],[.08,.14]],gilt,METAL,16);for(let i=0;i<9;i++){const a=i*TAU/9,b=[-.04,.85,0];m.tri(arc(b,a-.24,.14),arc(b,a+.24,.14),arc(b,a,.2,i%2?.2:.34),i%2?gold:gilt,METAL);m.tri(arc(b,a+.24,.14),arc(b,a-.24,.14),arc(b,a,.2,i%2?.2:.34),brass,METAL)}
 for(let i=0;i<11;i++){const s=(i-5)/5;m.tube([[.03,.8-.05*Math.abs(s),s*.1],[.26,.62,s*.26],[.5,.5+.1*sin(i*2),s*.36],[.86,.46+.14*sin(i*2.6),s*.42]],[.034,.03,.022,.004],i%2?'2c7f78':'8fd8bf',CLOTH,6,true)}
 star(m,[-.17,.26,0],.07,ghost,8,'xy',GLOW);
 for(const x of [.06,.075])m.tube(Array.from({length:25},(_,i)=>[x,.74+.3*sin(i*TAU/24),.3*cos(i*TAU/24)]),.024,x>.07?ox:gilt,x>.07?ENAMEL:METAL,5);for(let i=0;i<16;i++){const a=i*TAU/16;m.rod([.07,.74+.31*sin(a),.31*cos(a)],[.07,.74+.42*sin(a),.42*cos(a)],.022,0,gilt,METAL,5)}
}
function mast(m,r,p,h,yards){
 m.tube([p,shift(p,.02,h*.5,0),shift(p,.05,h,0)],[.15,.12,.05],spar[0],WOOD,12,true);
 for(const t of [.06,.3,.33,.62,.65])m.lathe(shift(p,.03*t,h*t,0),[[0,.16-.08*t],[.05,.175-.08*t],[.1,.16-.08*t]],t>.3&&t<.34?brass:gilt,METAL,12);
 for(const [y,w,yaw] of yards){const P=local(shift(p,.05*y/h,y,.12),yaw);m.tube([P(-w,-.02),P(-w*.5,.02),P(0,.04),P(w*.5,.02),P(w,-.02)],[.025,.055,.07,.055,.025],spar[1],WOOD,8,true);for(const s of [-1,1])m.oval(P(s*w,-.02),[.05,.05,.05],gilt,METAL,8,5)}
 dome(m,shift(p,.05,h-.02,0),.2,{kind:'blue',drum:.16,lit:ghost});
}
// Old canvas: pale, patched, and eaten away along the foot.
function sail(m,p,yaw,top,foot,h,seed,crest=false){
 const P=local(p,yaw),belly=(u,v)=>.55*sin(PI*Math.min(1,v*.92+.04))*(.55+.45*sin(PI*u));
 const at=(u,v)=>P((u-.5)*2*mix(top,foot,v),-h*v+.12*h*v*v*(1-(2*u-1)**2),.05+belly(u,v)+.05*sin(u*15+v*4+seed)*v);
 sheet(m,at,(u,v)=>{
  const n=drift(u*7+seed,v*5+seed*2),fray=.17+.16*drift(u*13+seed,3);
  if(v>1-fray*(.5+.9*n)||n>.755&&v>.25||Math.abs(u-.5)>.5-.05*drift(v*14+seed,7)*v)return [null,CLOTH];
  if(crest){const x=(u-.5)*2,y=(.36-v)*2.4,d=Math.hypot(x,y);
   // The cross of the river church in gold on a red sun.
   const c=Math.abs(x)<.045&&Math.abs(y)<.43||Math.abs(y-.3)<.035&&Math.abs(x)<.12||Math.abs(y-.14)<.04&&Math.abs(x)<.27||Math.abs(y+.17+x*.4)<.04&&Math.abs(x)<.17,a=Math.atan2(y,x);
   if(c||d>.5&&d<.56)return [gilt,METAL];if(d<.5)return ['a3251d',CLOTH];if(d<.6+.13*Math.abs(((a/TAU*20)%1+1)%1-.5)*2&&d>.59)return [gold,METAL]}
  if(Math.abs(u-.5)>.43||v<.055)return [tint('a3251d',.85+.3*n),CLOTH];if(Math.abs(u-.5)>.405||v<.085)return [gold,METAL];
  const seam=Math.abs((u*6)%1-.5)>.46||Math.abs((v*4)%1-.5)>.47;
  return [tint(seam?'8fb0aa':n>.6?'b9d6c8':'d3e6d6',.84+.3*n),CLOTH];
 },64,60,CLOTH,true);
 for(const v of [.02])for(let i=0;i<9;i++)m.ring(at((i+.5)/9,v),.03,.045,gilt,METAL,8,'xy');
}
function greenLamp(m,p,k){
 m.lathe(p,[[0,.05*k],[.05*k,.16*k],[.1*k,.13*k]],gilt,METAL,8);m.lathe(shift(p,0,.1*k,0),[[0,.11*k],[.16*k,.16*k],[.32*k,.12*k]],i=>i?ghost:pale,GLOW,8);
 for(let i=0;i<8;i++){const a=i*TAU/8;m.tube([arc(p,a,.13*k,.1*k),arc(p,a,.18*k,.26*k),arc(p,a,.13*k,.42*k)],.014*k,gold,METAL,4)}
 dome(m,shift(p,0,.42*k,0),.15*k,{kind:'gold',drum:0});
}
export function scenery(ctx){
 const {board:b,r,make,landmark,updates}=ctx;
 const solid=q=>{const c=b.solids.find(c=>c.id===q);return [c.x,c.y,c.z]};
 make('The hull',zero,m=>hull(m,r));
 const lady=landmark('The figurehead',[-7.28,2.28,mid],m=>queen(m,r));lady?.rotation?.set(0,-.12,.22);
 const D=solid('D1'),G=solid('E1'),K=shift(solid('K1'),-.2,0,-.2);
 make('The masts',zero,m=>{
  mast(m,r,G,5.4,[[4.85,1.15,-.42],[3.45,1.6,-.42]]);mast(m,r,K,3.1,[[2.55,1.0,-.55]]);
  // The foremast has snapped. Its splinters still stand.
  m.lathe(D,[[0,.17],[.8,.15],[.95,.13]],spar[0],WOOD,10);for(let i=0;i<8;i++){const a=i*TAU/8;m.rod(arc(D,a,.09,.9),arc(D,a+.2,.12,r(1.1,1.45)),.04,0,planks[i%3],WOOD,4)}m.lathe(shift(D,0,.3,0),[[0,.17],[.05,.185],[.1,.17]],gilt,METAL,12);
  for(const [p,h,w] of [[G,3.4,1.0],[K,2.4,.8]]){
   const top=shift(p,.03,h,-.05),foot=i=>{const x=p[0]+(i/4-.5)*w*1.6;return [x,sheer(x)+.45,mid-beam(x)+.02]};
   for(let i=0;i<5;i++)strut(m,top,foot(i),.012,'a39a80',WOOD,4);
   for(let j=1;j<9;j++)strut(m,lerp(top,foot(0),.2+j*.09),lerp(top,foot(4),.2+j*.09),.008,'a39a80',WOOD,3);
  }
  const tip=shift(G,.05,5.3,0);for(const q of [shift(K,.05,3.0,0),[-8.2,3.6,mid]])m.tube(Array.from({length:9},(_,i)=>shift(lerp(tip,q,i/8),0,-.35*sin(PI*i/8),0)),.012,'a39a80',WOOD,4);
 });
 const canvas=(name,draw)=>{const o=make(name,zero,draw);updates.push((t,s,view)=>{o.visible=fronted(view)});return o};
 canvas('The mainsail',m=>sail(m,shift(G,.03,3.42,.14),-.42,1.5,1.72,1.95,3,true));
 canvas('The topsail',m=>sail(m,shift(G,.04,4.82,.14),-.42,1.05,1.48,1.32,11));
 canvas('The mizzen',m=>sail(m,shift(K,.04,2.52,.14),-.55,.88,1.05,1.3,19));
 octopus(ctx,{mast:G,far:K});
 fog(ctx,'9fd0d8',.34);
 make('Ship’s lights',zero,m=>{
  for(const [z,k] of [[mid-1.5,1.1],[mid,1.5],[mid+1.5,1.1]]){m.tube([[5.95,level(7)+.35,z],[6.25,level(7)+.62,z],[6.2,level(7)+.95,z]],.035,gold,METAL,6);greenLamp(m,[6.2,level(7)+.95,z],k)}
  greenLamp(m,shift(G,-.42,1.15,.28),.7);strut(m,shift(G,0,1.6,0),shift(G,-.42,1.56,.28),.02,gold);
  // Ghost light stains the water round the reef.
  for(const [x,z] of [[-5.9,-.2],[-3.4,.05],[3.05,-.1],[-5.7,2.8]])for(let i=0;i<2;i++)m.ring([x,.034+.002*i,z],.2+.17*i,.22+.17*i,'4fae98',GLOW,22);
 });
 // The crew built her chapel on the stern. The captain keeps the wheel below it.
 {const o=make('The deck chapel',shift(solid('L1'),.12,0,-.12),m=>church(m,r,{w:1.15,d:.8,h:.95,size:.27}));updates.push((t,s,view)=>{o.visible=fronted(view)})}
 const L=shift(solid('K1'),.42,0,.2);
 make('The wheel',shift(L,-.36,0,.12),m=>{
  m.lathe(zero,[[0,.16],[.06,.17],[.12,.08],[.5,.07],[.56,.1]],i=>i%2?gold:spar[1],WOOD,8);const c=[-.06,.72,0],R=(a,q)=>shift(c,0,q*sin(a),q*cos(a));
  for(let i=0;i<8;i++){const a=i*TAU/8;m.rod(R(a,.05),R(a,.42),.022,.018,planks[2],WOOD,6);m.oval(R(a,.44),[.03,.03,.03],gilt,METAL,6,4)}
  m.tube(Array.from({length:25},(_,i)=>R(i*TAU/24,.3)),.032,gold,METAL,6);m.oval(c,[.05,.07,.07],gilt,METAL,10,6);
 });
 const captain=make('The captain',shift(L,.12,.06,.05),m=>{
  m.lathe(zero,[[0,.05],[.12,.24],[.35,.22],[.7,.17],[.95,.21],[1.12,.17],[1.2,.07]],i=>i<2?'3f9f8c':'7fe6c6',GLOW,12,0,.3,(q,a,i,j)=>j<2?shift(q,.05*sin(a*3),.05*sin(a*4),0):q);
  m.oval([0,1.33,0],[.12,.14,.12],pale,GLOW,12,8);for(const s of [-1,1]){m.oval([-.1,1.35,s*.05],[.02,.03,.025],'0d2a34',GLAZE,7,4);m.tube([[0,1.06,s*.18],[-.2,.9,s*.26],[-.44,.8,s*.16]],[.06,.05,.035],'7fe6c6',GLOW,7,true)}
  m.panel([[-.3,1.44,.02],[.3,1.44,.02],[.22,1.56,.02],[0,1.68,.02],[-.22,1.56,.02]],'1d4a56',ENAMEL,.05,gilt);m.lathe([0,1.42,0],[[0,.2],[.03,.21],[.12,.12],[.18,.02]],'1d4a56',ENAMEL,12);m.oval([-.02,1.56,.05],[.035,.04,.02],gilt,METAL,8,5);
 });
 updates.push((t,s,v,still)=>{captain.position.y=L[1]+.08+(still?0:.05*sin(t*1.1));captain.rotation.y=still?.2:.2+.12*sin(t*.5)});
 make('Reef and spoils',zero,m=>{
  // The watch bell hangs from the stump of the foremast.
  strut(m,shift(D,0,.85,0),shift(D,.42,.95,.18),.035,gold,METAL,6);bell(m,shift(D,.42,.9,.18),.62);
  const c=solid('D6');
  // A chest burst when the side gave way.
  const C=local(shift(c,.0,.02,.05),.45);
  m.box(C(0,.17,0),[.62,.32,.4],'6a4534',WOOD,.45);for(const x of [-.27,0,.27])m.box(C(x,.17,0),[.06,.34,.42],gold,METAL,.45);m.box(C(0,.34,0),[.66,.04,.44],gilt,METAL,.45);
  for(let i=0;i<7;i++){const a=PI*i/7,q=PI*(i+1)/7,R=.22,o=[0,.42,-.3];const F=(a,x)=>C(x,o[1]+R*sin(a)*.9+.08,o[2]+R*cos(a)*.7);m.quad(F(a,-.31),F(a,.31),F(q,.31),F(q,-.31),i%3===1?gold:'6a4534',i%3===1?METAL:WOOD)}
  for(let i=0;i<46;i++){const a=r(0,TAU),q=r()**.6*.24,p=C(q*1.1*cos(a),.36+.12*(1-q/.24)+r(0,.03),q*.7*sin(a));m.rod(p,shift(p,.004,.014,.004),.042,.042,i%4?gilt:gold,METAL,9)}
  for(let i=0;i<20;i++){const p=[c[0]+r(-.42,.42),c[1]+.012,c[2]+r(.18,.46)];m.rod(p,shift(p,.003,.013,.002),.04,.04,i%3?gilt:gold,METAL,9)}
  m.oval(C(.1,.5,.05),[.06,.05,.06],'e0407a',GLOW,8,5);m.oval(C(-.14,.47,.08),[.045,.045,.045],ghost,GLOW,8,5);
  // The anchor, and the chain that no longer holds her.
  const k=solid('K8'),A=local(shift(k,.02,.03,.02),-.35),top=A(.1,1.12,-.1);
  m.tube([A(-.04,.1,0),A(.03,.6,-.05),top],[.075,.062,.05],gold,METAL,10,true);m.tube(Array.from({length:11},(_,i)=>{const a=mix(-1.25,1.25,i/10);return A(-.04+.5*sin(a),.58-.52*cos(a),0)}),Array.from({length:11},(_,i)=>mix(.03,.075,1-Math.abs(i-5)/5)),gilt,METAL,8,true);
  for(const s of [-1,1]){const q=A(-.04+s*.48,.42,0);m.fan([shift(q,-.14,.02,.05),shift(q,.14,.02,.05),shift(q,s*.04,.24,.03)],gilt,METAL);m.fan([shift(q,.14,.02,.04),shift(q,-.14,.02,.04),shift(q,s*.04,.24,.02)],gold,METAL)}
  m.rod(A(-.24,.93,-.09),A(.4,.93,-.09),.05,.05,spar[1],WOOD,8);m.ring(shift(top,0,.09,0),.07,.115,gilt,METAL,18,'xy');chain(m,shift(top,0,.14,0),[2.7,1.0,-.62],.035,'b98a45');
  for(let i=0;i<4;i++){coral(m,r,shift(c,r(-.4,-.2),0,r(-.4,.2)),r(.28,.4),r.pick(['c4607a','8a6ab0']));coral(m,r,shift(k,r(.22,.42),0,r(-.3,.4)),r(.25,.4),r.pick(['d98a5a','c4607a']))}
  for(const [x,z] of [[-6.4,1.2],[-6.3,3.1],[-4.6,4.5],[1.1,4.9],[5.3,4.2],[6.4,2.7],[2.9,-.2],[-.9,4.4]]){slab(m,r,[x,r(.1,.25),z],r(.45,.8),r(.4,.6),.5,r.pick(look.ground.rock),r(0,3),.14);for(let i=0;i<7;i++)tuft(m,r,[x+r(-.25,.25),.16,z+r(-.2,.2)],r(.12,.3),r.pick(look.ground.blades));if(z>2)coral(m,r,[x+.3,.02,z+.1],.4,r.pick(['c4607a','d98a5a','8a6ab0']))}
 });
 motes(ctx,'Soul',12,[-5,1.3,-5,5.5,3.6,2],m=>{m.oval(zero,[.04,.055,.04],pale,GLOW,8,5);m.lathe([0,-.16,0],[[0,.003],[.14,.055],[.2,.07]],'4fc9a4',GLOW,7)},(o,p,a,q,t)=>{const u=t*(.2+.16*a)+q*20;o.position.set(p[0]+.8*sin(u),p[1]+.25*sin(u*1.9),p[2]+.6*cos(u*.8));o.scale.setScalar(.75+.35*sin(u*3))});
}
