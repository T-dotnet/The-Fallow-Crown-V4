// Oran Dask. Portrait coordinates below are millimetres on the front plane
// of the sculpt, with (0,0) at the chin. Light also moves across the nose,
// eye ridges and silver locks when the Keeper turns to his guard.
import * as T from './vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,mix,clamp,smooth,shift,sub,cross,unit,rng,SKIN,ENEMY,GLAZE} from './forge.mjs';
import {both,row} from './foreshore-granary-relief.mjs';

const skin='a15e39',temple='c98555';
function paintDask(paint){
 if(!globalThis.document||!paint?.isShaderMaterial)return paint;
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 canvas.width=576;canvas.height=1920;
 const wash=(c,x,y,w,h)=>{
  g.save();g.translate(x,y);g.scale(w,h);
  const a=g.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,'#'+c);a.addColorStop(1,'#'+c.slice(0,6)+'00');
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
 };
 const path=(c,p)=>{g.fillStyle='#'+c;g.fill(new Path2D(p))};
 const stroke=(c,w,p)=>{g.lineWidth=w;g.strokeStyle='#'+c;g.stroke(new Path2D(p))};
 const oval=(c,x,y,w,h,a=0)=>{g.fillStyle='#'+c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()};
 function expression(pose){
  const random=rng(62104);
  g.save();g.setTransform(2,0,0,-2,288,1920-pose*640);
  g.beginPath();g.rect(-144,0,288,320);g.clip();
  g.fillStyle='#643523';g.fillRect(-150,-1,300,322);
  wash('c87e45',-12,156,132,174);wash('d3925a',-11,164,92,116);
  wash('9d4b28',-6,106,38,53);wash('de8c51',-38,114,52,48);
  wash('6a2b1d',17,192,42,37);wash('55251cdd',6,64,68,33);
  path('d9864368','M-71 204L-49 225 20 224 54 206 20 195 -11 201 -57 184Z');
  // Three translucent planes across the forehead and the fold between
  // the brows let the upper face read under the short, curled fringe.
  path('feca805f','M-61 193L-47 222 -8 220 0 211 -19 196Z');
  path('7534209a','M11 202L45 219 76 209 61 197 24 192Z');
  stroke('57271e98',2.45,'M-45 195Q-19 200 -7 196T36 199 M-51 202Q-18 210 8 204T43 208 M-1 178L-8 193 M7 177Q17 182 14 194');
  stroke('fac8859a',1.72,'M-40 193Q-20 198 -12 195 M-32 203Q-23 204 0 202 M4 178L-3 191 M12 181L17 193');
  for(const s of both){
   g.save();g.scale(s,1);
   wash('6c271b',42,151,53,31);wash('421c17f5',44,160,40,18);
   wash('5a2417cc',72,98,28,47);
   wash('db9657',54,123,31,16);wash('5a291ecc',24,120,21,29);
   path('efa55c85','M37 121L75 138 60 112 46 105 27 106Z');
   path('692918bd','M64 130L89 140 74 105 58 76 63 107Z');
   path('62241a74','M36 116L52 104 59 65 44 89 21 94Z');
   path('ffc27e98','M49 122L70 133 57 118 36 113Z');
   path('fff0ba7a','M53 125L64 130 61 125 46 120Z');
   stroke('6c301dbc',2,'M27 130Q39 126 67 141 M34 129Q41 127 54 132 M57 137L77 140 M66 144L79 149 M69 149L84 155 M39 94L57 77');
   stroke('ffc07c79',1.71,'M28 127Q42 124 59 136 M61 135L76 139 M68 142L81 148 M37 97L56 80');
   g.save();
   if(s<0)g.translate(0,1.52);
   // Upper lid, tear duct, iris, hood and the lower crescent of reflected
   // light. The gold catchlights point to the same window on both eyes.
   if(pose===1){
    path('7c3d21','M17 145Q41 169 66 151L52 145Q35 139 17 145Z');
    path('c57740','M21 146Q31 161 56 152L44 148Z');
    path('ffc686','M27 150L37 153 53 151 36 150Z');
    path('311519','M16 144Q39 137 70 150Q50 136 29 139L20 142Z');
    stroke('3c1b19',1.8,'M15 147Q36 164 62 152 M50 140L63 140');
   }else{
   if(pose===2){g.translate(0,-16);g.scale(1,1.116)}
   path('331719','M16 144Q31 172 64 159L73 165 68 152Q56 129 16 144Z');
   path('bd6c39','M13 144Q23 169 44 166L66 162 44 161Q24 163 13 144Z');
   path('f3c996','M20 145Q39 158 63 152Q44 137 20 145Z');
   path('b36c4b','M19 143L28 149 31 144Z');
   const x=41-s*3.13;
   oval('261413',x,149,8.48,8.313);
   oval('975521',x,148.31,6.51,6.42);
   oval('cb8634',x+s*.74,144.49,4.76,1.462);
   oval('1a1215',x,148.82,4.59,5.55);
   oval('fff3c9',x-s*2.83,150.5,1.94,1.72);
   oval('ffd980',x+s*3.67,144.7,.79,.69);
   path('271216','M15 144Q33 164 59 156L72 159 64 151Q44 158 20 144Z');
   path('3f1817','M22 143Q39 137 61 149L67 152Q49 134 22 143Z');
   }
   path('eeab6bcb','M22 141Q36 135 57 142Q41 132 30 136Z');
   path('a35836','M19 141L29 132 52 132Q25 124 19 141Z');
   stroke('4d1f1b',1.9,'M16 143Q24 133 32 133 M35 132Q47 130 59 138 M14 148Q27 170 57 161');
   g.restore();
   g.save();if(s>0)g.translate(0,4.07);
   if(pose===2){g.translate(0,-4.32);g.transform(1,.129,0,1,0,0)}
   if(pose===1)g.translate(0,-2.14);
   path('311419','M8 175L26 174 51 185 70 180 81 171 68 173 73 168 48 173 19 163 13 166Z');
   path('5b362a','M12 173L32 177 50 183 68 178 47 177 20 166Z');
   stroke('b08d72',2.19,'M16 173L28 174 M32 177L49 182 M46 177L57 178 M59 175L75 173 M10 174L19 170');
   stroke('2f1717',1.77,'M10 178L18 166 M13 175L29 169 M47 176L69 171 M47 184L63 182');
   g.restore();
   path('5924208f','M11 151L18 148 15 122 24 104 29 99 23 90 8 86 13 111Z');
   stroke('562117',2.43,'M18 143Q11 127 21 104 M23 93Q34 86 40 56');
   stroke('f9b36f',1.54,'M20 92Q33 81 35 59 M26 93L37 78 M13 149L11 128');
   path('522118','M4 91Q15 101 23 93L19 90 15 92 8 88Z');
   path('fde4a4b9','M7 95Q15 103 20 97L13 98Z');
   g.restore();
  }
  wash('efa866',-4,120,14,55);
  path('eda05d','M-12 155L-6 164 2 146 -4 102 -13 100 -7 131Z');
  path('ffda8bda','M-7 156L-5 159 -3 133 -7 107 -10 103Z');
  path('743423bd','M2 142L7 154 12 104 16 99 6 93 1 98Z');
  path('fec58f','M-9 102L-3 104 4 101 1 98 -6 99Z');
  path('5d271b','M-16 88L-2 91 19 88 10 84 -3 82Z');
  // Thin old scar beside the sunward eye, edged with pale healed tissue.
  stroke('6e3021aa',2.35,'M-67 188L-59 163 M-55 139L-47 122 -49 112');
  stroke('f8bb83d6',2.32,'M-69 190L-61 162 M-57 139L-49 121 -51 107');
  stroke('ffd597a8',1.17,'M-64 176L-66 190M-54 127L-52 120');
  oval('51251e',62,103,2.351,2.42);
  wash('542016',-4,58,39,14);
  path('823322','M-34 51L-10 65 1 62 12 63 32 55 8 48 -12 48Z');
  path('c57453','M-29 54L-10 57 3 55 20 57 28 54 14 47 3 46 -11 45Z');
  path('331516','M-34 53Q-9 60 1 57L29 56 34 52 9 54 -4 52 -21 54Z');
  path('f2b27b','M-19 50L3 52 11 50 -11 48Z');
  stroke('4c2016',2,'M-29 55L-34 49M30 55L34 50');
  if(pose===2){
   // The missing sliver between the front teeth is how Mara recognised
   // the voice in the fired order at the Kiln Steps.
   path('321619','M-30 52Q-16 62 0 59L17 58 28 54Q19 40 -6 42L-21 45Z');
   path('ebcc9d','M-24 54L-14 57 -3 57 -2 52 -15 51Z');
   path('f3d9ac','M1 57L17 56 22 54 15 51 3 51Z');
   path('ce7d58','M-24 46L-4 42 17 45 4 40 -9 40Z');
  }
  for(let i=0;i<5364;i++){
   const x=random(-91,91),y=random(21,238);
   if(y>137&&y<161&&Math.abs(x)>19)continue;
   oval(i%2?'f5ad6721':'45151523',x,y,random(.14,.81),random(.076,1.79),random(-.92,1.03));
  }
  g.restore();
 }
 for(let pose=0;pose<3;pose++)expression(pose);
 const map=new T.CanvasTexture(canvas);map.anisotropy=4;
 const material=new T.ShaderMaterial({vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader,
  uniforms:{...paint.uniforms,enemyMap:{value:map}},side:T.DoubleSide});
 material.name='Oran Dask · painted skin';
 return material;
}
function head(m){
 const profile=[[0,26,38,61],[12,44,59,48],[29,62,69,34],[53,79,79,23],[84,84,86,18],
 [107,92,97,9],[128,101,103,5],[150,102,107,-1],[177,103,116,-7],[203,102,121,-13],
 [232,105,127,-18],[261,92,106,-19],[294,59,78,-15],[314,14,33,-12]];
 function carve(a,y){
  let j=0;while(j<profile.length-2&&profile[j+1][0]<y)j++;
  const b=profile[j],c=profile[j+1],u=clamp((y-b[0])/(c[0]-b[0])),v=i=>mix(b[i],c[i],u);
  const x=sin(a)*v(1);
  const stamp=(h,k,w,d)=>Math.exp(-(((Math.abs(x)-h)/w)**2+((y-k)/d)**2));
  const bridge=35*stamp(0,99,15,16)+27*stamp(0,126,13,35)+13*stamp(15,96,7,9)+7*stamp(0,90,8,7);
  const eyes=-11*stamp(41,149,26,17)+10*stamp(34,171,33,12)+13*stamp(62,123,22,17)+9*stamp(7,164,19,22);
  const jaw=9*stamp(0,56,28,9)+7*stamp(0,48,19,6)+12*stamp(0,26,22,12)-6*stamp(49,83,19,21);
  return [x/1000,y/1000,(v(3)+cos(a)*v(2)+(bridge+eyes+jaw)*clamp(cos(a)))/1000];
 }
 const rings=row(47,h=>row(54,u=>{
  // Concentrate slices at the front rather than inside the hair.
  const a=(u-.5)*TAU+.524*sin(u*TAU),y=h*314;
  const p=carve(a,y);
  const n=unit(cross(sub(carve(a+.004,y),carve(a-.004,y)),sub(carve(a,y+.8),carve(a,y-.8))));
  return {a,p,n,uv:[.5+p[0]/.288,y/320]};
 }));
 for(let j=1;j<rings.length;j++)for(let i=1;i<rings[j].length;i++){
  const q=[rings[j-1][i-1],rings[j-1][i],rings[j][i],rings[j][i-1]];
  m.quad(...q.map(v=>v.p),skin,Math.abs(q[1].a)<1.747?ENEMY:SKIN,q.map(v=>v.n),q.map(v=>v.uv));
 }
 m.fan(rings[0].map(v=>v.p),skin,SKIN);
 for(const d of both){
  const q=(x,y,z)=>[d*x,y,z];
  m.oval(q(.104,.126,-.002),[.023,.043,.023],skin,SKIN,12,7,.66);
  m.oval(q(.115,.131,.015),[.012,.025,.007],'713526',SKIN,8,5,.71);
  m.tube([q(.106,.092,.008),q(.122,.111,.008),q(.124,.143,.011),q(.117,.159,.011),q(.105,.156,.014),q(.111,.14,.026),q(.115,.138,.027)],
   [.002,.004,.004,.005,.006,.003,.001],temple,SKIN,6);
 }
}
function curl(m,line,radii,c,highlight,dir=1){
 const points=new T.CatmullRomCurve3(line.map(v=>new T.Vector3(...v))).getPoints(10).map(p=>p.toArray());
 const widths=points.map((_,i)=>{const u=i/10*(radii.length-1),j=Math.min(Math.floor(u),radii.length-2);return mix(radii[j],radii[j+1],u-j)});
 m.tube(points,widths,c,GLAZE,6);
 const locks=points.map((v,i)=>shift(v,dir*.327*widths[i],.239*widths[i],.929*widths[i]));
 m.tube(locks,widths.map((w,i)=>w*(.006+.077*sin(PI*i/10))),highlight,GLAZE,3);
}
function hair(m){
 const r=rng(718),brown=['321914','3b2019','4b2115','58301e','46251b'],silver=['807069','99806e','b79e82','766357','c5ae96'];
 m.oval([0,.184,-.068],[.119,.143,.106],brown[1],GLAZE,23,11,.48);
 m.oval([0,.252,-.019],[.116,.081,.133],brown[1],GLAZE,23,10,.63);
 m.oval([0,.129,-.115],[.093,.101,.063],brown[1],GLAZE,16,8,.52);
 for(const d of both){
  const q=(x,y,z)=>[d*x,y,z];
  for(let i=0;i<9;i++){
   const k=i/8;
   curl(m,[q(.056,.287,-.061*k),q(.091,.263,.038-.146*k),q(.111,.211,.022-.16*k),q(.12-.054*k*k,.174+.009*sin(18*k),-.024-.139*k),q(.115-.043*k*k,.126+.017*sin(17*k),-.042-.132*k),q(.108-.067*k*k,.099+.017*cos(21*k),-.054-.131*k)],
    [.021,.027,.024,.021,.018,.002],r.pick(brown),i%4?'925135':'ac6c42',d);
   const v=k*.116;
   curl(m,[q(.089,.146,-.047-v*.48),q(.104-.082*k*k,.111+.011*cos(14*k),-.062-v*.83),q(.111-.09*k*k,.077+.017*sin(15*k),-.052-v*.91),q(.097-.079*k*k,.046+.021*cos(19*k),-.065-v*.937),q(.081-.073*k*k,.039+.027*sin(17*k),-.104-v*.704)],
    [.012,.017,.024,.018,.002],r.pick(brown),i%3?'60382b':'aa6241',d);
  }
  for(let i=0;i<7;i++){
   const k=i*.006;
   curl(m,[q(.062,.253-k,.101),q(.093,.229-k,.076),q(.108,.204-k,.05),q(.116,.193-k,.016),q(.118,.192-k,-.039)],
    [.003,.009,.012,.009,.0003],i%4?r.pick(silver):brown[2],i%2?'d4c1a8':'a78461',d);
  }
  // The beard lies tight on the cheek, breaking into silver at the chin.
  for(let i=0;i<18;i++){
   const k=i/17,light=i<6||i>11;
   const x=.009+.092*k,y=.039+.079*k*k*k+r(-.008,.01),z=.112-.068*k*k;
   const end=r(-.012,.011);
   curl(m,[q(x,y,z),q(.01+.092*k,.017+.071*k*k,.117-.058*k*k),q(.006+.082*k+.004*sin(i*1.76),-.001+.062*k*k,.115-.055*k*k),
    q(.009+.065*k+.006*cos(i*2.85),-.023+.041*k*k,.104-.055*k*k),q(.002+.059*k,-.037+.062*k*k+end,.109-.062*k*k)],
    [.009,.014,.017,.011,.0006],light?r.pick(silver):r.pick(['49322e','5b463f','6a5145']),light?r.pick(['d5bba4','e7d2b7','b29c88']):r.pick(silver),d);
  }
  for(let i=0;i<4;i++){
   const v=i*.0038;
   curl(m,[q(.002,.078-v,.117),q(.016,.076-v,.124),q(.033,.07-v,.117),q(.048,.058-v,.105),
    q(.06,.046-v,.095),q(.072,.041-v,.089)],[.004,.008,.009,.011,.009,.0006],
    i%2?'796054':r.pick(silver),'ead3ac',d);
  }
 }
 for(let j=0;j<7;j++){
  const x=(j-3)*.008;
  curl(m,[[x,.044,.109],[x-.003,.027,.116],[x*.906+.002,.011,.12],[x*.741,-.028,.116],[x*.4,-.052+.005*cos(j*2.61),.106]],
   [.006,.009,.012,.01,.001],r.pick(silver),'cfb39e',1);
 }
 for(let i=0;i<17;i++){
  const u=i/16,dx=-.084+u*.143,dy=.019*sin(u*PI),z=.094-.052*(2*u-1)**2;
  const front=dy+.016*sin(i*1.376),up=.011*cos(i*3.713);
  curl(m,[[dx*.68+.046,.293+dy,-.054],[dx+.031,.299+dy+up,.042],
   [dx-.001,.269+dy+up,z+.011],[dx-.013,.233+front*.566,z+.014+.008*cos(i*1.7)],
   [dx+.007,.205+.009*cos(16*u)+front*.56,z+.01],[dx+.031,.209+front*.32,z+.004]],
   [.01,.021,.022,.017,.011,.0006],r.pick(brown),i%4?'875037':'aa7252',-1);
 }
}
export function visage(art,parent){
 const m=new Forge();
 head(m);
 const headUV=m.uv.length;
 hair(m);
 const face=m.bake(parent,paintDask(art.paint));
 face.name='Oran Dask · the man behind the seal';
 const {uv,position}=face.geometry.attributes;
 const original=uv.array.slice(0,headUV);
 const jaw=[];
 for(let i=0;i<position.count;i++){
  const y=position.getY(i),z=position.getZ(i);
  if(y<.062&&z>.04){
   const w=smooth(.062,.025,y)*smooth(.04,.109,z);
   jaw.push([i,y,z,w]);
  }
 }
 // The animation is sampled from time, also when the camera rewinds
 // through the command. No simulation state accumulates between takes.
 let last=-1,drop=0;
 return (t,order,lost)=>{
  const blink=(t+1.768)%5.761<.116||(t+3.038)%8.911<.089;
  const speak=smooth(.17,.341,order)-smooth(.613,.748,order);
  const pose=lost>.51?1:speak>.205?2:blink?1:0;
  if(last!==pose){
   for(let j=1;j<headUV;j+=2)uv.array[j]=(original[j]+pose)/3;
   uv.needsUpdate=true;last=pose;
  }
  const motion=speak*(.008+.003*sin(order*PI*11.41));
  if(motion!==drop){
   for(const [i,y,z,w] of jaw){
    position.setY(i,y-motion*w);
    position.setZ(i,z-motion*.44*w);
   }
   position.needsUpdate=true;drop=motion;
  }
 };
}
