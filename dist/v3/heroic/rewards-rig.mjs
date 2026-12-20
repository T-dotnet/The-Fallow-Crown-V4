// Heroic fittings are rigid parts of the existing animated joints. A blade
// keeps its wrist, floor-contact solver and effects trail. The archer's
// articulated bow and the two lanterns keep their working parts as well.
import {Forge,PI,TAU,sin,cos,shift,arc,lerp,zero,METAL,STEEL,LEATHER,ENAMEL,GLOW} from '../../shrine/forge.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {direct,engrave,remake} from '../../v2/glassfen/foes-craft.mjs';
import {frame,leaf,rays,stone,gold,silver,garnet,amber,crystal,sapphire} from '../glassfen/regalia-craft.mjs';
import {heroicSet} from './rewards.mjs';

const sides=[-1,1];
const metal={
 earth:{plate:['181d35','313c53','6d7183'],enamel:garnet,stone:amber,rim:gold},
 ice:{plate:['102846','246998','90d9ef'],enamel:sapphire,stone:crystal,rim:silver},
 storm:{plate:['1d1945','513777','9472dc'],enamel:['193767','17687d','33d5c8'],stone:['321f67','7933ad','be8bff','fdf7ff'],rim:gold},
 fire:{plate:['080e1b','1a1626','544255','b57047'],enamel:garnet,stone:['7e1d11','f23e12','ffaa13','fffac7'],rim:gold}
};
const wire=(m,path,r=.004,c=gold[2])=>m.tube(path,r,c,METAL,5);
const dressed=new WeakSet();

function star(m,p,n,r,scheme,small,bright=false){
 const plane=frame(p,n);
 rays(m,plane,r,scheme===metal.ice?12:8,scheme.rim);
 stone(m,small,plane,r*.613,scheme.stone,scheme.rim,1.08);
 if(bright)m.oval(plane(0,.001,r*.396),[.007,.008,.004],scheme.stone[3],GLOW,6,3,.14);
}
function pommel(m,base,scheme,small){
 const {rim,enamel,plate}=scheme;
 m.lathe(zero,[[base,.018],[base+.045,.023],[-.086,.017],[.081,.018],[.103,.026]],plate[0],LEATHER,9);
 for(let i=0;i<8;i++){
  const y=-.086+i*.022;
  m.lathe(zero,[[y,.018],[y+.008,.02],[y+.01,.018]],i%2?rim[2]:rim[1],METAL,8);
 }
 m.lathe(zero,[[base,.014],[base+.016,.036],[base+.044,.026],[base+.049,.023]],enamel[1],ENAMEL,8);
 for(const d of sides)stone(m,small,frame([0,base+.022,.026*d],[0,0,d]),.017,scheme.stone,rim);
}

function maul(m,tip,k,small){
 const y=tip-.147;
 const {plate,rim,enamel}=k;
 m.lathe(zero,[[.073,.022],[.112,.037],[.18,.023],[y-.118,.026],[y-.074,.058],[y+.096,.058],[tip,.012]],
  (j,i)=>j===2?i%2?plate[1]:plate[0]:rim[j%4],METAL,10);
 for(let i=0;i<4;i++){
  const h=.125+(y-.281)*i/3;
  m.lathe(zero,[[h,.026],[h+.008,.031],[h+.017,.027]],rim[2],METAL,9);
 }
 // Octagonal cheeks, dark return faces, steps of sunstone and iron shoes.
 const ring=(x,r)=>Array.from({length:8},(_,i)=>[x,y+r*sin((i+.5)*PI*.25),r*.819*cos((i+.5)*PI*.25)]);
 for(const s of sides){
  const steps=[[0,.114],[.056,.13],[.067,.099],[.14,.096],[.153,.117],[.184,.113],[.201,.086]];
  let row=ring(0,.114);
  for(let j=1;j<steps.length;j++){
   const [x,r]=steps[j],next=ring(s*x,r);
   m.join(row,next,i=>j===3?plate[i%3]:j===5?enamel[1]:rim[1+i%3],j===3?STEEL:METAL);
   row=next;
  }
  m.fan(row,plate[0],STEEL,[.213*s,y,0]);
  star(m,[s*.207,y,0],[s,0,0],.07,k,small);
  star(m,[0,y,s*.102],[0,0,s],.101,k,small,true);
  for(const z of sides)for(let i=0;i<4;i++){
   const dy=(i-1.5)*.032;
   wire(m,[[.067*s,y+dy,.077*z],[.147*s,y+dy,.077*z]],.005,rim[i%2?2:1]);
  }
 }
}

function glaive(m,tip,k,small){
 const base=tip-.471;
 const {rim}=k;
 m.lathe(zero,[[.077,.018],[.108,.031],[.137,.022],[base-.043,.025],[base,.039],[base+.088,.026]],
  (j,i)=>j===2?i%2?'276093':'16336a':rim[j%4],STEEL,9);
 const blade=(u,v,h)=>[.043*sin(PI*u)+.096*v,base+.471*u,.028*h];
 leaf(m,small,blade,crystal,silver,13,true);
 for(const d of sides){
  // Antler crossguard. The silver rail forks twice and closes on a blue star.
  const path=[[.016,-.025],[.086,.022],[.134,.118],[.142,.177]].map(([x,y])=>[d*x,base+y,0]);
  m.tube(path,[.02,.022,.014,.001],gold[2],METAL,7,true);
  for(let j=0;j<2;j++){
   const start=lerp(path[j],path[j+1],.72),end=shift(start,d*(j?.064:-.011),.086);
   m.rod(start,end,.014,0,rim[3],STEEL,6);
  }
  star(m,[0,base+.018,.025*d],[0,0,d],.07,k,small,true);
  const a=[d*.022,.135,0],b=[d*.024,base-.024,0];
  wire(m,[a,b],.004,rim[2]);
 }
}

function sabre(m,tip,k,small){
 const {rim,stone:opal}=k;
 const base=.126;
 // Sweep back into the solver's original tip so the light follows the steel.
 const cut=(u,v,h)=>[.073*sin(PI*u)+v*(.049+.024*u),base+(tip-base)*u,.02*h];
 leaf(m,small,cut,opal,silver,15,true);
 for(const s of sides){
  const bolt=[[0,0],[.055,.046],[.057,.011],[.104,.081],[.102,.045],[.172,.108]]
   .map(([x,y])=>[s*x,base+y,0]);
  m.tube(bolt,[.022,.025,.02,.02,.013,.001],rim[2],METAL,6,true);
  for(let j=0;j<3;j++){
   const quill=(u,v,h)=>[s*(u*(.172-.027*j)+.007*j-.008*v),base-.018*j+(.073-.043*j)*u-.011*sin(PI*u)+.016*v,.012*h];
   leaf(m,small,quill,k.enamel,gold,6);
  }
  star(m,[0,base,.019*s],[0,0,s],.066,k,small,true);
  const zigzag=Array.from({length:9},(_,i)=>{
   const u=.125+i*.095;
   return shift(cut(u,0,1.04),i%2?.012:-.014,0,.002*s);
  });
  for(const p of zigzag)p[2]*=s;
  m.tube(zigzag,.0037,'97ffff',GLOW,5);
 }
}
// A return blade like the wolf's paw. The dark fuller and the thin vein
// of fire are chased into both cheeks so they read on either swing.
function scythe(m,tip,k,small){
 const {plate,rim,enamel}=k,hub=tip-.086;
 m.lathe(zero,[[.076,.023],[.107,.03],[.14,.02],[hub-.165,.024],[hub-.106,.036],
  [hub-.086,.031],[hub,.045],[tip-.048,.033],[tip,.004]],
  (j,i)=>j===2?i%2?plate[1]:enamel[0]:rim[j%4],METAL,10);
 for(let i=0;i<5;i++){
  const y=.141+(hub-.32)*i/4;
  m.lathe(zero,[[y,.023],[y+.008,.026],[y+.017,.023]],i%2?rim[2]:enamel[1],METAL,8);
 }
 const path=(u,v,z)=>{
  const a=u*1.438, r=.38+.063*v*(.59+.47*sin(PI*u)-.59*u);
  return [r*sin(a),hub-.38+r*cos(a),z*.026*(1-.944*u)];
 };
 let row;
 for(let i=0,n=small?12:19;i<=n;i++){
  const u=i/n,step=[[1,0],[.78,.72],[.48,1],[.08,.83],[-.55,.52],[-1,0],
   [-.55,-.52],[.08,-.83],[.48,-1],[.78,-.72]].map(([v,h])=>path(u,v,h));
  if(i) m.join(row,step,j=>[rim[2],rim[1],plate[0],enamel[1],rim[3],rim[3],enamel[1],plate[0],rim[1],rim[2]][j],STEEL);
  row=step;
 }
 m.fan(row,rim[3],METAL,path(1,0,0));
 for(const d of sides){
  m.tube(Array.from({length:11},(_,i)=>path(.044+i*.09,.131,.916*d)),.0037,'ff8918',GLOW,5);
  star(m,[0,hub,.044*d],[0,0,d],.084,k,small,true);
 }
 // The flared, split heel resembles a ripe ear of wheat.
 for(let i=0;i<3;i++){
  const ear=(u,v,h)=>[-.005-(.128-.018*i)*u,hub-.035*i+(.057-.059*i)*u+.028*v,.018*h];
  leaf(m,small,ear,i===1?enamel:rim,rim,7,true);
 }
}
function blade(m,element,role,small){
 const k=metal[element];
 const tip=role==='scout'?1.305:.844;
 const base=({scout:-.64,mage:-.59,guard:-.365})[role]||-.14;
 pommel(m,base,k,small);
 ({earth:maul,ice:glaive,storm:sabre,fire:scythe})[element](m,tip,k,small);
}
function weapon(rig,item,small){
 const {sword,id}=rig,element=item.element;
 if(id==='archer'||id==='healer'){
  // Keep the string and nock aligned for a full draw, and the light on
  // the lamp's wick. The awarded weapon rides in a crossed baldric.
  engrave(direct(rig.torso),m=>{
   const arm=new Forge();
   blade(arm,element,'mara',true);
   const p=[-.122,.052,-.212];
   m.stamp(arm,p,0,.824,0,-.719);
   wire(m,[[.139,.374,-.098],[.058,.308,-.222],[-.08,.114,-.216],[-.135,.018,-.114]],.025,'68251d');
   wire(m,[[.143,.374,-.112],[.052,.308,-.246],[-.082,.114,-.239],[-.131,.018,-.13]],.006);
  });
  engrave(sword,m=>{
   if(id==='archer')for(const s of sides)star(m,[.005,s*.273,.107],[0,0,1],.057,metal[element],small,true);
   else for(const s of sides)star(m,[s*.084,.246,0],[s,.08,0],.062,metal[element],small,true);
  });
 }else{
  remake(sword,m=>blade(m,element,id,small));
  for(const child of sword.children)if(child.name==='Sun crystal')child.visible=false;
  sword.name=item.weapon;
  sword.userData.winter=true;
  sword.userData.tipY=id==='scout'?1.305:.844;
  sword.userData.gearRoll=-.924;
  sword.geometry.rotateY(sword.userData.gearRoll);
  if(element==='earth')sword.geometry.userData.wideHead={center:sword.userData.tipY-.147,radius:.246};
  if(element==='fire')sword.geometry.userData.wideHead={center:sword.userData.tipY-.213,radius:.453};
 }
 sword.userData.heroic=item.weapon;
}

// An articulated cap reaches over each shoulder. Each sheet, spike and
// feather is expressed in arm coordinates to follow parries and falls.
function shoulder(m,s,element,small){
 const k=metal[element],{plate,rim,enamel}=k;
 const n=small?10:14;
 const row=(r,y)=>Array.from({length:n},(_,i)=>{
  const a=i*TAU/n;
  return [s*(.038+r*sin(a)),y-.019*sin(a),r*1.07*cos(a)];
 });
 const levels=[[.116,-.047],[.126,-.031],[.114,.024],[.118,.042],[.083,.097],[.051,.114]];
 const rows=levels.map(([r,y])=>row(r,y));
 for(let j=1;j<rows.length;j++){
  const metal=j===1||j===3;
  m.join(rows[j-1],rows[j],i=>metal?rim[i%2+1]:j===2?enamel[1]:plate[1+i%2],metal?METAL:ENAMEL);
 }
 m.fan(rows.at(-1),plate[1],ENAMEL,[.038*s,.139,0]);
 star(m,[s*.043,.136,0],[s*.276,1,.05],.065,k,small);
 if(element==='earth'){
  for(let j=0;j<3;j++){
   const p=[s*.149,-.011,(j-1)*.067];
   m.box(p,[.045,.119,.061],plate[0],STEEL);
   for(const y of [-.041,.033])m.box(shift(p,0,y),[.049,.011,.062],rim[2],METAL);
  }
  star(m,[s*.168,-.006,.006],[s,.19,.124],.068,k,small);
 }else if(element==='fire'){
  // Black folded pelt beneath an ear of gilded wheat. A pair of
  // bone-coloured teeth hangs below the lit eye on the outer face.
  for(let j=0;j<7;j++){
   const a=(j-3)*.463;
   const fur=(u,v,h)=>{
    const r=.092+.092*u+.026*sin(PI*u)+.021*h;
    return [s*(.041+r*cos(a)+.045*v*sin(a)),.067-(j%2?.182:.146)*u,r*sin(a)-.045*v*cos(a)];
   };
   leaf(m,small,fur,plate,plate,6);
  }
  for(let j=0;j<3;j++){
   const spike=(u,v,h)=>[s*(.082+.113*u+.018*h),.039+(.137-.034*j)*u+.024*v,.028-.044*j-.074*u];
   leaf(m,small,spike,j===1?enamel:rim,rim,6,true);
  }
  for(const z of sides)m.tube([[s*.157,.014,z*.055],[s*.189,-.062,z*.053],[s*.194,-.139,z*.041]],
   [.02,.015,.001],'ffedb9',STEEL,6,true);
  star(m,[s*.188,.014,.017],[s,.421,.154],.064,k,small,true);
 }else{
  for(let j=0;j<4;j++){
   const ice=element==='ice';
   const wing=(u,v,h)=>[
    s*(.067+(.115-.016*j)*u+.028*sin(PI*u)+.016*h),
    .049-j*.023+u*((ice?.175:.112)-j*.048)+.032*v,
    .058-.031*j-u*(ice?.104:.181)+.013*v];
   leaf(m,small,wing,j%2?enamel:k.stone,rim,7,true);
  }
  star(m,[s*.138,.024,.073],[s,.28,.451],.061,k,small);
 }
}
function gorget(m,element,small){
 const k=metal[element],{rim,plate}=k;
 for(const d of sides){
  const edge=(t,y,r)=>[.133*sin(PI*t),.211+.138*(1-cos(t*PI))+y,d*(r*cos(t*PI)+.028)];
  const row=(y,r)=>Array.from({length:17},(_,j)=>edge(j/16-.5,y,r));
  const top=row(.043,.142),end=row(-.021,.151);
  m.join(top,end,i=>plate[i%2+1],ENAMEL,false);
  wire(m,top,.009,rim[1]);wire(m,end,.009,rim[2]);
  if(!small)for(let i=0;i<11;i++){
   const p=edge(-.45+.09*i,.013,.146);
   m.oval(p,[.009,.013,.009],i%2?rim[2]:rim[3],METAL,6,3);
  }
 }
}
function gem(m,element,small){
 const k=metal[element],r=element==='earth'?.076:.07;
 for(const d of sides){
  const p=[0,.261,d*.189],normal=[0,.214,d];
  const stamp=frame(p,normal);
  m.oval(shift(p,0,0,-d*.024),[.061,.077,.034],k.plate[0],STEEL,10,5);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   const o=stamp(.061*cos(a),.068*sin(a),.004);
   m.oval(o,[.008,.01,.007],k.rim[i%2+2],METAL,5,3);
  }
  if(element==='fire'){
   rays(m,stamp,.075,10,gold);
   stone(m,small,stamp,.047,k.stone,gold,1.71);
   const seed=(u,v,h)=>stamp(.016*sin(PI*u)+v*.008,(u-.5)*.117,.02+.014*sin(PI*u)+.006*h);
   leaf(m,small,seed,gold,gold,8,true);
   m.oval(stamp(-.009,.01,.031),[.007,.014,.004],k.stone[3],GLOW,6,3,.14);
  }else star(m,p,normal,r,k,small,true);
 }
}
export function dressRewards(art,heroes,state){
 const canvas=art.gl?.domElement;
 const small=mobileDisplay()||Math.min(canvas?.clientWidth||Infinity,canvas?.clientHeight||Infinity)<=560;
 for(const u of state.units){
  const hero=heroes[u.id],kit=u.heroic;
  if(u.side!=='hero'||!hero||!kit||dressed.has(hero))continue;
  const blade=heroicSet(kit.weapon),coat=heroicSet(kit.armour),jewel=heroicSet(kit.gem);
  if(blade)weapon(hero,blade,small);
  if(coat){
   for(const {sign,shoulder:pivot} of hero.arms){
    const mount=direct(pivot);
    engrave(mount,m=>shoulder(m,sign,coat.element,small));
    mount.userData.heroic=coat.armour;
   }
   engrave(direct(hero.torso),m=>gorget(m,coat.element,small));
  }
  if(jewel){
   const chest=direct(hero.torso);
   engrave(chest,m=>gem(m,jewel.element,small));
   chest.userData.heroic=jewel.gem;
  }
  dressed.add(hero);
 }
 return heroes;
}
