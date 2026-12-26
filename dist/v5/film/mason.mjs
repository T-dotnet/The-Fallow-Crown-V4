// Petar in the close shots. Each wrist drives its own arm. The body and
// tool share the original quarry rig's origin and the bell's strike point.
import {Vector3} from '../../shrine/vendor/three.module.min.js';
import {PI,TAU,sin,cos,rng,shift,zero,arc,unit,add,sub,mul,cross,lerp,blend,
 smooth,gold,gilt,brass,METAL,STEEL,LEATHER,CLOTH,GLAZE,SKIN,WOOD,ENAMEL} from '../../shrine/forge.mjs';
import {forge,star} from '../../shrine/foreshore-quarry-craft.mjs';
import {petarHead} from '../../shrine/petar.mjs';
import {strand,finishNeck} from '../../shrine/speaker-carving.mjs';
import {hammer,freeHand} from './mason-tools.mjs';

const sides=[-1,1],wine='8a1b19',red='bb301d',vermilion='d74f27',ink='281820',
 saddle='71331b',hide='492020',cord='e7ab65',indigo='102f3c',teal='175665';
const strip=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));

function curls(m){
 // Tighter, irregular locks leave the ears, brow scar and chalk visible.
 // Keep the crown height for the height mark on the schoolroom door.
 const r=rng(843),base=['4b2417','351b17','57291a','613223','3e1f15'];
 const lock=(path,widths,s,light)=>strand(m,path,widths,r.pick(base),light??r.pick(['9c582e','cb7940','824124']),s);
 m.oval([0,.164,-.022],[.097,.099,.094],'331915',GLAZE,26,15,.9);
 m.oval([0,.129,-.054],[.096,.071,.074],'402019',GLAZE,23,11,.81);
 for(const s of sides){
  const at=(x,y,z)=>[x*s,y,z];
  // From the nape up behind the ear.
  for(let i=0;i<8;i++){
   const a=i/7,dx=.095*(1-.79*a*a),z=-.017-.093*a,y=.08+r(-.008,.013)-a*.024;
   lock([at(dx*.84,.192,z+.019),at(dx,.167,z-.01),at(dx+.003,.129,z-.015),at(dx+.001,y+.014,z-.025),
    at(dx-.009,y-.003,z-.012),at(dx-.02,y+.002,z+.001)],
    [.007,.014,.017,.013,.007,.0008],s,i%2?'814124':'a46135');
  }
  for(let i=0;i<5;i++){
   const z=.044-i*.015,dy=r(-.009,.008),x=.091-.011*cos(i*.91);
   lock([at(.074,.203,z),at(x,.175,z+.009),at(x+.006,.151+dy,z-.003),
    at(x+.009,.135+dy,z-.021),at(x-.003,.13+dy,z-.03),at(x-.007,.124+dy,z-.022)],
    [.006,.014,.016,.009,.005,.0004],s);
  }
  // Taper from the curls at the temple into two fine rows of sideburns.
  for(let i=0;i<5;i++){
   const d=i*.0056;
   lock([at(.074,.16,.057-d),at(.083,.136,.047-d),at(.085,.108,.042-d),
    at(.079,.081,.039-d),at(.071,.061,.041-d),at(.062,.042,.049-d)],
    [.008,.011,.009,.007,.006,.0002],s,i===1?'be7551':'8e4828');
  }
  for(let i=0;i<5;i++){
   const x=.065+.003*i,k=i*.006;
   lock([at(x,.077,.063-k),at(x+.005,.062,.054-k),at(x+.003,.038,.049-k),
    at(x-.011,.019,.053-k),at(x-.027,.011,.063-k)], [.003,.01,.009,.008,.001],s);
  }
  // Slim copper hoop at the lobe.
  m.tube(strip(17,t=>at(.096+.006*cos(t*TAU),.065+.012*sin(t*TAU),.002+.008*cos(t*TAU))),.0015,gold,METAL,6);
 }
 // Linen wound against quarry dust, with two narrow woven edges.
 m.lathe([0,0,-.009],[[.149,.095,.105],[.152,.099,.11],[.155,.10,.111],[.168,.101,.112],
  [.175,.099,.11],[.178,.096,.107]],j=>[hide,cord,wine,red,hide][j],CLOTH,40,0,.65,
  (q,a)=>shift(q,0,.008*sin(a+.45)-.004*cos(3*a)),false);
 for(let i=-5;i<=5;i++){
  const t=i*.18;
  m.oval([.101*sin(t),.164+.008*sin(t+.45)-.004*cos(3*t),.113*cos(t)-.009],
   [.0022,.0027,.002],cord,CLOTH,6,3);
 }
 // Angular waves cross one another at the part.
 for(let i=-6;i<=6;i++){
  const a=i/6,x=a*.085,z=.085-.058*a*a;
  const h=.231-.041*a*a+r(-.008,.009),drop=.176+.011*sin(i*1.72)-.021*a*a;
  lock([[x*.65,h-.003,-.037],[x*.86,h+.012,.004],[x+.013,h,z-.04],[x+.015,h-.012,z-.008],
   [x+.008,drop+.012,z+.009],[x-.003,drop,z+.014],[x-.014,drop+.004,z+.008],[x-.01,drop+.011,z+.009]],
   [.005,.014,.019,.018,.014,.009,.005,.0008],Math.sign(i)||1);
  const c=x+.011;
  lock([[c*.6,h+.005,-.054],[c*.6,h+.016,-.026],[c*.71,h+.018,.006],[c,h+.01,z-.046],
   [c+.004,h,z-.019],[c-.003,h-.018,z+.003]],[.003,.009,.011,.008,.004,.0002],1,'bd6536');
 }
 // Small free curls break the straight silhouette of the headband.
 for(let i=0;i<25;i++){
  const a=-1.38+2.76*i/24,x=.099*sin(a),z=.111*cos(a)-.009;
  const h=.173+r(-.002,.036),w=r(.011,.026),k=i%3?-1:1;
  const p=(u,v,d)=>[x+cos(a)*u*w+sin(a)*d,h+w*v,z-sin(a)*u*w+cos(a)*d];
  lock([p(.76*k,1.08,-.021),p(.91*k,.66,-.004),p(.56*k,.09,.006),p(-.12*k,-.22,.011),
   p(-.5*k,-.12,.01),p(-.56*k,.23,.012),p(-.33*k,.29,.014)],
   [.004,.01,.008,.006,.004,.002,.0003],k);
 }
 lock([[.053,.218,.048],[.021,.239,.064],[-.014,.226,.087],[-.033,.202,.101],
  [-.026,.174,.111],[-.011,.166,.11],[-.005,.177,.105],[-.01,.182,.1]],
  [.008,.016,.017,.013,.008,.005,.003,.0003],1,'c78747');
}

function apron(m){
 // Linen across the shoulders. The leather bib tapers into a wide waist
 // and sits clear of the shirt so the shoulder straps have real thickness.
 m.lathe(zero,[[-.067,.14,.123],[.077,.161,.121],[.167,.165,.129],[.231,.194,.143],
  [.294,.215,.148],[.334,.216,.13],[.364,.196,.11],[.39,.154,.082],[.41,.066,.059]],
  (j,i)=>blend('a88665','ecd7ad',.68+.21*cos(i*2.7+j*.55)),CLOTH,40,0,.84,
  (q,a)=>shift(q,.004*sin(6*a),.007*sin(4*a),.003*cos(9*a)));
 m.lathe(zero,[[.341,.091,.087],[.394,.071,.065],[.432,.059,.055],[.475,.056,.053],
  [.493,.047,.046],[.511,.043,.039]],'9d4e2c',SKIN,32,0,.93,
  (q,a)=>shift(q,.003*sin(4*a),0,.003*cos(3*a)));
 // Softly worn, oiled chest leather and a rolled top seam.
 const panel=(x,y)=>[x,y,.162-.091*(x/.212)**2+.006*cos((y-.215)*17)-.002*sin(x*39)];
 for(let j=0;j<14;j++){
  const point=(k,i)=>{
   const u=(k/20-.5)*2,v=i/14;
   return panel(u*(.136-.032*v),.096+v*(.179+.022*u*u));
  };
  for(let i=0;i<20;i++){
   const c=blend('4b211c','974424',.35+.3*sin(i*.27)+.14*cos(i*.46+j*.38)+.12*sin(j*.64));
   m.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c,LEATHER);
  }
 }
 for(const s of sides){
  const at=(x,y,z)=>[s*x,y,z];
  const front=x=>panel(s*x,.275+.022*(x/.104)**2);
  m.tube(strip(10,t=>front(.104*t)),.0067,hide,LEATHER,9);
  m.tube(strip(10,t=>shift(front(.105*t),0,.003,.005)),.0016,'df9b53',CLOTH,5);
  for(let i=0;i<10;i++){
   const p=front(.0104*i);
   m.rod(shift(p,0,-.007,.003),shift(p,s*.006,-.006,.003),.0011,.0011,cord,CLOTH,4,false);
  }
  const seam=strip(16,t=>panel(s*(.136-.033*t),.096+.2*t));
  m.tube(seam,.008,saddle,LEATHER,8);
  m.tube(seam.map(q=>shift(q,0,0,.008)),.0017,rim,CLOTH,6);
  // A leather strap over each shoulder, with a second layer and studs.
  const path=[[.083,.235,.159],[.104,.291,.147],[.136,.349,.117],[.144,.384,.063],
   [.144,.39,.016],[.14,.376,-.068],[.123,.322,-.123],[.084,.111,-.133]];
  for(let i=0;i<path.length-1;i++){
   const q=(j,d)=>at(path[j][0]+d,path[j][1],path[j][2]-d*.36);
   m.quad(q(i,-.021),q(i,.021),q(i+1,.021),q(i+1,-.021),i%2?'56261b':'673220',LEATHER);
  }
  for(const d of [-.02,.02]){
   const edge=path.map(([x,y,z])=>at(x+d,y,z-d*.36));
   m.tube(edge,.004,hide,LEATHER,7);
   m.tube(edge.map(p=>shift(p,0,.002,.003)),.0013,'d3904e',CLOTH,5);
  }
  for(const h of [0,.026]){
   m.oval(at(.092+h*.42,.255+h,.161-h*.42),[.009,.009,.005],gold,METAL,12,6);
   m.oval(at(.092+h*.42,.255+h,.166-h*.42),[.003,.003,.002],gilt,METAL,8,4);
  }
  // Brass dividers cross the scored arc on the chest.
  m.rod(at(.005,.238,.169),at(.044,.144,.165),.006,.0018,gold,METAL,8);
  m.rod(at(.006,.238,.174),at(.031,.177,.173),.0015,.001,gilt,METAL,6);
 }
 m.oval([0,.237,.17],[.012,.011,.006],gold,METAL,12,5);
 m.tube(strip(19,t=>[.078*sin((t-.5)*1.57),.236-.078*cos((t-.5)*1.57),.17]),.0024,cord,METAL,7);
}
const rim='aa5d30';
function neckerchief(m){
 // Overlapping folds of madder-dyed linen. The fastening sits off centre
 // on Petar's left, away from the hammer and the moving jaw.
 const fold=(q,a,i,j)=>{
  const hang=.079*Math.max(0,cos(a))**2.1;
  const drip=hang*(1-j/15)+.011*sin(a+j*.32)+.004*sin(3*a+.9);
  return shift(q,0,-drip,.005*cos(a*3));
 };
 const path=m.lathe(zero,[[.354,.164,.161],[.358,.174,.168],[.362,.179,.172],
  [.369,.175,.174],[.376,.172,.17],[.382,.175,.17],[.39,.167,.157],
  [.397,.161,.148],[.399,.143,.136],[.404,.141,.129],[.411,.118,.112],
  [.419,.102,.098],[.42,.075,.078],[.412,.053,.048]],
  j=>[hide,gold,wine,red,'9d2519','c73b1b',red,'8d1b14','5a1017','d44721',
   'ad2317',wine,'5c1915'][j],CLOTH,48,0,.64,fold,false);
 m.tube([...path[1],path[1][0]],.0018,cord,CLOTH,6);
 const p=[-.109,.336,.15];
 m.rod(shift(p,0,0,-.006),shift(p,0,0,.006),.035,.035,brass,METAL,12);
 m.rod(shift(p,0,0,.006),shift(p,0,0,.008),.03,.028,indigo,ENAMEL,12);
 m.ring(shift(p,0,0,.009),.025,.028,gilt,METAL,24,'xy');
 star(m,shift(p,0,0,.01),.025,gold,gilt,6);
 m.oval(shift(p,0,0,.015),[.009,.009,.006],'349790',ENAMEL,12,6);
}
function belt(m){
 // Indigo sash, worn belt, cast buckle. The punch and narrow chisel sit
 // through the leather loop on his left hip.
 m.lathe(zero,[[-.064,.177,.153],[.035,.166,.149],[.121,.163,.148],[.192,.18,.145]],
  (j,i)=>i<6||i>26?saddle:'593122',LEATHER,32,0,.81);
 m.lathe(zero,[[.018,.181,.164],[.042,.19,.177],[.057,.185,.175],[.062,.184,.174],
   [.07,.186,.176],[.078,.183,.175],[.084,.185,.174],[.087,.184,.175],
   [.098,.185,.174],[.112,.178,.168],[.115,.154,.144]],
  j=>[indigo,teal,'163c54',indigo,'21647a',teal,indigo,'236074',teal,indigo][j],
  CLOTH,40,0,.72,(q,a,i,j)=>shift(q,0,.003*cos(a*3+j*.21)+.004*sin(a)-.005*cos(a)));
 m.lathe(zero,[[-.012,.179,.168],[-.006,.187,.178],[.043,.185,.177],[.051,.174,.165]],
  j=>[rim,'361a16','895027'][j],LEATHER,32,0,.47,(q,a)=>shift(q,0,.011*sin(a)));
 for(const s of sides){
  for(const a of [.36,.52,.68,.84,1,1.16,1.32]){
   m.oval([s*.186*sin(a),.019+.011*sin(s*a),.179*cos(a)],[.0044,.0044,.0044],gold,METAL,8,4);
  }
  m.box([s*.046,.018,.181],[.01,.058,.013],gold,METAL);
  m.box([0,.018+s*.026,.181],[.088,.009,.013],gold,METAL);
  m.box([0,.017+s*.026,.188],[.088,.002,.002],gilt,METAL);
 }
 m.box([.023,.019,.188],[.058,.009,.008],brass,METAL);
 m.oval([0,.019,.19],[.012,.011,.005],gilt,METAL,10,5);
 for(const x of [-.045,.045])for(const y of [-.008,.044])
  m.oval([x,y,.189],[.007,.007,.004],gilt,METAL,9,5);
 for(const i of [0,1]){
  const p=[-.161-i*.026,.014,.101-i*.036],q=shift(p,-.032-i*.018,.137+i*.028,.014);
  m.rod(p,q,.012,.014,i?'90522a':'495467',i?WOOD:STEEL,8);
  m.rod(lerp(p,q,.81),lerp(p,q,.88),.015,.015,brass,METAL,9);
  m.rod(lerp(p,q,.94),q,.016,.018,'94959a',STEEL,8);
 }
 m.oval([-.169,-.008,.101],[.048,.078,.049],hide,LEATHER,16,8,.53);
 m.lathe([-.172,.014,.102],[[-.004,.047],[.004,.055],[.026,.055],[.031,.049]],
  j=>[ink,'784122',rim][j],LEATHER,16,0,.58);
 m.oval([-.177,.028,.156],[.009,.008,.004],gold,METAL,9,5);
}

function shirt(m){
 // Rolled sleeves. Pinched linen folds spiral away from the seam running
 // over the shoulder, and collect above a separate turned cuff.
 const cloth=['ddc394','e1cba5','e4cda9','ddc196','d4b68f','e0c5a1'];
 const wobble=(q,a)=>{
  const t=q[1],f=sin(a*7-t*14)+.49*cos(a*11+t*32);
  return shift(q,.0059*f*sin(a),.007*sin(3*a+t*7),.0059*f*cos(a));
 };
 m.lathe(zero,[[-.064,.019],[-.055,.046],[-.036,.068],[.002,.087],[.041,.095],
  [.072,.09],[.096,.082],[.108,.088],[.131,.079],[.147,.075],[.154,.083],
  [.168,.074],[.185,.071],[.201,.066],[.224,.063],[.236,.051]],
  (j,i)=>blend(cloth[j%6],j>10?'8b6649':'af9061',.19+.13*sin(i*.88-j*.41)),CLOTH,32,0,.87,wobble);
 for(let i=0;i<2;i++){
  const h=.184+i*.024,r=.084-i*.005;
  m.lathe(zero,[[h-.014,r-.016],[h-.008,r-.003],[h,r],[h+.017,r-.005],[h+.019,r-.011]],
   j=>['9d7044','cdb082','e6cea2','735040'][j],CLOTH,30,0,.78,
   (q,a)=>shift(q,0,.007*sin(a*3+i)+.007*cos(a+i),.003*cos(a*8)));
 }
 m.lathe(zero,[[.221,.071],[.224,.074],[.233,.073],[.236,.064]],
  j=>[brass,wine,saddle][j],CLOTH,32,0,.5,(q,a)=>shift(q,0,.005*sin(a*3+1)+.004*cos(a+1)));
}
function bracer(m,sign){
 // Taper from the elbow through the flexor to the narrow wrist. A wash
 // of warm ochre follows the rolled sleeve and the tendon behind the cuff.
 m.lathe(zero,[[-.048,.021],[-.034,.043],[-.014,.052],[.004,.057],[.022,.059],[.034,.061],
  [.053,.063],[.065,.062],[.073,.061],[.085,.057],[.094,.055],[.115,.052],[.14,.047],
  [.165,.043],[.192,.035],[.222,.031],[.231,.029]],'be714b',SKIN,36,0,.89,
  (q,a)=>shift(q,.005*sin(2*a+q[1]*14),0,.005*sin(3*a+q[1]*6)));
 for(let i=0;i<m.pos.length;i+=3){
  const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2];
  const warm=.38+.21*sin(x*58+z*38+y*21)+.17*cos(x*30-y*38)+.08*cos(65*z+24*y);
  const lit=.69*smooth(-.015,.043,y)*(1-smooth(.067,.098,y))+.1;
  const tint=blend('6a291c','e7a165',Math.min(1,.26*warm+.84*lit+.077*sin(134*x-81*y+123*z)));
  for(let k=0;k<3;k++)m.tone[i+k]=tint[k];
 }
 // The striking arm has a linen binding below the bracer. Chalk and
 // leather stain the raised edges of the folds.
 if(sign>0)for(let i=0;i<5;i++){
  const y=.017+i*.0184,r=.065-.0036*cos(i*1.35);
  m.lathe(zero,[[y-.011,r-.006],[y-.008,r+.001],[y+.008,r+.001],[y+.012,r-.004]],
   j=>j===1?i%2?'cfaf80':'dabf93':j===0?'805436':'aa7749',CLOTH,28,0,.67,
   (q,a)=>shift(q,.002*cos(3*a),.008*sin(a+i*.59)+.003*cos(a*3+i),.002*sin(4*a)));
 }
 m.lathe(zero,[[.091,.06],[.102,.067],[.119,.061],[.164,.052],[.192,.043],[.203,.041],[.208,.037]],
  (j,i)=>[ink,hide,i%3?'552b1d':'62301c',saddle,hide,ink][j],LEATHER,22,0,.8);
 for(const [h,r] of [[.105,.067],[.168,.052],[.194,.045]]){
  m.lathe(zero,[[h-.006,r-.002],[h-.004,r+.001],[h+.003,r+.001],[h+.006,r-.003]],
   j=>[brass,j===1&&h>.18?rim:gold,hide][j],METAL,22,0,.51);
 }
 for(let i=0;i<8;i++){
  const a=i/8*TAU;
  m.tube([arc(zero,a,.063,.116),arc(zero,a+.23,.057,.142),arc(zero,a,.053,.161)],.0014,rim,LEATHER,5);
  m.oval(arc(zero,a,.061,.126),[.004,.005,.004],gold,METAL,7,4);
 }
 if(sign>0){
  m.tube(strip(32,t=>arc(zero,TAU*t,.045,.184+.002*sin(6*TAU*t))),.005,red,CLOTH,6);
  for(let i=0;i<7;i++){
   const a=TAU*i/7;
   m.oval(arc(zero,a,.045,.184),[.007,.008,.008],i>2?vermilion:cord,CLOTH,8,5,.79);
  }
 }
}
function arm(parent,paint,sign){
 const sleeve=forge(parent,paint,'Work shirt',shirt);
 const arm=forge(parent,paint,'Seven knots',m=>bracer(m,sign));
 const down=new Vector3(0,-1,0),aim=new Vector3();
 const bone=(mesh,a,b,rest)=>{
  aim.set(...sub(b,a));mesh.position.set(...a);
  mesh.scale.y=aim.length()/rest;
  mesh.quaternion.setFromUnitVectors(down,aim.normalize());
  mesh.rotateX(PI);
 };
 return (start,end)=>{
  const delta=sub(end,start),u=unit(delta),distance=Math.hypot(...delta);
  const a=.235,b=.218,k=(distance*distance+a*a-b*b)/(2*distance);
  const side=unit(cross(cross(u,[sign*.62,-1,-.28]),u));
  const joint=add(lerp(start,end,Math.min(.55,k/distance)),mul(side,Math.sqrt(Math.max(0,a*a-k*k))));
  bone(sleeve,start,joint,a);
  bone(arm,joint,end,b);
 };
}

// The cue is at 46.2% of the stroke. Swing from the elbow, accelerating
// the head through its arc right up to the sound. At contact the steel
// face (local z=.153) meets the top left corner of the bronze rim.
function blow(mallet,body,head,t){
 const age=Math.max(0,t-.462);
 const raised=smooth(.018,.24,t),forward=smooth(.218,.462,t);
 const down=Math.max(0,Math.min(1,(t-.209)/.253));
 const follow=down*down*(1.23-.23*down);
 const recoil=(1-Math.exp(-12*age))*Math.exp(-5.4*age);
 const hold=1-smooth(.534,.915,t);
 const up=raised*(1-forward)*hold,reach=forward*hold;
 body.rotation.y-=.088*reach;
 // Keep the rim in sight as his shoulders drop, with a brief tuck
 // against the sound. Give his temple room on the backswing.
 head.rotation.x=-body.rotation.x-.083+.074*pulse(t,.41,.474,.49,.59);
 head.rotation.y=-body.rotation.y-.187-.061*up;
 mallet.position.set(.066+.046*up-.048*reach,.814+.218*up+.1093*reach+.03*recoil*hold,
  .217-.041*up+.3193*reach-.071*recoil*hold);
 mallet.rotation.set(.472+hold*(-.91*raised+1.238*follow-.191*recoil),0,0,'XYZ');
}

export function stonecutter(petar,paint,school=false){
 const body=forge(petar,paint,'Mason · apron',m=>{apron(m);belt(m);neckerchief(m)},[0,.517,0]);
 finishNeck(body,'petar',.449);
 const head=petarHead(body,paint,curls);
 const mallet=forge(petar,paint,'Petar · stone hammer',hammer);
 const left=arm(petar,paint,-1),right=arm(petar,paint,1);
 const {palm:fist,flex}=freeHand(petar,paint);
 fist.scale.x=-1;
 // With the mallet put away, give the empty hand its own relaxed grip.
 const bare=school?freeHand(petar,paint):null;
 if(school){bare.palm.name='Petar · right hand';mallet.visible=false}
 const pivot=new Vector3(),wrist=new Vector3(),up=new Vector3(0,1,0),aim=new Vector3();
 const joint=s=>pivot.set(.19*s,.334,0).applyQuaternion(body.quaternion).add(body.position).toArray();
 const handle=()=>wrist.set(.014,-.008,-.053).applyQuaternion(mallet.quaternion).add(mallet.position).toArray();
 return {body,head,mallet,fist,place(t,reduce,strike,line,stroke){
  // In the schoolroom the high curl still meets the pencil mark on the
  // door. The apron and shirt keep their shoulder positions in both sets.
  head.scale.setScalar(school?.915:.878);
  head.position.set(0,school?.461:.431,.03);
  head.rotation.z=0;body.rotation.z=0;
  let open=.14,point=0;
  mallet.rotation.y=0;
  if(school){
   const {shot,p,straight}=line;
   const ask=!reduce&&shot.speaker==='Petar'?pulse(p,.045,.36,.53,.98):0;
   const breath=reduce?0:sin(t*1.711)*(1-straight);
   body.rotation.x*=1-straight;
   fist.position.set(-.252,.527+.009*breath,.13+.033*(1-straight));
   fist.quaternion.setFromUnitVectors(up,aim.set(-.19,-.86,.52).normalize());
   fist.rotateY(-1.35);
   const palm=bare.palm;
   palm.position.set(.248-.149*ask,.516+.011*breath+.201*ask,.127+.11*ask);
   palm.quaternion.setFromUnitVectors(up,aim.set(.14-.67*ask,-.75+.99*ask,.44+.1*ask).normalize());
   palm.rotateY(1.38+.57*ask);
   bare.flex(.23+.53*ask,0);
   open=.19+.06*ask;
  }else if(strike){
   blow(mallet,body,head,reduce?0:stroke);
   fist.rotation.set(1.05,-.56,.74,'YXZ');
   open=.05;
  }else if(line){
   const {plan,shot,p}=line;
   const beat=reduce?0:sin(PI*p);
   const speaking=shot.speaker==='Petar',prelude=plan.filmId==='quarry-prelude';
   const shadow=plan.id==='firebird'&&!plan.ending&&shot.index===1;
   const indicate=shadow||/\b(three|show me|hurry)\b/i.test(shot.line||'');
   const question=shot.line?.endsWith('?');
   const lift=reduce?0:speaking?pulse(p,.035,.275,.61,.955):.11*beat;
   point=indicate&&speaking&&!reduce?pulse(p,.094,.297,.449,.79):0;
   open=.14+lift*(question?.79:.65)-.49*point;
   const look=shadow&&!reduce?pulse(p,.01,.23,.55,.95):0;
   const back=shadow&&!reduce?pulse(p,.44,.72,.83,1):0;
   const breath=reduce?0:sin(t*1.711);
   body.rotation.y+=-.154*lift+.218*back;
   body.rotation.x+=.027*lift-.067*look;
   body.rotation.z=-.048*lift+.013*breath;
   head.rotation.y+=-.056*lift+.226*back+.154;
   head.rotation.x+=-.191*look-.034+.053*back+(speaking?.052*beat*sin(t*4.1):0);
   head.rotation.z=.036*lift-.057*back;
   // The fist clears the sleeve as the hammer settles. In the prelude
   // keep the cord precisely at its insert camera's wrist mark.
   if(!prelude)mallet.position.set(.145+.03*lift,.795+.012*breath-.042*lift,.227+.013*beat);
   mallet.rotation.set(.154+.054*beat,0,-.82-.078*lift+.026*breath,'XYZ');
   mallet.rotateY(-1.06);
   const reach=lift*(shadow?1:.7);
   fist.position.set(-.265-.063*reach,.57+.028*beat+.238*reach+.013*breath,.166+.154*lift-.018*point);
   aim.set(-.24-.24*reach,-.72+.93*lift+.35*point,.72-.074*point);
   fist.quaternion.setFromUnitVectors(up,aim.normalize());
   fist.rotateY(-1.28-.4*lift-1.11*point);
  }else{
   mallet.rotation.z=0;
   fist.position.set(-.248,.537,.168);
   fist.rotation.set(2.07,-.38,1.28,'YXZ');
  }
  flex(open,point);
  left(joint(-1),fist.position.toArray());
  right(joint(1),school?bare.palm.position.toArray():handle());
 }};
}
