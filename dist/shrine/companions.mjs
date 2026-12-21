// The people of Reedmarket and Loafbridge. Each garment is cut directly on the same
// skeleton as Mara's. Names, equipment and palettes are independent of jobs.
import {Forge,group,zero,shift,add,sub,mul,lerp,unit,cross,spin,PI,TAU,sin,cos,rng,
   CLOTH,METAL,GLAZE,WOOD,GLOW,SKIN,brass,gold,gilt,ivory} from './forge.mjs';
import {winterCuts,winterCape,winterKit,millHammer,iceHook} from './winter-outfit.mjs';
import {winterCompanions} from './winter-company.mjs';
import {glove} from './vestments.mjs';
import {animate} from './motion.mjs';
import {facePaint,portrait,throat} from './companion-faces.mjs';
import {clothPaint,Coiffure,coatGrid,textileUV,tailored,edging,finishWool} from './companion-weave.mjs';
import {shawl,waist,spaulder,fleece,flyaways,lacing,fittings} from './companion-tailoring.mjs';

const ink='111c24',hide='452622',mahogany='754026',stitch='d79356',bone='fff2ca';
const cuts={
 ...Object.fromEntries(winterCompanions.map(({id,name})=>[id,{name,...winterCuts[id]}])),
 archer:{name:'Ivo Ash',main:'24603e',shade:'11332c',light:'739550',trim:'a15424',skin:'cf7b4e',size:1.04,width:1,length:.61},
 guard:{name:'Tovin Reed',main:'214260',shade:'14293e',light:'647f8c',trim:'ba4822',skin:'985134',size:1.12,width:1.17,length:.58,tip:.481},
 healer:{name:'Ana Vale',main:'eeddb8',shade:'83211e',light:'fff2d6',trim:'c53223',skin:'b25f41',size:.97,width:.96,length:.74,tip:.282},
 mage:{name:'Sela Rill',main:'265792',shade:'172747',light:'53b9c9',trim:'82edec',skin:'723e37',size:1,width:.95,length:.82,tip:.694}
};
const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const wire=(m,path,r=.003,c=gold,material=METAL)=>m.tube(path,r,c,material,5);
const line=(m,a,b,r,c,material=METAL)=>m.rod(a,b,r,r,c,material,6,false);
const band=(m,y,h,x,z,c,material=METAL)=>m.lathe(zero,[[y,x,z],[y+h,x,z]],c,material,14,0,.35,null,false);
function gem(m,p,r,c,metal=gold){
 m.oval(p,[r,r*1.14,r*.49],metal,METAL,9,5);
 m.oval(shift(p,0,0,r*.39),[r*.71,r*.82,r*.36],c,GLAZE,8,4);
 m.oval(shift(p,-.16*r,.31*r,.702*r),[r*.184,r*.14,r*.091],bone,SKIN,5,3);
}
// A lattice, stitched to each recruit's stole and inset in their clasp.
function sigil(m,p,r,c,k=6){
 for(let j=0;j<k;j++){
  const a=j*TAU/k;
  const q=(t,d,z=0)=>shift(p,sin(a+t)*r*d,cos(a+t)*r*d,r*z);
  m.quad(q(0,.15),q(.82*PI/k,.51,.074),q(0,j%2?.83:1),q(-.82*PI/k,.51,.074),j%2?gold:gilt,METAL);
 }
 gem(m,shift(p,0,0,r*.09),r*.31,c);
}
function ribbon(m,path,w,c,mat=CLOTH){
 const edge=d=>path.map((p,i)=>{
  const t=unit(sub(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]));
  return shift(p,-t[1]*d*w,t[0]*d*w);
 });
 const a=edge(-1),b=edge(1);
 m.join(a,b,c,mat,false);
 for(const l of [a,b])wire(m,l,.0023,gold);
}
function robe(m,id,p){
 const length=id==='mage'?.343:id==='healer'?.289:id==='smith'?.311:.214;
 const q=(v,t)=>[(.13+v*.055)*sin(t),.042-v*(length+.021*cos(5*t)+.012*sin(t)),(.108+v*.052+.009*sin(9*t))*cos(t)];
 const rows=[0,.18,.79,.904,.935,.98,1].map(f=>row(24,t=>q(f,t*TAU)));
 for(let j=1;j<rows.length;j++){
  const c=[0,p.shade,p.main,p.main,gold,p.trim,brass][j];
  const first=m.tags.length;
  m.join(rows[j-1],rows[j],i=>j===2&&i%4===0?p.shade:c,j===4||j===6?METAL:CLOTH,false);
  if(j===2)coatGrid(m,first,24,1,'brocade',{repeat:4});
 }
 for(let i=0;i<8;i++){
  const a=(i+.5)*TAU/8,tip=q(.85,a);
  m.tri(q(.811,a-.09),q(.811,a+.09),shift(tip,0,-.013,.003),gilt,METAL);
 }
 const half=id==='guard'?.078:id==='smith'?.104:.057;
 const skirt=[[-half,.024,.118],[half,.024,.118],[half*1.16,-length*.68,.174],[0,-length*.986,.19],[-half*1.16,-length*.68,.174]];
 const bib=m.tags.length;
 m.panel(skirt,id==='healer'?p.trim:id==='smith'?'873323':p.shade,CLOTH,.006);
 for(let i=bib;i<bib+skirt.length*3;i++){
  const uv=textileUV('stole',.5+m.pos[i*3]/(half*2.35),(.024-m.pos[i*3+1])/(.024+length));
  m.uv[i*2]=uv[0];m.uv[i*2+1]=uv[1];
 }
 wire(m,[...skirt,skirt[0]],.0036,gold);
 const token=[0,-length*.62,.18];
 gem(m,token,id==='smith'?.015:.011,p.trim);
 for(const side of [-1,1])wire(m,[shift(token,.016*side,.018,-.003),shift(token,.027*side,.004,.004),shift(token,0,-.034,.009)],.0024,brass);
}
function mantle(m,id,p){
 const start=m.tags.length;
 if(winterCuts[id]){
  winterCape(m,id,p);
  coatGrid(m,start,28,20,'cloak',{cape:true});
  return;
 }
 const P=(u,v)=>{
  const x=2*u-1,w=id==='guard'?.245:.295;
  const pleat=.025*sin(25*u+v*1.54);
  const scallop=id==='mage'?.099*Math.abs(cos(u*PI*4)):id==='archer'?.118*x:.02*cos(4*PI*u);
  return [x*(.143+(w-.143)*v)+v*v*(id==='archer'?-.144:.076),
   .404-v*p.length+scallop*v**4+.023*x,-.107-v*.233-v*v*.139+pleat*(.35+v)+.068*x*x];
 };
 for(let i=0;i<24;i++)for(let j=0;j<12;j++){
  const a=i/24,b=(i+1)/24,h=j/12,k=(j+1)/12;
  const edge=i===0||i===23||j===11;
  const c=edge?gold:j===10||i===1||i===22?p.trim:i%6<2?p.light:p.main;
  m.quad(P(a,h),P(b,h),P(b,k),P(a,k),c,edge?METAL:CLOTH);
 }
 coatGrid(m,start,24,12,'cloak',{cape:true});
 // A rolled edge uses real depth at the silhouette of the swaying cape.
 for(const x of [0,1])wire(m,row(12,y=>P(x,y)),.0032,brass);
 wire(m,row(24,x=>P(x,1)),.0033,gold);
}
function coat(m,id,p,lined){
 const heavy=id==='guard',archer=id==='archer';
 const shape=[[-.012,.131,.102],[.071,.114,.092],[.176,.122,.098],[.252,.15,.117],[.309,.157,.111],[.374,.141,.097],[.4,.083,.061]];
 tailored(m,heavy?'etch':'brocade',2,zero,shape,heavy?p.shade:p.main,heavy?METAL:CLOTH,18,0,.5);
 throat(m,id);
 // Cloth gathers under a leather belt, with a bright line of studs to
 // keep the waist readable in the wide tactical view.
 m.lathe(zero,[[.009,.143,.111],[.072,.128,.103]],hide,CLOTH,16);
 band(m,.015,.006,.144,.112,brass);band(m,.067,.006,.13,.105,brass);
 for(let i=-4;i<=4;i++)m.oval([.137*sin(i*.36),.04,.111*cos(i*.36)],[.005,.005,.005],gold,METAL,5,3);
 m.box([0,.04,.113],[.079,.054,.014],gold,METAL);
 m.box([0,.04,.124],[.059,.04,.012],p.shade,GLAZE);
 sigil(m,[0,.04,.133],.023,p.trim,4);
 if(heavy){
  for(let i=0;i<4;i++){
   const h=.085+i*.05,x=.131+i*.012,z=.105+i*.009;
   tailored(m,'etch',2,zero,[[h,x,z],[h+.005,x+.003,z+.003],[h+.062,x+.005,z]],
    k=>k?i%2?p.shade:p.main:gold,METAL,16,0,.33,(q,a)=>shift(q,0,-.019*cos(a)));
  }
  for(const s of [-1,1]){
   const f=(x,y,z)=>[x*s,y,z];
   m.panel([f(0,.216,.139),f(.11,.263,.093),f(.151,.326,.04),f(.079,.356,.108),f(0,.329,.14)],p.main,METAL,.017,brass);
   for(let j=0;j<3;j++)wire(m,[f(0,.216+j*.031,.145),f(.067,.234+j*.031,.129),f(.128,.276+j*.027,.085)],.0046,j===2?gilt:gold);
  }
  sigil(m,[0,.291,.151],.055,p.trim,10);
 }else{
  const side=archer?-1:1;
  for(const s of [-1,1]){
   const f=(x,y,z)=>[x*s,y,z];
   const fold=[f(.087,.356,.095),f(.071,.294,.111),f(.065,.204,.107),f(.04,.087,.1)];
   ribbon(m,fold,id==='healer'?.026:.014,id==='healer'?p.trim:p.shade);
  }
  if(id!=='smith'&&id!=='mage'){
   const strap=[[.127,.37,.075],[.101,.309,.116],[.052,.239,.133],[-.008,.185,.126],[-.088,.118,.098],[-.146,.033,.061]].map(([x,y,z])=>[x*side,y,z]);
   ribbon(m,strap,.022,hide);lacing(m,strap);
   const brooch=strap[2];
   gem(m,shift(brooch,0,0,.009),.016,p.trim);
  }else if(id==='mage'){
   for(let i=0;i<3;i++){
    const cord=row(16,u=>[(u-.5)*.24,.311-.117*sin(PI*u)-i*.027,.079+.055*sin(PI*u)]);
    wire(m,cord,.0029,i===2?ivory:gold);
    for(let j=2;j<16;j+=3)m.oval(cord[j],[.005,.008,.005],j%2?p.trim:gilt,METAL,6,3);
   }
   sigil(m,[0,.197,.15],.048,p.trim,8);
  }
 }
 if(winterCuts[id]){
  const first=m.tags.length;
  m.lathe(zero,[[.308,.143,.121],[.34,.174,.139],[.383,.158,.121],[.408,.101,.091]],
   (j,k)=>j===0?brass:j===1?p.shade:p.main,CLOTH,22,0,.53,(q,a)=>shift(q,0,.017*sin(a*2)-.049*cos(a),.007*sin(4*a)));
  edging(m,first+22*6,22,1,11);
  winterKit(m,id,lined);fleece(m,id,lined);
 }else shawl(m,id,lined);
 waist(m,id,p);
 if(id==='archer')quiver(m);
 if(id==='healer')satchel(m,p);
}
function sleeve(m,s,id,p,lined){
 const thick=id==='guard'||id==='smith',light=id==='healer';
 m.lathe(zero,[[-.215,.041,.045],[-.142,.054,.056],[-.057,.069,.075],[.022,.052,.059]],p.shade,CLOTH,11,.42,.49);
 const warp=(q,a)=>shift(q,s*.017,-.022*s*sin(a));
 if(thick||id==='archer'){
  for(let i=0;i<(thick?3:2);i++){
   const y=-.157+i*.058,w=.076+i*.008;
   tailored(m,'etch',2,zero,[[y,w,w+.013],[y+.011,w+.001,w+.014],[y+.048,w-.003,w+.009],[y+.079,w-.028,w-.011]],
    j=>j===0?gold:id==='smith'?['354454','56616b','b4361c'][i]:i===0?p.shade:thick?p.main:mahogany,thick?METAL:CLOTH,12,0,lined?.76:.34,warp);
  }
  spaulder(m,s,id,p);
 }else{
  tailored(m,'brocade',2,zero,[[-.188,.051,.056],[-.17,.071,.074],[-.091,.081,.088],[-.028,.085,.084],[.034,.061,.061],[.048,.025,.039]],(j,i)=>j<1?p.trim:i%4?p.main:p.light,CLOTH,16,0,lined?.87:.48,warp);
  for(const h of [-.148,-.137])m.lathe(zero,[[h,.083,.086],[h+.005,.084,.085]],light?p.trim:gold,METAL,16,0,.21,warp,false);
  if(id==='scout'||id==='mage'&&s>0)spaulder(m,s,id,p);
  else{
   for(let i=0;i<5;i++){
    const a=PI*.5*s+(i-2)*.41;
    const q=(t,h,r)=>warp([r*sin(a+t),h,(r+.006)*cos(a+t)],a+t);
    m.quad(q(-.099,-.129,.085),q(0,-.093,.083),q(.099,-.129,.085),q(0,-.139,.083),light?p.trim:gilt,light?CLOTH:METAL);
   }
  }
 }
}
function bracer(m,id,p){
 const guard=id==='guard'||id==='smith',cloth=id==='healer';
 m.oval(zero,[.048,.043,.053],p.shade,CLOTH,9,5);
 tailored(m,'etch',2,zero,[[-.181,.037,.04],[-.113,.044,.047],[-.056,.054,.055],[-.012,.051,.057]],
   id==='smith'?'44515b':guard?p.main:cloth?p.main:id==='archer'?mahogany:p.shade,guard?METAL:CLOTH,12,0,.25);
 for(const h of [-.18,-.147,-.046]){
  const r=.038+(h+.18)*.14;band(m,h,.012,r+.002,r+.004,h===-.147?p.trim:gold,cloth?CLOTH:METAL);
 }
 for(let j=0;j<3;j++)wire(m,[[(j-1)*.026,-.058,.056-Math.abs(j-1)*.005],[0,-.127,.047]],.0033,cloth?p.trim:gilt);
}
function legwear(m,k,id,p){
 if(k==='thigh'){
  m.lathe(zero,[[-.296,.047,.061],[-.198,.06,.079],[0,.076,.073]],id==='healer'?'593131':ink,CLOTH,10);
  band(m,-.25,.013,.06,.074,mahogany,CLOTH);
 }else if(k==='shin'){
  const guard=id==='guard',outer=guard?METAL:CLOTH;
  tailored(m,'etch',2,zero,[[-.266,.046,.054],[-.199,.045,.06],[-.092,.056,.073],[-.029,.056,.06]],guard?p.main:hide,outer,12,0,.39);
  for(const [h,r] of [[-.251,.046],[-.191,.046],[-.105,.056],[-.082,.058]])band(m,h,.013,r+.002,r+.018,h===-.105?p.trim:gold,h===-.105?CLOTH:METAL);
  m.oval([0,0,.04],[.06,.067,.057],guard?brass:p.shade,outer,10,5);
  const shield=[[0,.036,.091],[.036,.01,.095],[.024,-.027,.089],[0,-.055,.083],[-.024,-.027,.089],[-.036,.01,.095]];
  m.panel(shield,id==='guard'||id==='smith'?p.shade:hide,METAL,.006);
  wire(m,[...shield,shield[0]],.0033,brass);
  m.quad([0,.027,.093],[.018,0,.102],[0,-.04,.096],[-.018,0,.102],id==='scout'||id==='archer'?mahogany:gold,METAL);
 }else{
  m.lathe([0,0,.034],[[-.074,.055,.11],[-.053,.055,.11],[-.017,.055,.103,0,-.005],[.025,.049,.069,0,-.032]],j=>j===0?'20191a':hide,WOOD,12);
  m.oval([0,-.035,.112],[.052,.031,.044],id==='guard'?brass:mahogany,id==='guard'?METAL:CLOTH,9,5);
 }
}
function satchel(m,p){
 const bag=new Forge();
 bag.lathe(zero,[[-.085,.087,.042],[-.07,.099,.051],[.041,.103,.057],[.062,.081,.05]],mahogany,WOOD,10);
 bag.panel([[-.091,.067,.054],[.091,.067,.054],[.085,.012,.06],[0,-.045,.079],[-.085,.012,.06]],p.trim,CLOTH,.013,hide);
 wire(bag,[[-.085,.047,.061],[-.081,.017,.065],[0,-.039,.082],[.081,.017,.065],[.085,.047,.061]],.0033,gilt);
 sigil(bag,[0,.016,.081],.04,p.shade,6);
 for(let i=0;i<2;i++){
  const h=.077+i*.031;
  line(bag,[-.07,h,-.007],[.07,h,-.007],.019,bone,CLOTH);
  for(const s of [-1,1])line(bag,[s*.04,h,-.007],[s*.055,h,-.007],.02,p.trim,CLOTH);
 }
 for(let i=0;i<2;i++){
  bag.lathe([-.106+i*.018,-.028,i*.045],[[0,.014],[.017,.02],[.052,.02],[.068,.011],[.077,.011],[.08,.015]],j=>j>=3?gilt:i?'c03024':'40716a',GLAZE,8);
 }
 m.stamp(bag,[-.144,.003,.085],-.58,1,.05,-.161);
}
function quiver(m){
 const pack=new Forge(),r=rng(311);
 pack.lathe(zero,[[-.169,.041,.046],[-.127,.054,.054],[.166,.064,.067],[.195,.065,.067]],mahogany,WOOD,10);
 for(const h of [-.133,.06,.153,.187])band(pack,h,.014,h<0?.057:.066,h<0?.058:.068,h===.06?hide:gold);
 for(let i=0;i<7;i++){
  const t=TAU*i/7,b=[sin(t)*.036,.18,cos(t)*.037],u=[b[0]*2,r(.359,.432),b[2]*2];
  line(pack,b,u,.0043,'c89155',WOOD);
  for(const s of [-1,1]){
   const at=f=>lerp(b,u,f);
   pack.quad(at(.5),shift(at(.69),s*.013,0,.006),shift(at(.95),s*.014,0,.006),at(.89),i%3?ivory:'d78323',CLOTH);
  }
  line(pack,lerp(b,u,.93),u,.005,gilt);
 }
 m.stamp(pack,[-.056,.221,-.165],0,1,-.169,.61);
}
function longbow(m){
 const ends=[[-.027,-.53,.014],[.014,.54,.014]];
 for(const s of [-1,1]){
  const end=ends[s<0?0:1];
  const path=[[0,0,.015],[-.004,.085*s,.049],[-.014,.158*s,.078],[-.012,.258*s,.084],
    [-.002,.316*s,.061],[.015,.362*s,.02],[.022,.438*s,-.053],[end[0],.49*s,-.058],end];
  m.tube(path,[.015,.019,.022,.021,.017,.013,.012,.007,.004],mahogany,WOOD,9);
  for(const k of [-1,1])wire(m,path.map((v,i)=>shift(v,k*(.014-.0015*i),0,.009)),.0038,k<0?gold:'86aa61');
  for(const i of [1,3,6,7])line(m,path[i],lerp(path[i],path[i+1],.21),i>4?.013:.024,i===1?gilt:gold);
  for(let i=0;i<4;i++){
   const h=.146+i*.039,q=shift(path[2],.004,s*(h-.158),.023);
   const leaf=[q,shift(q,.036,s*.012,.029),shift(q,.046,s*.079,.048),shift(q,.002,s*.046,.026)];
   m.panel(leaf,i%2?'689044':'2c7040',GLAZE,.008,gold);
   wire(m,[q,leaf[2]],.0026,gilt);
   for(let j=1;j<=3;j++){
    const f=j*.2;
    const notch=shift(lerp(q,leaf[2],f),0,0,.003);
    for(const k of [1,3])wire(m,[notch,shift(lerp(leaf[k],leaf[2],f),0,0,.003)],.0016,'a0b35b');
   }
  }
  gem(m,shift(path[2],0,0,.022),.017,'c36021');
 }
 line(m,[0,-.079,.012],[0,.079,.012],.018,hide,CLOTH);
 for(let i=0;i<7;i++)line(m,[0,-.066+.02*i,.012],[0,-.054+.02*i,.012],.019,i%3?stitch:gold,CLOTH);
 // The motion rig replaces the last 30 vertices with moving string halves.
 m.rod(...ends,.002,.002,ivory,WOOD,5,false);
}
// A ferry's golden prow and the river current are cut across seven
// separately bowed planks. The old name remains on the grip side.
function ferry(m){
 const edge=[[-.236,.25],[-.171,.31],[0,.334],[.171,.31],[.236,.25],[.225,-.139],[.145,-.304],[0,-.373],[-.145,-.304],[-.225,-.139]];
 const q=(x,y,z=0)=>[x,y,.089-.058*(x/.236)**2+z];
 const rim=edge.map(([x,y])=>q(x,y)),back=edge.map(([x,y])=>q(x,y,-.066));
 m.join(rim,back,brass,METAL);m.fan(back,hide,WOOD,[0,0,.016]);
 for(let j=0;j<7;j++){
  const a=(j-3.5)*.064,b=a+.061;
  const h=x=>.318-.075*(Math.abs(x)/.234)**3;
  const l=x=>-.35+.4*Math.abs(x)+.142*(Math.abs(x)/.229)**5;
  m.panel([q(a,h(a)),q(b,h(b)),q(b,l(b)),q(a,l(a))],['68351f','894521','a35b2d'][j%3],WOOD,.06,hide);
  for(const t of [.18,.42,.71]){
   const x=a+(b-a)*t;
   wire(m,row(8,u=>q(x+.004*sin(u*7+j),l(x)+(h(x)-l(x))*u,.003)),.0013,'623522',WOOD);
  }
 }
 wire(m,[...rim,rim[0]],.02,gold);
 wire(m,[...back,back[0]],.013,brass);
 for(const [x,y] of edge)m.oval(q(x*.943,y*.94,.016),[.012,.012,.011],gilt,METAL,7,4);
 for(const h of [-.123,.192]){
  const l=row(12,u=>q((u-.5)*.434,h,.01));
  wire(m,l,.022,'173247',METAL);
  for(const s of [-1,1])wire(m,l.map(v=>shift(v,0,s*.017,.011)),.004,gold);
  for(let i=0;i<l.length;i+=3)m.oval(shift(l[i],0,0,.022),[.007,.007,.006],gilt,METAL,6,3);
 }
 const path=[q(-.168,.021,.021),q(-.119,-.047,.023),q(.092,-.041,.021),q(.181,.032,.02),q(0,-.006,.032)];
 m.panel(path,'152b3c',GLAZE,.018,gold);
 wire(m,[...path,path[0]],.007,gilt);
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const x=s*(.096+i*.024),y=.137-i*.015;
  wire(m,[q(.009*s,.015,.029),q(x,y,.023)],[.005,.008],gilt);
  wire(m,[q(x,y,.023),q(x+.021*s,y+.048,.023)],[.012,.004],gold);
 }
 for(let i=0;i<3;i++)wire(m,row(27,u=>q((u-.5)*(.352-i*.061),-.074-i*.051+.012*sin(6*PI*u),.041)),.0064,i===1?ivory:'4799a4');
 sigil(m,q(0,.091,.053),.073,'a72a17',12);
 sigil(m,q(0,-.241,.031),.041,'347379',6);
 // A small brass plate bearing the cut-letter name LARK, read from behind.
 const plate=new Forge();
 plate.box([0,0,0],[.214,.073,.014],brass,METAL);
 const strokes=[[[0,1],[0,0],[1,0]],[[0,0],[.5,1],[1,0]],[[.25,.39],[.75,.39]],
  [[0,0],[0,1],[.85,1],[.96,.68],[.74,.51],[0,.51],[1,0]],[[0,1],[0,0]],[[1,1],[0,.51],[1,0]]];
 strokes.forEach((v,i)=>wire(plate,v.map(([x,y])=>[[-.085,-.037,-.037,.011,.058,.058][i]+x*.03,(y-.5)*.044,.009]),.003,gilt));
 m.stamp(plate,[0,.161,-.005],PI);
}
function oar(m,p){
 m.rod([0,-.363,0],[0,.337,0],.022,.016,mahogany,WOOD,10);
 for(const h of [-.364,-.102,.088,.277])band(m,h,.027,.024,.024,gold);
 m.oval([0,-.371,0],[.031,.031,.028],brass,METAL);
 const paddle=[[0,.22,.013],[-.066,.363,.016],[-.077,.497,.015],[0,.577,.019],[.077,.497,.015],[.066,.363,.016]];
 m.panel(paddle,p.main,WOOD,.034,gold);
 wire(m,[...paddle,paddle[0]],.006,gilt);
 for(const s of [-1,1]){
  wire(m,[[0,.22,.022],[s*.041,.389,.022],[0,.531,.023]],.005,stitch);
  wire(m,[[0,.236,.024],[s*.027,.39,.025],[0,.522,.024]],.003,gold);
 }
 sigil(m,[0,p.tip,.029],.059,p.trim,8);
}
function lantern(m,p){
 line(m,[0,-.116,0],[0,.228,0],.017,hide,WOOD);
 for(const h of [-.122,.089,.147])band(m,h,.023,.024,.024,gold);
 m.oval([0,-.119,0],[.027,.027,.031],gold,METAL);
 tailored(m,'etch',2,zero,[[.146,.018],[.196,.072],[.219,.053],[.229,.029]],i=>i===1?p.shade:gold,METAL,8);
 m.lathe(zero,[[.225,.03],[.266,.057],[.306,.057],[.364,.021]],'ffbf64',GLOW,8);
 for(let i=0;i<6;i++){
  const a=i*TAU/6;
  wire(m,[[0,.159,0],spin([0,.239,.064],a),spin([0,.296,.071],a),spin([0,.341,.052],a),[0,.376,0]],.0048,gold);
 }
 for(const h of [.223,.335])band(m,h,.011,.062,.062,brass);
 m.oval([0,.37,0],[.036,.023,.036],gold,METAL);
 m.rod([0,.379,0],[0,.423,0],.013,.002,gilt,METAL);
}
function tideglass(m,p){
 m.rod([0,-.591,0],[0,.586,0],.014,.024,p.shade,METAL,10);
 for(const h of [-.581,-.515,-.183,.097,.371,.48,.54])band(m,h,.024,.021,.024,gold);
 for(const s of [-1,1]){
  const coil=row(32,t=>[.023*sin(TAU*2*t+s*1.57),t-.492,.024*cos(TAU*2*t+s*1.57)]);
  wire(m,coil,.0044,s<0?gold:p.light);
  const P=(x,y,z=0)=>[s*x,y,z];
  const crest=[P(0,.441),P(.044,.562),P(.113,.642),P(.12,.716),P(.08,.817),P(.103,.694),P(.012,.563)];
  m.panel(crest,p.light,GLAZE,.018,brass);wire(m,[...crest,crest[0]],.007,gilt);
  wire(m,[P(.032,.532,.016),P(.137,.597,.016),P(.169,.716,.016),P(.189,.75,.016)],[.014,.018,.009,.002],gold);
  gem(m,P(.122,.681,.012),.019,p.trim);
 }
 m.oval([0,p.tip,0],[.063,.078,.049],'147eb4',GLAZE,8,5,.24);
 m.oval([0,p.tip,.014],[.046,.058,.06],'79e4e6',GLOW,7,4,.12);
 m.ring([0,p.tip,0],.086,.092,gilt,METAL,24,'xy');
 sigil(m,[0,p.tip,.073],.039,'ebffff',6);
}
// Varda fits its own head, cloak, boots and tools to these joints.
// Leave those batches empty until the civic sculptor fills them in place.
const empty=()=>{};
// Residents keep the mantle, boots and carried items while fitting a different head.
export function recruit(id,art,{refit=false,customHead=refit}={}){
 const p=cuts[id];
 if(!p)throw new Error('Unknown companion '+id);
 const root=group(art.actors),rig=group(root,[0,.635,0]),torso=group(rig),neck=group(torso,[0,id==='guard'||id==='smith'?.455:.446,.002]);
 root.name=p.name;root.scale.setScalar(p.size);
 const work=clothPaint(id,art.paint);
 const lined=!customHead&&globalThis.document?.documentElement?.dataset?.edition==='v3';
 const bake=(joint,f,material=work,pos=zero)=>{
  const m=joint===neck?new Coiffure():new Forge();f(m);return m.bake(joint,material,pos);
 };
 const make=(joint,f)=>bake(joint,m=>f(m,id,p));
 make(rig,robe).scale.set(p.width,1,p.width);
 bake(torso,m=>coat(m,id,p,lined)).scale.set(p.width,1,p.width);
 const cape=make(torso,refit?empty:mantle),arms=[],legs=[];
 const head=customHead?bake(neck,empty):bake(neck,m=>{portrait(m,id,p);flyaways(m,id)},facePaint(id,work));
 // The head copies the base fabric shader for its own hair and face plate.
 if(lined&&work!==art.paint&&work!==head.material)finishWool(work);
 head.scale.setScalar(id==='guard'||id==='smith'?.874:.829);
 for(const sign of [-1,1]){
  const thigh=group(rig,[sign*.077,0,0]),shin=group(thigh,[0,-.3,0]),foot=group(shin,[0,-.28,0]);
  for(const [name,joint] of Object.entries({thigh,shin,foot}))bake(joint,refit&&name==='foot'?empty:m=>legwear(m,name,id,p)).scale.set(p.width,1,p.width);
  legs.push({thigh,shin,foot,sign});
  const shoulder=group(torso,[sign*.145*p.width,.348,0]),elbow=group(shoulder,[0,-.211,0]),hand=group(elbow,[0,-.198,0]);
  bake(shoulder,m=>sleeve(m,sign,id,p,lined)).scale.set(p.width,1,p.width);
  make(elbow,bracer).scale.set(p.width,1,p.width);
  bake(hand,m=>glove(m,sign)).scale.setScalar(.85*p.width);
  arms.push({shoulder,elbow,hand,sign});
 }
 const weapon={archer:longbow,guard:oar,healer:lantern,mage:tideglass,smith:millHammer,scout:iceHook}[id];
 const sword=bake(arms[1].hand,refit?empty:m=>{weapon(m,p);if(id!=='archer')fittings(m,id,p)});
 sword.userData.tipY=p.tip;
 if(id==='guard')sword.name='Tovin’s oar';
 if(id==='smith')sword.name='Borin’s mill hammer';
 if(id==='scout')sword.name='Zora’s ice hook';
 const guard=id==='guard'?bake(arms[0].hand,refit?empty:ferry,work,[-.019,0,.066]):null;
 const a={id,root,rig,torso,neck,cape,legs,arms,sword,guard,ready:head.material?.userData?.ready,tails:[],ally:true,ranger:id==='archer',fen:id==='scout'};
 if(!refit)animate(a,0);
 return a;
}
