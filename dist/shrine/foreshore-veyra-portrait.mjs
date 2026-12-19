// The Last Key · Captain Veyra's likeness. The portrait plane and the cut
// of the cheeks share millimetre coordinates. The profile remains sculpted
// when the camera travels past the edge of the painted front.
import * as T from './vendor/three.module.min.js';
import {TAU,sin,cos,zero,rng,mix,clamp,unit,cross,sub,shift,
  SKIN,ENEMY,METAL,GLAZE} from './forge.mjs';
import {line,wire,reflect,seal,star,sides,lock,leaf,light,bole,deep,
 blue,red,darkRed,carve,joint,flutter} from './foreshore-veyra-craft.mjs';
import {ENAMEL,FUR,STEEL} from './materials.mjs';

const bronze='b46440',ink='1a1120',hair='231621',shine='704036';

function complexion(paint){
 if(!globalThis.document||!paint?.isShaderMaterial)return paint;
 const card=document.createElement('canvas');
 card.width=card.height=768;
 const g=card.getContext('2d'),r=rng(31732);
 g.setTransform(2.4,0,0,-2.4,384,768);
 function wash(col,x,y,w,h){
  g.save();g.translate(x,y);g.scale(w,h);
  const a=g.createRadialGradient(0,0,.03,0,0,1);
  a.addColorStop(0,'#'+col);a.addColorStop(1,'#'+col.slice(0,6)+'00');
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
 }
 const cut=(c,d)=>{g.fillStyle='#'+c;g.fill(new Path2D(d))};
 const stroke=(c,w,d)=>{g.strokeStyle='#'+c;g.lineWidth=w;g.stroke(new Path2D(d))};
 const dab=(c,x,y,w,h,a=0)=>{g.fillStyle='#'+c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()};
 g.fillStyle='#72402d';g.fillRect(-160,0,320,320);
 wash('db8554',0,114,110,165);wash('ed9f67',-6,104,97,145);
 wash('ffbf78',-12,112,43,91);wash('fac18d',-4,17,34,19);
 wash('68211dcd',2,36,29,6);wash('27101adc',0,193,118,48);
 wash('ffcb84ad',-10,167,42,18);
 for(const s of sides){
  g.save();g.scale(s,1);
  wash('983527bd',67,98,36,45);wash('cd533ea6',49,109,33,24);
  wash('ffc787a8',53,111,21,14);wash('57211aec',42,144,44,23);
  wash('47201ad3',78,67,39,49);wash('772d1ca6',15,113,11,33);
  cut('67282346','M13 144L34 151 64 153 85 146 55 139 33 137 16 127 14 112 8 116Z');
  cut('8535255b','M41 88L72 108 91 117 72 88 47 68 45 52 33 75Z');
  cut('ffcf873f','M24 111L62 117 71 125 68 112 36 96 53 110Z');
  cut('52182640','M7 85L21 84 26 70 35 52 20 73Z');
  stroke('762920ab',1.45,'M19 87Q24 77 30 68 M34 58L36 51 M65 119L79 112');
  stroke('ffca8193',1.4,'M21 88L28 75 M41 94L66 104 M46 115L59 121');
  // Heavy, uneven brows and the warm shadow inside the eye socket.
  const up=s===1?2.45:-1.55;
  g.save();g.translate(0,up);
  cut('28141b','M9 163L30 170 53 181 80 171 62 173Q74 170 82 164L58 171 46 167 26 155 13 154Z');
  cut('4a2119','M7 161L19 157 12 168 22 161 16 167 27 162 25 155 13 155Z');
  stroke('774031',1.12,'M15 160L21 158 M24 164L29 163 M41 169L51 175 M50 174L56 176 M58 174L64 172');
  g.restore();
  cut('3e1620b0','M17 133L24 148Q43 161 70 151L51 151 30 142Z');
  stroke('eaaa748f',2.4,'M20 138Q39 159 56 151');
  cut('25121c','M16 133Q36 151 54 145L72 151 61 138Q40 122 19 131Z');
  cut('f9d5a5','M18 133Q34 145 59 141Q36 125 18 133Z');
  // Amber iris and long upper lash line, sighting along the bridge.
  const a=36.9-s*1.1;
  dab('211422',a,137,7.44,7.76);
  dab('96572a',a,136.2,5.93,6.34);
  dab('eab657',a,132.54,4.6,2.52);
  dab('150d18',a,137.6,3.83,5.42);
  dab('fffde8',a-2.6*s,139.27,1.67,1.36);
  dab('fff3c9',a+2.7*s,134,.86,.89);
  cut('21121b','M16 132Q37 151 57 146L73 154 66 147 74 148 60 140Q35 145 16 132Z');
  cut('68211c','M22 131Q40 125 61 140Q39 121 22 131Z');
  cut('fed399ba','M19 125Q36 119 55 129Q38 116 25 121Z');
  stroke('70281e99',1.3,'M49 124L68 133 M63 137L77 136 M24 120Q42 114 54 121');
  // Planes of the nose, nostril and the slight hollow under the lip.
  cut('762723aa','M14 110L20 89 12 83 7 82 15 91Z');
  cut('58211d','M3 88Q18 98 18 87L12 89 6 86Z');
  stroke('ffc783',1.66,'M10 94Q16 96 17 94');
  cut('ffba73aa','M8 82L13 69 7 71Z');
  for(let i=0;i<60;i++)dab(r.pick(['75241b55','ffe1a358','9e413457']),r(12,76),r(88,121),r(.3,1.27),r(.32,.97),r(-1,1));
  g.restore();
 }
 cut('fdd1978a','M-4 137L-1 116 4 100 -5 99 -8 96Z');
 dab('ffdb9cba',-2,97,7.1,3.16);
 cut('8b3531','M-33 55L-17 63 -7 67 0 64 8 67 30 54 19 52 -7 54Z');
 cut('c74d3b','M-26 55L-4 56 24 54Q19 43 2 43Q-16 44 -26 55Z');
 cut('43161e','M-34 54L-10 59 2 56 8 58 31 54 24 52 11 54 2 52 -11 55Z');
 cut('fa9672','M-13 51L1 50 10 51 3 48 -9 48Z');
 stroke('872824',1.25,'M-27 53L-20 47 M24 53L17 47');
 // An old diagonal split in the left cheek, interrupted by three stitch marks.
 cut('7f2e23c9','M70 121L65 105 53 90 49 75 37 58 47 79 48 89 58 102Z');
 stroke('ffd292',2.53,'M71 121L65 107 52 89 50 76 41 63');
 stroke('8e402a',1.45,'M55 103L63 97 M47 92L55 87 M44 81L52 76');
 stroke('ffc290',1.34,'M57 105L64 100 M48 94L56 89 M45 83L53 79');
 for(let i=0;i<5300;i++){
  const x=r(-98,98),y=r(4,194);
  g.fillStyle=i%2?'#30081219':'#fff0c51f';
  g.fillRect(x,y,r(.21,1.9),r(.32,1.1));
 }
 const map=new T.CanvasTexture(card);map.anisotropy=4;
 return new T.ShaderMaterial({vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader,
  uniforms:{...paint.uniforms,enemyMap:{value:map}},side:T.DoubleSide});
}
function likeness(m){
 // Width, depth and setback along the jaw, beneath the eye and to the brow.
 const profile=[[0,24,39,58],[11,44,52,54],[28,62,69,39],[51,76,88,22],
  [82,84,102,6],[103,91,109,2],[118,97,113,0],[138,97,112,0],
  [159,98,119,-1],[177,98,122,-3],[212,99,113,-9],[243,91,102,-17],
  [269,65,73,-20],[286,36,43,-17],[291,10,16,-14]];
 const P=(u,y)=>{
  let i=0;while(i<profile.length-2&&profile[i+1][0]<y)i++;
  const lo=profile[i],hi=profile[i+1],f=clamp((y-lo[0])/(hi[0]-lo[0]));
  const v=k=>mix(lo[k],hi[k],f);
  const x=v(1)*sin(u),a=Math.abs(x);
  const hill=(w,h,rx,ry)=>Math.exp(-(((a-w)/rx)**2+((y-h)/ry)**2));
  const brow=9*hill(34,158,29,9)-11*hill(41,137,29,13)+15*hill(60,110,27,17);
  const nose=39*hill(0,94,15,12)+25*hill(0,117,13,31)+10*hill(16,91,8,7);
  const lips=8*hill(0,59,25,5.5)+9*hill(0,49,22,6)+7*hill(0,18,26,13);
  return [x/1000,y/1000,(v(3)+v(2)*cos(u)+clamp(cos(u))*(nose+brow+lips))/1000];
 };
 const face=line(42,t=>line(40,q=>{
  const u=(q-.5)*TAU,y=291*t,v=P(u,y);
  const n=unit(cross(sub(P(u+.013,y),P(u-.013,y)),sub(P(u,y+.61),P(u,y-.61))));
  return {v,n,uv:[.5+v[0]/.32,y/320]};
 }));
 for(let i=0;i<40;i++)for(let j=0;j<42;j++){
  const row=[face[j][i],face[j][i+1],face[j+1][i+1],face[j+1][i]];
  m.quad(...row.map(t=>t.v),bronze,i<10||i>=30?SKIN:ENEMY,row.map(t=>t.n),row.map(t=>t.uv));
 }
 m.fan(face[0].slice(0,-1).map(o=>o.v),bronze,SKIN);
 for(const s of sides){
  const F=reflect(s);
  m.oval(F(.098,.105,-.003),[.019,.032,.019],bronze,SKIN,10,5);
  wire(m,[F(.102,.11,.015),F(.112,.13,.012),F(.117,.117,-.004),F(.105,.078,.003)],
   [.003,.005,.006,.003],'d58153',SKIN);
  m.oval(F(.109,.077,.011),[.007,.009,.006],light,METAL,6,3);
  wire(m,line(14,t=>F(.11+.003*cos(t*TAU),.057+.018*cos(t*TAU),.008+.015*sin(t*TAU))),.0026,leaf);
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
  // A pair of escaped curls frame the face and the left cheek scar.
  lock(m,[F(.076,.171,.089),F(.092,.149,.063),F(.107,.128,.053),F(.098,.103,.071),
   F(.104,.086,.084),F(.094,.059,.074),F(.095,.032,.099),F(.09,.023,.091)],
   [.019,.016,.012,.011,.009,.006,.003,.001],ink,shine,s,15);
  lock(m,[F(.099,.171,.036),F(.113,.138,.049),F(.122,.12,.061),
   F(.118,.09,.04),F(.108,.081,.033),F(.112,.074,.016)],
   [.018,.017,.013,.009,.006,.001],hair,'54323a',s,11);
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
