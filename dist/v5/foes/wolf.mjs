// Rimeway. The long pale cheek, dark saddle and low, full brush carry
// the wolf's portrait into the diorama. The throat stays inside the ruff
// even when the jaw opens and the head turns aside.
import {PI,TAU,sin,cos,rng,lerp,mix,clamp,blend,shift,smooth,zero,
 FUR,HORN,LEATHER,ENAMEL,GLOW} from '../../shrine/forge.mjs';
import {Vector3,Mesh} from '../../shrine/vendor/three.module.min.js';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {figure,sides,line} from '../../lantern/foes-work.mjs';
import {form,lock} from './coat.mjs';
import {direct,remake} from '../../v2/glassfen/foes-craft.mjs';
import {plantedLeg,fitStride} from './stride.mjs';

const ink='0d101b',coal='211c29',gum='672633',ivory='ffedc2',silver='e5eee9';
// The pale stone of the Weir needs a dark silhouette from above.
// Keep the face, bib and socks light against a blue-black winter saddle.
const winter={black:'101527',coat:'223153',light:'536e8b',leg:'bed7df',pale:'fff8e0',eye:'5affed'};
const frost={black:'1d263a',coat:'3b485f',light:'8599ac',leg:'cbd0d1',pale:'fcf0d4',eye:'7ffffd'};
const ash={black:'201f2d',coat:'473642',light:'937462',leg:'c9a47e',pale:'f5d7a1',eye:'ffb129'};
const point=s=>(x,y,z)=>[s*x,y,z];
function cover(m,p,small,random){
 // Withers peak well forward of the barrel, then the belly tucks against
 // the distinctly higher loin. The hindquarters sit below the shoulders.
 form(m,[
  [-.466,.041,-.031,.042],[-.441,.096,-.097,.088],[-.379,.147,-.139,.134],
  [-.316,.175,-.156,.156],[-.256,.179,-.146,.162],[-.189,.161,-.119,.158],
  [-.12,.148,-.122,.158],[-.056,.152,-.142,.171],[.022,.171,-.171,.187],
  [.095,.183,-.205,.212],[.183,.193,-.236,.243],[.258,.187,-.245,.245],
  [.335,.151,-.214,.216],[.395,.101,-.154,.155],[.42,.044,-.071,.09]
 ],(t,q,[x,y,z])=>{
  const h=cos(q)+.07*sin(11*q+6*z)+.16*sin(8*z);
  return blend(blend(p.black,p.light,smooth(.86,-.29,h)),p.pale,smooth(-.25,-.81,h));
 },small?24:38);
 for(const s of sides){
  const P=point(s);
  for(let i=0;i<(small?18:41);i++){
   const t=random(),v=random(.34,1.52),x=(.16+.042*t)*sin(v);
   const z=.25*t-.104,y=(.179+.054*t)*cos(v);
   const tip=P(x+.014,y-.026-random(0,.033),z-random(.09,.16));
   lock(m,P(x*.94,y,z),tip,[s*sin(v),cos(v),0],random(.013,.034),
    v<.96?p.black:p.coat,v<1.34?p.coat:p.light,.014,true);
  }
  // The last few rows of the winter guard coat split into frost tips.
  if(p===winter)for(let i=0;i<(small?6:11);i++){
   const t=i/(small?5:10),z=.151-.46*t;
   const y=.167+.059*(1-t)**4;
   lock(m,P(.021+.018*sin(33*t),y-.023,z),P(.057,y+.046-.025*t,z-.092),
    [s*.29,1,0],.019,p.black,i%3?p.coat:p.light,.016,small);
  }
  // Longer guard hairs soften the join between the flanks and thighs.
  for(let i=0;i<(small?13:27);i++){
   const t=random(),z=-.151-.22*t,x=.097+.053*sin(PI*t);
   const c=i%2?p.black:p.coat;
   lock(m,P(x,.108+random(-.044,.023),z),P(x+.052,.029+random(-.069,.037),z-.104),
    [s,.32,0],random(.015,.03),c,p.light,.015,true);
  }
  for(let i=0;i<9;i++){
   const z=.186-i*.036;
   lock(m,P(.054,-.218+.112*i/9,z),P(.054,-.262+.125*i/9,z-.069),[s*.6,-.82,0],
    .031,p.leg,p.pale,.009,true);
  }
 }
}
function mantle(m,p,small,random){
 // Upright hackles turn into overlapping, swept cheek fur. Each tier
 // passes down and back over the previous one, including under the jaw.
 const rows=[
  [-.234,.127,-.09,.142],[-.145,.18,-.128,.196],[-.065,.204,-.176,.24],
  [.02,.218,-.224,.262],[.1,.211,-.218,.273],[.16,.185,-.164,.268],
  [.216,.15,-.099,.246],[.258,.123,-.027,.196],[.32,.076,.016,.141]
 ];
 form(m,rows,(t,q)=>blend(blend(p.black,p.light,smooth(.89,-.09,cos(q))),p.pale,smooth(.1,-.62,cos(q))),small?24:36);
 const n=small?13:21;
 for(const s of sides){
  const P=point(s);
  for(let j=2;j<=6;j++){
   const [z,w,lo,hi]=rows[j];
   for(let i=0;i<n;i++){
    const a=(i+.24+.5*(j%2)+random(-.23,.23))*PI/n,u=sin(a),v=cos(a);
    const A=P(w*u*.93,mix(lo,hi,.49+.467*v),z+random(-.03,.028));
    const length=random(.092,.192)*(1-.27*clamp(-v));
    const root=v>.42?p.black:v>-.14?p.coat:p.leg;
    const end=v>.63?blend(p.coat,p.light,random(.05,.59)):v>.08?blend(p.light,p.leg,random()):p.pale;
    const rise=p===winter?.053*smooth(.43,1,v):0;
    const B=shift(A,s*u*random(.025,.073),length*(-.54+.69*v)+random(-.026,.023)+rise,-length*(.85+.15*v));
    lock(m,A,B,[s*u,v,.06],random(.013,.038)*(small?1.26:1),root,end,.028,small||j<4);
   }
  }
  // Long, wavy breast feathering, spilling down between the forelegs.
  for(let i=0;i<17;i++){
   const x=random(.006,.129),t=x/.129,z=.215-.061*t+random(-.018,.01);
   const A=P(x,-.017-.043*t,z-.021);
   lock(m,A,P(x*(1.08-.22*t),-.291+.098*t+random(-.024,.067),.094-.04*t),
    [s*.24,0,1],.03,i%3?p.leg:blend(p.light,p.leg,.56),p.pale,.027,small);
  }
 }
}
function ear(m,p,s,small){
 const P=point(s);
 const edge=[P(.032,.088,.028),P(.053,.15,.019),P(.098,.219,-.004),
  P(.148,.27,-.033),P(.164,.266,-.042),P(.175,.217,-.05),
  P(.181,.157,-.053),P(.169,.091,-.036),P(.117,.063,.009),P(.067,.067,.037)];
 const hub=P(.116,.139,-.035);
 const row=(t,z)=>edge.map(q=>shift(lerp(q,hub,t),0,0,z));
 const rim=row(.077,.014),lining=row(.202,.012),well=row(.43,-.002);
 m.fan(edge,p.black,FUR,P(.121,.145,-.082));
 m.join(edge,rim,i=>i===0?p.light:p.black,FUR);
 m.join(rim,lining,i=>i>2&&i<7?p.coat:p.leg,FUR);
 m.join(lining,well,i=>i%3?coal:'473341',FUR);
 m.fan(well,'372432',FUR,hub);
 m.tube(edge.slice(0,7),[.017,.016,.012,.006,.008,.011,.014],p.coat,FUR,8);
 for(let i=0;i<10;i++){
  const t=i/9;
  lock(m,P(.087+.068*t,.084,-.006),P(.073+.075*t,.124+.04*t+.018*sin(i*2.44),.002-.028*t),[s*.42,0,1],
   .01,p.black,i%2?p.light:p.coat,.011,true);
 }
 for(let i=0;i<4;i++)lock(m,P(.147,.112+i*.019,-.028),P(.191,.083+i*.025,-.085),
  [s,0,-.1],.018,p.coat,p.light,.005,small);
}
function eyes(m,p){
 for(const s of sides){
  const P=(u,v,d)=>[s*(.085+.77*u+.638*d),v+.37*u,.124-.638*u+.77*d];
  const ring=(w,h,z)=>line(20,t=>{
   const a=t*TAU,j=cos(a);
   return P(w*j,h*sin(a)*(1-.51*Math.abs(j)),z-.009*j*j*w/.052);
  }).slice(1);
  const outer=ring(.054,.025,-.011),lid=ring(.043,.019,.003),inner=ring(.036,.013,.008);
  m.join(outer,lid,i=>i<10?p.black:coal,FUR);
  m.join(lid,inner,ink,LEATHER);
  m.fan(inner,'655b52',ENAMEL,P(0,0,.009));
  m.tube([P(-.033,.001,.009),P(-.016,.01,.012),P(.002,.012,.012),P(.022,.012,.008),P(.047,.01,0)],
   [.001,.005,.005,.005,.001],ink,LEATHER,7);
  const pupil=(w,h,z)=>line(16,t=>P(w*cos(t*TAU)-.004,h*sin(t*TAU),z)).slice(1);
  const iris=pupil(.0139,.0108,.011),core=pupil(.006,.0083,.013);
  m.join(iris,core,i=>i<8?p.eye:blend(p.eye,'fff3ba',.63),GLOW);
  m.fan(core,ink,ENAMEL,P(-.004,0,.0144));
  m.oval(P(-.004-.004*s,.004,.015),[.0026,.0025,.0026],silver,GLOW,7,4);
 }
}
function nose(m){
 form(m,[[.26,.041,-.044,.001],[.283,.049,-.054,.012],[.301,.047,-.056,.012],
  [.314,.039,-.049,.005],[.32,.018,-.041,-.005]],(t,q)=>blend(ink,'434053',smooth(.1,1,cos(q))*.53),22,LEATHER);
 for(const s of sides){
  const P=point(s),rim=line(14,t=>P(.028+.014*sin(t*TAU),-.017+.012*cos(t*TAU),.32-.006*sin(t*TAU))).slice(1);
  m.fan(rim,'04020c',ENAMEL,P(.028,-.019,.321));
  m.tube(rim.slice(10).concat(rim.slice(0,5)),[.002,.003,.004,.004,.004,.003,.002,.0015,.001],'595361',LEATHER,5);
 }
 m.tube([[0,-.024,.321],[0,-.052,.311],[0,-.068,.291]],[.0015,.003,.004],ink,LEATHER,6);
}
function teeth(m,s,lower){
 const P=point(s),sign=lower?1:-1;
 const path=lower?[P(.061,.003,.047),P(.057,.002,.11),P(.039,.001,.172),P(.009,0,.206)]:
  [P(.068,-.058,.112),P(.063,-.052,.147),P(.059,-.058,.199),P(.044,-.068,.246),P(.022,-.068,.274)];
 m.tube(path,[.014,.012,.011,.008,.006],ink,LEATHER,8);
 if(lower)m.tube([P(.076,-.013,.009),P(.061,.003,.077),P(.053,.004,.122),P(.035,0,.181)],
  [.013,.009,.008,.004],ink,LEATHER,8);
 m.tube(path.map(q=>shift(q,-s*.009,sign*.008,0)),.009,gum,LEATHER,8);
 for(let i=0;i<7;i++){
  const t=i/6,long=i===5;
  const root=lower?P(.054-.02*t*t,.011,.067+.129*t):
   P(.059-.016*t*t,-.06-.011*t,.145+.119*t);
  const scale=long?1.16:i<2?.83:.68;
  const d=sign*(long?lower?.047:.064:.015+.009*(1-t));
  m.tube([root,shift(root,s*.002,d*.48,.003),shift(root,0,d*.83,-.001),shift(root,-.004*s,d,long?-.009:0)],
   [.012*scale,.009*scale,.005*scale,.0007],ivory,HORN,8);
 }
}
function skull(m,p,small,random){
 form(m,[[-.159,.062,-.062,.062],[-.112,.123,-.12,.132],[-.041,.147,-.126,.148],
  [.012,.149,-.118,.147],[.062,.133,-.1,.129],[.102,.112,-.077,.097],
  [.126,.094,-.066,.066],[.151,.076,-.064,.041],[.201,.069,-.068,.022],
  [.249,.065,-.079,.011],[.28,.051,-.072,.004],[.297,.031,-.056,-.006]],
  (t,a,[x,y,z])=>{
   const h=cos(a)+.055*sin(14*a+z*34);
   const dark=blend(p.coat,p.black,smooth(.1,.94,h));
   const mask=smooth(.174,.07,z)*smooth(-.47,.32,h)+smooth(.59,.99,h)*.18;
   return blend(blend(p.pale,p.leg,smooth(.06,.72,h)),dark,clamp(mask));
  },small?26:42,FUR,([x,y,z],u,v)=>[x*(1-.073*v),y,z]);
 nose(m);
 for(const s of sides){
  const P=point(s);
  ear(m,p,s,small);
  // Black eye stripe, light brow and the ridge where it meets the stop.
  lock(m,P(.038,.019,.141),P(.146,.071,.004),[s,.31,.74],.029,ink,p.black,.014,small);
  lock(m,P(.025,.047,.142),P(.139,.105,-.016),[s*.77,1,.41],.035,p.black,p.light,.007,small);
  lock(m,P(.027,.043,.145),P(.127,.096,.038),[s*.68,1,.67],.016,p.leg,p.light,.023,small);
  lock(m,P(.038,.005,.139),P(.142,.018,.032),[s,.06,.28],.033,p.leg,p.pale,.008,small);
  for(let i=0;i<6;i++){
   const t=i/5;
   lock(m,P(.008+.074*t,.084+.01*t,.114-.04*t),
    P(.014+.093*t,.158-.022*t,-.072-.046*t),[s*t,1,.1],.016,
    i%2?p.coat:p.black,i===2?p.leg:p.light,.019,small);
  }
  for(let j=0;j<3;j++)for(let i=0;i<(small?8:12);i++){
   const t=i/(small?7:11),v=.087-.186*t+random(-.012,.012);
   const z=.094-.043*j+random(-.024,.018),x=.111-.028*((t-.5)*2)**2+.011*j;
   const a=P(x,v,z),b=P(.181+.025*j-.026*t+random(-.018,.024),
    v+.051-.127*t+random(-.022,.022),z-.125-random(.012,.066));
   const c=t<.28?p.black:t<.49?p.coat:p.light;
   const d=t<.22?p.light:t<.53?blend(p.light,p.pale,random(.19,.85)):p.pale;
   lock(m,a,b,[s,.15-t*.37,.12],random(.012,.024),c,d,.02,small||j>0);
  }
  if(p===winter){
   // White brow continuing out from the muzzle, above the dark eye stripe.
   for(let j=0;j<4;j++)lock(m,P(.018+j*.009,.045,.141-j*.003),
    P(.055+j*.021,.14-j*.009,.01+j*.011),[s*.52,1,.49],.011,p.leg,p.pale,.014,small);
  }
  // The lip sweeps up at the back, exposing the large, recurved canine.
  lock(m,P(.087,-.043,.083),P(.058,-.055,.206),[s,.31,.2],.031,p.leg,p.pale,.025,small);
  // The zygomatic arch and whisker pad overlap the mouth corners.
  form(m,[[.067,.018,-.085,-.018,s*.091],[.112,.035,-.101,-.013,s*.074],
   [.16,.031,-.081,-.012,s*.061],[.205,.022,-.07,-.005,s*.051],[.248,.009,-.073,-.02,s*.054]],
   (t,a)=>blend(p.pale,p.leg,.41+.22*cos(a)),14);
  for(let i=0;i<9;i++){
   const t=i/8;
   lock(m,P(.082,-.07+.077*t,.119),P(.146+.051*t,-.124+.178*t,-.038),
    [s,.14,.32],.012,p.leg,p.pale,.024,true);
  }
  lock(m,P(.064,-.015,.151),P(.131,-.04,.058),[s,.64,.4],.013,p.coat,p.pale,.019,small);
  for(let i=0;i<13;i++){
   const u=i%5,j=i/5|0,z=.185+.017*u+.006*j;
   const h=-.023-.013*j-.003*u;
   m.oval(P(.073-.011*u/4,h,z),[.0028,.0025,.0033],coal,LEATHER,5,3);
  }
  for(let i=0;i<5;i++){
   const z=.217+.012*i;
   m.tube(line(7,t=>P(.06+.106*t,-.04-.003*i-(.03+.005*i)*t+.018*t*t,z-.079*t*t)),
    line(7,t=>.00083-.00068*t),p.leg,FUR,4);
  }
  teeth(m,s,false);
 }
 for(let i=-2;i<=2;i++)m.tube([[i*.012,-.067,.273-.0016*i*i],
  [i*.012,-.076,.276-.0016*i*i],[i*.011,-.084-.0016*i*i,.274-.0017*i*i]],[.006,.0055,.001],ivory,HORN,7);
 // The dark interior is visible from below during the lunge.
 m.oval([0,-.083,.073],[.076,.052,.045],gum,LEATHER,14,8);
 form(m,[[.072,.069,-.092,-.047],[.117,.067,-.073,-.043],[.222,.052,-.079,-.058],[.285,.034,-.074,-.043]],ink,14,LEATHER);
}
function jaw(m,p,small){
 form(m,[[-.041,.067,-.065,.038],[.024,.078,-.071,.028],[.075,.063,-.061,.006],
  [.132,.055,-.056,.005],[.176,.047,-.054,.003],[.205,.036,-.044,.005],[.22,.017,-.034,-.013]],
  (t,q)=>blend(p.pale,ink,smooth(.39,.7,cos(q))),20);
 for(let i=-2;i<=2;i++)m.tube([[i*.011,-.006,.2],
  [i*.011,.008,.204-.001*i*i],[i*.011,.016+.001*i*i,.206-.0014*i*i]],[.006,.005,.001],ivory,HORN,7);
 form(m,[[.002,.047,-.009,.039],[.058,.053,-.008,.027],[.129,.044,-.004,.02],[.184,.026,.001,.017]],
  'a44851',14,LEATHER);
 for(const s of sides){
  teeth(m,s,true);
  for(let i=0;i<6;i++){
   const z=.055+.026*i;
   lock(m,[s*.026,-.039,z],[s*.041,-.094+.033*i/5,z-.052],[s*.6,-.82,0],.017,p.leg,p.pale,.009,small);
  }
 }
}
function brush(m,p,small,random){
 const rows=[[-.633,.006,-.375,-.362,.096],[-.576,.038,-.418,-.352,.078],
  [-.516,.063,-.426,-.309,.061],[-.443,.082,-.404,-.248,.036],
  [-.365,.097,-.366,-.174,.013],[-.281,.105,-.302,-.085,0],
  [-.207,.095,-.206,.006],[-.141,.079,-.124,.056],[-.074,.072,-.059,.079],[.026,.06,-.044,.072]];
 form(m,rows,(t,q)=>blend(blend(p.black,p.light,smooth(.98,-.33,cos(q))),
  p.pale,Math.max(smooth(-.44,-1,cos(q)),smooth(.71,.94,t))),small?16:24);
 for(let j=3;j<9;j++)for(let i=0;i<(small?7:12);i++){
  const [z,w,lo,hi,x=0]=rows[j],[end,d,l,h,v=0]=rows[j-2];
  const a=(i+random(-.4,.4))*TAU/(small?7:12),u=sin(a),k=cos(a);
  const c=k>.28?p.coat:k>-.27?p.light:p.leg;
  lock(m,[x+.87*u*w,mix(lo,hi,.5+.46*k),z],
   [v+u*(d+.024),mix(l,h,.5+.52*k)+k*.027-random(0,.039),end-.038],
   [u,k,0],.029,c,j<5||k<-.33?p.pale:p.light,.023,true);
 }
}
export function paw(m,p,fore,small){
 const w=fore?1:.89;
 m.lathe(zero,[[.003,.043,.056,0,.015],[.013,.061,.074,0,.02],[.034,.068,.079,0,.02],
  [.06,.061,.068,0,.008],[.08,.047,.054,0,-.003],[.109,.036,.04,0,-.006]],
  j=>j===0?coal:p.leg,FUR,small?10:16,0,.95);
 for(let i=0;i<4;i++){
  const f=(i-1.5)/1.5,x=f*.052*w,z=.094-.023*f*f;
  m.lathe([x,0,z],[[0,.015,.031],[.006,.021,.043],[.021,.022,.046],
   [.039,.021,.043,0,-.006],[.052,.017,.036,0,-.012],[.062,.009,.014,0,-.023]],
   j=>j===0?coal:j===3?p.pale:p.leg,FUR,small?7:10,0,.91);
  m.tube([[x,.026,z+.033],[x*1.04,.024,z+.046],[x*1.09,.019,z+.056],[x*1.13,.006,z+.062]],
   [.009,.008,.006,.001],coal,HORN,6);
 }
}
export function wolf(art,district='rimeway'){
 const p=district==='kiln'?ash:frost,small=mobileDisplay(),random=rng(5188);
 const r=figure(art,p===ash?'Ash wolf':'Hoarfrost wolf'),{part,base}=r;
 const body=part(base,'Saddle and brisket',zero,m=>cover(m,p,small,random));
 const neck=part(body,'Ruff',[0,.042,.23],m=>mantle(m,p,small,random));
 const head=part(neck,'Brow',[0,.086,.272],m=>skull(m,p,small,random));
 head.scale.set(1.13,1.087,.956);
 const gaze=part(head,'Eyes',[0,.032,0],m=>eyes(m,p));
 const mouth=part(head,'Jaw',[0,-.071,.067],m=>jaw(m,p,small));
 const tail=part(body,'Brush',[0,.048,-.392],m=>brush(m,p,small,random));
 const legs=sides.flatMap(s=>[true,false].map(fore=>{
  const toes=part(base,'Frost paw',zero,m=>paw(m,p,fore,small));
  return plantedLeg(toes,p,s,fore,small);
 }));
 r.wolf=true;r.planted=true;
 r.contact=r.socket(head,[0,-.056,.304]);
 r.pose=({t,move,wind,push,hit,fall,guard,outer})=>{
  const step=11.2*t,live=1-fall,breath=sin(t*2.48)*live;
  const y=.65+.008*breath-.086*wind+.025*push-.039*hit-.313*fall-.076*guard-.023*move*cos(2*step);
  const z=-.012+.118*push-.055*wind-.083*hit;
  body.position.set(0,y,z);
  body.rotation.set(.032*sin(step)*move+.178*wind-.083*push-.167*hit,.032*sin(t)*live,.37*fall);
  neck.rotation.set(.045+.274*wind-.14*push+.26*guard+.53*fall+.049*move*sin(2*step),
   .132*sin(t*1.36)*live*(1-push),-.197*hit);
  head.rotation.set(.092+.031*breath-.167*hit+.134*push-.055*wind,.05*sin(t*.97)*live,.045*sin(t*1.34)*live);
  mouth.rotation.x=.232+.029*breath+.059*move+.363*wind+.414*push+.135*hit+.097*fall;
  gaze.scale.y=Math.max(.01,live*(1-.96*smooth(.083,.003,Math.abs(t%4.61-3.6))));
  tail.rotation.set(-.046+.05*sin(t*2.86)*live+.33*push+.21*move+.91*fall+.186*hit+.113*guard,
   .144*sin(t*2.34)*live+.117*move*sin(step)+.63*fall,0);
  for(const place of legs)place(y,z,step,move,wind,push,fall,guard,outer);
 };
 return r;
}

// At the Weir the wolf runs on the original campaign joints. Place the
// same skull and its moving eyes and jaw around that different neck pivot.
export function fitRimeWolf(a){
 const p=winter,small=mobileDisplay(),random=rng(5188);
 a.wolf=true;
 a.root.name='Rime Wolf';
 const body=direct(a.body),head=direct(a.neck);
 remake(body,m=>cover(m,p,small,random));body.name='Saddle and brisket';
 const ruff=new Mesh(undefined,body.material);
 remake(ruff,m=>mantle(m,p,small,random));
 ruff.name='Ruff';ruff.position.set(0,.039,-.08);a.neck.add(ruff);
 remake(head,m=>skull(m,p,small,random));head.name='Brow';
 head.scale.set(1.13,1.087,.956);
 head.position.set(0,.139,.192);
 remake(a.eyes,m=>eyes(m,p));a.eyes.scale.x=1.13;a.eyes.scale.z=.956;
 a.eyes.position.set(0,.174,.192);
 a.jaw.position.set(0,.062,.256);
 const mouth=direct(a.jaw);
 remake(mouth,m=>jaw(m,p,small));
 mouth.geometry.rotateX(.201);mouth.scale.copy(head.scale);mouth.name='Jaw';
 a.tail.position.set(0,.048,-.392);
 remake(direct(a.tail),m=>brush(m,p,small,random));
 for(const {foot,front} of a.legs){
  const sole=direct(foot);
  remake(sole,m=>paw(m,p,front,small));
  sole.name='Frost paw';sole.geometry.translate(0,-.074,0);
 }
 fitStride(a,p,small,{rise:.128,stance:.145,span:.277,width:1,spread:.048});
 const snout=new Vector3();
 a.contact=where=>head.localToWorld(where==='head'?snout.set(0,.033,.079):snout.set(0,-.056,.304)).toArray();
 a.tick();
}
