// The Last Key · the captain's black charger. Local +Z points down the bridge.
import {zero,PI,TAU,sin,cos,rng,smooth,tint,lerp,shift,
  METAL,GLAZE,CLOTH,SKIN} from './forge.mjs';
import {leaf,light,bole,deep,blue,red,darkRed,hide,sides,
  seal,star,lily,joint,carve,reflect,wire,lock,line,barrel,flutter,anchor} from './foreshore-veyra-craft.mjs';

import {FUR,HORN,ENAMEL,LEATHER,STEEL,BROCADE} from './materials.mjs';

const coat='242434',coal='15131f',midnight='0e0e1b',gloss='414157',
  edge='676a80',muzzle='39323c',warm='5f4649',hoof='292333';
const high=(x,k)=>tint(x,1+.083*sin(k*2.7)+.035*cos(k*8.9));

function body(m){
 // z, breadth, rib centre, back height, girth below the centre
 const rib=[[-.892,.035,1.193,.046,.048],[-.862,.139,1.205,.139,.161],
  [-.796,.224,1.181,.239,.23],[-.67,.285,1.161,.326,.283],
  [-.52,.302,1.16,.338,.342],[-.387,.274,1.144,.335,.329],
  [-.259,.268,1.136,.302,.323],[-.094,.307,1.139,.292,.369],
  [.066,.329,1.141,.326,.382],[.23,.312,1.157,.368,.362],
  [.338,.291,1.169,.398,.328],[.482,.278,1.176,.359,.302],
  [.592,.232,1.201,.266,.242],[.664,.152,1.244,.169,.187],[.69,.041,1.26,.051,.056]];
 barrel(m,rib,24,(i,j)=>high(i>=9&&i<15?coal:i<4||i>=20?gloss:coat,i*5+j),
  ([x,y,z],a,i,j)=>[x*(1+.04*cos(3*a)),y-.012*cos(4*a),z]);
 // The padded cantle and horn stand proud of the saddle cloth.
 m.lathe([0,1.448,-.084],[[-.077,.233,.231],[.033,.247,.257],[.058,.214,.244],[.087,.136,.182]],
  i=>[coal,hide,'8b4020'][i],LEATHER,20,0,.61,(p,a)=>shift(p,0,.042*cos(2*a)));
 for(const s of sides){
  const F=reflect(s);
  // Breast muscles slope inward below the collar.
  m.lathe(F(.113,0,.513),[[.92,.059,.074,-.021*s,-.056],[1.006,.117,.102,0,-.021],
   [1.124,.142,.133,.01*s,.006],[1.263,.132,.132,0,.025],[1.433,.072,.089,-s*.01,0]],
   (j,i)=>high(j===0?coal:i<2?gloss:coat,j+i),FUR,14,.18,.81);
  // The saddle textile has a squared hind panel, an arched front cut
  // and a gold fringe following the contour of the haunch.
  const blanket=(u,v,d=0)=>{
   const a=v*2.185,z=-.806+.995*u+.083*v*v+.034*sin(PI*u);
   const haunch=1-.32*(1-smooth(0,.178,u))-.074*sin(u*TAU);
   const r=.334*haunch+.011*sin(v*6.7+u*24)*v+d;
   return F(.036+r*sin(a)+.045*v*v,1.148+(.381+.032*cos(8*u)+d)*cos(a)-.072*v*v*cos(5.42*u),z);
  };
  const hems=[0,.19,.41,.61,.702,.723,.829,.854,.921,.953,.978,1];
  for(let i=0;i<20;i++)for(let j=0;j<hems.length-1;j++){
   const a=i/20,b=(i+1)/20,h=hems[j],k=hems[j+1];
   const fold=[.84,.93,1.13,1.07][i%4];
   const gold=j===4||j===6||j===9||i===0||i===19;
   const c=gold?j===6?light:leaf:j===10?deep:j===8?red:j>6?darkRed:j===5?blue:j===3?deep:'214a98';
   m.quad(blanket(a,h),blanket(b,h),blanket(b,k),blanket(a,k),tint(c,fold),gold?METAL:j===10?CLOTH:BROCADE);
  }
  for(const u of [.039,.955])wire(m,line(14,v=>blanket(u,v,.003)),.006,leaf);
  for(let i=0;i<11;i++){
   const u=(i+.5)/11;
   lily(m,(x,y)=>blanket(u+x*.041,.777-y*.049,.008));
  }
  for(let j=0;j<18;j++){
   const u=(j+.45)/18,p=blanket(u,.995),q=shift(p,s*.023,-.082-.016*sin(14*u),-.029);
   m.rod(p,q,.006,.02,j%3?leaf:light,METAL,5);
   wire(m,[shift(p,.008*s,0,0),shift(q,.016*s,-.009,0)],.0038,bole,CLOTH,3);
  }
  // Gold sun and three germinating stalks on the croup.
  const badge=(x,y)=>blanket(.263+.142*x,.51-.173*y,.008);
  for(const r of [1,.836])wire(m,line(24,t=>badge(r*cos(t*TAU),r*sin(t*TAU))),r===1?.006:.003,r===1?leaf:light);
  star(m,(x,y)=>badge(.78*x,.78*y),12);
  for(let i=0;i<5;i++){
   const u=.082+i*.091;
   wire(m,line(10,t=>blanket(u,.065+t*.245,.003)),.0038,leaf);
   star(m,(x,y)=>blanket(u+.032*x,.31+.026*y,.005),4);
  }
 }
 breastplate(m);
}
function breastplate(m){
 // Each half of the breast collar rises from the centre of the brisket,
 // rounds the shoulder and runs back towards the saddle.
 for(const s of sides){
  const F=reflect(s);
  const at=(u,v,d=0)=>{
   const a=u*1.86;
   return F((.34+.021*u+d)*sin(a),1.093+.271*u+.122*sin(PI*u)+.067*v,
    .403+(.31+d)*cos(a)-.123*u*u+.027*v);
  };
  const hems=[-1,-.77,-.682,.68,.78,1];
  for(let i=0;i<19;i++)for(let j=1;j<hems.length;j++){
   const U=i/19,V=(i+1)/19,h=hems[j-1],k=hems[j];
   m.quad(at(U,h),at(V,h),at(V,k),at(U,k),[null,leaf,deep,blue,deep,light][j],j===3?ENAMEL:j===2||j===4?STEEL:METAL);
  }
  for(let i=0;i<7;i++){
   const u=(i+.5)/7;
   lily(m,(x,y)=>at(u+.054*x,.629*y,.007));
   wire(m,[at(i/7,-.72,.005),at(i/7,.72,.005)],.0026,leaf,METAL,4);
  }
  for(let j=0;j<9;j++){
   const u=(j+.42)/9,p=at(u,-.91),q=shift(p,.017*s,-.084,-.014);
   m.rod(p,q,.006,.023,leaf,METAL,6);
   m.rod(p,lerp(p,q,.34),.015,.01,light,METAL,6);
  }
  // Leading edge of the royal barding.
  const edge=[at(.89,-1),F(.347,1.216,.358),F(.357,1.067,.305),F(.374,.921,.188)];
  wire(m,edge,.026,deep,LEATHER,7);wire(m,edge.map(p=>shift(p,.022*s)),.007,leaf);
 }
 const bib=(u,v)=>[u*(.083-.021*v),1.085-v*(.256-.064*Math.abs(u)),.73-.056*v+.019*sin(6*u)*v];
 for(let i=0;i<8;i++){
  const u=i*.25-1;
  m.quad(bib(u,0),bib(u+.25,0),bib(u+.25,1),bib(u,1),i%3?red:darkRed,BROCADE);
 }
 for(const s of sides)wire(m,[bib(s,0),bib(s,1),bib(0,1)],.006,leaf);
 star(m,(x,y)=>shift(bib(x*.773,.56-.226*y),0,0,.009));
 seal(m,[0,1.093,.736],.068,0,darkRed);
}
function neck(m){
 // The throat is concave beneath the jaw. The crest arches back towards
 // the withers. Their separate lines give the horse its collected profile.
 const path=[[-.239,.172,.222,0,.017],[-.082,.236,.252,0,.064],
  [.025,.238,.243,0,.102],[.159,.209,.211,0,.158],
  [.293,.173,.197,0,.201],[.414,.146,.204,0,.254],
  [.521,.129,.19,0,.298],[.59,.102,.136,0,.326],[.63,.042,.084,0,.363]];
 m.lathe(zero,path,(j,i)=>high(i===5||i===14?gloss:i>9&&i<13?coal:coat,i+j),FUR,20,0,.8,
  (p,a,i,j)=>shift(p,.008*sin(3*a),0,.017*cos(3*a)));
 // Eight half-plates to protect the windpipe and the base of the mane.
 for(const s of sides){
  const F=reflect(s);
  const plate=(i,u,v,d=0)=>{
   const row=path[i],a=2.984-1.773*u-.31*v;
   return F((row[1]+.026+d+.01*v)*sin(a)+.009,
    row[0]-.135*v+.046*cos(u*PI)-.029*u*u,
    row[4]+(row[2]+.025)*cos(a)-.032*v);
  };
  for(let j=3;j<=7;j++){
   const p=(u,v,d)=>plate(j,u,v,d);
   for(let i=0;i<8;i++){
    const a=i/8,b=(i+1)/8;
    m.quad(p(a,0),p(b,0),p(b,1),p(a,1),high(j%2?blue:deep,i),j%2?ENAMEL:STEEL);
    if(i%2===1){
     const x=a+.06;
     m.quad(p(x-.033,.692,.005),p(x,.462,.005),p(x+.033,.692,.005),p(x,.916,.005),light,METAL);
    }
   }
   wire(m,line(8,t=>p(t,1,.004)),.006,leaf);
   wire(m,[p(1,0),p(1,1)],.005,leaf);
   wire(m,line(6,t=>p(.81,t,.004)),.0037,leaf);
   lily(m,(x,y)=>p(.61+.158*x,.415-.28*y,.009));
  }
 }
}
function mane(m){
 const r=rng(7319);
 for(let i=0;i<16;i++){
  const u=i/15,s=i%2?1:-1,x=s*r(.014,.064);
  const y=.175+u*.425,z=-.067+.327*u*u,L=r(.119,.238)+u*.073;
  lock(m,[[0,y,z],[x*.5,y+.068,z-.067],[x,y+.096+r(-.019,.03),z-L*.47],
   [x+s*.031,y+.047+r(-.031,.02),z-.77*L],[2*x,y+r(-.03,.115),z-L]],
   [.052,.043,.033,.021,.0007],r.pick([midnight,coal,'252136']),i%2?gloss:'37344a',s,8,FUR);
 }
}
function tail(m){
 const r=rng(147);
 for(let i=0;i<13;i++){
  const x=r(-.084,.084),y=r(-.036,.014),a=r(.804,1.148),z=r(-.156,.136);
  lock(m,[[0,0,0],[x*.7,.009+y,-.174],[x,-.168+y,-.31-z*.6],
    [1.15*x,-.39,-.423-z],[1.32*x+.077,-.65*a,-.507-z],[1.06*x+.031,-.814*a,-.693-z],
    [2*x+.065,-.81*a+y,-.797-z]], [.051,.055,.05,.044,.031,.019,.001],
   r.pick([midnight,coal,'1c1c2a','232235']),i%3===0?edge:gloss,Math.sign(x),12,FUR);
 }
}
const bit=s=>[s*.099,-.064,.362];
function head(m){
 const sections=[[-.153,.041,.013,.061,.039],[-.117,.104,.003,.112,.128],
  [-.059,.129,-.006,.145,.159],[.017,.14,-.011,.169,.166],
  [.085,.143,-.009,.17,.154],[.146,.128,.004,.143,.124],
  [.207,.107,.006,.118,.098],[.27,.086,.011,.094,.084],
  [.317,.081,.013,.088,.071],[.373,.081,.012,.084,.071],
  [.417,.088,.009,.08,.066],[.463,.098,.006,.081,.072],
  [.503,.091,.002,.071,.061],[.533,.067,-.007,.056,.046],[.545,.025,-.003,.022,.021]];
 barrel(m,sections,24,(i,j)=>high(j>10?muzzle:i===3||i===20?gloss:i>=9&&i<16?coal:coat,i*3+j),
  ([x,y,z],a,i,j)=>[x*(1+.043*cos(4*a)),y-.012*(j===5&&Math.abs(x)>.08?1:0),z]);
 // Soft upper lip and the two shallow creases above it.
 m.oval([0,-.041,.481],[.083,.037,.063],muzzle,LEATHER,14,6,.83);
 m.oval([0,-.072,.426],[.073,.014,.081],'3b1420',SKIN,10,5);
 for(const s of sides){
  const F=reflect(s);
  // Sculpted masseter, plane of the cheek and the raised orbit.
  m.oval(F(.087,-.073,.017),[.067,.096,.112],coat,FUR,12,7,.81);
  wire(m,[F(.102,.025,.226),F(.13,.006,.15),F(.145,-.013,.062),F(.128,-.046,-.034)],
   [.005,.012,.015,.007],gloss,GLAZE,6);
  wire(m,[F(.081,.015,.317),F(.076,.03,.254),F(.091,.059,.207),F(.111,.081,.17)],
   [.003,.005,.008,.003],gloss,GLAZE);
  m.oval(F(.115,.058,.131),[.022,.031,.04],midnight,GLAZE,12,6,.82);
  wire(m,[F(.117,.046,.169),F(.135,.076,.146),F(.133,.088,.115),F(.12,.079,.084)],
   [.004,.011,.014,.004],gloss,GLAZE);
  wire(m,[F(.124,.047,.168),F(.139,.035,.133),F(.139,.04,.113),F(.132,.066,.094)],
   [.002,.005,.006,.002],warm,GLAZE);
  // Dilated nostrils with a two-tone, irregular lip around each opening.
  const Q=(u,v,d=0)=>F(.075+.016*u+.004*v+.81*d,.022+.035*v+.009*u,.501-.023*u+.011*v+.63*d);
  const hole=line(13,t=>Q(.85*cos(t*TAU),sin(t*TAU),.012));
  const rim=line(13,t=>Q(1.13*cos(t*TAU),1.2*sin(t*TAU),.016));
  m.fan(hole.slice(0,-1),midnight,SKIN,Q(0,0,.015));
  m.join(hole,rim,i=>i>6?coal:warm,LEATHER,false);
  m.join(rim,line(13,t=>Q(1.37*cos(t*TAU),1.45*sin(t*TAU),-.019)),muzzle,LEATHER,false);
  wire(m,rim.slice(0,6),[.001,.0035,.004,.004,.003,.0004],edge,GLAZE);
  wire(m,[F(.071,-.06,.511),F(.089,-.052,.458),F(.082,-.056,.405),F(.079,-.067,.361)],
   [.002,.004,.004,.002],midnight,SKIN);
  for(let i=0;i<3;i++)m.oval(F(.019+.022*i,-.039-.005*i,.54-.01*i),[.002,.002,.002],coal,SKIN,4,2);
  // Leather cheekpiece, rosettes at the bit and gold bosses.
  const strap=(u,v=0)=>F(.145-.051*u+.029*sin(PI*u),.062-.129*u+.018*v,-.041+.403*u+.006*v);
  for(let i=0;i<10;i++){
   const a=i/10,b=(i+1)/10;
   m.quad(strap(a,-1),strap(a,1),strap(b,1),strap(b,-1),hide,LEATHER);
  }
  for(const v of sides)wire(m,line(10,u=>strap(u,v)),.0033,leaf);
  for(const t of [.21,.51,.73])m.oval(strap(t),[.006,.007,.007],leaf,METAL,5,3);
  seal(m,bit(s),.038,s*1.41,darkRed);
  seal(m,strap(.12),.026,s*1.42);
 }
 // Nose strap and triangular fluted chamfron, cut away around the eye.
 for(let i=0;i<2;i++){
  const p=(u,v)=>{const a=(u-.5)*TAU;return [(.088-.002*v)*sin(a),.013+.091*cos(a),.355+.018*v-.022*cos(a)]};
  const v=i-1;
  m.join(line(22,t=>p(t,v)),line(22,t=>p(t,v+1)),i?hide:'713520',LEATHER,false);
  wire(m,line(22,t=>p(t,i?1:-1)),.0032,leaf);
 }
 const face=[[.146,.165,-.028],[.147,.174,.026],[.134,.171,.071],
  [.077,.158,.121],[.055,.141,.182],[.036,.123,.241],[.031,.109,.318],[.036,.099,.355]];
 const mask=(u,i,h=0)=>{
  const [x,y,z]=face[i];
  return [u*x,y-.087*(u*x/.146)**2+.013*(1-Math.abs(u))+h,z];
 };
 for(let i=0;i<6;i++)for(let j=1;j<face.length;j++){
  const u=i/3-1,v=(i+1)/3-1;
  m.quad(mask(u,j-1),mask(v,j-1),mask(v,j),mask(u,j),i===2||i===3?blue:deep,i===2||i===3?ENAMEL:STEEL);
 }
 for(const u of [-1,0,1])wire(m,face.map((_,j)=>mask(u,j,.003)),u===0?.0032:.006,leaf);
 for(const j of [0,7])wire(m,line(10,t=>mask(2*t-1,j,.003)),.0047,leaf);
 lily(m,(x,y)=>[x*.071,.175+.016*y-.016*x*x,.092-.076*y]);
 m.oval([0,.177,.121],[.013,.01,.018],'ffb540',METAL,7,4);
 // Short forelock below the poll.
 for(let i=-1;i<2;i++){
  const x=i*.035;
  lock(m,[[x,.118,-.108],[x+.014,.167,-.067],[x+.021,.192,-.032],
   [x+.048,.19,.014],[x+.042,.173,.07+.022*i]],
   [.041,.029,.024,.016,.001],coal,gloss,Math.sign(i)||1,7,FUR);
 }
}
function jaw(m){
 barrel(m,[[-.033,.041,-.015,.035,.04],[.075,.102,-.007,.057,.063],
  [.158,.086,.002,.054,.042],[.243,.064,.008,.041,.037],
  [.328,.057,.01,.038,.034],[.397,.062,.007,.033,.036],
  [.453,.062,.001,.038,.034],[.483,.039,.005,.02,.026]],
  14,(i,j)=>j>5?muzzle:coat);
 m.oval([0,.026,.376],[.056,.019,.082],'74282b',SKIN,10,4);
 for(let i=-2;i<=2;i++)m.oval([.017*i,.04,.439-.005*i*i],[.01,.012,.008],'ccaa7a',HORN,6,3);
}
function eye(m,s){
 const F=reflect(s);
 m.oval(zero,[.016,.02,.028],'090811',SKIN,10,6,.8);
 m.oval(F(.011,0,.006),[.007,.016,.016],'945524',SKIN,10,5);
 m.oval(F(.016,.002,.007),[.004,.008,.013],midnight,SKIN,8,4);
 m.oval(F(.019,.007,.012),[.002,.004,.004],'fff2cb',SKIN,5,3);
}
function ear(m,s){
 const F=reflect(s);
 // The inner shell is a scooped leaf, tilted into the wind.
 const shape=[[0,.029,0],[.044,.037,.013],[.086,.024,.027],[.145,.002,.052]];
 const p=(i,u,d=0)=>{
  const [y,w,x]=shape[i];
  return F(x+w*u,y,-.61*y+d+w*u*u*.53);
 };
 for(let i=0;i<3;i++){
  for(const k of sides){
   m.quad(p(i,0,-.032),p(i,k),p(i+1,k),p(i+1,0,-.024),coal,FUR);
   m.quad(p(i,0,-.011),p(i,k*.74),p(i+1,k*.74),p(i+1,0,-.01),k<0?'503640':midnight,LEATHER);
   m.quad(p(i,k*.74),p(i,k),p(i+1,k),p(i+1,k*.74),gloss,FUR);
  }
 }
 for(const k of sides)wire(m,shape.map((_,i)=>p(i,k)),[.006,.005,.003,.001],k<0?coal:edge,GLAZE,4);
}
// The long bones have unit length along -Y. Hanging the carved mesh on a
// separate pivot lets its width stay constant as the muscle compresses.
function upper(m,s,front){
 const warp=(p,a,i,j)=>shift(p,s*.01*sin(j*.95),0,.012*sin(a*2));
 const rows=front?
  [[-1.11,.056,.073],[-.985,.089,.111,0,.022],[-.791,.106,.133,0,.036],
   [-.47,.118,.145,0,.038],[-.08,.14,.146],[.204,.118,.129,0,-.055],[.45,.052,.061,0,-.093]]:
  [[-1.08,.069,.083],[-.959,.103,.124,0,-.015],[-.742,.131,.176,0,-.031],
   [-.5,.161,.212,0,-.045],[-.095,.148,.209,0,-.033],[.316,.099,.156,0,.006],[.47,.051,.07]];
 m.lathe(zero,rows,(j,i)=>high(j===0?coal:i===3||i===11?gloss:coat,j*2+i),FUR,14,.14,.82,warp);
}
function lower(m,s,front){
 const rows=front?
  [[-1.08,.038,.045],[-1,.058,.068],[-.89,.054,.064],[-.718,.053,.064],
   [-.478,.068,.082],[-.317,.086,.093],[-.103,.092,.098],[.052,.071,.093],[.14,.049,.051]]:
  [[-1.092,.039,.043],[-.986,.064,.078,0,-.016],[-.851,.053,.067,0,-.016],
   [-.691,.058,.064],[-.48,.081,.099],[-.29,.102,.127],[-.046,.108,.122],[.157,.068,.08]];
 m.lathe(zero,rows,(j,i)=>high(i===0||i===3||i===11?gloss:coat,j+i),FUR,14,.18,.84);
 wire(m,[[.048*s,-.91,.013],[.057*s,-.656,.024],[.072*s,-.447,.046],[.073*s,-.188,.056]],
  [.002,.01,.013,.004],gloss,GLAZE);
}
function cannon(m,s,front){
 m.lathe(zero,[[-1.077,.033,.039],[-.949,.054,.061],[-.766,.043,.047],
  [-.576,.036,.044],[-.276,.039,.047],[-.086,.053,.062,0,front?0:-.01],
  [.041,.057,.061,0,front?0:-.009],[.142,.041,.046]],
  (j,i)=>high(i===1||i===8?gloss:coat,i+j),FUR,12,.09,.75);
 wire(m,[[.029*s,-.864,-.034],[.031*s,-.6,-.032],[.033*s,-.22,-.036],[.036*s,-.047,-.06]],
  [.012,.008,.01,.005],gloss,GLAZE,5);
 const levels=[[-.779,.046],[-.733,.05],[-.69,.048],[-.408,.043],[-.364,.049],[-.327,.049]];
 m.lathe(zero,levels.map(([y,w])=>[y,w+.005,w+.012]),i=>[bole,leaf,blue,light,bole][i],METAL,12,0,.31,null,false);
 for(const a of [s*1.35,0]){
  const P=(u,v)=>[.056*sin(a+u*.58),-.55+.123*v,.063*cos(a+.58*u)];
  lily(m,P);
 }
}
function shoe(m){
 m.lathe(zero,[[-.128,.049,.062,0,.033],[-.087,.041,.049,0,.018],
  [-.048,.043,.048,0,.004],[-.004,.054,.059],[.042,.042,.049]],
   (j,i)=>high(i===1?gloss:coat,i+j),FUR,12,0,.78);
 m.lathe(zero,[[-.175,.068,.086,0,.066],[-.161,.076,.094,0,.061],
  [-.148,.077,.092,0,.059],[-.093,.064,.068,0,.031],[-.077,.053,.058,0,.027]],
  (j,i)=>j<2?j===0?'847458':midnight:high(j===3?gloss:hoof,i),HORN,14,0,.37);
 for(let i=0;i<5;i++){
  const a=(i-2)*.557;
  m.rod([.074*sin(a),-.154,.062+.091*cos(a)],[.066*sin(a),-.103,.036+.075*cos(a)],
   .0027,.001,edge,HORN,3,false);
 }
}
function bone(obj,a,b){
 obj.position.set(...a);
 const dy=b[1]-a[1],dz=b[2]-a[2];
 obj.rotation.x=Math.atan2(-dz,-dy);obj.scale.y=Math.hypot(dy,dz);
}
// Intersection of two circles in the sagittal plane, choosing opposite
// branches for the carpal joint and hock. Stance hooves stay on the stone.
function flex(a,b,l,r,sign){
 const dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dy,dz);
 const k=(l*l-r*r+d*d)/(2*d),h=sign*Math.sqrt(Math.max(0,l*l-k*k));
 return [a[0],a[1]+(k*dy+h*dz)/d,a[2]+(k*dz-h*dy)/d];
}
function leg(root,paint,frame,s,front){
 const side=s===1?'Near':'Far',name=side+(front?' fore':' hind');
 const top=carve(root,paint,side+(front?' shoulder':' thigh'),m=>upper(m,s,front));
 const leg=carve(root,paint,side+(front?' forearm':' gaskin'),m=>lower(m,s,front));
 const shin=carve(root,paint,name+(front?' knee':' hock'),m=>cannon(m,s,front));
 const foot=carve(root,paint,name+' hoof',shoe);
 return (paw,gallop,stride)=>{
  const phase=stride+(s<0?.95:0)+(front?0:PI+.2);
  const raise=gallop*Math.max(0,sin(phase));
  // Swing the toe forward in the air, push backwards against the road.
  const reach=-gallop*cos(phase);
  const lift=front&&s===1?paw:0;
  const x=s*(front?.165:.158);
  const origin=anchor(frame,root,[x,1.255,front?.428:-.538]);
  const guide=anchor(frame,root,[x,front?.887:.908,front?.344:-.356]);
  guide[1]+=.048*lift+.034*raise;
  guide[2]+=.088*lift+.126*reach+(front?.128:.079)*raise;
  const fetlock=[x,.175+.462*lift+(front?.354:.239)*raise,
   (front?.435+.048*s:-.647-.065*s)+.029*lift+reach*(front?.374:.345)+raise*(front?-.043:.153)];
  // Slide the top attachment inside the shoulder or haunch as the hoof
  // extends, keeping the lengths of all three articulated segments fixed.
  const length=(a,b)=>Math.hypot(a[1]-b[1],a[2]-b[2]);
  const l=front?.389:.466,r=front?.348:.352;
  const elbow=lerp(fetlock,guide,Math.min(1,(l+r-.001)/length(fetlock,guide)));
  const start=lerp(elbow,origin,(front?.375:.39)/length(elbow,origin));
  const knee=flex(elbow,fetlock,l,r,front?1:-1);
  bone(top,start,elbow);bone(leg,elbow,knee);bone(shin,knee,fetlock);
  foot.position.set(...fetlock);
  foot.rotation.x=1.037*lift+.84*raise;
 };
}
export function charger(root,paint){
 const motion=joint(root,'Weight transfer',[0,1.15,0]);
 const frame=joint(motion,'Saddle frame',[0,-1.15,0]);
 carve(frame,paint,'Croup, saddle and caparison',body);
 const arch=joint(frame,'Withers',[0,1.334,.342]);
 carve(arch,paint,'Arch and crinet',neck);
 const hair=carve(arch,paint,'Mane',mane);
 const toss=flutter(hair,(x,y,z)=>(-.06-z+.49*(y-.15))*3.6);
 const poll=joint(arch,'Poll',[0,.531,.382]);
 carve(poll,paint,'Chamfron and bridle',head);
 const mouth=carve(poll,paint,'Lower jaw',jaw,[0,-.113,.016]);
 const ears=sides.map(s=>carve(poll,paint,'Ear',m=>ear(m,s),[s*.068,.119,-.078]));
 const eyes=sides.map(s=>carve(poll,paint,'Amber eye',m=>eye(m,s),[s*.131,.057,.132]));
 const dock=carve(frame,paint,'Tail',tail,[0,1.324,-.787]);
 const flick=flutter(dock,(x,y,z)=>-z/.85);
 const legs=sides.flatMap(s=>[leg(root,paint,frame,s,true),leg(root,paint,frame,s,false)]);
 const reins=s=>anchor(poll,frame,bit(s));
 function tick(t,charge,stride,loss){
  const relaxed=1-loss,pace=relaxed*(1-charge);
  const breath=sin(t*2.71),lift=sin(t*1.233+.342);
  const paw=(.825+.108*sin(t*4.77))*smooth(-.815,-.053,lift)*pace;
  motion.position.y=1.15+.01*breath*pace+(.027+.057*sin(stride*2-.48))*charge+.012*paw-.029*loss;
  motion.rotation.x=-.044*paw-.013*breath*pace+(.038+.064*cos(stride))*charge+.057*loss;
  for(const drive of legs)drive(paw,charge,stride);
  arch.rotation.x=.021*breath-.057*paw+.182*charge+.070*sin(stride)*charge+.465*loss;
  arch.rotation.y=-.068+.038*sin(1.48*t);
  poll.rotation.x=.869+.066*sin(t*2.79+.44)+.028*lift-.209*charge+.094*loss;
  poll.rotation.y=.041+.092*sin(t*.94);
  poll.rotation.z=.023*sin(t*1.34+.447);
  mouth.rotation.x=.035+.018*sin(t*3.1)+.094*paw+.144*charge;
  const blink=1-.95*Math.pow(Math.max(0,cos(t*1.65-1.09)),256);
  for(let i=0;i<2;i++){
   const k=i===0?-1:1;
   eyes[i].scale.y=blink;
   ears[i].rotation.y=k*(.15+.43*Math.pow(Math.max(0,sin(t*2.87+k)),12)+.52*loss);
   ears[i].rotation.x=-.24+.092*cos(t*4.48+k)-.51*charge-.72*loss;
  }
  dock.rotation.y=.12+.21*sin(1.84*t)+.18*charge;
  dock.rotation.x=.087*sin(2.33*t)+.316*charge-.42*loss;
  toss(t*5.13,.77+.48*charge,.053,.04,1.38);
  flick(t*3.72,.83+.4*charge,.153,.059);
 }
 return {frame,reins,tick};
}
