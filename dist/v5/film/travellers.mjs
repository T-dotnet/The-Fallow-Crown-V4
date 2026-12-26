// The figures in Mara's recollections. We look over their shoulders towards
// Varda. The same palette and the red travelling scarf connect all six years.
import * as T from '../../shrine/vendor/three.module.min.js';
import {group,lerp,rng,shift,arc,PI,TAU,sin,cos,gold,gilt,brass,ivory,tint,blend,zero} from '../../shrine/forge.mjs';
import {cut} from '../../prologue/lesson-tools.mjs';

const ink='261a21',skin='c37d51',light='e4a877',shadow='813e32',silk='ac281d',wine='72171a',hair='341c1a';
const sides=[-1,1],loop=(n,f)=>Array.from({length:n},(_,i)=>f(i*TAU/n,i));

function bust(head,queen,nurse,mariner,child){
 const grey=nurse||mariner,locks=grey?'bbad95':hair,reddish=grey?'e2d6b2':'7c4428';
 cut(head,m=>{
  // A tapering jaw and cheeks, temples, a separate hairline and occiput.
  const rows=[[-.153,.046,.066,-.058],[-.135,.073,.087,-.045],[-.086,.106,.112,-.02],[-.028,.122,.121,-.013],
   [.013,.126,.131,-.007],[.058,.128,.137,0],[.112,.116,.127,.003],[.15,.091,.089,.01],[.176,.012,.02,.01]];
  let previous;
  for(const [y,w,d,z] of rows){
   const row=loop(24,a=>[sin(a)*w,y,z+d*cos(a)]);
   if(previous)m.join(previous,row,i=>blend(skin,light,.31+.21*sin(i*TAU/24)));
   previous=row;
  }
  m.oval([0,.056,.061],[.143,.153,.141],locks,0,24,13);
  m.oval([0,.104,-.016],[.137,.091,.142],locks,0,20,11);
  m.tube([[0,.028,-.135],[0,-.036,-.159],[0,-.055,-.154]],[.009,.016,.011],light,0,8);
  for(const s of sides){
   const p=(x,y,z)=>[x*s,y,z];
   m.oval(p(.124,-.023,.002),[.016,.034,.019],skin,0,10,6);
   m.oval(p(.128,-.056,.001),[.012,.017,.012],gold,0,10,5);
   m.tube([p(.032,.03,-.136),p(.059,.035,-.127),p(.092,.024,-.1)],[.004,.007,.002],locks,0,6);
   m.tube([p(.029,.002,-.136),p(.056,.006,-.127),p(.082,.004,-.111)],[.003,.005,.002],ink,0,6);
   m.oval(p(.056,0,-.128),[.0056,.006,.0047],ink,0,8,5);
   m.tube([p(.001,-.087,-.141),p(.018,-.085,-.14),p(.035,-.083,-.132)],[.005,.005,.001],wine,0,6);
   for(let j=0;j<7;j++){
    const x=.049+.009*j;
    m.tube([p(.006,.125+j*.008,-.092),p(x,.105+j*.008,-.128+.006*j),
     p(.116+j*.004,.062,-.074+j*.019),p(.125,-.015,.032+j*.007),p(.088,-.092,.116)],
    [.017,.027,.024,.022,.014],j%3?locks:blend(locks,reddish,.6),0,7);
   }
  }
  if(mariner){
   m.tube([[0,-.081,-.087],[0,-.161,-.071],[0,-.251,-.092]],[.105,.087,.036],locks,0,14);
   m.lathe([0,.065,.032],[[0,.174,.195],[.023,.182,.202],[.052,.177,.194],[.106,.15,.163],[.164,.078],[.178,.01]],
    j=>j===1?'f09735':j===0?'632620':'a13017',0,18);
   return;
  }
  const r=rng(10245);
  for(let i=0;i<39;i++){
   const a=-1.61+3.22*i/38;
   const at=(radius,y,f=1)=>[radius*sin(a*f),y,.056+radius*cos(a*f)];
   const path=[at(.057,.178),at(.136,.088),at(.145,.018),at(.126,-.058,.81),at(.096,-.097,.42)];
   const tone=r.pick([locks,locks,locks,tint(reddish,.79),reddish]);
   m.tube(path,[.009,.021,.016,.018,.013],tone,0,6);
  }
  if(nurse){
   m.oval([0,.081,.197],[.119,.104,.108],'c9c0a4',0,18,10);
   m.tube([[-.12,.038,.07],[-.093,.127,.161],[0,.181,.179],[.093,.127,.161],[.12,.038,.07]],.014,'3c706d',0,6);
  }else{
   for(let i=0;i<15;i++){
    const h=-.108-i*.027,d=.219+.068*sin(i*.147),x=.024*cos(i*PI);
    m.oval([x,h,d],[.05-i*.0019,.046,.049-i*.0017],i%2?locks:blend(locks,reddish,.424),0,11,6);
    if(i===3||i===12)m.lathe([0,h,d],[[0,.06-i*.001],[.017,.058-i*.001]],gold,0,10);
   }
   const ribbon=child?gilt:silk;
   for(const s of sides)m.tube([[0,-.442,.292],[s*.04,-.533,.314],[s*.053,-.661,.337]],[.018,.011,.002],ribbon,0,6);
  }
  if(queen){
   m.lathe(zero,[[.08,.157],[.096,.163],[.137,.162],[.147,.17]],i=>i===1?'1d525b':gilt,0,24);
   for(let i=0;i<16;i++){
    const a=i*TAU/16,peak=arc(zero,a,.184,i%2?.21:.277);
    const p=arc(zero,a,.166,.116);
    for(const s of sides)m.rod(arc(zero,a+s*PI/16,.168,.142),peak,.012,.006,gold,0,7);
    m.oval(p,[.015,.019,.015],i%2?gold:wine,0,9,5);
    m.oval(peak,[.013,.013,.013],gilt,0,7,4);
   }
  }
 },.115,.67);
}

function mantle(body,tone,lining,royal,nurse,mariner){
 cut(body,m=>{
  for(const s of sides){
   m.oval([s*.104,.073,-.044],[.094,.079,.174],'362222',0,10,6);
   m.rod([s*.104,.094,0],[s*.09,.73,0],.079,.114,'452725',0,10);
  }
  const n=48;
  const row=(y,w,d,z,fold=0)=>loop(n,(a,i)=>{
   const pleat=fold*(.62*sin(9*a)+.38*cos(14*a));
   return [(w+pleat)*sin(a),y+.005*cos(5*a),z+(d+pleat)*cos(a)];
  });
  const front=mariner?.573:.131,skirt=mariner?.68:1;
  const hem=[[front,.335*skirt,.273*skirt,.048,.029],[front+.021,.338*skirt,.275*skirt,.048,.029],[front+.044,.333*skirt,.272*skirt,.048,.03],
   [front+.089,.329*skirt,.267*skirt,.043,.033],[.701,.221,.167,.012,.019],[.917,.161,.119,0,.006],
   [1.011,.175,.125,-.01,.006],[1.188,.209,.152,-.018,.009],[1.28,.238,.115,0,.005],[1.338,.078,.094,0,0]];
  let prev;
  for(let i=0;i<hem.length;i++){
   const contour=row(...hem[i]);
   if(prev)m.join(prev,contour,j=>i===1||i===3?gold:i===2?lining:tint(nurse?'4a6566':mariner?'5a3824':'593028',.96+.14*cos(j*1.33)));
   prev=contour;
  }
  m.rod([0,1.278,0],[0,1.477,0],.078,.079,skin,0,12);
  m.lathe(zero,[[.939,.185],[.957,.194],[.996,.194],[1.013,.185]],j=>j===1?'4d261b':gold,0,16);
  const length=royal?1.245:nurse?.405:mariner?.263:.76;
  const at=(u,v,raised=0)=>{
   const a=u*1.712,crease=.012*sin(14*u-.4*v)+.009*cos(22*u+v*.71);
   const width=.225+.114*v+.049*sin(v*PI*1.48);
   const z=.067+.187*v+(.139+crease+raised)*cos(a);
   return [width*sin(a)+.062*v*v,1.291-length*v+.069*u*u-.057*v*sin(4*u+1.1),z];
  };
  const nrows=[0,.047,.139,.277,.47,.78,.892,.913,.963,.983,1];
  for(let j=1;j<nrows.length;j++)for(let i=0;i<n;i++){
   const u=i*2/n-1,v=nrows[j-1],next=nrows[j],f=2/n;
   m.quad(at(u,v),at(u+f,v),at(u+f,next),at(u,next),j===7||j===9||i===0||i===n-1?gold:j===8?lining:tint(tone,.875+.121*cos(i*.82)));
   if(j===8&&i%2===0)m.oval(at(u+.018,.937,.006),[.007,.012,.006],gilt,0,6,3);
  }
  m.lathe([0,1.207,0],[[0,.123],[.044,.222],[.077,.235],[.111,.202],[.148,.127]],j=>j===1?lining:tone,0,24);
  for(let j=0;j<3;j++){
   const p=loop(29,a=>arc([0,1.292+.02*j,0],a,.232-j*.019,.024*sin(2*a+j*.52)));
   m.tube(p,.016,j===1?lining:tone,0,7,true);
  }
 },.095,.736);
}

export function traveller(scene,id,pos,yaw=0,size=1){
 const queen=id==='vesna',nurse=id==='ana',mariner=id==='boatman',child=id==='child';
 const cloak=queen?'164d62':nurse?'dbceab':mariner?'985622':silk;
 const lining=queen?'8e682c':nurse?'225d62':mariner?'411d12':wine;
 const root=group(scene,pos),body=group(root),head=group(body,[0,1.489,-.034]);
 root.name=id;root.rotation.y=yaw;root.scale.setScalar(size);
 mantle(body,cloak,lining,queen,nurse,mariner);bust(head,queen,nurse,mariner,child);
 if(child)head.scale.setScalar(1.069);
 const arms=sides.map(s=>{
  const pivot=group(body,[s*.205,1.232,0]),elbow=group(pivot,[0,-.312,0]);
  elbow.name=s===1?'Right elbow':'Left elbow';
  cut(pivot,m=>{
   m.oval([0,-.038,0],[.1,.116,.099],cloak,0,12,7);
   m.lathe(zero,[[-.322,.073],[-.3,.079],[-.276,.081],[-.256,.071],[-.173,.081],[-.057,.094]],
    j=>j===1?gold:j===2?lining:queen?cloak:ivory,0,13);
  },.09,.63);
  cut(elbow,m=>{
   m.oval(zero,[.075,.07,.071],queen?cloak:ivory,0,12,6);
   m.lathe(zero,[[-.282,.044],[-.261,.052],[-.23,.051],[-.217,.057],[-.189,.057],[-.182,.066],[-.031,.077]],
    j=>j===0||j===2?gold:j===1||j===3?lining:queen?cloak:ivory,0,12);
   m.oval([0,-.311,0],[.038,.055,.052],skin,0,11,6);
   for(let j=0;j<4;j++){
    const z=(j-1.5)*.02;
    m.tube([[0,-.331,z],[-.012*s,-.371,z],[-.026*s,-.393+.005*Math.abs(j-1),z]],[.014,.013,.009],light,0,6);
   }
   m.tube([[0,-.293,-.039],[-.024*s,-.321,-.061],[-.037*s,-.349,-.052]],[.019,.016,.009],skin,0,7);
  },.05,.711);
  return {s,pivot,elbow};
 });
 // Aim in body coordinates. The elbow swings out of the chest plane, and
 // the forearm reaches the same target even when that plane turns away.
 const down=new T.Vector3(0,-1,0),q=new T.Quaternion();
 const reach=(arm,to)=>{
  const {s,pivot,elbow}=arm,tip=new T.Vector3(...to).sub(pivot.position);
  const d=Math.min(.623,Math.max(.055,tip.length()));tip.normalize();
  const outside=new T.Vector3(.58*s,-1,.284);
  outside.addScaledVector(tip,-outside.dot(tip)).normalize();
  const a=tip.clone().multiplyScalar(d*.5).addScaledVector(outside,Math.sqrt(.312**2-(d*.5)**2));
  const b=tip.clone().multiplyScalar(d).sub(a);
  pivot.quaternion.setFromUnitVectors(down,a.normalize());
  elbow.quaternion.copy(pivot.quaternion).invert().multiply(q.setFromUnitVectors(down,b.normalize()));
 };
 function play(t,{turn=0,nod=0,lean=0,reachLeft,reachRight}={}){
  body.rotation.x=-lean+.009*sin(t*1.726);
  head.rotation.set(-nod+.014*cos(t*1.45),turn+.017*sin(.831*t),.022*sin(.856*t+.71),'YXZ');
  for(const arm of arms){
   const s=arm.s;
   reach(arm,(s===1?reachRight:reachLeft)||[.253*s,.643,-.134+.023*cos(1.2*t+s)]);
  }
 }
 play(0);
 function gripRight(world){
  const target=body.worldToLocal(world.clone());
  reach(arms[1],target.toArray());
  return arms[1].elbow.localToWorld(new T.Vector3(0,-.312,0));
 }
 return {root,body,head,play,gripRight};
}
