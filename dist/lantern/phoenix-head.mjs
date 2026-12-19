import {group,PI,TAU,sin,cos,clamp,smooth,shift,tint,
  METAL,GLOW,ENAMEL,FUR} from '../shrine/forge.mjs';
import {piece,cabochon,foil,sides,mantle,fire,sun,night,gold,light,brass} from './phoenix-gold.mjs';
import {plume} from './phoenix-plume.mjs';
import {upperBill,lowerBill,jawHinge} from './phoenix-face-bill.mjs';
import {temple,eyeLevel,eyes,openLids,seatedLids} from './phoenix-face-gaze.mjs';

const N=[0,0,1];
const teal='0d777c';
const copper={base:'5d1626',mid:'d93413',tip:'ffaa27'};
const coal={base:'4e1231',mid:'671132',tip:'15142b'};

function face(m){
 m.lathe([0,0,0],[[-.423,.172,.202,0,-.088],[-.327,.354,.359,0,-.056],
  [-.191,.465,.455,0,-.018],[.034,.502,.487],[.185,.491,.444,0,-.012],
  [.312,.414,.361,0,-.043],[.414,.279,.222,0,-.072],[.461,.096,.102,0,-.128]],
  (j,i)=>tint(['7d1221','a52019','bd231a','b3241e','c12417','de3820','ea4a1b'][j],i%3?1:.929),FUR,20,0,.73);
 for(const s of sides){
  // Overlap the long ear coverts with shorter featherlets as they
  // turn from the sides of the skull onto the gold throat.
  for(let i=0;i<7;i++){
   const u=i/6;
   const a=[s*(.294+.097*u),-.152+.336*u,.263-.181*u];
   const b=[s*(.491+.18*u),-.591+.805*u,-.284-.732*u-.061*sin(3*i)];
   plume(m,a,b,.117,[.836*s,.022,.55],{...(i<3?sun:fire),detail:i%2,shaft:true,seed:i,
    bend:[s*.099,-.079,.012],twist:.154*s});
  }
  for(let i=0;i<4;i++){
   const u=i/3;
   const a=[s*(.233+.132*u),-.111+.148*u,.36-.068*u];
   const b=[s*(.46+.203*u),-.438+.439*u,-.176-.606*u];
   plume(m,a,b,.097,[.72*s,.11,.683],{...(i<2?copper:coal),detail:1,shaft:i%2===0,
    bend:[s*.099,-.137,.034],seed:i});
  }
  for(let i=0;i<4;i++){
   const u=i/3;
   const a=[s*(.033+.202*u),-.221+.068*u,.349-.071*u];
   const b=[s*(.089+.312*u),-.608-.082*sin(2.31*u),.132-.337*u];
   plume(m,a,b,.082,[.603*s,.012,.794],{...(i%2?copper:sun),shaft:true,
    bend:[s*.046,-.035,.078],seed:i});
  }
  // Fine malar feathers overlap the seam where the cheek meets the bill.
  for(let i=0;i<3;i++){
   const p=[s*(.188+.029*i),-.122+.034*i,.433-.018*i];
   const q=[s*(.314+.093*i),-.346+.079*i,.293-.122*i];
   plume(m,p,q,.052,[.63*s,.034,.781],{...(i?copper:fire),detail:1,seed:i,
    shaft:i===1?'fc9c28':false,bend:[s*.047,-.037,.037]});
  }
  temple(m,s);
  plume(m,[s*.35,.19,.245],[s*.679,.414,-.791],.104,[s*.51,.5,.7],
   {...fire,detail:1,shaft:true,bend:[s*.117,.039,.057]});
  plume(m,[s*.394,.122,.243],[s*.731,.223,-.926],.079,[s*.759,.287,.594],
   {...mantle,detail:1,shaft:true,bend:[s*.132,.012,.03]});
 }
 for(let i=-5;i<=5;i++){
  const a=.21*i;
  plume(m,[.385*sin(a),.274,-.357*cos(a)],[.519*sin(a),-.237-.132*cos(a),-.577*cos(a)],.116,
   [sin(a),.033,-cos(a)],{...(i%2?mantle:fire),shaft:true,bend:[.052*sin(a),-.045,-.073*cos(a)],seed:i});
 }
 upperBill(m);
 // A gold bridge with turquoise drops above the cere.
 for(const s of sides){
  const p=[[0,.134,.47],[.108*s,.237,.42],[.221*s,.315,.286],[.341*s,.347,.142],[.432*s,.286,-.031]];
  m.tube(p,[.028,.039,.046,.043,.018],brass,METAL,7);
  m.tube(p.map(q=>shift(q,0,.019,.018)),[.014,.026,.024,.019,.009],light,METAL,6);
  cabochon(m,[s*.207,.339,.355],[s*.378,.657,.655],.039,.056,teal);
 }
 foil(m,[0,.143,.562],[0,.421,.286],.087,[0,.573,.82],gold);
 cabochon(m,[0,.295,.471],[0,.604,.79],.061,.083,'16c6bd');
}

function diadem(m){
 for(let i=-3;i<=3;i++){
  const k=Math.abs(i),s=Math.sign(i);
  const a=[i*.078,.022,.078-k*.03],b=[s*(.254*k+.031),.928-k*.238,-1.846+.166*k];
  plume(m,a,b,.135-k*.011,[s*.289,.568,.769],{...(k===2?mantle:fire),detail:2,shaft:true,seed:k,
   bend:[s*.085,.441-k*.048,.046],twist:i*.065});
  const c=[s*(.206*k+.023),1.056-k*.199,-1.121+.146*k];
  plume(m,shift(a,0,0,.062),c,.064,[0,.523,.846],{...sun,shaft:'fff3b5',detail:1,mat:GLOW,bend:[0,.313-k*.034,.092]});
 }
 for(const s of sides)for(let i=0;i<3;i++){
  const a=[s*(.069+.066*i),.056,.176-.082*i];
  const b=[s*(.155+.125*i),.416-.047*i,-.108-.184*i];
  plume(m,a,b,.083,[s*.339,.565,.752],{...night,detail:1,shaft:true,bend:[s*.036,.042,.066]});
  foil(m,shift(a,0,0,.041),shift(b,0,.065,.04),.048,[s*.4,.482,.766],gold);
 }
}

function nimbus(m){
 const rad=(t,r,h=0)=>[sin(t)*r,cos(t)*r,h];
 for(const [r,w,c,mat] of [[.714,.016,gold,METAL],[.742,.009,light,GLOW],[.787,.019,gold,METAL]]){
  const path=Array.from({length:49},(_,i)=>rad(TAU*i/48,r));
  m.tube(path,w,c,mat,5);
 }
 for(let i=0;i<24;i++){
  const t=TAU*i/24;
  const r=i%6===0?1.032:i%2===0?.929:.864;
  foil(m,rad(t,.777),rad(t,r),i%2?.017:.037,N,i%2?gold:light,i%2?METAL:GLOW);
  if(i%3===0)cabochon(m,rad(t,.756,.01),N,.036,.042,i%2?'10c5bd':'da3714',i%2?GLOW:ENAMEL);
  else foil(m,rad(t-.052,.753),rad(t+.052,.753),.032,N,gold);
 }
}

export function head(parent,paint){
 const neck=group(parent,[0,.622,.257]),skull=group(neck,[0,1.316,.365]);
 skull.scale.set(.84,.887,.87);
 neck.name='Neck';skull.name='Head';
 let lidOffset,jawOffset;
 const mask=piece(skull,paint,'Falcon mask',m=>{face(m);lidOffset=openLids(m)});
 const blinkLids=seatedLids(mask,lidOffset);
 const jaw=piece(skull,paint,'Lower beak',m=>{jawOffset=lowerBill(m)},[0,-.137,.233]);
 const openJaw=jawHinge(jaw,jawOffset);
 const gaze=piece(skull,paint,'Sun eyes',eyes,[0,eyeLevel,0]);
 const crown=piece(skull,paint,'Flame diadem',diadem,[0,.278,-.061]);
 const halo=piece(skull,paint,'Sun wheel',nimbus,[0,.018,-.605]);
 return {neck,skull,move(t,{flight,dive,hit,fall,cry,phase,cycle,beat},pitch){
  const roar=clamp(cry+.25*hit),watch=t%7.961;
  const mark=smooth(.841,1.036,watch)*(1-smooth(1.749,2.38,watch));
  const vigil=(sin(t*.794)*.072-.132*mark)*(1-.78*roar);
  const track=flight*beat*sin(cycle-.42);
  neck.rotation.set(.065*flight+.127*dive-.176*hit-.112*roar+.712*fall+.017*sin(t*1.61),vigil*.511,hit*.074);
  skull.rotation.set(-pitch*.84-neck.rotation.x+.063+.122*dive-.288*roar+.469*fall-.027*track,vigil*(1-dive)+.034*sin(t*1.64),-.046*cos(.99*t)-.19*fall+.063*track,'YXZ');
  openJaw(.009+.007*(.5+.5*sin(t*2.12))+.493*roar+.059*hit);
  const flash=t%4.39;
  const blink=smooth(3.719,3.781,flash)*(1-smooth(3.817,3.968,flash));
  const fold=clamp(blink*(1-.899*roar)+.483*hit+smooth(.574,.913,fall)+.161*mark);
  blinkLids(fold);
  gaze.scale.y=1-.976*smooth(.731,.973,fold);
  gaze.position.x=(.002*sin(t*2.37)-.007*mark)*(1-roar);
  gaze.visible=fold<.928;
  crown.rotation.x=-.032+sin(t*1.7)*.029-.114*flight-.083*dive+.112*cry-.272*fall;
  crown.rotation.z=.048*sin(t*1.13+track)+.158*hit-.072*track;
  const pulse=1.049+.01*cos(t*2.11)+.041*phase+.063*cry;
  halo.scale.setScalar(pulse*(1-.227*fall));
  halo.rotation.x=-skull.rotation.x*.166;halo.rotation.z=.056*sin(t*.631)+phase*PI/12;
  halo.visible=fall<.827;
 }};
}
