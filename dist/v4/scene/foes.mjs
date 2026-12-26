import {fitHerd} from '../../v5/foes/herd.mjs';
import {bristleBoar} from '../../v5/foes/thornback.mjs';
import {hasGraphicsChoice} from '../../v5/graphics.mjs';
import {armour as watchArmour,flightFeather} from '../../v5/foes/watch.mjs';
// The river watch. All measurements are in the local coordinates of the
// original metalwork, including the Sentry's narrower hood and the .16 turn
// of the shield. These parts share the paint, depth and reflection passes.
import {Forge,PI,TAU,sin,cos,zero,shift,tint,rgb,mix,METAL,ENAMEL,CLOTH,BROCADE,FUR,SCALE,GLOW} from '../../shrine/forge.mjs';
import {enemyFamily} from '../../shrine/portraits.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {direct,wire,line,sides} from '../../v2/glassfen/foes-craft.mjs';
import {frame,leaf,rays,stone,gold,garnet,sapphire,amber} from '../../v3/glassfen/regalia-craft.mjs';

const lapis=['0a1026','142650','304a90','9dc1ff'];
const malachite=['052c29','0b564e','35b298','ccffe0'];
const vermilion=['3e1016','9f1912','f04c18','ffe494'];
const cream=['805728','e3bc75','ffedba','ffffe4'];
const fitted=new WeakSet();

// A cast bell with a flared lip, a dark mouth and a ruby clapper. The
// integral pin keeps the bells fixed at their angle on the armature.
function bell(m,p,k,small){
 const rows=[[-.067,.015],[-.059,.041],[-.053,.043],[-.047,.037],[-.019,.026],[-.009,.022],[0,.011]];
 const n=small?7:12;
 m.lathe(p,rows.map(([h,r])=>[h*k,r*k]),(j,i)=>j===0?gold[0]:j===3?gold[1+(i%3===0)]:gold[2],METAL,n);
 m.rod(shift(p,0,-.064*k),shift(p,0,-.083*k),.012*k,.004*k,vermilion[2],GLOW,6);
}

// The Warden's padded cap follows the red domes of the shrine. Each
// scallop between the gilt ribs arches over a separate cheek plate.
function mitre(m,small){
 const n=small?24:48;
 const profile=[
  [.144,.119],[.158,.129],[.182,.142],[.218,.147],
  [.267,.135],[.304,.108],[.331,.067],[.345,.022]
 ];
 const at=(a,j)=>{
  const [y,r]=profile[j],fold=.5-.5*cos(a*8);
  const roll=r*(1+.076*fold);
  return [roll*sin(a),y+(.019*fold+.014*cos(a))*Math.max(0,1-j*.23),roll*cos(a)-.008-.005*j];
 };
 const rows=profile.map((_,j)=>line(n,t=>at(t*TAU,j)).slice(0,n));
 for(let j=1;j<rows.length;j++){
  m.join(rows[j-1],rows[j],i=>{
   if(j===1)return gold[i%3?1:2];
   const f=.5-.5*cos((i+.5)*8*TAU/n);
   return tint(j===2?'8e211a':'c2321c',.67+.46*f+.078*sin(i*1.7));
  },j===1?METAL:ENAMEL);
 }
 m.fan(rows.at(-1),gold[1],METAL);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  wire(m,profile.map((_,j)=>at(a,j)),.005,gold[2]);
  const arch=line(n/8,t=>at(a+t*PI/4,0));
  wire(m,arch,.006,gold[2]);
 }
 const top=[0,.345,-.043];
 m.lathe(top,[[-.004,.034],[.009,.036],[.021,.018],[.042,.006]],j=>gold[j+1],METAL,10);
 const ruby=frame([0,.192,.146],[0,.24,1]);
 stone(m,small,ruby,.036,garnet,gold,1.62);
 for(const s of sides){
  wire(m,[[0,.14,.131],[.043*s,.179,.134],[.065*s,.228,.124],[.033*s,.205,.15],[0,.264,.136]],
   [.005,.009,.002,.008,.001],gold[2]);
  const pin=[s*.131,.16,.053];
  stone(m,small,frame(pin,[s,.14,.5]),.025,garnet);
  const hook=shift(pin,s*.017,-.081,-.018);
  wire(m,[pin,shift(pin,.017*s,-.019),hook],.004,gold[2]);
  bell(m,hook,.68,small);
 }
}

// A broken edge and a raised spine keep the split quills legible when
// the camera turns over the hood. The gold stem is on the outside.
function plume(m,small,P){
 if(hasGraphicsChoice())return flightFeather(m,small,P);
 const n=small?8:16;
 for(const s of sides){
  const edge=line(n,(t,i)=>{
   const nick=i>1&&i<n-1&&(i+(s<0?1:0))%(n/4)===0;
   return P(t,s*(.012+.988*sin(t*PI)**.72)*(nick?.57:1),0);
  });
  for(let i=0;i<n;i++){
   const a=P(i/n,0,1),b=P((i+1)/n,0,1);
   const c=i%3===0?'ffe7c5':s<0?'cfaa86':'fff2cf';
   m.tri(a,edge[i],edge[i+1],c,ENAMEL);
   m.tri(a,edge[i+1],b,i%2?c:'f7daba',ENAMEL);
  }
 }
 wire(m,line(n/2,t=>P(t,0,1)),.0037,gold[2]);
}

// The Sentry's face sits in the rolled border of an open green hood.
// The quiver passes behind the left temple. Fasten the spray on the right.
function diadem(m,small){
 const n=small?12:24;
 const at=(a,h)=>{
  const roll=sin(PI*h),fold=.009*sin(6*a+3*h);
  const width=.125+.058*roll-.051*h+fold;
  const rise=.133+.075*roll-.038*h+fold;
  return [width*sin(a),.113+rise*cos(a)+.029*h,
   .069+.072*cos(a)-.261*h+.009*sin(3*a)];
 };
 const row=h=>line(n,t=>at((t-.5)*4.2,h));
 let last=row(0);
 for(const [h,colour] of [[.032,gold[2]],[.083,'36614b'],[.18,'60805a'],[.34,'375840'],[.51,'487055'],[.7,'20392d'],[.87,'334734'],[1,'1a302c']]){
  const next=row(h);
  m.join(last,next,colour,h===.032?METAL:ENAMEL,false);
  last=next;
 }
 const pin=frame([0,.188,.149],[0,.13,1]);
 stone(m,small,pin,.025,garnet,gold,1.44);
 for(const s of sides){
  const edge=line(n/2,t=>at(2.1*s*t,0));
  wire(m,edge,.0043,gold[2]);
  const hook=[.122*s,.104,.076];
  const P=frame(shift(hook,s*.012,-.053,.006),[s*.71,.1,.9]);
  wire(m,[hook,P(0,.029,0),P(0,-.046,0)],.003,gold[2]);
  rays(m,P,.034,8);
  stone(m,small,P,.021,amber,gold,1.22);
  m.oval(P(0,-.048),[.008,.016,.008],gold[2],METAL,6,4);
 }
 for(let j=0;j<3;j++){
  plume(m,small,(t,v,h)=>[
   .122+(.109+.062*j)*t+.053*v,.192+(.286-.087*j)*t+.055*sin(t*PI)-.027*v,
   .072-(.245+.057*j)*t+.055*sin(t*PI)+.019*h+.035*v
  ]);
 }
 const P=frame([.134,.197,.084],[.7,.31,1]);
 rays(m,P,.058,8);
 stone(m,small,P,.033,amber,gold,1.29);
}

const crimson=['531723','8e201c','c63721','ed6a37'];
const fir=['112c2a','234637','486849','92a267'];
const snow=['53454c','bc9a7c','ffe5c7','fff5d9'];
const indigo=['141924','212c4b','485a82','91a1b9'];

const ochre=['361722','713523','b95d27','eda951'];
const wing=['26324d','706d77','d3c5b8','fff4e1'];
const fur={
 'glassfen-thorn':['151621','293030','4e6258','94a08c'],
 hound:['1a141e','3e2922','ac6231','e69a57'],
 bear:['412224','90471c','d08639','ffd38b'],
 stag:['31181c','793220','b64a24','eeb15f'],
 ox:['2c181d','602e20','965d42','d1946b'],
 ram:['57413b','b88d69','eecba7','fff2d1'],
 ibex:['584c46','a29986','f0d3ae','fff9dc'],
 wolf:['202435','5a5c6b','c4b9ab','fff3dd'],
 crane:['283459','637ba5','d9e0e7','ffefdb']
};

// Transfer the painted coat by the existing shadow and light on each
// lock of fur or fold of cloth. Leave the local facial maps, the metal
// district badges, active effects and the eyes in their own colours.
function dyeCloth(actor,family,dye){
 const coat=fur[family],eel=family==='eel';
 const thread=dye?.map(rgb),hair=coat?.map(rgb),scale=eel&&indigo.map(rgb);
 if(!thread&&!hair&&!scale)return;
 actor.root.traverse(part=>{
  const attr=part.geometry?.attributes;
  if(!attr?.surface||!attr.pigment)return;
  const {surface,pigment}=attr;
  let changed=false;
  for(let i=0;i<surface.count;i++){
   const tag=surface.getX(i);
   const range=tag===FUR?hair:tag===BROCADE||tag===CLOTH?thread:tag===SCALE?scale:null;
   if(!range)continue;
   const r=pigment.getX(i),g=pigment.getY(i),b=pigment.getZ(i);
   const light=Math.min(3,Math.max(r,g,b)*2.6+(r+g+b)*.31);
   const j=Math.min(2,Math.floor(light)),k=light-j,a=range[j],c=range[j+1];
   pigment.setXYZ(i,.17*r+.83*mix(a[0],c[0],k),.17*g+.83*mix(a[1],c[1],k),.17*b+.83*mix(a[2],c[2],k));
   changed=true;
  }
  if(changed)pigment.needsUpdate=true;
 });
}

const uniform={bow:crimson,frostbow:snow,pike:indigo,mason:ochre,kite:indigo};

// Three broad lobes share a shoulder pivot. From the high view the
// mantle reads as a single shape with a narrow line of gold at the fold.
function armFan(m,small,s,archer,dye){
 const wing=archer?.77:1;
 for(let j=0;j<3;j++){
  const blade=(t,v,h)=>[
   s*(.056+(.148+.029*j)*wing*t+.051*sin(PI*t)+.025*h),
   .005+(.135-.049*j)*wing*t-.049*v+.052*sin(PI*t),
   .071-.051*j-(.156+.046*j)*t-.042*v
  ];
  leaf(m,small,blade,dye,gold,7,true);
 }
 const P=frame([s*.121,.001,.062],[s,.61,.7]);
 rays(m,P,.064,8);
 stone(m,small,P,.033,archer?amber:garnet,gold,1.12);
}

// A flared collar wraps behind the helmet. The outer fold drops low on
// the chest and curls back under the chin so the head can still turn.
function mantle(m,small,archer,dye){
 const n=small?20:36;
 const width=archer?.91:1,folded=hasGraphicsChoice();
 const profile=[
  [.184,.39,.168],[.21,.422,.173],[.20,.451,.156],
  [.222,.491,.172],[.225,.501,.176],[.193,.512,.142],[.115,.44,.116]
 ];
 const folds=[0,2,1,2,2,3,0];
 const edge=(a,j)=>{
  const u=cos(a),v=sin(a),k=u*u;
  const [x,h,z]=profile[j];
  const fold=.013*sin(4*a+.65*j);
  const drop=folded?.018*Math.max(0,u)**2+.009*Math.abs(v)**3:0;
  return [width*(x+fold)*v,h-drop-.063*u-.048*Math.max(0,u)+.016*k+.014*sin(3*a+.44*j),
   width*(z+fold)*u+.013*v];
 };
 const row=j=>line(n,t=>edge(t*TAU,j)).slice(0,n);
 let last=row(0);
 for(let j=1;j<=6;j++){
  const next=row(j);
  m.join(last,next,i=>j===4?gold[2]:tint(dye[folds[j]],.96+.11*cos(TAU*i*5/n)),j===4?METAL:folded&&j<4?BROCADE:ENAMEL);
  last=next;
 }
 // Chased wheat on both sides of the collar. The little gold leaves
 // lie on the folded ring and keep clear of the moving gorget.
 for(const s of sides){
  const stem=(t,d=0)=>{
   const a=s*(.044+1.24*t);
   return shift(edge(a,1),sin(a)*(.007+d),0,cos(a)*(.011+d));
  };
  wire(m,line(small?7:13,t=>stem(t)),.0036,gold[2]);
  const count=small?4:7;
  for(let i=0;i<count;i++){
   const t=i/count;
   for(const sign of sides){
    const q=shift(stem(t+.64/count,.004),0,sign*.013);
    const tip=shift(stem(t+.94/count),0,sign*.024);
    const point=shift(stem(t+.37/count,.004),0,sign*.009);
    m.tri(stem(t),q,point,gold[3],METAL);
    m.tri(point,q,tip,gold[2],METAL);
   }
  }
 }
}

// A sun clasp hangs from the two original rivets of the gorget.
function pectoral(m,small,archer,dye){
 mantle(m,small,archer,dye);
 const z=archer?.153:.195;
 for(const s of sides){
  const chain=line(9,t=>[s*.137*t,.25+.102*t*t,z+.012-.076*t*t]);
  wire(m,chain,.005,gold[2]);
  if(!small)for(let i=4;i<=8;i+=2)m.oval(chain[i],[.008,.008,.008],cream[2],ENAMEL,5,3);
 }
 const c=[0,.236,z+.014],P=frame(c,[0,.09,1]);
 m.rod(P(0,0,-.045),P(0,0,-.003),.048,.065,lapis[1],ENAMEL,12);
 rays(m,P,.094,8);
 stone(m,small,P,.043,archer?sapphire:garnet,gold,1.26);
}

// Bells hang between the two forks of the old rack. The head, the
// articulated jaw, and the striking horn keep their separate pivots.
function chimes(m,small){
 for(const s of sides){
  const outer=[s*.407,.428,-.142],inner=[s*.369,.412,.005];
  const hook=[s*.35,.384,.087];
  wire(m,[outer,[s*.412,.474,-.051],inner,hook],.008,gold[2]);
  wire(m,[hook,[s*.322,.361,.071],[s*.269,.262,.052]],.004,gold[2]);
  bell(m,hook,1.35,small);
  // The split points spring from the gilt band just above the eye.
  // None of these blades protrude ahead of the original striking horn.
  for(let j=0;j<3;j++){
   const quill=(t,v,h)=>[
    s*(.046+.067*j+(.042+.049*j)*t+.038*v),
    .096+.019*j+(.233+.019*j)*t-.017*v,
    .201-.043*j-(.07+.014*j)*t+.029*h+.018*sin(t*PI)
   ];
   leaf(m,small,quill,gold,gold,8,true);
  }
  const rib=[[.018*s,.073,.234],[.126*s,.118,.205],[.221*s,.155,.137],[.329*s,.242,.06]];
  wire(m,rib,[.011,.024,.019,.003],gold[2]);
 }
}

// A fluted gold circlet. Follow the oval section of the helmet to place
// the pearls at the base of the raised plates, just above the eye slit.
function circlet(m,small,x,y,z,h,dye,gem){
 const n=small?24:48;
 const point=(a,t)=>[
  x*sin(a)*(1+.12*t),y+t*h*(.72+.28*cos(a*12)),z*cos(a)*(1+.074*t)
 ];
 const row=t=>line(n,a=>point(a*TAU,t)).slice(0,n);
 const base=row(0),edge=row(.19),top=row(1);
 m.join(base,edge,gold[2],METAL);
 m.join(edge,top,i=>dye[Math.floor(i*24/n)%2+1],ENAMEL);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  wire(m,[point(a-PI/12,1),point(a,1),point(a+PI/12,1)],.005,gold[2]);
  wire(m,[point(a,0),point(a,1)],.004,gold[1]);
  const P=frame(point(a,.52),[sin(a),.01,cos(a)]);
  stone(m,small,P,h*.23,i%2?cream:gem,gold,1.59);
 }
}

function choir(m,small,archer){
 if(!archer){
  // The Knight's original halo is part of the backplate, so the crown
  // stops below its inner edge and leaves the central point exposed.
  circlet(m,small,.177,.235,.209,.114,lapis,garnet);
  for(const s of sides){
   const p=[s*.201,.207,.018],hook=[s*.223,.091,.019];
   wire(m,[p,shift(p,s*.016),hook],.005,gold[2]);
   stone(m,small,frame(p,[s,.18,.41]),.044,garnet);
   bell(m,hook,.85,small);
  }
 }else{
  // Two enamel wings fasten to the seams of the Cantor's red hood.
  for(const s of sides){
   const pivot=[s*.192,.213,.134];
   wire(m,[pivot,[s*.145,.321,.173],[s*.03,.385,.188]],.009,gold[2]);
   for(let i=0;i<4;i++){
    leaf(m,small,(t,v,h)=>[
     s*(.164+(.119+.028*i)*t+.042*v),.186+(.36-.057*i)*t-.029*v+.048*sin(PI*t),
     .115-(.139+.029*i)*t+.027*h
    ],i%2?vermilion:lapis,gold,7,true);
   }
   const P=frame(pivot,[s*.86,0,1]);
   rays(m,P,.087,8);
   stone(m,small,P,.045,amber);
  }
  const P=frame([0,.388,.189],[0,.41,1]);
  rays(m,P,.103,8);
  stone(m,small,P,.049,sapphire,gold,1.38);
 }
}

// The late patrols have rigid visor, muzzle and engine pivots. Each
// carries one new draw, even on the two independently sighting machines.
function visor(m,small,type){
 const mason=type==='mason',kite=type==='kite';
 if(kite){
  for(const s of sides){
   for(let j=0;j<4;j++){
    plume(m,small,(t,v,h)=>[
     s*(.13+(.176+.027*j)*t+.035*v),.198+(.314-.056*j)*t+.069*sin(PI*t)-.053*v,
     .057-(.313+.021*j)*t+.015*h+.031*v
    ]);
   }
   const P=frame([.161*s,.206,.06],[s,.17,.5]);
   rays(m,P,.083,8);
   stone(m,small,P,.045,sapphire,gold);
  }
  return;
 }
 const dye=mason?ochre:malachite;
 const gem=mason?garnet:sapphire;
 if(mason)circlet(m,small,.169,.261,.169,.166,dye,gem);
 else circlet(m,small,.153,.223,.146,.096,dye,gem);
 for(const s of sides){
  const pivot=[s*(mason?.157:.135),mason?.245:.211,.069];
  const hook=shift(pivot,s*.043,-.111,-.026);
  wire(m,[pivot,shift(pivot,s*.029,-.023),hook],.006,gold[2]);
  bell(m,hook,mason?1.24:.91,small);
  const P=frame(pivot,[s,.18,.67]);
  rays(m,P,.056,8);
  stone(m,small,P,.029,gem);
 }
}

// Three swept blades form a narrow crest between the ears. The smaller
// version also fits between the eel's two lightning horns.
function aigrette(m,small,p,dye,k,side=lapis){
 for(let i=-1;i<=1;i++){
  leaf(m,small,(t,v,h)=>shift(p,
   k*(i*.107*t+.046*v),k*((.312-.053*Math.abs(i))*t-.022*i*v),
   k*(-.153*t+.038*sin(PI*t)+.024*h)
  ),i===0?dye:side,gold,8,true);
 }
 const P=frame(shift(p,0,.061*k,-.007*k),[0,.61,1]);
 rays(m,P,.081*k,8);
 stone(m,small,P,.04*k,dye===vermilion?amber:garnet,gold,1.23);
}

function escort(m,small,type){
 if(type==='crane'){
  // Keep the long folding neck free. The gilded pin follows the keel.
  const P=frame([0,.018,.316],[0,.114,1]);
  rays(m,P,.106,8);
  stone(m,small,P,.053,garnet);
  for(const s of sides){
   const hook=[s*.129,-.044,.237];
   wire(m,[P(),[s*.102,.088,.269],hook],.007,gold[2]);
   bell(m,hook,1.05,small);
  }
 }else if(type==='bull'||type==='wolf'||type==='eel'){
  const serpent=type==='eel',bull=type==='bull';
  aigrette(m,small,[0,bull?.201:.141,serpent?.064:.161],
   bull?ochre:serpent?gold:wing,bull?1.08:serpent?.89:.73);
 }else if(type==='sentinel'||type==='coil'){
  // Six wings issue from two bronze eye sockets. The moving lids and
  // central pupil stay clear even in the high, three-quarter attack view.
  const dye=type==='sentinel'?sapphire:amber;
  for(const s of sides){
   for(let i=-1;i<=1;i++){
    leaf(m,small,(t,v,h)=>[
     s*(.155+(.224-.076*Math.abs(i))*t-.037*i*v),
     i*(.213*t+.045*sin(PI*t))+.048*v,
     .022-.167*t+.052*sin(PI*t)+.027*h
    ],i===0?gold:dye,gold,8,true);
   }
   const P=frame([s*.189,0,.052],[s*.26,0,1]);
   rays(m,P,.071,8);
   stone(m,small,P,.037,garnet);
  }
 }else visor(m,small,type);
}
const joints={
 mason:'Visor',duelist:'Visor',kite:'Visor',wolf:'Brow',bull:'Brow',
 eel:'Antennae',crane:'Keel',sentinel:'Eye of the prison',coil:'Eye of the prison'
};

function fit(parent,material,name,draw){
 const m=new Forge();
 draw(m);
 const mesh=m.bake(parent,material||parent.material);
 mesh.name=name;
 mesh.userData.v4Fitting=true;
}

function watch(actor,small,opening,family){
 const head=direct(actor.neck),armour=direct(actor.torso),bow=actor.ranger;
 const dye=opening?(bow?fir:crimson):uniform[family]||(bow?crimson:indigo);
 dyeCloth(actor,family,dye);
 if(opening){
  // The original artist marked the crest seam. Use it without deleting
  // geometry or altering the visor, facial UVs or the live bowstring.
  const seam=actor.neck.userData.crestStart;
  if(Number.isInteger(seam))head.geometry.setDrawRange(0,seam);
  const old=head.getObjectByName(bow?'Ibis flight':'Broken sun');
  if(old)old.visible=false;
  fit(head,armour.material,bow?'Kingfisher diadem':'Mitre of the submerged bell',m=>(bow?diadem:mitre)(m,small));
 }
 if(hasGraphicsChoice())watchArmour(actor,opening,small,dye);
 fit(armour,null,'Enamel pectoral',m=>pectoral(m,small,bow,dye));
 for(const {sign,shoulder} of actor.arms){
  fit(direct(shoulder),null,'Pinion '+sign,m=>armFan(m,small,sign,bow,dye));
 }
}

export function vestFoes(art,units,state){
 const canvas=art.gl?.domElement;
 const small=mobileDisplay()||Math.min(canvas?.clientWidth||globalThis.innerWidth||Infinity,canvas?.clientHeight||globalThis.innerHeight||Infinity)<=560;
 const opening=units.mire?.root.name==='Fen Warden'&&!units.mire.root.userData.company;
 for(const unit of state.units){
  const actor=units[unit.id];
  if(unit.side!=='enemy'||!actor?.root||actor.wolf||fitted.has(actor))continue;
  const family=enemyFamily(unit.name);
  if(actor.royalBoar&&!actor.riverHound){
   dyeCloth(actor,family);
   if(hasGraphicsChoice()){
    bristleBoar(actor,opening?'glassfen':units.mire?.root.userData.company,small);
    fitHerd(actor,family,fur[family],small);
   }
   const head=direct(actor.neck);
   if(opening)fit(head,null,'Bells of the fen',m=>chimes(m,small));
   else{
    const dye=family==='glassfen-thorn'?gold:family==='ram'||family==='ibex'?snow:
     family==='wolf'?wing:family==='hound'?crimson:ochre;
    fit(head,null,'Herald plume',m=>aigrette(m,small,[0,.19,.18],dye,.54,dye));
   }
  }else if(actor.fen&&actor.neck)watch(actor,small,opening,family);
  else if(actor.head&&actor.limbs){
   dyeCloth(actor,family,actor.stave?crimson:indigo);
   fit(direct(actor.head),null,'Choir circlet',m=>choir(m,small,!!actor.stave));
  }else if(Object.prototype.hasOwnProperty.call(joints,actor.type)){
   dyeCloth(actor,family,uniform[family]);
   const host=actor.root.getObjectByName(joints[actor.type]);
   if(host)fit(host,null,'Processional '+actor.type,m=>escort(m,small,actor.type));
  }
  fitted.add(actor);
 }
}
