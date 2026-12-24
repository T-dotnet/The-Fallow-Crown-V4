// One room, used first for relief, then for a hearing and finally as a
// school. Everything, down to the last knife cut, samples the shot clock.
import {Forge,group,rng,gold,gilt,brass,ivory,WOOD,METAL,STONE,CLOTH,GLAZE,GLOW,LEAF,SKIN,
 PI,TAU,sin,cos,smooth,mix,shift,arc,lerp,zero} from '../shrine/forge.mjs';
import {soldier} from '../shrine/figures.mjs';
import {recruit} from '../shrine/companions.mjs';
import {animate} from '../shrine/motion.mjs';
import {answer} from '../shrine/foreshore-quarry-answer.mjs';
import {resident} from '../varda/film-residents.mjs';
import {makePaint} from '../shrine/lacquer.mjs';
import {courtFinish,fitPanels} from '../varda/land-finish.mjs';
import {account} from './film-actors.mjs';
import {sheave} from './land-tools.mjs';

const oak='713922',dark='3b1e19',teal='175466',blue='16344c',red='9d2217',ink='33282a';
const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
function part(art,parent,point,name,shape){
 const m=new Forge();
 shape(m);const mesh=m.bake(parent,art.paint,point);mesh.name=name;return mesh;
}

function room(art){
 const r=rng(219);
 part(art,art.solids,zero,'Reedmarket · the common room',m=>{
  m.box([0,.31,0],[14,.152,7],dark,WOOD);
  for(let i=0;i<22;i++)m.box([0,.399,-2.61+i*.25],[14,.042,.246],r.pick([oak,'80472e','643424']),WOOD);
  m.box([0,2.4,-2.71],[14,5.6,.24],'604633',STONE);
  for(let i=-3;i<=3;i++){
   const x=i*1.94,p=[x,2.27,-2.49];
   const edge=(t,r,z)=>shift(p,r*cos(t*PI),r*sin(t*PI),z);
   const rib=(r,z)=>line(28,t=>edge(t,r,z));
   m.box([x,1.67,-2.51],[1.49,1.21,.09],teal,GLAZE);
   m.fan([p,...rib(.747,0)],'2e8190',GLAZE);
   for(let j=0;j<7;j++){
    const a=j/7,b=(j+1)/7;
    m.tri(p,edge(a,.739,.018),edge(b,.739,.018),j%2?'eca547':'8bb89e',GLAZE);
    m.rod(p,edge(a,.75,.03),.027,.009,brass,METAL,5);
    for(let k=0;k<4;k++){
     const v=[x+(j-3)*.202,1.24+.286*k,-2.447];
     m.panel([shift(v,-.094),shift(v,0,-.139),shift(v,.094),shift(v,0,.139)],
      r.pick(['327e89','205975','e1b662','67a492']),GLAZE,.013);
    }
   }
   for(const radius of [.116,.246,.694,.812])m.tube(rib(radius,.094),radius>.75?.077:.019,gilt,METAL);
   m.oval(shift(p,0,0,.109),[.113,.113,.053],'ffcd69',GLOW,11,5);
   for(const s of [-1,1]){
    m.box([x+s*.803,1.65,-2.36],[.14,1.3,.12],oak,WOOD);
    m.box([x+s*.805,1.64,-2.29],[.036,1.3,.03],gold,METAL);
   }
   m.box([x,1.029,-2.28],[1.94,.127,.541],oak,WOOD);
   m.box([x,1.06,-2.01],[1.94,.032,.03],brass,METAL);
   m.box([x+.974,2.1,-2.28],[.15,3.8,.24],dark,WOOD);
   for(let j=0;j<7;j++){
    const y=r(.232,.501),at=[x-.63+j*.104,1.087+y/2,-2.164];
    m.box(at,[.097,y,.179],r.pick([blue,teal,red,oak]),CLOTH);
    for(const s of [-1,1])m.box(shift(at,0,s*y*.344,.091),[.096,.018,.014],gold,METAL);
   }
  }
 });
}
function bench(art){
 return part(art,art.solids,[0,1.18,.16],'Table of the wards',m=>{
  for(let i=0;i<5;i++)m.box([0,-.055,i*.24-.241],[3.75,.11,.238],i%2?'84482e':'94532d',WOOD);
  for(const s of [-1,1]){
   for(const z of [-.274,.724])m.lathe([s*1.7,-.76,z],
    [[0,.124],[.07,.143],[.12,.081],[.51,.092],[.56,.116],[.629,.13],[.668,.147]],
    j=>j===1||j===4?brass:oak,WOOD,8);
   m.box([s*1.79,-.08,.24],[.084,.123,1.211],brass,METAL);
   m.box([s*1.69,.005,.24],[.013,.01,1.199],gold,METAL);
  }
  m.box([0,-.066,.851],[3.732,.042,.021],gold,METAL);
 });
}
function winter(art){
 const r=rng(892);
 return part(art,art.actors,[0,1.18,0],'Barley and pear cuttings',m=>{
  const bowl=[-.31,0,.17],jar=[.72,0,.15];
  m.box([-.286,.005,.156],[.79,.009,.438],'244852',CLOTH);
  for(const s of [-1,1])m.box([-.286,.011,.156+.184*s],[.787,.005,.011],gilt,CLOTH);
  m.lathe(bowl,[[.012,.092],[.037,.102],[.072,.141],[.139,.174],[.161,.181],[.166,.164],[.126,.15]],
   j=>[oak,'8c4621','bb6323',red,gilt,oak][j],WOOD,28);
  m.oval(shift(bowl,0,.133),[.157,.028,.157],'ad6d36',WOOD,19,6);
  for(let i=0;i<164;i++){
   const radius=.145*Math.sqrt(r());
   const seed=arc(bowl,r(0,TAU),radius,.171-.028*(radius/.145)**2);
   m.oval(seed,[.007,.005,.012],r.pick(['ecc481','e8ab57','bf792c',ivory]),WOOD,5,3);
  }
  for(let j=0;j<5;j++){
   const v=[-.055+.078*j,.031,.16+.093*sin(22*j)];
   m.lathe(v,[[-.027,.018],[-.018,.032],[.002,.036],[.021,.029],[.037,.005,.006,.014]],
    j=>j?'762915':'c68d51',WOOD,11);
   m.tube([shift(v,-.028,.018),shift(v,0,.028),shift(v,.029,.021)],.003,gilt,WOOD,4);
  }
  m.lathe(jar,[[0,.079],[.027,.095],[.166,.127],[.197,.115],[.243,.062],[.292,.056],[.297,.067],[.317,.071]],
   j=>j===3||j===6?gilt:j===1?teal:blue,GLAZE,17);
  for(let i=0;i<9;i++){
   const a=i/9*TAU,top=arc(jar,a,r(.094,.192),r(.433,.623));
   const stem=arc(jar,a,.034,.311);
   m.rod(stem,top,.009,.006,oak,WOOD,7);
   m.rod(top,shift(top,0,.005),.006,.005,ivory,WOOD,6);
   for(const t of [.29,.74]){
    const v=lerp(stem,top,t),tip=arc(v,a,.045,.052);
    m.rod(v,tip,.004,.002,'837031',WOOD,6);
    m.oval(tip,[.009,.014,.009],i%2?'90ab4e':'beb751',LEAF,6,4);
   }
  }
 });
}
// The tip, the ink and the hand all sample the same stroke.
function autograph(p){
 const s=smooth(.61,.86,p);
 return {s,x:.023+.132*s,z:-.062+.012*sin(43*s)+.004*sin(107*s)};
}
function hearing(art){
 const base=group(art.actors,[.05,1.21,.15]);
 account(art,base,zero);
 part(art,base,zero,'Hearing · red sealing wax',m=>{
  for(let j=0;j<3;j++){
   const v=[-.339-.064*j,.018,-.042+.037*j];
   m.rod(shift(v,0,0,-.192),shift(v,0,0,.192),.048,.048,ivory,CLOTH,13);
   m.rod(v,shift(v,0,0,.035),.05,.05,red,CLOTH,13);
  }
  m.lathe([.316,-.029,.073],[[0,.056],[.072,.051],[.083,.031],[.105,.036]],j=>j===2?gold:ink,GLAZE,10);
  m.rod([.316,.077,.073],[.333,.077,.091],.008,.006,ink,WOOD,7);
 });
 const pen=part(art,base,zero,'Mara’s signature · quill',m=>{
  m.rod(zero,[.133,.191,0],.003,.009,brass,METAL);
  const a=[.074,.108,0],b=[.239,.321,.036];
  m.rod(a,b,.006,.001,gilt,METAL);
  for(let i=0;i<33;i++){
   const u=i/33,v=lerp(a,b,u);
   for(const s of [-1,1])m.rod(v,shift(v,.018-s*.021*sin(PI*u),.023+s*.017*sin(PI*u),.006),.004,.003,
    s>0?'fff0c9':'dbac69',CLOTH,5);
  }
 });
 const signed=part(art,base,[.023,.036,-.062],'Mara’s signature',m=>{
  m.tube(line(60,t=>[t*.132,0,.012*sin(t*43)+.004*sin(t*107)]),.002,ink,CLOTH,5);
 });
 return (i,p)=>{
  base.visible=i>=3&&i<=7;
  const {s,x,z}=autograph(p);
  signed.visible=i===7&&s>0;
  // Reveal the signed strokes in order without stretching earlier ink.
  signed.geometry.setDrawRange(0,Math.ceil(60*s)*30);
  pen.visible=i===7;
  pen.position.set(x,.036,z);pen.rotation.y=1.13;
 };
}

function gate(art){
 const base=group(art.actors,[0,1.59,-.24]);
 const wheel=part(art,base,zero,'Gatekeepers · seven sockets',m=>{
  sheave(m,zero,.623,'984724',7);
  for(let i=1;i<7;i++){
   const a=TAU*i/7;
   m.rod([.59*sin(a),.59*cos(a),-.051],[.754*sin(a),.754*cos(a),-.051],.066,.052,gold,METAL,5);
  }
 });
 const tooth=part(art,wheel,[0,.586,-.051],'The seventh tooth',m=>{
  m.rod(zero,[0,.168,0],.066,.052,gilt,METAL,5);
  m.rod([0,.058,0],[0,.077,0],.071,.068,red,GLAZE,5);
 });
 part(art,base,zero,'Gatekeepers · yoke and rope',m=>{
  for(const x of [-.54,.55,1.312]){
   m.box([x,-.128,-.446],[.151,2.117,.18],oak,WOOD);
   for(const y of [-.86,.47,.77])m.box([x,y,-.446],[.173,.076,.209],gold,METAL);
  }
  for(const y of [0,.579])m.box([.387,y,-.308],[2.143,.117,.17],oak,WOOD);
  m.rod([0,0,-.483],[0,0,-.11],.114,.114,brass,METAL,11);
  m.tube([[.98,.634,-.289],[.98,.631,.049],[.98,.36,.049]],.032,gold,METAL,9);
  for(let i=0;i<3;i++)m.tube(line(67,t=>[1.21+.014*sin(19*PI*t+TAU*i/3),.614-t*1.78,-.038+.014*cos(19*PI*t+TAU*i/3)]),.009,ivory,CLOTH,4);
 });
 const bell=part(art,base,[.98,.367,.048],'The wards’ bell',m=>{
  m.lathe(zero,[[-.436,.175],[-.423,.197],[-.392,.183],[-.37,.153],[-.246,.118],[-.157,.102],[-.101,.064],[-.096,.039],[-.046,.028]],
   j=>[brass,gilt,gold,'b07033',gold,teal,gilt,brass][j],METAL,21);
  m.ring([0,-.041,0],.037,.058,gilt,METAL,16,'xy');
  for(let i=0;i<14;i++){
   const pt=arc(zero,i*TAU/14,.131,-.295);
   m.oval(pt,[.012,.025,.012],gilt,METAL,7,3);
  }
 });
 const clapper=part(art,bell,zero,'Clapper',m=>{
  m.rod([0,-.342,0],[0,-.473,0],.012,.014,brass,METAL);
  m.oval([0,-.47,0],[.039,.042,.039],dark,METAL);
 });
 return (i,p,reduce)=>{
  base.visible=i===8||i===9;
  const u=i===8?smooth(.66,.93,p):1;
  wheel.rotation.z=mix(-.51,0,smooth(.11,.59,p))*(i===8&&!reduce?1:0);
  tooth.position.set(-.164*u,.586+.306*u,-.051+.068*u);tooth.rotation.z=.51*u;tooth.visible=u<1;
  const swing=reduce||i!==9?0:.45*sin((p-.61)*19)*smooth(.29,.57,p)*(1-smooth(.71,1,p));
  bell.rotation.z=swing;clapper.rotation.z=-swing*.52;
 };
}

// An actual painted map on the desk. A stroke grows out from the centre
// with each sweep of the brush, and remains there for the last shot.
function schoolMap(art){
 const base=group(art.actors,[-.28,1.191,.713]);
 const r=rng(731);
 part(art,base,zero,'School map · bare ring',m=>{
  m.box([0,-.007,0],[.662,.014,.457],ivory,CLOTH);
  for(let j=0;j<7;j++)for(let k=0;k<4;k++){
   const x=(j-3)*.088,z=(k-1.5)*.1,a=r(-.011,.008),b=r(.013,.036);
   m.quad([x-.042,.001,z-.047],[x-.039,.001,z+.042],[x+.04,.001,z+.047],[x+.042,.001,z-.044],
    r.pick(['98a45a','91ac71','86a78a','b59446','c4b878']),CLOTH);
   for(let h=0;h<5;h++)m.rod([x-.027+h*.012,.002,z-.029],[x-.029+h*.012+a,.002,z+b],.001,.001,
    j%2?'796843':'daba7e',CLOTH,4);
  }
  const center=[.069,.004,-.043];
  m.ring(center,.038,.15,'d9ad67',CLOTH,71);
  for(const d of [.037,.147])m.ring(shift(center,0,.001),d,d+.0021,'966331',CLOTH,71);
  m.tube(line(57,t=>[.603*(t-.5),.008,-.086-.036*sin(PI*t*4.2)+.087*t]),.009,'377e94',GLAZE,5);
  for(let j=0;j<5;j++){
   const v=arc(center,j*TAU/5,.023,.005);
   m.box(v,[.013,.003,.016],red,CLOTH);
  }
  m.ring(shift(center,0,.006),.026,.03,ink,CLOTH,29);
  for(const s of [-1,1]){
   m.box([0,.003,.214*s],[.641,.003,.004],'a56924',CLOTH);
   m.box([.32*s,.003,0],[.004,.003,.432],'a56924',CLOTH);
  }
  const dish=[-.429,0,-.014];
  m.lathe(dish,[[-.01,.047],[.002,.048],[.018,.061],[.022,.056],[.012,.048]],j=>j===2?gold:teal,GLAZE);
  m.oval(shift(dish,0,.012),[.047,.005,.047],'ffd13c',GLAZE,15,4);
 });
 const stem=part(art,base,[0,.013,0],'Green stem',m=>{
  m.tube([[0,0,0],[-.012,0,.043],[.003,0,.102]],[.004,.006,.003],'47682e',CLOTH,7);
  m.tri([-.011,0,.063],[-.056,.002,.042],[-.031,0,.072],'5e8133',CLOTH);
  m.tri([-.01,0,.046],[.025,.002,.019],[.015,0,.051],'6d8039',CLOTH);
 });
 const middle=part(art,base,[0,.021,0],'The yellow flower',m=>m.oval(zero,[.016,.0027,.016],'b9590c',GLAZE,14,4));
 const petals=Array.from({length:7},(_,i)=>{
  const petal=part(art,base,[0,.016+i*.00031,0],'Yellow pigment',m=>{
   m.oval([0,0,.026],[.014,.0026,r(.023,.031)],i%2?'ffbd14':'ffda25',GLAZE,14,4);
   m.rod([0,.002,0],[0,.003,.033],.004,.001,'fff07b',GLAZE,6);
  });
  petal.rotation.y=TAU*i/7;return petal;
 });
 const brush=part(art,base,zero,'Paintbrush',m=>{
  m.rod(zero,[-.043,.071,0],.003,.009,'fbc433',GLAZE,7);
  m.rod([-.043,.071,0],[-.059,.094,0],.01,.009,brass,METAL,7);
  m.rod([-.059,.094,0],[-.19,.291,0],.009,.005,'8f251e',WOOD,7);
  const skin='c78350',warm='e6a767';
  m.oval([-.129,.126,.012],[.051,.032,.039],skin,SKIN,11,6);
  for(let i=0;i<4;i++){
   const h=.154-.012*i;
   m.tube([[-.129,h,.012],[-.1,h,.021],[-.082,h,.015],[-.077,h,-.007],[-.094,h,-.017]],
    [.012,.011,.01,.009,.006],i%2?skin:warm,SKIN,6);
  }
  m.tube([[-.141,.124,.027],[-.113,.102,.037],[-.086,.1,.029],[-.075,.114,.011]],[.018,.015,.013,.01],warm,SKIN,7);
  m.rod([-.153,.127,.013],[-.196,.13,.025],.027,.023,skin,SKIN,9);
  m.rod([-.179,.13,.021],[-.481,.071,.114],.046,.072,'2a5c78',CLOTH,12);
  for(const x of [0,.017])m.rod([-.178-x,.13,.021],[-.189-x,.128,.024],.048,.049,x?gold:ivory,CLOTH,12);
 });
 return (i,p)=>{
  base.visible=i===10||i>=14;
  const t=i===15?smooth(.04,.87,p):i>15?1:0;
  stem.visible=middle.visible=t>0;
  petals.forEach((v,j)=>{
   const amount=smooth(j/7,(j+1)/7,t);
   v.visible=amount>0;v.scale.z=amount;
  });
  brush.visible=t>0&&t<1;
  const a=Math.floor(7*t)*TAU/7,radius=.05*sin(PI*(t*7%1)),lift=smooth(.91,1,t);
  brush.position.set(radius*sin(a)-lift*.318,.019+lift*.201,radius*cos(a));
 };
}

const markHeight=1.849,doorFace=-.656,firstCut=.207,lastCut=.294;
function oldDoor(art){
 const door=group(art.solids),r=rng(593);
 part(art,door,[.28,.42,doorFace],'Sima and Petar’s front door',m=>{
  m.box([0,1.08,-.097],[1.28,2.16,.11],dark,WOOD);
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.198;
   m.box([x,1.06,-.034],[.196,2.112,.068],['814125','955131','9d582c'][i%3],WOOD);
   for(let j=0;j<20;j++){
    const u=r(.019,1.73),v=x+r(-.087,.087),h=r(.08,.31);
    m.tube(line(5,t=>[v+.003*sin(4*t+i),u+h*t,.001]),r(.0009,.002),
     j%2?'774020':'ca8145',WOOD,3);
   }
  }
  for(const s of [-1,1]){
   m.box([s*.64,1.096,-.071],[.119,2.192,.18],teal,WOOD);
   m.box([s*.612,1.096,.021],[.013,2.192,.009],gold,METAL);
  }
  for(const y of [.271,1.817]){
   m.box([0,y,.025],[1.201,.117,.05],oak,WOOD);
   m.box([.332,y,.057],[.659,.069,.029],dark,METAL);
   m.box([.595,y,.039],[.079,.207,.07],brass,METAL);
   for(let i=0;i<5;i++)m.oval([.059+.127*i,y,.078],[.018,.018,.01],gold,METAL,7,3);
  }
  m.ring([-.497,.881,.067],.063,.079,brass,METAL,16,'xy');
  m.rod([-.497,.956,0],[-.497,.956,.072],.034,.027,gold,METAL);
  for(let j=0;j<12;j++){
   const y=.583+j*.071-.0012*j*j;
   m.rod([-.086,y,.003],[r(-.011,.033),y+r(-.005,.009),.003],.004,.003,'e0b477',WOOD,4);
   m.rod([-.067,y-.013,.003],[-.061,y-.006,.003],.003,.002,ivory,WOOD,4);
  }
  m.box([-.57,.098,.336],[.54,.192,.511],teal,WOOD);
  m.box([-.57,.204,.336],[.55,.032,.529],oak,WOOD);
 });
 const mark=part(art,door,[firstCut,markHeight,doorFace+.002],'One more line',m=>{
  m.rod(zero,[lastCut-firstCut,0,0],.0049,.004,gilt,WOOD,6);
  m.rod([0,-.006,0],[lastCut-firstCut,-.005,0],.002,.001,dark,WOOD,4);
 });
 return (i,cut)=>{
  door.visible=i>=14;
  mark.visible=cut>0;mark.scale.x=cut;
 };
}
function penknife(art){
 return part(art,art.actors,zero,'Teacher’s knife',m=>{
  m.rod([-.073,0,0],[.066,0,0],.018,.021,oak,WOOD,12);
  for(const x of [-.076,-.049,.039,.061])m.rod([x,0,0],[x+.009,0,0],.021,.021,gold,METAL,10);
  m.box([.076,0,0],[.017,.024,.062],brass,METAL);
  const a=[.077,.002,-.018],b=[.077,.002,.021],c=[.268,.002,.014],d=[.343,.002,0];
  m.quad(a,b,c,d,'d1d6c6',METAL);
  m.tri(a,[.079,.004,-.009],d,'648592',METAL);
  m.rod(b,c,.002,.001,gilt,METAL,4);
  m.rod(a,d,.002,.001,ivory,METAL,4);
 });
}

// Petar sets down the quarry mallet. Reuse his other closed fist so the
// hand remains in the same solved position after the hammer is gone.
function siblings(art){
 const updateDoor=oldDoor(art),knife=penknife(art);
 const pair=answer(art,art.actors,zero,art.paint),{petar,mallet}=pair;
 pair.tovin.root.visible=false;petar.scale.setScalar(1.17);
 petar.position.set(.19,.42,-.467);petar.rotation.y=0;
 const head=petar.getObjectByName('Petar · stonecutter');
 const hand=petar.getObjectByName('Stonecutter · chalk').clone();
 hand.name='Petar · right hand';petar.add(hand);mallet.visible=false;
 const sima=resident('baker',art);
 sima.root.scale.setScalar(1.025);sima.root.position.set(-.313,.64,-.337);sima.root.rotation.y=.79;
 sima.root.getObjectByName('The shared loaf').visible=false;
 const grip=sima.arms[1].hand;
 return {petar,sima,rigs:[petar,pair.tovin.root,sima.root],ready:Promise.all([pair.ready,sima.ready]),update(shot,p,t,reduce,act){
  const i=shot.index,raise=i===20?smooth(.045,.414,p):0;
  const cut=i===20?smooth(.612,.821,p):i>20?1:0;
  updateDoor(i,cut);
  const active=i>=14&&i<21;
  petar.visible=sima.root.visible=active;
  knife.visible=i>=16&&active;
  if(!active)return;
  const straight=i===19?smooth(.35,.91,p):i>19?1:0;
  const speak=reduce?0:sin(p*PI)*sin(t*4.21);
  pair.tick(t,reduce,false,0);
  hand.position.copy(mallet.position);hand.rotation.set(.536,.18,-.291);
  head.parent.rotation.x*=1-straight;
  head.rotation.x=mix(head.rotation.x+(i===18?.082*speak:0),.01,straight);
  head.rotation.y=mix(-.688,-.138,straight);
  const lean=i===20?smooth(.0,.11,p):0;
  // Lift clear of his curls before reaching back to the wood. Drive the
  // grip from the point so the arm solver keeps the wrist on the handle.
  const advance=smooth(.55,.94,raise),yaw=mix(.173,.98,advance),reach=.343;
  const x=mix(.013-.082*sin(raise*PI),mix(firstCut,lastCut,cut)-reach*cos(.98),advance);
  const y=mix(1.561,markHeight,smooth(.01,.65,raise))+.046*sin(PI*smooth(.28,1,raise));
  const z=mix(-.173,doorFace+reach*sin(.98),advance);
  animate(sima,t,null,1,{perform(a,pose){
   pose.turn=pose.lean=pose.tilt=pose.x=pose.z=0;pose.y=.62;
   pose.pitch=.031-.131*lean+(i===17||i===19?.083*speak:0);
   pose.look=i<18?-.396:.531;
   if(i>=17){
    const dx=x-a.root.position.x,dz=z-a.root.position.z,theta=a.root.rotation.y,k=a.root.scale.x;
    pose.hand.set((dx*cos(theta)-dz*sin(theta))/k,(y-a.root.position.y)/k-pose.y,(dx*sin(theta)+dz*cos(theta))/k);
   }
  }});
  // The performance turns the chest a little, so the blade takes the grip after it.
  act?.(shot,p,t,reduce,name=>i>=17?'bow':'turn');
  if(i>=17){
   grip.getWorldPosition(knife.position);knife.rotation.set(0,yaw,0);
  }else{
   knife.position.set(.083,1.216,.601);knife.rotation.set(0,-.43,0);
  }
 }};
}
function witnesses(art){
 const mara=soldier('mara',art),sera=resident('scribe',art),ivo=recruit('archer',art);
 mara.arms[1].hand.name='Mara’s pen hand';
 const company=[[mara,.16,-.392,-.244,'Mara'],[sera,-.76,-.412,.36,'Sera'],[ivo,1.06,-.396,-.456,'Ivo']];
 for(const [a,x,z,yaw,name] of company){
  a.root.name=name;a.root.position.set(x,.42,z);a.root.rotation.y=yaw;
  a.sword.visible=false;if(a.guard)a.guard.visible=false;
 }
 return {mara,sera,ivo,rigs:[mara.root,sera.root,ivo.root],ready:Promise.all([mara.ready,sera.ready,ivo.ready]),update(shot,p,t,reduce,act){
  const i=shot.index;
  for(const [a,x,z,yaw,name] of company){
   const active=i>=3&&i<=7||i>=11&&i<14&&a!==ivo;
   a.root.visible=active;
   if(!active)continue;
   const beat=reduce||name!==shot.speaker?0:sin(PI*p);
   const signing=i===7&&a===mara;
   a.root.position.set(signing?.022:x,.42,signing?-.303:z);
   a.root.rotation.y=signing?0:yaw;
   const body=signing?null:act?.body?.(name,shot,p,t,reduce);
   animate(a,t,null,1,{perform(person,pose){
    body?.(person,pose);
    pose.pitch+=.078*beat*sin(4.01*t)+(i===5||i===7?.227:.014);
    pose.look+=.123*beat*sin(t*1.25);
    if(i===6&&a===ivo)pose.hand.set(.173,.238+.049*beat,.207);
    if(signing){
     const {x,z}=autograph(p),k=person.root.scale.x;
     pose.x=pose.z=pose.turn=pose.tilt=pose.lean=0;pose.y=.62;
     pose.look=.09;pose.pitch=.341;
     pose.hand.set((.05+x+.059*cos(1.13)-.022)/k,(1.331-.42)/k-pose.y,(.15+z-.059*sin(1.13)+.303)/k);
    }
   }});
  }
  if(i>=3&&i<=7||i>=11&&i<14)act?.(shot,p,t,reduce,name=>
   i===7&&name==='Mara'?'bow':i===6&&name==='Ivo'?'reach':'');
 }};
}

export function buildEpilogue(art){
 room(art);
 const table=bench(art),food=winter(art),ledger=hearing(art),wheels=gate(art),map=schoolMap(art);
 const cast=witnesses(art),school=siblings(art);
 fitPanels(art.solids,art.paint);
 let act;
 return {mara:cast.mara,rigs:()=>[...cast.rigs,...school.rigs],ready:Promise.all([cast.ready,school.ready]),
  people:{Mara:cast.mara,Sera:cast.sera,Ivo:cast.ivo,Sima:school.sima},petar:school.petar,
  direct(next){act=next},
  update(shot,p,time,reduce){
  const i=shot.index;
  if(reduce){p=1;time=2.47}
  table.visible=i!==8&&i!==9;
  food.visible=i<3;
  ledger(i,p);wheels(i,p,reduce);map(i,p);
  cast.update(shot,p,time,reduce,act);school.update(shot,p,time,reduce,act);
 }};
}

// The performance, over the staging above.
async function performance(stage){
 const [{perform,clipKey},{epiloguePlan}]=await Promise.all([
  import('../v4/film/perform.mjs'),import('./epilogue.mjs')]);
 const {people,petar}=stage;
 const head=()=>petar.getObjectByName('Petar · stonecutter');
 const director=perform({shots:epiloguePlan().shots,
  cast:Object.entries(people).map(([name,actor])=>({name,actor})),
  anchors:{Petar:()=>head().getWorldPosition(petar.position.clone()).toArray()},
  voice:shot=>shot.clip&&{key:clipKey(shot.clip.url),offset:0}});
 const apply=(shot,p,time,reduce,authored)=>director.apply(shot,p,time,{reduce,authored});
 apply.body=(name,shot,p,time,reduce)=>director.body(name,shot,p,time,{reduce,seated:true});
 return apply;
}

export async function makeEpilogue(canvas,step){
 const art=await makePaint(canvas,courtFinish),{u}=art;
 const dispose=()=>{
  const parts=new Set();
  art.stage.traverse(o=>{
   if(o.geometry)parts.add(o.geometry);
   if(o.material)parts.add(o.material);
   for(const {value} of Object.values(o.material?.uniforms??{}))if(value?.isTexture)parts.add(value);
  });
  for(const part of parts)part.dispose();
  art.gl.dispose();
 };
 try{
  step?.('paint');
  const v4=art.illumination?await import('../v4/diorama/film.mjs'):null;
  const stage=buildEpilogue(art);
  await stage.ready;
  // The common room is indoors: the diorama's figures and lens, no tray.
  v4?.sculpted(art,stage.mara);
  v4?.miniatures(art,stage.rigs());
  v4?.photographed(art);
  if(art.illumination)stage.direct(await performance(stage));
  step?.('cast');
  u.beacon.value=0;u.sea.value=.02;u.tide.value=.05;u.focus.value=.122;
  step?.('effects');
  return {
   resize(w,h,q){art.resize(w,h,q,'high')},
   draw({shot,p,time,view,reduce}){
    u.night.value=shot.index<3?.313:shot.index<=7?.114:.013;
    u.veil.value=shot.index<3?.063:.019;
    stage.update(shot,p,time,reduce);
    art.draw({...view,time,redraw:true});
   },
   dispose
  };
 }catch(error){dispose();throw error}
}
