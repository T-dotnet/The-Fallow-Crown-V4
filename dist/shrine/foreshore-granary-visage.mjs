// Oran Dask. Portrait coordinates below are millimetres on the front plane
// of the sculpt, with (0,0) at the chin. Light also moves across the nose,
// eye ridges and silver locks when the Keeper turns to his guard.
import * as T from './vendor/three.module.min.js';
import {portraitInk} from './portrait-ink.mjs';
import {paintDask} from './painted-head.mjs';
import {Forge,PI,TAU,sin,cos,mix,clamp,smooth,add,mul,sub,cross,unit,rng,blend,tint,SKIN,ENEMY,GLAZE} from './forge.mjs';
import {both,row} from './foreshore-granary-relief.mjs';

const skin='a15e39';
function complexion(art){
 // Three 288×320 mm paintings share a texture. Keep every mouth and
 // eyelid on the same row when a full-sized desktop canvas is available.
 const full=art.gl?.capabilities?.maxTextureSize<2880?576:864;
 const material=portraitInk(art.paint,'Oran Dask',expressions,{grid:288,height:960,size:576,large:full});
 if(material!==art.paint)material.name='Oran Dask · painted skin';
 return paintDask(material,art.paint);
}
function expressions(g){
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
  g.save();g.translate(0,pose*320);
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
    // A flinch tucks the iris under a warm fold of skin. Preserve the
    // recessed shadow under the brow and the scar beside the left eye.
    wash('351414',41,154,30,17);
    path('532215','M14 144Q40 164 67 149L50 144Q34 139 14 144Z');
    path('874023','M18 144Q37 157 62 148Q39 141 18 144Z');
    wash('b46332ae',38,147,17,4);
    path('2e130f','M15 144Q39 138 66 150Q48 137 27 140Z');
    stroke('d57d47b6',.92,'M25 140Q38 138 54 143 M37 145L49 146');
    stroke('421c12bd',1.22,'M17 147Q39 161 61 151 M45 140L62 140 M50 142L67 144');
    for(let j=0;j<18;j++){
     const x=18+2.54*j,y=142+.009*(x-33)**2;
     stroke('240f0db2',.7,'M'+x+' '+y+'l1.4 -1.3');
    }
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
   if(pose!==1){
   path('eeab6bcb','M22 141Q36 135 57 142Q41 132 30 136Z');
   path('a35836','M19 141L29 132 52 132Q25 124 19 141Z');
   stroke('4d1f1b',1.9,'M16 143Q24 133 32 133 M35 132Q47 130 59 138 M14 148Q27 170 57 161');
   }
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
   path('271211','M-31 52Q-16 61 0 59L15 58 30 54Q19 40 -6 42L-21 45Z');
   wash('100814',-3,48,31,8);
   path('78342a','M-20 43Q-4 49 19 45L8 41 -7 40Z');
   for(const s of both){
    g.save();g.scale(s,1);
    path('8c6444','M.4 56L11 57 24 53 19 50 1 50Z');
    path('dbb483','M.4 56L10 56 10 51 3.7 50 2 52Z');
    path('c79c6e','M10.6 56L17 54 17 50.6 11 51Z');
    path('b48664','M17.4 54L22 53 21 51 18 50Z');
    stroke('fee9bcad',.7,'M3 51L8 51.5 M12 51.4L15 51');
    g.restore();
   }
   path('331314','M-24 54Q0 62 26 54Q0 59 -24 54');
   path('b66745','M-24 46Q-4 39 19 45Q-5 36 -24 46Z');
   stroke('f6c1888c',1.14,'M-13 43L1 42 M5 42L9 42');
  }
  for(let i=0;i<5364;i++){
   const x=random(-91,91),y=random(21,238);
   if(pose!==1&&y>137&&y<161&&Math.abs(x)>19)continue;
   oval(i%2?'f5ad6721':'45151523',x,y,random(.14,.81),random(.076,1.79),random(-.92,1.03));
  }
  g.restore();
 }
 for(let pose=0;pose<3;pose++)expression(pose);
 // The last 84 mm of the command panel sit under the hair. Fill this
 // margin with brushwork and wrap it along each strand, preserving the
 // underlying silver or umber. No second hair map or extra draw.
 const r=rng(9144);
 g.fillStyle='#b8b8b8';g.fillRect(-144,876,288,84);
 for(let i=0;i<450;i++){
  const x=r(-146,45),y=r(874,961),length=r(54,226),bend=r(-2.3,2.3);
  const c=r.pick(['3616044a','291b136b','fff0c777','fff4cfba','53372751']);
  const w=r(.17,.89);
  g.beginPath();g.moveTo(x,y);
  g.bezierCurveTo(x+.41*length,y+bend,x+.72*length,y-bend,x+length,y);
  g.bezierCurveTo(x+.73*length,y-bend+w,x+.39*length,y+bend+w,x,y);
  g.fillStyle='#'+c;g.fill();
 }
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
  const bridge=25*stamp(0,100,16,16)+23*stamp(0,126,14,34)+13*stamp(15,96,7,9)
   +7*stamp(0,90,8,7)-4*stamp(12,92,5,3);
  const eyes=-12*stamp(41,149,27,19)+7*stamp(41,149,13,9)+9*stamp(34,171,33,12)
   +11*stamp(62,123,22,17)+8*stamp(7,164,19,22)+3*stamp(40,138,22,4);
  const jaw=9*stamp(0,56,28,9)+7*stamp(0,48,19,6)+12*stamp(0,26,22,12)-6*stamp(49,83,19,21);
  return [x/1000,y/1000,(v(3)+cos(a)*v(2)+(bridge+eyes+jaw)*clamp(cos(a)))/1000];
 }
 // Spend the rings where the light turns, especially at the nostrils,
 // lower lash and moving lip. The top of the head is under the hair.
 const levels=[0,10,19,28,36,41,45,48,51,54,57,60,65,72,80,85,89,92,95,98,101,105,110,116,
  122,128,133,136,139,142,145,148,151,154,157,160,164,168,172,177,183,191,199,210,222,237,252,269,285,301,314];
 const rings=levels.map(y=>row(52,u=>{
  const a=(u-.5)*TAU+.543*sin(u*TAU);
  const p=carve(a,y);
  const n=unit(cross(sub(carve(a+.004,y),carve(a-.004,y)),sub(carve(a,y+.8),carve(a,y-.8))));
  // Ease the top of the painted forehead into the hairline. Keep the
  // command face below the brushwork strip even on the exposed temple.
  const high=y<=222?y:222+10*(1-Math.exp((222-y)/10));
  return {a,p,n,uv:[.5+p[0]/.288,high/320]};
 }));
 for(let j=1;j<rings.length;j++)for(let i=1;i<rings[j].length;i++){
  const q=[rings[j-1][i-1],rings[j-1][i],rings[j][i],rings[j][i-1]];
  m.quad(...q.map(v=>v.p),skin,Math.abs(q[1].a)<1.747?ENEMY:SKIN,q.map(v=>v.n),q.map(v=>v.uv));
 }
 m.fan(rings[0].slice(1).map(v=>v.p).reverse(),skin,SKIN);
 for(const side of both)ear(m,side);
}
// Ears tilt out from the temple. A continuous rolled rim catches the
// light above the hollow, leaving the lower lobe round and unbroken.
function ear(m,side){
 const p=(x,y,z)=>[side*(103+.684*x+.73*z)*.001,(126+y)*.001,(-3-.73*x+.684*z)*.001];
 const outline=[[-10,-25],[-5,-33],[2,-34],[9,-26],[15,-8],[19,13],[16,26],[8,34],
  [-2,36],[-11,31],[-16,19],[-15,5],[-13,-12]];
 const curve=new T.CatmullRomCurve3(outline.map(([x,y])=>new T.Vector3(x,y,0)),true);
 const points=curve.getPoints(24).slice(1);
 const sections=[[.61,-9,'65321e'],[.937,-5,'9c512b'],[1,1,skin],[.917,6,'ba7040'],[.795,8,'d38a56'],
  [.683,5,'984622'],[.611,3,'6c2d18'],[.47,5,'a75a32'],[.316,3,'814125'],[.202,1,'522218']];
 const rings=sections.map(([size,z,c])=>points.map(({x,y})=>{
  const lobe=smooth(-13,-25,y);
  return {v:p(x*size,y*size,z+lobe*(1-size)*11),c:blend(c,'ae633b',lobe*.69)};
 }));
 for(const [j,ring] of rings.entries())for(const [i,v] of ring.entries()){
  const across=sub(ring[(i+1)%24].v,ring[(i+23)%24].v);
  const depth=sub((rings[j+1]||ring)[i].v,(rings[j-1]||ring)[i].v);
  v.n=unit(cross(across,depth));
 }
 for(let j=1;j<rings.length;j++)for(let i=0;i<24;i++){
  const a=rings[j-1],b=rings[j],k=(i+1)%24;
  for(const v of [a[i],a[k],b[k],a[i],b[k],b[i]])m.v(v.v,v.n,v.c,SKIN);
 }
 m.fan(rings.at(-1).map(v=>v.v),'542318',SKIN,p(0,0,.6));
 m.tube([p(-9,-9,6),p(-7,-7,9),p(-6,-2,9),p(-9,1,7),p(-11,3,4)],
  [.001,.0035,.004,.0025,.001],skin,SKIN,6);
 m.tube([p(7,-9,6),p(8,0,6),p(7,7,7),p(3,12,6),p(-4,13,5),p(-7,19,6)],
  [.001,.0026,.0021,.0022,.0016,.0003],'bc7244',SKIN,5);
}
// A curved ridge and two different washes run through each lock. The
// wide face lies tangent to the skull, while the beard curls under the
// jaw. The fine edge narrows to a point where it meets the next lock.
function strand(m,path,widths,dye,highlight,steps,phase,beard=false){
 const points=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))).getPoints(steps).map(p=>p.toArray());
 const centre=beard?[0,.042,-.016]:[0,.176,-.025];
 let prev;
 for(let j=0;j<=steps;j++){
  const t=j/steps,h=t*(widths.length-1),k=Math.min(Math.floor(h),widths.length-2);
  const p=points[j],r=mix(widths[k],widths[k+1],h-k);
  const axis=unit(sub(points[j+1]||p,points[j-1]||p));
  const across=unit(cross(axis,sub(p,centre))),out=cross(across,axis);
  const light=(.72+.23*cos(phase+7*t))*(.35+.65*sin(PI*t));
  const twist=.261*sin(phase+6.84*t);
  const rim=[-1.481,-.896,-.321,-.189,-.067,.546,1.24,2.892,4.268];
  const next=rim.map((a,i)=>{
   const x=sin(a+twist),z=cos(a+twist),depth=beard?.694:.589;
   const v=add(p,add(mul(across,x*r),mul(out,z*r*depth)));
   const norm=unit(add(mul(across,x*depth),mul(out,z)));
   const root=beard?smooth(0,.36,t):1;
   const base=tint(dye,(.58+.244*z+.144*light)*(.68+.32*root));
   const mark=(i===3?.81:i===5?.24:i===1?.11:.02)*root;
   const u=.146+.71*(phase%2?t:1-t)+.024*cos(phase);
   const uv=[u,(887+6*i+6*sin(phase))/960];
   return {v,norm,c:blend(base,highlight,mark*light),uv};
  });
  // Duplicate the seam at the back so the last facet never interpolates
  // across all nine bands of the grain.
  next.push({...next[0],uv:[next[0].uv[0],(941+6*sin(phase))/960]});
  if(prev)for(let i=0;i<rim.length;i++){
   const k=i+1;
   for(const {v,norm,c,uv} of [prev[i],prev[k],next[k],prev[i],next[k],next[i]])m.v(v,norm,c,ENEMY,uv);
  }
  prev=next;
 }
}
function hair(m){
 const r=rng(718);
 const brown=['331817','401d18','4d261c','562d22','392024','552d22'];
 const silver=['927665','aa8c77','a68d80','846860','976e55','bfa48c'];
 const beard=['5a3730','5c433e','4e3938','745249','754f42'];
 const light=['d9b58d','e1c694','ffddac','e0ba99'];
 m.oval([0,.187,-.068],[.117,.143,.106],brown[0],GLAZE,22,9,.72);
 m.oval([0,.253,-.019],[.111,.065,.121],brown[1],GLAZE,20,8,.83);
 m.oval([0,.129,-.111],[.093,.097,.062],brown[0],GLAZE,16,7,.66);
 for(const s of both){
  const q=(x,y,z)=>[s*x,y,z];
  // Long waves down the back, ending in loose hooks above the collar.
  for(let i=0;i<12;i++){
   const k=i/11,a=k*1.502,f=cos(a),u=sin(a),d=r(-.018,.018);
   strand(m,[q(.038,.304,-.041),q(.094*f,.267+d,-.028-.113*u),
    q(.117*f,.196+d,-.021-.15*u),q(.11*f+.008,.149,-.043-.121*u),
    q(.112*f,.106+d,-.05-.127*u),q(.088*f,.069+d,-.071-.088*u),
    q(.075*f+.012,.079+d,-.079-.072*u)],
    [.012,.034,.027,.022,.022,.014,.0006],r.pick(brown),i%3?'8f5336':'c98452',9,i);
  }
  // The streaks over each ear twist away from the sideburns.
  for(let j=0;j<7;j++){
   const k=j/6,d=r(-.006,.006);
   strand(m,[q(.059,.251-.018*k,.084),q(.083,.235-.028*k,.079),
    q(.103,.22-.034*k,.046),q(.116,.204-.039*k,.013),
    q(.123,.187-.035*k,-.029),q(.116,.154-.044*k+d,-.06)],
    [.005,.009,.009,.007,.005,.0006],j%3===1?r.pick(silver):r.pick(beard),r.pick(light),10,j+3);
  }
  for(let i=0;i<5;i++){
   const h=.0043*i;
   strand(m,[q(.094,.196,.041+h*.48),q(.101,.159,.019+h),q(.096,.118,.024+h),
    q(.091,.083+h,.035+h),q(.075,.069,.054+h*.64)],
    [.008,.007,.009,.006,.0005],i%4?r.pick(beard):r.pick(silver),r.pick(light),8,i,true);
  }
  // The beard wraps under the jaw, from short sideburns to the long
  // centre fork. Thinner grey hairs cross the dark roots at each bend.
  for(let i=0;i<19;i++){
   const k=i/18,edge=k*k*k,d=r(-.006,.007),end=r(-.008,.007);
   const x=.007+.086*k,y=.039+.086*edge+d,z=.096-.069*k*k;
   const sweep=.0039*sin(i*2.73);
   strand(m,[q(x,y,z),q(.005+.089*k,.024+.067*edge,.113-.066*k*k),
    q(.002+.086*k+sweep,.001+.068*edge,.117-.073*k*k),
    q(.006+.067*k+sweep,-.021+.059*edge,.106-.062*k*k),
    q(.008+.054*k,-.036+.047*edge+end,.093-.046*edge),
    q(.005+.051*k,-.028+.044*edge+end,.081-.042*edge)],
    [.004,.011,.013,.012,.006,.0005],i<5||i>13||i%4===0?r.pick(silver):r.pick(beard),r.pick(light),9,i,true);
  }
  for(let i=0;i<6;i++){
   const v=.00235*i;
   strand(m,[q(.001,.082-v,.109),q(.014,.08-v,.117),q(.032,.074-v,.115),
    q(.054,.062-1.14*v,.103),q(.069,.057-.86*v,.086),q(.079,.067-1.21*v,.071)],
    [.0015,.004,.006,.006,.004,.0004],i%3?r.pick(silver):r.pick(beard),r.pick(light),9,4+i,true);
  }
 }
 for(let j=0;j<8;j++){
  const x=(j-3.5)*.0061,v=.004*sin(4*j);
  strand(m,[[x,.038,.103],[x*.83,.019,.115],[x*.9+v,.004,.122],
   [x*.769+v,-.025,.122],[x*.45,-.053+.005*cos(j*2.61),.108]],
   [.003,.006,.009,.008,.0004],j%3?r.pick(silver):r.pick(beard),r.pick(light),8,j,true);
 }
 // A high part on Dask's left. The longer fringe sweeps across his
 // brow, exposing the old scar, before breaking over the silver temple.
 for(let i=0;i<13;i++){
  const k=i/12,d=r(-.006,.005),fall=.017*cos(i*2.96)*(1-k);
  strand(m,[[.056,.236+.049*k,.077-.072*k],[.036,.252+.064*k+d,.098-.076*k*k],
   [-.004,.243+.087*k+fall,.115-.132*k*k],[-.045,.221+.084*k+fall,.111-.136*k*k],
   [-.083,.221+.054*k+d,.081-.117*k],[-.112,.212+.024*k,.027-.104*k],
   [-.119,.182+.025*k,-.003-.118*k]],
   [.007,.015,.017,.017,.014,.011,.0006],r.pick(brown),i%3?'ad6642':'d39261',14,i);
 }
 // Carry the part across the crown so no smooth cap is exposed on the
 // return shot from above the dam.
 for(let i=0;i<10;i++){
  const k=i/9,d=.006*sin(6.97*i);
  strand(m,[[.042,.293,.056-.156*k],[.014,.324+d,.069-.152*k],
   [-.039,.319+d,.054-.151*k],[-.08,.291+d,.046-.132*k],
   [-.11,.252,.012-.109*k],[-.117,.2+.014*k,-.038-.076*k]],
   [.007,.022,.024,.023,.016,.0004],r.pick(brown),'ae7048',11,i+8);
 }
 for(let i=0;i<9;i++){
  const k=i/8;
  strand(m,[[.044,.242+.065*k,.08-.107*k],[.067,.258+.052*k,.09-.123*k],
   [.098,.252+.014*k,.067-.093*k],[.115,.221+.01*k,.031-.109*k],
   [.121,.199+.007*k,-.023-.087*k],[.115,.172,-.065-.065*k]],
   [.007,.017,.019,.011,.008,.0008],r.pick(brown),'b97d54',12,2*i);
 }
 // Shorter lifted strands spill across the part. Vary their sweep so
 // no smooth patch of the skull shows through at a raking angle.
 for(let j=0;j<5;j++){
  const u=j/4;
  strand(m,[[.046,.258+.033*u,.072-.049*u],[.017,.288+.029*u,.096-.046*u],
   [-.021,.283+.033*u,.097-.039*u],[-.066,.269+.028*u,.084-.033*u],
   [-.098,.245+.018*u,.059-.027*u],[-.114,.211,.012-.049*u]],
   [.003,.015,.017,.014,.009,.0008],brown[j],j%2?'ba794d':'a66648',12,j);
 }
 for(let j=0;j<4;j++){
  const w=j*.003;
  strand(m,[[.047,.249,.096],[.01,.232+w,.112+w],[-.011-w,.214+w,.119+w],
   [-.021-w,.203+w,.12+w],[-.016-w,.195+w,.116]],
   [.004,.007,.006,.004,.0004],r.pick(brown),'b86f48',11,j);
 }
}
export function visage(art,parent){
 const m=new Forge();
 head(m);
 const headUV=m.uv.length;
 hair(m);
 const face=m.bake(parent,complexion(art));
 face.name='Oran Dask · the man behind the seal';
 const {uv,position}=face.geometry.attributes;
 const original=uv.array.slice(0,headUV);
 const jaw=[],ranges=[];
 for(let i=0;i<position.count;i++){
  const y=position.getY(i),z=position.getZ(i);
  if(y<.062&&z>.04){
   const w=smooth(.062,.025,y)*smooth(.04,.109,z);
   jaw.push([i,y,z,w]);
   // Bridge short gaps between neighbouring tufts. A spoken line never
   // has to upload the back of the head or the whole of the fringe.
   const last=ranges.at(-1);
   if(!last||i-last.end>192)ranges.push({start:i,end:i+1});
   else last.end=i+1;
  }
 }
 // The animation is sampled from time, also when the camera rewinds
 // through the command. No simulation state accumulates between takes.
 let last=-1,drop=0;
 let ordered=0,spoken=0,voice=0,closed=false,fallen=false;
 function show(){
  const expression=fallen?1:spoken>.205?2:closed?1:0;
  if(last!==expression){
   for(let j=1;j<headUV;j+=2)uv.array[j]=(original[j]+expression)/3;
   uv.clearUpdateRanges();uv.addUpdateRange(0,headUV);
   uv.needsUpdate=true;last=expression;
  }
  const motion=Math.max(ordered,voice*.011);
  if(motion!==drop){
   for(const [i,y,z,w] of jaw){
    position.setY(i,y-motion*w);
    position.setZ(i,z-motion*.44*w);
   }
   position.clearUpdateRanges();
   for(const {start,end} of ranges)position.addUpdateRange(3*start,3*(end-start));
   position.needsUpdate=true;drop=motion;
  }
 }
 function pose(t,order,lost){
  closed=(t+1.768)%5.761<.116||(t+3.038)%8.911<.089;
  spoken=smooth(.17,.341,order)-smooth(.613,.748,order);
  ordered=spoken*(.008+.003*sin(order*PI*11.41));
  fallen=lost>.51;
  show();
 }
 // A film's recording works the jaw over whatever the battle pose holds.
 face.userData.say=level=>{
  if(level!==voice){voice=level;show()}
 };
 pose.ready=face.material?.userData?.ready;
 return pose;
}
