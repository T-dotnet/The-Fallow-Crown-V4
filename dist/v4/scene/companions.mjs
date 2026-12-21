// One relief per animated joint. Leave the face's position, normals, pigment
// and UV chart intact, including the two civic recruits' different skulls.
import {PI,TAU,zero,sin,cos,shift,lerp,rgb,blend,tint,BROCADE,CLOTH,METAL,STEEL,FUR,GLAZE,ENEMY,SKIN,gold,gilt} from '../../shrine/forge.mjs';
import {direct,engrave,line,wire,sides,drop} from '../../v2/glassfen/foes-craft.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {wave} from '../../varda/watch-finery.mjs';

const silver='f7e5c8',ink='321d2a',lac='ac3025';
const mirror=s=>(x,y,z)=>[s*x,y,z];
const fitted=new WeakSet();

// The wide rain hat and tall plumed helmet are part of the old head batch.
// Retain the ears, skin and fine hair, then sew on the new headwear. Work
// before the renderer packs its attributes, and only on this actor's mesh.
function unpick(mesh,id){
 const {surface,position}=mesh.geometry.attributes;
 const attrs=Object.values(mesh.geometry.attributes);
 let end=0;
 for(let i=0;i<surface.count;i+=3){
  const tag=surface.getX(i);
  if(tag===GLAZE&&position.getZ(i)>.12&&position.getY(i)>.13)continue; // old cap stones
  if(tag!==SKIN&&tag!==ENEMY&&tag!==FUR&&tag!==GLAZE&&
     (id==='marshal'||id==='healer'||position.getY(i)>.12))continue;
  if(end!==i)for(const a of attrs){
   const k=a.itemSize;
   a.array.copyWithin(end*k,i*k,(i+3)*k);
  }
  end+=3;
 }
 for(const a of attrs){
  a.array=a.array.subarray(0,a.itemSize*end);
  a.count=end;
 }
}

// Split gold kernels with a deeper, punched edge, as on the portrait pins.
function wheat(m,start,end,width){
 const point=(t,d,h)=>shift(lerp(start,end,t),d*width,-d*width*.76,h*width);
 wire(m,[start,end],width*.14,gold);
 for(const s of sides)for(let i=0;i<4;i++){
  const t=.17+.158*i;
  const foot=point(t,0,.05),tip=point(t+.23,s,.1),spine=point(t+.106,s*.43,.49);
  m.fan([foot,point(t+.032,s*.72,.04),tip,point(t+.169,s*.28,.18)],s<0?gilt:gold,METAL,spine);
  m.tri(foot,spine,tip,s<0?'fff3be':gilt,METAL);
 }
 drop(m,point(.93,0,.19),width*.33,width*.82,'fff3bd');
}

// Tilt each curl away from the skull. Width follows the full path so the
// highlight travels across the swept lock as the head turns.
function lock(m,path,w,shade,light,s,small,phase=0){
 wave(m,path,[.36*w,w,.84*w,.62*w,.015*w],shade,light,s,small?7:13,phase);
}

function archer(m,small){
 // A speckled kestrel plume, its vanes curling back over the felt.
 const fan=(t,d)=>[-.128-.108*t+.037*d*sin(t*PI),.218+.187*t+.025*d*sin(t*PI),
  .089-.103*t-.043*t*t+.011*d];
 const quill=line(14,t=>fan(t,0));
 wire(m,quill,.0037,gilt);
 for(const s of sides)for(let j=0;j<14;j++){
  const u=j/14,k=(j+1)/14,d=s*(j%4===1?.72:1);
  const edge=t=>t+.047*sin(PI*t);
  const c=j%4<2?'593b32':'eed6b6';
  m.quad(fan(u,0),fan(u,.52*s),fan(k,.52*s),fan(k,0),c,CLOTH);
  m.quad(fan(u,.52*s),fan(edge(u),d),fan(edge(k),s),fan(k,.52*s),c,CLOTH);
 }
 wheat(m,[-.128,.206,.098],[-.076,.28,.103],.016);
 for(const s of sides){
  const p=mirror(s);
  for(let j=0;j<4;j++){
   const v=j*.027,d=.014*sin(j*4.26+1.7*s);
   lock(m,[p(.054,.182,.074-v),p(.094,.151,.084-v),p(.113,.119+d,.082-v),
    p(.136+d,.116+d,.061-v),p(.131+d,.133+d,.052-v)],.013,'bd5322','ffb757',s,small,j);
   lock(m,[p(.089,.119,.014-v),p(.099,.074,.011-v),p(.129-d,.041-d,-.013-v),
    p(.136-d,.059,-.016-v),p(.126-d,.061+d,-.023-v)],.017,'b7511c','ee9740',s,small,j);
  }
 }
 // Curl the tip back along the brow, under the turned-up felt.
 lock(m,[[.031,.187,.093],[.013,.172,.111],[.015,.153,.114],[.006,.146,.111],[-.003,.151,.108]],
  .012,'d4662a','ffc572',1,small);
}

function mage(m,small){
 // Pearly breaking waves around the chignon. The drops echo the blue
 // stone on Sela's tideglass and stay clear of the eye sockets.
 for(const s of sides){
  const p=mirror(s);
  for(let i=0;i<(small?4:7);i++){
   const t=i/(small?3:6),z=.08-.185*t,h=.026*t+.015*s+.03*sin(13*t+s),r=.014*sin(15*t);
   lock(m,[p(.01,.257,-.018),p(.099,.251+r,z),p(.14,.195,z-.018),
    p(.118+r,.139,z-.008),p(.154-r,.074,z+.028),p(.133+r,.009-h,z+.071),
    p(.148+r,-.061-h,z+.105),p(.177-r,-.048-h+r,z+.084),p(.16,-.031-h+r,z+.058)],.02+.006*sin(5*t),
    i%2?'e6d9d8':'c3bfd0','fff4df',s,small,i);
  }
  lock(m,[p(.013,.205,.093),p(.055,.246,.098),p(.097,.221,.091),p(.067,.174,.108),
   p(.081,.148,.098),p(.115,.144,.079)],.023,'f3e8d9','fffbf6',s,small);
  lock(m,[p(.089,.181,.073),p(.103,.145,.074),p(.087,.111,.09),
   p(.102,.074,.094),p(.118,.076,.091)],.009,'f8eddf','ffffff',s,small);
  wire(m,[p(.104,.073,.085),p(.114,.036,.107)],.003,silver,STEEL);
  drop(m,p(.114,.026,.108),.012,.021,'04569a');
 }
 const crown=line(22,t=>{
  const a=(t-.5)*1.89;
  return [.112*sin(a),.159+.017*Math.abs(sin(1.85*a)),.127*cos(a)];
 });
 wire(m,crown,.0056,silver,STEEL);
 drop(m,[0,.167,.131],.015,.017,'9ad1f1');
 drop(m,[0,.149,.126],.009,.011,'1358a0');
}

function guard(m,small){
 const roll=(q,a)=>shift(q,0,.009*sin(2*a)-.006*cos(a));
 m.lathe(zero,[[.146,.114,.123],[.186,.128,.131],[.22,.124,.124],[.262,.113,.102,-.019,-.023],
  [.284,.079,.079,-.037,-.052],[.289,.027,.043,-.049,-.071]],
  (j,i)=>tint(j===0?'882421':lac,.94+.08*sin(1.7*i)),CLOTH,28,0,.51,roll);
 for(let i=0;i<36;i++){
  const a=TAU*i/36;
  const rib=(h,r,d)=>roll([r*sin(a),h,d*cos(a)],a);
  wire(m,[rib(.149,.114,.124),rib(.173,.125,.131),rib(.201,.126,.13)],
   [.004,.009,.008],i%2?'9b2521':'b93529',CLOTH);
 }
 for(const s of sides){
  const p=mirror(s);
  for(let j=0;j<(small?5:8);j++){
   const t=j/(small?4:7),d=.015*sin(11*t+s);
   lock(m,[p(.086,.156,.026-.125*t),p(.113,.105,.023-.115*t),
    p(.11,.059+d,.042-.132*t),p(.137+d,.013,.025-.121*t),p(.12,-.043+d,.018-.128*t)],
    .021,'b9a186','f6e6c6',s,small,j);
   lock(m,[p(.083*t,.032+.029*t,.091-.043*t),p(.016+.076*t,.006+.034*t,.107-.042*t),
    p(.014+.067*t,-.032+.035*t,.119-.036*t),p(.038+.058*t,-.063+.033*t,.131-.021*t),
    p(.01+.068*t,-.121+.045*t,.156-.028*t)],.017,'dfc6a6','fff2d1',s,small,j);
  }
  lock(m,[p(.003,.062,.1),p(.027,.060,.113),p(.056,.046,.105),p(.08,.041,.089),
    p(.089,.059,.072)],.009,'e2ccb4','fff0d3',s,small);
 }
}

// Ana's embroidered linen is cut from a single set of hoops. The same
// rim function locates each red stitch on the convex side of the fabric.
function healer(m,small){
 const edge=(a,t,d=0)=>{
  const fold=.008*sin(8*a+3*t),back=Math.max(0,(t-.56)/.44);
  return [(.154+d+fold-.041*back)*sin(a),
   .099+(.196+d+fold)*cos(a)-.09*back*back-.022*t,
   .14-.317*t-.034*(1-cos(a))+.012*cos(5*a)*t];
 };
 const n=small?24:40;
 let last;
 for(const t of [0,.025,.098,.113,.28,.46,.67,.84,1]){
  const arc=line(n,u=>edge((u-.5)*4.86,t));
  if(last)m.join(last,arc,i=>t===.113?'bf4e33':t<.11?'fff4d8':blend('dfbb97','f8e7c6',.5+.46*sin(39*i/n+t*3)),CLOTH,false);
  last=arc;
 }
 m.fan(last,'e1c2a3',CLOTH,[0,.051,-.226]);
 wire(m,line(n,u=>edge((u-.5)*4.86,0)),.004,'f6dfb6',CLOTH);
 for(const s of sides)for(let j=0;j<18;j++){
  const a=j*.13*s;
  wire(m,[edge(a,.058,.003),edge(a+s*.07,.058,.003),edge(a+s*.13,.058,.003)],.002,lac,CLOTH);
  const tip=edge(a+s*.11,j%2?.024:.095,.003);
  wire(m,[edge(a,.058,.003),edge(a+s*.065,j%2?.041:.076,.004),tip],[.001,.005,.001],lac,CLOTH);
 }
 for(let i=-4;i<=4;i++){
  const x=i*.014;
  lock(m,[[0,.223,.041],[x*.77,.204,.092],[x+.005,.17,.105-6*x*x],
   [x,.144+.009*sin(4*i),.101-5*x*x]],.014,'4a2924','86503c',1,small,i);
 }
}

function smith(m,small){
 const folds=(p,a)=>shift(p,0,.013*sin(a)+.023*cos(a)+.005*sin(5*a),-.014);
 m.lathe(zero,[[.2,.117,.138],[.24,.124,.132],[.276,.102,.107,-.02,-.032],
  [.295,.076,.074,-.034,-.05],[.309,.031,.035,-.043,-.08]],
  (j,i)=>tint('d76123',.86+.16*cos(1.45*i+j*.9)),CLOTH,26,0,.6,folds);
 for(const s of sides){
  const p=mirror(s);
  wire(m,[p(.094,.076,.014),p(.107,.077,.035),p(.11,.079,.045)],.004,gold);
  wire(m,line(18,t=>p(.109+.016*sin(t*TAU),.062+.018*cos(t*TAU),.045)),.004,gilt,METAL,5);
  for(let j=0;j<(small?5:9);j++){
   const t=j/(small?4:8);
   lock(m,[p(.02+.061*t,.025+.021*t,.089-.034*t),p(.031+.071*t,.002+.027*t,.119-.037*t),
    p(.027+.062*t,-.03+.023*t,.157-.028*t),p(.055+.053*t,-.066+.023*t,.177-.026*t),
    p(.043+.046*t,-.077+.022*t,.181-.027*t)],.021,j%3?'60504a':'9d8979','dfc3a5',s,small,j);
  }
 }
}

function scout(m,small){
 for(const s of sides){
  const p=mirror(s);
  wire(m,[p(.093,.075,.051),p(.097,.049,.071)],.0025,gold);
  drop(m,p(.097,.041,.077),.014,.018,'e8a447');
  lock(m,[p(.018,.198,.088),p(.041,.178,.097),p(.077,.148,.086),p(.067,.123,.091),
   p(.08,.091,.095),p(.067,.066,.078)],.01,'30202b','ab7050',s,small);
 }
 lock(m,[[.067,.186,.073],[.04,.173,.099],[.024,.157,.106],[.021,.143,.104],[.011,.134,.102]],
  .008,'2c2026','9e6249',1,small);
 wheat(m,[-.094,-.113,.159],[-.035,-.047,.178],.017);
}

function torch(m,small){
 // Tied kerchief with overlapping folds and the firebasket's tiny flame.
 const knot=[-.121,.098,-.074];
 const fold=(v,a)=>shift(v,0,.019*sin(a)+.041*cos(a)+.005*cos(5*a),0);
 m.lathe(zero,[[.121,.113,.118],[.139,.13,.131],[.157,.124,.123],[.184,.135,.127,-.006,-.01],
  [.206,.132,.124,-.009,-.012],[.25,.118,.104,-.017,-.022],[.278,.08,.077,-.018,-.032],
  [.287,.03,.034,-.023,-.036]],(j,i)=>tint(j===0||j===2?'98221d':'c53929',.97+.11*sin(i*1.71+j*.52)),CLOTH,26,0,.53,fold);
 m.oval(knot,[.042,.041,.054],lac,CLOTH);
 for(const s of sides){
  const path=[knot,shift(knot,-.051,.043*s,-.027),shift(knot,-.065,.062*s,-.08),shift(knot,-.071,.084*s,-.136)];
  m.join(path.map((q,j)=>shift(q,-.009,-.025,.014*j)),path.map(q=>shift(q,.019,.025,-.009)),'d53721',CLOTH,false);
  wire(m,path,.007,'8a1922',CLOTH);
  const p=mirror(s);
  // Start the braid behind the ear, then bring it forward onto the scarf.
  const knotAt=t=>p(.104+.032*sin(5*t),.087-.313*t,.017+.203*sin(t*1.35)-.071*(1-t)**2);
  for(let j=0;j<3;j++){
   const plait=line(small?17:30,t=>shift(knotAt(t),.015*sin(20*t+TAU*j/3),0,.014*cos(20*t+TAU*j/3)));
   wire(m,plait,.016,j===1?'492c24':'261924',FUR,5);
  }
  m.oval(knotAt(1),[.027,.015,.027],gold,METAL,8,3);
  lock(m,[p(.048,.188,.087),p(.09,.147,.071),p(.11,.103,.069),p(.081,.082,.074),
   p(.078,.051,.082),p(.094,.029,.091)],.012,ink,'965835',s,small);
 }
 const pin=[-.091,.164,.088];
 for(const s of [-1,0,1]){
  const base=shift(pin,0,-.015),top=shift(pin,.023*s,s?.018:.043,.005);
  wire(m,[base,shift(pin,.012*s,.003,.007),top],[.005,.01,.001],gilt,METAL,6);
 }
}

function marshal(m,small){
 // Fold the brim outwards below the riveted brow band. Crossed ribs
 // trace the two arches of an Orthodox dome up to the brass boss.
 const n=small?20:32;
 const profile=[[.113,.167,.172],[.12,.169,.173],[.127,.154,.157],[.157,.135,.138],[.165,.132,.135],
  [.196,.128,.131],[.242,.11,.111],[.274,.081,.085],[.292,.046,.051],[.3,.021,.022]];
 const turn=(q,a,i,j)=>shift(q,0,(j<4?.024:.011)*cos(a),0);
 m.lathe(zero,profile,(j,i)=>j===0?'9fa6aa':j===1?'273042':tint('485b77',.93+.11*sin(i*4.2)),STEEL,n,0,.52,turn,false);
 const at=(j,a,d=.001)=>turn([(profile[j][1]+d)*sin(a),profile[j][0],(profile[j][2]+d)*cos(a)],a,0,j);
 m.join(line(n,t=>at(4,t*TAU)),line(n,t=>at(5,t*TAU,.003)),gold,METAL,false);
 for(let i=0;i<4;i++){
  const a=PI*i/2;
  const rib=s=>line(4,t=>at(5+4*t,a+s*.013/profile[5+4*t][1],.003));
  m.join(rib(-1),rib(1),gold,METAL,false);
 }
 for(let i=0;i<16;i++){
  const a=TAU*i/16;
  m.oval(lerp(at(4,a,.004),at(5,a,.004),.5),[.007,.007,.007],gilt,METAL,6,3);
 }
 m.oval([0,.299,0],[.029,.017,.029],gold,METAL,9,4);
 m.oval([0,.103,-.064],[.104,.096,.058],ink,FUR,11,6);
 for(const s of sides){
  const p=mirror(s);
  const strap=[p(.112,.142,.068),p(.108,.086,.062),p(.105,.033,.072),p(.1,-.022,.067)];
  m.join(strap.map(q=>shift(q,-.013)),strap.map(q=>shift(q,.013)),'583326',CLOTH,false);
  const b=strap[2];
  wire(m,[[1,1],[-1,1],[-1,-1],[1,-1],[1,1]].map(([x,y])=>shift(b,x*.016,y*.012,.003)),.0037,gilt);
  for(let i=0;i<3;i++)lock(m,[p(.002,.063,.098),p(.019,.061,.103),p(.035,.052,.105),p(.056,.04,.096),
   p(.07,.043+.004*i,.084)],.009+.001*i,'48241c','af7047',s,small,i);
 }
}

// Dye the existing rolled linen, preserving the folded silhouette and UVs.
// The pin springs from the clasp in the garment's animated frame.
function scarf(coat,id){
 const dye=rgb({archer:'797645',mage:'465491',guard:'374666',healer:'ecd2ac',
  smith:'ebc998',scout:'187978',torch:'e89d2b',marshal:'282b4a'}[id]);
 const {position,surface,pigment}=coat.geometry.attributes;
 for(let i=0;i<surface.count;i++){
  const tag=surface.getX(i);
  if(position.getY(i)<.272||!(tag===BROCADE||tag===CLOTH||tag===FUR&&id==='smith'))continue;
  const k=.36+.38*pigment.getY(i);
  pigment.setXYZ(i,.49*pigment.getX(i)+k*dye[0],.49*pigment.getY(i)+k*dye[1],.49*pigment.getZ(i)+k*dye[2]);
 }
 pigment.needsUpdate=true;
 if(!['healer','archer','scout'].includes(id))engrave(coat,m=>{
  wheat(m,[-.119,.312,.165],[-.061,.376,.144],.018);
 });
}

const cuts={archer,mage,guard,healer,smith,scout,torch,marshal};
export function fitCompanion(art,actor){
 const id=actor?.recruit||actor?.id;
 if(!Object.hasOwn(cuts,id)||!actor.neck||fitted.has(actor))return;
 const head=direct(actor.neck),coat=actor.torso&&direct(actor.torso);
 if(!head||!coat)return;
 if(['torch','marshal','healer','guard'].includes(id))unpick(head,id);
 const {pigment,surface,position}=head.geometry.attributes;
 for(let i=0;i<surface.count;i++){
  const mat=surface.getX(i),hair=mat===GLAZE||mat===FUR;
  const r=pigment.getX(i),g=pigment.getY(i),b=pigment.getZ(i);
  if(id==='archer'&&hair){
   pigment.setXYZ(i,r*1.31,g*1.39,b*1.18);
   // Tuck the original forelock roots inside the sloping crown.
   const y=position.getY(i),z=position.getZ(i);
   if(y>.17&&z>.04)position.setZ(i,z-(z-.04)*Math.min(.55,(y-.17)*11));
  }
  if(id==='archer'&&mat===CLOTH&&g>r)pigment.setXYZ(i,.97*g,1.08*g,b*.89);
  if(id==='guard'&&hair)pigment.setXYZ(i,.24+.91*r,.17+g,.126+b);
  if(id==='mage'&&hair)pigment.setXYZ(i,r*1.1,g*.95,b*.99);
  if(id==='smith'&&mat===CLOTH)pigment.setXYZ(i,r*1.22,g*1.84,b*1.18);
 }
 engrave(head,m=>cuts[id](m,mobileDisplay()));
 scarf(coat,id);
 fitted.add(actor);
}
