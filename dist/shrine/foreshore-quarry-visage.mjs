// The quarry face was cut out of the cliff. The shallow planes on the
// forehead belong to a continuous block. Lids, lips and hair are chased in
// higher relief. All the fissures in the chalk run under the ironwork.
import {PI,TAU,sin,cos,max,rng,shift,lerp,clamp,smooth,mix,tint,gold,gilt,METAL,GLOW,GLAZE} from './forge.mjs';
import {sides,carve,curve,MARBLE,AZURE,ENAMEL,bone,dust,alabaster,slate,pewter,copper,umber,jewel} from './foreshore-quarry-craft.mjs';

// Profiles run up from the base of the chin. Half-width, front plane,
// occipital plane. A cross section through the brow is much squarer than
// the back of the head, tapering to the narrow blade of the lower jaw.
const stone=[
 [-1.604,.098,.947,.757],[-1.563,.336,1.103,.389],
 [-1.456,.58,1.248,-.127],[-1.309,.772,1.292,-.402],
 [-1.18,.874,1.249,-.62],[-1.028,.989,1.191,-.851],
 [-.833,1.075,1.246,-.998],[-.568,1.152,1.277,-1.109],
 [-.312,1.207,1.27,-1.208],[-.103,1.251,1.256,-1.286],
 [.117,1.28,1.21,-1.337],[.347,1.274,1.193,-1.352],
 [.556,1.267,1.247,-1.32],[.793,1.257,1.227,-1.27],
 [.997,1.228,1.189,-1.186],[1.221,1.108,1.092,-1.046],
 [1.435,.939,.917,-.857],[1.606,.662,.646,-.634],
 [1.731,.376,.366,-.353],[1.776,.044,.043,-.043]
];
function section(y){
 const j=stone.findIndex(k=>k[0]>y);
 if(j<=0)return j===0?stone[0]:stone.at(-1);
 const a=stone[j-1],b=stone[j];
 return curve(stone[j-2]||a,a,b,stone[j+1]||b,clamp((y-a[0])/(b[0]-a[0])));
}
const bell=(x,y,w,h)=>Math.exp(-(x*x/(w*w)+y*y/(h*h)));
function relief(x,y){
 x=Math.abs(x);
 const brow=.673-.38*(x-.171)**2;
 return .129*bell(x-.699,y-.016,.377,.277)
   +.063*bell(x-.433,y+.249,.38,.349)
   -.138*bell(x-.561,y-.369,.359,.193)
   +.128*bell(x-.428,y-brow,.461,.141)
   +.063*bell(x,y-.399,.219,.254)
   +.015*bell(x-.078,y+.435,.05,.141)
   -.033*bell(x,y+.427,.055,.107)
   +.049*bell(x,y+.662,.429,.227)
   -.039*bell(x-.459,y+.683,.093,.13)
   +.045*bell(x,y+1.303,.412,.153)
   -.042*bell(x-.886,y+.548,.311,.309);
}
function face(x,y,z=0){
 const [,r,a,b]=section(y);
 const f=clamp(1-(x/r)**2);
 return [x,y,mix(b,a,.5)+(a-b)*.5*f**.371+relief(x,y)*smooth(.02,.216,f)+z];
}

function skull(m,r){
 // Offset successive courses so the quartz facets do not form horizontal
 // stripes across the features. Preserve the silhouette at the poles.
 const n=54,k=33;
 let last;
 for(let j=0;j<=k;j++){
  const row=Array.from({length:n},(_,i)=>{
   const v=clamp((j+(j&&j<k?r(-.31,.31):0))/k);
   const y=mix(stone[0][0],stone.at(-1)[0],v);
   const [,w,a,b]=section(y);
   const t=TAU*(i+.369*(j%2)+r(-.154,.154))/n;
   const x=w*sin(t);
   const p=cos(t)>0?face(x,y):[x,y,(a+b)*.5+(a-b)*.5*cos(t)];
   return shift(p,0,0,r(-.007,.007));
  });
  if(!j)m.fan(row,dust,MARBLE);
  if(last)for(let i=0;i<n;i++){
   const l=(i+1)%n;
   const [a,b,c,d]=j%2?[last[i],last[l],row[l],row[i]]:[row[l],row[i],last[i],last[l]];
   const k=r(.958,1.035);
   m.tri(a,b,d,tint(alabaster,k),MARBLE);
   m.tri(b,c,d,tint(bone,k),MARBLE);
  }
  last=row;
 }
 m.fan(last,bone,MARBLE);
}
// A nearly closed eye. The upper lid casts a real shadow across the lens.
// A narrow line of honey-coloured stone catches the sunlight just below.
function eye(m,s){
 const n=22;
 function shape(t){
  const k=Math.pow(Math.max(0,sin(PI*t)),.735);
  const x=s*(.171+.788*t);
  const y=.365+.026*t;
  const h=.085*k+.017*k*t;
  const lo=y-.081*k,hi=y+h;
  const depth=face(x,y,.009+.249*k)[2];
  return {x,k,y,lo,hi,depth};
 }
 const lens=(t,f)=>{
  const {x,k,lo,hi,depth}=shape(t);
  return [x,mix(lo,hi,f),depth+.019*k*sin(PI*f)];
 };
 // Stone iris and the incised line between lid and globe.
 for(let i=0;i<n;i++){
  const a=i/n,b=(i+1)/n;
  for(let j=0;j<3;j++){
   const l=j/3,h=(j+1)/3;
   m.quad(lens(a,l),lens(b,l),lens(b,h),lens(a,h),['d0bfa5','b29c88','725849'][j],MARBLE);
  }
 }
 const pupil=(u,v)=>{
  const t=.422+.168*u;
  const p=lens(t,clamp(.619+.74*v));
  return shift(p,0,0,.005);
 };
 for(let i=0;i<16;i++){
  const a=TAU*i/16,b=TAU*(i+1)/16;
  m.tri(pupil(0,0),pupil(sin(a),cos(a)),pupil(sin(b),cos(b)),i%2?'625449':'544339',MARBLE);
 }
 const centre=pupil(0,-.078);
 m.oval(shift(centre,0,0,.008),[.064,.066,.016],'352d2d',GLAZE,10,5);
 m.oval(shift(centre,-.035*s,.009,.027),[.018,.016,.009],gilt,METAL,6,3);
 let last;
 for(let j=0;j<=n;j++){
  const {x,y,k,lo,hi,depth}=shape(j/n);
  const row=[
   face(x,lo-.164*k,-.012),face(x,lo-.098*k,.056*k),[x,lo-.037*k,depth-.026*k],
   [x,lo,depth+.003*k],[x,lo+.004*k,depth+.002],
   [x,hi-.017*k,depth+.042*k],[x,hi-.003*k,depth+.079*k],
   [x,hi+.032*k,depth+.083*k],[x,hi+.114*k,depth+.054*k],
   face(x,hi+.182*k,.018*k),face(x,hi+.203*k,.008*k),
   face(x,hi+.262*k,.044*k),face(x,hi+.371*k,-.011)
  ];
  if(last){
   const palette=['d5c1a8','d3bca7','f1debe','a17d55',null,'483731','795436',
    'fbedda','ddd0be','978471','e9d7c2','f7e9d4'];
   for(let i=0;i<palette.length;i++)if(palette[i])
    m.quad(last[i],row[i],row[i+1],last[i+1],palette[i],MARBLE);
  }
  last=row;
 }
 const brow=Array.from({length:8},(_,i)=>{
  const t=i/7,x=.107+.953*t,y=.711+.114*sin(t*PI)-.244*t*t;
  return [...face(x*s,y,.005),.015+.054*sin(t*PI),.011+.053*sin(t*PI)];
 });
 carve(m,brow,i=>i<2?'c4a684':alabaster,MARBLE,7,13);
}
function nose(m){
 // Keel, tip, columella and paired alae. The undulating underside of the
 // bridge is visible from the quarry floor and the scaffolding alike.
 const lines=[
  [.767,.197,1.345,.4],[.59,.188,1.411,.42],[.43,.168,1.438,.34],
  [.211,.173,1.531,.32],[.041,.19,1.632,.34],[-.087,.209,1.709,.39],
  [-.164,.227,1.758,.43],[-.232,.208,1.738,.48],[-.274,.137,1.615,.52],
  [-.327,.09,1.505,.61],[-.375,.054,1.311,.81]
 ];
 for(const s of sides){
  let last;
  for(const [i,[y,w,z,k]] of lines.entries()){
   const row=[[0,y,z],[s*w*k,y,z-.024],[s*w*.767,y,z-.086],
    face(w*s,y,-.021),face(w*1.214*s,y,-.046)];
   if(i>=7)row[2][2]-=.062;
   if(last)m.join(last,row,j=>[alabaster,bone,i<7?'d3bc9c':'aa8f78',dust][j],MARBLE,false);
   last=row;
  }
  const lines2=[[-.099,.089,.129,1.449],[-.138,.061,.254,1.531],[-.21,.054,.308,1.573],
   [-.258,.064,.312,1.592],[-.295,.062,.27,1.523],[-.301,.075,.181,1.406]];
  let previous;
  for(const [y,x1,x2,z] of lines2){
   const row=[[x1*s,y,z-.022],[mix(x1,x2,.612)*s,y,z],[x2*s,y,z-.075],face((x2+.04)*s,y,-.025)];
   if(previous)m.join(previous,row,(i)=>y<-.282?'bea78e':i===1?bone:alabaster,MARBLE,false);
   previous=row;
  }
  const sill=[[.09,-.31,1.562],[.123,-.276,1.578],[.19,-.255,1.607],[.245,-.257,1.571],
    [.258,-.282,1.518],[.202,-.289,1.519],[.154,-.307,1.518]].map(([x,y,z])=>[s*x,y,z]);
  m.fan(sill,'594338',MARBLE);
  m.tube(sill.slice(0,5),.016,'dcc2a2',MARBLE,5);
 }
}
function lips(m){
 let last;
 for(let i=-16;i<=16;i++){
  const u=i/16,x=.441*u,k=max(0,1-u*u),v=Math.abs(u),a=Math.exp(-((v-.236)**2)/.024);
  const y=-.677-.036*u*u+.017*a;
  const p=(dy,h)=>face(x,y+dy*k,h*k-.002);
  const row=[p(-.223,-.011),p(-.176,.076),p(-.082,.159),p(-.021,.151),
   p(.006,.129),p(.02,.154),p(.073,.112),p(.123+.033*a,.036),p(.174+.036*a,-.009)];
  if(last)m.join(last,row,j=>['ccb39c','e3ccb6','f4e3cd','7c5e4d','564237','b6957e','dac0a4','ebdac0'][j],MARBLE,false);
  last=row;
 }
}
function tear(m){
 const p=face(-.423,.151,.184);
 m.lathe(p,[[-.128,.017],[-.111,.055],[-.072,.083],[-.029,.073],[.057,.042],[.131,.019],[.183,.008]],
   (j,i)=>i<3?'239ce8':i<7?'0568c1':i<10?'023681':'52cffa',AZURE,12,0,.43,([x,y,z])=>[x-.014*y,y,z+.04*y]);
 m.tube([shift(p,-.005,.161,.012),shift(p,-.052,.004,.046),shift(p,-.044,-.066,.062)],
   [.003,.008,.012],'aaedff',GLOW,5);
 m.oval(shift(p,-.032,-.078,.073),[.023,.014,.01],'e0faff',GLOW,6,3);
}
function seam(m,r,points,weight){
 let prior;
 for(let i=0;i<points.length-1;i++){
  const [x,y]=points[i],[X,Y]=points[i+1],n=Math.ceil(Math.hypot(X-x,Y-y)/.057);
  for(let j=0;j<n;j++){
   const k=j/n,q=j?r(-.013,.013):0,w=weight*r(.54,1.38);
   const u=mix(x,X,k)+q,v=mix(y,Y,k)-q*.614;
   const p=face(u,v,.009);
   if(prior){
    m.rod(prior,p,w,w,umber,MARBLE,4,false);
    if(w>.006)m.rod(shift(prior,0,.001,w*.53),shift(p,0,.001,w*.53),w*.646,w*.884,gold,METAL,4,false);
   }
   prior=p;
  }
 }
}
function inlay(m,r){
 for(const s of sides){
  for(const [x,y,X,Y] of [[.511,.284,1.204,-.122],[.547,.242,.769,-.374],[.926,.056,1.073,-.952],
    [.664,-.113,.443,-.223],[.446,-.882,.209,-1.429],[.234,-1.295,.376,-1.537],
    [.593,-.313,.683,-.489],[.794,-.429,.68,-.813],[.25,.78,.586,1.334]]){
   const p=[[s*x,y],[s*mix(x,X,.46)+r(-.03,.024),mix(y,Y,.383)],[s*X,Y]];
   seam(m,r,p,r(.003,.011));
   if(y>0||y<-.41)jewel(m,face(...p[1],.017),.029,.044,gold);
  }
  const curve=[[.488,.216],[.661,.121],[.856,-.071],[.967,-.142],[1.09,-.244],[1.155,-.257]];
  seam(m,r,curve.map(([x,y])=>[x*s,y]),.012);
  for(const [x,y] of curve.slice(1))m.oval(face(s*x,y,.02),[.032,.032,.029],gilt,METAL,6,3);
 }
 seam(m,r,[[.089,-.823],[.118,-1.047],[.068,-1.184],[.229,-1.379],[.269,-1.479]],.013);
}
export function visage(m){
 const r=rng(38702);
 skull(m,r);
 for(const s of sides)eye(m,s);
 nose(m);lips(m);inlay(m,r);tear(m);
}

function ear(m,s){
 const v=(x,y,z)=>[x*s,y,z];
 const border=[[1.219,-.359,.073],[1.307,-.356,.112],[1.357,-.243,.104],[1.391,.023,.085],
  [1.403,.193,.026],[1.334,.216,-.158],[1.313,.115,-.212],[1.259,-.154,-.148]];
 const shape=border.map(([x,y,z])=>v(x,y,z));
 const centre=v(1.283,-.039,.016);
 const inner=shape.map(p=>shift(lerp(p,centre,.39),s*.022));
 m.join(shape,inner,bone,MARBLE);m.fan(inner,slate,MARBLE,centre);
 m.tube([...shape,shape[0]],.046,alabaster,MARBLE,7);
 m.tube([inner[1],centre,inner[4]],.027,dust,MARBLE,6);
 m.oval(v(1.342,-.326,.115),[.082,.121,.092],bone,MARBLE);
}
function hair(m,s){
 // A broken wave swept away from the brow and carved into separate locks.
 const crown=[
  [[.018,1.278,1.01,.058],[.397,1.374,1.008,.124],[.772,1.223,.985,.147],[1.097,.846,.837,.167],
   [1.343,.737,.575,.164],[1.554,.822,.247,.111],[1.474,.921,.183,.017]],
  [[.063,1.386,.978,.023],[.365,1.598,.842,.183],[.731,1.571,.716,.227],[1.086,1.37,.596,.219],
   [1.341,1.136,.47,.205],[1.554,1.124,.197,.16],[1.642,1.257,-.042,.065]],
  [[.062,1.573,.649,.081],[.429,1.779,.473,.211],[.982,1.676,.383,.248],[1.379,1.424,.129,.247],
   [1.563,1.336,-.296,.166],[1.584,1.121,-.514,.083]],
  [[1.168,.916,.577,.109],[1.383,.662,.668,.143],[1.384,.513,.664,.121],[1.289,.415,.597,.163],
   [1.199,.289,.491,.161],[1.287,.125,.432,.091],[1.329,.087,.367,.009]],
  [[1.564,1.049,.101,.046],[1.523,.794,.309,.227],[1.671,.629,.406,.163],
   [1.629,.328,.318,.146],[1.495,.221,.199,.06]],
  [[1.367,1.293,-.286,.051],[1.461,.943,-.285,.244],[1.602,.715,-.119,.229],
   [1.68,.37,-.039,.155],[1.583,.219,-.136,.125],[1.538,.138,-.177,.027]],
  [[1.331,.489,-.373,.042],[1.439,.088,-.411,.177],[1.549,-.103,-.376,.204],
   [1.441,-.392,-.248,.194],[1.242,-.489,-.009,.122],[1.222,-.649,.091,.026]],
  [[1.216,.672,-.573,.074],[1.443,.446,-.734,.26],[1.592,.21,-.746,.17],
   [1.492,-.194,-.664,.202],[1.416,-.434,-.508,.217],[1.485,-.773,-.456,.121],[1.405,-.853,-.372,.017]]
 ];
 for(let i=0;i<crown.length;i++){
  const path=crown[i].map(([x,y,z,w])=>[s*x,y,z,w,w*.96]);
  const axis=[s*.617,0,.79];
  const colors=['e9dac4','f0dfc6','d4c3b4','baada4','9f938f','80787d','9e9090','ccbbaa','dfceba','fcedd3'];
  carve(m,path,j=>colors[j],MARBLE,10,path.length*3,axis);
  const lip=path.map(([x,y,z,w])=>[x+s*.43*w,y+.08*w,z+.822*w,.29*w,.177*w]);
  carve(m,lip,i=>i===2?dust:alabaster,MARBLE,5,lip.length*2,axis);
 }
 for(let i=0;i<5;i++){
  const a=(i+.5)*PI*.0975,x=sin(a)*s,z=-cos(a);
  const profile=[[.22,1.823,.082],[.848,1.656,.204],[1.33,1.1,.283],[1.451,.561,.266],
   [1.49,-.13,.263],[1.29,-.617,.211],[1.08,-1.126,.103]];
  const path=profile.map(([r,y,w],j)=>[x*r+s*.102*sin(i+j),y,z*r,w]);
  carve(m,path,i=>i%4?bone:dust,MARBLE,8,16,[x,0,z]);
 }
}
export function locks(m){
 for(const s of sides){ear(m,s);hair(m,s)}
}

// A voice arrested in the clay. The central cuff is bolted to a pair of
// cheek plates. The hinges follow the jaw.
const iron='4a3e3b',edge='96765c';
export function clampIron(m){
 const surface=x=>{
  const y=-.843+.071*x*x;
  const z=face(x,y)[2]+.105+.116*Math.exp(-x*x/.167);
  return [x,y,z];
 };
 const sweep=(x,y,z)=>{
  const p=surface(x);
  const a=surface(x+.003)[2]-surface(x-.003)[2];
  const d=Math.hypot(a,.006);
  return shift(p,-z*a/d,y,z*.006/d);
 };
 let last;
 for(let i=-16;i<=16;i++){
  const x=i*.061;
  const row=[[-.081,-.091],[-.081,-.018],[-.067,.006],[.067,.006],[.081,-.018],[.081,-.091]]
   .map(([y,z])=>sweep(x,y,z));
  if(last)m.join(last,row,j=>[iron,edge,'6a5a55',edge,iron,iron][j],METAL);
  last=row;
 }
 // The keeper's eight copper punches sit between the nine iron studs.
 // Each lip follows the curve of the jaw and encloses a sunken blue chip.
 for(let i=-4;i<4;i++){
  const x=(i+.5)*.164;
  const cut=(w,h)=>[sweep(x-w,0,h),sweep(x,w*1.55,h),sweep(x+w,0,h),sweep(x,-w*1.55,h)];
  m.join(cut(.031,.01),cut(.023,.016),i%3?copper:gold,METAL);
  m.fan(cut(.023,.016),i%3?'174560':'43726b',ENAMEL,sweep(x,0,.011));
 }
 for(let i=-4;i<=4;i++){
  const x=i*.164;
  m.rod(sweep(x,0,-.013),sweep(x,0,.026),.043,.038,iron,METAL,9);
  m.rod(sweep(x,0,.026),sweep(x,0,.053),.029,.024,i%2?gold:copper,METAL,6);
 }
 for(const s of sides){
  const u=.853*s;
  const q=(x,y,z)=>sweep(u+x,y,z);
  const path=[surface(.881*s),[s*1.042,-.765,.731],[s*1.177,-.701,.437],[s*1.294,-.559,.091],
   [s*1.276,-.494,-.37],[s*1.211,-.516,-.89]];
  let previous;
  for(const p of path){
   const ring=[[-.064,-.06],[.044,-.06],[.044,.06],[-.064,.06]].map(([x,y])=>shift(p,x*s,y,.517*x));
   if(previous)m.join(previous,ring,j=>j===2?edge:'574841',METAL);
   previous=ring;
  }
  for(const p of path.slice(1))m.rod(p,shift(p,.094*s),.029,.026,copper,METAL,6);
  for(const [w,h,t,col] of [[.176,.252,-.015,iron],[.141,.223,.037,edge],[.129,.216,.054,pewter]]){
   const ring=z=>[[w,h],[w,-h],[-w,-h],[-w,h]].map(([x,y])=>q(x,y,z));
   m.join(ring(-.148),ring(t),iron,METAL);m.fan(ring(t),col,METAL);
  }
  for(const y of [-.133,.118]){
   m.rod(q(0,y,-.031),q(0,y,.089),.078,.075,iron,METAL,10);
   m.rod(q(0,y,.089),q(0,y,.124),.058,.051,gold,METAL,8);
   m.rod(q(0,y,.124),q(0,y,.135),.032,.026,copper,METAL,6);
  }
  for(const dx of sides)for(const dy of sides){
   const x=dx*.093,y=dy*.176;
   m.rod(q(x,y,-.031),q(x,y,.086),.023,.019,gilt,METAL,6);
  }
 }
}
