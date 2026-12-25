// A long upper palate and a separate jaw keep the tusks interlocking when
// the wyrm calls. Eyes, paired brows, ruff, pendants and the two feelers all
// live in head space, even at the bottom of the strike.
import {group,shift,unit,lerp,clamp,smooth,cos,sin,tint,rgb,front,
 SCALE,ENAMEL,HORN,FUR,METAL,GLOW} from '../../../../shrine/forge.mjs';
import {piece,cabochon,foil,vane,sweep,lancet,dial,sides,ink,plum,lapis,azure,king,water,
 cyan,mist,ice,ochre,copper,gold,leaf,ruby,pearl,bone,maroon} from './volnya-gold.mjs';
import {field,egg,bone as strut,carve,mottle,grain,curve,sweep as sculpt,spread,lock as tuft} from '../command/spirit-sculpt.mjs';

const origin=[0,0,0],muzzle=[0,-.213,1.093];

// Rows of overlapping scales, painted into the carving itself.
function scales(u,v){
 const row=Math.floor(u),x=u-row-.5,y=v+(row&1)*.5-Math.floor(v+(row&1)*.5)-.5;
 return clamp((Math.hypot(x*.9+.18,y)-.34)*4.5);
}
function hide([x,y,z],[,ny]){
 const wash=mottle(x*5,y*5,z*5),round=Math.atan2(x,y+.05);
 let c=lerp(rgb(azure),rgb(water),clamp(ny*.7+.25+(wash-.5)*1.5));
 c=lerp(c,rgb(king),clamp((z-.55)*-1.4+(wash-.62)*2));
 c=lerp(c,rgb('2fb3b0'),clamp((ny-.55)*2.2)*wash);
 c=lerp(c,rgb(ochre),clamp((-.22-y)*5));
 return lerp(c,rgb('0c2244'),scales(z*7.5+Math.abs(x)*1.2,round*3.3)*.75);
}
// A round horn, tusk or spur along points of [x, y, z, radius].
function spur(m,path,colour,mat=HORN,n=10){
 const line=curve(path.map(p=>p.slice(0,3))),girth=curve(path.map(p=>[p[3],0,0]));
 sculpt(m,line,u=>Array(2).fill(Math.max(.003,girth(u)[0])),colour,mat,{seg:(path.length-1)*4,n,cap:true});
}
function palate(m){
 const f=field([-.74,-.58,-.56],[.74,.6,1.42],.046*grain(m));
 f.join(...[[-.37,.4,.36,-.074],[-.19,.54,.45,0],[-.02,.58,.49,0],[.14,.56,.45,-.054],
  [.3,.48,.38,-.075],[.4,.33,.27,-.106]].map(([y,rx,rz,z],i)=>egg([0,y,z],[rx,.17,rz],i?.11:0)));
 f.join(...[[.3,-.03,.37,.23],[.5,-.035,.34,.205],[.72,-.052,.29,.185],[.94,-.046,.3,.168],
  [1.12,-.046,.245,.148],[1.22,-.085,.14,.11]].map(([z,y,w,h])=>egg([0,y,z],[w,h,.19],.11)));
 for(const s of sides){
  f.join(egg([s*.187,.05,1.08],[.11,.085,.12],.07),strut([s*.12,.22,.55],[s*.44,.24,.3],.085,.09,.09),
   egg([s*.37,-.14,.18],[.24,.2,.26],.13));
  f.join(carve(egg([s*.5,.06,.57],[.19,.13,.19],.07)));
 }
 const verts=f.skin(m,hide,SCALE);
 // Larger plates lift from the brow and cheeks, lying back toward the mane.
 for(const v of spread(verts,.17*grain(m),({p:[x,y,z]})=>z<.3&&y>-.25)){
  const [x,y,z]=v.p,tone=mottle(x*6,y*6,z*6);
  tuft(m,v,[x*.5,.15,-1],.15+.08*tone,.062,tone>.6?water:tone>.44?lapis:azure,SCALE,.2);
 }
 m.oval([0,-.211,.742],[.279,.049,.46],'62102a',FUR,12,4);
 for(const s of sides){
  const pt=(x,y,z)=>[x*s,y,z];
  const lip=[pt(.455,-.197,.268),pt(.395,-.186,.437),pt(.308,-.164,.655),
   pt(.271,-.146,.84),pt(.296,-.143,.997),pt(.224,-.156,1.151),pt(.091,-.17,1.234),pt(0,-.176,1.234)];
  m.tube(lip,[.04,.043,.036,.027,.039,.037,.026,.016],ochre,METAL,7);
  m.tube(lip.map(q=>shift(q,0,.02,.012)),[.032,.035,.038,.019,.027,.023,.019,.012],leaf,METAL,6);
  // A pair of recurved ivory sabres, then smaller teeth behind them.
  for(const [x,z,r,h] of [[.267,.927,.068,.297],[.269,.746,.052,.171],
   [.299,.559,.034,.114],[.333,.46,.033,.098],[.156,1.139,.035,.099],[.061,1.174,.032,.08]]){
   spur(m,[[s*x,-.165,z,r],[s*(x+.006),-.206,z+.003,r*.936],
    [s*(x+.014),-.2-h*.5,z-.006,r*.571],[s*(x+.018),-.186-h*.84,z-.048,r*.289],
    [s*(x+.019),-.18-h,z-.084,.003]],u=>u<.3?bone:u<.5?'f0c172':pearl,HORN,10);
  }
  // The cut nostril, returning copper crease, and short snout scales.
  const nostril=pt(.187,.059,1.085);
  m.oval(nostril,[.103,.054,.114],copper,METAL,18,9);
  m.oval(shift(nostril,s*.013,.023,.027),[.076,.046,.078],ink,ENAMEL,16,8);
  m.tube([pt(.303,.002,1.018),pt(.274,.093,1.006),pt(.206,.134,1.019),pt(.123,.101,1.118)],
   [.012,.029,.035,.004],leaf,METAL,6);
  for(let i=0;i<4;i++){
   const k=i/3,p=pt(.127-.06*k,.087+.102*k,.944-.435*k);
   vane(m,p,shift(p,s*(.168+.052*k),-.074,-.134),[s*.3,.8,.42],.063,
    {mid:king,tip:i%2?cyan:king,base:water,bend:[s*.017,.046,.034],rim:i%2?copper:gold});
  }
 }
 m.tube([[0,.111,1.144],[0,.143,.993],[0,.129,.808],[0,.161,.638],[0,.226,.491]],
  [.004,.023,.034,.052,.081],gold,METAL,8);
 foil(m,[0,.136,.627],[0,.355,.281],.148,[0,.734,.676],gold);
 cabochon(m,[0,.246,.48],[0,.794,.608],.081,.105,ruby);
}

function jaw(m){
 const f=field([-.46,-.34,-.34],[.46,.1,1.04],.036*grain(m));
 f.join(...[[0,-.05,.22,.125],[.12,-.12,.34,.12],[.3,-.15,.31,.095],[.51,-.14,.27,.08],
  [.69,-.115,.235,.09],[.84,-.092,.18,.09],[.9,-.078,.09,.06]].map(([z,y,w,h],i)=>egg([0,y,z],[w,h,.16],i?.09:0)));
 f.skin(m,(p,[,ny])=>{
  const [x,y,z]=p;
  if(ny>.66&&z>.1&&Math.abs(x)<.2)return maroon;
  const wash=mottle(x*6,y*6,z*6);
  const c=lerp(rgb('8a3a3c'),rgb(water),clamp(ny*1.6+1.05+(wash-.5)));
  return lerp(c,rgb(ochre),clamp((-.62-ny)*3));
 },SCALE);
 // Tongue and a lacquered cleft below the chin.
 m.oval([0,-.068,.469],[.221,.068,.333],'a42444',FUR,12,6);
 m.tube([[0,-.008,.224],[0,.007,.442],[0,-.016,.677],[0,-.03,.788]],[.05,.072,.054,.027],ruby,FUR,7);
 for(const s of sides){
  const pt=(x,y,z)=>[s*x,y,z];
  m.tube([pt(.326,-.082,.04),pt(.335,-.143,.256),pt(.265,-.102,.513),
   pt(.241,-.082,.739),pt(.131,-.065,.885),pt(0,-.057,.936)],
   [.039,.021,.022,.03,.021,.012],gold,METAL,6);
  for(const [z,x,r] of [[.787,.171,.044],[.602,.224,.036],[.414,.268,.032],[.327,.285,.027]]){
   spur(m,[[s*x,-.096,z,r],[s*x,-.036,z,r*.754],[s*(x+.005),r*1.58-.016,z+.017,.003]],pearl,HORN,8);
  }
  for(let i=0;i<4;i++){
   const q=pt(.056+i*.041,-.142,.838-.068*i);
   vane(m,q,shift(q,s*(.043+.031*i),-.358+.059*i,-.232-.044*i),
    [s*.286,-.382,.878],.057,{tip:leaf,mid:copper,base:maroon,rim:i%2?gold:ochre,bend:[s*.035,-.171,.053],shaft:!i});
  }
 }
 cabochon(m,[0,-.15,.887],[0,-.53,.85],.053,.066,ice);
}

function antlers(m,s){
 const p=(x,y,z,r)=>[s*x,y,z,r];
 const path=[p(.416,.242,-.196,.177),p(.613,.456,-.309,.149),p(.86,.566,-.459,.137),
  p(1.05,.717,-.673,.094),p(1.167,.981,-.831,.057),p(1.271,1.206,-.86,.026),p(1.439,1.364,-.911,.004)];
 const ivory=(u,a)=>lerp(lerp(rgb(ochre),rgb(pearl),clamp(u*1.5-.35)),rgb(copper),
  clamp((mottle(u*26,a*2,s)-.55)*2.2)*(1-u));
 spur(m,path,ivory,HORN,14);
 for(const [a,b,t] of [[0,1,.843],[1,2,.128],[1,2,.784],[2,3,.105],[2,3,.743],[3,4,.183],[4,5,.175]]){
  const x=path[a],y=path[b],r=x[3]*(1-t)+y[3]*t;
  m.rod(lerp(x,y,t-.113),lerp(x,y,t+.087),r*1.16,r*1.095,a%2?gold:leaf,METAL,16);
 }
 spur(m,[p(.751,.497,-.412,.099),p(.87,.75,-.421,.078),p(.853,.941,-.463,.051),p(.944,1.142,-.546,.007)],
  u=>u>.6?pearl:u>.3?leaf:copper);
 spur(m,[p(1.053,.746,-.717,.073),p(1.234,.808,-.863,.068),p(1.416,.916,-.919,.038),p(1.565,.919,-.984,.004)],
  u=>u>.55?pearl:bone);
}

function diadem(m){
 // Five nested lancets above a raised band, like an icon's metal cover.
 const path=Array.from({length:15},(_,i)=>{
  const t=(i-7)*.207;
  return [.544*sin(t),.212+.104*cos(t),-.04+.425*cos(t)];
 });
 m.tube(path,.072,copper,METAL,8);
 m.tube(path.map(p=>shift(p,0,.038,.009)),.037,leaf,METAL,7);
 for(let i=-2;i<=2;i++){
  const t=i*.666,p=[.564*sin(t),.214+.108*cos(t),-.045+.436*cos(t)];
  const n=unit([.834*sin(t),.198,cos(t)]);
  lancet(m,p,n,i?.176:.202,.845-.145*Math.abs(i),i?ice:ruby,i?ENAMEL:GLOW);
 }
 for(let i=-1;i<=1;i++){
  const t=i*.638,p=[.49*sin(t),.303,-.147+.353*cos(t)];
  vane(m,p,shift(p,.154*i,1.012-.258*Math.abs(i),-.334),[.174*i,.26,1],.126,
   {base:copper,mid:gold,tip:leaf,shaft:true,flare:true});
 }
 cabochon(m,[0,1.184,-.044],[0,.223,.97],.061,.089,ice,GLOW);
}

function mane(m,s){
 const side=[s*.505,.094,.86];
 // Curving rays are strongest at the cheek and part to clear the horns.
 for(let tier=0;tier<3;tier++){
  const n=9-tier;
  for(let i=0;i<n;i++){
   const t=i/(n-1),a=-1.195+t*1.91,bright=tier===1;
   const p=[s*(.314+.106*cos(a)),-.061+.225*sin(a),-.307+tier*.202];
   const r=(1.143-.23*tier)*(.947+.068*cos(7*t));
   const b=shift(p,s*r*cos(a),r*sin(a),-.515-.519*t+.247*tier);
   vane(m,p,b,side,.193-.029*tier,{base:tier?lapis:plum,mid:bright?water:tier===2?azure:lapis,
    tip:bright?cyan:tier===2?king:azure,split:!tier,shaft:i%2?gold:copper,flare:bright&&!(i%2),
    bend:[s*.276,-.255+.36*t,.433],rim:i%2?copper:gold,jewel:tier===2&&i%2?cyan:false});
  }
 }
 // Recurved framing tusk. Its underside is tipped with amber gold.
 sweep(m,[[s*.323,-.228,.172,.049],[s*.608,-.264,.081,.088],[s*.831,-.213,-.096,.055],
  [s*1.029,-.071,-.22,.012]],j=>j<2?copper:leaf,HORN,8);
}

function eyes(skull,paint,s){
 const socket=group(skull,[s*.366,.061,.404]);
 socket.name=s<0?'West eye':'East eye';
 socket.rotation.set(-.209,s*.644,s*.265,'YXZ');
 const brow=piece(socket,paint,'Brow',m=>{
  const pt=(x,y,z)=>[s*x,y,z];
  sweep(m,[[-.266*s,-.035,.053,.041],[-.137*s,.109,.046,.074],
   [.076*s,.126,.041,.109],[.246*s,.077,-.026,.111],[.41*s,.157,-.213,.064],
   [.507*s,.225,-.356,.009]],j=>j===3?azure:lapis,SCALE,9,front);
  m.tube([pt(-.258,-.035,.079),pt(-.146,.104,.128),pt(.047,.094,.156),
   pt(.204,.057,.091),pt(.337,.086,.041),pt(.457,.236,-.063)],
   [.016,.046,.054,.039,.033,.003],gold,METAL,7);
  m.tube([pt(-.245,.001,.109),pt(-.138,.118,.165),pt(.065,.115,.208),
   pt(.263,.093,.132),pt(.354,.133,.075)],[.005,.014,.017,.016,.005],leaf,METAL,5);
  vane(m,pt(.027,.222,.074),pt(.395,.38,-.264),[s*.104,.407,.93],.072,
   {bend:pt(.094,-.073,.203),mid:king,tip:leaf,shaft:gold});
 });
 piece(socket,paint,'Lapis socket',m=>{
  m.oval([0,0,-.006],[.255,.165,.099],ink,ENAMEL,12,5);
  const lid=[[-.236*s,-.037,.091],[-.097*s,-.129,.105],[.052*s,-.115,.107],
    [.186*s,-.056,.079],[.307*s,.028,.018]];
  m.tube(lid,[.009,.033,.029,.026,.004],copper,METAL,6);
  m.tube(lid.map(q=>shift(q,0,.011,.014)),[.006,.014,.016,.012,.004],leaf,METAL,4);
  for(let i=0;i<3;i++){
   const p=[s*(.041+.099*i),-.148+.046*i,.053-.047*i];
   vane(m,p,shift(p,s*(.139+.054*i),-.212+.042*i,-.076-.11*i),front,.065,
    {base:lapis,mid:water,tip:cyan,bend:[s*.038,.02,.079],rim:gold});
  }
 });
 const eye=piece(socket,paint,'Amber iris',m=>{
  m.oval([0,-.004,.034],[.196,.097,.083],'ff8410',GLOW,14,7);
  m.oval([s*-.018,-.003,.071],[.108,.102,.056],'ffd649',GLOW,11,7);
  m.oval([s*-.018,-.008,.107],[.051,.109,.037],ink,ENAMEL,9,6,.45,(p,a)=>[p[0]*(.89+.144*cos(a)),p[1],p[2]]);
  m.oval([-.041,.036,.146],[.022,.026,.018],pearl,GLOW,7,4);
  m.oval([.021,-.055,.128],[.008,.01,.009],mist,GLOW,6,3);
 });
 return (time,blink,alert,hit)=>{
  eye.scale.y=1-.969*blink;
  eye.visible=blink<.961;
  eye.position.x=-.043*s+.017*sin(time*1.232);
  eye.position.y=-.011*blink;
  brow.position.y=.019*alert-.108*blink;
  brow.rotation.z=s*(.129*alert-.206*hit);
 };
}

function feeler(m,s){
 const path=[[0,0,0],[.191,-.093,.084],[.484,-.162,.097],[.764,-.054,.151],
  [1.046,.139,.129],[1.376,.197,.058],[1.693,.157,-.127],[1.913,.276,-.36],
  [2.019,.518,-.526],[2.25,.592,-.717]].map(([x,y,z])=>[x*s,y,z]);
 const flow=curve(path),thin=u=>Array(2).fill(.002+.043*(1-u)**.7);
 sculpt(m,flow,thin,ice,GLOW,{seg:36,n:9});
 sculpt(m,u=>shift(flow(u),0,.014,.023),u=>Array(2).fill(.001+.018*sin(Math.PI*(.15+.85*u))),mist,GLOW,{seg:36,n:6});
 for(const [i,d] of [[3,-1],[5,1],[7,-1]]){
  const p=path[i];
  m.tube([p,shift(p,.164*s,.146*d,.015),shift(p,.231*s,.139*d,-.02),shift(p,.413*s,.241*d,-.093)],
   [.02,.012,.01,.001],ice,GLOW,5);
 }
 for(const i of [1,4,8]){
  const p=path[i],q=path[i+1];
  m.rod(p,lerp(p,q,.196),i===8?.022:.046,i===8?.019:.044,gold,METAL,8);
 }
}

export function visage(parent,paint){
 const skull=group(parent);
 skull.name='Volnya · Head';
 piece(skull,paint,'Verdigris mask',m=>{
  palate(m);
  for(const s of sides)antlers(m,s);
 });
 const crown=piece(skull,paint,'Five gates · crown',diadem);
 const chin=piece(skull,paint,'Fanged jaw',jaw,[0,-.178,.23]);
 const halo=piece(skull,paint,'Cloud nimbus',m=>dial(m,origin,1.392,48),[0,.104,-.932]);
 const sidesOfFace=sides.map(s=>{
  const whisker=piece(skull,paint,'Living lightning',m=>feeler(m,s),[s*.26,-.072,1.014]);
  const ruff=piece(skull,paint,'Lapis ruff',m=>mane(m,s));
  const drop=piece(skull,paint,'Temple drop',m=>{
   m.tube([[0,0,0],[.024*s,-.15,.039],[.014*s,-.277,.037]],.016,gold,METAL,5);
   cabochon(m,[.014*s,-.334,.061],[s*.134,.116,.98],.057,.109,ruby);
   foil(m,[.014*s,-.444,.063],[0,-.579,.069],.032,front,leaf);
  },[s*.684,-.092,.082]);
  return {s,whisker,ruff,eye:eyes(skull,paint,s),drop};
 });
 function move({time:t,charge,cry,hit,fall,phase,beat,ground}){
  const blink=t%4.871,shut=smooth(3.627,3.719,blink)*(1-smooth(3.746,3.918,blink));
  const close=clamp(shut*(1-charge*.845)+hit*.68+smooth(.392,.761,fall));
  chin.rotation.x=.056+.027*beat*sin(2.093*t)+.517*cry+.132*hit+.055*charge-.038*fall;
  halo.scale.setScalar(1+.036*phase+.046*charge-.294*fall);
  halo.rotation.set(.122+.094*charge,0,.091*t-.623*charge+.244*phase);
  halo.visible=fall<.743;
  crown.position.set(.085*hit-.272*fall,.058*charge+.142*hit-.412*fall,-.197*hit-.248*fall);
  crown.rotation.set(.017*beat*cos(t*1.817)-.082*charge,.053*hit,.167*hit+.667*fall);
  for(const {s,whisker,ruff,eye,drop} of sidesOfFace){
   eye(t,close,cry+.623*charge,hit);
   const swing=beat*sin(1.882*t+.768*s);
   whisker.rotation.set(.134*swing-.267*charge,s*(.094*swing+.105*cry+.47*ground),s*(.083*swing+.18*charge-.224*cry-.297*fall));
   ruff.rotation.set(.044*swing+.098*charge,s*(.047*swing-.163*cry),s*(.043*swing+.079*charge));
   drop.rotation.z=s*(.074*swing+.214*hit-.082*charge);
   drop.rotation.x=.081*beat*cos(t*2.293)-.357*cry;
  }
 }
 return {skull,move,muzzle};
}
