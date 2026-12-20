// Portraits use the same pigment and light shader as the existing soldiers.
// The millimetre portrait grid is used for both carving and painting.
import * as T from './vendor/three.module.min.js';
import {edging,cordEdge} from './companion-weave.mjs';
import {setting,hatband,feather,waveComb,pendant,edgeStitch} from './companion-filigree.mjs';
import {unit,cross,sub,sin,cos,TAU,PI,shift,mix,clamp,rng,zero,blend,tint,smooth,
  SKIN,ENEMY,GLAZE,METAL,CLOTH,gilt,gold,brass,ivory} from './forge.mjs';
const features={
 smith:{width:1.174,jaw:1.26,nose:1.33,eye:'97501b',brown:'23181b',light:'b86941',shadow:'391d1a',blush:'9a4233',lip:'7e3828',hint:'ef9b57'},
 scout:{width:1.037,jaw:.989,nose:1.028,eye:'807636',brown:'281518',light:'df875a',shadow:'693426',blush:'c94e36',lip:'b5412c',hint:'ffc488'},
 archer:{width:1.04,jaw:1.12,nose:1.15,eye:'47836b',brown:'672917',light:'f5b477',shadow:'7b3927',blush:'c94f35',lip:'a44c34',hint:'ffd191'},
 guard:{width:1.15,jaw:1.26,nose:1.27,eye:'7b989b',brown:'35292a',light:'dc905c',shadow:'582822',blush:'ac4334',lip:'843322',hint:'ffbd7d'},
 healer:{width:1.025,jaw:1.04,nose:.92,eye:'a35622',brown:'3f1917',light:'e4925c',shadow:'642b23',blush:'b73b2b',lip:'ae2926',hint:'ffc888'},
 mage:{width:.98,jaw:.94,nose:.94,eye:'27aaba',brown:'1c1d34',light:'b66a52',shadow:'381d27',blush:'a3383e',lip:'911f36',hint:'f3a277'}
};
const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
// The rest pose of each carved face shares three vertical landmarks. Each
// painted pair is packed side by side. Coordinates are fractions of a square
// measured down from its top left corner, before Three's texture Y flip.
//                 plate, half, centre, pupil gap, eyes, nose, lips, chin
const registry={
 archer:['archer-mage',0,.533,.296,.391,.595,.703,.906],
 mage:  ['archer-mage',1,.502,.286,.396,.579,.700,.894],
 guard: ['guard-healer',0,.532,.270,.375,.555,.666,.897],
 healer:['guard-healer',1,.514,.264,.403,.576,.694,.882],
 smith: ['smith-scout',0,.518,.273,.384,.546,.660,.923],
 scout: ['smith-scout',1,.515,.273,.420,.590,.704,.887]
};
const plates=new WeakMap();
function paintedPlate(paint,name){
 // The two models can share one texture within a world. Do not retain it
 // when the renderer is disposed or a different film takes over.
 const owner=paint.uniforms.faceMap||paint;
 let cache=plates.get(owner);
 if(!cache){cache=new Map();plates.set(owner,cache)}
 if(!cache.has(name)){
  const url=new URL('./art/visages-'+name+'.webp',import.meta.url);
  const loaded=new T.TextureLoader().loadAsync(url.href).then(tex=>{
   tex.anisotropy=4;return tex;
  }).catch(()=>{cache.delete(name);return null});
  cache.set(name,loaded);
 }
 return cache.get(name);
}
const projection=`
varying float cheek;
uniform vec4 visageBox;
uniform vec4 visageRows;
vec3 portraitPigment(sampler2D source,vec2 coord){
 if(visageBox.w<.5)return texture2D(source,coord).rgb;
 // Keep the eye sockets, nose tip, lips and chin aligned with the sculpt
 // even on the wider jaws and the two different beard lengths.
 float y=coord.y*.256;
 vec4 v=visageRows;
 float row=mix(v.w,v.z,clamp(y/.046,0.,1.))
    +(v.y-v.z)*clamp((y-.046)/.029,0.,1.)
    +(v.x-v.y)*clamp((y-.075)/.039,0.,1.)
    -max(0.,y-.114)*3.95;
 float x=(coord.x-.5)*visageBox.z;
 float col=visageBox.y+x;
 vec3 colour=texture2D(source,vec2((visageBox.x+clamp(col,.026,.974))*.5,clamp(1.-row,.028,.97))).rgb;
 return colour;
}
`;
function paintMaterial(id,paint,base){
 const [name,half,centre,gap,...rows]=registry[id];
 const box=new T.Vector4(half,centre,.256*gap/(.068*features[id].width),0);
 const map={value:base};
 // Feather the frontal painting into the jaw in head-local coordinates.
 // Turning towards the light must never carry the lips under the chin.
 const vertexShader='varying float cheek;\n'+paint.vertexShader.replace('void main(){',`void main(){
  float centre=.046-.042*smoothstep(.012,.093,position.y);
  cheek=smoothstep(.001,.036,position.z-centre)*smoothstep(0.,.011,position.y);`);
 const frag=paint.fragmentShader.replace('texture2D(enemyMap,st).rgb','mix(col,portraitPigment(enemyMap,st),cheek)');
 const material=new T.ShaderMaterial({vertexShader,fragmentShader:projection+frag,
  uniforms:{...paint.uniforms,enemyMap:map,visageBox:{value:box},visageRows:{value:new T.Vector4(...rows)}},side:T.DoubleSide});
 let closed=false;
 material.addEventListener('dispose',()=>{closed=true});
 material.userData.ready=paintedPlate(paint,name).then(texture=>{
  if(!texture||closed)return false;
  map.value=texture;box.w=1;base.dispose();
  return true;
 });
 return material;
}
export function facePaint(id,paint){
 if(!globalThis.document||!paint?.isShaderMaterial)return paint;
 const p=features[id],r=rng(317+id.length);
 const mage=id==='mage',guard=id==='guard'||id==='smith',ivo=id==='archer',ana=id==='healer';
 const scout=id==='scout',smith=id==='smith';
 const map=document.createElement('canvas');
 map.width=map.height=512;
 const g=map.getContext('2d');
 g.setTransform(2/p.width,0,0,-2,256,512);
 const shape=(c,path)=>{g.fillStyle='#'+c;g.fill(new Path2D(path))};
 const stroke=(c,width,path)=>{g.strokeStyle='#'+c;g.lineWidth=width;g.stroke(new Path2D(path))};
 const oval=(c,x,y,w,h,a=0)=>{
  g.fillStyle='#'+c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill();
 };
 function shade(c,x,y,w,h){
  g.save();g.translate(x,y);g.scale(w,h);
  const a=g.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,'#'+c);a.addColorStop(1,'#'+c.slice(0,6)+'00');
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
 }
 g.fillStyle='#'+p.shadow;g.fillRect(-160,0,320,256);
 shade(p.light,0,104,101,172);shade(p.light,-18,99,69,136);
 shade(p.hint+'83',-19,138,52,39);shade(p.shadow+'b3',0,165,85,42);
 shade(p.hint+'9f',2,21,30,18);shade(p.shadow,1,33,23,5);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  shade(p.blush+'b8',48,85,41,26);shade(p.shadow+'b9',64,51,31,53);
  shade(p.hint+'85',46,94,25,11);shade(p.shadow+'d8',37,119,38,21);
  shade(p.shadow+'b1',12,93,9,26);
  shape(p.brown+'38','M6 138L29 149 73 136 64 109 40 127 23 119 14 92Z');
  const rise=(s>0?1:-1)*(ivo?3.5:scout?2.7:ana?1.5:1);
  g.save();g.translate(0,rise);
  shape(p.brown,smith?'M8 141Q26 134 39 143L65 139 54 136 64 133 38 134Q16 124 12 129Z':
   scout?'M9 132L31 145 52 146 66 137Q43 146 29 136L9 128Z':
   guard?'M9 141Q26 133 47 142L64 143 57 138 69 137 44 131 15 127Z':
   ivo?'M12 134Q35 139 48 146L63 137 47 140 21 129 12 128Z':
   mage?'M10 133Q32 132 51 146L66 139 50 141 24 129 11 128Z':
   'M12 134Q32 149 48 145L63 136Q45 143 32 139L13 129Z');
  if(guard)stroke('b89a78',1.8,'M15 137L20 133M19 140L24 135M44 136L57 140M39 135L47 139');
  g.restore();
  g.save();g.translate(34,115);g.scale(guard?.985:1,guard?.74:ivo?.86:scout?.987:1.07);g.translate(-34,-115);
  shape(p.brown+'ad','M13 116 Q28 130 44 125L61 128 46 115 24 111Z');
  shape(p.light+'b8','M13 114 Q27 127 49 123 Q28 123 15 111Z');
  shape('3b191c','M14 111Q28 125 46 120L60 126 53 114Q37 102 16 109Z');
  shape('f7ddb7','M16 111Q28 121 51 117Q37 104 16 111Z');
  const x=32.4+s*(ana?.4:ivo?-1.3:mage?.9:-.6);
  oval('271b1c',x,114.3,6.39,6.78);oval(p.eye,x,113.5,4.99,5.08);
  oval(mage?'78e3ec':'e4b75b',x,110.8,3.8,1.97);
  oval('160f17',x,114.5,3.3,4.37);oval('fff9da',x-s*2.15,116.49,1.55,1.33);
  oval('ffedbd',x+s*2.43,111,.68,.94);
  shape(mage?'111226':'251316',mage||ana||scout?
   'M13 110Q25 124 48 120L64 129 59 122 67 124 52 115 Q27 122 13 110Z':
   'M14 111Q28 124 48 120L59 121 52 115Q32 121 14 111Z');
  shape('662621','M19 109Q34 104 51 115Q36 103 25 107Z');
  shape(p.hint+'be','M21 106Q33 100 48 108Q30 99 23 104Z');
  g.restore();
  shape(p.shadow+'9d','M12 91L14 76 9 69 18 73Z');
  shape('6a251e','M3 73 Q11 78 14 72L8 73 5 71Z');
  if(guard){
   stroke('5d2823b5',1.4,'M30 100Q49 99 55 108 M51 107L66 103 M15 71Q18 68 24 56 M23 56L26 48 M8 150L42 153');
   stroke('f9a56199',1.15,'M24 99Q43 95 56 105 M23 57L29 47 M8 152L49 155');
  }
  if(ivo||ana||scout||smith){
   for(let i=0;i<(scout?57:38);i++)oval((i%3?p.brown:p.hint)+(smith?'4e':'78'),r(4,61),r(76,98),r(.3,1.32),r(.33,1.03),r(-1,1));
  }else if(mage){
   shape('288c93','M24 100Q48 105 63 114L60 106 54 106 48 95 44 101 35 97Z');
   shape('ffd06d','M38 99L46 102 43 94Z');oval('ffe590',52,101,1.7,1.7);
   oval('93eeee',48,92,1.6,1.6);
  }
  g.restore();
 }
 shade(p.hint+'aa',-2,91,7,28);shade(p.hint+'d3',-2,78,9,5);
 shape(p.lip,ana?'M-23 49Q-14 48 -6 53L0 51 6 53 25 49 13 41 2 38 -12 40Z':
  'M-23 46Q-14 48 -6 52L0 50 5 52 23 46 9 39 -6 38Z');
 shape('471820',ana?'M-25 50Q1 44 26 50 Q12 43 1 44 -15 43 -25 50Z':
  ivo?'M-24 50Q0 45 21 46 Q1 42 -20 47Z':'M-22 46Q-9 48 1 46L24 46 8 44 0 43 -9 45Z');
 shape(p.hint+'bd','M-12 42L7 42 3 40 -5 40Z');
 if(scout){
  shade('ef633c6b',-1,78,15,12);
  stroke('522625',1.31,'M-23 45Q-25 46 -25 43M11 70L15 69');
  oval('743326',21,54,1.3,1.1);
 }
 if(smith){
  stroke('58201795',1.3,'M-25 154Q-8 157 12 153T46 153M-8 121Q2 126 5 139 M-12 131Q-5 138 -9 145');
  stroke('e89559a9',1.4,'M-24 152Q-8 155 12 151T46 151');
 }
 if(ivo)shape('ffbe87bf','M45 138L48 141 43 101 42 88 41 108Z');
 if(ana)oval('602521',-26,55,1.67,1.43);
 if(mage)shape('ffca70','M0 157L3 142 0 135 -3 142Z');
 for(let i=0;i<6000;i++){
  g.fillStyle=i%2?'#ffcd9422':'#4c1c151c';
  g.fillRect(r(-96,96),r(2,189),r(.23,1.87),r(.19,.75));
 }
 const texture=new T.CanvasTexture(map);texture.anisotropy=4;
 return paintMaterial(id,paint,texture);
}
// The original painted features stay at the same local heights. The
// closer sections follow the turn beneath the chin and the two eyelids.
const profile=[
 [0,.016,.022,.059],[.004,.028,.033,.053],[.012,.038,.045,.043],
 [.026,.051,.059,.032],[.041,.059,.067,.023],[.058,.064,.074,.016],
 [.078,.069,.082,.008],[.094,.075,.087,.004],[.116,.079,.09,0],
 [.137,.079,.097,-.002],[.177,.08,.096,-.01],[.201,.071,.084,-.014],
 [.222,.054,.058,-.017],[.237,.029,.035,-.02],[.243,.006,.009,-.02]
];
const heights=[0,.002,.005,.008,.011,.014,.018,.022,.026,.03,.033,.036,.039,.042,.044,.046,.048,.05,
 .053,.056,.06,.064,.068,.071,.073,.075,.077,.079,.082,.085,.089,.093,.097,.101,.105,.108,.111,.114,
 .117,.12,.123,.126,.13,.134,.139,.146,.154,.165,.177,.192,.206,.218,.23,.24,.243];
// Ochre and red reflected from the lower edge of each original portrait.
const clay={
 archer:['6c311b','bd6738'],mage:['53261b','914223'],guard:['542719','a4512a'],
 healer:['743217','cb713a'],smith:['3d1c13','77391f'],scout:['70321b','bd6033']
};
function section(y){
 let j=0;
 while(j<profile.length-2&&profile[j+1][0]<y)j++;
 const a=profile[Math.max(0,j-1)],b=profile[j],c=profile[j+1],d=profile[Math.min(profile.length-1,j+2)];
 const h=c[0]-b[0],u=clamp((y-b[0])/h),v=1-u;
 return [1,2,3].map(i=>v*v*((1+2*u)*b[i]+u*h*(c[i]-a[i])/(c[0]-a[0]))+
  u*u*((1+2*v)*c[i]-v*h*(d[i]-b[i])/(d[0]-b[0])));
}
function carve(m,id){
 const f=features[id],[dark,light]=clay[id];
 const older=id==='smith'||id==='guard';
 const front=id==='smith'?32:44,back=12;
 // Concentrate facets at the nose and cheek rather than inside the hair.
 const angles=row(front,t=>PI*(t-.5)-.118*sin((t-.5)*TAU));
 for(let i=1;i<back;i++)angles.push(PI*(.5+i/back));
 const levels=id==='smith'?heights.filter((v,i)=>!(i%2)||[.046,.075,.114].includes(v)):heights;
 function ring(y){
  const [radius,depth,z]=section(y);
  return a=>{
   const side=cos(a),x=radius*sin(a)*mix(f.jaw,1,smooth(.002,.086,y));
   if(side<=0)return [x*f.width,y,z+depth*side];
   const mark=(x0,y0,w,h)=>Math.exp(-(((Math.abs(x)-x0)/w)**2+((y-y0)/h)**2));
   const nose=.023*mark(0,.079,.012,.011)+.015*mark(0,.095,.011,.026)
    +.009*mark(.012,.074,.006,.007)-.002*mark(.01,.07,.0035,.0025);
   const socket=-.008*mark(.034,.115,.023,.013)+.006*mark(.032,.132,.029,.009);
   const lid=.0035*mark(.034,.114,.013,.006)+.0017*mark(.035,.121,.017,.0028);
   const cheek=.011*mark(.052,.094,.021,.021)+.003*mark(.028,.081,.019,.015);
   const lip=.006*mark(.005,.05,.015,.004)+.005*mark(0,.041,.017,.004)
    -.0016*mark(0,.046,.017,.0019)+.005*mark(0,.016,.022,.01);
   return [x*f.width,y,z+depth*side+(f.nose*nose+socket+lid+cheek+lip)*side];
  };
 }
 const rows=levels.map(y=>{
  const at=ring(y),above=ring(y+.0006),below=ring(y-.0006);
  return angles.map(a=>{
   const v=at(a),n=unit(cross(sub(at(a+.012),at(a-.012)),sub(above(a),below(a))));
   const plane=smooth(.001,.052,y+.19*v[2])*(.71+.29*smooth(-.031,.061,v[2]));
   return {v,n,c:blend(dark,light,plane),uv:[.5+v[0]/.256,y/.256]};
  });
 });
 for(let j=1;j<rows.length;j++)for(let i=0;i<angles.length;i++){
  const k=(i+1)%angles.length,a=rows[j-1],b=rows[j];
  for(const v of [a[i],a[k],b[k],a[i],b[k],b[i]])m.v(v.v,v.n,v.c,i<front?ENEMY:SKIN,v.uv);
 }
 m.fan(rows[0].map(t=>t.v).reverse(),dark,SKIN,[0,-.001,.059]);
 m.fan(rows.at(-1).map(t=>t.v),f.brown,GLAZE);
 // A rolled rim and its recessed concha read as an ear in profile.
 for(const s of [-1,1]){
  const ear=(x,y,z)=>[(f.width*.077+x)*s,y,z];
  m.oval(ear(0,.093,.001),[.013,.026,.014],blend(dark,light,.7),SKIN,11,6,.84);
  m.oval(ear(.011,.094,.002),[.0028,.015,.009],dark,SKIN,7,4,.73);
  const rim=[ear(.002,.071,.005),ear(.012,.078,-.004),ear(.014,.095,-.011),
   ear(.012,.11,-.009),ear(.007,.118,.001),ear(.006,.114,.01),ear(.009,.102,.011)];
  m.tube(rim,[.002,.003,.0031,.0038,.0045,.0034,.0013],light,SKIN,6);
  m.tube([ear(.012,.081,.004),ear(.014,.094,.001),ear(.013,.103,-.005)],
   [.001,.0022,older?.0016:.001],blend(dark,light,.74),SKIN,5);
 }
}

// This surface belongs to the coat. Its upper rings fit inside the skull,
// allowing the jaw to turn independently over the shadow below the chin.
export function throat(m,id){
 const [dark,light]=clay[id],heavy=id==='guard'||id==='smith',joint=heavy?.455:.446;
 const levels=[[-.085,.054,.047,.29],[-.057,.046,.042,.68],[-.036,.041,.04,.87],
  [-.019,.039,.038,.84],[0,.039,.037,.52],[.014,.041,.038,.36],
  [.031,.042,.037,.5],[.047,.037,.033,.62],[.061,.027,.026,.48]];
 const count=20;
 const rings=levels.map(([y,w,d,wash])=>Array.from({length:count},(_,i)=>{
  const a=i*TAU/count,x=sin(a),z=cos(a);
  const tendon=Math.exp(-((z-.51+clamp(y/.06,-1,1)*.45)**2)/.024)
   *smooth(-.072,-.026,y)*(1-smooth(.021,.049,y));
  const h=joint+y+.005*(1-z)*smooth(-.045,.017,y);
  const v=[(w+.0021*tendon)*x,h,(d+.002*tendon)*z-.005-.003*smooth(-.026,.026,y)];
  const c=tint(blend(dark,light,wash),.92+.08*z+.074*tendon-.13*smooth(-.016,.016,y)*clamp(z));
  return {v,c};
 }));
 rings.forEach((ring,j)=>ring.forEach((v,i)=>{
  const t=sub(ring[(i+1)%count].v,ring[(i+count-1)%count].v);
  const up=sub((rings[j+1]||ring)[i].v,(rings[j-1]||ring)[i].v);
  v.n=unit(cross(t,up));
 }));
 for(let j=1;j<rings.length;j++)for(let i=0;i<count;i++){
  const a=rings[j-1],b=rings[j],k=(i+1)%count;
  for(const q of [a[i],a[k],b[k],a[i],b[k],b[i]])m.v(q.v,q.n,q.c,SKIN);
 }
}
export function portrait(m,id,p){
 carve(m,id);
 m.oval([0,.128,-.045],[features[id].width*.091,.113,.091],features[id].brown,GLAZE,17,10,.64);
 if(id==='scout')m.oval([0,.16,-.018],[.09,.102,.107],'281719',GLAZE,19,10,.77);
 headwear[id]?.(m,p);
}
const headwear={archer:bycocket,guard:ferryman,healer:surgeon,mage:tidecaller,smith:millwright,scout:wayfinder};
const cast=(m,path,r,c=gold,mat=METAL,n=5)=>m.tube(path,r,c,mat,n);
const bead=(m,p,r,c=gold)=>m.oval(p,[r,r*1.17,r*.82],c,METAL,7,4);
const side=s=>(x,y,z)=>[x*s,y,z];
function brooch(m,p,r,c){
 bead(m,p,r,gold);bead(m,shift(p,0,0,r*.58),r*.69,c);
 bead(m,shift(p,-.13*r,.34*r,r),.16*r,'fff0bf');
}
function curl(m,path,radii,c,highlight,dir=1,sides=6){
 const cr=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)),false,'centripetal');
 const points=cr.getPoints(path.length*2).map(v=>v.toArray());
 const widths=points.map((_,i)=>{const a=i/(points.length-1)*(radii.length-1),j=Math.min(radii.length-2,Math.floor(a));return mix(radii[j],radii[j+1],a-j)});
 const start=m.tags.length;
 cast(m,points,widths,c,GLAZE,sides);
 // Follow each lock's cross-section instead of shading it as a bundle
 // of flat slats. Leave some cut planes at the ends for the painted edge.
 for(let j=0;j<points.length;j++){
  const v=points[j],u=j/(points.length-1);
  const wrap=(.8+.19*sin(PI*u))*(.93+.07*smooth(0,.17,u));
  const weight=.61+.19*sin(PI*u),factor=weight/widths[j];
  const smoothVertex=index=>{
   const k=index*3;
   const x=(m.pos[k]-v[0])*factor+(1-weight)*m.norm[k];
   const y=(m.pos[k+1]-v[1])*factor+(1-weight)*m.norm[k+1];
   const z=(m.pos[k+2]-v[2])*factor+(1-weight)*m.norm[k+2];
   const len=Math.hypot(x,y,z);
   m.norm[k]=x/len;m.norm[k+1]=y/len;m.norm[k+2]=z/len;
   for(let i=0;i<3;i++)m.tone[k+i]*=wrap;
  };
  for(let i=0;i<sides;i++){
   const first=start+(j*sides+i)*6,prior=first-sides*6;
   if(j>0){smoothVertex(prior);smoothVertex(prior+1);smoothVertex(prior+3)}
   if(j<points.length-1){smoothVertex(first+2);smoothVertex(first+4);smoothVertex(first+5)}
  }
 }
 if(highlight){
  const edge=points.map((q,i)=>shift(q,.38*dir*widths[i],.18*widths[i],.91*widths[i]));
  cast(m,edge,widths.map(w=>.093*w),highlight,GLAZE,3);
 }
}
function bycocket(m,p){
 const colors=['77321d','9a4222','582518','af5024','84371d'];
 const locks=[
  [[.055,.191,.063],[.021,.18,.091],[-.031,.163,.097],[-.052,.161,.092],[-.073,.143,.073]],
  [[.037,.182,.075],[-.02,.158,.095],[-.029,.138,.101],[-.037,.134,.096],[-.046,.125,.095]],
  [[-.009,.187,.081],[-.046,.172,.07],[-.064,.139,.071],[-.071,.11,.056],[-.067,.096,.06]],
  [[.048,.178,.065],[.062,.17,.086],[.07,.154,.075],[.061,.144,.082],[.069,.126,.069]],
  [[.029,.186,.067],[.043,.164,.085],[.059,.155,.091],[.06,.143,.084],[.048,.136,.092]]
 ];
 locks.forEach((v,i)=>curl(m,v,[.019,.017,.013,.008,.001],colors[i],i%2?'cf6937':'e88845',1,9));
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<8;i++){
   const k=i/7;
   curl(m,[f(.07,.17,.035-.096*k),f(.085,.135,.05-.123*k),f(.091,.099,.042-.135*k),
    f(.086,.067,.041-.16*k),f(.097,.037-.029*k,.042-.173*k),f(.092,.014-.028*k,.057-.192*k)],
    [.021,.023,.013,.014,.009,.001],colors[(i+2)%5],i%3?'b65f35':'eb8b46',s,8);
  }
  for(let i=0;i<4;i++){
   const z=.02-i*.036;
   curl(m,[f(.072,.144,z),f(.091,.115,z-.016),f(.104,.086,z-.026),f(.119,.083,z-.058)],[.016,.016,.011,.0006],colors[i],'d47736',s);
  }
 }
 const warp=(v,a)=>shift(v,0,-.024*sin(a)-.011*cos(a)+.003*cos(5*a));
 const felt=m.lathe(zero,[[.163,.101,.118,0,-.006],[.191,.112,.122,.002,-.011],
  [.212,.118,.123,.008,-.014],[.237,.108,.112,.017,-.029],[.26,.084,.085,.034,-.047],
  [.269,.071,.069,.049,-.074],[.272,.056,.055,.061,-.099],[.266,.036,.029,.081,-.13],
  [.252,.014,.011,.101,-.157]],(j,i)=>tint(p.main,.962+.078*cos(i*PI*.25)),CLOTH,32,0,.73,warp);
 for(let i=0;i<32;i+=8){
  const seam=felt.slice(1).map(r=>r[i]);
  cast(m,seam,.0024,p.shade,CLOTH,4);
  cast(m,seam.map(q=>shift(q,.001*sin(i*PI/16),.0015,.001*cos(i*PI/16))),.0012,p.light,CLOTH,4);
 }
 const rim=(a,j)=>{
  const width=[.097,.142,.144,.107][j];
  const tip=Math.max(cos(a),0)**5;
  return [width*sin(a),[.164,.168,.184,.198][j]-.025*sin(a)+.045*tip+.027*Math.abs(sin(a))*Math.abs(sin(a)),
    width*1.17*cos(a)+.042*tip-.013];
 };
 for(let j=0;j<3;j++)m.join(row(32,t=>rim(t*TAU,j)),row(32,t=>rim(t*TAU,j+1)),[p.shade,p.light,p.main][j],CLOTH,false);
 cast(m,row(32,t=>rim(t*TAU,2)),.0039,gold);
 cast(m,row(32,t=>rim(t*TAU,1)),.0025,'cd702b',CLOTH);
 hatband(m,rim);
 const pin=rim(-1.029,2);
 feather(m,pin,-.086,.126,-.17,.029,[p.shade,p.light]);
 feather(m,pin,-.07,.159,-.103,.026,['e59b33','f8d888']);
 feather(m,pin,-.103,.089,-.089,.021,[ivory,'fff1c8']);
 setting(m,pin,.025,'b9501b',-.916);
 m.ring([-.09,.06,.02],.011,.014,gilt,METAL,14,'xy');
}
function ferryman(m,p){
 const beard=['46383a','342c31','523f36','5f4c40','594039'],silver=['947969','aa9277','75635a'];
 // The chin splits into two rounded locks bound with a pair of bronze beads.
 const lower=(a,r)=>[.095*r*sin(a),.024-.042*cos(a),.101*r*cos(a)];
 const stubble=row(22,t=>lower((t-.5)*PI,1));
 m.join(stubble,stubble.map(v=>shift(v,0,.054)),beard[0],GLAZE,false);
 const r=rng(959);
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<13;i++){
   const t=i/12,b=i%3*.008;
   const sideburn=i>7;
   curl(m,[f(.009+t*.076,.021+t*t*.096,.092-.051*t*t),
    f(.011+t*.077,.004+t*t*.074,.095-.051*t*t),
    f(.019+t*.066,-.031+t*t*.056,.087-.049*t*t),
    f(.026+t*.034,-.066+t*t*.071,.081-.029*t*t),
    f(.018+t*.031,-.084+t*t*.079+b,.068-.03*t*t)],
    [.01,.018,.016,.014,.003],sideburn?r.pick(silver):r.pick(beard),r.pick(silver),s);
  }
  for(let i=0;i<5;i++){
   const z=.049-i*.027;
   curl(m,[f(.083,.175,z),f(.094,.14,z-.008),f(.099,.098,z-.007),f(.105,.066,z-.022),f(.093,.047,z-.039)],
    [.011,.014,.015,.013,.001],silver[i%3],'ccb38e',s);
  }
  for(let i=0;i<4;i++){
   const d=i*.004;
   curl(m,[f(.002,.063-d,.107),f(.018,.062-d,.109),f(.033,.05-d,.11),f(.052,.031-d,.102),f(.071,.032-d,.087),f(.079,.042-d,.081)],
     [.006,.009,.009,.008,.005,.0003],i%3?beard[0]:silver[2],i%2?'9a8271':'b19880',s);
  }
  const knot=f(.036,-.042,.086);
  m.lathe(knot,[[-.007,.014,.011],[0,.016,.013],[.007,.015,.013]],gold,METAL,8);
  bead(m,f(.087,.074,.036),.007,gilt);
 }
 const fold=(v,a)=>shift(v,0,.009*sin(2*a)-.006*cos(a));
 const crown=m.tags.length;
 m.lathe(zero,[[.153,.103,.119],[.199,.116,.127],[.245,.124,.119,-.011,-.014],[.269,.104,.108,-.019,-.029],[.277,.037,.058,-.026,-.036],[.274,.019,.036,-.033,-.052]],'633126',CLOTH,22,0,.46,fold);
 edging(m,crown+22*6,22,1,11);
 m.lathe(zero,[[.148,.111,.123],[.155,.118,.128],[.17,.117,.13],[.198,.116,.129],[.208,.113,.124],[.21,.109,.123]],j=>[brass,p.shade,p.main,gold,brass][j],METAL,22,0,.33,fold,false);
 for(let i=-6;i<=6;i++){
  const a=.217*i;
  const point=(x,y)=>[.121*sin(a+x),y+.009*sin(2*a)-.006*cos(a),.132*cos(a+x)];
  m.quad(point(-.071,.176),point(0,.188),point(.071,.176),point(0,.166),gilt,METAL);
 }
 const center=[0,.176,.133];
 setting(m,center,.026,p.trim,0,10);
 for(let i=-2;i<=2;i++){
  const a=i*PI*.333;
  const seam=[[.207,.117,.126,0,0],[.245,.124,.119,-.011,-.014],[.269,.104,.108,-.019,-.029],
   [.277,.037,.058,-.026,-.036]].map(([y,w,d,x,z])=>fold([x+w*sin(a),y,z+d*cos(a)],a));
  cast(m,seam,.0024,'97472c',CLOTH,4);
 }
 for(const s of [-1,1])cast(m,[shift(center,0,.002,.023),shift(center,s*.031,.017,.006),shift(center,s*.059,.042,-.011)],[.003,.005,.001],gold);
}
function surgeon(m,p){
 const colors=['321621','54241f','471c1c','61211f'];
 const shade='982b21';
 // The cap has a folded red lining over the hair, tied at the nape.
 m.oval([0,.146,-.025],[.103,.109,.114],colors[0],GLAZE,16,9,.64);
 m.oval([0,.091,-.118],[.082,.071,.071],colors[1],GLAZE,12,8,.75);
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<6;i++){
   const k=i/5;
   curl(m,[f(.004,.19,.081),f(.024+k*.028,.19-.017*k,.085),f(.059+.008*k,.186-.041*k,.074),
    f(.086,.144-.037*k,.045),f(.081,.108-.037*k,.05),f(.082,.083-.044*k,.029)],
    [.007,.016,.018,.016,.014,.004],colors[i%4],i%3?'994127':'bc6132',s);
  }
  for(let i=0;i<3;i++){
   const d=.006*i;
   curl(m,[f(.08,.14,.036),f(.076+d,.11,.047),f(.07+d,.073,.06),f(.075+d,.053,.066),f(.092+d,.038,.06),f(.088+d,.023,.058),f(.08+d,.029,.056)],
    [.009,.009,.007,.006,.003,.002,.0003],colors[i],'a74b29',s);
  }
  const pos=f(.088,.067,.031);
  cast(m,[pos,shift(pos,0,-.029)],.0019,gilt);
  brooch(m,shift(pos,0,-.036),.008,p.trim);
 }
 const section=(q,a)=>shift(q,0,.008*sin(3*a)-.012*cos(a));
 m.lathe(zero,[[.177,.102,.113],[.196,.115,.129],[.218,.111,.126],[.238,.11,.114],[.263,.084,.094],[.279,.044,.052],[.277,.013,.015]],j=>[p.shade,p.trim,p.light,p.main,p.main,p.light][j],CLOTH,22,0,.45,section);
 const edge=(t,y,r)=>[sin(t)*r,y+.008*sin(3*t)-.012*cos(t),cos(t)*r*1.13];
 for(const [h,r] of [[.186,.113],[.218,.113],[.243,.108]])cast(m,row(26,t=>edge(t*TAU,h,r)),.0025,gold);
 for(let j=-5;j<=5;j++){
  const a=j*.228;
  m.quad(edge(a,.206,.116),edge(a+.055,.228,.114),edge(a,.238,.114),edge(a-.055,.228,.114),p.trim,CLOTH);
 }
 setting(m,[-.021,.207,.13],.018,p.shade,-.13,8);
 for(let i=-2;i<=2;i++){
  const a=i*PI*.264;
  cast(m,[[.241,.11],[.253,.095],[.263,.084],[.279,.044],[.278,.014]].map(([y,r])=>
   section([r*sin(a),y,r*1.13*cos(a)],a)),.0018,'ce8f45',CLOTH,4);
 }
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<8;i++){
   const P=(u,v)=>f(.095+v*.061+.014*sin(PI*2*u+v)+.013*sin(PI*v),.234-.059*u-.31*v+.044*v*u,-.095+.081*u-.107*v);
   for(let j=0;j<7;j++){
    const u=i/8,v=j/7;
    m.quad(P(u,v),P(u+.125,v),P(u+.125,v+1/7),P(u,v+1/7),i===7||j===6?p.trim:i%3===0?p.main:p.light,CLOTH);
   }
  }
  setting(m,f(.109,.183,.017),.017,p.trim,s*1.246,8);
 }
}
function tidecaller(m,p){
 const cool=['d2e5df','8bbac3','9bd1db','73acb9','c4e3e3'];
 m.oval([0,.134,-.047],[.097,.125,.11],cool[1],GLAZE,17,11,.72);
 m.oval([0,.245,-.095],[.091,.084,.093],cool[0],GLAZE,14,9,.61);
 // From above, a fan of swept locks joins the comb to the curled bun.
 // Each tip tucks under the wave rather than stopping at the hairline.
 for(let i=-4;i<=4;i++){
  const a=i/4,x=.064*a;
  curl(m,[[x*.58,.161+.016*Math.abs(a),.087-.017*a*a],
   [x*.85-.009,.197,.092-.017*a*a],[x-.022,.227,.069-.024*a*a],
   [x-.006,.253-.013*a,.021-.021*a*a],[x*.88+.018,.264-.022*a,-.028],[x*.72+.022,.267,-.091]],
   [.006,.014,.015,.017,.015,.004],blend(cool[2],cool[(i+5)%5],.44),i%2?'d8f5f2':null,1,8);
 }
 // The chignon turns across the fan. Its lower loop sits over the tips
 // of the swept hair and the upper loop tucks inside the breaking wave.
 for(let j=-3;j<=4;j++){
  const path=row(7,t=>{
   const a=(t-.5)*PI*1.27;
   const rise=.012+.16*j+.173*sin(a)+.07*cos(a*2+j*.384);
   const radius=Math.sqrt(1-rise*rise);
   return [.091*radius*sin(a),.245+.084*rise,-.095+.093*radius*cos(a)];
  });
  curl(m,path,[.004,.008,.011,.013,.012,.011,.008,.003],
   blend(cool[0],cool[(j+3)%5],.43),j%2?'e1f6ed':null,1,7);
 }
 // Hair piled in a breaking wave above the comb, with a pair of trailing
 // curls. Small drop earrings echo the glass globe on her staff.
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<8;i++){
   const k=i/7;
   curl(m,[f(.002,.171,.089),f(.025+k*.021,.18+.028*k,.087),f(.059+k*.014,.151+.083*k,.069),
    f(.086,.126+.108*k,.032),f(.081,.081+.163*k,-.045),f(.061,.083+.164*k,-.105),f(.011,.107+.172*k,-.118)],
    [.007,.016,.018,.021,.022,.021,.01],cool[(i+2)%5],i%2?'ebffed':'80d3e2',s);
  }
  for(let i=0;i<3;i++){
   const k=i*.008;
   curl(m,[f(.073,.159,.05),f(.083+k,.111,.042),f(.073+k,.066,.059),f(.083+k,.012,.082),
    f(.109+k,-.005,.074),f(.102+k,-.039,.102),f(.079+k,-.039,.112)],
    [.009,.014,.013,.011,.009,.006,.001],cool[i],i%2?'bdfaff':'ebffed',s,8);
  }
  pendant(m,f,s,p.trim);
  for(let j=0;j<3;j++){
   const u=j*.018,z=j*.041;
   const band=[f(.079,.138,.071-z),f(.111,.173,.05-z),f(.124+u,.256-u,.021-z),
     f(.099,.209-u,.027-z),f(.06,.172,.074-z)];
   m.panel(band,p.shade,METAL,.007,gold);cast(m,[...band,band[0]],.0028,gold);
  }
  waveComb(m,f);
 }
 for(let i=0;i<9;i++){
  const k=i/8;
  curl(m,[[-.069+k*.118,.195,-.046],[-.098+k*.15,.261,-.065],[-.073+k*.127,.306,-.09],
   [.012+k*.064,.323,-.071],[.055+k*.034,.29,-.084],[.034,.265,-.137]],
   [.009,.021,.022,.019,.016,.003],cool[i%5],'e7ffef',1,8);
 }
 const at=(u,h)=>[.103*sin(u),h+.023*Math.abs(sin(u)),.112*cos(u)];
 for(let j=0;j<2;j++)cast(m,row(24,t=>at((t-.5)*PI,.152+.013*j)),.0033,j?gold:gilt);
 for(let j=-4;j<=4;j++){
  const a=j*.27,c=at(a,.165),h=.035+.027*cos(j*1.263);
  const pts=[shift(c,-.011,0,.001),shift(c,0,h,.005),shift(c,.013,0,.001),shift(c,0,-.012,.003)];
  m.panel(pts,p.shade,METAL,.006,gold);cast(m,[...pts,pts[0]],.0024,gilt);
  if(j)brooch(m,shift(c,0,.002,.006),.005,p.trim);
  else setting(m,shift(c,0,.003,.009),.017,p.trim);
  if(h>.029){
   const top=shift(c,0,h-.011,.006),tip=shift(c,0,.014,.006);
   const middle=shift(c,0,h*.57,.009);
   m.tri(tip,shift(middle,.004),top,'217590',GLAZE);
   m.tri(tip,top,shift(middle,-.004),'7be3ea',GLAZE);
  }
 }
}

function millwright(m,p){
 const r=rng(1717);
 const shade=['29232a','4a3b37','3c3230','241e23','4c3f3a'],grey=['856e5e','aa9480','78685a'];
 const wave=(a,y)=>[.109*sin(a),y+.014*sin(a)+.023*cos(a),.128*cos(a)-.013];
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<12;i++){
   const h=i/11,sideburn=i>6;
   const top=f(.007+.083*h,.023+.079*h*h,.091-.052*h*h);
   const end=f(.034+h*.008,-.099+h*h*.042,.178-.009*h);
   const colors=sideburn?grey:shade;
   curl(m,[top,f(.009+.087*h,.002+.064*h*h,.101-.034*h*h),
    f(.019+.076*h,-.036+.044*h*h,.135-.035*h),
    f(.014+.057*h,-.057+.026*h*h,.158-.011*h),end],
    [.012,.019,.02,.016,.009],r.pick(colors),r.pick(grey),s);
   if(i%2===0){
    const j=i*.003;
    curl(m,[end,f(.047-j,-.118,.197-j),f(.025+j,-.139,.218-j),f(.033+j,-.166,.215),f(.022+j,-.184+r(0,.026),.228+j)],
     [.011,.014,.011,.008,.001],r.pick(shade),r.pick(grey),s);
   }
  }
  for(let j=0;j<4;j++){
   const k=j*.0034;
   curl(m,[f(.0001,.063-k,.109),f(.022,.061-k,.11),f(.051,.049-k,.102),f(.069,.019-k,.084),
    f(.073,.004-k,.079),f(.081,.014-k,.071)],
    [.005,.009,.011,.01,.006,.0005],r.pick(shade),j===1?'c4a684':r.pick(grey),s);
  }
  m.lathe(f(.037,-.09,.181),[[-.018,.022],[-.014,.024],[.003,.024],[.007,.021]],i=>i===1?gold:gilt,METAL,10,0,.24,
   v=>shift(v,0,0,-.69*v[1]));
  for(let i=0;i<4;i++){
   const a=f(.087,.15,.035-.024*i);
   curl(m,[a,shift(a,s*.013,-.012),shift(a,s*.017,-.029,.008),shift(a,s*.009,-.043,.014),shift(a,s*.012,-.056,.004)],
    [.012,.016,.013,.009,.001],r.pick(shade),r.pick(grey),s);
  }
 }
 for(let i=0;i<32;i++){
  const a=TAU*i/32,edge=wave(a,.15);
  const low=shift(edge,-.009*sin(a),.001-.025*(1-cos(a)),.002*cos(a));
  for(let j=0;j<3;j++){
   const root=shift(low,.004*sin(j),j*.009,.005*cos(j));
   m.oval(root,[.015,.012,.014],r.pick(shade),GLAZE,7,4);
   cast(m,row(8,t=>shift(root,.009*sin(t*TAU),.007*cos(t*TAU),.012*cos(a))),
    .0019,r.pick(a>.97&&a<1.53?grey:shade),GLAZE,4);
  }
 }
 const warp=(v,a)=>shift(v,.003*cos(9*a),.014*sin(a)+.023*cos(a)+.002*sin(6*a),-.013);
 const cap=m.tags.length;
 m.lathe(zero,[[.168,.112,.129],[.203,.116,.13],[.226,.112,.113],[.258,.089,.092,-.008,-.012],
  [.275,.04,.05,-.015,-.026],[.274,.011,.013,-.031,-.028]],
  (j,i)=>j<1?'782619':i%3?'9b2918':'ad3820',CLOTH,26,0,.59,warp);
 // Hammer marks echo the neck binding above the rolled brass lattice.
 edging(m,cap+26*6,26,1,13);
 const edge=(a,h)=>shift(wave(a,h),.011*sin(a),0,.005*cos(a));
 for(const y of [.172,.196])cast(m,row(40,t=>edge(t*TAU,y)),.0027,gold);
 for(const d of [1,-1])cast(m,row(120,t=>edge(t*TAU,.184+.007*d*cos(18*t*TAU))),.0023,gilt);
 setting(m,edge(-.663,.184),.016,'bf471e',-.663,6);
}
function wayfinder(m,p){
 const hair=['2b1716','3f2019','1a161c','351f1d'],lining='104446',amber='e78313';
 const r=rng(213);
 // A hood is a series of uneven hoops. The apex projects over the brow,
 // opening into a deep, folded cowl that seats on the collar.
 const sweep=(t,u)=>{
  const a=(t-.5)*PI*1.145;
  const edge=Math.abs(t-.5)*2;
  const back=clamp((u-.674)*3.067);
  // Ease the cloth away from the temple locks between the hem and nape.
  const ease=.01*sin(PI*u)**2*sin(a)**4;
  const w=(.141-.065*back+.046*edge**5)*(1+.034*sin(8*a+u*5))+ease;
  const lift=(.019*cos(a*3)+.021*Math.exp(-34*a*a))*(1-u);
  return [w*sin(a)-.014*u,.067+.206*cos(a)-.079*edge**4+lift-.093*back*back,
   .128-.313*u+.011*cos(3*a+u*3)-.019*edge**3];
 };
 const depths=[0,.077,.115,.173,.261,.379,.517,.65,.722,.806,.906,1];
 const hoops=depths.map(k=>row(48,t=>sweep(t,k)));
 const normals=depths.map(k=>row(48,t=>unit(cross(
  sub(sweep(t+.001,k),sweep(t-.001,k)),sub(sweep(t,k+.001),sweep(t,k-.001))))));
 const rim=hoops[0].map(v=>shift(v,-v[0]*.072,-.009,.003));
 m.join(rim,hoops[0],lining,CLOTH,false);
 cast(m,rim,.003,gold);
 const cowl=m.tags.length;
 for(let i=1;i<hoops.length;i++)for(let j=0;j<48;j++){
  const a=hoops[i-1],b=hoops[i],na=normals[i-1],nb=normals[i];
  const phase=(j-23.5)*.612-depths[i]*3.764;
  const fold=.51+.37*cos(phase)+.12*cos(phase*2+.37);
  const dye=i===1?lining:i===2?'ffc04c':blend('c05a1c','fba31a',fold);
  m.quad(a[j],a[j+1],b[j+1],b[j],dye,CLOTH,[na[j],na[j+1],nb[j+1],nb[j]]);
 }
 // Repeat the swallow on the outer fold behind the plain gold lip.
 edging(m,cowl+2*48*6,48,2,6);
 const seam=row(19,t=>sweep(.5,.115+.885*t));
 cast(m,seam,.0029,'a54c1c',CLOTH);
 cast(m,seam.map(v=>shift(v,0,.0025)),.0014,'f1c567',CLOTH,4);
 edgeStitch(m,sweep);
 m.fan(hoops.at(-1),amber,CLOTH,[-.021,.067,-.183]);
 for(let j=0;j<4;j++){
  const edge=row(33,t=>{
   const a=(t-.5)*TAU;
   return [(.165+.004*j)*sin(a),-.063+.017*j-.034*cos(a)+.018*sin(a*2),(.163-.01*j)*cos(a)-.014];
  });
  const first=m.tags.length;
  cast(m,edge,.021,j===2?lining:j%2?'f6a22c':amber,CLOTH,7);
  // The second facet of the upper roll is visible above the green fold.
  if(j===3)cordEdge(m,first+6,33,11,7);
 }
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<5;i++){
   const t=i*.005;
   curl(m,[f(.0001,.2,.08),f(.032,.184+t,.085),f(.077,.16+t,.084-t),
    f(.091,.118+t,.069-t),f(.077,.09,.062-t),f(.092,.074,.047-t)],
    [.006,.012,.014,.012,.008,.001],hair[i%4],i%3?'773e23':'9c5e31',s);
  }
  for(let j=0;j<3;j++){
   const t=j*.007;
   curl(m,[f(.026,.197,.087),f(.057+t,.157,.088),f(.086,.126+t,.085),f(.075,.102,.069),
    f(.064,.082,.075),f(.07,.059,.067),f(.079,.049,.075)],
    [.006,.009,.007,.004,.004,.002,.0004],hair[j],'6c3a22',s);
  }
  m.ring(f(.089,.078,.043),.011,.013,gold,METAL,14,'xy');
 }
 // Three interleaved strands, tied with a strip of gilt gauze.
 const path=t=>[.102+.014*sin(t*6),.072-.338*t,.05+.156*Math.sin(Math.min(1,t*1.48)*PI/2)];
 for(let j=0;j<3;j++){
  const strand=row(44,t=>shift(path(t),.016*sin(8*PI*t+TAU*j/3)*(1-.47*t),0,.012*cos(8*PI*t+TAU*j/3)));
  cast(m,strand,row(44,t=>.019-.008*t),hair[j],GLAZE,7);
  cast(m,strand.map((v,i)=>shift(v,.004,0,.017-i*.00017)),.0018,'965934',GLAZE,4);
 }
 m.lathe(path(.88),[[-.008,.022],[0,.023],[.015,.022]],gold,METAL,9);
 for(let i=0;i<8;i++)if(i%3!==0){
  const q=shift(path(.16+i/13),r(-.02,.02),.001,.031);
  m.oval(q,[.0034,.002,.002],ivory,CLOTH,5,3);
 }
}
