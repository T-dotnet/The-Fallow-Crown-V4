// The Last Key · Captain Veyra's likeness. The portrait plane and the cut
// of the cheeks share millimetre coordinates. The profile remains sculpted
// when the camera travels past the edge of the painted front.
import {portraitInk} from './portrait-ink.mjs';
import {paintVeyra} from './painted-head.mjs';
import {throatTone} from './foreshore-veyra-regalia.mjs';
import {TAU,sin,cos,zero,rng,clamp,smooth,unit,lerp,shift,METAL,GLAZE} from './forge.mjs';
import {sculpt,ear} from './court-sculpt.mjs';
import {line,wire,reflect,seal,star,sides,lock,leaf,light,bole,deep,
 blue,red,darkRed,carve,joint,flutter} from './foreshore-veyra-craft.mjs';
import {ENAMEL,FUR,STEEL} from './materials.mjs';

const bronze='a8522b',ink='20121b',hair='311b1c',shine='854227';

function complexion(paint){
 const material=portraitInk(paint,'Veyra',underpainting,{grid:320,size:768,large:1280});
 return paintVeyra(material,paint);
}
// The upper lid shades both the amber and the whites. Paint the light in
// the same place on both corneas, even though their local frames mirror.
function gaze(g,s,r,{wash,cut,stroke,dab}){
 const lift=s>0?1.6:-1.1;
 g.save();g.translate(0,lift);
 wash('4b1923e1',33,145,38,21);
 wash('4c1d21cf',62,147,25,15);
 wash('a75a43b0',44,151,19,10);
 wash('ffd19885',52,158,24,6);
 // A short, low inner brow and broken hairs at the arch.
 cut('49211dbd','M9 157Q25 155 44 167Q56 173 76 164Q60 177 44 174L19 164Z');
 cut('2a161d','M11 161Q23 160 41 169Q54 176 74 165Q58 171 48 166C37 162 25 154 14 157Z');
 for(let i=0;i<23;i++){
  const x=11+i*2.36,y=157+10*Math.sin((x-10)*.032)**2+r(-.9,1.5);
  const dx=Math.min(10,(x-10)*.44)+r(-2,1.5),dy=6.8-.18*(x-11);
  stroke(r.pick(['25101adb','52251cc2','733626a3']),r(.41,1.13),
   'M'+x+' '+y+'q'+(.32*dx)+' '+(.74*dy)+' '+dx+' '+dy);
 }
 stroke('532020ad',1.38,'M9 155Q15 154 14 152 M21 141Q38 159 59 146 M53 146L65 147');
 stroke('f0a5779f',1.41,'M22 140Q39 155 55 145 M47 152L56 151');
 g.restore();
 g.save();g.translate(0,lift*.4);
 wash('56191fd6',39,133,31,12);
 wash('f6996fbb',37,126,22,6);
 cut('632227','M16 133Q31 146 44 144L61 141Q40 121 20 131Z');
 const opening='M18 133C26 140 37 145 55 141Q36 127 18 133Z';
 cut('d3af8f',opening);
 g.save();g.clip(new Path2D(opening));
 wash('fff4cf',36,133,18,7);
 wash('99554ccb',19,134,9,6);
 const a=36.3-.92*s;
 dab('24141e',a,137.5,7.8,8.1);
 dab('985127',a,137.1,6.41,6.97);
 wash('ffbd50',a,132.9,6.12,4.45);
 for(let i=0;i<30;i++){
  const angle=TAU*i/30;
  dab(r.pick(['58271ec9','ffdb8698','d48d3791']),a+5.34*cos(angle),137+5.61*sin(angle),
   r(.67,1.6),r(.2,.52),angle);
 }
 dab('170f19',a,137.8,3.82,4.43);
 wash('1a0d1bf7',a,143,26,7.23);
 dab('fff9e4',a-2.67*s,139.11,1.48,1.35);
 dab('ffeec2',a-4.51*s,137.75,.56,.52);
 dab('ffc984c2',a+2.66*s,133.24,.88,.54);
 g.restore();
 cut('25101a','M16 132C29 146 41 145 53 144L66 148 57 141Q38 146 16 132Z');
 cut('29141cda','M48 144Q58 145 63 151L58 145 67 148 55 141Z');
 stroke('492025c9',.92,'M52 142L62 142 M46 143L56 148 M30 141L34 144 M56 141L64 144');
 stroke('642327d7',1.1,'M20 132Q38 128 56 141 M52 136L59 139 M56 135L65 138');
 stroke('ffcf9ad4',1.02,'M20 131Q31 128 39 131 M43 132L49 135');
 dab('ffe5b8',20.4,133.4,1.45,.67);
 wash('7e302d97',41,122,23,3.7);
 stroke('762a229a',1.2,'M27 125Q40 120 56 131 M52 123L67 130 M62 135L75 134');
 stroke('ffc58da7',1.47,'M27 123Q37 120 48 124 M60 130L72 131');
 g.restore();
}
function underpainting(g){
 const r=rng(31732);
 function wash(col,x,y,w,h){
  g.save();g.translate(x,y);g.scale(w,h);
  const a=g.createRadialGradient(0,0,.03,0,0,1);
  a.addColorStop(0,'#'+col);a.addColorStop(1,'#'+col.slice(0,6)+'00');
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
 }
 const cut=(c,d)=>{g.fillStyle='#'+c;g.fill(new Path2D(d))};
 const stroke=(c,w,d)=>{g.strokeStyle='#'+c;g.lineWidth=w;g.stroke(new Path2D(d))};
 const dab=(c,x,y,w,h,a=0)=>{g.fillStyle='#'+c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()};
 g.lineCap='round';
 g.fillStyle='#773f30';g.fillRect(-160,0,320,320);
 wash('d67d52',0,107,112,167);wash('f3aa75',-8,97,89,137);
 wash('ffca8ab1',-11,109,36,84);wash('e4a16d',-5,19,34,22);
 wash('ffce9473',-11,24,21,8);wash('73222ab1',0,36,27,7.3);
 wash('381624ed',1,198,121,48);wash('ffd29c82',-8,166,38,22);
 wash('582027ce',0,-4,99,19);
 for(const s of sides){
  g.save();g.scale(s,1);
  wash('94372dc0',67,98,38,45);wash('bf493cb4',49,106,35,22);
  wash('ffc287ad',53,113,25,15);wash('54211fdd',42,145,45,23);
  wash('591d25bd',76,76,36,47);wash('7a2e23c4',15,116,12,32);
  wash('6a302699',51,66,24,32);wash('ffa27865',27,63,12,23);
  cut('63272436','M13 144L34 151 64 153 85 146 55 139 33 137 16 127 14 112 8 116Z');
  cut('852b2b32','M40 86L72 108 91 117 72 88 47 68 48 60 33 75Z');
  cut('ffcd8c3a','M24 111L62 117 71 125 68 112 36 96 53 110Z');
  cut('6520272d','M12 85L21 84 26 70 34 51 20 73Z');
  stroke('76292085',1.27,'M19 84Q24 79 29 68 M32 58L35 51 M65 118L77 114');
  stroke('ffca817b',1.45,'M21 86L28 76 M41 96L66 106 M46 115L59 121');
  // Dry ochre strokes follow the cheekbone instead of the UV grid.
  for(let i=0;i<96;i++){
   const x=r(19,81),y=r(76,106)+.28*(x-19);
   dab(r.pick(['641c2322','ffdca528','a9483626']),x,y,r(.5,2.55),r(.25,.94),r(.13,.58));
  }
  gaze(g,s,r,{wash,cut,stroke,dab});
  // The wing of each nostril rolls around the hollow underneath.
  wash('7e2822c8',11,88,14,6);wash('eca16bbc',15,94,6,5);
  cut('7528266c','M13 110Q15 97 19 91L13 85 6 83 15 92Z');
  cut('48201d','M4 87C10 90 13 93 16 88L12 89 6 86Z');
  stroke('782a2399',1.29,'M17 94Q21 88 15 86 M5 85L9 83');
  stroke('ffd397b2',1.47,'M11 94Q16 96 17 93 M5 80L7 69');
  g.restore();
 }
 wash('ffcf8dce',-2,118,9,30);
 wash('f9b27e',-1,95,12,9);
 dab('ffe2adc4',-2.1,96,4.39,1.89);
 wash('69212898',0,75,4,10);
 wash('86292888',0,55,36,13);
 cut('913033','M-31 54Q-14 64 -7 64L0 62 7 64Q15 64 29 53L17 52 -8 54Z');
 cut('c95749','M-26 54L-4 56 25 53Q16 44 4 44Q-13 43 -26 54Z');
 wash('ec8660b2',-5,49,16,5);
 cut('40161e','M-31 54Q-14 58 -10 57L1 55 8 57Q16 57 30 53L22 53Q13 55 9 54L2 52 -10 54Z');
 stroke('ffab85cc',1.27,'M-13 50L-7 49 M-4 49L4 49 M7 49L9 50 M-9 64L-4 63');
 stroke('73212a8a',1.1,'M-27 53L-20 48 M24 53L17 47 M-12 56L-10 60 M7 55L9 59');
 for(const x of [-29,28])wash('4d1525cc',x,53,5,3.5);
 // A healed diagonal cut sits just below the lower lid. Three pairs
 // of punctures interrupt the thin, raised edge on the light side.
 const scar='M69 121Q64 105 53 91L50 78 40 62';
 stroke('67212357',5.4,scar);
 stroke('782b29ce',2.12,scar);
 stroke('ffbe87cc',1.83,'M70 121Q65 105 54 91L51 78 41 62');
 stroke('ffe2afba',1.05,'M65 107L61 101 M55 93L52 81 M47 72L44 67');
 for(const [x,y] of [[60,101],[53,90],[49,79]]){
  dab('6523288c',x,y,5.77,1.13,-.49);
  dab('ffc494cc',x+.19,y+1.1,4.67,.86,-.49);
  for(const s of sides)dab('58232ac2',x+s*4.51,y-s*2.36,.88,.93);
 }
 for(let i=0;i<4800;i++){
  const x=r(-98,98),y=r(4,194);
  g.fillStyle=i%2?'#30081217':'#fff0c51f';
  g.fillRect(x,y,r(.21,1.9),r(.32,1.1));
 }
}
function likeness(m){
 // Keep the 320 mm portrait registered to the eyes, cheek seam and mouth.
 // The nape rolls into the mantle behind the turn of the jaw.
 const profile=[[-38,22,21,-13],[-26,34,32,-12],[-16,40,36,-11],[-9,41,40,-5],
  [-5,39,56,5],[-2,37,67,17],[0,36,70,23],[6,39,72,28],[13,46,76,30],
  [28,60,81,25],[51,74,93,17],[82,86,106,4],[103,94,109,2],[118,97,113,0],
  [138,97,111,0],[159,98,116,-1],[177,98,120,-3],[212,99,113,-9],[243,91,102,-17],
  [269,65,73,-20],[286,36,43,-17],[291,10,16,-14]];
 const levels=[-38,-26,-16,-9,-5,-2,0,3,7,12,17,22,28,36,40,44,48,51,54,57,60,
  63,66,70,76,81,85,89,92,95,99,104,110,116,121,125,128,131,134,137,140,143,
  146,149,152,155,159,163,168,173,181,192,207,225,243,257,269,281,288,291];
 const relief=(x,y,signedX)=>{
  const hill=(w,h,rx,ry)=>Math.exp(-(((x-w)/rx)**2+((y-h)/ry)**2));
  // The outside corner rests further forward than the temple. Cut a
  // tilted upper and lower rim around the ball to keep a clear profile.
  const u=(x-36)/19,angle=(signedX>0?.64:-.44)+4*u;
  const upper=137+angle+5.6*(1-u*u),lower=137+angle-5*(1-u*u);
  const socket=7*hill(33,159,28,10)-11*hill(35,139,25,14)+6*hill(57,135,20,18);
  const lids=9*hill(36,137,16,8)+3*hill(36,upper,18,2.8)-2*hill(36,upper+4,18,2.9)
   +2.7*hill(36,lower,17,2.8)-1.5*hill(36,lower-4,17,2.5);
  const cheek=12*hill(55,110,25,20)-5*hill(55,70,19,19)-2.8*hill(21+(83-y)*.41,69,4,18);
  // A rounded tip, side wings and a supporting column below the nostrils.
  const nose=15*hill(0,94,16,14)+14*hill(0,118,13,29)+8.5*hill(14,91,7,6)
   +5*hill(0,79,8,10)-3*hill(11,87,4,3)+1.6*hill(5,74,3,7)-.9*hill(0,74,3,6);
  const lips=6*hill(6,60,18,6)+6*hill(0,49,20,5)-1.8*hill(0,55,18,2)
   -3*hill(28,54,6,5)-3*hill(0,37,19,5)+6*hill(0,19,23,11);
  const scar=signedX>0?hill(40+(y-62)*.49,92,3.4,21):0;
  return socket+lids+cheek+nose+lips-1.37*scar;
 };
 const first=m.pos.length;
 sculpt(m,{profile,levels,relief,grid:320,skin:bronze,shadow:'73331d'});
 // The jaw rotates independently of the throat. At the intersection
 // blend the downward-facing normals into the rising neck muscle, whose
 // centre is 18 mm behind this pivot. The seam rises from the hollow
 // under the chin to the end of the jaw in front of each ear.
 for(let i=first;i<m.pos.length;i+=3){
  const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2]+.018;
  if(y>=.078||y<=-.03)continue;
  const radius=Math.hypot(x,z),angle=Math.abs(x)/(radius||1);
  const side=smooth(.14,.95,angle),rise=.046*side;
  const tendon=smooth(.775,.987,angle)*smooth(.016,.048,y);
  const k=smooth(.017,-.004,y-rise)*smooth(.098,.059,radius);
  const throat=unit([x,.005-.013*side+.026*tendon,z]);
  const n=unit(lerp(m.norm.slice(i,i+3),throat,k*.96));
  const shade=smooth(.04+.036*side,.003+rise,y)*(.306+.694*smooth(.104,.067,radius));
  const tone=lerp(m.tone.slice(i,i+3),throatTone(x,y+.566,z),shade);
  for(let j=0;j<3;j++){m.norm[i+j]=n[j];m.tone[i+j]=tone[j]}
 }
 for(const s of sides){
  const F=reflect(s);
  ear(m,s,.099,.105,-.003,bronze,'69291d');
  m.oval(F(.109,.077,.011),[.007,.009,.006],light,METAL,6,3);
  const loop=t=>F(.111+.009*sin(t*TAU),.057+.018*cos(t*TAU),.01+.013*sin(t*TAU));
  wire(m,line(16,loop),.0023,leaf);
  m.oval(loop(.5),[.007,.005,.007],leaf,METAL,7,3);
  m.oval(F(.111,.031,.01),[.005,.008,.005],'188d86',GLAZE,7,4);
 }
}
function helmet(m){
 // Hammered cap with a projecting brow, a raised cheek hinge and a
 // longitudinal comb. The crest runs over the crown and down the nape.
 const levels=[[.146,.116,.14],[.151,.123,.149],[.164,.122,.147],[.171,.119,.144],
  [.207,.118,.139],[.227,.115,.133],[.257,.097,.115],[.284,.065,.083],[.297,.03,.046]];
 const shape=(p,a,i,j)=>shift(p,0,(.046*cos(a)+.008*cos(3*a))*clamp(1-j/8),-.014+.016*clamp(cos(a))**4*clamp(1-j/3));
 m.lathe(zero,levels,j=>[bole,light,leaf,deep,blue,'163e83',deep,leaf][j],ENAMEL,28,0,.7,shape);
 const peak=(u,v)=>{
  const a=1.28*u;
  return [.118*sin(a),.2+.056*v-.038*u*u-.018*Math.abs(u),.14*cos(a)+.024*(1-v)-.014-.01*v];
 };
 m.join(line(18,t=>peak(2*t-1,0)),line(18,t=>peak(2*t-1,1)),deep,STEEL,false);
 for(const v of [0,1])wire(m,line(18,t=>peak(2*t-1,v)),v===0?.0048:.0034,v===0?light:leaf);
 for(const s of sides){
  const F=reflect(s);
  for(let i=1;i<=5;i++){
   const k=i*.169;
   star(m,(x,y)=>shift(peak(s*(k+.064*x),.45+.159*y),s*.001,0,.004),4);
  }
  const ridge=[F(.12,.133,-.008),F(.112,.177,-.009),F(.107,.21,-.007),F(.087,.25,-.007),
   F(.053,.277,-.006),F(.009,.294,-.006)];
  wire(m,ridge,.0053,leaf);
  seal(m,F(.113,.15,.037),.024,s*1.17,darkRed);
 }
 const jewel=(x,y)=>[x*.018,.229+.028*y,.149-.011*y];
 m.quad(jewel(0,1),jewel(1,0),jewel(0,-1),jewel(-1,0),leaf,METAL);
 m.oval([0,.228,.151],[.009,.013,.005],red,ENAMEL,8,4);
 const comb=(t,s,d=0)=>{
  const a=-.938+2.771*t;
  return [s*.026,.167+(.19+d)*cos(a),-.021-(.166+d)*sin(a)];
 };
 for(const s of sides){
  const edge=(t,w)=>comb(t,s,w);
  m.join(line(20,t=>edge(t,-.061)),line(20,t=>edge(t,0)),deep,STEEL,false);
  for(const w of [-.04,-.006])wire(m,line(20,t=>edge(t,w)),.0048,leaf);
  for(let i=0;i<11;i++){
   const u=(i+.52)/11,p=(x,y)=>shift(edge(u+x*.022,-.023+.015*y),.002*s);
   star(m,p,4);
  }
 }
 m.join(line(20,t=>comb(t,-1)),line(20,t=>comb(t,1)),leaf,METAL,false);
}
function tresses(m){
 const r=rng(4114);
 m.oval([0,.131,-.065],[.107,.12,.099],hair,GLAZE,14,7,.71);
 for(const s of sides){
  const F=reflect(s);
  // The root tucks behind the brow. Layer the locks along the temple so
  // their turn over the cheek and behind the hoop reads from both sides.
  const tendril=[F(.066,.192,.077),F(.078,.16,.08),F(.089,.146,.069),
   F(.094,.131,.056),F(.086,.111,.067),F(.089,.094,.08),
   F(.095,.077,.073),F(.084,.055,.074),F(.088,.032,.081),F(.081,.024,.073)];
  lock(m,tendril,[.012,.009,.011,.013,.009,.008,.006,.004,.002,.0006],ink,shine,s,22);
  // Broken copper strands catch the key light at the front of a curl.
  lock(m,tendril.map((p,i)=>shift(p,-s*.002,0,.0098-.00015*i*i)),
   [.0007,.0015,.001,.0014,.0011,.0016,.0009,.0006,.00025,.0001],'8d472a',null,s,19);
  lock(m,[F(.083,.178,.049),F(.102,.151,.046),F(.107,.129,.059),F(.1,.103,.048),
   F(.104,.086,.037),F(.094,.068,.052),F(.091,.047,.043)],
   [.018,.017,.014,.011,.007,.004,.0007],hair,'603022',s,16);
  lock(m,[F(.093,.171,.036),F(.106,.144,.022),F(.11,.129,.033),F(.108,.112,.024),
   F(.115,.098,.015),F(.112,.087,.018)],[.019,.016,.01,.007,.004,.0006],ink,shine,s,14);
  for(let i=0;i<5;i++){
   const x=r(.071,.115),y=r(.051,.132),length=r(.298,.49);
   lock(m,[F(x,y,-.041),F(x+.02,y-.042,-.104),F(x+.04,y-.026,-.175),
    F(x+.022,y-.069,-.225),F(x+.03,y-.078,-.307),F(x+r(-.06,.052),y-r(.026,.156),-length)],
    [.031,.035,.03,.022,.015,.001],i%2?hair:ink,i%3?'492a2d':shine,s,11);
  }
 }
}
function plume(m){
 const r=rng(348);
 // The fan is rooted along the gilded comb. The long red locks are
 // individually tapered to leave a broken silhouette against the sky.
 for(let i=0;i<23;i++){
  const u=i/22,a=-.924+2.188*u;
  const x=r(-.056,.056),h=.413+.092*cos(a)-.176*u+r(-.016,.031),z=-.336-.126*u;
  const y=.172+.17*cos(a),k=-.02-.166*sin(a);
  const c=r.pick([red,'b91226','9d1122','e92120','b60c19']);
  const glint=r.pick(['ff7240','ff482f','fa9b45','f32927']);
  const w=r(.022,.041);
  lock(m,[[x*.22,y,k],[x*.844,y+.081*cos(a),k-.031*sin(a)],[x*1.33,h+.027,-.237*u+.006],
   [x*1.21,h+.034,-.191-.089*u],[x,h-.05,z+.042],
   [x+.009,h-.147,z-.132],[x+.059,h-.112+r(-.048,.052),z-r(.236,.457)]],
   [w*.4,w*.81,w,w*.88,w*.71,w*.4,.001],c,glint,Math.sign(x)||1,15,FUR);
 }
}
export function portrait(parent,paint){
 const head=joint(parent,'Veyra’s gaze',[0,.566,.032]);
 carve(head,complexion(paint),'Scar and amber eyes',likeness);
 carve(head,paint,'Cavalry helmet',helmet);
 const curls=carve(head,paint,'Ringlets',tresses);
 const crest=carve(head,paint,'Carmine crest',plume);
 const fly=flutter(crest,(x,y,z)=>-z*1.17);
 const lift=flutter(curls,(x,y,z)=>-(z+.146)*2.6);
 return (t,force,loss)=>{
  head.rotation.x=-.042+.034*sin(1.81*t)-.219*force+.336*loss;
  head.rotation.y=.097+.078*cos(1.219*t)-.17*force-.16*loss;
  head.rotation.z=-.027+.025*sin(2*t)+.079*loss;
  fly(t*4.68,.78+.56*force,.098,.067,.71,.537*loss);
  lift(t*4.38,.73+.52*force,.043,.039,.334,.247*loss);
 };
}
