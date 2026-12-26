// The two river patrols share the campaign charge, blink and planted-foot
// tracks. Build into their joints before the painter takes the bind pose.
import {TAU,sin,cos,zero,shift,tint,blend,lerp,mul,add,cross,unit,sub,
 FUR,LEATHER,HORN,ENAMEL,METAL,GLOW,BROCADE,ivory,gold,gilt,brass} from '../../shrine/forge.mjs';

import {Vector3} from '../../shrine/vendor/three.module.min.js';
import {fitStride} from './stride.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {lock as tuft} from './coat.mjs';
import {direct,remake} from '../../v2/glassfen/foes-craft.mjs';

const sides=[-1,1],soot='161521',coal='272331',sable='433443',shadow='110e1a';
const alder={coat:coal,light:'52414a',tan:'c76e2a',pale:'ffbc5d',strap:'ac291b',edge:'f54c19',
 metal:gold,inlay:gilt,silk:'871e1a',jewel:'fb6417'};
const ferry={coat:'202739',light:'424f68',tan:'b37543',pale:'f9ce86',strap:'243f79',edge:'258aa0',
 metal:'ceb077',inlay:'ffedbd',silk:'145766',jewel:'59ece2'};

// Longitudinal cross-sections [distance along spine, half width, half
// height, elevation, lateral offset]. Local +Z points towards the nose.
function form(m,profile,c,tag=FUR,n=14){
 m.lathe(zero,profile.map(([z,w,h,y,x=0])=>[z,w,h,x,-y]),c,tag,n,0,.84,([x,z,y])=>[x,-y,z]);
}
function lock(m,root,tip,out,w,c){
 const side=mul(unit(cross(sub(tip,root),out)),w);
 const peak=add(lerp(root,tip,.42),mul(out,w*.65));
 const base=add(root,mul(out,-w*.5));
 m.tri(add(root,side),base,peak,tint(c,.77),FUR);
 m.tri(base,sub(root,side),peak,c,FUR);
 m.tri(sub(root,side),tip,peak,tint(c,1.15),FUR);
 m.tri(tip,add(root,side),peak,c,FUR);
}
function ears(m,p,s){
 // Fold the upper part of the ear forward over the hollow. The two breeds
 // carry their ears differently, one pricked up and one turned out.
 const ferryDog=p===ferry;
 const x=ferryDog?.035:0,up=ferryDog?-.043:0;
 const point=(a,y,z)=>[s*a,y,z];
 const root=point(.105,.28,.025),rim=point(.164+x,.357+up,.011);
 const outer=point(.227+x,.288+up,-.046),tip=point(.23+x,.152+up,.039);
 const lip=point(.183,.218,.088),fold=point(.174,.299+up,.083);
 const border=[root,rim,outer,tip,lip,fold],peak=point(.218+x,.249+up,.063);
 m.fan(s<0?border:[...border].reverse(),p.coat,FUR,peak);
 m.fan(s>0?border:[...border].reverse(),soot,FUR,point(.175,.222,-.059));
 m.tube([root,rim,outer,tip],[.023,.019,.017,.003],p.light,FUR,6);
 m.tube([root,fold,lip,tip],[.023,.022,.017,.002],soot,FUR,6);
 if(ferryDog){
  const cuff=Array.from({length:13},(_,i)=>point(.245+x+.023*cos(i*TAU/12),.161+up+.033*sin(i*TAU/12),.036));
  m.tube(cuff,.006,p.inlay,METAL,6);
 }
 m.tube([fold,peak,tip],[.011,.006,.001],p.light,FUR,5);
 for(let i=0;i<3;i++)lock(m,point(.205+x,.246-i*.019,.008),point(.24+x,.215-i*.034,-.035),
  [s,0,0],.015,p.coat);
}
function mask(m,p){
 form(m,[[-.162,.08,.073,.123],[-.076,.161,.14,.145],[.024,.193,.171,.166],
  [.099,.191,.167,.174],[.16,.16,.135,.171],[.208,.114,.106,.148],
  [.239,.086,.072,.147],[.29,.086,.069,.157],[.352,.087,.068,.152],[.39,.062,.04,.139]],
  (j,i)=>i<=1||i>=14?soot:i===7||i===8?p.light:p.coat,FUR,16);
 for(const s of sides){
  ears(m,p,s);
  // Ruff, cheek patches and the folds above the bridge.
  const side=[s,0,0],x=s*.123;
  for(let i=0;i<6;i++){
   const h=.07+i*.029;
   lock(m,[s*(.163+.018*sin(i*.54)),h,.076],[s*(.219+.024*sin(i*1.2)),h-.063,-.048-.009*(i%2)],
    side,.036,i%3===0?p.light:p.coat);
   lock(m,[s*.153,h,.14],[s*(.215+.014*cos(i*2)),h-.055,.069],side,.03,i<2?p.tan:p.coat);
  }
  form(m,[[.065,.013,.015,.108,x],[.122,.045,.063,.112,x],[.174,.043,.068,.115,x],
   [.212,.035,.049,.128,s*.114],[.261,.018,.024,.126,s*.092]],p.tan,FUR,10);
  m.tube([[s*.143,.154,.145],[s*.15,.133,.207],[s*.129,.103,.23],[s*.105,.093,.27]],
   [.021,.022,.014,.008],tint(p.tan,.71),FUR,7);
  m.tube([[s*.027,.173,.244],[s*.074,.196,.221],[s*.119,.224,.188],[s*.158,.234,.147]],
   [.014,.042,.043,.019],soot,FUR,8);
  // The brow and its ochre blaze rise from the inner to the outer canthus.
  m.tube([[s*.013,.213,.229],[s*.065,.245,.218],[s*.119,.267,.172],[s*.161,.251,.112]],
   [.013,.038,.04,.022],p.coat,FUR,8);
  m.tube([[s*.041,.241,.239],[s*.079,.268,.231],[s*.108,.273,.213],[s*.135,.266,.182]],
   [.007,.022,.017,.002],p.tan,FUR,7);
  m.tube([[s*.048,.25,.243],[s*.089,.276,.24],[s*.122,.276,.201]],
   [.003,.009,.001],p.pale,FUR,5);
  m.tube([[s*.026,.218,.242],[s*.067,.225,.252],[s*.11,.243,.236],[s*.151,.236,.18]],
   [.01,.015,.016,.006],shadow,FUR,7);
  m.tube([[s*.05,.188,.249],[s*.085,.191,.248],[s*.121,.209,.226],[s*.151,.224,.18]],
   [.008,.016,.013,.002],tint(p.tan,.59),FUR,7);
  m.tube([[s*.012,.185,.255],[s*.026,.229,.229],[s*.019,.266,.196],[s*.042,.311,.142]],
   [.003,.014,.011,.002],p.light,FUR,6);
  for(let i=0;i<11;i++){
   const h=.068+i*.013;
   tuft(m,[s*(.16+.015*sin(i*.28)),h,.122],[s*(.196+.015*cos(i*2.3)),h-.048-.013*cos(i),.037],
    [s,0,.22],.015,i<3?p.tan:p.coat,i<3?p.tan:p.light,.012,true);
  }
  // Pendulous lips draw back in a snarl. Fangs on the maxilla stay fixed.
  form(m,[[.182,.022,.028,.124,s*.082],[.237,.053,.047,.13,s*.082],
   [.292,.054,.062,.14,s*.074],[.355,.059,.061,.13,s*.056],
   [.393,.046,.049,.117,s*.046],[.409,.018,.022,.115,s*.032]],p.tan,FUR,12);
  const line=[[s*.129,.053,.155],[s*.134,.098,.217],[s*.119,.093,.278],
   [s*.106,.069,.334],[s*.083,.062,.379],[s*.04,.066,.397],[0,.076,.396]];
  m.tube(line,[.007,.017,.017,.019,.019,.013,.008],'2e1a22',LEATHER,7);
  m.tube(line.slice(1,6).map(q=>shift(q,-s*.009,-.011,-.004)),.009,'923638',LEATHER,6);
  m.tube([[s*.085,.073,.357],[s*.096,.039,.361],[s*.097,.008,.354],[s*.084,-.021,.329]],
   [.023,.017,.008,.0015],ivory,HORN,8);
  for(let i=0;i<4;i++){
   const a=lerp(line[1],line[3],.18+i*.19);
   m.rod(shift(a,-s*.014,.002,0),shift(a,-s*.011,-.035-.009*(i%2),-.011),.012,0,ivory,HORN,6,false);
  }
  for(let i=0;i<3;i++){
   m.tube([[s*.024,.203+i*.006,.246+i*.027],[s*.079,.179-i*.004,.262+i*.025],
    [s*.123,.144,.235+i*.026]],[.008,.014,.003],i===0?tint(p.tan,.68):p.tan,FUR,6);
   const z=.332+i*.02;
   for(const row of [0,1]){
    const x=[.124,.115,.106][i]-.004*row;
    const start=[s*x,.109+row*.025+.004*(i%2),z+.009*row];
    m.oval(start,[.005,.005,.005],soot,LEATHER,6,3);
    if(row===0)m.tube([start,shift(start,s*.027,-.001,-.003),shift(start,s*.051,-.007,-.012),shift(start,s*(.078-.006*i),-.021-.005*i,-.032)],
     [.0014,.0011,.00084,.0003],blend(p.pale,p.coat,.56),FUR,4);
   }
  }
 }
 // Broad, notched nose and recessed nostrils.
 m.lathe([0,.16,.39],[[-.045,.019,.014,0,.022],[-.023,.056,.037,0,.01],
  [.009,.07,.051],[.036,.061,.038],[.046,.04,.027,0,-.012]],'271e29',LEATHER,14,0,.74);
 for(const s of sides){
  m.oval([s*.036,.161,.434],[.019,.013,.01],'0b0711',FUR,9,5);
  m.tube([[s*.012,.145,.429],[s*.023,.175,.437],[s*.046,.183,.424],[s*.062,.174,.408]],
   [.002,.006,.007,.002],'574452',LEATHER,6);
 }
 m.rod([0,.129,.425],[0,.096,.404],.005,.004,shadow,LEATHER,5);
 for(let i=-2;i<=2;i++)m.tube([[.016*i,.076,.393],[.016*i,.06,.395],[.016*i,.048+.003*Math.abs(i),.389]],
  [.009,.007,.002],ivory,HORN,6);
}
function eyes(m){
 for(const s of sides){
  // A shallow cornea follows the slope of the lid. Clip the amber iris
  // against it so that the upper lid still covers it during a charge.
  const outline=[[.035,-.012,.254],[.065,-.022,.262],[.095,-.019,.25],[.121,-.004,.235],
   [.143,.018,.206],[.115,.016,.23],[.085,.007,.252],[.061,-.003,.26]];
  const lens=[s*.085,-.006,.268],rim=outline.map(([x,y,z])=>[x*s,y,z]);
  if(s<0)rim.reverse();
  m.fan(rim,'c3701a',ENAMEL,lens);
  const inner=rim.map(q=>shift(lerp(q,lens,.26),0,0,.002));
  m.fan(inner,'ee9f2f',GLOW,shift(lens,0,0,.002));
  m.oval([s*.083,-.006,.268],[.008,.01,.005],shadow,FUR,8,5);
  m.oval([s*.078,-.002,.274],[.0032,.0031,.002],'fff2d7',GLOW,6,4);
  m.tube([[s*.036,-.01,.256],[s*.073,.002,.269],[s*.119,.019,.24],[s*.142,.024,.212]],
   [.004,.006,.007,.002],shadow,FUR,6);
 }
}
function jaw(m,p){
 form(m,[[-.07,.112,.061,-.003],[.02,.124,.06,-.014],[.11,.099,.054,-.019],
  [.164,.093,.045,-.041],[.209,.082,.043,-.058],[.247,.057,.032,-.056],[.258,.031,.014,-.056]],
  (j,i)=>i<=1||i>=10?soot:i>=4&&i<=7?shadow:j<4?p.tan:p.coat,FUR,12);
 form(m,[[.008,.083,.03,.005],[.078,.109,.055,.019],[.168,.083,.022,-.009],[.225,.065,.014,-.025]],
  '431929',LEATHER,10);
 form(m,[[.047,.028,.025,.003],[.118,.065,.022,.002],[.188,.059,.013,-.014],[.226,.052,.008,-.024]],
  'c04448',LEATHER,10);
 for(const s of sides){
  m.tube([[s*.052,-.033,.234],[s*.056,-.004,.242],[s*.063,.024,.238],[s*.063,.049,.223]],
   [.017,.013,.007,.001],ivory,HORN,8);
  m.tube([[s*.126,.006,.024],[s*.112,-.013,.105],[s*.088,-.023,.162],[s*.066,-.031,.226],[0,-.032,.247]],
   [.02,.016,.014,.013,.011],soot,LEATHER,7);
  for(let i=0;i<3;i++)m.rod([s*(.028+i*.029),-.033,.23-i*.029],
   [s*(.026+i*.029),-.008,.233-i*.03],.009,0,ivory,HORN,6,false);
  for(let i=0;i<4;i++)lock(m,[s*(.018+i*.019),-.079,.207-i*.013],
   [s*(.029+i*.017),-.119+.006*(i%2),.181-i*.017],[0,-1,0],.014,p.coat);
 }
}

function collar(m,p){
 // Tilt the band back over the withers. Its lowest stud carries a little
 // alder leaf at the ford, a blue river drop on the ferry.
 const at=(t,d,r=0)=>[sin(t)*(.24+r),.112-cos(t)*(.228+r)*.837+d*.548,
  .289+cos(t)*(.228+r)*.548+d*.837];
 m.lathe(zero,[[-.061,.978],[-.054,1],[-.04,1.014],[.04,1.014],[.054,1],[.061,.978]],
  (i)=>[soot,p.edge,p.strap,p.edge,soot][i],LEATHER,28,0,.23,([x,y,z],t)=>at(t,y,(Math.hypot(x,z)-1)*.24),false);
 for(const s of sides){
  const rim=Array.from({length:33},(_,i)=>at(TAU*i/32,.055*s,.002));
  m.tube(rim,.006,p.metal,METAL,5);
 }
 for(let i=0;i<14;i++){
  const t=i*TAU/14;
  m.rod(at(t,0,-.002),at(t,0,.01),.025,.022,brass,METAL,8);
  m.rod(at(t,0,.01),at(t,0,.021),.021,.014,p.metal,METAL,8);
  m.rod(at(t,0,.021),at(t,0,.025),.014,.008,p.inlay,METAL,8);
 }
 const ring=Array.from({length:17},(_,i)=>[.046*cos(TAU*i/16),-.12+.052*sin(TAU*i/16),.438]);
 m.tube(ring,.011,p.metal,METAL,6);
 const frame=[[0,-.148,.441],[-.047,-.195,.436],[-.038,-.247,.424],[0,-.27,.419],
  [.038,-.247,.424],[.047,-.195,.436]];
 const gem=[0,-.218,.457],inside=frame.map(q=>lerp(q,gem,.28));
 m.join(frame,inside,p.inlay,METAL);
 m.fan(inside,p.jewel,ENAMEL,gem);
 m.fan(frame.reverse(),p.strap,LEATHER,[0,-.213,.403]);
}
function saddle(m,p,s){
 // A pair of quilted shoulder straps with a raised spine. Leave the belly
 // and the high arch between the ribs and the hip free.
 const point=(x,y,z)=>[s*x,y,z];
 const front=point(.235,.109,.287),back=point(.213,.077,-.26);
 const lower=[front,point(.272,.054,.163),point(.262,.035,.031),point(.222,.036,-.11),back];
 const upper=[point(.202,.236,.237),point(.22,.202,.112),point(.2,.168,-.014),point(.19,.143,-.133),
  point(.17,.154,-.26)];
 const ridge=lower.map((q,i)=>shift(lerp(q,upper[i],.54),.023*s,.009,0));
 if(s<0){upper.reverse();lower.reverse();ridge.reverse()}
 m.join(upper,ridge,p.silk,BROCADE,false);
 m.join(ridge,lower,p.strap,LEATHER,false);
 for(const seam of [lower,upper,ridge])m.tube(seam,.006,p.metal,METAL,5);
 for(let i=0;i<4;i++){
  const a=lerp(upper[i],upper[i+1],.5),b=lerp(lower[i],lower[i+1],.5);
  const c=shift(lerp(ridge[i],ridge[i+1],.5),s*.009,0,0);
  const diamond=[a,ridge[i],b,ridge[i+1]].map(q=>lerp(q,c,.28));
  m.fan(diamond,p.metal,METAL,shift(c,s*.005,0,0));
  m.fan(diamond.map(q=>lerp(q,c,.35)),i%2?p.silk:p.jewel,ENAMEL,shift(c,s*.012,0,0));
 }
 for(const line of [
  [back,point(.178,.138,-.23),point(.108,.197,-.225),point(.054,.222,-.22),point(0,.226,-.213)],
  [front,point(.179,.238,.186),point(.092,.294,.129),point(.048,.317,.121),point(0,.322,.12)]]){
  const a=line.map(q=>shift(q,0,0,-.031)),b=line.map(q=>shift(q,0,0,.031));
  m.join(a,line,p.strap,LEATHER,false);
  m.join(line,b,p.strap,LEATHER,false);
  m.tube(a,.006,p.metal,METAL,5);m.tube(b,.006,p.metal,METAL,5);
  for(const q of line.slice(1,-1))m.oval(q,[.013,.009,.013],p.inlay,METAL,7,3);
 }
}
function body(m,p){
 form(m,[[-.453,.074,.1,.018],[-.411,.158,.164,.017],[-.318,.209,.2,.014],
  [-.24,.213,.212,.006],[-.139,.181,.197,.011],[-.067,.18,.201,.008],
  [.047,.214,.245,.001],[.14,.236,.268,.004],[.202,.232,.271,.025],
  [.284,.209,.267,.044],[.357,.166,.212,.056],[.399,.113,.134,.063],[.412,.067,.069,.091]],
  (j,i)=>i<=1||i>=16?i===0||i===17?j>=6?p.tan:soot:soot:
   i===8||i===9?p.light:p.coat,FUR,18);
 form(m,[[.003,.1,.12,.115],[.089,.164,.179,.14],[.192,.203,.202,.137],
  [.285,.192,.181,.128],[.378,.168,.164,.142],[.412,.119,.114,.129]],p.coat,FUR,14);
 for(const s of sides){
  for(let i=0;i<9;i++){
   const a=i*.202;
   const src=[s*.18*sin(a),.134+.188*cos(a),.187];
   lock(m,src,shift(src,s*(.027+.019*sin(i)),-.014-.012*(i%3),-.128-.015*sin(i*2)),
    [s*sin(a),cos(a),0],.035,i%2?p.light:p.coat);
  }
  for(let i=0;i<5;i++){
   const x=s*(.016+i*.027);
   lock(m,[x,-.091,.37-i*.008],[1.29*x,-.262+i*.016,.298-i*.01],
    [s*.32,0,1],.037,i%2?p.tan:blend(p.tan,p.pale,.41));
  }
  saddle(m,p,s);
 }
 collar(m,p);
}
function tail(m,p){
 const stem=t=>[-.151*t**3,.44*Math.sin(t*1.43)-.037*sin(t*TAU),.022-.309*sin(t*2.34)];
 const path=Array.from({length:25},(_,i)=>stem(i/24));
 const radii=path.map((_,i)=>.083-.045*i/24-.028*(i/24)**7);
 m.tube(path,radii,p.coat,FUR,12);
 for(let i=2;i<20;i+=2)for(const s of sides){
  const a=shift(path[i],s*radii[i]*.86,0,-.003);
  const b=shift(path[i+2],s*radii[i+1]*.98,-.034,-.039);
  tuft(m,a,b,[s,0,-.53],.024,p.coat,i%4?p.coat:p.light,.012,true);
 }
 m.tube(path.slice(19),radii.slice(19).map(r=>r+.0019),p===ferry?p.pale:p.tan,FUR,12);
}
function paw(m,p){
 m.lathe(zero,[[-.074,.066,.068,0,.011],[-.061,.086,.083,0,.026],[-.036,.092,.094,0,.023],
  [-.009,.083,.09,0,.013],[.023,.068,.072,0,.004],[.057,.048,.05,0,-.009]],
  j=>j===0?soot:j===4?blend(p.tan,p.pale,.115):p.tan,FUR,14,0,.91);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.047,z=.114-.025*(x/.071)**2;
  m.lathe([x,0,z],[[-.074,.017,.037],[-.065,.026,.046],[-.048,.029,.052],
   [-.022,.029,.049,0,-.009],[-.004,.024,.038,0,-.019],[.006,.011,.017,0,-.032]],
   j=>[soot,tint(p.tan,.71),p.tan,blend(p.tan,p.pale,.23),p.tan][j],FUR,9,0,.85);
  m.tube([[x,-.039,z+.036],[x*1.035,-.041,z+.055],[x*1.068,-.048,z+.068],[x*1.12,-.066,z+.077]],
   [.012,.01,.007,.001],soot,HORN,7);
  for(let j=0;j<3;j++){
   const root=[x+(j-1)*.012,-.011,z-.043];
   lock(m,root,shift(root,x*.059,-.024,.063),[0,1,.39],.009,j===1?p.tan:blend(p.tan,p.pale,.14));
  }
 }
}
function replace(joint,name,build){
 const mesh=joint.isMesh?joint:direct(joint);
 remake(mesh,build);
 mesh.name=name;
}
export function fitRiverHound(actor,road){
 const p=road==='ford'?alder:ferry;
 actor.riverHound=true;
 actor.root.name=road==='ford'?'Briar Hound':'Ferry Hound';
 // The old horn socket sits over the ears. The charge effect belongs
 // on the leading edge of this muzzle even on a descending step.
 const spot=new Vector3();
 actor.contact=where=>actor.neck.localToWorld(where==='head'?spot.set(0,.217,.13):spot.set(0,.117,.424)).toArray();
 actor.jaw.position.set(0,.044,.138);
 actor.eyes.position.y=.217;
 replace(actor.body,'Hound and collar',m=>body(m,p));
 replace(actor.neck,'Hound mask',m=>mask(m,p));
 replace(actor.eyes,'Amber eyes',eyes);
 replace(actor.jaw,'Lower jaw',m=>jaw(m,p));
 direct(actor.jaw).geometry.rotateX(.116);
 replace(actor.tail,'Brush',m=>tail(m,p));
 for(const {foot,front} of actor.legs){
  replace(foot,'Paw',m=>paw(m,p));
  direct(foot).geometry.scale(front?.85:.784,1,.872);
 }
 fitStride(actor,{...p,leg:p.tan},mobileDisplay(),{rise:.072,stance:.17,span:.254,width:1.12,depth:1.08});
}
