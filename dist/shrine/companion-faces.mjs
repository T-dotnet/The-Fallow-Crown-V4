// Portraits use the same pigment and light shader as the existing soldiers.
// The millimetre portrait grid is used for both carving and painting.
import {mobileDisplay} from './resolution.mjs';
import * as T from './vendor/three.module.min.js';
import {loadPortrait,portraitReady,projectPortrait} from './portrait-refresh.mjs';
import {edging,cordEdge} from './companion-weave.mjs';
import {setting,hatband,feather,waveComb,pendant,edgeStitch} from './companion-filigree.mjs';
import {unit,cross,sub,sin,cos,TAU,PI,shift,mix,clamp,rng,zero,blend,tint,smooth,rgb,
  SKIN,ENEMY,GLAZE,FUR,METAL,CLOTH,gilt,gold,brass,ivory} from './forge.mjs';
const features={
 smith:{width:1.174,jaw:1.26,eye:'97501b',brown:'23181b',light:'b86941',shadow:'391d1a',blush:'9a4233',lip:'7e3828',hint:'ef9b57'},
 scout:{width:1.037,jaw:.989,eye:'807636',brown:'281518',light:'df875a',shadow:'693426',blush:'c94e36',lip:'b5412c',hint:'ffc488'},
 archer:{width:1.04,jaw:1.12,eye:'47836b',brown:'672917',light:'f5b477',shadow:'7b3927',blush:'c94f35',lip:'a44c34',hint:'ffd191'},
 guard:{width:1.15,jaw:1.26,eye:'7b989b',brown:'35292a',light:'dc905c',shadow:'582822',blush:'ac4334',lip:'843322',hint:'ffbd7d'},
 healer:{width:1.025,jaw:1.04,eye:'a35622',brown:'3f1917',light:'e4925c',shadow:'642b23',blush:'b73b2b',lip:'ae2926',hint:'ffc888'},
 mage:{width:.98,jaw:.94,eye:'27aaba',brown:'1c1d34',light:'b66a52',shadow:'381d27',blush:'a3383e',lip:'911f36',hint:'f3a277'}
};
const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
// Each pair shares a texture. Landmarks are fractions of one square read
// from its top left. Follow the slight bend from the midpoint of the eyes
// to the centre of the nose and mouth in the actual paintings.
//       plate, half, pupil gap, centre x for eyes/nose/lips, then
//       y for eyes/nose/lips/chin
const registry={
 archer:['archer-mage',0,.299, .535,.539,.536, .391,.589,.702,.906],
 mage:  ['archer-mage',1,.293, .502,.505,.509, .397,.585,.697,.894],
 guard: ['guard-healer',0,.272,.531,.534,.534, .375,.552,.665,.910],
 healer:['guard-healer',1,.271,.511,.514,.512, .403,.585,.689,.875],
 smith: ['smith-scout',0,.270, .522,.532,.534, .384,.533,.652,.923],
 scout: ['smith-scout',1,.266, .515,.519,.517, .420,.595,.702,.880]
};
// The V4 watercolours use different facial landmarks from the original
// portraits. Match each one to the same sculpt, including Ivo's grin.
const watercolours={
 archer:['archer-mage',0,.311,.511,.520,.530,.415,.608,.708,.927],
 mage:  ['archer-mage',1,.302,.511,.512,.517,.427,.629,.736,.912],
 guard: ['guard-healer',0,.318,.519,.530,.533,.292,.488,.613,.916],
 healer:['guard-healer',1,.313,.521,.526,.531,.381,.572,.665,.867],
 smith: ['smith-scout',0,.315,.519,.523,.518,.353,.512,.645,.916],
 scout: ['smith-scout',1,.306,.513,.512,.517,.409,.623,.731,.907]
};
// Measured on each 887px square of the close-up diptychs, from the top
// left of that half. Pupil spacing, three centre marks and four rows.
const closeStudies={
 archer:[270,456,463,469,370,546,629,819],
 mage:  [273,455,458,460,374,561,647,808],
 guard: [274,465,472,475,254,433,542,813],
 healer:[277,464,469,468,333,508,592,771],
 smith: [282,461,465,465,309,455,574,812],
 scout: [271,457,458,464,360,552,644,806]
};
const plates=new WeakMap();
function paintedPlate(paint,name){
 // The two models can share one texture within a world. Do not retain it
 // when the renderer is disposed or a different film takes over.
 const owner=paint.uniforms.faceMap||paint;
 let cache=plates.get(owner);
 if(!cache){cache=new Map();plates.set(owner,cache)}
 if(!cache.has(name)){
  const path=paint.uniforms.pigments?'../v4/art/faces/':'./art/visages-';
  const url=new URL(path+name+'.webp',import.meta.url);
  const loaded=loadPortrait(paint,url,name).then(tex=>{
   tex.anisotropy=Math.max(4,paint.uniforms.faceMap?.value?.anisotropy||0);return tex;
  }).catch(()=>{cache.delete(name);return null});
  cache.set(name,loaded);
 }
 return cache.get(name);
}
const projection=`
varying float cheek;
uniform vec4 visageBox;
uniform vec4 visageRows;
uniform vec3 visageAxis;
uniform vec3 visageIris;
uniform bool wearsBeard;
vec3 portraitPigment(sampler2D source,vec2 coord){
 if(visageBox.w<.5)return texture2D(source,coord).rgb;
 // Keep the eye sockets, nose tip, lips and chin aligned with the sculpt
 // even on the wider jaws and the two different beard lengths.
 float y=coord.y*.256;
 vec4 v=visageRows;
 float bridge=clamp((y-.075)/.039,0.,1.);
 float philtrum=clamp((y-.046)/.029,0.,1.);
 float row=mix(v.w,v.z,clamp(y/.046,0.,1.))
    +(v.y-v.z)*philtrum+(v.x-v.y)*bridge
    -max(0.,y-.114)*3.95;
 float x=(coord.x-.5)*visageBox.z;
 float axis=mix(mix(visageAxis.z,visageAxis.y,philtrum),visageAxis.x,bridge);
 // Give the temples a little more of the plate as the cheek turns away.
 float col=axis+x*(1.+.054*smoothstep(.19,.37,abs(x)));
 vec2 uv=vec2((visageBox.x+clamp(col,.026,.974))*.5,clamp(1.-row,.028,.97));
 vec3 colour=texture2D(source,uv,-.32).rgb;
 #ifdef CLOSE_PORTRAITS
 colour=resolvePigment(source,uv,colour);
 #endif
 // Reflected skylight reaches under the brim. Keep the glint on the
 // painted iris and let it disappear once the eye is only a few pixels.
 vec2 iris=vec2(x-sign(x)*visageBox.y,v.x-row);
 float socket=1.-smoothstep(.024,.114,length(iris*vec2(.89,1.57)));
 float opening=1.-smoothstep(.018,.042,length(iris*vec2(.59,1.61)));
 float radius=length(iris);
 float ring=smoothstep(.005,.012,radius)*(1.-smoothstep(.021,.029,radius));
 float glint=1.-smoothstep(.001,.0065,length(iris-vec2(-.005,.006)));
 float sharp=1.-smoothstep(.004,.020,fwidth(x));
 colour*=vec3(.976,1.005,1.047)+vec3(.11,.16,.21)*socket+.13*opening;
 colour+=visageIris*.14*ring*opening+vec3(.97,.93,.79)*glint*sharp*.53;
 return colour;
}
`;
// Project just the beard from the same plate onto the swept locks.
// Their own normals still catch light when the head turns. Mask the lip,
// sideburns, throat and the metal bindings in the head's rest pose.
const beardBrush=`
 if(wearsBeard&&reflection<.5&&visageBox.w>.5&&(abs(mode-8.)<.2||abs(mode-16.)<.2)){
  float x=restPoint.x;
  float y=restPoint.y;
  float turn=smoothstep(.028,.081,abs(x));
  float root=.031+.034*turn;
  float coverage=smoothstep(-.087,-.057,y)*(1.-smoothstep(root-.006,root+.011,y));
  coverage*=smoothstep(.023,.054,restPoint.z)*(1.-smoothstep(.087,.11,abs(x)));
  float u=visageAxis.z+x*visageBox.z*(.96+.17*smoothstep(.11,.153,restPoint.z))/.256;
  float v=max(visageRows.z+.072-.041*turn,.729+(.026-y)*2.29+.031*turn);
  vec2 uv=vec2(.5*(visageBox.x+clamp(u,.105,.906)),1.-min(.972,v));
  // Compute derivatives across the boundary before skipping bare pixels.
  vec2 dx=.86*dFdx(uv),dy=.86*dFdy(uv);
  if(coverage>0.){
   vec3 bristles=textureGrad(enemyMap,uv,dx,dy).rgb;
   c=mix(c,bristles*mix(light,vec3(1.04,1.01,.99),.68),.66*coverage);
  }
 }
`;
function paintMaterial(id,paint,base){
 const [name,half,gap,eyes,nose,lips,...rows]=(paint.uniforms.pigments?watercolours:registry)[id];
 const box=new T.Vector4(half,.5*gap,.256*gap/(.068*features[id].width),0);
 const map={value:base};
 // Feather the frontal painting into the jaw in head-local coordinates.
 // Turning towards the light must never carry the lips under the chin.
 const vertexShader='varying float cheek;\n'+paint.vertexShader.replace('void main(){',`void main(){
  float centre=.028-.023*smoothstep(.014,.092,position.y);
  cheek=smoothstep(.001,.04,position.z-centre)*smoothstep(0.,.009,position.y);`);
 const frag=paint.fragmentShader.replace('texture2D(enemyMap,st).rgb','mix(col,portraitPigment(enemyMap,st),cheek)')
  .replace('#ifdef PORTRAIT_GLAZE',beardBrush+'#ifdef PORTRAIT_GLAZE');
 const material=new T.ShaderMaterial({vertexShader,fragmentShader:projectPortrait(frag,projection),
  uniforms:{...paint.uniforms,enemyMap:map,wearsBeard:{value:id==='smith'||id==='guard'},
   visageBox:{value:box},visageAxis:{value:new T.Vector3(eyes,nose,lips)},visageRows:{value:new T.Vector4(...rows)},
   visageIris:{value:new T.Vector3(...rgb(features[id].eye))}},side:T.DoubleSide});
 let closed=false;
 material.addEventListener('dispose',()=>{
  if(!closed&&map.value===base)base.dispose();
  closed=true;
 });
 const done=paintedPlate(paint,name).then(texture=>{
  if(!texture||closed)return false;
  if(texture.userData?.closePortrait){
   const [distance,...points]=closeStudies[id].map(px=>px/887);
   box.y=distance*.5;
   box.z=.256*distance/(.068*features[id].width);
   material.uniforms.visageAxis.value.fromArray(points);
   material.uniforms.visageRows.value.fromArray(points,3);
  }
  map.value=texture;box.w=1;base.dispose();
  return true;
 });
 material.userData.ready=portraitReady(paint,done);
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
 if(!g)return paint;
 // Before the HD plate arrives, the canvas must use the same wider
 // pupil spacing as the sculpture, particularly for Borin and Tovin.
 g.setTransform(2*p.width,0,0,-2,256,512);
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
// Distances on the portrait grid, in millimetres. The width of the nose
// at the alae and the distance to a lip corner come from each plate.
//              ala   tip  brow  cheek  lip corner  fullness  chin
const relief={
 archer:[12.6, 18.7, 5.9,  8.5,     29.5,     4.6,     6.4],
 mage:  [13.5, 16.3, 3.6, 10.8,     27.2,     6.7,     4.4],
 guard: [15.4, 19.6, 7.2, 10.1,     24.5,     4.3,     6.3],
 healer:[12.7, 16.5, 4.1,  8.2,     28.4,     5.1,     4.8],
 smith: [18.9, 16.9, 7.8,  9.8,     29.1,     6.3,     6.8],
 scout: [12.4, 17.5, 4.8,  9.5,     28.1,     5.7,     5.4]
};
function likeness(x,y,shape,older){
 const mark=(x0,y0,w,h)=>Math.exp(-(((x-x0)/w)**2+((y-y0)/h)**2));
 const [ala,tip,brow,cheek,corner,fullness,chin]=shape;
 // Round cartilage flows into a narrower bridge. The two wings turn
 // back under the tip, with a small hollow just inside the painted rims.
 const nose=tip*mark(0,.078,.0076+.49*ala,.0106)
  +.014*mark(0,.099,.009+.28*ala,.026)+.0048*mark(0,.083,.016+.41*ala,.018)
  +.009*mark(ala,.075,.004+.22*ala,.0077)-.0029*mark(.73*ala,.072,.004,.0035)
  +.002*mark(0,.07,.004,.005);
 // The lids arc around the eye. Narrow relief along the upper lid lets
 // the painted lash line catch the same light as the rim of the brow.
 const span=(x-.034)/.019;
 const arch=.114+.0018*span;
 const fold=.0058*(1-span*span);
 const orbit=-.0092*mark(.033,.116,.023,.015)+brow*mark(.033,.131,.028,.009)
  +.005*mark(.034,arch,.014,.007)
  +.002*mark(.034,arch+fold,.017,.0029)+.0015*mark(.034,arch-.79*fold,.016,.0032)
  -(older?.0021:.0009)*mark(.033,.103+.003*span,.017,.0035);
 const plane=cheek*mark(.051,.093+.006*span,.023,.019)
  +.0032*mark(.03,.081,.021,.015)-(older?.0027:.0016)*mark(.052,.058,.017,.018);
 // A short philtrum, paired peaks above the mouth, a fuller lower lip
 // and a break where the lip turns beneath the chin.
 const mouth=fullness*(mark(.006,.05,.59*corner,.0043)+.96*mark(0,.041,.71*corner,.0046))
  -.0017*mark(0,.046,.82*corner,.0021)-.0024*mark(corner,.046,.0046,.0049)
  +.0019*mark(.005,.059,.004,.008)-.0019*mark(0,.033,.016,.004)
  +chin*mark(0,.016,.024,.011);
 return nose+orbit+plane+mouth;
}
export function carve(m,id){
 const f=features[id],[dark,light]=clay[id];
 const older=id==='smith'||id==='guard';
 const shape=relief[id].map(v=>v*.001);
 const front=50,back=12;
 // Concentrate facets at the nose and cheek rather than inside the hair.
 const angles=row(front,t=>PI*(t-.5)-.118*sin((t-.5)*TAU));
 for(let i=1;i<back;i++)angles.push(PI*(.5+i/back));
 function ring(y){
  const [radius,d,z0]=section(y);
  // Roll the underside into the throat as the jaw turns. Broaden the
  // orbital plane near the temples, keeping the bridge clear in profile.
  const underside=.018*(1-smooth(0,.029,y));
  const depth=d+underside,z=z0-underside;
  const turn=.184*smooth(.021,.085,y)*(1-smooth(.142,.172,y));
  return a=>{
   const side=cos(a),x=radius*sin(a)*mix(f.jaw,1,smooth(.002,.086,y));
   if(side<=0)return [x*f.width,y,z+depth*side];
   const base=depth*(1+turn*(1-side*side));
   return [x*f.width,y,z+(base+likeness(Math.abs(x),y,shape,older))*side];
  };
 }
 const rows=heights.map(y=>{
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
 m.fan(rows[0].map(t=>t.v).reverse(),dark,SKIN,[0,-.004,.033]);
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
  const tendon=Math.exp(-((z-.51+clamp(y/.06,-1,1)*.45)**2)/.04)
   *smooth(-.072,-.026,y)*(1-smooth(.021,.049,y));
  const hollow=smooth(.45,.92,z)*smooth(-.067,-.024,y)*(1-smooth(-.019,.015,y));
  const h=joint+y+.005*(1-z)*smooth(-.045,.017,y)+.0021*tendon*x*x;
  const v=[(w+.0034*tendon)*x,h,(d+.0032*tendon)*z-.005-.003*smooth(-.026,.026,y)
   +(heavy?.0036:.0017)*hollow];
  const jaw=smooth(-.023,.01,y)*smooth(.03,.98,z);
  const c=tint(blend(dark,light,wash),.86+.11*z+.13*tendon+.032*x-.22*jaw-.053*hollow);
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
export function curl(m,path,radii,c,highlight,dir=1,sides=6,material=GLAZE){
 const cr=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)),false,'centripetal');
 // Half the rings on a phone: the locks are only a few pixels across.
 const points=cr.getPoints(path.length*(mobileDisplay()?1:2)).map(v=>v.toArray());
 const widths=points.map((_,i)=>{const a=i/(points.length-1)*(radii.length-1),j=Math.min(radii.length-2,Math.floor(a));return mix(radii[j],radii[j+1],a-j)});
 const start=m.tags.length;
 cast(m,points,widths,c,material,sides);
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
 const colors=['6c2918','963b1b','4c2217','9d411b','84371d'];
 // The forelock grows from a russet part below the felt. Follow the
 // long diagonal in Ivo's painting, leaving both brows open.
 m.lathe(zero,[[.154,.078,.084],[.168,.096,.099],[.196,.098,.105]],colors[2],FUR,18,0,.8);
 const locks=[
  [[.046,.206,.076],[.008,.181,.097],[-.023,.168,.103],[-.059,.167,.092],[-.079,.143,.071]],
  [[.028,.19,.087],[.004,.167,.105],[-.021,.15,.105],[-.026,.139,.101],[-.022,.124,.095]],
  [[-.011,.19,.083],[-.041,.175,.093],[-.066,.152,.077],[-.073,.125,.069],[-.063,.101,.071]],
  [[.055,.194,.073],[.07,.171,.086],[.081,.146,.067],[.075,.125,.061],[.081,.111,.058]],
  [[.022,.194,.094],[.035,.182,.106],[.039,.165,.102],[.053,.153,.088],[.066,.136,.075]],
  [[.006,.194,.096],[-.015,.178,.116],[-.043,.171,.112],[-.057,.156,.101],[-.055,.141,.085]]
 ];
 locks.forEach((v,i)=>curl(m,v,i===1||i===5?[.009,.008,.005,.003,.00045]:[.017,.015,.014,.009,.0007],
  colors[i%5],i%2?'b25428':'d47539',1,9,i%2?FUR:GLAZE));
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<8;i++){
   const k=i/7,b=.009*sin(i*2.51+s);
   curl(m,[f(.07,.17,.035-.096*k),f(.085,.135,.05-.123*k),f(.091+b,.099,.042-.135*k),
    f(.088-b,.069,.041-.16*k),f(.096,.046-.026*k+b,.042-.173*k),
    f(.096+b,.028-.03*k,.045-.188*k),f(.084,.017-.026*k+b,.056-.184*k)],
    [.018,.018,.013,.012,.011,.006,.0006],colors[(i+2)%5],i%3?'ac5024':'d87539',s,7,i%3?GLAZE:FUR);
  }
  for(let i=0;i<4;i++){
   const z=.02-i*.036;
   curl(m,[f(.072,.144,z),f(.091,.115,z-.016),f(.104,.086,z-.026),f(.119,.083,z-.058)],[.016,.016,.011,.0006],colors[i],'d47736',s);
  }
 }
 const warp=(v,a)=>shift(v,0,-.024*sin(a)-.011*cos(a)+.003*cos(5*a));
 const felt=m.lathe(zero,[[.184,.101,.101,0,-.006],[.198,.112,.122,.002,-.011],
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
 const beard=['594339','46322b','675043','866451','664434'],silver=['927461','b3987b','7b6051'];
 // Tovin's beard grows out below his lip, parting at the two brass ties.
 m.oval([0,-.002,.045],[.084,.037,.049],beard[1],GLAZE,16,6,.83);
 const r=rng(959);
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<13;i++){
   const t=i/12,h=t*t,b=r(-.007,.008);
   const sideburn=i>8,twist=.005*sin(i*1.84+s);
   curl(m,[f(.004+t*.081,.024+h*.072+b,.087-.047*h),
    f(.008+t*.077+twist,.011+h*.065,.094-.05*h),
    f(.011+t*.077,-.01+h*.063,.098-.056*h+b*.51),
    f(.016+t*.056-twist,-.027+h*.042,.09-.048*h),
    f(.02+t*.041,-.048+h*.043,.082-.04*h),
    f(.027+t*.023+twist,-.07+h*.058,.09-.04*h),
    f(.023+t*.027,-.085+h*.062+b,.074-.04*h)],
    [.003,.009,.012,.014,.011,.008,.0008],sideburn?r.pick(silver):r.pick(beard),
    i%3?r.pick(silver):'cbab82',s,6,i%3?GLAZE:FUR);
  }
  for(let i=0;i<5;i++){
   const z=.049-i*.027;
   curl(m,[f(.083,.175,z),f(.094,.14,z-.008),f(.099,.098,z-.007),f(.105,.066,z-.022),f(.093,.047,z-.039)],
    [.011,.014,.015,.013,.001],silver[i%3],'ccb38e',s);
  }
  // A pale swept tip on each side leaves the dark line of the mouth free.
  for(let i=0;i<5;i++){
   const d=i*.0024;
   curl(m,[f(.001+.52*d,.066-.42*d,.093),f(.014,.062-.39*d,.099),
    f(.028+.46*d,.056-.8*d,.097),f(.046,.041-d,.092),
    f(.061,.035-d,.084),f(.071+d,.038-d,.071),f(.078+d,.053-d,.06)],
    [.001,.0037,.0049,.0059,.0047,.003,.0003],i%2?beard[3]:silver[i%3],
    i%2?'d8b788':'b09477',s,6,i%2?FUR:GLAZE);
  }
  const knot=f(.036,-.045,.084);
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
 const colors=['281317','54241b','3f1d18','63261b'];
 // The cap has a folded red lining over the hair, tied at the nape.
 m.oval([0,.146,-.025],[.103,.109,.114],colors[0],GLAZE,16,9,.64);
 m.oval([0,.091,-.118],[.082,.071,.071],colors[1],GLAZE,12,8,.75);
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<6;i++){
   const k=i/5;
   curl(m,[[.016,.19,.081],f(.024+k*.028,.19-.017*k,.085),f(.059+.008*k,.186-.04*k,.074),
    f(.086,.144-.027*k,.045),f(.081,.108-.029*k,.05),f(.082,.083-.044*k,.029)],
    [.007,.016,.017,.015,.012,.002],colors[i%4],i%3?'883b23':'ad5229',s);
  }
  for(let i=0;i<3;i++){
   const d=.005*i,b=.006*sin(2.8*i+s);
   curl(m,[f(.081,.146,.047),f(.072+d,.12,.064),f(.068+d,.092+b,.073),
    f(.076+d,.073+b,.075),f(.087+d,.051+b,.063),f(.08+d,.036+b,.071),f(.068+d,.03+b,.069)],
    [.009,.008,.006,.005,.004,.002,.0003],colors[i],i===0?'804026':null,s,6,i===1?FUR:GLAZE);
  }
  const pos=f(.088,.067,.031);
  cast(m,[pos,shift(pos,0,-.029)],.0019,gilt);
  brooch(m,shift(pos,0,-.036),.008,p.trim);
 }
 // The low side part follows Ana's dark wave under the red lining.
 curl(m,[[.029,.181,.085],[.009,.17,.094],[-.021,.158,.096],[-.049,.153,.088],
  [-.066,.139,.076],[-.068,.115,.071],[-.06,.103,.069]],
  [.008,.01,.008,.006,.004,.002,.0004],colors[1],'98441e',-1,8);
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
 const cool=['d9e6df','8ca8b5','b3cdd1','728d9e','e8ebe1'];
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
  // Sweep the hair behind the ear into the bun. A loose silver curl
  // falls forward over one side of the collar, clear of the pendant.
  for(let i=0;i<4;i++){
   const d=.012*i;
   curl(m,[f(.073,.158,.044),f(.089,.123,.024),f(.093,.059+d,-.006),
    f(.085,.04+d,-.051),f(.064,.057+d,-.105),f(.028,.129+d,-.135)],
    [.006,.012,.011,.014,.012,.004],cool[(i+2)%4],i%2?'daeae2':null,s,7);
  }
  for(let i=0;i<3;i++){
   const k=i*.009,drop=.011*s-.011*i;
   curl(m,[f(.063,.163,.068),f(.081+k,.133,.053),f(.073+k,.099+drop,.066),
    f(.066+k,.079+drop,.071),f(.075+k,.053+drop,.081),f(.095+k,.028+drop,.088),
    f(.092+k,.009+drop,.106),f(.071+k,.004+drop,.115),f(.065+k,.012+drop,.113)],
    [.006,.011,.009,.01,.009,.008,.005,.003,.0004],cool[i],i===1?'bbd6df':'fcf7e4',s,8,i===0?FUR:GLAZE);
  }
  curl(m,[f(.029,.169,.09),f(.052,.146,.084),f(.064,.126,.075),
   f(.065,.106,.071),f(.06,.089,.077),f(.061,.078,.076),f(.07,.069,.069)],
   [.004,.005,.004,.003,.0028,.0017,.0003],cool[4],'fdf4dc',s);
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
 const shade=['291e1d','46302a','382724','251d1d','554136'],grey=['80634f','aa9077','73584b'];
 const wave=(a,y)=>[.109*sin(a),y+.014*sin(a)+.023*cos(a),.128*cos(a)-.013];
 // The beard lies against the jaw before it spills over the sheepskin.
 // A warm, dark undercoat fills the gaps between the two bound plaits.
 m.lathe(zero,[[-.084,.035,.015,0,.151],[-.051,.071,.038,0,.105],[-.027,.081,.046,0,.074],
  [.009,.087,.047,0,.045],[.045,.087,.037,0,.025],[.074,.079,.04,0,.017]],shade[0],GLAZE,16,0,.84);
 for(const s of [-1,1]){
  const f=side(s);
  for(let i=0;i<12;i++){
   const h=i/11,h2=h*h,k=r(-.005,.005),q=r(-.007,.007);
   const top=f(.005+.083*h,.026+.065*h2+k,.086-.051*h2);
   const end=f(.029+h*.013,-.094+k,.174-.012*h);
   const colour=i===8||i===10?grey[2]:r.pick(shade);
   curl(m,[top,f(.008+.085*h+q,.012+.052*h2,.093-.047*h2),
    f(.012+.081*h,-.005+.05*h2,.099-.049*h2+k),
    f(.008+.081*h-k,-.021+.042*h2,.113-.048*h2),
    f(.021+.057*h+q,-.045+.034*h2,.137-.026*h2+k),
    f(.021+.047*h-k,-.06+.021*h2,.151-.018*h2),end],
    [.003,.011,.014,.015,.016,.014,.008],colour,i%3?r.pick(grey):null,s,6,i%2?FUR:GLAZE);
   // Short, tight curls break up the longer locks at the cheek.
   const coil=row(10,t=>{
    const a=7.9*t+i*1.687;
    return f(.006+.083*h+.008*sin(a)+.012*t*(1-h),
     .022+.056*h2-.049*t+.005*cos(a)+q,.09-.046*h2+.04*t+.006*cos(a));
   });
   m.tube(coil,row(10,t=>.0005+.0038*sin(PI*t)),i%4?colour:r.pick(grey),FUR,5);
   if(i%2===0){
    const j=i*.003;
    curl(m,[end,f(.047-j,-.118,.193-j),f(.025+j,-.139,.211-j),f(.033+j,-.166,.215),f(.022+j,-.184+r(0,.026),.228+j)],
     [.012,.014,.011,.008,.001],r.pick(shade),r.pick(grey),s);
   }
  }
  // Leave Borin's painted moustache visible from the front. The raised
  // hairs part above the cupid's bow and turn out beyond the lip corners.
  for(let j=0;j<4;j++){
   const k=j*.0026;
   curl(m,[f(.004+.6*k,.064-.55*k,.091),f(.02,.063-.7*k,.093),f(.036,.056-k,.09),
    f(.048,.042-k,.085),f(.055+k,.031-k,.076),f(.06+k,.037-k,.069)],
    [.0005,.0024,.004,.005,.003,.0003],r.pick(shade),j===2?grey[0]:shade[4],s,6,j%2?GLAZE:FUR);
  }
  m.lathe(f(.036,-.09,.167),[[-.018,.022],[-.014,.024],[.003,.024],[.007,.021]],i=>i===1?gold:gilt,METAL,10,0,.24,
   v=>shift(v,0,0,-.5*v[1]));
  for(let i=0;i<4;i++){
   const a=f(.087,.15,.035-.024*i);
   curl(m,[a,shift(a,s*.013,-.012),shift(a,s*.017,-.029,.008),shift(a,s*.009,-.043,.014),shift(a,s*.012,-.056,.004)],
    [.012,.016,.013,.009,.001],r.pick(shade),r.pick(grey),s);
  }
 }
 // Stagger the hairline under the cap. The tips coil around the local
 // tangent, so a turned head shows the same curls seen from the front.
 for(let i=0;i<30;i++){
  const a=TAU*(i+r(-.14,.14))/30,edge=wave(a,.154);
  const root=shift(edge,-.01*sin(a),r(-.006,.007)-.002*(1-cos(a)),-.009*cos(a));
  m.oval(root,[.015,.017,.014],r.pick(shade),FUR,6,3,.83);
  const phase=r(0,TAU);
  for(let j=0;j<(cos(a)>.15?2:1);j++){
   const lock=row(8,t=>{
    const b=phase+PI*(2.44*t+j),u=.009*cos(b)+.005*j,v=.01+.004*sin(b*1.3);
    return shift(root,cos(a)*u+sin(a)*v,.019-.028*t+.007*sin(b),cos(a)*v-sin(a)*u);
   });
   cast(m,lock,row(8,t=>.001+.0041*sin(PI*t)),i%8===2&&j?r.pick(grey):r.pick(shade),j?GLAZE:FUR,5);
  }
 }
 // Short waves continue from the brim around the back of the skull.
 for(let i=0;i<13;i++){
  const wave=row(8,t=>{
   const a=(i-6)*.247+.083*sin(7.18*t+i),u=.13-.107*t;
   const k=Math.sqrt(1-((u-.128)/.113)**2);
   return [.106*k*sin(a),u,-.045-.093*k*cos(a)];
  });
  m.tube(wave,row(8,t=>.002+.014*sin(PI*t)),shade[i%5],FUR,5);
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
   curl(m,[[-.016,.199,.08],f(.032,.184+t,.085),f(.077,.16+t,.084-t),
    f(.091,.118+t,.069-t),f(.077,.09,.062-t),f(.092,.074,.047-t)],
    [.006,.012,.014,.012,.008,.001],hair[i%4],i%3?'70381e':'8e4d2a',s);
  }
  for(let j=0;j<3;j++){
   const t=j*.007,d=.007*s+.009*cos(j*2.24);
   curl(m,[f(.026,.197,.087),f(.057+t,.157,.088),f(.084,.126+t,.08),f(.074,.102+d,.068),
    f(.063+t,.081+d,.071),f(.069+t,.062+d,.077),f(.084,.054+d,.069),f(.08,.038+d,.061)],
    [.006,.009,.007,.006,.005,.004,.002,.0004],hair[j],'703921',s,6,j===1?FUR:GLAZE);
  }
  m.ring(f(.089,.078,.043),.011,.013,gold,METAL,14,'xy');
 }
 curl(m,[[-.039,.202,.081],[-.009,.195,.097],[.018,.174,.101],[.044,.166,.09],
  [.057,.153,.082],[.056,.14,.071]],[.008,.012,.008,.006,.003,.0004],hair[1],'8d4f2c',1,8);
 curl(m,[[-.015,.188,.093],[-.026,.173,.095],[-.045,.163,.088],[-.058,.151,.081],
  [-.056,.137,.071]],[.006,.004,.004,.002,.0002],hair[0],'64351e',-1,7);
 // Three interleaved strands, tied with a strip of gilt gauze.
 const path=t=>[.102+.014*sin(t*6),.072-.338*t,.027+.179*smooth(0,.59,t)];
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
