// The winter charge uses the same articulated jaw, eyes, neck, shoulder,
// hock and ground solver as Glassfen. These new meshes are sculpted at the
// animation pivots, so hooves, claws and horn tips settle against the floor.
import {Forge,PI,TAU,sin,cos,shift,arc,lerp,zero,rng,tint,blend,METAL,GLOW,CLOTH,gold,gilt,brass} from './forge.mjs';
import {star,stamp} from './road-craft.mjs';
import {fluted,lock} from './thorn-craft.mjs';
import {nosePad,nostril,mandible} from './beast-carving.mjs';

import {LEATHER,ENAMEL,BROCADE,STEEL,FUR,HORN} from './materials.mjs';

const both=[-1,1],bone='f8e6bd',dark='140e19';
const rosters={
 scales:['ram','e2c39a','593826'],furrow:['hart','a3512d','eed799'],orchard:['boar','3a1c24','892b17'],
 weir:['wolf','a9c5cd','3c5361'],mill:['ox','63241c','f8ecd1'],letter:['hound','b5813a','362237'],
 rope:['ibex','766465','ebe3cd'],honey:['bear','633927','da9044'],saltroad:['ram','ddd3b1','382c42'],gorge:['hound','202135','535774']
};
const hoof=kind=>['hart','ram','ox','ibex','boar'].includes(kind);
const canine=kind=>kind==='wolf'||kind==='hound';
const reach=kind=>canine(kind)?.354:kind==='boar'?.343:kind==='bear'?.254:.284;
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
function horn(m,path,radii,kind='crown'){
 // A continuous grooved sweep, including the inner turn of the ram's
 // spiral. Round longer bends between the existing knots and keep the tips.
 const knots=[],width=[];
 for(let i=0;i<path.length;i++){
  if(i&&path.length<10){
   const a=path[i-1],b=path[i],lo=path[i-2]||a,hi=path[i+1]||b;
   knots.push(a.map((v,j)=>(9*(v+b[j])-lo[j]-hi[j])/16));
   width.push((radii[i-1]+radii[i])*.5);
  }
  knots.push(path[i]);width.push(radii[i]);
 }
 fluted(m,knots,width,kind,9);
}
function antlers(m,p,kind,s){
 const F=Q(s);
 if(kind==='ram'){
  const spiral=Array.from({length:16},(_,i)=>{
   const a=TAU*(i/16+.093),t=i/15,r=.189-.071*t*t;
   return F(.149+.209*sin(t*2.166),.082+r*sin(a),-.033+r*cos(a));
  });
  spiral[0]=F(.102,.122,.043);
  spiral[1]=F(.166,.212,.077);
  horn(m,spiral,spiral.map((a,i)=>.078*(1-i/15)**.67+.003));
 }else if(kind==='ibex'){
  const arc=[F(.093,.113,.029),F(.141,.224,.042),F(.184,.349,-.019),F(.237,.486,-.156),
   F(.272,.562,-.311),F(.281,.566,-.459),F(.298,.534,-.597),F(.313,.468,-.687)];
  horn(m,arc,[.068,.068,.054,.041,.039,.027,.014,.001]);
  for(let j=1;j<6;j++){
   const h=.058-j*.005;
   m.rod(arc[j],shift(arc[j],s*.016,h,.039),h,.009,brass,METAL,6);
  }
  for(let j=0;j<=2;j++)m.rod(F(.019*j,-.116,.199),F(.013*j,-.297,.113+.014*j),.021,0,p.fur,FUR,5);
 }else if(kind==='hart'){
  const beam=[F(.114,.112,.01),F(.188,.266,-.018),F(.299,.379,-.09),F(.409,.471,-.201),F(.456,.601,-.263)];
  horn(m,beam,[.043,.038,.025,.013,.002]);
  for(let j=1;j<4;j++){
   const q=beam[j];
   m.tube([q,shift(q,-.042*s,.11,.061),shift(q,-.071*s,.186,.121)],[.022,.017,.001],bone,HORN,6);
   if(j===2)m.tube([q,shift(q,.071*s,.081,.017),shift(q,.166*s,.146,.11)],[.021,.014,.001],bone,HORN,6);
  }
 }else if(kind==='ox'){
  horn(m,[F(.102,.082,.021),F(.196,.167,.011),F(.312,.214,.06),F(.401,.271,.153),F(.422,.38,.213),F(.391,.491,.187)],
   [.098,.089,.065,.044,.023,.001]);
 }
}
// A wolf's nose narrows to a cleft lip. The boar has a broad rooting
// plate, and the ox has wide, flaring nares.
function muzzle(m,kind,w,z){
 const dog=canine(kind),ox=kind==='ox',boar=kind==='boar';
 const c=boar?'a26259':ox?'865452':dog?'2b202b':'4d3132';
 const h=boar?.059:dog?.039:.047;
 const at=(u,v,d=0)=>[w*u,-.042+h*v,z+.04-.015*u*u-.011*v+d];
 const ring=(scale,d)=>Array.from({length:16},(_,i)=>{
  const a=i*TAU/16,v=sin(a);
  return at(scale*cos(a)*(1+v*(boar?-.09:dog?.32:.16)),scale*v,d);
 });
 const rim=ring(1,-.009),front=ring(.911,0);
 m.join(ring(.959,-.077),rim,i=>tint(c,i<8?.81:.6),LEATHER);
 m.join(rim,front,i=>tint(c,i<8?1.27:.85),LEATHER);
 nosePad(m,front,c,at(0,0,.002));
 for(const s of both){
  const naris=(x,y,d)=>at(s*(.423+x/w),.022+(y+x*(boar?.15:.41))/h,d);
  nostril(m,naris,w*(ox?.28:.248),h*(boar?.308:.372),blend(c,'cb9080',.21));
 }
 m.tri(at(-.064,-.858,.003),at(0,.078,.004),at(.064,-.858,.003),dark,LEATHER);
}

// Only the iris and pupil follow the blinking mesh. Its origin lies
// .019 above the skull, so both surfaces meet at the same eyelids.
function eye(m,F,p,kind,blink=false){
 const grazer=hoof(kind)&&kind!=='boar',slope=canine(kind)?.011:.006;
 const at=(u,v,d)=>F(.14+.034*u+.46*d,.027+slope*u+.021*v-(blink?.019:0),.172-.026*u+.88*d);
 const loop=(k,d)=>Array.from({length:12},(_,i)=>{
  const a=TAU*i/12,u=cos(a);return at(k*u,k*sin(a)*(1-.28*Math.abs(u)),d);
 });
 if(!blink){
  const hood=loop(1.18,.003),rim=loop(1,.001);
  m.join(loop(1.57,-.046),hood,i=>i<6?p.mark:p.fur,FUR);
  m.join(hood,rim,dark,LEATHER);
  m.fan(rim,dark,LEATHER,at(0,0,.003));
  return;
 }
 const iris=loop(.826,.006),heart=loop(.634,.012);
 m.join(iris,heart,blend(p.lamp,dark,.43),ENAMEL);
 m.fan(heart,p.lamp,GLOW,at(0,0,.015));
 const pupil=Array.from({length:10},(_,i)=>{
  const a=TAU*i/10;return at((grazer?.47:.207)*cos(a),(grazer?.17:.541)*sin(a),.016);
 });
 m.fan(pupil,dark,LEATHER,at(0,0,.018));
 m.fan([at(-.364,.292,.019),at(-.247,.417,.019),at(-.126,.26,.019),at(-.262,.114,.019)],'fff4c6',GLOW);
}
function head(m,r,kind,p){
 const hound=canine(kind),ox=kind==='ox',boar=kind==='boar',bear=kind==='bear';
 const w=hound?.858:bear||ox?1.113:1;
 const length=reach(kind);
 const nose=boar?.113:ox?.124:bear?.107:hound?.071:.076;
 const {fur:coat,mark}=p;
 loft(m,[[-.128,.128*w,.132,.029],[-.057,.178*w,.166,.019],[.043,.183*w,.143,.017],
  [.123,.147,.122,.003],[.169,.107,.081,-.021],[length-.044,nose,.079,-.048],[length,nose*.908,.059,-.064]],
  (i,j)=>tint(j>4&&i>4&&i<14?mark:coat,i%3===0?.81:1));
 muzzle(m,kind,nose,length);
 for(const s of both){
  const F=Q(s);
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
  eye(m,F,p,kind);
  wire(m,[F(.104,.051,.192),B,C],.006,gilt);
  wire(m,[F(.102,.003,.195),F(.147,-.008,.169),F(.17,.032,.097)],.005,p.armor);
  for(let j=0;j<10;j++){
   const t=j/9,q=F(.143+.021*t,.024-.105*t,r(.059,.117));
   const tip=shift(q,s*r(.066,.104),-.036-.061*t,-r(.092,.159));
   lock(m,q,tip,[s,.09,.63],r(.019,.039),blend(coat,mark,.094+.29*t),.11);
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
 const w=kind==='ox'||kind==='boar'?.118:kind==='bear'?.104:.083,z=(reach(kind)-.054)/2;
 mandible(m,w,z*2,p.mark);
 for(const s of both){
  const F=Q(s);
  if(kind==='boar'){
   horn(m,[F(.077,-.017,.204),F(.128,.006,.232),F(.192,.078,.242),F(.201,.156,.183),F(.183,.193,.127)],
    [.039,.046,.032,.018,.001],'tusk');
  }else if(canine(kind)||kind==='bear'){
   for(let i=0;i<5;i++){
    const q=F(w*(.865-i*.083),.003,z*(1.015+i*.141));
    m.rod(q,shift(q,0,i===3?.077:.043,.006),i===3?.017:.01,0,bone,HORN,6,false);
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
  // Lay overlapping locks along the ribs, sweeping back into the mantle.
  // A high wolf ruff and a bear's heavy shoulders break the saddle line.
  const count=big?30:20,shag=kind==='wolf'||kind==='bear';
  for(let j=0;j<count;j++){
   const t=-.88+(j+.5)*2.31/count+r(-.034,.034),x=cos(t),y=sin(t);
   const length=r(.096,.159)*(shag?1.18:slight?.84:1);
   const q=F(w*x*.932,.054+h*y*.929,(j%2?.133:.219)+r(-.016,.016));
   const tip=shift(q,s*length*x*.782,length*(y-(shag?.143:.324)),-length*.874);
   lock(m,q,tip,[s*x,y,.28],r(.029,.057),blend(p.fur,p.mark,r(.052,.42)),.105);
  }
  for(let j=0;j<7;j++){
   const q=F(.082+j*.018,r(-.137,-.092),.236);
   const tip=shift(q,r(.014,.047)*s,-r(.072,.144),r(.046,.097));
   lock(m,q,tip,[s*.47,.02,1],.033,blend(p.mark,p.fur,r(.11,.61)),.157);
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
  // A broad ham behind the saddle, a narrower blade over the foreleg.
  // The tendon narrows before the bend at the original -.222 joint.
  const dir=front?1:-1;
  m.lathe(zero,[[-.262,w*.52,w*.57],[-.218,w*.83,w*.84,0,-dir*.009],
   [-.153,w*.923,w*1.065],[-.087,w*1.157,w*1.39,0,dir*.012],
   [.019,w*(front?1.11:1.23),w*1.34,0,dir*.019],[.107,w*.74,w*.92],[.132,w*.36,w*.51]],
   (j,i)=>tint(p.fur,i>3&&i<8?.8:j===4?1.08:1),FUR,11,0,.64);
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
   for(const s of both){
    // The two tips splay from a common heel. Both bear weight on the
    // solver's -.074 plane. The rear dewclaws sit above that plane.
    m.lathe([w*.389*s,0,.014],[[-.074,w*.349,w*.976,s*.005,.021],
     [-.065,w*.387,w*1.027,s*.004,.019],[-.047,w*.419,w*.97,s*.003,.014],
     [-.009,w*.372,w*.782,-s*.004],[.029,w*.318,w*.599,-s*.013,-.008]],
     (j,i)=>j===0?'39262a':j===1?'80583e':j===2&&i%4?'543d38':'2f2026',HORN,8);
    m.rod([w*.361*s,.015,-.032],[w*.433*s,-.028,-.08],.015,0,'674036',HORN,5,false);
   }
  }else{
   const bear=kind==='bear',count=bear?5:4;
   m.lathe([0,0,.018],[[-.074,w*.74,.061],[-.056,w,.084],[-.009,w*.91,.074],[.037,w*.64,.051]],
    j=>j?p.mark:dark,FUR,8,0,.52);
   for(let j=0;j<count;j++){
    const k=2*j/(count-1)-1,q=[k*w*.766,0,.108-.033*k*k],r=1.185*w/count;
    m.lathe(q,[[-.074,r*.787,.034],[-.052,r,.049],[-.019,r,.044],[.004,r*.61,.027,0,-.013]],
     j=>j?tint(p.fur,1-.118*k*k):dark,FUR,7,0,.53);
    const claw=shift(q,0,-.036,.038);
    m.tube([claw,shift(claw,.005*k,-.008,.031),shift(claw,.012*k,-.032,bear?.066:.05)],
     [.014,.011,.001],bear?'836248':bone,HORN,5);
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
  for(const s of both)eye(m,Q(s),p,kind,true);
 });
 for(const leg of a.legs)legs(leg,kind,p);
}
