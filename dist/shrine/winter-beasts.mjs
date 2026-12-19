// The winter charge uses the same articulated jaw, eyes, neck, shoulder,
// hock and ground solver as Glassfen. These new meshes are sculpted at the
// animation pivots, so hooves, claws and horn tips settle against the floor.
import {Forge,PI,TAU,sin,cos,shift,arc,lerp,zero,rng,tint,blend,METAL,GLOW,CLOTH,GLAZE,gold,gilt,brass} from './forge.mjs';
import {star,stamp} from './road-craft.mjs';

import {LEATHER,ENAMEL,BROCADE,STEEL,FUR,HORN} from './materials.mjs';

const both=[-1,1],bone='f8e6bd',dark='140e19';
const rosters={
 scales:['ram','e2c39a','593826'],furrow:['hart','a3512d','eed799'],orchard:['boar','3a1c24','892b17'],
 weir:['wolf','a9c5cd','3c5361'],mill:['ox','63241c','f8ecd1'],letter:['hound','b5813a','362237'],
 rope:['ibex','766465','ebe3cd'],honey:['bear','633927','da9044'],saltroad:['ram','ddd3b1','382c42'],gorge:['hound','202135','535774']
};
const hoof=kind=>['hart','ram','ox','ibex','boar'].includes(kind);
const canine=kind=>kind==='wolf'||kind==='hound';
const Q=s=>(x,y,z)=>[x*s,y,z];
const mesh=part=>part.children.find(o=>o.isMesh);
const wire=(m,path,w,c=gold,n=5)=>m.tube(path,w,c,METAL,n);
function remodel(obj,name,draw){
 const model=new Forge();draw(model);
 obj.geometry.dispose();obj.geometry=model.geometry();
 obj.name=name;
}
function enamel(m,points,peak,c,trim=gold){
 const edge=points.map(q=>lerp(q,peak,.122));
 m.join(points,edge,trim,METAL);
 m.fan(edge,c,c===gold||c===gilt?METAL:ENAMEL,peak);
}
// Cross-sections in the animal's long axis. Relatively few continuous
// facets on the cheek, more pigment variation and short strokes at the ruff.
function loft(m,profile,c,n=18){
 let previous;
 for(const [j,[z,x,y,h]] of profile.entries()){
  const row=Array.from({length:n},(_,i)=>[x*sin(i*TAU/n),h+y*cos(i*TAU/n),z]);
  if(previous)m.join(previous,row,i=>typeof c==='function'?c(i,j):c,FUR);
  else m.fan(row.reverse(),typeof c==='function'?c(0,j):c,FUR);
  if(!j)row.reverse();
  previous=row;
 }
 m.fan(previous,typeof c==='function'?c(0,profile.length-1):c,FUR);
}
function fur(m,r,root,tip,w,c){
 const q=shift(lerp(root,tip,.46),0,.014,.013);
 const a=shift(root,w,r(-.007,.009),-.006),b=shift(root,-w,.007,.006);
 m.tri(a,b,q,c,FUR);m.tri(a,q,tip,tint(c,.87),FUR);m.tri(b,q,tip,tint(c,1.126),FUR);
}
function horn(m,path,radii,p,decor=true){
 // Each rib keeps the main tangent as the horn curls back on itself.
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],w=radii[j-1],v=radii[j],t=j/(path.length-1);
  const keratin=blend(p.hoof||'643319',bone,t*.94);
  m.rod(a,b,w,v,keratin,HORN,8,false);
  // Growth rings follow each taper. In profile the bands catch light on
  // their taller front edge, with softer ridges nearest the polished tip.
  if(decor&&v>.019){
   const at=u=>w+(v-w)*u;
   const f=j%2?.62:.35;
   m.rod(lerp(a,b,f),lerp(a,b,f+.09),at(f)*1.063,at(f+.09)*1.014,tint(keratin,.67),HORN,8,false);
   m.rod(lerp(a,b,f-.08),lerp(a,b,f),at(f-.08)*1.012,at(f)*1.063,tint(keratin,1.17),HORN,8,false);
  }
  if(j<path.length-1)m.oval(b,[v,v,v],blend(p.hoof||'68351c',bone,t*.87),HORN,7,3);
  if(decor&&j%2&&j!==path.length-1)
   m.rod(lerp(a,b,.146),lerp(a,b,.482),w*1.092,w*.954,j%4===1?gold:p.armor,j%4===1?METAL:ENAMEL,9,false);
 }
}
function antlers(m,p,kind,s){
 const F=Q(s);
 if(kind==='ram'){
  const spiral=Array.from({length:16},(_,i)=>{
   const a=TAU*(i/16+.093),t=i/15,r=.189-.071*t*t;
   return F(.149+.209*sin(t*2.166),.082+r*sin(a),-.033+r*cos(a));
  });
  spiral[0]=F(.102,.122,.043);
  horn(m,spiral,spiral.map((a,i)=>.072*(1-i/15)**.67+.003),p);
 }else if(kind==='ibex'){
  const arc=[F(.093,.113,.029),F(.141,.224,.042),F(.184,.349,-.019),F(.237,.486,-.156),
   F(.272,.562,-.311),F(.281,.566,-.459),F(.298,.534,-.597),F(.313,.468,-.687)];
  horn(m,arc,[.068,.068,.054,.041,.039,.027,.014,.001],p);
  for(let j=1;j<6;j++){
   const h=.058-j*.005;
   m.rod(arc[j],shift(arc[j],s*.016,h,.039),h,.009,brass,METAL,6);
  }
  for(let j=0;j<=2;j++)m.rod(F(.019*j,-.116,.199),F(.013*j,-.297,.113+.014*j),.021,0,p.fur,FUR,5);
 }else if(kind==='hart'){
  const beam=[F(.114,.112,.01),F(.188,.266,-.018),F(.299,.379,-.09),F(.409,.471,-.201),F(.456,.601,-.263)];
  horn(m,beam,[.043,.038,.025,.013,.002],p);
  for(let j=1;j<4;j++){
   const q=beam[j];
   horn(m,[q,shift(q,-.042*s,.11,.061),shift(q,-.071*s,.186,.121)],[.022,.017,.001],p,false);
   if(j===2)horn(m,[q,shift(q,.071*s,.081,.017),shift(q,.166*s,.146,.11)],[.021,.014,.001],p,false);
  }
 }else if(kind==='ox'){
  horn(m,[F(.102,.082,.021),F(.196,.167,.011),F(.312,.214,.06),F(.401,.271,.153),F(.422,.38,.213),F(.391,.491,.187)],
   [.098,.089,.065,.044,.023,.001],p);
 }
}
function head(m,r,kind,p){
 const hound=canine(kind),ox=kind==='ox',boar=kind==='boar',bear=kind==='bear';
 const w=hound?.858:bear||ox?1.113:1;
 const length=hound?.354:boar?.343:bear?.254:.284;
 const nose=boar?.113:ox?.124:bear?.107:hound?.071:.076;
 const {fur:coat,mark}=p;
 loft(m,[[-.128,.128*w,.132,.029],[-.057,.178*w,.166,.019],[.043,.183*w,.143,.017],
  [.123,.147,.122,.003],[.169,.107,.081,-.021],[length-.044,nose,.079,-.048],[length,nose*.908,.059,-.064]],
  (i,j)=>tint(j>4&&i>4&&i<14?mark:coat,i%3===0?.81:1));
 m.oval([0,boar?-.032:-.04,length],[nose,.059,boar?.037:.044],boar?'95504a':ox?'644444':dark,LEATHER,12,6);
 for(const s of both){
  const F=Q(s);
  m.oval(F(nose*.426,-.037,length+.039),[.019,.011,.008],dark,GLAZE,7,4);
  // Whiskers spring from paired follicles on the side of the muzzle.
  if(hound||bear)for(let i=0;i<4;i++){
   const u=i/3,q=F(nose*(.97-.11*u),-.046-.026*u,length-.047+.037*u);
   const tip=shift(q,s*(.092-.027*u),-.011-.046*u,-.052+.034*u);
   m.oval(q,[.0045,.004,.005],dark,LEATHER,5,3);
   m.tri(shift(q,0,.0017),shift(q,0,-.0017),tip,blend(mark,bone,.72),FUR);
  }
  // A highlighted cheek stripe, deep socket and flared brow.
  const A=F(.092,.066,.195),B=F(.153,.064,.159),C=F(.178,.088,.087);
  m.tube([A,B,C],[.013,.018,.012],mark,FUR,5);
  m.oval(F(.136,.028,.152),[.043,.038,.035],dark,GLAZE,9,5);
  wire(m,[F(.104,.051,.192),B,C],.006,gilt);
  wire(m,[F(.102,.003,.195),F(.147,-.008,.169),F(.17,.032,.097)],.005,p.armor);
  for(let j=0;j<11;j++){
   const x=r(.119,.161),y=r(-.064,.014),q=F(x,y,r(.033,.134));
   fur(m,r,q,shift(q,s*r(.057,.147),r(-.088,-.011),r(-.166,-.044)),r(.019,.046),blend(coat,mark,r(.049,.47)));
  }
  if(bear){
   m.oval(F(.143,.132,-.029),[.071,.078,.051],coat,FUR,10,5);
   m.oval(F(.149,.141,.009),[.045,.061,.026],'311820',LEATHER,8,4);
  }else{
   const side=hound?.187:.296,y=hound?.283:boar?.221:.151,z=hound?-.066:-.148;
   const path=[F(.092,.076,.064),F(side,y,z),F(side*.902,.044,-.143),F(.137,.021,-.077)];
   const fold=F(side*.813,y*.571,-.028);
   const inside=path.map(q=>lerp(q,fold,.23));
   m.panel(path,coat,FUR,.029);
   m.join(path,inside,tint(coat,1.18),FUR);
   m.fan(inside,blend(p.cloth,mark,.27),LEATHER,fold);
  }
  if(!hound&&!boar&&!bear)antlers(m,p,kind,s);
  const brow=[F(0,.162,.014),F(.1,.146,.012),F(.164,.093,.043),F(.136,.077,.148),F(.074,.042,.212),F(0,.014,length-.029)];
  enamel(m,brow,F(.074,.119,.133),p.armor,gold);
  wire(m,[F(.011,.156,.061),F(.074,.127,.148),F(.089,.078,.182)],.006,gilt);
  if(boar){
   for(let j=0;j<4;j++){
    const q=F(.021*j,.144,.069-j*.03);
    m.rod(q,shift(q,.026*s,.077+.093*sin(j*.971),-.126),.023,.002,p.edge,FUR,5);
   }
  }
 }
 if(ox){
  const loop=Array.from({length:23},(_,j)=>[.056*cos(j*TAU/22),-.096+.056*sin(j*TAU/22),length+.029]);
  wire(m,loop,.01,gold,6);
 }
 const noseBridge=[[0,.166,.019],[.041,.124,.14],[0,.021,length],[-.041,.124,.14]];
 enamel(m,noseBridge,[0,.109,.181],p.mail,gilt);
 star(m,[0,.098,.189],.029,p.glint,6);
 if(kind==='wolf'){
  for(const s of both)enamel(m,[[.146*s,.03,.107],[.204*s,.119,.038],[.211*s,.05,-.076],[.173*s,-.067,.006]],
    [.229*s,.054,.046],p.mail,gilt);
 }
}
function jaw(m,kind,p){
 const w=kind==='ox'||kind==='boar'?.109:.083,z=canine(kind)||kind==='boar'?.154:.111;
 m.oval([0,-.013,z],[w,.049,z*.997],p.mark,FUR,10,5);
 m.oval([0,.021,z],[w*.961,.024,z*.986],'671626',GLAZE,9,4);
 for(const s of both){
  const F=Q(s);
  if(kind==='boar'){
   horn(m,[F(.077,-.017,.204),F(.128,.006,.232),F(.192,.078,.242),F(.201,.156,.183),F(.183,.193,.127)],
    [.039,.046,.032,.018,.001],p);
  }else if(canine(kind)||kind==='bear'){
   for(let i=0;i<5;i++){
    const q=F(w*(1-i*.083),.039,z*(1.015+i*.141));
    m.rod(q,shift(q,0,i===3?.089:.043,.006),i===3?.019:.011,.001,bone,HORN,5);
   }
  }
 }
}

// Draped saddle textile follows the curvature of the ribs. Draw individual
// bells, embroidery and fringe on its lower hem where they read in profile.
function saddle(m,p,s,kind,id,w,h){
 const F=Q(s);
 const at=(u,v,d=0)=>{
  const a=v*1.82,z=u*.192-.048;
  const r=(1-.057*u*u);
  return F(sin(a)*(w*r+.025+d),.061+cos(a)*(h*r+.033+d),z);
 };
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){
  const u=i/3-1,v=j/5;
  m.quad(at(u,v),at(u+1/3,v),at(u+1/3,v+.2),at(u,v+.2),
   j===4?i%2?p.dark:p.armor:j===2&&i%2?p.edge:p.cloth,j===4?CLOTH:BROCADE);
 }
 // Echo the pointed windows of the winter priory in the woven hem.
 // Thread follows the ribs even where the cloth curves under the belly.
 for(let i=0;i<12;i++){
  const u=(i+.5)/6-1;
  const left=at(u-.07,.936,.005),peak=at(u,.829,.005),right=at(u+.07,.936,.005);
  const mid=at(u,.895,.006);
  m.tri(left,peak,mid,i%2?p.trim:gilt,METAL);
  m.tri(mid,peak,right,i%2?brass:gold,METAL);
 }
 for(const v of [.797,.974]){
  wire(m,Array.from({length:7},(_,j)=>at(j/3-1,v,.003)),.004,gilt);
 }
 for(let j=0;j<=6;j++){
  const q=at(j/3-1,.973,.004);
  m.rod(q,shift(q,.036*s,j%2?-.023:-.057,-.024),.014,.004,j%2?p.edge:gold,CLOTH,5);
 }
 if(id==='saltroad'){
  // Two wax-stamped salt panniers tied to the caravan animal.
  const bag=F(w+.048,.143,-.118);
  m.box(bag,[.153,.201,.275],p.dark,LEATHER);
  m.box(shift(bag,0,.098,0),[.17,.029,.291],p.cloth,LEATHER);
  for(const z of both){
   m.box(shift(bag,0,.008,.093*z),[.173,.232,.021],gold,METAL);
  }
  stamp(m,shift(bag,s*.082,0,0),PI*.5*s,1,t=>{
   t.oval(zero,[.048,.052,.017],'ae2a16',ENAMEL);
   star(t,[0,0,.018],.037,gilt,6);
  });
 }else if(kind==='hound'||kind==='wolf'){
  const night=id==='gorge';
  for(let i=0;i<6;i++){
   const k=i/5,root=F(w*(1.027-.34*k),.1+.156*k,.183-.12*k);
   const end=shift(root,s*(.184-.028*k),.031+.282*k,-.236-.061*k);
   const fold=shift(lerp(root,end,.471),.029*s,.034,.021);
   enamel(m,[root,shift(fold,-.021*s,.039,.037),end,shift(fold,-.018*s,-.067,-.051)],
    fold,night?i%2?p.armor:p.mail:kind==='wolf'?i%2?p.mail:bone:i%2?gold:gilt,night?gilt:p.trim);
  }
 }else{
  const face=at(0,.655,.038);
  enamel(m,[at(0,.31),at(.68,.601),at(0,.934),at(-.68,.601)],face,p.armor,gilt);
  stamp(m,face,PI*.5*s,1,t=>star(t,[0,0,.002],.039,p.glint,kind==='bear'?6:8));
 }
}
function trunk(m,r,kind,p,id,lift){
 const slight=kind==='hart'||kind==='ibex'||kind==='hound',big=kind==='bear'||kind==='ox';
 const w=slight?.239:big?.317:.294,h=slight?.217:big?.285:.254;
 loft(m,[[-.439,w*.369,h*.486,.023],[-.356,w*.741,h*.807,.038],[-.239,w*.929,h*.97,.047],
  [-.109,w,h,.061],[.027,w,h,.061],[.171,w*.979,h*1.054,.051],[.262,w*.812,h*.934,.029],[.341,w*.524,h*.594,-.021]],
  (i,j)=>tint(i>=7&&i<=11?p.mark:p.fur,1+.07*sin(i*3+j*.31)));
 if(lift>.109){
  // The grazing hart carries its head above the shoulders. The neck tapers
  // into the skull so the lower jaw still has room to open on a charge.
  m.lathe([0,0,.273],[[-.047,.168,.132],[.061,.177,.146],[lift*.82,.138,.124,0,.008],[lift+.048,.118,.101,0,.02]],
   (j,i)=>i===0||i===15?p.mark:p.fur,FUR,16,0,.48);
  for(const s of both)wire(m,[[.13*s,.071,.358],[.086*s,.133,.391],[0,.106,.428]],.011,gold);
 }
 for(const s of both){
  const F=Q(s);
  saddle(m,p,s,kind,id,w,h);
  // Shag and mane sit between the shoulder joints and the jaw.
  for(let j=0;j<(big?62:42);j++){
   const t=r(-.88,1.42),length=r(.079,.17),z=r(.079,.236);
   const q=F(w*cos(t)*.934,.054+h*sin(t)*.921,z);
   const color=blend(p.fur,p.mark,r(.053,.62));
   fur(m,r,q,shift(q,s*length*cos(t)*.82,length*(sin(t)-.276),-length*.693),r(.013,.052),color);
  }
  for(let j=0;j<13;j++){
   const q=F(r(.08,.191),r(-.157,-.087),.236);
   fur(m,r,q,shift(q,r(.014,.047)*s,-r(.068,.137),r(.046,.097)),.036,blend(p.mark,p.fur,r(.059,.638)));
  }
  if(kind==='boar'){
   for(let j=0;j<12;j++){
    const z=.233-j*.053,y=.273+.084*cos(4*z);
    const q=F(r(.012,.065),y-.051,z);
    m.rod(q,shift(q,.032*s,.081+.152*cos(3*z),-.134),.043,.001,j%3?p.mark:dark,FUR,6);
   }
  }
  const harness=[F(.063,.21,-.343),F(w*.812,.176,-.275),F(w+.023,.104,-.177),F(w+.023,.126,.069),F(w+.021,.094,.177),F(.197,-.112,.294),F(0,-.183,.339)];
  m.tube(harness,.023,p.dark,LEATHER,8);
  wire(m,harness.map(q=>shift(q,.012*s,.016,.009)),.008,gold);
  for(let j=1;j<6;j++){
   const a=shift(harness[j],.014*s,.011,.014);
   m.oval(a,[.014,.014,.014],j===3?p.glint:gilt,METAL,6,3);
  }
 }
 enamel(m,[[0,-.119,.354],[.074,-.187,.342],[0,-.275,.343],[-.074,-.187,.342]],[0,-.19,.376],p.armor,gilt);
 star(m,[0,-.19,.38],.042,p.glint,kind==='bear'?6:8);
}
function legs({thigh,shank,foot,side,front},kind,p){
 const F=Q(side),w=kind==='bear'||kind==='ox'?.108:kind==='hart'||kind==='ibex'?.069:.089;
 remodel(mesh(thigh),kind+' haunch',m=>{
  m.oval([0,-.067,0],[w*1.18,.207,w*1.43],p.fur,FUR,11,6);
  if(!front)return;
  enamel(m,[F(w*.81,.076,0),F(w,.012,.114),F(w*1.11,-.108,.109),F(w,-.211,.011),
   F(w,-.1,-.116),F(w,.008,-.11)],F(w*1.438,-.061,.014),p.armor,gold);
  for(const s of both){
   wire(m,[F(w*1.153,-.106,s*.081),F(w*1.455,-.07,0),F(w*1.132,.01,s*.048)],.005,gilt);
  }
 });
 remodel(mesh(shank),kind+' hock',m=>{
  m.lathe(zero,[[-.248,w*.612],[-.186,w*.637],[-.114,w*.547],[-.068,w*.835],[.003,w*.943],[.048,w*.575]],j=>j<2?p.mark:p.fur,FUR,9,0,.42);
  m.lathe(zero,[[-.203,w*.777],[-.182,w*.763],[-.109,w*.816],[-.098,w*.85]],j=>j===1?p.armor:gold,STEEL,9);
  // Uneven cuffs of hair above each greave, independent of the hoof pivot.
  for(let i=0;i<7;i++){
   const a=TAU*(i+.22*side)/7;
   m.tri(arc(zero,a-.32,w*.85,-.058),arc(zero,a+.32,w*.85,-.058),
    arc(zero,a+.1,w*.92,-.105-.014*(i%3)),blend(p.fur,p.mark,i%2?.29:.56),FUR);
  }
 });
 remodel(mesh(foot),kind+' '+(hoof(kind)?'hoof':'paw'),m=>{
  if(hoof(kind)){
   for(const s of both)m.lathe([w*.381*s,0,.014],[[-.074,w*.402,w*.989,0,.014],[-.044,w*.437,w*.971,0,.014],[-.016,w*.391,w*.766],[.022,w*.282,w*.617]],
    i=>i===1?'382733':dark,HORN,8);
  }else{
   m.oval([0,-.016,.031],[w,.057,.091],p.mark,FUR,9,4);
   for(let j=-1;j<=1;j++){
    const q=[j*w*.618,-.032,.094-.02*Math.abs(j)];
    m.oval(q,[w*.391,.042,.053],p.fur,FUR,7,4);
    m.rod(shift(q,0,0,.038),shift(q,j*.011,-.031,.096),.018,.001,bone,HORN,6);
   }
  }
 });
}
function tail(m,r,kind,p){
 const dog=canine(kind),ox=kind==='ox',boar=kind==='boar';
 if(boar){
  m.tube(Array.from({length:21},(_,j)=>[j*.003,.056+.073*sin(j*.462),-.107+.106*cos(j*.462)]),.014,p.mark,FUR,7);
  return;
 }
 const path=dog?[zero,[0,.034,-.077],[0,.124,-.173],[0,.249,-.222],[0,.324,-.19],[0,.374,-.098]]:
  ox?[zero,[0,-.034,-.072],[0,-.113,-.128],[0,-.172,-.136],[0,-.217,-.141],[0,-.264,-.166]]:
  [zero,[0,.036,-.074],[0,.072,-.128],[0,.096,-.153],[0,.126,-.17],[0,.136,-.17]];
 m.tube(path,ox?[.036,.022,.017,.016,.031,.004]:[.052,.066,.059,.044,.032,.002],p.fur,FUR,8);
 for(let i=0;i<18;i++){
  const j=ox?4:Math.floor(r(1,5)),a=shift(path[j],r(-.032,.032),0,0);
  fur(m,r,a,shift(a,r(-.059,.059),ox?-.124:r(.03,.083),r(-.093,-.012)),.031,j>2?p.mark:p.fur);
 }
}
export function winterBeast(a,id,palette){
 const [kind,coat,mark]=rosters[id];
 const r=rng(9812+Object.keys(rosters).indexOf(id)),p={...palette,fur:coat,mark};
 const lift={hart:.216,ibex:.152,ram:.099,hound:.079,wolf:.101,boar:.026,ox:.061,bear:.115}[kind];
 for(const part of [mesh(a.neck),a.jaw,a.eyes])part.position.y+=lift;
 remodel(mesh(a.body),id+' '+kind,m=>trunk(m,r,kind,p,id,lift));
 remodel(mesh(a.neck),kind+' head',m=>head(m,r,kind,p));
 remodel(mesh(a.jaw),kind+' jaw',m=>jaw(m,kind,p));
 remodel(mesh(a.tail),kind+' tail',m=>tail(m,r,kind,p));
 remodel(a.eyes,kind+' eyes',m=>{
  for(const s of both){
   const F=Q(s);
   m.oval(F(.146,.008,.171),[.024,.021,.022],p.lamp,GLOW,9,4);
   const grazer=hoof(kind)&&kind!=='boar';
   const pupil=grazer?[.015,.005,.005]:[.009,.012,.005];
   m.oval(F(.15,.007,.191),pupil,dark,ENAMEL,8,4);
   m.oval(F(.149,.014,.194),[.005,.004,.005],'fff4c6',GLOW,5,3);
  }
 });
 for(const leg of a.legs)legs(leg,kind,p);
}
