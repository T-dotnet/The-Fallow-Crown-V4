// The villagers are carved in the same units as their wares. Each moving
// person is a single draw. Rigid bone ranges keep the chased trim, fingers
// and tools intact, including in the shadow and reflection passes.
import * as T from '../../shrine/vendor/three.module.min.js';
import {Forge,group,add,sub,mul,unit,dot,shift,clamp,smooth,mix,PI,sin,cos,zero,WOOD,CLOTH,METAL,GLOW,GLAZE,SKIN,FUR,BROCADE,LEATHER,gilt,gold,brass,ivory,ink,tint} from '../../shrine/forge.mjs';
import {strut,star} from '../../shrine/road-craft.mjs';
import {carvedFace} from '../../shrine/miniatures.mjs';
import {Rounded,reshape} from './rounded.mjs';

const both=[-1,1],wine='951e17',deep='143d55',shoe='502b24',dark='321b1c';
const face='d9905d',linen='f6d69d';
const down=new T.Vector3(0,-1,0);
// Grown proportions, matching the company: long legs and forearms under a
// small head. The leg is thigh plus shin; HIP keeps a slight bend in it.
export const HIP=.505,THIGH=.235,SHIN=.236,PELVIS=.062;
const UPPER=.182,FORE=.19,HEAD=.8,NECK=.372,SHOULDER=.135;
const vector=p=>new T.Vector3(...p);
const rotation=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const rotate=(q,v)=>vector(v).applyQuaternion(q).toArray();
const offset=(p,q,v)=>add(p,rotate(q,v));

// The two lengths fix the circle of possible middle joints. The pole picks
// an elbow behind the wrist or a knee in front of the ankle.
export function hinge(a,b,pole,upper,lower){
 const d=sub(b,a),axis=unit(d),span=clamp(Math.hypot(...d),Math.abs(upper-lower)+.0001,upper+lower-.0001);
 const reach=.5*(span+(upper*upper-lower*lower)/span);
 const side=unit(sub(pole,mul(axis,dot(axis,pole))));
 return add(add(a,mul(axis,reach)),mul(side,Math.sqrt(Math.max(0,upper*upper-reach*reach))));
}

// One support foot stays fixed on a board while the other clears the
// ground. At the ends of the bridge both feet come together before a turn.
export function crossing(t,[west,east,z,height],size=1){
 const n=Math.max(4,2*Math.ceil((east-west)/(.39*size))),pace=.431,wait=1.417;
 const walking=(n+1)*pace,part=walking+wait;
 const time=((t%(2*part))+2*part)%(2*part),back=time>=part;
 const elapsed=time%part,k=Math.min(n+1,elapsed/pace),j=Math.floor(k),f=k-j;
 const way=back?-1:1,where=i=>i<=0?(back?east:west):i>=n?(back?west:east):mix(west,east,back?1-i/n:i/n);
 // Start and stop with a half step. At contact the pelvis lies halfway
 // between the two shoes. On the final beat the trailing foot catches up.
 const center=k<1?k*k*.5:k>n?n-(n+1-k)**2*.5:k-.5;
 const x=where(center),y=height(x),turn=smooth(walking+.151,part-.219,elapsed);
 const yaw=way*PI*(.5-turn);
 const feet=both.map((s,i)=>{
  const swing=j<=n&&j%2===i;
  const from=Math.max(0,j-1),to=Math.min(n,j+1);
  const ahead=where(swing?mix(from,to,smooth(0,1,f)):Math.min(n,j));
  return [s*.058,.058+(height(ahead)-y)/size+(swing?.082*sin(PI*f):0),way*(ahead-x)/size];
 });
 // On the steep winter bridge drop a hip to meet the downhill boot.
 // The clearance includes the breathing cycle and avoids straight knees.
 const lift=Math.min(.012*sin(PI*f),...feet.map(([,y,z])=>y+Math.sqrt((THIGH+SHIN-.007)**2-z*z)-HIP));
 return {base:[x,y,z],yaw,feet,swing:j<=n?sin(PI*k):0,lift};
}

function carving(art,parent,name){
 const root=group(parent),wood=new Rounded(),pieces={};
 root.name=name;
 const transform=new T.Matrix4(),scale=new T.Vector3(1,1,1);
 let rest,normal,mesh,attributes;
 function part(label,draw){
  const first=wood.pos.length;
  draw(wood);pieces[label]=[first,wood.pos.length];
 }
 function bake(){
  mesh=wood.bake(root,art.paint);
  mesh.name=name+' · articulated carving';
  attributes=mesh.geometry.attributes;
  rest=attributes.position.array.slice();normal=attributes.normal.array.slice();
  attributes.position.setUsage(T.DynamicDrawUsage);attributes.normal.setUsage(T.DynamicDrawUsage);
  // A hand can lift a staff well above the initial rest-space bounds.
  mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.57,0),1.96);
  for(const key of ['pos','norm','uv','tone','tags'])wood[key]=[];
 }
 function pose(label,p,q,stretch=1){
  const [start,end]=pieces[label];
  transform.compose(vector(p),q,scale.set(1,stretch,1));
  const m=transform.elements,P=attributes.position.array,N=attributes.normal.array;
  for(let i=start;i<end;i+=3){
   const x=rest[i],y=rest[i+1],z=rest[i+2];
   P[i]=m[0]*x+m[4]*y+m[8]*z+m[12];
   P[i+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
   P[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
   const u=normal[i],v=normal[i+1]/(stretch*stretch),w=normal[i+2];
   N[i]=m[0]*u+m[4]*v+m[8]*w;
   N[i+1]=m[1]*u+m[5]*v+m[9]*w;
   N[i+2]=m[2]*u+m[6]*v+m[10]*w;
  }
 }
 function bone(label,a,b,length){
  const delta=vector(sub(b,a)),ratio=delta.length()/length;
  pose(label,a,new T.Quaternion().setFromUnitVectors(down,delta.normalize()),ratio);
 }
 function flush(){
  attributes.position.needsUpdate=attributes.normal.needsUpdate=true;
 }
 return {root,part,bake,pose,bone,flush};
}

function features(m,{skin,hair,hat,wrap,trim}){
 carvedFace(m,zero,[.088,.097,.092],skin,hair);
 if(hat==='scarf'||hat==='veil'){
  m.lathe(zero,[[-.158,.122,.073,0,-.078],[-.069,.103,.072,0,-.051],
   [.019,.105,.094,0,-.019],[.081,.099,.105],[.113,.059,.078,0,-.008],[.119,.014,.028]],wrap,CLOTH,14);
  for(const s of both){
   const edge=[[0,.068,.096],[s*.07,.039,.079],[s*.091,-.025,.054],[s*.074,-.105,.072],[s*.041,-.165,.112]];
   for(let i=0;i<edge.length-1;i++){
    const a=edge[i],b=edge[i+1];
    const fold=(p,j)=>shift(p,s*(j===4?.044:.038),.011,-.074);
    const hem=fold(a,i),next=fold(b,i+1);
    const inset=p=>shift(p,s*.012,.003,-.018);
    m.quad(a,b,inset(b),inset(a),wrap,CLOTH);
    m.quad(inset(a),inset(b),next,hem,tint(wrap,.73),CLOTH);
    strut(m,a,b,.006,trim,METAL,4);
   }
   m.oval([s*.081,-.046,.072],[.009,.016,.008],gilt,METAL,4,3);
  }
  if(hat==='veil'){
   m.panel([[-.099,.044,.069],[.099,.044,.069],[.081,.103,.021],[0,.168,.006],[-.081,.103,.021]],wine,BROCADE,.024);
   star(m,[0,.106,.064],.034,gilt,6);
  }
 }else{
  m.oval([0,.021,-.043],[.099,.104,.09],hair,FUR,8,4);
  for(const s of both)m.oval([s*.082,-.007,.01],[.018,.042,.029],hair,FUR,6,3);
  if(hat!=='youth'){
   m.lathe(zero,[[-.141,.014,.023,0,.058],[-.099,.058,.053,0,.042],
    [-.064,.075,.047,0,.043],[-.037,.067,.028,0,.038]],hair,FUR,8);
   for(const s of both){
    m.tube([[0,-.033,.095],[s*.032,-.042,.098],[s*.056,-.065,.079],[s*.051,-.094,.063]],
     [.009,.015,.017,.002],hair,FUR,6);
    m.tube([[s*.032,-.067,.09],[s*.027,-.097,.096],[s*.008,-.138,.082]],
     [.009,.012,.002],tint(hair,1.32),FUR,5);
   }
  }
  const crown=m.lathe(zero,[[.045,.103,.109],[.088,.11,.108],[.133,.075,.076,-.015],[.14,.017,.041,-.027]],wrap,CLOTH,14);
  for(const i of [0,4,7,10])m.tube(crown.slice(1).map(row=>row[i]),.003,trim,METAL,4);
  m.lathe(zero,[[.034,.106],[.041,.115],[.073,.115],[.08,.105]],hat==='fur'?dark:tint(wrap,.68),hat==='fur'?FUR:CLOTH,14,0,.48,null,false);
  m.lathe(zero,[[.074,.115],[.083,.113]],trim,METAL,14,0,0,null,false);
  star(m,[0,.056,.117],.019,gilt,8);
 }
}
function coat(m,{color,trim,hat,wrap,apron}){
 const long=hat==='veil'||hat==='scarf',hem=long?-.26:-.151;
 m.lathe(zero,[[hem,.187,.158],[hem+.021,.181,.159],[-.05,.136,.116],[.062,.115,.1],
  [.218,.146,.119],[.276,.166,.089],[.327,.083,.073]],(j,i)=>j===0?trim:i%4===0?tint(color,.89):color,BROCADE,12,0,.29,
  ([x,y,z],a,i,j)=>[x,y,z+(j<=2?.008*sin(a*6+.51):0)]);
 for(const s of both){
  const folded=[s*.122,.289,.066],tip=[0,.194,.124];
  m.tri(folded,[0,.317,.082],tip,wrap,CLOTH);
  strut(m,folded,tip,.01,trim,METAL,4);
  if(!apron)strut(m,[.018*s,.182,.121],[.022*s,hem+.026,.164],.0055,trim,METAL,4);
 }
 if(apron){
  m.panel([[-.102,hem+.039,.155],[.102,hem+.039,.155],[.109,.052,.098],[-.109,.052,.098]],apron,CLOTH,.008);
  for(const y of [.054,.077])m.box([0,hem+y,.164],[.208,.009,.009],color,CLOTH);
 }
 m.lathe(zero,[[.027,.124,.111],[.038,.129,.114],[.067,.129,.114],[.077,.118,.108]],j=>j===1?shoe:trim,LEATHER,10,0,0,null,false);
 m.box([0,.055,.121],[.067,.048,.025],gold,METAL);
 m.rod([0,.2,.125],[0,.2,.136],.023,.022,gilt,METAL,8);
 m.rod([0,.2,.136],[0,.2,.143],.017,.013,deep,GLAZE,8);
 star(m,[0,.2,.144],.011,ivory,6);
 m.rod([0,.318,0],[0,.39,0],.061,.055,face,SKIN,7);
}
function sleeves(m,{color,trim,skin},lower,side){
 const h=lower?.165:.177;
 m.lathe(zero,lower?[[-h,.034],[-h+.012,.05],[-h+.047,.054],[-.07,.05],[0,.06]]:
  [[-h-.021,.063],[-h+.021,.063],[-.043,.079],[.014,.077],[.042,.042]],
  (j,i)=>lower&&j===1?trim:i%4===0?tint(color,.87):color,CLOTH,8,0,.26);
 if(lower){
  m.oval([0,-h-.008,0],[.036,.039,.033],skin,SKIN,8,4);
  m.rod([-.022*side,-h+.002,.011],[-.027*side,-h-.023,.026],.015,.011,skin,SKIN,6);
 }
}
function basket(m,loaf){
 m.lathe(zero,[[-.055,.128,.097],[.052,.17,.13],[.066,.168,.13],[.061,.149,.111]],
  (j,i)=>j===1?gilt:i%2?'ab6927':'774020',WOOD,14);
 for(let i=-1;i<=1;i++){
  const p=[i*.074,.07+(i?0:.03),0];
  m.oval(p,[.062,.067,loaf?.108:.062],loaf?'e89836':i?'bd2319':'ffb928',loaf?WOOD:GLAZE,7,4);
  if(loaf)for(const d of [-.04,.04])strut(m,shift(p,-.043,.05,d),shift(p,.033,.062,d+.021),.007,linen,CLOTH,4);
 }
}
function tool(m,task){
 switch(task){
  case 'carry':case 'loaf':basket(m,task==='loaf');break;
  case 'hammer':
   strut(m,[0,0,-.042],[0,0,.266],.014,'84482e',WOOD);
   m.box([0,0,.244],[.074,.136,.073],'4d4a50',METAL);
   m.box([0,.021,.244],[.08,.029,.081],gold,METAL);break;
  case 'star':
   strut(m,[0,-.477,0],[0,.712,0],.017,brass,WOOD);
   star(m,[0,.715,.013],.195,gilt,8);
   m.rod([0,.715,.018],[0,.715,.034],.062,.068,'ffc05b',GLOW,10);break;
  case 'candle':
   m.rod([0,-.063,0],[0,.154,0],.021,.021,linen,CLOTH,7);
   m.rod([0,.107,0],[0,.116,0],.056,.058,gold,METAL,8);
   m.oval([0,.194,0],[.019,.046,.017],'ffc74d',GLOW,6,4);break;
  case 'oar':
   strut(m,[-.197,0,0],[1.226,0,0],.018,'af7237',WOOD,7);
   m.rod([1.101,0,0],[1.184,0,0],.031,.037,gilt,METAL,8);
   m.oval([1.31,0,0],[.197,.016,.063],'a84b28',WOOD,8,4);break;
  case 'trade':
   m.lathe(zero,[[-.039,.044],[.033,.061],[.075,.026],[.099,.034],[.122,.027]],
    j=>j===2?gilt:'0d857d',GLAZE,8);break;
  case 'music':
   m.panel([[-.18,-.116,0],[.182,-.116,0],[.034,.116,0],[-.034,.116,0]],'bc6529',WOOD,.052,shoe);
   m.rod([0,.006,.003],[0,.006,.011],.043,.043,shoe,WOOD,12);
   strut(m,[0,.035,0],[0,.42,0],.027,shoe,WOOD,4);
   for(const s of [-1,0,1])strut(m,[s*.011,-.072,.022],[s*.008,.418,.023],.0024,gilt,METAL,3);
   m.box([0,.402,.004],[.065,.047,.069],gold,METAL);break;
 }
}

export function villager(art,name,p,opts={}){
 const {parent=art.actors,size=1,angle=0,task='talk',route,phase=0}=opts;
 const clothes={skin:face,hat:'scarf',wrap:ivory,color:deep,trim:gilt,hair:'542b21',...opts};
 const {root,part,bake,pose,bone,flush}=carving(art,parent,name);
 root.scale.setScalar(size);
 part('coat',m=>reshape(m,[.84,.92,.86],t=>coat(t,clothes)));
 part('face',m=>reshape(m,[HEAD,HEAD,HEAD],t=>features(t,clothes)));
 for(const side of both){
  part('thigh'+side,m=>m.rod(zero,[0,-THIGH,0],.05,.036,ink,CLOTH,7));
  part('calf'+side,m=>reshape(m,[.8,SHIN/.207,.8],t=>t.lathe(zero,
   [[-.209,.039],[-.17,.041],[-.066,.056],[-.043,.056],[.012,.046]],j=>j===2?brass:shoe,LEATHER,7)));
  part('sole'+side,m=>reshape(m,[.84,1,.9],t=>{
   t.lathe(zero,[[-.057,.054,.096,0,.026],[-.04,.061,.099,0,.027],[-.007,.054,.092,0,.029],[.035,.039,.047]],
    j=>j?shoe:dark,LEATHER,8);
  }));
  part('sleeve'+side,m=>reshape(m,[.8,UPPER/.177,.8],t=>sleeves(t,clothes,false)));
  part('cuff'+side,m=>reshape(m,[.82,FORE/.165,.82],t=>sleeves(t,clothes,true,side)));
 }
 const hasTool=!['talk','wave','walk'].includes(task);
 if(hasTool)part('tool',m=>tool(m,task));
 bake();
 let last;
 function tick(clock){
  if(clock===last)return;
  last=clock;
  const t=clock+phase,walk=route&&crossing(t,route,size),stride=walk?.swing||0;
  root.position.set(...(walk?.base||p));root.rotation.y=angle+(walk?.yaw||0);
  const weave=sin(t*1.637),breath=sin(t*2.091),lift=walk?.lift||0;
  const rowing=task==='oar',hit=task==='hammer'?Math.pow(.5-.5*cos(4.5*t),1.71):0;
  const bend=rowing?.17+.157*cos(t*2.5):task==='hammer'?.061+.254*hit:.034+.023*weave;
  const hip=[.013*stride,HIP+lift+.005*breath-.044*hit,0];
  const body=rotation(bend,.081*stride+.049*sin(.92*t),-.023*stride);
  const local=(x,y,z)=>offset(hip,body,[x,y,z]);
  pose('coat',hip,body);
  pose('face',local(0,NECK,.012),rotation(.033+.032*weave+bend*.71,.161*sin(1.11*t)+.104*weave,.029*sin(1.7*t)));
  const hands=both.map(s=>local(s*.151,-.039,.118+s*.102*stride));
  let object=local(0,.111,.24),q=rotation();
  switch(task){
   case 'loaf':case 'carry':
    for(let i=0;i<2;i++)hands[i]=shift(object,both[i]*.139,.004);
    break;
   case 'oar':{
    const pull=t*2.5;
    object=[.018,.58+.039*sin(pull),.239+.081*cos(pull)];
    q=rotation(.12*sin(pull),.48*cos(pull),-.562+.159*sin(pull));
    hands[0]=offset(object,q,[-.139,0,0]);hands[1]=offset(object,q,[.124,0,0]);break;
   }
   case 'star':case 'candle':
    object=local(.105,.142+.012*weave,.193);
    hands[1]=object;hands[0]=shift(object,-.102,-.043);break;
   case 'hammer':
    // The strike still lands where the bench work was laid out.
    object=local(.099,.312-(.188+HIP-.449)*hit,.193+.055*hit);
    q=rotation(-1.41+1.15*hit,0,0);
    hands[1]=object;hands[0]=local(-.072,.069,.267);break;
   case 'trade':
    object=local(.122,.153+.057*weave,.215+.045*weave);
    hands[1]=object;hands[0]=local(-.098,.114+.03*weave,.19);break;
   case 'music':
    object=local(-.079,.126,.184);
    q=rotation(0,0,-1.02);
    hands[0]=shift(object,.017,.047*sin(12*t),.047);
    hands[1]=offset(object,q,[0,.314,.03]);break;
   case 'wave':
    hands[1]=local(.273+.052*sin(t*5),.454+.061*weave,.051);break;
   case 'talk':
    hands[1]=local(.181+.05*sin(2*t),.139+.083*weave,.151+.051*breath);
    hands[0]=local(-.122,.055-.035*weave,.142);break;
  }
  if(hasTool)pose('tool',object,q);
  for(let i=0;i<2;i++){
   const s=both[i],heel=walk?.feet[i]||[s*.068,.058,-s*.035];
   const pelvis=shift(hip,s*PELVIS,0,0),knee=hinge(pelvis,heel,[s*.093,0,1],THIGH,SHIN);
   bone('thigh'+s,pelvis,knee,THIGH);bone('calf'+s,knee,heel,SHIN);
   pose('sole'+s,heel,rotation(0,s*.081));
   const shoulder=local(SHOULDER*s,.232,0);
   const elbow=hinge(shoulder,hands[i],[s*.429,-1,-.76],UPPER,FORE);
   bone('sleeve'+s,shoulder,elbow,UPPER);bone('cuff'+s,elbow,hands[i],FORE);
  }
  flush();
 }
 tick(2.36);
 return {root,tick,task,name};
}
