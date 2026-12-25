// Oran in field harness. His face, silver locks and speaking pose are the
// sculpture from the bridge. The helmet stays off so the man who gave the
// order can still be recognised inside the ironwork.
import {group,shift,zero,PI,TAU,sin,cos,smooth,
 METAL,ENAMEL,STEEL,LEATHER,BROCADE,CLOTH} from '../shrine/forge.mjs';
import {visage} from '../shrine/foreshore-granary-visage.mjs';
import {both,ear,wheel,grain,leaf,saffron,bronze,row,ray,
 night,lapis,iron,edge,brass,pale,garnet,cast,stone,bolt,relief,rim} from './crown-work.mjs';

const velvet='761327',plum='361733',boot='43232a',steel='587285';
function sabatons(m){
 for(const s of both){
  const p=[s*.184,0,s<0?.085:-.06];
  m.lathe(p,[[.006,.104,.193,0,.066],[.044,.113,.198,0,.066],[.108,.104,.169,0,.054],
   [.136,.079,.111],[.303,.091,.11],[.429,.113,.114],[.51,.092,.098]],
   j=>j===0?night:boot,LEATHER,13,0,.54);
  for(let i=0;i<3;i++){
   const k=i*.047;
   const low=[.061+k*.59,.11-.29*k,.137-.174*k,0,.127-k];
   m.lathe(p,[low,[low[0]+.015,low[1],low[2],0,low[4]],[low[0]+.064,.081,.083,0,.099-k]],
    j=>j?iron:saffron,STEEL,10);
  }
  m.lathe(p,[[.127,.093,.102],[.188,.096,.104],[.388,.12,.129],[.443,.119,.121]],
   j=>j===1?steel:brass,STEEL,12,0,.31);
  m.tube([shift(p,0,.146,.118),shift(p,0,.283,.124),shift(p,0,.421,.13)],[.004,.013,.005],leaf,METAL,5);
 }
}

function skirt(m,stage){
 sabatons(m);
 const hem=(u,v,z=0)=>{
  const a=TAU*u,r=.422-.161*v+.021*sin(a*12+1.57*v)+z;
  const flap=.081*cos(a*3.5)**8*(1-v)+.032*sin(7*a)*(1-v);
  return [r*sin(a),.254+.86*v+flap+stage*.017*(1-v),r*.853*cos(a)-.037];
 };
 const cut=[0,.026,.056,.085,.242,.541,.803,1];
 for(let j=1;j<cut.length;j++)m.join(row(48,t=>hem(t,cut[j-1])),row(48,t=>hem(t,cut[j])),
  i=>j===1?saffron:j===3?brass:i%4?plum:'562040',j===1||j===3?METAL:BROCADE,false);
 for(const s of both){
  for(let i=0;i<4;i++){
   // Work in the radial frame of each plate, including its raised chevrons.
   const q=(u,v,h=0)=>{
    const a=s*((i+.527)*.125+u*.054)*TAU;
    const r=.46-.168*v+.019*(1-u*u)+h;
    return [sin(a)*r,.246+v*.842+stage*.022*(1-v),cos(a)*r*.862-.037];
   };
   const path=[[0,.184],[-1,.274],[-1,.97],[1,.97],[1,.274]];
   const outline=path.map(([u,v])=>q(u,v));
   const inset=path.map(([u,v])=>q(u*.879,v*.927+.037,.009));
   m.join(outline,inset,saffron,METAL);
   m.join(outline,path.map(([u,v])=>q(u,v,-.037)),bronze,METAL);
   m.fan(inset,i?iron:lapis,STEEL,q(0,.587,.018));
   for(let k=0;k<4;k++){
    const y=.303+k*.136;
    for(const d of both){
     const a=q(0,y,.022),b=q(d*.737,y+.067,.023),c=q(d*.717,y+.106,.024);
     m.quad(a,b,c,q(0,y+.037,.023),k===3?leaf:brass,METAL);
    }
   }
  }
 }
}

// Shoulder cloak with a torn lower selvedge in the last two encounters.
// It belongs to the body, so bending at the waist never drives the hem into
// the floor. See hang() for the shoulders.
function mantle(m,stage){
 const at=(u,v)=>{
  const a=(u-.5)*2.93,k=.519+.195*v+.037*cos(a*11+4*v)+.014*cos(a*27);
  const torn=(.076+.046*sin(u*71))*(stage>0&&u<.31?stage:0)*v**5;
  // The collar lies on the shoulders. Held high and clear of his back, it
  // swung up behind his head whenever he bowed.
  const depth=.44+.162*smooth(0,.3,v);
  return [k*sin(a),1.642-1.478*v+.045*(1-v)*cos(a)+torn+.045*cos(a*7)*v,
   -.087-k*depth*cos(a)-.204*v+.143*sin(a)**8];
 };
 const bands=[0,.061,.113,.252,.416,.602,.81,.91,.937,.963,.986,1];
 for(let j=1;j<bands.length;j++){
  m.join(row(42,t=>at(t,bands[j-1])),row(42,t=>at(t,bands[j])),
   i=>[8,10].includes(j)||i===0||i===41?saffron:i%3?velvet:'a11c24',j===8||j===10?METAL:BROCADE,false);
 }
}

// Pinned at the shoulders: the upper cloth follows him as he bows from the
// waist, fading out towards the hem, which stays where it hangs. Rest is
// taken from the current geometry, in case a stage has refined it.
function hang(cloak,waist){
 let geometry,position,normal,held,bowed=0,sunk=0;
 return (bow,drop)=>{
  if(geometry===cloak.geometry&&bow===bowed&&drop===sunk)return;
  if(geometry!==cloak.geometry){
   geometry=cloak.geometry;({position,normal}=geometry.attributes);
   held={position:position.array.slice(),normal:normal.array.slice()};
  }
  bowed=bow;sunk=drop;
  for(let i=0;i<position.count;i++){
   const j=i*3,y=held.position[j+1],z=held.position[j+2],w=smooth(.55,1.45,y);
   const c=cos(bow*w),n=sin(bow*w),ny=held.normal[j+1],nz=held.normal[j+2];
   position.array[j+1]=waist+(y-waist)*c-z*n+drop*w;
   position.array[j+2]=(y-waist)*n+z*c;
   normal.array[j+1]=ny*c-nz*n;normal.array[j+2]=ny*n+nz*c;
  }
  position.needsUpdate=normal.needsUpdate=true;
  geometry.computeBoundingSphere();
 };
}

function harness(m,stage){
 // Dark plated cuirass with an enamel chest escutcheon. The throat
 // remains clear for the moving jaw and the lower edge of the beard.
 m.lathe(zero,[[.003,.245,.181],[.176,.213,.163],[.284,.252,.189],[.514,.337,.199],
  [.656,.338,.174],[.73,.275,.151],[.813,.148,.119]],
  (j,i)=>j<1?boot:i%3?iron:steel,STEEL,22,0,.66);
 m.lathe(zero,[[.749,.112,.11],[.871,.101,.097],[.972,.089,.091,0,.016]],plum,BROCADE,13);
 m.lathe(zero,[[.757,.201,.157],[.776,.19,.149],[.856,.172,.141],[.869,.178,.146]],
  j=>j===1?lapis:leaf,METAL,20,0,.34,([x,y,z],a)=>[x,y-.079*cos(a),z],false);
 for(const s of both){
  const p=(x,y,z)=>[s*x,y,z];
  const strap=[p(.028,.178,.19),p(.262,.452,.143),p(.322,.688,.101),p(.259,.739,.121),p(.082,.637,.212)];
  relief(m,strap,p(.191,.541,.215),velvet,BROCADE,.042,brass);
  m.tube([p(.032,.177,.203),p(.236,.451,.187),p(.304,.682,.148)],[.006,.017,.011],leaf,METAL,5);
  for(let i=0;i<4;i++)bolt(m,p(.219+.023*i,.473+.054*i,.21-.009*i),.017);
 }
 const plate=[[0,.193,.199],[-.173,.396,.214],[-.189,.682,.191],[0,.636,.219],
  [.189,.682,.191],[.173,.396,.214]];
 relief(m,plate,[0,.472,.283],lapis,ENAMEL,.033,leaf,.89);
 ear(m,[0,.292,.262],[0,.608,.279],1.19,5,leaf);
 for(const s of both)ear(m,[0,.313,.251],[s*.119,.517,.261],1.1,3,saffron);
 stone(m,[0,.622,.257],.051,.067,garnet);
 m.lathe(zero,[[-.031,.261,.196],[-.013,.266,.198],[.096,.25,.196],[.127,.247,.189]],
  j=>j===1?boot:saffron,STEEL,19);
 stone(m,[0,.049,.2],.087,.066,garnet);
 for(const s of both)for(let i=0;i<3;i++)bolt(m,[s*(.103+i*.047),.05,.191-.023*i],.018);
 // The scored left breast and broken shoulder tell the later fights apart.
 if(stage)for(let i=0;i<stage+1;i++){
  const x=.034+i*.041,y=.44+i*.057;
  const a=[-x,y,.304],b=[-x-.059,y-.019,.279],c=[-x-.15,y+.086,.202];
  m.tube([a,b,c],[.002,.009,.001],night,STEEL,4);
  m.tri(shift(a,0,.008),shift(b,0,.008),b,edge,STEEL);
 }
}

function pauldron(m,s,stage){
 const fractured=s<0&&stage>0;
 m.lathe(zero,[[-.458,.071,.08,s*.117,.007],[-.362,.114,.119,s*.109,.006],
  [-.246,.125,.137,s*.081],[-.096,.152,.164,s*.059],[.039,.136,.147]],
  (j,i)=>i%4?velvet:plum,BROCADE,12,0,.47);
 for(let j=0;j<(fractured?2:4);j++){
  const y=-.291+j*.081,w=.149+j*.014;
  const plate=m.lathe([s*(.12-j*.013),y,0],[[0,w,w],[.021,w+.009,w+.009],[.102,w-.029,w-.021]],
   i=>i?j%2?iron:steel:j%2?saffron:leaf,STEEL,12,0,.287,([x,y,z])=>[x,y-s*x*.248,z]);
  for(const i of [0,2,10])bolt(m,shift(plate[1][i],0,.008,.006),.013);
 }
 if(fractured){
  m.tube([[-.242,-.158,.112],[-.121,-.052,.192],[.022,.017,.167]],
   [.032,.027,.022],stage===1?velvet:'642525',CLOTH,7);
  return;
 }
 const p=(x,y,z)=>[x*s,y,z];
 m.oval(p(.066,.012,0),[.213,.127,.199],iron,STEEL,14,6,.72);
 for(let i=0;i<3;i++){
  const z=.096-.098*i;
  const a=p(.04,.079,z),b=p(.274,.177-.023*i,z-.048);
  grain(m,a,b,.043,i===1?leaf:saffron);
  m.rod(a,b,.043,.004,brass,METAL,5,false);
 }
 wheel(m,p(.097,-.016,.189),.081,.029,bronze,METAL,11);
 stone(m,p(.097,-.016,.191),.069,.071,s===1?garnet:lapis);
}

function vambrace(m){
 for(let i=0;i<3;i++){
  const a=i*.113,b=a+.119,r=.12-.016*i;
  m.rod([0,0,a],[0,0,b],r,r-.034,i===1?lapis:steel,i===1?ENAMEL:STEEL,11,false);
  m.rod([0,0,a],[0,0,a+.023],r+.007,r+.001,leaf,METAL,11,false);
 }
 m.rod([0,0,.304],[0,0,.389],.074,.062,boot,LEATHER,10);
 m.rod([0,0,.334],[0,0,.353],.079,.081,brass,METAL,10);
 for(const s of both)m.tube([[s*.079,.087,.01],[s*.062,.076,.132],[s*.059,.053,.254],[s*.039,.049,.34]],
  [.013,.009,.011,.004],leaf,METAL,4);
}
function gauntlet(m,s){
 m.oval([0,.012,0],[.077,.064,.074],boot,LEATHER,9,5);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.031;
  m.tube([[x,.027,.023],[x,.023,.072],[x,-.012,.087],[x,-.059,.073]],
   [.021,.019,.017,.013],i===1?brass:steel,STEEL,6);
 }
 m.tube([[-s*.061,.014,-.011],[-s*.083,-.007,.039],[-s*.058,-.035,.067]],[.025,.023,.017],boot,LEATHER,6);
 stone(m,[s*.014,.018,.093],.017,.019,garnet);
}

function key(m,x,y,w){
 const p=[x,y,.062],q=(a,b,c=0)=>shift(p,a*w,b*w,c*w);
 for(const s of both)m.tube(row(12,t=>ray(q(s*.067,-.108),.069*w,TAU*t)),
  .017*w,s>0?leaf:brass,METAL,5);
 m.tube(row(10,t=>ray(q(0,-.174,.008),.057*w,TAU*t)),.015*w,leaf,METAL,5);
 m.rod(q(0,-.153),q(0,-.621),w*.032,w*.026,saffron,METAL,9);
 for(const t of [-.258,-.46])m.rod(q(0,t),q(0,t-.038),w*.047,w*.045,leaf,METAL,9);
 m.box(q(.067,-.583),[.128*w,.049*w,.049*w],brass,METAL);
 for(const i of [0,1])m.box(q(.062+.055*i,-.541),[.021*w,.084*w,.046*w],leaf,METAL);
 stone(m,q(0,-.161,.029),.037*w,.044*w,garnet);
}
function burden(m,s,stage){
 if(s===1){
  key(m,0,.028,1);
  return;
 }
 if(stage===0){
  // Hospital rolls with the three wax ties from the bridge parley.
  m.rod([-.188,-.048,.061],[.183,-.048,.061],.048,.048,pale,CLOTH,10);
  const q=(u,v)=>[u*.168,-.057-.428*v,.066+.039*sin(PI*v)+.021*cos(u*4.771-.1*v)];
  for(let j=0;j<6;j++)m.join(row(8,t=>q(t*2-1,j/6)),row(8,t=>q(t*2-1,(j+1)/6)),
   j===5?'e9b474':'f5d198',CLOTH,false);
  for(let i=0;i<7;i++){
   const t=.18+i*.094;
   m.tube(row(6,u=>shift(q(1.54*u-.77,t),0,0,.006)),.0034,'964623',CLOTH,3);
  }
  for(const u of [-.703,0,.703]){
   const seal=q(u,1.091);
   m.rod(q(u,.93),seal,.016,.013,velvet,CLOTH,5);
   wheel(m,seal,.032,.014,garnet,ENAMEL,9);
   bolt(m,shift(seal,0,0,.004),.017);
  }
 }else if(stage===1){
  const hub=[-.026,-.281,.036];
  rim(m,hub,.276,.041,.057,brass,26);
  m.ring(shift(hub,0,0,.006),.252,.271,leaf,METAL,26,'xy');
  for(let i=0;i<5;i++)m.rod(hub,ray(hub,.256,PI/2+i*TAU/5),.011,.017,saffron,METAL,6);
  m.rod([0,-.022,-.023],[0,-.022,.104],.034,.034,bronze,METAL,8);
  wheel(m,shift(hub,0,0,.041),.077,.091,iron,STEEL,12);
  stone(m,shift(hub,0,0,.042),.069,.071,garnet);
 }else{
  key(m,-.01,.028,.827);
  key(m,.07,-.06,.626);
 }
}

export function commander(parent,art,stage){
 const body=group(parent,[0,0,.052]),torso=group(body,[0,.981,0]),head=group(torso,[0,.905,.057]);
 body.name='Oran Dask · field harness';
 const bind=(root,name,work,p)=>cast(root,art.paint,name,work,p);
 bind(body,'Gilt tassets and sabatons',m=>skirt(m,stage));
 const cloak=bind(body,'Carmine train',m=>mantle(m,stage)),drape=hang(cloak,torso.position.y);
 bind(torso,'The Keeper’s wheat seal',m=>harness(m,stage));
 const face=visage(art,head);
 head.scale.setScalar(1.093);
 const portrait=head.children[0].material;
 const hands=both.map(s=>{
  const upper=bind(torso,'Cuirass shoulder',m=>pauldron(m,s,stage),[s*.303,.697,-.019]);
  const elbow=bind(upper,'Riveted vambrace',vambrace,[s*.115,-.392,.01]);
  const hand=bind(elbow,'Signet gauntlet',m=>gauntlet(m,s),[0,0,.379]);
  const prop=bind(hand,s===1?'Master key':['Hospital rolls','Winding lever','Granary keys'][stage],
   m=>burden(m,s,stage));
  return {upper,elbow,hand,prop};
 });
 function pose(t,{attack,side,wind,fire,hit,loss,health,breach}){
  const breath=sin(t*2.38),idle=sin(t*.84),command=wind*.88+fire*.54;
  const yieldToMara=Math.max(loss,breach);
  const slump=.079*(1-health)+.016*stage;
  body.rotation.y=.044*idle-.112*wind+.081*side*fire;
  torso.rotation.set(.024+slump-.168*wind+.201*fire-.218*hit+.491*yieldToMara,
   -.046+.022*idle+.128*wind-.117*fire,.009*breath-.089*hit+.073*yieldToMara);
  torso.position.y=.981+.01*breath-.059*yieldToMara;
  head.rotation.set(-.056+.032*cos(2.11*t)-.117*command+.22*yieldToMara,
   -.091+.189*idle+.273*side*wind,-.016+.044*sin(.61*t)-.119*yieldToMara);
  cloak.rotation.x=.028*sin(t*2.311)+.078*wind+.054*fire;
  drape(torso.rotation.x,-.059*yieldToMara);
  for(let i=0;i<2;i++){
   const {upper,elbow,hand,prop}=hands[i],s=both[i];
   const lift=s>0?.81*wind+.58*fire:.28*wind+.472*fire;
   upper.rotation.set(-.089-.61*lift+.046*hit+.119*yieldToMara,-s*.058,
    s*(.069+.14*command+.029*idle+.159*yieldToMara));
   elbow.rotation.x=-(s>0?.239:.116)-.49*lift+.143*hit+.357*yieldToMara;
   hand.rotation.set(.037*breath+.136*command, s*.059,.043*s*idle);
   prop.rotation.set(.263+.93*lift-.827*yieldToMara,.077*idle,-.073*s*idle-.188*s*wind);
  }
  // He flinches, then opens his eyes to face the verdict.
  face(t,attack,yieldToMara<.941?yieldToMara:0);
 }
 return {body,pose,ready:face.ready,dispose(){
  // The portrait material owns both its expression sheet and its
  // reference to the shared painting. The field painter is borrowed.
  if(portrait&&portrait!==art.paint)portrait.dispose();
 }};
}
