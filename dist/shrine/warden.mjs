// The keeper at the ford. The crown of reeds, the two tears and the little
// travelling icon all echo the damaged mosaic lodged in the cliff.
import {Forge,PI,TAU,sin,cos,shift,lerp,zero,rng,tint,blend,unit,
        METAL,CLOTH,WOOD,MOSAIC,GLOW,SKIN} from './forge.mjs';

import {boot,shoulder as pauldron,loft} from './patrol-armour.mjs';
import {LEATHER,ENAMEL,BROCADE,STEEL,FUR} from './materials.mjs';

const iron='242732',black='11151e',umber='47332b',bronze='735038',copper='a96932',
      gold='d79948',leaf='f8ca75',ruby='ae2017',oxblood='561620',velvet='801822',hide='48251e';
const signs=[-1,1];
const band=(m,points,r,c=gold)=>m.tube(points,r,c,METAL,4);
const rim=(m,points,r,c)=>band(m,[...points,points[0]],r,c);
// Small gilded nail heads need only eight reflecting facets each.
function stud(m,v,r,c=gold){
 const q=[shift(v,-r),shift(v,0,r),shift(v,r),shift(v,0,-r)];
 m.fan(q,c,c===ruby?ENAMEL:METAL,shift(v,0,0,r));m.fan(q.reverse(),c,METAL,shift(v,0,0,-r));
}
const disc=(m,v,r,c,d=0)=>m.rod(v,shift(v,0,0,d||.004),r,r*.94,c,c===black?STEEL:METAL,14);
const lozenge=(m,p,w,h,c=gold,d=.005)=>{
 const [x,y,z]=p;
 m.fan([[x-w,y,z],[x,y+h,z],[x+w,y,z],[x,y-h,z]],c,c===ruby?ENAMEL:METAL,[x,y,z+d]);
};
function hammered(m,path,c=iron,edge=bronze,depth=.009){
 const center=path.reduce((p,a)=>p.map((v,i)=>v+a[i]/path.length),[0,0,0]);
 const inner=path.map(p=>shift(lerp(p,center,.105),0,0,.002));
 m.join(path,inner,edge,METAL);
 m.fan(inner,c,c===iron?STEEL:c==='391c21'?ENAMEL:METAL,shift(center,0,0,depth));
}

// The brow and the bevor taper towards each other at the nose. Roll the
// lids around that same curve, with the far corners higher than the tear
// ducts. Only the iris takes the lamp colour of a river or winter patrol.
function watchfulEye(m,s){
 const at=(x,y,d)=>[s*x*.001,y*.001,(124-7.55e-3*x*x+d)*.001];
 // Sample the aperture more often where the iris meets the lids. The
 // heavy upper lid drops on the shield side; the tear duct turns down.
 const steps=[19,16.5,12,7.3,4.1,2,0,-2,-4.1,-7.3,-12,-16.5,-19];
 const n=2*(steps.length-1);
 const edge=(x,upper)=>{
  const u=x/19,open=1-u*u;
  return 102.4+3.4*u+open*(upper?(4.03+.37*s)*(1-.23*u):-5.74*(1+.17*u));
 };
 const points=Array.from({length:n},(_,i)=>{
  const t=i*TAU/n,x=steps[Math.min(i,n-i)];
  return {x,u:x/19,v:sin(t),r:cos(t),y:edge(x,i<n/2)};
 });
 const contour=(width,h,d,tilt=0,offset=0)=>points.map(({u,v,y})=>{
  const sweep=v>0?1-.29*u:.83+.14*u;
  return at(36.8+offset+width*u,y+h*v*sweep+tilt*u,d-1.4*u*u);
 });
 const socket=contour(38,13,-6,3,5),bone=contour(31,9.8,-1.5,2.7,3);
 const crease=contour(28,7.3,-2.2,2.1,2),fold=contour(26.5,6.2,-1.4,2,2);
 const rim=contour(22,2.15,.98,1.3,1),lid=contour(19,0,.15);
 // Fold the cornea back under the lash. At the centre the upper lid
 // hides a third of the iris, plus the top edge of the pupil.
 const disc=(radius,d)=>points.map(({r,v})=>{
  const x=radius*r,y=102.65+radius*v;
  const h=Math.max(edge(x,false)+.13,Math.min(edge(x,true)-.13,y));
  return at(36.8+x,h,d);
 });
 const iris=disc(7.55,1.02),ring=disc(6.44,1.36),pupil=disc(3.56,2.11);
 // Fade the skin into the soot-dark lining and turn the whites from
 // warm rose at the ducts to cool grey under the shadow of the lashes.
 function wash(outer,inner,shadow,light,taper=0,corner='26131a'){
  function paint(row,i,tones){
   const {v,r}=points[i],p=row[i];
   const c=blend(tones[0],tones[1],.5-.5*v);
   m.v(p,unit([15.1*p[0],.34*v,1]),blend(c,corner,taper*r**4),SKIN);
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   paint(outer,i,shadow);paint(outer,j,shadow);paint(inner,j,light);
   paint(outer,i,shadow);paint(inner,j,light);paint(inner,i,light);
  }
 }
 wash(socket,bone,['0d0e16','15101b'],['583128','864731'],.78);
 wash(bone,crease,['55261f','b26643'],['36191e','5a2220'],.74);
 wash(crease,fold,['1d1217','37161b'],['47231c','763325'],.8);
 wash(fold,rim,['50302a','93422a'],['a06040','f0ab70'],.51);
 m.join(rim,lid,i=>i<n/2?'160e17':'572223',SKIN);
 wash(lid,iris,['7c5249','edbc8f'],['ac9181','fff3c7'],.46,'8a302b');
 m.join(iris,ring,'29161f',SKIN);
 // A dark limbal ring and short spokes break the lamp reflection.
 // The bright spokes, alone, catch the river company's livery.
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  const fire=i>n/2&&i<n-1;
  const stripe=fire?i%2?'da621c':'a14a21':'5c261e';
  m.tri(ring[i],ring[j],pupil[j],stripe,SKIN);
  m.tri(ring[i],pupil[j],pupil[i],fire?'ff9124':'873323',fire?GLOW:SKIN);
 }
 m.fan(pupil,'100e18',SKIN,at(36.8,102.4,2.6));
 // Both corneas return the same point of light. Extend the outer fold
 // into a tapered brush stroke and catch the waterline in broken gold.
 const x=36.8-s*2.25;
 m.fan([at(x-1.37,103.8,2.85),at(x-.52,105.05,2.88),
  at(x+1.37,104.3,2.94),at(x+.68,102.9,2.93)],'fff5d3',GLOW,at(x,104,3.1));
 m.tri(at(36.8+s*3.6,100.5,2.65),at(36.8+s*4.2,99.2,2.71),
  at(36.8+s*5.4,100.9,2.64),'ffdaa2',SKIN);
 const lash=points.slice(0,n/2+1).map(({x,y,u,v})=>{
  const depth=.6+1.9*v-1.05*u*u;
  return [at(36.8+x,y-.29*v,depth),at(36.8+x,y+.27+.94*v,depth-.1)];
 });
 for(let i=1;i<lash.length;i++){
  m.quad(lash[i-1][0],lash[i][0],lash[i][1],lash[i-1][1],'180f16',SKIN);
 }
 m.tri(lid[0],rim[1],at(64,110.5,-.55),'210e18',SKIN);
 m.tri(shift(fold[n-2],0,0,.0006),rim[n-1],at(65,103,-.57),'502320',SKIN);
 m.tri(rim[n-1],shift(fold[n-1],0,0,.0006),at(62,102,-1),'a76440',SKIN);
 for(const i of [14,17,20]){
  const end=lerp(rim[i+1],lid[i+1],.63);
  m.tri(shift(lid[i],0,0,.00035),shift(lid[i+1],0,0,.00035),
   shift(end,0,0,.00045),'ffcb87',SKIN);
 }
}

function helmet(m,neck){
 // Riveted skull, fluted and swept into a narrow crest socket.
 const shape=[[.061,.099,.098,0,-.008],[.125,.104,.108],[.16,.101,.103],
              [.187,.09,.093],[.218,.066,.071],[.235,.037,.046],[.244,.018,.028]];
 m.lathe(zero,shape,(j,i)=>j<1?black:[iron,'32323a','393035',iron][i%4],STEEL,24,0,.84);
 for(let i=0;i<12;i++){
  const t=TAU*i/12;
  const path=shape.slice(1).map(([y,x,z])=>[(x+.001)*sin(t),y,(z+.001)*cos(t)]);
  band(m,path,[.004,.0035,.003,.0026,.002,.001],i%3?bronze:gold);
 }
 // Overlapping neck splints reach the gorget.
 for(let i=0;i<3;i++){
  const h=.023+.036*i,r=.109-.004*i;
  const row=(y,s)=>Array.from({length:15},(_,j)=>{
   const a=PI+(j-7)*.244;
   return [sin(a)*s,y+h+.017*cos(a),cos(a)*(s+.012)-.004];
  });
  m.join(row(-.017,r+.004),row(-.009,r+.005),i===0?gold:bronze,METAL,false);
  m.join(row(-.009,r+.005),row(.046,r-.009),i===1?'33313a':iron,STEEL,false);
 }
 // The shell closes the back. A short lining seals the slit to the cheeks.
 const lining=y=>Array.from({length:13},(_,j)=>{
  const t=(j-6)*.224;
  return [.089*sin(t),y,.035+.075*cos(t)];
 });
 m.join(lining(.079),lining(.134),'080913',CLOTH,false);
 for(const s of signs){
  const pt=(x,y,z)=>[x*s,y,z];
  // Fit the bevor over the bridge of the nose and roll the bottom
  // under a narrow chin. Both halves meet on the same centreline.
  const section=(u,row,d=0)=>{
   const [h,width,depth,cut,rise]=row;
   return pt(u*width,h+rise*u**1.65,depth-cut*u**1.7+d);
  };
  const rows=[
   [.085,.092,.132,.067,.018],[.08,.092,.134,.067,.018],
   [.062,.091,.135,.073,.014],[.039,.087,.132,.072,.011],
   [.013,.074,.124,.071,.012],[-.007,.061,.114,.061,.023],
   [-.013,.06,.109,.059,.023],[-.008,.048,.077,.04,.026]
  ];
  const plate=rows.map(row=>Array.from({length:11},(_,i)=>section(i/10,row)));
  loft(m,plate,(i,j)=>i===0?copper:i===5?gold:i===6?black:j>7?'303039':iron,STEEL);
  // The underside turns back into the lining. Behind the cheek guard
  // these laps meet the rear neck splints, even in profile.
  const side=plate.map(row=>row.at(-1));
  m.join(side,side.map(([x,y,z])=>[x*1.12,y+.022,z-.044]),umber,STEEL,false);
  m.join(plate[7],plate[7].map(([x,y])=>[x,y+.028,.018]),black,CLOTH,false);
  band(m,plate[0],.0027,bronze);
  // Recessed breathing slots alternate with chased flutes. Their ribs
  // follow the same stations as the cheeks, tapering toward the chin.
  for(let i=0;i<4;i++){
   const u=.188+i*.188;
   const at=(j,f,d)=>section(u+.055*f,rows[j],d);
   const cut=[at(1,0,.001),at(2,-.8,.002),at(3,-.67,.002),at(4,0,.001),at(3,.72,.002),at(2,.85,.002)];
   const rim=cut.map(p=>lerp(p,at(2,0,.004),.17));
   m.join(cut,rim,i%2?bronze:copper,METAL);
   m.fan(rim,black,STEEL,at(3,0,.003));
   m.fan([at(1,1,.001),at(2,1.74,.002),at(4,1,.001),at(2,.66,.002)],
    i?copper:gold,METAL,at(2,1.2,.007));
  }
  const temple=[pt(.102,.12,.037),pt(.111,.086,.009),pt(.1,.032,.005),
   pt(.073,.002,.047),pt(.064,.019,.08),pt(.082,.059,.077),pt(.09,.099,.061)];
  hammered(m,temple,umber,bronze,.008);
  band(m,temple.slice(1,6),.0032,gold);
  m.fan([pt(.098,.087,.046),pt(.096,.052,.039),pt(.077,.021,.069),pt(.088,.056,.073)],
   gold,METAL,pt(.1,.057,.063));
  m.rod(pt(.091,.099,.038),pt(.112,.099,.038),.021,.018,copper,METAL,12);
  m.rod(pt(.112,.099,.038),pt(.115,.099,.038),.013,.011,gold,METAL,9);
  stud(m,pt(.115,.099,.038),.007,ruby);
  // An arched brow overhangs the dark eye recess. The wing tips and
  // ruby are seated on the metal, including in a profile close-up.
  const brow=[
   [pt(0,.104,.133),pt(.028,.111,.128),pt(.049,.117,.116),pt(.068,.121,.101),pt(.087,.122,.079),pt(.108,.111,.041)],
   [pt(0,.11,.136),pt(.029,.117,.13),pt(.051,.123,.118),pt(.07,.127,.103),pt(.088,.128,.079),pt(.109,.118,.041)],
   [pt(0,.133,.127),pt(.029,.14,.123),pt(.051,.146,.111),pt(.071,.148,.091),pt(.09,.144,.067),pt(.106,.137,.038)],
   [pt(0,.157,.11),pt(.028,.161,.107),pt(.051,.163,.096),pt(.07,.162,.08),pt(.086,.158,.058),pt(.097,.154,.032)]
  ];
  const bandStart=m.tags.length;
  // Red bole under the chased gold stays outside the company dye
  // swatches even after Glassfen's per-triangle patina.
  loft(m,brow,j=>[gold,'4d3033','46292c'][j],METAL);
  // Follow the three raised studs with one chased field. The virtual
  // panel is stored in 64ths and read only on close desktop views.
  const panels=brow[0].length-1;
  for(let j=0;j<panels;j++){
   const u=bandStart+(panels+j)*6;
   for(const [k,x,y] of [[0,0,0],[1,1,0],[2,1,1],[3,0,0],[4,1,1],[5,0,1]]){
    m.uv[2*(u+k)]=24.0625+.875*(j+x)/panels;
    m.uv[2*(u+k)+1]=10.0625+.875*y;
   }
  }
  m.join(brow[0],brow[0].map(v=>shift(v,0,0,-.024)),bronze,METAL,false);
  band(m,brow[3],.0032,copper);
  for(const [x,y,z] of [[.028,.131,.127],[.055,.138,.109],[.078,.138,.088]])stud(m,pt(x,y,z),.004,leaf);
  watchfulEye(m,s);
  const feather=[pt(.005,.12,.138),pt(.018,.152,.119),pt(.054,.181,.083),pt(.032,.144,.119)];
  m.fan(feather,leaf,METAL,pt(.026,.146,.123));
 }
 const spine=[[0,.216,.07],[.019,.159,.112],[.012,.106,.139],[.011,.061,.138],[0,.015,.128],
              [-.011,.061,.138],[-.012,.106,.139],[-.019,.159,.112]];
 m.join(spine,spine.map(v=>shift(v,0,0,-.015)),bronze,METAL);
 m.fan(spine,gold,METAL,[0,.103,.15]);
 const jewel=[[0,.18,.103],[.013,.151,.123],[0,.131,.14],[-.013,.151,.123]];
 m.join(jewel,jewel.map(v=>shift(v,0,0,-.015)),bronze,METAL);
 m.fan(jewel,ruby,ENAMEL,[0,.157,.136]);
 // A red horsehair fan with separately tapered locks and an arched bronze comb.
 const anchor=(t,d,x=0)=>[x,.15+cos(t)*d,-.019+sin(t)*d];
 const row=d=>Array.from({length:17},(_,j)=>anchor(1.02-2.65*j/16,d));
 for(const side of signs){
  const arch=(d,w)=>row(d).map(p=>shift(p,side*w));
  m.join(arch(.089,.019),arch(.114,.022),bronze,METAL,false);
  band(m,arch(.116,.022),.0045,gold);
  for(let i=0;i<7;i++)stud(m,anchor(.9-.392*i,.103,.023*side),.0045,leaf);
 }
 // Joined cuts of horsehair. Each bundle tapers back and varies just
 // slightly in length so the silhouette breaks without gaps between locks.
 neck.userData.crestStart=m.tags.length;
 const rand=rng(439);
 const locks=Array.from({length:37},(_,i)=>{
  const t=i/36,angle=.97-t*2.53;
  const length=.161+.046*sin(t*PI)+rand(-.009,.009);
  const p=(u,side)=>{
   const width=.018+.006*sin(u*PI)+.004*cos(4*t*PI)+.003*cos(i*PI);
   const v=anchor(angle-u*(.12+.32*t),.106+u*(length-.106),side*width);
   return shift(v,0,-.031*u*u*t,-.012*u);
  };
  return p;
 });
 for(let i=1;i<locks.length;i++){
  const a=locks[i-1],b=locks[i],c=['98101a','b71f1e','c6291f','971619'][i%4];
  for(const s of signs){
   m.quad(a(0,s),b(0,s),b(.64,s),a(.64,s),tint(c,.87),FUR);
   m.quad(a(.64,s),b(.64,s),b(1,s),a(1,s),tint(c,1.04),FUR);
  }
  m.quad(a(1,-1),b(1,-1),b(1,1),a(1,1),c,FUR);
 }
 for(const p of [locks[0],locks.at(-1)])m.quad(p(0,-1),p(0,1),p(1,1),p(1,-1),ruby,FUR);
}
function reliquary(m){
 // A convex wooden kite with an iron spine and three chased border steps.
 const outline=[[0,.407],[.086,.364],[.158,.315],[.206,.244],[.226,.143],
  [.224,-.021],[.205,-.149],[.151,-.273],[.074,-.39],[0,-.483]];
 outline.push(...outline.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
 const shape=(k,d)=>outline.map(([x,y])=>[x*k,y*k,d-.022*(x/.226)**2]);
 const back=shape(.976,-.018),edge=shape(1,.018);
 m.fan(back,hide,WOOD,[0,0,.001]);
 m.join(back,edge,bronze,METAL);
 m.join(edge,shape(.966,.032),gold,METAL);
 m.join(shape(.966,.032),shape(.892,.035),'582921',ENAMEL);
 m.join(shape(.892,.035),shape(.865,.038),gold,METAL);
 m.fan(shape(.865,.038),velvet,BROCADE,[0,0,.066]);
 rim(m,shape(.963,.032),.0045,leaf);
 rim(m,shape(.888,.036),.004,copper);
 const studs=shape(.925,.035);
 for(const [i,p] of studs.entries()){
  stud(m,p,.0066,gold);
  if(i>=3&&i<=14)stud(m,lerp(p,studs[i+1],.5),.0045,copper);
 }
 for(const s of signs){
  const pt=(x,y,z)=>[x*s,y,z];
  m.rod(pt(.022,-.351,-.025),pt(.139,.246,-.035),.014,.012,umber,WOOD,6);
  m.rod(pt(.008,-.315,-.027),pt(.136,.225,-.038),.005,.004,bronze,METAL,5);
  for(const h of [-.133,.075])m.box([s*.079,h,-.028],[.049,.037,.021],bronze,METAL);
  // A pair of engraved leaves at each side of the icon.
  for(let i=0;i<5;i++){
   const h=.19-i*.061,x=.173-.012*(i===0);
   m.fan([pt(x-.008,h-.032,.058),pt(x+.014,h+.009,.05),pt(x+.011,h+.026,.052),pt(x-.008,h,.058)],
     i%2?copper:gold,METAL,pt(x+.002,h,.061));
  }
  band(m,[pt(.157,.165,.058),pt(.163,-.061,.056),pt(.14,-.146,.053),pt(.019,-.346,.054)],.0037,gold);
  const blade=[pt(.018,-.141,.089),pt(.148,-.079,.057),pt(.106,-.179,.057),pt(.018,-.32,.06)];
  hammered(m,blade,'391c21',copper,.009);
  for(let i=0;i<4;i++){
   const p=lerp(blade[1],blade[3],.15+.16*i);
   m.tri(pt(.024,-.15-i*.039,.088-.005*i),p,shift(p,-.021*s,.004,.006),gold,METAL);
  }
 }
 m.rod([0,-.169,-.055],[0,.046,-.055],.017,.018,hide,LEATHER);
 for(const h of [-.166,.043])m.rod([0,h,-.055],[0,h,.011],.018,.014,bronze,METAL);
 // The cropped queen is recessed within a gilded arch. The base of this
 // painted panel forms a point, as on a processional banner.
 const arc=(r,d)=>Array.from({length:25},(_,i)=>[r*cos(i*PI/24),.146+r*sin(i*PI/24),d]);
 const nave=(r,d)=>[...arc(r,d),[-r,-.035,d],[-.65*r,-.085,d],[0,-.121,d],[r*.65,-.085,d],[r,-.035,d]];
 const panel=nave(.133,.078);
 m.join(nave(.163,.051),nave(.153,.072),bronze,METAL);
 m.join(nave(.153,.072),nave(.146,.083),gold,METAL);
 m.join(nave(.146,.083),nave(.137,.082),black,STEEL);
 m.join(nave(.137,.082),panel,leaf,METAL);
 const uv=([x,y])=>[.5+x*2.39,.33+y*2.39];
 const center=[0,.119,.078];
 for(let i=0;i<panel.length;i++){
  const a=panel[i],b=panel[(i+1)%panel.length];
  m.tri(center,a,b,leaf,MOSAIC,null,[uv(center),uv(a),uv(b)]);
 }
 // Small enamel tesserae form a second, blue arch inside the nails.
 // Their inner radius clears the painted queen even at the keystone.
 for(const [i,p] of arc(.151,.081).entries()){
  if(i%2===0)stud(m,p,.0058,i%4?gold:leaf);
  else{
   const at=(d,r,z)=>[cos((i+d)*PI/24)*r,.146+sin((i+d)*PI/24)*r,z];
   m.fan([at(0,.138,.083),at(-.68,.142,.083),at(0,.146,.084),at(.68,.142,.083)],
    i%4===1?'327c84':'255769',ENAMEL,at(0,.142,.086));
  }
 }
 for(const s of signs)for(const h of [-.031,.137]){
  const p=[.146*s,h,.079];m.box(p,[.039,.014,.017],gold,METAL);
  lozenge(m,shift(p,0,0,.009),.009,.013,ruby);
 }
 lozenge(m,[0,.318,.069],.033,.048,gold,.013);
 lozenge(m,[0,.318,.083],.014,.025,ruby,.009);
 lozenge(m,[0,-.219,.071],.046,.155,copper,.02);
 lozenge(m,[0,-.206,.084],.028,.121,leaf,.018);
 disc(m,[0,-.167,.078],.048,bronze,.019);
 disc(m,[0,-.167,.097],.04,gold,.01);
 disc(m,[0,-.167,.108],.029,black,.006);
 m.oval([0,-.167,.114],[.02,.024,.016],ruby,ENAMEL,9,5);
}
// Overlapping waist lames, then a blackened cuirass with a chased wing on
// each side of the keel. Their lower edges curve down over the belt.
function breastplate(m){
 m.lathe(zero,[[-.033,.136,.096],[.147,.117,.091],[.286,.162,.116],
                [.37,.15,.097],[.46,.079,.077]],black,CLOTH,16);
 m.lathe(zero,[[.008,.145,.112],[.016,.147,.114],[.067,.14,.109],[.074,.136,.106]],
          j=>[copper,hide,bronze][j],LEATHER,18,0,.65,null,false);
 for(let i=-3;i<=3;i++){
  const t=i*.44;
  m.box([.145*sin(t),.042,.115*cos(t)],[i===0?.077:.018,.059,.011],i===0?copper:bronze,METAL,t);
  stud(m,[.146*sin(t),.043,.12*cos(t)],.006,leaf);
 }
 m.box([0,.043,.123],[.063,.043,.008],black,STEEL);
 lozenge(m,[0,.043,.129],.028,.018,gold);
 for(let i=0;i<3;i++){
  const y=.068+i*.042,r=.139+.01*i;
  const warp=(p,t)=>shift(p,0,.017*Math.abs(sin(t))-.019*cos(t*2),0);
  m.lathe([0,y,0],[[0,r,r*.788],[.007,r+.003,r*.805],[.019,r,.788*r],[.069,r-.006,r*.771]],
     j=>j===0?copper:j===1?bronze:i===1?'303039':iron,STEEL,18,0,.69,warp,false);
 }
 const ribs=[[.18,.148,.126],[.189,.157,.132],[.204,.159,.133],
             [.26,.181,.147],[.32,.19,.139],[.361,.179,.116],[.396,.123,.093],[.418,.077,.072]];
 const shell=(p,t,i,j)=>shift(p,0,-.045*Math.pow(Math.max(cos(t),0),6)*(1-j/7),.007*cos(2*t));
 m.lathe(zero,ribs,j=>[gold,bronze,'343138',iron,'302e35',bronze,black][j],STEEL,24,0,.84,shell,false);
 const at=(t,j,d=0)=>{
  const [y,x,z]=ribs[j];
  return shell([(x+d)*sin(t),y,(z+d)*cos(t)],t,0,j);
 };
 for(const s of signs){
  const pt=(x,y,z)=>[x*s,y,z];
  for(let i=0;i<5;i++){
   const k=i*.103;
   const source=pt(.013,.233+.014*i,.159);
   const tup=at(s*(.29+k),4,.005),end=at(s*(.42+.143*i),5,.008);
   const lower=at(s*(.33+k),3,.012);
   m.fan([source,tup,end,lower],i%2?copper:bronze,METAL,shift(lerp(lower,tup,.52),0,0,.009));
   band(m,[source,lower,end],[.001,.002,.001],gold);
  }
  for(const t of [.86,1.22,1.56,1.86]){
   band(m,[1,2,3,4,5].map(j=>at(s*t,j,.002)),[.002,.003,.004,.003,.002],bronze);
   stud(m,at(s*t,2,.005),.005,gold);
  }
  const pos=pt(.135,.353,.094);
  disc(m,pos,.034,bronze,.013);
  disc(m,shift(pos,0,0,.014),.028,gold,.007);
  disc(m,shift(pos,0,0,.021),.021,black,.004);
  lozenge(m,shift(pos,0,0,.025),.012,.02,ruby);
 }
 const heart=[0,.265,.164];
 lozenge(m,[0,.253,.148],.039,.109,bronze,.034);
 lozenge(m,heart,.033,.061,gold,.022);
 lozenge(m,[0,.265,.183],.019,.039,ruby,.014);
 // Heavy folded collar forms a distinct red band beneath the mask.
 m.lathe(zero,[[.374,.141,.098],[.412,.123,.105],[.467,.088,.08],[.513,.071,.068]],oxblood,CLOTH,18);
 for(let i=0;i<3;i++){
  const y=.366+i*.027,x=.161-.02*i,z=.129-.007*i;
  m.lathe([0,y,0],[[0,x*.88,z*.93],[.014,x,z],[.034,x*.96,z*.979],[.052,x*.75,z*.87]],
   j=>tint([velvet,'961921','a21c17'][i],[.72,1.06,1][j]),i===1?CLOTH:BROCADE,24,0,.68,
   (p,t)=>shift(p,0,-.035*cos(t)+.018*sin(2*t+.98*i)+.008*cos(3*t),.005*sin(4*t+i)),false);
 }
}

// Each limb is one continuous draw. Keep the original joint planes so the
// spear hand, boot sole and fitted shield can follow the existing rig.
function binding(m,y,h,x,z,c,tag=METAL){
 m.lathe(zero,[[y,x,z],[y+h,x,z]],c,tag,12,0,.24,null,false);
}
function bracer(m,s){
 m.oval(zero,[.059,.056,.058],iron,STEEL,9,5,.73);
 m.lathe(zero,[[-.196,.04,.042],[-.14,.048,.05],[-.08,.059,.063],[-.023,.064,.068]],hide,LEATHER,12,0,.79,null,false);
 for(const y of [-.18,-.147,-.053]){
  const r=.048+(y+.18)*.14;
  binding(m,y,.013,r,r+.004,copper);
  binding(m,y+.002,.004,r+.001,r+.005,gold);
 }
 // The central ridge of the vambrace mirrors the flutes in the visor.
 const p=(u,v,d=0)=>{
  const t=s*(.76+u*.88),r=.053+v*.019+d;
  return [r*sin(t),-.154+.125*v-.016*Math.abs(u),r*cos(t)];
 };
 for(let i=0;i<6;i++){
  const u=i/3-1,v=(i+1)/3-1;
  m.quad(p(u,0),p(v,0),p(v,1),p(u,1),i%2?iron:'343138',STEEL);
  band(m,[p(u,.03,.002),p(u,.95,.002)],[.0014,.0025],i===3?gold:bronze);
 }
 for(const v of [.17,.84])stud(m,p(0,v,.004),.005,leaf);
}
function greave(m,s){
 // Follow the calf into the ankle. A domed kneecop joins the front
 // of the shin and carries an inset lozenge on its central ridge.
 m.lathe(zero,[[-.248,.05,.056],[-.181,.046,.059],[-.131,.061,.076,0,-.007],
  [-.083,.065,.084,0,-.006],[-.042,.061,.078],[-.01,.057,.065]],'44352a',LEATHER,12,0,.86,null,false);
 const rows=[[-.064,.036,.034],[-.056,.05,.048],[-.035,.063,.056],[.004,.069,.064],
  [.037,.064,.059],[.054,.056,.049],[.062,.046,.035],[.069,.011,.012]];
 m.lathe([0,0,.046],rows,i=>[bronze,gold,'343138',iron,'303039',gold,bronze][i],STEEL,12,0,.81,
  (p,t,i)=>shift(p,0,(i<3?-.008:.006)*cos(t),.004*cos(2*t)));
 const frame=[[0,.055,.096],[.042,.006,.093],[0,-.05,.098],[-.042,.006,.093]];
 const edge=frame.map(p=>lerp(p,[0,.003,.128],.5));
 m.join(frame,edge,gold,METAL);
 m.fan(edge,ruby,ENAMEL,[0,.004,.122]);
 for(const y of [-.22,-.074]){
  const r=y===-.22?.056:.068;
  binding(m,y,.019,r,r+.015,bronze);
  binding(m,y+.004,.004,r+.001,r+.016,gold);
  stud(m,[s*r*.7,y+.011,(r+.015)*.71],.006,gold);
 }
 const p=(t,u)=>{
  const a=u*1.155;
  return [sin(a)*(.056+.014*t+.003*sin(PI*t)),-.213+.152*t+.023*Math.abs(u),cos(a)*(.074+.015*t)];
 };
 loft(m,[0,.54,1].map(t=>Array.from({length:9},(_,i)=>p(t,i/4-1))),
  (j,i)=>i%2?iron:'303039',STEEL);
 for(const u of [-1,0,1])band(m,[p(0,u),p(.54,u),p(1,u)],u?.002:.004,u?copper:gold);
 for(const d of signs)for(const y of [.23,.52]){
  m.tri(p(y,0),p(y+.26,d*.5),p(y+.17,0),gold,METAL);
 }
}
function surcoat(m){
 m.lathe(zero,[[-.226,.184,.146],[-.137,.167,.134],[.024,.131,.103]],oxblood,BROCADE,20,0,.29,
  (p,t)=>shift(p,0,.012*sin(t*4),.011*sin(t*6)));
 for(let i=1;i<14;i++){
  const t=i*TAU/14;
  for(let j=0;j<3;j++){
   const y=-.204+j*.067+.021*(1-Math.abs(sin(t)));
   const p=(a,h,d=0)=>{
    const x=.148-(y+h)*.208+d;
    return [sin(t+a)*x,y+h,cos(t+a)*(x-.029)];
   };
   const bottom=[p(-.22,.026),p(-.147,.005),p(0,-.012),p(.147,.005),p(.22,.026)];
   const top=[p(-.22,.103,-.012),p(-.147,.095,-.012),p(0,.098,-.012),p(.147,.095,-.012),p(.22,.103,-.012)];
   const mid=bottom.map(v=>shift(v,0,.009));
   m.join(bottom,mid,j?bronze:copper,METAL,false);
   m.join(mid,top,j===1?'363036':iron,STEEL,false);
   if(j===0)stud(m,p(0,.019,.004),.0045,gold);
  }
 }
 const panel=[[-.052,.01,.111],[.052,.01,.111],[.06,-.195,.172],[0,-.262,.18],[-.06,-.195,.172]];
 m.panel(panel,velvet,BROCADE,.006);
 rim(m,panel,.0045,copper);
 lozenge(m,[0,-.13,.168],.017,.09,gold);
 for(const s of signs)band(m,[[s*.017,-.02,.13],[s*.036,-.112,.16],[s*.018,-.179,.174]],[.004,.003,.001],gold);
}

function cloak(m){
 // Cut deep, unequal tears through the trailing hem. All vertices remain in
 // chest space, so the existing wind and ground solver can fold the cloth.
 const rand=rng(206),n=38,heights=Array.from({length:n+1},(_,i)=>
  .866+.049*sin(i*.54)+rand(-.018,.021)-({3:.085,8:.168,11:.063,19:.115,22:.046,28:.173,33:.089,36:.15}[i]||0));
 const silk=(i,v)=>{
  const t=i/n,u=2*t-1;
  const h=.853*v+(heights[i]-.853)*v**12;
  const w=u*(.144+.236*v)+v*v*.052;
  const fold=sin(u*14+v*1.94)+.41*sin(u*24-v*3.2);
  return [w,.401-h+.084*v*v*u+.013*fold*v,-.126-.34*v*v-.157*v+u*u*(.066+.026*v)+(.006+.027*v)*fold-.033*sin(Math.min(1,v*3.4)*PI)];
 };
 const knot=[0,.09,.19,.272,.355,.438,.52,.601,.681,.763,.803,.823,.859,.87,.94,1];
 for(let i=0;i<n;i++)for(let j=1;j<knot.length;j++){
  const lo=knot[j-1],hi=knot[j],edge=i===0||i===n-1;
  const dye=blend('6d131e','b11f1f',.48+.38*sin(i*.93)+.14*cos(3*i));
  const trim=j===11||j===13||edge;
  const c=trim?(edge?'a05732':'d39848'):j===12?'481926':tint(dye,1.08-.15*hi);
  m.quad(silk(i,lo),silk(i+1,lo),silk(i+1,hi),silk(i,hi),c,trim||j>13?CLOTH:BROCADE);
 }
 for(let i=2;i<n-1;i+=2){
  const pt=(i,t)=>shift(silk(i,t),0,0,-.002);
  m.quad(pt(i-1,.842),pt(i,.814),pt(i+1,.842),pt(i,.865),gold,CLOTH);
 }
}
function spear(m){
 // Keep the pivot, tip and ferrule exactly where the combat IK expects.
 m.rod([0,-.616,0],[0,.946,0],.018,.015,hide,WOOD,10);
 m.lathe(zero,[[-.64,.006],[-.591,.023],[-.579,.024],[-.565,.021],[-.521,.018]],
   j=>[bronze,gold,copper,iron][j],METAL,10);
 for(const y of [-.54,-.27,-.112,.13,.31,.695,.761,.833,.932]){
  m.lathe([0,y,0],[[0,.021],[.005,.023],[.013,.023],[.018,.02]],j=>[bronze,gold,copper][j],METAL,9);
 }
 for(const s of signs){
  const helix=Array.from({length:34},(_,i)=>[.018*cos(i*.61*s),-.106+.0069*i,.018*sin(i*.61*s)]);
  m.tube(helix,.003,s===1?bronze:umber,LEATHER,3);
 }
 m.lathe(zero,[[.747,.018],[.829,.022],[.868,.024],[.896,.017],[.951,.028],[.966,.023]],
   j=>[iron,bronze,gold,iron,bronze][j],METAL,10);
 for(const s of signs){
  const base=[0,.93,s*.019],mid=[0,1.036,s*.025],tip=[0,1.305,0];
  for(const k of signs){
   const barb=[.056*k,1.013,0],root=[.021*k,.939,0],edge=[.037*k,1.134,0];
   m.quad(base,root,barb,mid,k===1?'81736a':'d5cab2',STEEL);
   m.quad(mid,barb,edge,[0,1.126,s*.019],k===1?'a8977c':'f6e2b9',STEEL);
   m.tri(edge,tip,[0,1.126,s*.019],k===1?'d1be9f':'ece3c8',STEEL);
   m.tri([.01*k,.977,.022*s],[.039*k,1.019,.011*s],[.008*k,1.106,.02*s],bronze,METAL);
   m.fan([[k*.018,.939,0],[k*.067,.868,0],[k*.052,.91,0],[k*.069,.952,0]],gold,METAL,[k*.043,.928,s*.008]);
  }
  band(m,[base,mid,[0,1.207,s*.009]],[.011,.005,.001],gold);
 }
 lozenge(m,[0,.98,.028],.017,.041,ruby,.009);
 // Two cut streamers bound beneath the wings of the spear. The fold is
 // biased outward to clear the visor when the haft slides through the hand.
 for(let k=0;k<2;k++){
  const p=(u,v)=>{
   const t=u*(1-.15*u**4*(1-Math.abs(v)));
   const wave=sin(7.5*t+k*.96);
   const w=.026*t+.013;
   return [.015+(.286-k*.097)*t+.019*wave,.803-t*(.214+.149*k)+wave*t*.07+w*v,-t*(.172+.068*k)+wave*.04+t*v*.016];
  };
  for(let i=0;i<16;i++)for(let j=0;j<4;j++){
   const lo=i/16,hi=(i+1)/16,f=[-1,-.77,0,.85,1];
   m.quad(p(lo,f[j]),p(lo,f[j+1]),p(hi,f[j+1]),p(hi,f[j]),[copper,k?velvet:ruby,k?oxblood:'9f1213',gold][j],j===1||j===2?BROCADE:CLOTH);
  }
 }
 m.oval([0,.813,0],[.03,.026,.03],ruby,LEATHER,9,5);
}

function replace(mesh,make){
 const batch=new Forge();make(batch);
 mesh.geometry.dispose();mesh.geometry=batch.geometry();mesh.scale.setScalar(1);
}
export function dressWarden(a,art){
 if(a.id!=='mire')return a;
 const skin=g=>g.children.find(c=>c.isMesh);
 replace(skin(a.neck),m=>helmet(m,a.neck));
 replace(skin(a.torso),breastplate);
 replace(skin(a.rig),surcoat);
 replace(a.cape,cloak);
 replace(a.sword,spear);
 for(const {shoulder,elbow,sign} of a.arms){
  replace(skin(shoulder),m=>pauldron(m,sign));
  replace(skin(elbow),m=>bracer(m,sign));
  skin(elbow).scale.set(.91,1,.91);
 }
 for(const {shin,thigh,foot,sign} of a.legs){
  replace(skin(shin),m=>greave(m,sign));
  replace(skin(foot),m=>boot(m,sign));
  skin(shin).scale.set(.907,1.206,.926);
  skin(thigh).scale.set(.94,1.19,.94);
  skin(foot).scale.set(.941,1,1);
 }
 replace(a.guard,m=>{const panel=new Forge();reliquary(panel);m.stamp(panel,zero,.16)});
 // The higher grip keeps the point clear as the hand descends to the floor.
 a.guard.position.set(-.023,.074,.057);
 a.guard.scale.setScalar(.9);
 return a;
}
