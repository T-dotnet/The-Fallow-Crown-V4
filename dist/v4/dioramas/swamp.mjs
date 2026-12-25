// A hut on hen's legs above stepped pools, and the cypress that keeps it.
import {Forge,PI,TAU,sin,cos,zero,arc,shift,mix,tint,STONE,METAL,WOOD,GLOW,GLAZE,CLOTH,gold,gilt,brass} from '../../shrine/forge.mjs';
import {star,strut,stamp,lily,rush,lantern,arch,slab,chain} from '../../shrine/road-craft.mjs';
import {ENAMEL} from '../../shrine/materials.mjs';
import {aperture,ridge} from '../../shrine/winter-trim.mjs';
import {limb,spray,foliage} from './foliage.mjs';
import {fog} from './works.mjs';
import {dome,ogee,medal,icon,lampada,candles,wayside,belfry,standard} from './holy.mjs';

const logs=['6d4535','7f5440','5c3a31','8e6248','74503f'],roof=['1b4a41','276353','357560','4b8060','2d5a3e','6f7a3c'],bone=['e6d8b2','d2bf95','f2e7c6'];
export const look={
 name:'Grandmother’s Island',crest:[[-5.9,5.2,-2.6],[-2.4,5.5,-2.6],[2,6.9,-4.6]],
 light:{act:'Grandmother’s Island',kind:'rimeway',dusk:.2,mist:.036,horizon:'35604f',sunrise:'d9c078',sky:'28524a',deep:'14301c',shoal:'5a7a34',skyDistance:11.4,
  stone:['8a8f86','9da298','7c857f','aaa99a'],wall:['3b4744','4a5650','2f3b3c','59625a'],lacquer:'1f5b4c',leaf:'d9f0a8',glow:'b8ff9a',metal:'b0843c',flame:[2,3.1,-3.2]},
 ground:{beds:['4a4030','5b4e38','3a3a2c','6a5d42','454a30'],drape,rock:['55626b','65717a','4b5863','72808a','5d6b6c'],flag:['6a7c80','7b8c8f','60737a','87979a'],soil:['4a3a32','56453a'],
  turf:['4b5d34','5a6b3b','42542f','66733f'],blades:['6f8a45','8a9c50','54743f','a3a95c','46653a'],wear:['c9a653','a7793a','d8c27a'],enamel:'1f6658',
  rough(m,r,p){for(const s of [-1,1])rush(m,r,shift(p,s*.33,0,-.28),.62,9,true)}},
 leaves:{leafDark:'0f3336',leafShade:'22685a',leafBody:'7fb283',leafLight:'eef0ae',leafTurn:'e08a35',barkDark:'1b1a30',barkBody:'65505a',barkLight:'e0b078'}
};
// Roots and moss hang down the peat.
function drape(m,r,P,drop,wet){
 for(let i=0;i<3;i++){const x=r(-.42,.42),l=drop*r(.5,1.05);m.tube([P(x,-.04,.5),P(x+r(-.05,.05),-l*.45,.6),P(x+r(-.1,.1),-l,.55)],[.03,.02,.004],r.pick(['3a2a24','54402f']),WOOD,5)}
 for(let i=0;i<9;i++){const x=r(-.48,.48),l=Math.min(drop,r(.16,.62)),w=r(.03,.06),c=r.pick(['7f9a48','5f7f3e','99aa54']);m.quad(P(x-w,.0,.55),P(x+w,.0,.55),P(x+w*.6,-l*.7,.6),P(x-w*.6,-l*.7,.59),c,GLAZE);m.tri(P(x-w*.6,-l*.7,.59),P(x+w*.6,-l*.7,.6),P(x,-l,.57),tint(c,.75),GLAZE)}
}
function cypress(m,r,seat,k,{lean=.5,spread=1,limbs=9}={}){
 const P=(x,y,z)=>shift(seat,x*k,y*k,z*k),h=4.1;
 const trunk=limb(m,[P(0,-.3,0),P(.02,.25,0),P(.12*lean,.9,.04),P(-.2*lean,1.7,-.05),P(.16*lean,2.5,.03),P(.5*lean,3.3,-.08),P(.62*lean,h,0)],[.44,.36,.24,.2,.17,.12,.05].map(w=>w*k),.12,3);
 for(let i=0;i<9;i++){
  // Buttress roots, and the knees that come up out of the mud beside them.
  const a=i*TAU/9+r(-.14,.14),e=r(.62,1.02)*k;
  limb(m,[shift(seat,.05*sin(a),r(.5,.95)*k,.05*cos(a)),arc(seat,a,.27*k,.34*k),arc(seat,a+.1,.5*k,.07),arc(seat,a+.05,e,-.05),arc(seat,a,e*1.12,-.4)],[.15*k,.14*k,.1*k,.06*k,.02],.08,2);
 }
 for(let i=0;i<limbs;i++){
  const t=mix(.4,.97,i/(limbs-1)),q=trunk(t),a=i*2.4+.5,out=r(1.05,1.75)*k*spread*(1.12-.55*t),up=r(.15,.6)*k;
  const path=[q,arc(q,a,out*.33,up*.55),arc(q,a+.22,out*.68,up*.9),arc(q,a+.1,out,up*r(.75,1.2))],at=limb(m,path,[.1*k*(1.25-t*.6),.07*k,.042*k,.012],.05,2);
  for(let j=0;j<15;j++){
   const u=mix(.2,1,j/14),b=a+r(-1.5,1.5);
   // Flat fans of needles above, and long grey moss below.
   spray(m,r,at(u),b,{reach:r(.34,.7)*k,hang:r(.02,.2)*k,lift:.2*k,leaves:13,size:.05*k,long:.29*k,tone:r(.85,1.2),turned:.07});
   if(j%4!==3)spray(m,r,shift(at(u),0,-.02),b,{reach:r(.05,.16)*k,hang:r(.55,1.35)*k,lift:.03,leaves:18,size:.036*k,long:.28*k,tone:r(.6,.95),turned:.04});
  }
 }
 for(let j=0;j<9;j++)spray(m,r,trunk(r(.9,1)),j*TAU/9,{reach:r(.3,.6)*k,hang:.1*k,lift:.32*k,leaves:12,size:.04*k,long:.27*k,tone:1.2,turned:.05});
}
function leg(m,r,p,s){
 const P=(x,y,z)=>shift(p,x*s,y,z),scale='d0912f';
 m.oval(P(0,.62,-.03),[.2,.27,.23],'8c4b2c',CLOTH,10,6);
 for(let j=0;j<4;j++)for(let i=0;i<11;i++){const a=i*TAU/11+j*.3,q=arc(P(0,.84-j*.14,-.03),a,.16+.02*j),t=arc(q,a,.06,-.2);m.tri(shift(arc(q,a+PI/2,.06),0,0),shift(arc(q,a-PI/2,.06),0,0),t,r.pick(['a8552d','c9743a','6e3a28','e09a4c']),CLOTH)}
 m.tube([P(0,.46,-.04),P(.02,.3,-.12),P(.01,.13,0),P(0,.03,.04)],[.085,.06,.055,.075],scale,METAL,9,true);
 for(let i=0;i<4;i++)m.ring(P(.005,.13+i*.055,-.02-i*.02),.045,.078,i%2?gilt:brass,METAL,9);
 for(const [a,l] of [[-.55,.4],[0,.48],[.55,.4],[PI,.24]]){
  const at=(d,y)=>arc(P(0,0,.04),a,d,y);m.tube([at(0,.06),at(l*.45,.085),at(l*.85,.045)],[.06,.045,.036],scale,METAL,7,true);m.rod(at(l*.85,.05),at(l*1.18,-.005),.032,0,'3a2a2c',METAL,6);
 }
}
function hut(m,r,p){
 const P=(x,y=0,z=0)=>shift(p,x,y,z),w=2.1,d=1.5,f=.78,H=1.02;
 for(const s of [-1,1]){const l=new Forge();leg(l,r,zero,s);m.stamp(l,P(s*.6,-.5,.24),0,1.5)}
 m.box(P(0,f-.03,0),[w+.3,.13,d+.34],'4b2f2b',WOOD);
 for(const [y,e,c] of [[f+.045,.16,gold],[f-.1,.13,brass]])m.box(P(0,y,0),[w+.3+e*.2,.03,d+.34+e*.2],c,METAL);
 for(let j=0;j<6;j++){
  const y=f+.13+j*H/6,c=r.pick(logs);
  for(const s of [-1,1]){m.rod(P(-w/2-.14,y,s*d/2),P(w/2+.14,y,s*d/2),.088,.088,r.pick(logs),WOOD,10);m.rod(P(s*w/2,y+.05,-d/2-.12),P(s*w/2,y+.05,d/2+.12),.086,.086,c,WOOD,10)}
 }
 // The door and two windows, each in a carved and gilded surround.
 aperture(m,r,P(0,f+.08,d/2+.1),.46,.86,'ffac28',bone);
 for(const s of [-1,1]){
  const q=P(s*.68,f+.3,d/2+.1);aperture(m,r,q,.28,.46,'ffac28',bone);
  for(const e of [-1,1])m.panel([shift(q,e*.19,.02,.01),shift(q,e*.33,.02,.01),shift(q,e*.31,.4,.01),shift(q,e*.19,.36,.01)],'1f6e62',ENAMEL,.03,gold);
  star(m,shift(q,0,.62,.04),.09,gilt,8);
 }
 m.box(P(0,f+.03,d/2+.3),[.8,.06,.34],r.pick(logs),WOOD);
 for(const s of [-1,1])lampada(m,P(s*.3,f+1.0,d/2+.36),.62);
 for(const s of [-1,1]){m.rod(P(s*.42,f+.05,d/2+.42),P(s*.42,f+.98,d/2+.42),.035,.03,gold,METAL,8);lantern(m,P(s*.94,f+.52,d/2+.36),.42,true,'2f7d6a');strut(m,P(s*.94,f+1.1,d/2+.08),P(s*.94,f+1.06,d/2+.38),.02,gold)}
 // Steep tiled roof with the gable to the front.
 const e=f+H+.1,rise=.98,half=(w+.62)/2;
 stamp(m,P(0,e,.02),PI/2,1,g=>ridge(g,r,zero,d+.74,w+.62,rise,roof,false));
 const G=(x,y,z=d/2+.13)=>P(x,e+y,z);
 m.fan([G(-half+.24,0),G(half-.24,0),G(0,rise-.17)],'153f3d',ENAMEL);
 for(const [k,c,mat] of [[1,gilt,METAL],[.84,'a23a24',ENAMEL],[.7,gold,METAL]])for(const s of [-1,1])m.tube([G(s*(half-.2)*k,.05*(2-k),d/2+.18),G(s*half*.42*k,(rise-.12)*.52*k+.03,d/2+.2),G(0,(rise-.16)*k,d/2+.18)],k===.84?.045:.026,c,mat,6);
 medal(m,G(0,.36,d/2+.21),.21);
 // Barge boards cut like lace, crossed at the peak into two horse heads.
 for(const s of [-1,1]){
  const line=t=>P(s*mix(half+.06,0,t),e+mix(-.09,rise+.02,t),d/2+.42);
  m.tube([line(0),line(.5),line(1.12)],.05,r.pick(bone),STONE,6,true);
  for(let i=0;i<13;i++){const q=line((i+.5)/13);m.fan([shift(q,-.055,-.03,.02),shift(q,.055,-.03,.02),shift(q,.03,-.15,.02),shift(q,0,-.2,.02),shift(q,-.03,-.15,.02)],i%2?gold:bone[1],i%2?METAL:STONE)}
 }
 // Three shingled domes ride the roof, as on the log churches of the north.
 ogee(m,P(0,e+rise-.16,d/2+.4),.5,.46,'8e1f1c');
 dome(m,P(0,e+rise-.12,-.2),.4,{kind:'gold',drum:.36});
 for(const s of [-1,1])dome(m,P(s*.76,e+.24,-.05),.25,{kind:'green',drum:.34});
}
export function scenery(ctx){
 const {art,board:b,root,r,make,landmark,updates}=ctx,trees=foliage(ctx,look.leaves,1.4);
 landmark('The hut on hen’s legs',[2,2,-4.55],m=>hut(m,r,[0,.2,0]));
 fog(ctx,'b9d8a0',.15);
 const solid=q=>{const c=b.solids.find(c=>c.id===q);return [c.x,c.y,c.z]};
 make('The marsh bells',shift(solid('F1'),.15,0,-.1),m=>belfry(m,r,zero,{w:.86,h:1.0,size:.23}));
 standard(ctx,shift(solid('K2'),.1,0,.2),1.4);
 const big=new Forge();cypress(big,r,shift(solid('B4'),.05,-.02,-.1),1,{lean:.8,spread:1.3,limbs:13});
 Object.assign(big.bake(root,trees),{name:'The old cypress'});
 const small=new Forge();cypress(small,r,shift(solid('C1'),.35,-.05,-.1),.66,{lean:-.6,limbs:7});ctx.cutaways.push({o:Object.assign(small.bake(root,trees),{name:'The young cypress'})});
 make('Marsh growth',zero,m=>{
  for(const q of ['B2','C2','D2','B3','C5'])for(let i=0;i<3;i++)rush(m,r,shift(solid(q),r(-.3,.3),0,r(-.3,.3)),r(.5,.8),11,i%2===0);
  wayside(m,r,shift(solid('C5'),.15,0,.05),.9);candles(m,r,shift(solid('J2'),.35,0,.3),8,1.1);candles(m,r,shift(solid('F2'),-.2,0,.35),6,.9);
  for(const [x,z,k] of [[-6.2,1.2,1],[-5.7,1.75,.8],[-6.5,2,.7],[1.9,4.9,1],[2.6,5.05,.8],[-.6,4.6,.9],[-1.1,5,.7],[6.4,2.2,.9],[6.7,1.5,.7],[-3.9,5.05,.8],[5.9,4.1,.8],[.4,2.4,.62],[-1.9,1.05,.55]])lily(m,r,[x,.036,z],k*.62);
  for(const [x,z] of [[-6.6,-.6],[-6.4,.2],[-5.1,4.3],[-4.4,4.75],[.9,4.7],[5.6,3.3],[6.5,-.4],[6.7,.4],[4.6,4.7],[-6.4,-3.4],[-5.9,-4.7],[6.6,-2.6]])rush(m,r,[x,-.02,z],r(.7,1.05),15,r()<.5);
  // Pale toadstools on the bank under the cypress.
  for(const [q,x,z,k] of [['C5',-.25,.3,1],['C5',-.1,.4,.7],['C5',-.38,.18,.6],['B4',.4,.42,.9],['B3',.3,.3,.8]]){const p=shift(solid(q),x,0,z);m.rod(p,shift(p,.01,.17*k,0),.03*k,.022*k,'e8e2c4',STONE,7);m.lathe(shift(p,.01,.15*k,0),[[0,.12*k],[.03*k,.13*k],[.08*k,.09*k],[.11*k,.01]],i=>i?'c8ffb0':'5ea06c',GLOW,10)}
 });
 // Will-o'-the-wisps wander over the deep pools.
 const wisps=Array.from({length:7},(_,i)=>make('Wisp '+i,zero,m=>{m.oval(zero,[.045,.06,.045],'d8ffb8',GLOW,8,5);m.oval([0,.02,0],[.07,.09,.07],'6fd88a',GLOW,8,5)}));
 updates.push((t,s,v,still)=>wisps.forEach((o,i)=>{const a=i*2.4+(still?0:t*.17);o.position.set(-1.1+2.5*cos(a+i)+.5*sin(a*2.3),.55+.22*sin(a*3+i),1.4+1.5*sin(a*1.3+i));o.scale.setScalar(.8+.25*sin(a*7+i))}));
}
