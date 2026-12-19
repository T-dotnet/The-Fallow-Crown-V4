import {group,PI,TAU,sin,cos,mix,clamp,smooth,shift,add,mul,tint,lerp,unit,
  METAL,GLOW,ENAMEL,FUR,HORN} from '../shrine/forge.mjs';
import {piece,basis,sweep,cabochon,foil,sides,mantle,fire,sun,night,gold,light,brass,ink,lapis} from './phoenix-gold.mjs';
import {plume} from './phoenix-plume.mjs';

const N=[0,0,1];
const mask='321027',ivory='ffe9a0',teal='0d777c';

// Each cross-section descends from the culmen to a shearing edge.
// The final three stations curl back over the tip of the lower beak.
function bill(m){
 const profile=[[.203,-.133,.246,.226],[.37,-.144,.257,.317],[.486,-.147,.223,.314],
  [.602,-.153,.182,.267],[.706,-.161,.151,.217],[.797,-.192,.104,.167],
  [.855,-.244,.067,.125],[.868,-.293,.043,.068],[.853,-.347,.021,.043],[.813,-.392,.006,.012]];
 const rows=profile.map(([z,y,w,h])=>{
  const pt=(k,v)=>[k*w*.818,-.019+.82*(y+v*h),.267+(z-.267)*.802];
  return [pt(-1,.072),pt(-.949,.386),pt(-.714,.712),pt(-.348,.921),pt(0,1),pt(.348,.921),pt(.714,.712),
   pt(.949,.386),pt(1,.072),pt(.958,0),pt(.28,.036),pt(-.28,.036),pt(-.958,0)];
 });
 for(let i=1;i<rows.length;i++){
  const c=i===1?'c44a17':i<4?'f09320':i<6?'de7c1d':i===6?'854427':'2c1926';
  m.join(rows[i-1],rows[i],k=>k===8||k===12?gold:k>8?'3a1220':tint(c,.858+.346*sin(PI*k/7)),i<7?HORN:ENAMEL);
 }
 m.fan(rows.at(-1),ink,HORN);
 m.tube(rows.slice(1,-2).map(row=>row[4]),[.018,.02,.018,.015,.012,.008,.005],light,METAL,5);
 for(const s of sides){
  const n=unit([s,.31,.268]),offset=basis(n),p=[s*.163,-.036,.486];
  const ring=(r,h)=>Array.from({length:10},(_,i)=>{
   const t=TAU*i/10;
   return offset(p,s*.049*r*cos(t),r*(.023*sin(t)+.011*cos(t)),h);
  });
  const outer=ring(1.28,-.019),lip=ring(1,.003),hole=ring(.743,.001);
  m.join(outer,lip,light,HORN);m.join(lip,hole,brass,HORN);
  m.fan(hole,'251021',FUR,offset(p,0,0,.002));
  m.tube(rows.slice(0,7).map(row=>row[s<0?0:8]),[.014,.017,.014,.011,.009,.007,.003],gold,METAL,5);
 }
}

function lowerBill(m){
 const outline=[[0,0,.211,.108],[.133,-.003,.216,.138],[.241,-.014,.195,.127],
  [.376,-.011,.14,.102],[.486,-.017,.091,.064],[.582,-.035,.023,.035]];
 const rows=outline.map(([z,y,w,h])=>Array.from({length:11},(_,j)=>{
  const t=j*PI/10;
  return [w*cos(t),y-h*sin(t),z];
 }));
 for(let i=1;i<rows.length;i++){
  m.join(rows[i-1],rows[i],j=>j===10?'471027':j<1||j>8?gold:i===5?'471720':'aa421a',HORN);
 }
 m.fan(rows.at(-1),'602320',HORN);
 m.oval([0,-.025,.227],[.127,.037,.176],'991a30',FUR,10,4);
 for(const j of [0,10])m.tube(rows.map(r=>r[j]),[.014,.013,.011,.01,.009,.004],light,METAL,5);
}

const eyePoint=s=>[.319*s,.083,.37],eyeNormal=s=>unit([.682*s,.162,.724]);
function face(m){
 m.lathe([0,0,0],[[-.423,.172,.202,0,-.088],[-.327,.354,.359,0,-.056],
  [-.191,.465,.455,0,-.018],[.034,.502,.487],[.185,.491,.444,0,-.012],
  [.312,.414,.361,0,-.043],[.414,.279,.222,0,-.072],[.461,.096,.102,0,-.128]],
  (j,i)=>tint(['7d1221','a52019','bd231a','b3241e','c12417','de3820','ea4a1b'][j],i%3?1:.929),FUR,20,0,.73);
 for(const s of sides){
  // Scalloped cheek ruff. The lapis tear starts at the outer canthus.
  for(let i=0;i<7;i++){
   const u=i/6;
   const a=[s*(.301+.123*u),-.116+.324*u,.284-.29*u];
   const b=[s*(.537+.202*u),-.558+.742*u,-.224-.469*u];
   plume(m,a,b,.121,[.836*s,.022,.55],{...(i<3?sun:fire),detail:1,shaft:true,seed:i,bend:[s*.085,-.014,.054]});
  }
  for(let i=0;i<4;i++){
   const u=i/3;
   const a=[s*(.244+.123*u),-.064+.151*u,.37-.057*u];
   const b=[s*(.491+.157*u),-.393+.365*u,-.022-.39*u];
   plume(m,a,b,.097,[.72*s,.11,.683],{...(i<2?night:mantle),detail:1,shaft:i%2===0,bend:[s*.084,-.033,.041],seed:i});
  }
  const p=eyePoint(s),N=eyeNormal(s),pt=basis(N);
  const eye=(x,y,h)=>pt(p,s*x,y+.207*x,h-.972*(x*x+y*y));
  const band=(w,h,d)=>Array.from({length:18},(_,i)=>{
   const t=TAU*i/18;
   return eye(w*cos(t),h*sin(t)*(.334+.666*Math.abs(sin(t))),d);
  });
  const a=band(.251,.132,-.031),b=band(.217,.102,.019),c=band(.171,.077,.038);
  m.join(a,b,i=>i<9?'8d1d11':gold,HORN);m.join(b,c,mask,ENAMEL);m.fan(c,ink,ENAMEL,eye(0,0,.044));
  const arch=[[-.186,-.008,.011],[-.131,.052,.027],[-.036,.087,.034],[.086,.078,.031],[.184,.039,.025],[.292,.095,.004]];
  const rim=arch.map(([x,y])=>eye(x,y,.057));
  m.tube(rim,arch.map(r=>r[2]),'b72b13',FUR,8,true);
  m.tube(arch.map(([x,y])=>eye(x,y-.006,.082)),[.007,.015,.017,.017,.01,.002],light,METAL,6,true);
  m.tube([eye(-.154,-.016,.042),eye(-.076,-.068,.047),eye(.023,-.081,.045),eye(.164,-.013,.032)],
   [.005,.014,.017,.005],'ff971d',METAL,5);
  plume(m,[s*.376,.218,.251],[s*.74,.439,-.371],.129,[s*.51,.5,.7],{...fire,detail:1,shaft:true,bend:[s*.077,.021,.109]});
  const brow=[.214*s,.206,.37];
  foil(m,brow,[.581*s,.439,-.075],.062,[s*.68,.53,.59],gold);
 }
 for(let i=-5;i<=5;i++){
  const a=.21*i;
  plume(m,[.385*sin(a),.274,-.357*cos(a)],[.519*sin(a),-.237-.132*cos(a),-.577*cos(a)],.116,
   [sin(a),.033,-cos(a)],{...(i%2?mantle:fire),shaft:true,bend:[.052*sin(a),-.045,-.073*cos(a)],seed:i});
 }
 bill(m);
 // A gold bridge with turquoise drops above the cere.
 for(const s of sides){
  const p=[[0,.134,.47],[.108*s,.237,.42],[.221*s,.315,.286],[.341*s,.347,.142],[.432*s,.286,-.031]];
  m.tube(p,[.028,.039,.046,.043,.018],brass,METAL,7);
  m.tube(p.map(q=>shift(q,0,.019,.018)),[.014,.026,.024,.019,.009],light,METAL,6);
  cabochon(m,[s*.198,.321,.326],[s*.378,.657,.655],.039,.056,teal);
 }
 foil(m,[0,.078,.526],[0,.421,.286],.087,[0,.573,.82],gold);
 cabochon(m,[0,.251,.419],[0,.604,.79],.072,.093,'16c6bd');
}

function eyes(m){
 for(const s of sides){
  const p=eyePoint(s);p[1]=0;
  const pt=basis(eyeNormal(s));
  const ring=(r,w,h,fold)=>Array.from({length:16},(_,j)=>{
   const a=j*TAU/16;
   const x=r*w*cos(a),y=r*sin(a)*(1-fold+fold*Math.abs(sin(a)));
   return pt(p,x-s*.012,y+.21*x*s-.009,h-x*x*.58);
  });
  const rim=ring(.075,1.955,.042,.757),iris=ring(.063,1.627,.064,.44),pupil=ring(.046,.794,.078,.09);
  m.join(rim,iris,'df941f',METAL);
  m.join(iris,pupil,i=>i%7===0?'c5ffff':i<8?'0accb0':'5ee5fc',GLOW);
  m.fan(pupil,'0c0b1c',ENAMEL,pt(p,-s*.012,-.009,.084));
  m.oval(pt(p,-s*.019-.019,.014,.085),[.014,.016,.013],'fffee9',GLOW,6,3);
  m.oval(pt(p,-s*.019+.021,-.029,.083),[.006,.006,.006],'b9ffff',GLOW,5,3);
 }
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
 piece(skull,paint,'Falcon mask',face);
 const jaw=piece(skull,paint,'Lower beak',lowerBill,[0,-.14,.245]);
 jaw.scale.set(.818,.82,.802);
 const gaze=piece(skull,paint,'Sun eyes',eyes,[0,.083,0]);
 const crown=piece(skull,paint,'Flame diadem',diadem,[0,.278,-.061]);
 const halo=piece(skull,paint,'Sun wheel',nimbus,[0,.018,-.605]);
 return {neck,skull,move(t,{flight,dive,hit,fall,cry,phase,cycle,beat},pitch){
  const roar=clamp(cry+.25*hit),vigil=sin(t*.794)*.094;
  const track=flight*beat*sin(cycle-.42);
  neck.rotation.set(.065*flight+.127*dive-.176*hit-.112*roar+.712*fall+.017*sin(t*1.61),vigil*.511,hit*.074);
  skull.rotation.set(-pitch*.84-neck.rotation.x+.063+.122*dive-.288*roar+.469*fall-.027*track,vigil*(1-dive)+.034*sin(t*1.64),-.046*cos(.99*t)-.19*fall+.063*track,'YXZ');
  jaw.rotation.x=.019+.018*(.5+.5*sin(t*2.12))+.516*roar+.059*hit;
  const flash=t%4.39;
  const blink=smooth(3.719,3.781,flash)*(1-smooth(3.817,3.968,flash));
  gaze.scale.y=Math.max(.018,(1-.964*blink)*(1-.61*hit)*(1-fall));
  gaze.visible=fall<.91;
  crown.rotation.x=-.032+sin(t*1.7)*.029-.114*flight-.083*dive+.112*cry-.272*fall;
  crown.rotation.z=.048*sin(t*1.13+track)+.158*hit-.072*track;
  const pulse=1.049+.01*cos(t*2.11)+.041*phase+.063*cry;
  halo.scale.setScalar(pulse*(1-.227*fall));
  halo.rotation.x=-skull.rotation.x*.166;halo.rotation.z=.056*sin(t*.631)+phase*PI/12;
  halo.visible=fall<.827;
 }};
}
