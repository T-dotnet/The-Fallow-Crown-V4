// Petar's portrait is painted in the same millimetre space as his sculpt.
// The canvas is generated once per scene and released with the head.
// Local +Y runs up the canvas as well as the sculpt, so no unpack flip.
import * as T from './vendor/three.module.min.js';
import {TAU,sin,cos,rng,shift,gold,gilt,brass,METAL,CLOTH,GLAZE,FUR} from './forge.mjs';
import {curl} from './companion-faces.mjs';
import {sculpt} from './court-sculpt.mjs';
import {ear,finishSkin,strand} from './speaker-carving.mjs';
import {Coiffure,edging} from './companion-weave.mjs';
import {mobileDisplay} from './resolution.mjs';
import {paintPetar} from './painted-head.mjs';

const sides=[-1,1];

// A broad, square jaw curls back under the beard. The dimples sit just
// outside the ends of the moustache. The lips themselves stay clear.
const profile=[
 [-26,21,22,-11],[-15,34,35,-8],[-7,41,51,1],[0,40,59,14],
 [10,50,66,16],[24,65,74,14],[43,74,79,12],[62,79,84,9],
 [80,84,86,8],[94,88,87,7],[114,91,90,5],[135,91,93,3],
 [167,91,97,-3],[197,83,94,-7],[225,58,63,-14],[248,16,26,-20]
];
const levels=[-26,-15,-7,0,6,12,18,23,28,33,36,39,42,44,46,48,50,52,55,59,63,67,
 69,71,73,75,77,79,82,85,89,93,97,100,103,106,108,110,112,114,116,118,120,122,
 125,128,132,137,144,154,170,191,216,237,248];
function relief(x,y,signed){
 const rise=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2));
 // The orbital rim lifts towards his scar. Curve the two lids back
 // into the outer corner so his amber gaze holds up in profile.
 const left=signed<0,u=(x-38)/21,axis=114+2*u+(left?-.5:.5);
 const upper=axis+(left?4.9:5.6)*(1-u*u),lower=axis-4.5*(1-u*u);
 const socket=8*rise(35,left?131:134,32,10)-11*rise(37,115,25,13)
  +6.3*rise(38,axis,16,7)+2.6*rise(38,upper,17,2.5)-2*rise(37,upper+3,18,2)
  +2.7*rise(38,lower-1,18,2.8)-1.9*rise(38,lower-6,18,2.8);
 const bone=11*rise(57,94+4*u,27,19)+5*rise(30,87,18,15)-3*rise(62,65,18,17)
  +6*rise(0,17,27,13);
 // The tip comes down over the septum, with a turn back on either side
 // for the two nostrils. Broader wings soften the old spike in profile.
 const nose=15*rise(0,99,13,27)+17*rise(0,79,16,12)+4*rise(0,83,19,18)
  +11*rise(16,75,8,6.5)-4*rise(12,71,5,2.8)+3*rise(0,70,5,5);
 const mouth=5.8*rise(6,51,17,4)+6.5*rise(0,41,19,4)-2.9*rise(0,46,21,2)
  -3*rise(27,left?46:48,5,5)+2*rise(5,61,4,6)-2.8*rise(0,34,19,4);
 return socket+bone+nose+mouth;
}
function paintFace(work){
 if(!globalThis.document||!work?.isShaderMaterial)return work;
 const sheet=document.createElement('canvas'),scale=mobileDisplay()?3:4;
 sheet.width=sheet.height=256*scale;
 const g=sheet.getContext('2d');
 if(!g)return work;
 const r=rng(1257);
 g.setTransform(scale,0,0,scale,128*scale,0);
 const cut=(c,d)=>{g.fillStyle='#'+c;g.fill(new Path2D(d))};
 const stroke=(c,w,d)=>{g.lineWidth=w;g.strokeStyle='#'+c;g.stroke(new Path2D(d))};
 const spot=(c,x,y,w,h,t=0)=>{g.fillStyle='#'+c;g.beginPath();g.ellipse(x,y,w,h,t,0,TAU);g.fill()};
 const wash=(c,x,y,w,h)=>{
  g.save();g.translate(x,y);g.scale(w,h);
  const a=g.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,'#'+c);a.addColorStop(1,'#'+c.slice(0,6)+'00');
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
 };
 g.fillStyle='#713724';g.fillRect(-128,0,256,256);
 wash('d6854f',0,107,99,122);wash('ed9e63',-17,105,73,112);
 wash('8d3728',7,70,30,20);wash('49221c',-1,168,113,24);
 cut('d48242a1','M-69 145L-32 160 11 151 23 161 57 155 63 139 35 140 7 125 -22 139Z');
 cut('ffca7c86','M-54 145L-24 154 -6 143 -25 136 -39 143Z');
 stroke('5423169a',1.25,'M-49 145Q-25 151 2 146T40 148M-6 125L-8 139 M6 130Q14 133 12 142');
 stroke('ffe4a8b0',.85,'M-32 147L-9 146 M-7 125L-11 138 M9 130L15 135');
 for(const s of sides){
  g.save();g.scale(s,1);
  wash('a53325b0',56,87,41,26);wash('62291e',65,55,33,44);
  wash('451e1c',42,120,40,19);wash('6c261bea',16,101,15,34);
  wash('ffbe80d2',55,94,29,12);
  cut('9a412aa9','M25 92L51 84 78 98 68 70 60 59 32 56 24 68 42 74Z');
  cut('ffc982a3','M25 94L57 97 76 109 58 89 38 86Z');
  cut('fff3c994','M37 94L51 96 66 101 58 96Z');
  stroke('66241bb8',1.5,'M20 70Q32 61 34 48 M27 102Q47 93 60 106 M55 107L73 104 M62 113L76 117');
  stroke('ffc27ebd',1.1,'M23 70Q33 60 36 50 M35 99L49 99 M59 106L71 103');
  g.save();g.translate(0,s>0?1.8:-.5);
  cut('421b17','M9 135L19 128 38 140 60 143 76 133 62 136 40 133 27 126 12 125Z');
  cut('241723','M12 133L16 139 22 133 42 141 56 141 76 131 63 133 47 135 28 127 14 125Z');
  stroke('ae714c',1.4,'M17 136L26 130 M22 136L32 133 M35 135L52 140 M51 139L65 136');
  stroke('311419',1.6,'M10 135L17 126 M31 134L45 139 M45 141L51 139 M62 136L71 134');
  // The cut through the left brow is pale beside the dark wedge of hair.
  if(s<0){
   cut('cc8154','M49 148L44 133 46 126 44 117 50 126 48 134Z');
   stroke('ffd58bb5',1.64,'M51 148L47 135 50 126 46 119');
  }
  g.restore();
  // Deep-set amber irises. Both catchlights face the same window.
  stroke('ea995cbe',2.45,'M19 113Q32 127 52 122L60 120');
  cut('30151a','M17 111Q35 125 61 118L69 122 58 111Q31 102 17 111Z');
  cut('f9d8ae','M19 111Q35 119 58 116Q39 105 19 111Z');
  const x=37-s*1.14;
  spot('24121a',x,113.8,7.23,7.17);spot('986143',x,113,5.63,5.08);
  spot('f1b95a',x,110,4.35,1.92);spot('160f16',x,114,3.8,4.8);
  spot('fff4cc',x-2.7*s,115.5,1.83,1.54);spot('ffe697',x+2.6*s,110.2,.83,.68);
  cut('271016','M17 111Q36 124 55 119L68 120 62 115Q38 120 17 111Z');
  stroke('532019',1.2,'M18 111Q33 102 54 112 M21 119Q39 129 62 121 M63 118L73 122');
  cut('ffc381bc','M22 106L39 105 53 108Q30 100 22 106Z');
  cut('6d261d91','M11 108L19 82 23 74 11 67 5 70 12 74 9 81Z');
  cut('471a18','M4 70Q11 78 18 71L12 72 7 69Z');
  stroke('ffca87a9',1.23,'M10 76Q15 79 19 75 M14 120L10 105');
  for(let i=0;i<36;i++)spot(i%2?'f6c98278':'5d251c6a',r(6,66),r(76,98),r(.3,1.25),r(.32,.89),r(-1,1));
  cut('331d20da','M12 63L29 59 51 51 69 84 93 100 87 0 -2 -1 -2 32 26 39 24 48 6 54Z');
  for(let i=0;i<95;i++){
   const x=r(37,84),y=r(10,38+.67*(x-37));
   stroke(r.pick(['946042ae','351821dc','4e2f26ad']),r(.53,1.8),'M'+x+' '+y+'l'+r(-5,3)+' '+r(-12,-4));
  }
  g.restore();
 }
 wash('ffaf6bc2',-3,93,15,28);
 cut('ffcb8499','M-7 127L-5 116 -9 83 -3 77 2 94 -1 107Z');
 cut('723021ac','M1 118L8 101 12 82 4 76 1 98Z');
 cut('ffdfa0d3','M-11 80L-5 82 4 79 1 76 -7 76Z');
 cut('823723','M-24 49L-10 53 0 51 9 54 28 46 10 38 -8 39Z');
 cut('c17150','M-22 46L9 47 23 45 4 39 -12 40Z');
 cut('41171a','M-27 46L-9 49 1 47 9 48 26 44 13 45 -4 44 -16 46Z');
 stroke('ffc88b',1.52,'M-12 42L-2 41 6 42');
 // Dry brush marks and the chalk swept from his brow by a dusty wrist.
 for(let i=0;i<4300;i++){
  const x=r(-84,84),y=r(28,166);
  if(y>106&&y<122&&Math.abs(x)>19)continue;
  g.fillStyle=i%3?'#42131d19':'#ffffbf39';
  g.fillRect(x,y,r(.17,1.29),r(.22,1.42));
 }
 for(let i=0;i<124;i++){
  const x=r(44,76),y=r(79,98)+.39*(x-60);
  spot('ffecbe60',x,y,r(.36,1.8),r(.12,.6),.33);
 }
 const map=new T.CanvasTexture(sheet);map.flipY=false;map.name='Petar · chalk and ochre';
 map.anisotropy=Math.max(4,work.uniforms.faceMap?.value?.anisotropy||0);
 const material=new T.ShaderMaterial({vertexShader:work.vertexShader,fragmentShader:work.fragmentShader,
  uniforms:{...work.uniforms,enemyMap:{value:map}},side:T.DoubleSide});
 const slot=material.uniforms.enemyMap;
 const retire=()=>{slot.value?.dispose();slot.value=null};
 material.userData.retireInk=retire;
 material.addEventListener('dispose',retire);
 return paintPetar(material,work);
}

function beard(m){
 const r=rng(116),umber=['44231b','3e241f','512b1b','482621','39201c'];
 // The beard wraps around the jaw, short at the chin and swept up into
 // the sideburns. Leave the painted lip and both corners of the mouth free.
 m.lathe([0,0,.03],[[-.021,.029,.041],[-.009,.055,.061],[.018,.073,.063],
  [.03,.069,.055]],'372123',GLAZE,22,0,.67,(q,t)=>shift(q,0,.026*(1-cos(t))));
 for(const s of sides){
  const f=(x,y,z)=>[x*s,y,z];
  // Split the chin into short oiled locks. Break the rhythm before
  // the two corners, where the hair turns back under the cheek.
  for(let i=0;i<10;i++){
   const a=(i+.42)/10,b=a*a,tip=-.029+.063*b+r(-.005,.006);
   const wave=r(-.009,.009),k=r(.9,1.16);
   const p=(w,h,z,t)=>f(a*w+wave*t,tip+h,z-.052*b);
   strand(m,[p(.084,.057,.084,0),p(.081,.044,.088,1),p(.078,.023,.093,-.5),
    p(.062,.008,.085,-1),p(.057,0,.073,.2),p(.061,.007,.065,1)],
    [.002,.01,.013*k,.01,.005,.0005],r.pick(umber),i%4?'834926':'aa653e',s,i%3===1?FUR:GLAZE);
  }
  // Finer hairs run out of the painted stubble and lie across the first
  // ridge of the larger curls, where the beard changes direction.
  for(let i=0;i<4;i++){
   const x=.004+.0115*i,wave=.0045*sin(2.36*i+s*.74),d=.017*(i/3)**2;
   strand(m,[f(x,.029+.002*i,.089-d),f(x+wave,.023+.002*i,.096-d),
    f(x-wave,.013+.002*i,.098-.63*d),f(x,.005,.101-.59*d),f(x+wave,-.004,.099-.67*d)],
    [.0002,.002,.0029,.002,.0002],umber[i],i%2?'854831':null,s);
  }
  for(let i=0;i<3;i++){
   const d=i*.0036,peak=s>0?.004:0;
   strand(m,[f(.001,.066-d,.093),f(.015,.065-d,.096),f(.029,.059-d,.092),
    f(.043,.049-d+peak,.083),f(.057,.047-d+peak,.071),f(.065,.055+peak,.06)],
    [.0015,.003,.0037,.004,.003,.0003],r.pick(umber),i===1?'875335':null,s);
  }
  strand(m,[f(.075,.083,.04),f(.078,.055,.034),f(.069,.03,.027),f(.056,.014,.026),
   f(.042,.018,.023)],[.006,.012,.013,.007,.001],umber[3],'674130',s);
 }
}
function crown(m){
 const r=rng(17881),locks=['352020','543026','402024','492820','311c1e'];
 m.oval([0,.158,-.034],[.101,.106,.091],'2e1b1a',GLAZE,23,12,.76);
 // Wide loops sweep back from the knotted linen. A single high curl sets
 // the top of Sima's height mark in the final scene.
 for(const s of sides){
  const f=(x,y,z)=>[x*s,y,z];
  for(let i=0;i<6;i++){
   const a=.119+.25*i,t=sin(a),z=cos(a);
   const crest=i?.255-.05*t*t+r(-.009,.005):.258;
   const twist=r(-.014,.013),lift=r(-.011,.007);
   const knots=[f(.09*t,.18,.088*z),f(.09*t+twist,.2+lift,.093*z),
     f(.091*t+.01*s,crest-.017,.067*z-.006),f(.079*t+.007*s,crest,-.02),
     f(.073*t-twist,.23-.043*t*t,-.076),f(.041*t+twist,.21-.035*t*t,-.096),
     f(.035*t,.197-.042*t*t,-.085)];
   const widths=[.008,.018,.023,.022,.019,.013,.002],dye=r.pick(locks);
   if(i%2===0)curl(m,knots,widths,dye,i===2?'784736':null,s,7);
   else strand(m,knots,widths,dye,i===1?'9d5a39':'784736',s);
  }
  // Push the back waves behind the exposed ear. The shorter curl
  // ahead of the temple runs into the top of the sideburn.
  for(let i=0;i<5;i++){
   const z=-.009-.021*i,d=r(-.011,.011),w=.096-.038*(i/5)**2,turn=.01*sin(1.63*i+s);
   strand(m,[f(.082,.163,z),f(w,.138,z-.009+turn),f(w+.005,.108+d,z-.022+turn),
    f(w-.002,.073+d,z-.017-turn),f(w-.018,.059+d,z-.006-turn),f(w-.029,.066+d,z+.004)],
    [.012,.018,.017,.014,.008,.0007],r.pick(locks),i%2?'90563a':'603d31',s,i===2?FUR:GLAZE);
  }
  for(let i=0;i<4;i++){
   const k=i*.005,z=.044-k,lift=r(-.006,.009);
   strand(m,[f(.07+k,.163,z+.008),f(.088+k,.151,z),f(.093,.125,z-.009),
    f(.084,.097+lift,z+.002),f(.08,.067+lift,z+.011),f(.072,.047+lift,z+.007)],
    [.013,.016,.012,.011,.009,.001],r.pick(locks),i===3?'b89c7f':'78533b',s);
  }
  strand(m,[f(.076,.173,.046),f(.076,.147,.06),f(.071,.129,.068),f(.08,.112,.059),
   f(.076,.092,.056),f(.069,.075,.068)],[.006,.007,.004,.003,.0019,.0003],locks[2],'925533',s);
  // Old brass sleeper, interrupted at the ear lobe.
  const hoop=Array.from({length:14},(_,i)=>{
   const a=i/13*TAU;
   return f(.096+.007*cos(a),.063+.012*sin(a),.006+.009*cos(a));
  });
  m.tube(hoop,.0019,gold,METAL,6);
  m.oval(f(.096,.074,.006),[.004,.004,.004],gilt,METAL,7,4);
 }
 const fold=(q,a)=>shift(q,0,.006*sin(a-.39)-.006*cos(a*3));
 const start=m.tags.length;
 m.lathe([0,0,-.013],[[.154,.1,.11],[.157,.106,.116],[.16,.108,.118],
  [.183,.108,.119],[.188,.107,.116],[.191,.1,.11]],
  j=>[brass,'ce9968','6b2920','ba7851',brass][j],CLOTH,32,0,.65,fold,false);
 edging(m,start+32*12,32,1,8);
 // One heavy forelock crosses the fillet, with a broken, lighter edge.
 strand(m,[[.059,.213,.047],[.045,.23,.081],[.002,.226,.103],[-.045,.194,.102],
  [-.044,.161,.105],[-.025,.153,.11],[-.017,.164,.106],[-.029,.173,.103]],
  [.006,.016,.018,.015,.01,.006,.003,.0006],locks[3],'995935',1);
 strand(m,[[.041,.208,.08],[.013,.218,.097],[-.016,.197,.114],[-.023,.177,.12],
  [-.018,.16,.114],[-.008,.153,.102]],[.01,.012,.009,.007,.004,.0004],locks[0],'75402c',1);
 strand(m,[[-.035,.212,.054],[-.061,.213,.079],[-.075,.187,.093],[-.062,.172,.089],
  [-.057,.181,.084]],[.012,.016,.011,.004,.0004],locks[2],'7e4936',-1);
}
export function petarHead(body,work,hair=crown){
 const m=new Coiffure();
 const skin='ae5a30',shadow='6f3625';
 sculpt(m,{profile,levels,relief,skin,shadow,grid:256});
 finishSkin(m,'petar');
 for(const s of sides)ear(m,s,.09,.094,.004,skin,shadow);
 beard(m);hair(m);
 const head=m.bake(body,paintFace(work),[0,.423,.016]);
 head.name='Petar · stonecutter';
 return head;
}
