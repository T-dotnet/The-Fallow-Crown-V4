// District patrols keep the same handedness, contact sockets and hinged
// gear as the Fen company. Decoration is baked into those existing draws.
import {Forge,arc,zero,shift,TAU,PI,cos,sin,tint,METAL,GLOW,ENAMEL,
 STEEL,BROCADE,WOOD,GLAZE,LEATHER,brass,gold,gilt} from '../shrine/forge.mjs';
import {enemy} from '../v2/glassfen/foes.mjs';
import {direct,remake,engrave,drop,sides,line} from '../v2/glassfen/foes-craft.mjs';
import {livery,wire} from './cast-regalia.mjs';
import {officerSword,purse,watchShield} from './cast-workshop.mjs';
import {headpiece,plume,prism} from './cast-helms.mjs';
import {beast} from './cast-beasts.mjs';

const lead='324558',bone='efe6bf',copper='bd622c',red='d72819',ink='21182d';
const dyes={
 feast:['b62117','681323','ffab27'],witness:['503388','231538','e7a93b'],
 dye:['5727ad','231743','41c9cc'],cistern:['19685c','142c30','e58029'],
 glass:['598fbc','213960','ccfaff'],hospice:['891e21','342335','ffbb51'],
 lastkey:['b01528','101839','335db4'],courier:['184286','261f42','ff9c3c'],
 salvage:['1b665b','112442','ce793b'],toll:['8f1829','471921','f2b93d']
};
function chain(m,p,n){
 for(let i=0;i<n;i++){
  const center=shift(p,0,-.041*i);
  const link=line(10,t=>{
   const x=.017*cos(t*TAU),y=.031*sin(t*TAU);
   return shift(center,i%2?x:.003*x,y,i%2?.31*x:x);
  });
  wire(m,link,.0053,i%2?gold:brass,METAL,4);
 }
}
function coin(m,p,r){
 m.rod(shift(p,0,0,-.006),p,r,r,gold,METAL,12);
 m.ring(shift(p,0,0,.001),r*.79,r,gilt,METAL,12,'xy');
 drop(m,shift(p,0,0,.002),r*.38,r*.58,copper);
}
function burner(m,p,fire){
 const P=(x,y,z)=>shift(p,x,y,z);
 m.lathe(p,[[-.069,.018],[-.033,.055],[-.022,.061],[.022,.073],[.034,.076]],j=>j%2?gold:brass,METAL,12);
 if(fire){
  for(let i=-1;i<=1;i++){
   const x=i*.034;
   wire(m,[P(x,.023),P(x,.069),P(x+.016,.108),P(.81*x-.006,.145-.031*Math.abs(i))],
    [.022,.023,.017,.001],i?'ff4b12':'ffc629',GLOW,6);
  }
 }else{
  m.lathe(p,[[.032,.063],[.069,.048],[.079,.036],[.097,.013],[.111,.009]],(j,i)=>j||i%2?gold:ink,METAL,12);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   wire(m,[arc(p,a,.055,.012),arc(p,a,.066,.052),arc(p,a,.01,.14)],.0037,gilt);
   m.oval(arc(p,a,.058,.049),[.006,.009,.006],'ff7917',GLOW,6,3);
  }
 }
}
function phial(m,p,c){
 m.lathe(p,[[-.051,.036],[-.029,.059],[.023,.055],[.056,.029],[.103,.018],[.118,.024]],
  j=>j===4?gold:j===3?'9cd8ef':j===1?c:tint(c,.59),GLAZE,12,0,.43);
 m.rod(shift(p,0,.114),shift(p,0,.144),.013,.021,copper,WOOD,8);
 for(const y of [-.026,.021])wire(m,line(10,t=>arc(p,t*TAU,.059,y)),.006,gilt);
 wire(m,[shift(p,-.02,.041,.039),shift(p,-.027,.016,.049),shift(p,-.027,-.004,.053)],
  [.002,.008,.002],'d0f5ff',ENAMEL);
}
function scroll(m,p){
 m.rod(shift(p,0,-.117),shift(p,0,.142),.046,.038,bone,BROCADE,11);
 for(const y of [-.119,-.022,.136])m.rod(shift(p,0,y),shift(p,0,y+.017),.047,.046,y===-.022?red:gold,METAL,10);
 wire(m,line(20,t=>arc(p,t*TAU*2,.032*(1-.78*t),.154)),.0026,ink,LEATHER,4);
 for(let i=0;i<4;i++)wire(m,[shift(p,.031,.096-.021*i,-.032),shift(p,-.019+.006*i,.094-.021*i,-.039)],.0029,ink,LEATHER,4);
 m.oval(shift(p,0,-.013,-.048),[.026,.03,.011],red,ENAMEL,8,4);
}

// Shoulder fittings sit to the right of the quiver. The same small
// trade pieces can also be fixed to the corresponding pack saddle.
function pack(m,id,[field,shade,trim]){
 if(id==='witness'||id==='courier'){
  scroll(m,zero);
  if(id==='witness'){
   const q=[.087,-.03,.002];
   phial(m,q,'292056');
   plume(m,shift(q,0,.1),shift(q,.107,.238,-.068),.024,ink,.012);
  }
 }else if(id==='dye'){
  phial(m,zero,'3939ee');
  phial(m,[.111,.012,0],'932ac8');
  wire(m,[[0,.131,0],[.003,.194,0],[.049,.226,0],[.109,.216,0],[.11,.132,0]],.012,brass);
 }else if(id==='cistern'){
  m.lathe(zero,[[-.127,.033],[-.102,.071],[.104,.071],[.13,.047],[.146,.038]],
   (j,i)=>j===1?i%2?copper:brass:gold,METAL,12);
  for(const h of [-.074,.076])wire(m,line(12,t=>arc(zero,t*TAU,.072,h)),.011,gilt);
  wire(m,[[0,.113,0],[0,.18,0],[.093,.173,0],[.107,.066,0],[.055,.067,0]],.017,shade,LEATHER,7);
 }else if(id==='glass'){
  for(let i=-1;i<=1;i++)prism(m,[i*.029,0,0],[.091*i,i?.133:.229,-.044],.045,trim);
  m.lathe(zero,[[-.106,.023],[.052,.069],[.074,.079]],j=>j?gilt:field,METAL,10);
 }else if(id==='salvage'){
  // Curved gaff with a sharpened inner hook.
  wire(m,[[0,-.174,0],[0,.123,0],[.033,.179,0],[.098,.187,0],[.125,.134,0],[.107,.092,0]],
   [.019,.017,.018,.02,.013,.001],gilt,METAL,7);
  chain(m,[.071,.164,0],5);
 }else if(id==='lastkey'){
  for(const s of sides)plume(m,[.015*s,-.075,0],[.035*s,.178,-.059],.04,field);
  m.rod([0,-.124,0],[0,.022,0],.036,.06,trim,ENAMEL,10);
  m.rod([0,.005,0],[0,.023,0],.062,.063,gilt,METAL,10);
 }else if(id==='toll'){
  for(let i=0;i<6;i++)m.rod([0,.024*i-.06,0],[0,.024*i-.037,0],.079,.079,i%2?brass:gilt,METAL,10);
  for(const s of sides)wire(m,[[0,.094,0],[s*.049,.086,-.074],[s*.049,-.068,-.074],[0,-.084,0]],.008,field,LEATHER);
 }else burner(m,zero,id==='feast');
}

// Outline of the forged crosspiece and pair of cutting edges. Every
// profile meets the tip sampled by enemy.contact at exactly y=1.305.
const edges={
 feast:[[-.099,1.012],[-.054,1.187],[-.011,1.138],[0,1.305],[.086,1.152],[.059,1.04]],
 witness:[[-.05,1.047],[-.041,1.20],[0,1.305],[.105,1.153],[.048,1.105],[.084,1.117],[.064,1.057]],
 dye:[[-.081,1.062],[-.033,1.172],[0,1.305],[.042,1.143],[.073,1.079],[.046,1.038]],
 cistern:[[-.129,1.043],[-.121,1.172],[-.055,1.154],[0,1.305],[.055,1.154],[.121,1.172],[.129,1.043]],
 glass:[[-.113,1.185],[-.04,1.154],[0,1.305],[.056,1.141],[.121,1.017],[.139,.98]],
 hospice:[[-.064,1.104],[0,1.305],[.064,1.104]],
 courier:[[-.049,1.067],[0,1.305],[.083,1.19],[.039,1.124],[.09,1.114],[.072,1.069]],
 salvage:[[-.107,1.021],[-.026,1.225],[0,1.305],[.061,1.209],[.052,1.148],[.125,1.029],[.055,1.045]],
 toll:[[-.076,1.078],[0,1.305],[.076,1.078],[.132,.957],[.08,.973]],
 lastkey:[[-.062,1.073],[-.018,1.18],[0,1.305],[.018,1.18],[.06,1.073]]
};
function pike(m,id,[field,,trim]){
 m.rod([0,-.396,0],[0,1.027,0],.019,.015,id==='witness'?ink:'642e1b',WOOD,10);
 for(const h of [-.398,-.325,-.064,.066,.711,.88,.955]){
  const r=h>.8?.026:.022;
  m.rod([0,h,0],[0,h+.034,0],r,r,gold,METAL,8);
 }
 m.lathe(zero,[[.878,.021],[.919,.042],[.951,.027],[.992,.024]],field,ENAMEL,12);
 const edge=[[0,.971,0],...edges[id].map(([x,y])=>[x,y,0])];
 const rim=edge.map(([x,y])=>[x*.919,y*.919+1.076*.081,0]);
 m.join(edge,rim,id==='glass'?'c1edfe':gilt,METAL);
 for(const s of sides){
  const crest=[0,1.076,.034*s];
  for(let i=0;i<rim.length;i++)m.tri(rim[i],rim[(i+1)%rim.length],crest,i%2?bone:lead,STEEL);
  wire(m,[edge[0],crest,[0,1.305,0]],[.007,.009,.001],gilt);
  if(s===1)drop(m,[0,1.075,.036],.016,.033,trim);
 }
 if(id==='lastkey'||id==='hospice'){
  const n=id==='lastkey'?3:1;
  for(let i=0;i<n;i++){
   const x=(i-(n-1)*.5)*.073;
   wire(m,line(15,t=>[x+.047*sin(t*TAU),.929+.054*cos(t*TAU),0]),.011,gilt);
  }
  if(n===1)for(const s of sides)wire(m,[[0,.93,0],[.071*s,.853,0],[.062*s,.712,0]],[.012,.026,.001],field,BROCADE,6);
 }else if(id==='salvage'){
  chain(m,[.034,.948,0],6);
  m.rod([-.067,.967,0],[.071,.967,0],.014,.014,gold,METAL);
 }else if(id==='toll'){
  for(const s of sides)coin(m,[s*.097,.963,.006],.044);
 }else if(id==='feast'||id==='courier'){
  for(const s of sides)plume(m,[0,.949,0],[s*.12,.728,-.038],.034,s===1?field:trim,.036*s);
 }else if(id==='dye')for(const s of sides)wire(m,[[.016*s,.989,0],[.053*s,.903,0],[.016*s,.823,0]],.009,gilt);
}

// motion.bow hides the last straight rod when it fits the working strings.
// Put the new plates ahead of that rod, leaving the string and nock live.
function fletching(bow,id,[field,,trim]){
 const g=bow.geometry,first=g.drawRange.count,hidden=g.attributes.position.count-first;
 engrave(bow,m=>{
  for(const s of sides){
   const a=[.027,.214*s,.144],b=[.013,.336*s,.107];
   if(id==='glass')prism(m,a,[.036,.408*s,.20],.034,trim);
   else if(id==='salvage'||id==='cistern'){
    wire(m,[b,[.011,.418*s,.139],[.016,.416*s,.211],[.014,.368*s,.227]],
     [.021,.017,.012,.001],gilt,METAL,7);
    if(id==='salvage')chain(m,[.031,.261*s,.148],3);
   }else if(id==='hospice'||id==='toll'){
    coin(m,[.035,.238*s,.159],.046);
    if(id==='hospice')wire(m,[a,[.075,.284*s,.211],[.051,.364*s,.182]],
     [.018,.029,.001],field,BROCADE);
   }else if(id==='dye'){
    wire(m,[a,[.026,.265*s,.193],[.018,.333*s,.18],b],.014,gilt);
    drop(m,[.029,.291*s,.165],.022,.05,'ab43eb');
   }else{
    plume(m,a,[.064,.424*s,.182],.031,trim);
    if(id!=='witness')plume(m,b,[.015,.501*s,.068],.033,id==='lastkey'?field:bone);
   }
  }
 });
 for(const attr of Object.values(g.attributes)){
  const a=attr.array,k=attr.itemSize,start=first*k,end=start+hidden*k;
  const rod=a.slice(start,end);
  a.copyWithin(start,end);a.set(rod,a.length-rod.length);
 }
 g.setDrawRange(0,g.attributes.position.count-hidden);
}
function harness(m,id,colors,cap){
 const [field,shade,trim]=colors;
 if(cap||id==='cistern'||id==='hospice'||id==='salvage'){
  const kit=new Forge();
  pack(kit,id,colors);
  const q=[.162,id==='feast'||id==='hospice'?.493:.455,cap?-.203:-.153];
  const r=id==='dye'||id==='witness'?.84:1;
  wire(m,[[.054,.321,-.105],[.138,.351,-.196],q],.026,shade,LEATHER,6);
  m.stamp(kit,q,-.18,r,-.202,-.29);
  wire(m,[[.098,.361,-.13],[.144,.373,-.226],[.187,.38,-.18]],.011,gold);
 }
 if(id==='toll'||id==='lastkey'){
  for(const s of sides)for(let i=0;i<3;i++){
   const p=[s*(.029+i*.042),.314+.034*i,(cap?.161:.194)-.021*i];
   coin(m,p,.027);
   if(id==='toll')wire(m,[p,shift(p,0,-.052,.003),shift(p,0,-.105,-.011)],[.007,.011,.021],field,BROCADE,6);
   else drop(m,shift(p,0,-.041),.018,.031,trim);
  }
 }
}
export function levy(art,board,unit){
 const {id,name}=unit,district=Object.hasOwn(dyes,board.id)?board.id:'feast';
 const a=enemy(art,id,{replaceHood:true}),colors=dyes[district];
 livery(a.root,...colors);
 a.root.name=name||id;
 if(id==='thorn')beast(a,district,colors,pack);
 else{
  const cap=id==='extra';
  remake(direct(a.neck),m=>headpiece(m,district,colors,cap));
  if(cap||['cistern','hospice','salvage','toll','lastkey'].includes(district))
   engrave(direct(a.torso),m=>harness(m,district,colors,cap));
  if(!cap){
   remake(a.sword,m=>pike(m,district,colors));
   remake(a.guard,watchShield);
   a.sword.name='Customs pike';a.guard.name='Guard Shield';
   a.sidearm=officerSword(a,art);
  }else{
   fletching(a.sword,district,colors);
   a.sword.name='Apothecary bow';
   a.purse=purse(a,art);
  }
 }
 a.tick(0);
 return a;
}
