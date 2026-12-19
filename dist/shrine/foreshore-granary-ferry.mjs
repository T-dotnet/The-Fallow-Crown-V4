// The seed crews work at both jetties. Their sacks have the red seam
// from the winter scales. Each ferry answers its own rescue square.
import {Forge,PI,TAU,sin,cos,abs,smooth,shift,arc,lerp,zero,rng,tint,group,METAL,GLOW,WOOD,
 GLAZE,CLOTH,SKIN} from './forge.mjs';
import {local,stamp,star,strut,cord,lantern,oak,crown} from './road-craft.mjs';
import {both,bronze,saffron,leaf,wine,navy,ink,limestone,shale,row,wheel,disk,sheaf} from './foreshore-granary-relief.mjs';

const rope='b38248',tan='ae6339',skin='bf7645',iron='37323c',velvet='77212a',canvas='dfc8a4',pitch='42201a';
const hemp=['efbb68','cf8f48','e5aa5a','e7ba77','ce9552','f6c176','deb567'];
function sack(m,r,p,k=1,yaw=0){
 stamp(m,p,yaw,k,s=>{
  const c=r.pick(hemp);
  const wrap=[[-.117,.151,.113],[-.089,.227,.148],[.018,.231,.159],[.102,.202,.136],[.127,.124,.071]];
  s.lathe(zero,wrap,(j,i)=>j===0?tint(c,.73):i===5?tint(c,.909):c,CLOTH,9,.21,.65,(v,a)=>shift(v,.024*cos(3*a),.008*sin(3*a)));
  for(const d of both){
   const b=[d*.119,0,.001];
   s.tube(row(9,t=>shift(b,0,.132*cos(t*TAU),.144*sin(t*TAU))),.009,rope,WOOD,3);
  }
  strut(s,[-.111,.131,0],[.112,.131,0],.007,wine,CLOTH,4);
  crown(s,[0,-.013,.16],.113,wine,CLOTH);
 });
}
function post(m,r,p,h=1.24,w=.091){
 const [x,y,z]=p,o=[x,-.131,z];
 m.lathe(o,[[0,w],[h*.76,w*.931],[h*.893,w*1.065],[h*.972,w],[h,.932*w]],
  (j,i)=>j===2?'452a22':i%3?r.pick(oak):'633728',WOOD,7,0,.132);
 for(let i=0;i<3;i++)m.rod(shift(o,0,h*.867-i*.026),shift(o,0,h*.848-i*.026),w*1.126,w*1.127,i===1?bronze:rope,METAL,8,false);
 m.rod(shift(o,0,h),shift(o,0,h+.016),w*1.013,w*.969,'bd7939',WOOD,8);
}
function barrel(m,r,p,w=.214){
 const y=w*2.7;
 m.lathe(p,[[0,w*.914],[.17*y,w],[.5*y,1.08*w],[.867*y,w],[y,w*.914]],
  (j,i)=>i%2?'77432d':'8a5132',WOOD,11,0,.26);
 for(const d of [.078,.665,.915]){
  const a=shift(p,0,d*y);
  m.rod(a,shift(a,0,.043),w*1.061,w*1.062,d<.74?iron:bronze,METAL,11,false);
 }
}
function hull(m,r){
 const P=(u,y,v)=>[v*(.708-.218*u*u-.413*u**6),y+.207*u**4,u*1.989];
 const strips=[[-.193,.504],[-.077,.83],[.042,.903],[.157,.946],[.282,1.01],[.399,1.042],[.448,1.089],[.502,1.069],[.508,.937],[.162,.866]];
 for(const d of both){
  const paths=strips.map(([y,w])=>row(20,t=>P(t*2-1,y,w*d)));
  for(let i=0;i<strips.length-1;i++){
   const c=[pitch,'513025','623321','7a3d28','975337','552719',bronze,'d6a168','764328'][i];
   m.join(paths[i],paths[i+1],()=>tint(c,r(.89,1.087)),i===6?METAL:WOOD,false);
  }
  for(const k of [3,5,7])m.tube(paths[k],.019,k===7?'e2ac68':pitch,WOOD,4);
  for(let j=0;j<9;j++){
   const u=1.78*j/8-.89;
   strut(m,P(u,.012,d*.969),P(u,.451,d*1.051),.033,'6f4129',WOOD,5);
   m.rod(P(u,.327,d*1.03),P(u,.327,d*1.14),.026,.018,bronze,METAL,5);
  }
  strut(m,P(d,-.159,0),P(d,.592,0),.091,pitch,WOOD,7);
  m.rod(P(d,.547,0),P(d,.61,0),.117,.069,saffron,METAL,8);
 }
 for(let i=-6;i<=6;i++){
  const u=i*.143;
  m.box(P(u,.201,0),[P(u,0,1.728)[0],.067,.282],r.pick(oak),WOOD);
  if(i===-4||i===4)m.box(P(u,.395,0),[1.141,.089,.148],'9b5b39',WOOD);
 }
 for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
  const p=[i*.397,.357,j*.337];
  sack(m,r,p,.889,r(-.162,.162));
  if(abs(i)+abs(j)<3)sack(m,r,shift(p,.018,.213,.019),.867,r(-.134,.136));
 }
 for(const s of both){
  const u=.187*s;
  m.tube([P(u,.447,-1.03),P(u,.531,-.979),P(u,.68,-.743),P(u,.721,0),P(u,.68,.743),P(u,.492,.984),P(u,.421,1.026)],.012,rope,WOOD,4);
 }
 lantern(m,[0,.786,1.974],.582);
}
function porter(art,r,root,p,yaw,k,style){
 const frame=group(root,p);frame.rotation.y=yaw;frame.scale.setScalar(k);
 const legs=new Forge(),coat=new Forge(),body=group(frame,[0,.377,.01]);
 const cloth=[canvas,'286071','c49159','ddd1b9','a53c24'][style%5],cap=style%2?'cb702a':'802323';
 const carrying=style===0||style===2||style===3;
 for(const d of both){
  const P=(x,y,z)=>[d*x,y,z];
  const hip=P(.063,.381,0),knee=P(.085,.225,.043+.057*d),boot=P(.097,.068,-.011+.081*d);
  legs.rod(hip,knee,.064,.057,navy,CLOTH,7);
  legs.rod(knee,boot,.049,.043,'442720',WOOD,7);
  legs.oval(shift(boot,0,-.018,.02),[.053,.047,.097],pitch,WOOD,6,3,.44);
  const shoulder=P(.117,.211,0),elbow=P(.183,.114,.068),hand=carrying?P(.179,.083,.194):P(.085,.168,.184+.092*d);
  coat.rod(shoulder,elbow,.066,.059,cloth,CLOTH,7);
  coat.rod(elbow,hand,.041,.028,skin,SKIN,7);
  coat.oval(hand,[.038,.033,.039],tan,SKIN,6,3);
  strut(coat,shift(elbow,0,.023),shift(elbow,0,-.008),.062,'f5ddaa',CLOTH,6);
 }
 coat.lathe(zero,[[-.053,.106,.086],[.043,.093,.069],[.181,.134,.101],[.234,.137,.089],[.269,.063,.061]],cloth,CLOTH,9,0,.381);
 coat.lathe(zero,[[.024,.113,.091],[.058,.113,.09]],'703629',WOOD,8);
 coat.rod([0,.239,0],[0,.307,.022],.049,.047,tan,SKIN,6);
 coat.oval([0,.343,.049],[.074,.095,.082],skin,SKIN,9,5,.618);
 coat.oval([0,.369,.013],[.084,.089,.079],'3d241d',GLAZE,8,4,.558);
 coat.lathe([0,.391,.023],[[-.021,.091,.092],[.02,.089,.094],[.051,.059,.069],[.061,.026,.034]],j=>j?cap:rope,CLOTH,9,0,.46);
 coat.rod([0,.337,.109],[0,.319,.142],.017,.009,skin,SKIN,6);
 for(const d of both)strut(coat,[d*.014,.35,.125],[d*.053,.348,.112],.006,pitch,GLAZE,4);
 if(carrying)sack(coat,r,[0,.146,.204],.844,.164);
 else{
  // Both oars are keyed to the rower's shoulders.
  const a=[-.111,.184,.131],b=[.834,-.723,1.253];
  strut(coat,a,b,.018,'a06136',WOOD,6);
  coat.rod(lerp(a,b,.733),b,.043,.082,'75402a',WOOD,6);
 }
 legs.bake(frame,art.paint).name='Ferry crew';
 coat.bake(body,art.paint).name=carrying?'Gleaner carrying seed grain':'Oarsman';
 return body;
}
function ferry(art,parent,r,side,id){
 const frame=group(parent),vessel=new Forge(),k=side<0?1:.817;
 hull(vessel,r);
 frame.scale.setScalar(k);
 vessel.bake(frame,art.paint).name='Reedmarket grain ferry';
 const hand=porter(art,r,frame,[0,.239,-1.226],side<0?1.049:-1.162,1.139,2);
 const oar=porter(art,r,frame,[0,.226,1.266],side<0?2.379: .137,1.161,1);
 return (t,_view,state)=>{
  const progress=state.action==='interact'&&state.targets?.includes(id)?smooth(.081,1,state.progress||0):state.done?.includes(id)?1:0;
  const phase=t*1.942+side*.69;
  const x=side<0?-8.575:8.274,z=side<0?3.29:4.586;
  frame.position.set(x+side*(progress*.768+.062*cos(phase*.616)),.091+.074*sin(phase),z+progress*1.624+.092*cos(phase*.773));
  frame.rotation.set(.041*sin(phase*.865),side*(.351+.18*progress)+.036*sin(phase*.587),.037*sin(phase*1.639));
  hand.rotation.set(.256+.236*sin(t*2.031+side*.817),.56*sin(t*1.919),.033*cos(t));
  oar.rotation.set(.176+.334*sin(t*2.254),.174*cos(t*2.254),.169*sin(t*2.254));
 };
}
function countingHouse(m,shed,r){
 const base=[-7.231,1.194,-2.523];
 const P=local(base),w=.653,d=2.743;
 m.box(P(0,-.694),[2*w,1.378,2*d],'4c4146');
 for(let i=0;i<12;i++){
  const q=P(0,-.071,(i-5.5)*d/6);
  m.box(q,[1.459,.137,.449],r.pick(limestone));
 }
 const ground=m;
 m=shed;
 m.box(P(-.38,.812),[.626,1.731,2*d],r.pick(shale));
 const face=-.712;
 // Lantern bays on the river side, bracketed by oak braces.
 for(let i=0;i<5;i++){
  const z=(i-2)*1.051;
  m.box(P(face,.816,z),[.071,.743,.58],i===2?navy:'c1682f',i===2?GLAZE:GLOW);
  for(const d of both){
   m.box(P(face-.047,.823,z+d*.289),[.083,.822,.046],bronze,WOOD);
   strut(m,P(face-.047,.48,z+.111*d),P(face-.047,1.141,z+.111*d),.019,pitch,WOOD);
   strut(m,P(face-.049,.444,z+.248*d),P(face-.049,1.253,z-.244*d),.019,pitch,WOOD);
  }
  for(const v of [.407,.807,1.237])m.box(P(face-.064,v,z),[.071,.061,.649],v===.407?bronze:pitch,WOOD);
 }
 for(let i=0;i<=5;i++){
  const z=(i-2.5)*1.044;
  m.box(P(face-.031,.838,z),[.117,1.673,.094],r.pick(oak),WOOD);
  m.box(P(face-.043,1.346,z),[.147,.091,.163],saffron,METAL);
  ground.box(P(face-.025,-.659,z),[.156,1.337,.199],r.pick(shale));
 }
 for(const v of [.161,1.384])m.box(P(face-.092,v),[.115,.114,2*d],r.pick(oak),WOOD);
 for(let i=0;i<3;i++){
  for(let j=0;j<7;j++){
   ground.box(P(face,-.311-.351*i,(j-3)*.769),[.091,.342,.749],r.pick(shale));
  }
 }
 for(let j=0;j<5;j++){
  const f=P(-.043,.92,(j-2)*1.12);
  m.box(f,[.061,.671,.539],j===2?ink:'ffaa48',j===2?GLAZE:GLOW);
  for(const s of both)strut(m,shift(f,.04,-.34,s*.14),shift(f,.04,.34,s*.14),.023,pitch,WOOD);
  m.box(shift(f,.032,-.36),[.139,.083,.591],r.pick(chalk));
 }
 const q=P(-.366,.877,d+.016);
 m.box(q,[.44,.901,.129],'da7342',GLOW);
 for(const k of [-1,0,1]){
  m.box(shift(q,.147*k,0,.076),[.032,.948,.051],pitch,WOOD);
  m.box(shift(q,0,.36*k,.08),[.451,.031,.061],pitch,WOOD);
 }
 const roof=(k,t)=>P(-.335+k*.892,2.088-.459*abs(k),t*(d+.099));
 for(let j=0;j<26;j++)for(const s of both){
  const a=j/13-1,b=(j+1)/13-1;
  m.quad(roof(0,a),roof(s,a),roof(s,b),roof(0,b),r.pick(['394363','3f425a','696476','73656c']),GLAZE);
  strut(m,roof(s,a),roof(0,a),.017,bronze,METAL,4);
 }
 strut(m,roof(0,-1),roof(0,1),.061,saffron,METAL,6);
 for(const d of both){
  const high=roof(0,d),lo=roof(-1,d),hi=roof(1,d);
  m.tri(high,lo,hi,'4b2430',WOOD);
  strut(m,lo,hi,.052,'984328',WOOD);
  strut(m,lo,high,.036,saffron,METAL);
  strut(m,high,hi,.036,saffron,METAL);
  wheel(m,shift(high,0,-.294,.047),.136,.032,navy,GLAZE,12);
  star(m,shift(high,0,-.294,.057),.119,leaf);
  strut(m,roof(d,-1),roof(d,1),.058,r.pick(oak),WOOD,6);
 }
 const awning=(u,v)=>P(.12+.692*v,1.651-.314*v-.127*sin(PI*v)+.051*cos(6.283*u),.023+1.567*u);
 for(let i=0;i<16;i++)for(let j=0;j<6;j++){
  const a=i/8-1,b=a+.125,v=j/6,t=(j+1)/6;
  m.quad(awning(a,v),awning(b,v),awning(b,t),awning(a,t),i%4?velvet:wine,CLOTH);
  if(j===5)m.tri(awning(a,1),awning(b,1),shift(awning((a+b)*.5,1),0,-.127),i%4?wine:leaf,i%4?CLOTH:METAL);
 }
 for(const d of both){
  strut(m,awning(d,0),awning(d,1),.034,leaf,METAL);
  strut(m,awning(d,1),shift(awning(d,1),0,-1.471),.042,'69412c',WOOD);
 }
// A vermilion awning covers the forward winch.
 const front=(u,v)=>P(-.334+u*.703,1.634-.289*v-.096*sin(v*PI)+.028*cos(5.1*u),d+.742*v);
 for(let i=0;i<16;i++){
  const a=i/8-1,b=a+.125;
  for(let j=0;j<5;j++){
   const k=j/5,l=(j+1)/5;
   m.quad(front(a,k),front(b,k),front(b,l),front(a,l),i%4?velvet:'912233',CLOTH);
  }
  const tip=shift(front((a+b)*.5,1),0,-.111-.026*sin(i*1.677));
  m.tri(front(a,1),front(b,1),tip,i%4?wine:leaf,i%4?CLOTH:METAL);
  strut(m,front(a,1),front(b,1),.016,leaf,METAL,4);
 }
 for(const d of both){
  strut(m,front(d,0),front(d,1),.029,bronze,METAL,5);
  strut(m,front(d,1),shift(front(d,1),0,-.362,-.676),.026,'592b22',WOOD,5);
 }
 lantern(m,P(.673,1.009,2.343),.789);
 m=ground;
 for(const [x,z] of [[.322,1.922],[.384,2.328],[.276,-2.221]])barrel(m,r,P(x,0,z),.167);
 for(let i=0;i<5;i++){
  const p=P(.268,.138,(i-2)*.334-.468);
  sack(m,r,p,.987,r(-.29,.29));
  if(i%2)sack(m,r,shift(p,.037,.261),.956,.23);
 }
}
const chalk=['c5a891','ab9e92','afa390','948674'];
export function harbour(art,parent,board){
 const r=rng(278433),goods=new Forge(),quays=group(parent);
 quays.name='The last seed boats';
 const roof=new Forge();
 countingHouse(goods,roof,r);
 const shed=roof.bake(quays,art.paint);
 shed.name='Counting house eaves';
 const pilings=[[-7.571,.404],[-7.557,1.498],[-7.514,2.626],[-7.496,3.456],[-6.456,3.44],[-5.427,3.479],[-4.524,3.439],[-4.558,2.437],
  [5.51,2.546],[5.589,3.488],[6.522,5.492],[5.536,5.413],[6.582,3.519],[7.557,2.524],[7.557,1.474],[7.557,.467]];
 for(let i=0;i<pilings.length;i++){
  const [x,z]=pilings[i],h=r(1.37,1.615);
  post(goods,r,[x,0,z],h,r(.083,.103));
  if(i&&Math.hypot(x-pilings[i-1][0],z-pilings[i-1][1])<1.561){
   const [u,v]=pilings[i-1];
   cord(goods,[x,h-.327,z],[u,1.121,v],.018,.108,rope);
  }
 }
 for(const c of board.cells)if(c.p[1]===.93){
  const [x,,z]=c.p;
  for(const d of both)strut(goods,[x+.314*d,-.132,z+.286],[x+.314*d,.862,z+.286],.073,'5e3926',WOOD,6);
 }
 for(const [x,y,z] of [[-7.231,.942,.641],[-7.218,.941,1.342],[-5.463,.941,3.328],[7.242,.941,1.387],[7.248,.94,2.293],[6.324,.94,3.711]]){
  sack(goods,r,[x,y+.133,z],.998,r(-.303,.29));
  if(r()<.736)sack(goods,r,[x+.014,y+.346,z],.929,r(-.197,.436));
 }
 for(const p of [[-5.695,.936,3.339],[7.233,.935,.728],[6.284,.934,4.384],[-7.318,.945,1.736]])barrel(goods,r,p,.204);
 // A narrow gangplank carries the right-hand porter to the second
 // boat, just outside the manoeuvring squares on the eastern jetty.
 for(let j=0;j<5;j++){
  const p=[6.989,.857,2.597+j*.183];
  goods.box(p,[1.011,.133,.178],r.pick(oak),WOOD);
 }
 for(const s of both)goods.box([7.013+.283*s,.744,2.954],[.111,.128,1.076],r.pick(oak),WOOD);
 post(goods,r,[7.468,0,3.368],1.379,.077);
 const loaders=[
  [porter(art,r,quays,[-7.319,.932,3.131],-.944,1.097,0),-.928],
  [porter(art,r,quays,[-6.854,1.2,-1.863],.237,1.03,3),.348],
  [porter(art,r,quays,[7.062,.939,3.072],1.409,1.11,2),1.298]
 ];
 // Brass tally plates on the two transfer squares. Lay the red crown
 // flat in the planking, so even a guard can stand over the sign.
 for(const id of board.supplies){
  const p=shift(board.cells.find(c=>c.id===id).p,0,.009);
  disk(goods,p,.331,'52252b',GLAZE,32);
  goods.ring(shift(p,0,.004),.289,.321,saffron,METAL,32);
  goods.ring(shift(p,0,.006),.243,.254,rope,METAL,32);
  const seal=new Forge();
  sheaf(seal,[0,-.11,.011],.281);
  goods.stamp(seal,p,0,1,-PI/2);
 }
 // Grains left in the seams, with a denser spray along the current.
 for(let i=0;i<753;i++){
  const q=r.pick(board.cells).p;
  if(q[0]<2&&r()<.682)continue;
  const p=shift(q,r(-.458,.453),.021,r(-.428,.421)),a=r(0,TAU);
  goods.quad(arc(p,a,.046),arc(p,a+1.43,.017),arc(p,a+3.16,.037),arc(p,a+4.89,.018),r.pick(hemp),METAL);
 }
 goods.bake(quays,art.paint).name='Counting house and loading platforms';
 const ferries=both.map((s,i)=>ferry(art,quays,r,s,board.supplies[i]));
 return (t,view,state)=>{
  // Viewing along the western quay would hide B1–B4 under the shed.
  // Lift just the upper storey and leave the jetty and cargo in place.
  shed.visible=sin(view.yaw)>-.301||view.pitch>1.221;
  for(let j=0;j<loaders.length;j++){
   const [load,yaw]=loaders[j],theta=t*2.161+j*1.618;
   load.parent.rotation.y=yaw+.836*sin(theta);
   load.rotation.x=.279+.218*cos(2*theta);
  }
  for(const boat of ferries)boat(t,view,state);
 };
}
