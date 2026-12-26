// The five roads, in miniature. The hill beneath each building is cut to
// the spacing of its neighbours by atlas.mjs. Nothing here opens a chapter.
import {PI,TAU,arc,shift,lerp,cos,sin,rng,tint,blend,zero,gold,gilt,ivory,brass,ink,red,METAL,GLOW,WOOD,STONE,ENAMEL} from '../../shrine/forge.mjs';
import {home,arch,stair,spire,cupola,pennant,skiff,hall,torch} from '../../shrine/atlas.mjs';

const side=[-1,1],lapis='27588b',sea='17746f',wine='8a251a',scarlet='cf4620',pale='ffefbf',snow='e8f8ff';
export const schemes={
 river:{rock:'614850',shade:'213443',bank:'857847',tree:'ce4318',roof:sea,trim:'edb559'},
 winter:{rock:'6984a3',shade:'253962',bank:'d3e7eb',tree:'4f838c',roof:wine,trim:'eef4fa'},
 city:{rock:'9e7041',shade:'4b3640',bank:'ceac70',tree:'176048',roof:lapis,trim:'ffcf70'},
 ward:{rock:'826377',shade:'292240',bank:'997975',tree:'456b74',roof:'765990',trim:'fdb259'},
 dam:{rock:'4d6097',shade:'202b54',bank:'76959b',tree:'2d766b',roof:'3d6388',trim:'ffdb85'}
};
const seed=id=>[...id].reduce((v,c)=>v*31+c.charCodeAt(0)|0,5087);
const line=(m,a,b,w,c=gold)=>m.rod(a,b,w,w,c,METAL,5,false);
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i*TAU/n,i));

export function fir(m,p,height,c,ice=false){
 const top=shift(p,0,height);
 m.rod(p,lerp(p,top,.7),height*.048,.01,'61351c',WOOD,5);
 for(let j=0;j<3;j++){
  const base=lerp(p,top,.14+j*.23),tip=lerp(p,top,.64+j*.18);
  const fringe=row(8,(a,i)=>arc(base,a+j*.47,height*(.278-j*.051)*(i%2?.68:1),i%2?.035:0));
  m.fan(fringe,tint(c,.7+j*.195),STONE,tip);
  if(ice){
   const edge=fringe.map((q,i)=>shift(lerp(q,tip,i%2?.28:.14),0,.012));
   m.fan(edge,j===2?snow:'b8d1e5',STONE,shift(tip,0,.014));
  }
 }
}

function cairn(m,r,p,h,col,ice){
 const corners=row(7,(a,i)=>arc(p,a,r(.16,.35)*h,.04*(i%3)));
 const ridge=corners.map((q,i)=>shift(lerp(q,p,.52),-.081*h,h*r(.41,.7)));
 const peak=shift(p,-.163*h,h,-.094*h);
 m.join(corners,ridge,i=>tint(col,.67+.136*(i%4)));
 for(let i=0;i<7;i++){
  const next=(i+1)%7,light=i%2===0;
  m.tri(ridge[i],ridge[next],peak,ice?light?'e3f6fd':'80a2c1':tint(col,light?1.26:.72));
  m.tri(peak,lerp(ridge[i],ridge[next],.15),shift(ridge[i],0,0,.014),ice?pale:'e3a563');
 }
}

function terrace(m,r,palette,region){
 const corners=row(24,(a,i)=>arc(zero,a,r(1.02,1.18),-.22+.011*(i%3)));
 const top=corners.map(([x,,z])=>[x,0,z*.77]);
 const water=corners.map(([x,y,z])=>[x*1.16,y-.11,z*.9]);
 const band=top.map(p=>shift(p,0,-.037));
 const cap=top.map(p=>[.956*p[0],.009,.956*p[2]]);
 m.join(water,band,i=>blend(palette.shade,palette.rock,(i*7%11)/13));
 m.join(band,top,i=>i%3?brass:gold,METAL);
 m.join(top,cap,palette.trim,METAL);
 m.fan(cap,palette.bank,STONE,[0,.01,0]);
 for(const [i,p] of water.entries()){
  const b=water[(i+1)%water.length],q=band[i],h=band[(i+1)%band.length];
  const v=shift(lerp(p,h,.54),p[0]*.044,0,p[2]*.049);
  m.tri(p,q,v,tint(palette.rock,.96));
  m.tri(v,q,h,tint(palette.rock,1.26));
  m.tri(v,h,b,tint(palette.rock,.68));
  m.tri(p,lerp(q,h,.19),lerp(q,h,.24),palette.trim,METAL);
  if(i%2===0)m.oval(shift(v,0,-.127),[.112,.106,.12],palette.rock,STONE,6,3);
 }
 for(let i=-6;i<=6;i++){
  const a=i*.24+PI,p=arc([0,.02,.08],a,.91);p[2]*=.79;
  if(region==='city'&&i%2)home(m,p,.17,.19,r(.14,.26),i%4===1?wine:scarlet,a);
  else if(region==='ward'||region==='dam'){
   cairn(m,r,p,r(.43,1.01),i%2?palette.rock:palette.shade,region==='dam'||i%3===0);
  }else fir(m,p,r(.35,.81),i%3===0?'ef9b37':palette.tree,region==='winter');
 }
 stair(m,[0,.023,.563],.62,6,.069,.055);
 for(const s of side){
  for(let i=0;i<9;i++){
   const a=s*r(.474,1.64),p=arc([0,.033,0],a,r(.765,.98));p[2]*=.75;
   m.oval(p,[.096,r(.064,.168),.104],i%3===0?palette.trim:tint(palette.tree,r(.69,.98)),STONE,6,3);
  }
  const foot=[s*.353,.045,.536];
  torch(m,foot,.056,.25);
 }
}

function wheel(m,p,r,n=12,kind='sun'){
 for(const [scale,c] of [[1,brass],[.955,gilt],[.85,brass],[.81,gold]])m.ring(p,r*(scale-.041),r*scale,c,METAL,32,'xy');
 for(let i=0;i<n;i++){
  const at=(j,u,z=0)=>shift(p,r*u*sin(TAU*j/n),r*u*cos(TAU*j/n),z);
  m.tri(at(i-.24,.31,.006),at(i,.839,.015),at(i+.24,.31,.006),i%2?gilt:gold,METAL);
  if(kind==='mill')m.box(at(i,.92,.016),[r*.15,r*.15,.116],brass,WOOD);
 }
 m.oval(shift(p,0,0,.022),[r*.296,r*.296,.079],gold,METAL,14,5);
 m.oval(shift(p,0,0,.089),[r*.178,r*.178,.038],kind==='sun'?'ffbe52':lapis,ENAMEL,10,5);
}

export function basilica(m,p,c,grand=false){
 hall(m,p,.79,.529,.461);
 if(grand)for(const s of side){
  const q=shift(p,s*.476,.005,-.039);
  spire(m,q,.145,.953,c);
  m.box(shift(q,0,.113,.097),[.278,.227,.298],ivory);
  arch(m,shift(q,0,0,.258),.138,.199,.069);
 }
 for(const s of side){
  const q=shift(p,.323*s,.452,-.073);
  m.lathe(q,[[0,.103],[.127,.096],[.173,.127]],i=>i===0?ivory:brass,METAL,9);
  cupola(m,shift(q,0,.172),.125,.268,c);
 }
 m.lathe(shift(p,0,.46),[[0,.256],[.068,.231],[.224,.22],[.245,.258]],(i,j)=>i===1?j%2?ivory:lapis:gold,METAL,16);
 cupola(m,shift(p,0,.691),.278,.473,grand?gold:c);
 arch(m,shift(p,0,.01,.308),.227,.354,.123);
 m.box(shift(p,0,.132,.279),[.214,.26,.022],wine);
 wheel(m,shift(p,0,.426,.293),.094,8);
}

function shrine(m){
 const q=[0,.038,-.175];
 m.box(shift(q,0,.178),[1.019,.364,.326],lapis);
 arch(m,q,.934,.981,.273,ivory);
 for(const s of side){
  const a=shift(q,s*.622,0,.034);
  spire(m,a,.121,.926,sea);
  const p=shift(q,s*.408,0,.328);
  for(const [h,w] of [[0,.086],[.056,.1],[.493,.086]])m.lathe(shift(p,0,h),[[0,w],[.066,w]],gold,METAL,9);
  m.rod(shift(p,0,.12),shift(p,0,.509),.057,.045,ivory,STONE,8);
  m.rod(shift(p,0,.54),shift(p,0,.738),.044,0,gilt,METAL,7);
 }
 const face=shift(q,0,.522,.093);
 m.oval(face,[.47,.467,.034],'8c301c',ENAMEL,28,7);
 wheel(m,shift(face,0,0,.045),.45,16);
 // Repoussé of the sleeping queen. Keep the eyelids and the gold veil
 // legible even when the player is looking at the whole act.
 const head=shift(face,0,-.042,.113);
 m.oval(head,[.224,.334,.132],'b36832',METAL,16,9);
 m.oval(shift(head,0,0,.057),[.185,.248,.109],'f3bb68',METAL,16,8);
 for(const s of side){
  const a=(x,y,z)=>shift(head,x*s,y,z);
  m.tube([a(.012,.084,.167),a(.07,.099,.161),a(.136,.08,.132)],[.009,.015,.004],brass,METAL,5);
  m.tube([a(.034,.041,.166),a(.079,.029,.163),a(.129,.056,.145)],[.006,.011,.003],ink,STONE,5);
  m.tube([a(.099,.035,.154),a(.12,-.092,.14),a(.117,-.133,.117)],[.005,.008,.001],lapis,ENAMEL,6);
  m.tube([a(.09,.215,.121),a(.217,.143,.093),a(.226,-.166,.118),a(.303,-.313,.17)],[.022,.046,.063,.027],sea,ENAMEL,8);
  m.tube([a(.09,.229,.132),a(.197,.141,.143),a(.187,-.17,.159),a(.275,-.317,.182)],.012,gilt,METAL,5);
 }
 m.tube([shift(head,0,.068,.157),shift(head,0,-.04,.179)],[.016,.022],gold,METAL,7);
 m.oval(shift(head,0,-.109,.171),[.041,.012,.013],wine,STONE,8,3);
 for(let i=-2;i<=2;i++){
  const p=shift(head,i*.061,.191-i*i*.007,.144);
  m.rod(p,shift(p,i*.028,.156-.018*Math.abs(i)),.041,.002,gold,METAL,6);
  m.oval(p,[.026,.029,.016],i%2?wine:lapis,ENAMEL,6,4);
 }
 for(let i=0;i<4;i++)m.box([0,.042+i*.039,.41-i*.093],[.672-i*.05,.092,.107],i%2?ivory:pale);
}

function market(m,region){
 const winter=region==='winter',c=winter?snow:region==='city'?scarlet:sea;
 for(let j=0;j<3;j++){
  for(let i=-2;i<=2;i++){
   if(j===2&&i===0)continue;
   const p=[.286*i,.023,.385*(j-1)];
   home(m,p,.218,.26,.17+.094*(2-j)+.037*cos(i),winter?snow:(i+j)%2?c:wine,.086*i);
  }
 }
 spire(m,[-.305,.311,-.38],.134,1.011,c);
 spire(m,[.412,.237,-.41],.096,.871,gold);
 for(let i=-4;i<=4;i++){
  const x=.084*i;
  m.quad([x,.335,.073],[x+.084,.335,.073],[x+.084,.21,.34],[x,.21,.34],i%2?scarlet:pale);
 }
 pennant(m,[.675,0,.063],.793,wine);
}

function scales(m){
 const p=[0,.076,-.084];
 m.lathe(p,[[0,.564],[.081,.548],[.105,.492]],j=>j?gilt:'5d7089',METAL,14);
 arch(m,shift(p,0,.125),1,1.073,.24,'98bed2');
 line(m,shift(p,0,1.252),shift(p,0,.23),.032,gold);
 line(m,shift(p,-.397,.852),shift(p,.397,.852),.027,gilt);
 for(const s of side){
  const q=shift(p,.297*s,.383,.069);
  m.lathe(q,[[0,.047],[.061,.151],[.089,.169]],j=>j?gilt:gold,METAL,12);
  for(let k=0;k<3;k++)line(m,arc(q,k*TAU/3,.156,.081),shift(q,0,.465,-.069),.008,brass);
 }
 wheel(m,shift(p,0,1.208,.065),.15,8);
}

function stronghold(m,id,roof){
 const mill=['gate','weir','mill','stormlift','cistern'].includes(id);
 const height=id==='bell'||id==='lastkey'?1.37:1.06;
 hall(m,[0,.028,-.102],1.182,.502,.451,id==='rampart'?lapis:ivory);
 for(const s of side){
  spire(m,[s*.505,.038,-.092],.205,height,roof);
  pennant(m,[s*.704,.053,.059],height*.735,s>0?wine:gold);
 }
 arch(m,[0,.135,.269],.478,.648,.201);
 m.box([0,.209,.193],[.324,.43,.087],wine);
 if(mill||id==='firebird')wheel(m,[0,.454,.408],.376,14,mill?'mill':'sun');
 else{
  m.lathe([0,.565,.371],[[-.26,.189],[-.218,.181],[-.179,.131],[.038,.099],[.093,.041]],j=>j===1?brass:gold,METAL,12);
  line(m,[0,.27,.373],[0,.669,.373],.024,gilt);
 }
}

export function landmark(m,id,region){
 const style=schemes[region],r=rng(seed(region+id));
 terrace(m,r,style,region);
 if(id==='glassfen')shrine(m);
 else if(id==='scales')scales(m);
 else if(id==='town'||id==='dye'||id==='furrow'||id==='orchard')market(m,region);
 else if(id==='ford'||id==='rope'||id==='toll'||id==='mooring'){
  for(const s of side){
   arch(m,[.34*s,.043,.138],.551,.419,.351);
   spire(m,[s*.653,.351,.147],.113,.624,style.roof);
  }
  for(let i=-6;i<=6;i++)m.box([i*.1,.515-.0022*i*i,.14],[.104,.053,.32],ivory);
 }else if(id==='ferry'||id==='salvage'){
  skiff(m,[-.1,.053,-.115],1.48,.731);
  for(let i=-1;i<=1;i++)torch(m,[.522*i,0,.197],.112,i?.43:.572);
 }else if(['kiln','broken-kiln','quarry','rimeway'].includes(id)){
  const ice=id==='rimeway';
  for(let i=-2;i<=2;i++){
   const height=1.276-i*i*.151;
   cairn(m,r,[i*.267,0,-.216],height,ice?'5497ab':'9e6049',ice);
   if(!ice){
    const q=[.281*i,.039,.226-.046*i*i];
    m.lathe(q,[[0,.15],[.194,.134],[.238,.131],[height*.42,.092]],j=>j===1?gilt:lapis,METAL,8);
    m.oval(shift(q,0,.107,.124),[.07,.105,.023],'ff9d37',GLOW,8,4);
   }
  }
 }else if(['stormlift','firebird','seedvault','weir','mill','gate','bell','lastkey','cistern','rampart','thresh'].includes(id))stronghold(m,id,style.roof);
 else basilica(m,[0,.019,-.096],style.roof,true);
}
