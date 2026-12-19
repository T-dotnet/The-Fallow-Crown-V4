import {paintWardenChest,paintWardenShoulder,paintWardenVambrace} from './glassfen-warden-armor.mjs';
import {add,clamp,color,cross,lerp,scale,shade,sub,unit} from './glassfen-world.mjs';

// Mara: dry-brushed steel, waxed oxblood linen, dark leather and weathered brass.
const swatches=Object.fromEntries(Object.entries({
 dark:'253337',iron:'485752',steel:'78817a',edge:'a5aa95',brown:'544035',black:'282625',
 red:'895246',fold:'623939',gold:'b69764',goldEdge:'d7ba82',pale:'d5a77e',skinShade:'ad7b66',
 hair:'4c3b35',bone:'e0d1a2',blue:'456265',seam:'485356',trim:'a77d50',scar:'8e6358'
}).map(([k,v])=>[k,color(v)]));

const storySwatches={...swatches,...Object.fromEntries(Object.entries({
 dark:'24364e',iron:'41464e',steel:'9aa1a8',edge:'a5aaab',brown:'544331',black:'282323',
 red:'254fa8',fold:'142b64',gold:'ac8755',goldEdge:'d2b37c',blue:'2d4578',seam:'3e4659',trim:'a88e5a'
}).map(([k,v])=>[k,color(v)]))};

const fenSwatches={...storySwatches,...Object.fromEntries(Object.entries({
 dark:'414838',iron:'4f4841',steel:'8d7863',edge:'b09a7d',brown:'544135',black:'2b2926',
 red:'6c7549',fold:'394731',gold:'836647',goldEdge:'ad8c62',pale:'a9795c',skinShade:'855845',
 blue:'4c5141',hair:'392c27',seam:'484238',trim:'a3966b'
}).map(([k,v])=>[k,color(v)]))};

const wrap=(n,t=1)=>((n%t)+t)%t;
export function maraPose({time=0,phase=1,path=false,strike=false,hit=false,dead=false,inspect=false,spell=false,defense=null}={}) {
 const speed=path?2.45:0;
 const cycle=wrap(phase*speed);
 const relax=Math.sin(time*2.35)*.009;
 const step=side=>{
  const u=wrap(cycle+(side===1?.5:0));
  const stance=u<.60;
  const f=stance?u/.60:(u-.60)/.40;
  const z=stance?.15-.30*f:-.15+.30*(f*f*(3-2*f));
  return {z:path?z:side*.026,lift:path&&!stance?.068*Math.sin(f*Math.PI):0};
 };
 const ease=(a,b)=>{const u=clamp((phase-a)/(b-a));return u*u*(3-2*u)};
 const pulse=(a,b,c,d)=>ease(a,b)*(1-ease(c,d));
 const anticipation=strike?.21*pulse(0,.19,.19,.36):0;
 const impact=strike?.33*pulse(.20,.36,.44,.78):0;
 const collapse=dead?ease(.49,.83)+.044*pulse(.80,.86,.86,.96):0;
 const guard=defense==='parry'?.255*pulse(.04,.27,.46,.82):defense==='counter'?.17*pulse(0,.19,.27,.41):0;
 const dodge=defense==='dodge'?.24*pulse(.06,.32,.49,.87):0;
 const cut=strike?pulse(.27,.48,.56,.91):0;
 const buckle=dead?.16*ease(.32,.54):0;
 return {
  step,anticipation,impact,collapse,cut,buckle,guard,dodge,
  recoil:hit||dead?.16*pulse(.32,.44,.45,.72):0,
  body:(dead?0:relax)+(path?Math.abs(Math.sin(cycle*Math.PI*2))*.018:0)-buckle-.28*dodge-.17*guard,
  swing:path?Math.sin(cycle*Math.PI*2)*.13:0,
  cape:Math.sin(time*(inspect?1.7:2.2))*.022+(path?.07:0)+.17*cut+.18*dodge,
  cast:spell?Math.sin(Math.PI*clamp(phase*1.20))*.27:0
 };
}

// Shaped metal has a rolled rim, a recessed edge and a continuous convex
// face. The small crown is off-centre like a real hand-raised plate. Work in
// body space so the form and all wear turn with the character.
export function forgeProfile(vertices,rise=.017){
 const center=vertices.reduce((r,p)=>add(r,scale(p,1/vertices.length)),[0,0,0]);
 const peak=add(center,[-.008,.009,rise]);
 return {
  peak,
  rims:[[1,0],[.94,.27],[.78,.74],[.44,.94]].map(([r,h])=>
   vertices.map((p,j)=>add(lerp(center,p,r),[0,0,rise*h+(j%3===0?.0007:-.0003)*h])))
 };
}
export function paintMara(m,origin,yaw,options){
 const fen=options.variant==='fen',pose=maraPose(options),c=fen?fenSwatches:options.storybook?storySwatches:swatches;
 const lean=pose.recoil-pose.impact*.14;
 const [cx,cy,cz]=origin,co=Math.cos(yaw),si=Math.sin(yaw);
 const fall=pose.collapse*1.48;
 const ff=Math.cos(fall),fs=Math.sin(fall);
 const P=(x,y,z)=>{
  // The miniature is wiry and grounded, not a toy with oversized limbs.
  const taper=fen?(y>.76?.89:y>.40?.87:.87):y>.76?.82:y>.40?.79:.85;
  const X=x*taper*ff+y*1.08*fs+pose.dodge*(.38+y*.60),Y=Math.max(.014,y*1.08*ff-x*taper*fs-pose.dodge*.19);
  const Z=z*(fen?.92:.86)-y*lean+(fen&&y>.56?Math.min(.018,(y-.56)*.055):0);
  return [cx+X*co+Z*si,cy+Y,cz-X*si+Z*co];
 };
 const forged=(vertices,colour,stroke)=>{
  const width=Math.max(...vertices.map(v=>v[0]))-Math.min(...vertices.map(v=>v[0]));
  const rise=Math.min(.035,Math.max(.009,width*.145));
  const {peak,rims}=forgeProfile(vertices,rise),world=rims.map(r=>r.map(v=>P(...v)));
  const face=unit(sub(P(0,.61,.09),P(0,.61,0))),polished=lerp(colour,c.edge,.58);
  const N=vertices.length,centre=P(...peak);
  const normals=world.map((ring,i)=>ring.map(p=>{
    const radial=sub(p,centre),off=dotLocal(radial,face);
    const tangent=sub(radial,scale(face,off));
    return unit(add(face,scale(unit(tangent),[.63,.43,.25,.13][i])));
  }));
  function dotLocal(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
  const ink=(i,j)=>{
    const w=vertices[j][0],h=vertices[j][1],d=(.64+.24*Math.cos(w*9+h*8));
    if(i===0)return shade(colour,.68+.085*Math.cos(j*2.7));
    if(i===1)return lerp(colour,polished,.25+.18*Math.cos(j*1.9));
    if(i===2)return shade(colour,.89+.18*d);
    return lerp(colour,polished,.11+d*.09);
  };
  const make=(a,b,c0,na,nb,nc,pigments)=>m.tri(a,b,c0,colour,8,1,[na,nb,nc],pigments);
  for(let i=0;i<world.length-1;i++)for(let j=0;j<N;j++){
   const k=(j+1)%N, a=world[i][j],b=world[i][k],d=world[i+1][j],e=world[i+1][k];
   const na=normals[i][j],nb=normals[i][k],nd=normals[i+1][j],ne=normals[i+1][k];
   make(a,b,e,na,nb,ne,[ink(i,j),ink(i,k),ink(i+1,k)]);
   make(a,e,d,na,ne,nd,[ink(i,j),ink(i+1,k),ink(i+1,j)]);
  }
  for(let j=0;j<N;j++){
   const k=(j+1)%N;
   make(centre,world[3][j],world[3][k],face,normals[3][j],normals[3][k],[lerp(colour,polished,.19),ink(3,j),ink(3,k)]);
   if(!stroke||width<.075||j%3===1)continue;
   const shift=scale(face,.0017),a=add(lerp(world[1][j],world[1][k],.12),shift),b=add(lerp(world[1][j],world[1][k],.34+(j%4)*.06),shift);
   const chipped=lerp(a,world[2][k],.17);
   m.tri(a,b,add(chipped,shift),shade(stroke,.92),4,.72);
  }
  // Restrained broken scratches, cut into the lit surface instead of a
  // repeating noise pattern. They never cross a rolled edge.
  if(width>.115)for(let j=0;j<N;j+=2){
    const k=(j+1)%N;
    const A=lerp(centre,world[3][j],.38+.10*Math.sin(j+width)),B=lerp(A,world[3][k],.29);
    const d=scale(face,.0019),line=add(A,d),tip=add(B,d);
    m.tri(line,tip,add(lerp(line,tip,.27),[0,.0013,0]),lerp(colour,c.edge,.65),4,.45);
  }
 };
 const panel=(vertices,colour,stroke=null,material=2)=>{
  if(options.storybook&&material===8)return forged(vertices,colour,stroke);
  const v=vertices.map(q=>P(...q)),cent=v.reduce((r,n)=>add(r,scale(n,1/v.length)),[0,0,0]);
  for(let i=0;i<v.length;i++){
    const j=(i+1)%v.length;
    m.tri(cent,v[i],v[j],shade(colour,.89+.18*((i*3)%7)/6),material);
    if(stroke)m.beam(v[i],v[j],.0032,.0027,stroke,2,4);
  }
 };
 const strap=(a,b,w,colour)=>{
  const [x,y,z]=a,[X,Y,Z]=b;
  panel([[x-w,y,z],[X-w,Y,Z],[X+w,Y,Z],[x+w,y,z]],colour);
 };
 const sphere=(v,size,colour,seed)=>{
  const center=P(...v);
  m.smoothBlob(center,[size[0]*.91,size[1],size[2]*.94],colour,2,seed,size[0]>.061?8:5);
 };
 const beam=(a,b,r1,r2,colour,sides=8)=>m.beam(P(...a),P(...b),r1,r2,colour,2,sides);
 function band(height,width,depth,thick,colour){
  for(let i=0;i<10;i++){
   const a=i/10*Math.PI*2,b=(i+1)/10*Math.PI*2;
   panel([[Math.cos(a)*width,height,Math.sin(a)*depth],[Math.cos(b)*width,height,Math.sin(b)*depth],
     [Math.cos(b)*width,height+thick,Math.sin(b)*depth],[Math.cos(a)*width,height+thick,Math.sin(a)*depth]],colour);
  }
 }
 // Rounded shading on angular garment cuts: seams and form share vertices.
 const tailoring=(sections,colour,seed,n=12)=>{
  const point=([y,rx,rz,off],i)=>{
   const a=(i+.5)*Math.PI*2/n;
   return P(Math.cos(a)*rx,y,off+Math.sin(a)*rz);
  };
  for(let j=0;j<sections.length-1;j++){
   for(let i=0;i<n;i++){
    const a=point(sections[j],i),b=point(sections[j],i+1),c=point(sections[j+1],i+1),d=point(sections[j+1],i);
    const normal=(point,section)=>unit(sub(point,P(0,section[0]-.008,section[3])));
    const floor=sections[j],upper=sections[j+1];
    const na=normal(a,floor),nb=normal(b,floor),nc=normal(c,upper),nd=normal(d,upper);
    const paint=shade(colour,.975+.025*Math.sin(i*.62+seed)+.01*j);
    m.tri(a,d,c,paint,2,1,[na,nd,nc]);m.tri(a,c,b,paint,2,1,[na,nc,nb]);
   }
  }
 };
 const y0=pose.body;
 for(const side of [-1,1]){
  const {z,lift}=pose.step(side),x=side*.095;
  const hip=[x,.410+y0,0], knee=[x*1.14,.229+lift*.48,z*.39+.026+pose.buckle*.85], ankle=[x*1.08,.079+lift,z-.02];
  beam(hip,knee,.061,.047,c.dark);beam(knee,ankle,.046,.036,c.black);
  beam([x*1.07,.037+lift,z-.063],[x*1.07,.034+lift,z+.071],.046,.058,c.brown,7);
  beam([x*1.07,.034+lift,z+.070],[x*1.07,.027+lift,z+.108],.057,.042,c.black,7);
  const kz=z*.39+.026+pose.buckle*.85;
  panel([[x-.045,.260+lift*.48,kz+.032],[x+.043,.268+lift*.48,kz+.033],[x+.040,.193+lift*.7,kz+.046],[x,.173+lift*.73,kz+.049],[x-.040,.193+lift*.7,kz+.047]],c.iron,c.edge,options.storybook?8:2);
  strap([x,.196+lift*.68,kz+.053],[x,.091+lift,z+.042],.027,c.steel);
  for(let i=0;i<2;i++)beam([x-.043,(.10+i*.036)+lift,z+.042-i*.02],[x+.043,(.10+i*.036)+lift,z+.042-i*.02],.006,.006,c.brown,4);
 }
 // Linen and brigandine under the plate.
 tailoring([[.365+y0,.111,.077,0],[.447+y0,.111,.089,0],[.486+y0,.097,.083,0],
   [.592+y0,.136,.102,0],[.676+y0,.152,.091,0],[.706+y0,.094,.069,0]],c.dark,7);
 // The long split coat carries the silhouette and moves separately from the legs.
 for(const side of [-1,1]){
  const flutter=pose.cape*.33+pose.step(side).z*.37,f=side;
  const top=[f*.123,.450+y0,.075],mid=[f*.137,.317+y0,.090+flutter],
    inner=[f*.046,.230+y0,.116+flutter],edge=[f*.153,.240+y0,.085+flutter];
  panel([[f*.036,.440+y0,.117],top,mid,edge,inner],c.fold,null,7);
  panel([[f*.038,.420+y0,.119],[f*.098,.418+y0,.111],[f*.105,.256+y0,.095+flutter],inner],c.red,null,7);
  beam(inner,edge,.003,.003,c.trim,4);
 }
 if(!fen)for(let i=0;i<3;i++){
  const y=.402+i*.045+y0;
  panel([[-.124,y+.038,.096],[0,y+.031,.137],[.124,y+.038,.097],[.101,y,.106],[0,y-.007,.136],[-.103,y,.114]],i%2?c.iron:c.seam,c.dark,options.storybook?8:2);
 }
 const chestY=.684+y0;
 if(fen){
  paintWardenChest(m,P,y0);
 }else panel([[-.146,chestY-.041,.085],[-.088,chestY+.028,.098],[0,chestY+.010,.154],[.085,chestY+.028,.096],[.147,chestY-.040,.084],
  [.119,chestY-.124,.079],[0,chestY-.161,.146],[-.120,chestY-.123,.079]],c.steel,c.edge,8);
 if(!options.storybook)panel([[-.11,chestY-.049,.108],[0,chestY-.008,.157],[.107,chestY-.047,.111],[0,chestY-.074,.170]],c.iron);
 if(options.storybook&&!fen){
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const x=side*(.096+i*.010),y=chestY-.018-i*.019;
   m.smoothBlob(P(x,y,.111-i*.003),[.008,.012,.007],c.edge,8,7+i,4);
  }
 }
 // Ox-blood mantle with folded panels and a stitched hem.
 const w=pose.cape;
 const capeTop=fen?[[-.21,.713,-.022],[-.144,.756,-.085],[-.042,.765,-.129],[.075,.722,-.104],[.149,.661,-.039]]:[[-.188,.703,-.050],[-.102,.750,-.088],[0,.765,-.129],[.110,.747,-.091],[.164,.691,-.06]];
 const capeHem=fen?[[-.259,.304,-.153-w],[-.165,.238,-.229-w],[-.048,.154,-.254-w],[.062,.193,-.209-w],[.143,.311,-.155-w]]:[[-.248,.160,-.156-w],[-.16,.112,-.232-w],[-.053,.104,-.252-w],[.062,.137,-.208-w],[.131,.176,-.163-w]];
 // Layered drapery uses a continuous fold surface, with slim hanging tails.
 const clothP=(u,v)=>{
  const t=u*4,i=Math.min(3,Math.floor(t)),f=t-i;
  const a=lerp(capeTop[i],capeTop[i+1],f),b=lerp(capeHem[i],capeHem[i+1],f);
  const p=lerp(a,b,v),pleat=Math.sin(u*Math.PI*10+.40)*.019*Math.sin(v*Math.PI*.86);
  p[1]+=pose.impact*.14*v*v+.011*Math.sin(u*19)*v*v;
  p[2]+=pleat-pose.impact*.16*v*v-.008*Math.sin(v*9+u*5);
  return P(...p);
 };
 const clothNormal=(u,v)=>unit(cross(sub(clothP(clamp(u+.012),v),clothP(clamp(u-.012),v)),
   sub(clothP(u,clamp(v+.012)),clothP(u,clamp(v-.012)))));
 for(let i=0;i<24;i++)for(let j=0;j<12;j++){
  const u=i/24,v=j/12,x=(i+1)/24,y=(j+1)/12;
  const a=clothP(u,v),b=clothP(x,v),d=clothP(u,y),e=clothP(x,y);
  const na=clothNormal(u,v),nb=clothNormal(x,v),nd=clothNormal(u,y),ne=clothNormal(x,y);
  const ink=lerp(c.fold,c.red,.57+.26*Math.cos((u+x)*14)+.13*v);
  m.tri(a,b,e,ink,7,1,[na,nb,ne]);m.tri(a,e,d,ink,7,1,[na,ne,nd]);
  if(j===11){
   m.beam(d,e,.0032,.0030,c.trim,2,4);
   if(i%2===0)m.beam(clothP(u,.925),clothP(u,.963),.002,.002,c.gold,2,3);
  }
 }
 if(fen){
  // The collar folds sit above the raised cuirass instead of cutting through it.
  for(let i=0;i<7;i++){
   const t=i/7,u=(i+1)/7,pos=k=>[-.085+k*.161,.737+y0-.025*Math.sin(k*Math.PI),.080+.023*Math.sin(k*Math.PI)];
   beam(pos(t),pos(u),.012,.012,i%3?c.fold:c.red,7);
  }
  sphere([-.066,.715+y0,.103],[.015,.031,.011],c.goldEdge,8);
 }else{
  beam([-.169,.692,.050],[-.051,.695,.155],.020,.011,c.red,6);
  beam([-.055,.692,.156],[.123,.677,.106],.012,.013,c.fold,6);
  sphere([-.141,.693,.13],[.026,.041,.018],c.goldEdge,4);
 }
 // Engraved central crown stamp.
 const crestZ=options.storybook?.189:.171,crestY=.594+y0; const sig=[[-.041,crestY+.029,crestZ],[-.025,crestY-.014,crestZ],[.023,crestY-.014,crestZ],[.038,crestY+.029,crestZ],[.012,crestY+.013,crestZ],[0,crestY+.038,crestZ],[-.014,crestY+.013,crestZ],[-.041,crestY+.029,crestZ]];
 if(!fen)for(let i=1;i<sig.length;i++)beam(sig[i-1],sig[i],.0031,.0031,c.goldEdge,4);
 band(.439+y0,.148,options.storybook?.145:.118,.028,c.brown);
 const buckleZ=options.storybook?.179:.130;
 panel([[-.031,.433+y0,buckleZ],[.032,.432+y0,buckleZ-.001],[.032,.478+y0,buckleZ+.001],[-.033,.477+y0,buckleZ+.001]],c.gold,c.goldEdge);
 beam([-.017,.460+y0,buckleZ+.009],[.015,.460+y0,buckleZ+.009],.004,.004,c.brown,4);
 sphere([-.147,.407,.038],[.035,.10,.060],c.brown,3);
 sphere([.135,.391,-.031],[.043,.08,.037],c.brown,6);
 if(!fen)strap([-.121,.695,options.storybook?.147:.126],[.111,.461,options.storybook?.191:.141],.010,c.brown);
 // The face is one continuous surface. Features follow its curvature
 // instead of being attached as separate spherical forms.
 tailoring([[.705+y0,.048,.045,-.012],[.737+y0,.041,.039,.006],[.769+y0,.038,.036,.014],[.790+y0,.037,.035,.016]],options.paintedFace?color(fen?'89583f':'a86542'):shade(c.pale,.82),9,17);
 panel([[-.063,.720+y0,.048],[0,.707+y0,.079],[.064,.717+y0,.049],[.053,.759+y0,.051],[0,.750+y0,.076],[-.052,.757+y0,.053]],c.fold,null,7);
 const sy=y0-.013,profile=fen?[
  [.780,.031,.028,.034],[.790,.038,.038,.034],[.802,.048,.045,.029],[.815,.053,.049,.027],
  [.834,.057,.055,.025],[.850,.060,.057,.022],[.867,.061,.057,.019],[.882,.060,.058,.013],
  [.898,.057,.054,.007],[.915,.049,.049,.002],[.935,.029,.031,.000],[.945,.005,.006,0]
 ]:[
  [.780,.023,.027,.039],[.790,.029,.035,.038],[.802,.039,.043,.033],
  [.815,.049,.048,.029],[.834,.056,.053,.025],[.850,.059,.055,.022],
  [.867,.060,.055,.019],[.882,.058,.056,.012],[.898,.055,.053,.008],
  [.915,.043,.047,.003],[.935,.025,.030,.001],[.945,.005,.006,0]
 ];
 const section=y=>{
  let i=0;while(i<profile.length-2&&y>profile[i+1][0])i++;
  const s=profile[i],t=profile[i+1];return lerp(s,t,clamp((y-s[0])/(t[0]-s[0])));
 };
 const bump=(x,y,a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2));
 const skin=(y,a)=>{
  const [,r,d,o]=section(y),front=Math.max(0,Math.sin(a)),x=r*Math.cos(a);
  const nose=.014*bump(x,y,0,.835,.016,.018)+.007*bump(x,y,0,.852,.011,.021);
  const sockets=.010*(bump(x,y,-.029,.858,.015,.010)+bump(x,y,.029,.858,.015,.010));
  const cheek=.007*(bump(x,y,-.037,.835,.013,.013)+bump(x,y,.037,.835,.013,.013));
  const lip=.005*bump(x,y,0,.813,.016,.005);
  return [x,y+sy,o+d*Math.sin(a)+(nose+cheek+lip-sockets)*front*front];
 };
 const faceP=(y,a)=>P(...skin(y,a));
 const faceNormal=(y,a)=>unit(cross(sub(faceP(y+.001,a),faceP(y-.001,a)),sub(faceP(y,a+.013),faceP(y,a-.013))));
 // Paint stays in face-local coordinates, so it travels with the head.
 const ochre=color('d8ac8c'),cheekGlaze=color('b67d72'),cool=color('8d7477'),ivory=color('e6bd9a');
 const skinTone=(y,a)=>{
  const [x]=skin(y,a),br=Math.max(0,Math.sin(a));
  const cheek=br*(.28*bump(x,y,-.041,.839,.019,.016)+.22*bump(x,y,.037,.835,.017,.017));
  const socket=br*.22*(bump(x,y,-.029,.856,.021,.011)+bump(x,y,.030,.856,.021,.012));
  const warmth=br*(.20*bump(x,y,0,.834,.015,.013)+.11*bump(x,y,-.017,.806,.036,.012));
  const highlight=br*(.25*bump(x,y,-.018,.896,.034,.031)+.31*bump(x,y,0,.847,.008,.021)+.19*bump(x,y,-.030,.839,.017,.008));
  const glaze=.013*Math.sin(x*211+y*239+a*6.4)+.011*Math.sin(y*917+x*281);
  return shade(lerp(lerp(lerp(lerp(ochre,cheekGlaze,cheek+warmth),cool,socket+(.12*(1-br))),ivory,highlight),
    c.skinShade,.14*(1-clamp((y-.79)/.14))),.995+glaze);
 };
 // Front projection calibrated to the painting’s brow, eyes, lips and chin.
 const landmarks=fen?(options.portraitMarks??[[.780,1213],[.795,1090],[.812,944],[.835,798],[.855,589],[.87,529],[.902,300],[.945,82]]):[[.780,1049],[.795,985],[.812,879],[.835,779],[.855,579],[.87,506],[.902,297],[.945,180]];
 const paintUV=(y,a)=>{
  const [x]=skin(y,a);let i=0;
  while(i<landmarks.length-2&&y>landmarks[i+1][0])i++;
  const [lo,v0]=landmarks[i],[hi,v1]=landmarks[i+1];
  const v=(v0+(v1-v0)*clamp((y-lo)/(hi-lo)))/1254;
  const front=clamp((Math.sin(a)-.27)/.54);
  return [clamp(.50+x*(fen?4.65:4.05),.17,.83),v,front*front*(3-2*front)];
 };
 const mapped=options.paintedFace===true, S=mapped?28:options.inspect?36:20,T=mapped?25:options.inspect?28:16;
 for(let j=0;j<T;j++)for(let i=0;i<S;i++){
  const y=.780+.165*j/T,z=.780+.165*(j+1)/T,a=i*2*Math.PI/S,b=(i+1)*2*Math.PI/S;
  const ps=[faceP(y,a),faceP(y,b),faceP(z,b),faceP(z,a)];
  const ns=[faceNormal(y,a),faceNormal(y,b),faceNormal(z,b),faceNormal(z,a)];
  const tint=mapped?paintUV:skinTone;
  const cs=[tint(y,a),tint(y,b),tint(z,b),tint(z,a)],material=mapped?(fen?13:11):10;
  m.tri(ps[0],ps[1],ps[2],c.pale,material,1,[ns[0],ns[1],ns[2]],[cs[0],cs[1],cs[2]]);
  m.tri(ps[0],ps[2],ps[3],c.pale,material,1,[ns[0],ns[2],ns[3]],[cs[0],cs[2],cs[3]]);
 }
 const front=(x,y,lift=.0018)=>{
  const [,r]=section(y);
  const p=skin(y,Math.acos(clamp(x/r,-1,1)));p[2]+=lift;return P(...p);
 };
 const eyeWhite=color('c7b5a2'),iris=color('596e61'),ink=color('392d2b'),brow=color('594135'),lip=color('9a615c');
 const brush=(a,b,r1,r2,colour)=>m.beam(a,b,r1,r2,colour,10,5);
 if(!mapped){
 for(const side of [-1,1]){
  const bias=side===1?.001:0;
  const a=front(side*.0165,.855+bias),b=front(side*.028,.859+bias),d=front(side*.043,.857+bias),e=front(side*.029,.852+bias);
  m.tri(a,b,d,eyeWhite,10);m.tri(a,d,e,eyeWhite,10);
  const l=front(side*.030,.855+bias,.0035);m.smoothBlob(l,[.0034,.009,.0023],iris,10,side,6);
  m.smoothBlob(front(side*.030,.8555+bias,.005),[.0014,.004,.0015],ink,10,2,4);
  m.smoothBlob(front(side*.0285,.857+bias,.006),[.0008,.0016,.00085],ivory,10,7,3);
  brush(a,b,.00125,.0013,brow);brush(b,d,.00125,.00075,brow);
  brush(a,e,.0007,.0008,cheekGlaze);brush(e,d,.0008,.0006,cheekGlaze);
  const segments=[[.015,.867],[.022,.870],[.031,.871],[.039,.870],[.046,.866]];
  for(let i=1;i<segments.length;i++){
   const [x,y]=segments[i-1],[u,v]=segments[i];
   brush(front(side*x,y+bias),front(side*u,v+bias),.00165-i*.00018,.00145-i*.00016,shade(brow,.94+i*.038));
  }
  sphere([side*.061,.831+sy,.008],[.010,.041,.013],c.skinShade,9);
  brush(front(side*.008,.827,.0022),front(side*.011,.826,.0018),.00103,.00075,shade(cheekGlaze,.83));
 }
 // Light dry-brush freckles across the upper cheeks and nose bridge.
 for(let i=0;i<27;i++){
  const side=i%2?1:-1,k=(Math.sin(i*28.811)+1)*.5,j=(Math.cos(i*17.034)+1)*.5;
  const x=side*(.004+k*.041),y=.841+(j-.5)*(.012+.005*k);
  const r=.00048+.00048*(1-j),co=lerp(cheekGlaze,brow,.35*k);
  m.tri(front(x-r,y-.0007,.0012),front(x+r,y-.0003,.0013),front(x,y+r,.0012),co,10,.34+j*.12);
 }
 const topLip=[front(-.013,.813),front(-.004,.814),front(0,.813),front(.006,.8145),front(.014,.813)];
 for(let i=1;i<topLip.length;i++)brush(topLip[i-1],topLip[i],i===1?.0008:.00108,i===4?.00062:.001,lip);
 m.tri(front(-.010,.812,.002),front(.011,.8117,.002),front(.001,.807,.002),lerp(ochre,lip,.49),10,.9);
 brush(front(-.0038,.810,.0026),front(.0045,.8102,.0027),.00055,.00045,shade(cheekGlaze,1.10));
 }else for(const side of [-1,1]){
  sphere([side*.060,.833+sy,.013],[.010,.041,.013],shade(c.pale,.82),9);
 }
 // Place crown and locks behind the mapped hairline so they do not erase it.
 if(mapped){
  // Let the illustrated hairline show. The rear volume is one shallow cap,
  // with a small tied bundle rather than two large lobes.
  m.smoothBlob(P(0,.903+sy,-.032),[.062,.085,.043],color(fen?'332821':'573627'),10,11,14);
  if(!fen)m.smoothBlob(P(.005,.849+sy,-.075),[.025,.060,.027],color('4a3027'),10,7,10);
  for(let i=0;i<5;i++){
   const x=-.044+i*.022;
   const p=[x,.929+sy,-.008],q=[x*.81+.008,.939+sy,-.029],r=[x*.59+.018,.914+sy,-.066];
   const co=shade(color(fen?'433329':'62402b'),1+.07*Math.sin(i));
   beam(p,q,.005,.006,co,7);beam(q,r,.006,.003,co,7);
  }
 }else{
  m.smoothBlob(P(0,.904+sy,-.018),[.064,.072,.062],c.hair,10,11,14);
  for(let i=0;i<16;i++){
   const x=-.058+i*.0079+.0008*Math.sin(i*2.7),d=1-Math.abs(x/.071),y=.938+sy+d*.011;
   const p=[x,.897+sy+d*.025,.043],q=[x*.73+.012,y,.015],r=[x*.53+.030,.926+sy,-.039],t=[x*.45+.053,.879+sy,-.067];
   const ink=shade(c.hair,1.00+.075*Math.sin(i*.47));
   beam(p,q,.0042,.0055,ink,7);beam(q,r,.0056,.0048,ink,7);beam(r,t,.0044,.003,ink,5);
  }
 }
 if(fen){
  for(const z of [-1,1]){
   const x=z*.057;
   sphere([x,.846+sy,.012],[.009,.030,.010],c.skinShade,10);
   beam([x*.95,.895+sy,.025],[x*1.04,.862+sy,-.008],.007,.0026,c.hair,7);
  }
 }else{
  beam([-.055,.892+sy,.041],[-.061,.854+sy,.030],.012,.006,c.hair,7);
  beam([.056,.883+sy,.031],[.059,.809+sy,-.003],.010,.006,c.hair,7);
 }
 if(!fen){
  beam([.049,.874+sy,-.062],[.057,.778+sy,-.106],.018,.011,c.hair,7);
  sphere([.066,.775+sy,-.114],[.012,.025,.014],c.gold,8);
 }
 // Layered pauldrons, leather vambraces, hand-shaped shield and bronze inlay.
 for(const side of [-1,1]){
  const sx=side,face=sx===1?pose.impact-pose.anticipation+pose.cast:pose.guard;
  const elbow=[sx*(.213+(side===1?face*.29:-face*.25)),.526+face*.63+y0,.052+pose.swing*sx*.52+pose.guard*.46];
  const hand=[sx*(.239+(side===1?face*.72:-face*.49)),.401+face*1.22+y0,.112+pose.swing*sx+face*.36+pose.guard*.28];
  if(side===1){
   hand[0]-=.41*pose.cut+.68*pose.guard;
   hand[1]+=.16*pose.cut+.97*pose.guard+1.6*pose.anticipation;
   hand[2]+=.19*pose.cut+.53*pose.guard;
   elbow[0]-=.20*pose.cut;
   elbow[2]+=.13*pose.cut;
  }
  beam([sx*.139,.659+y0,0],elbow,.064,.043,c.dark);
  beam(elbow,hand,.047,.034,c.brown);
  sphere(hand,[.035,.061,.041],c.black,options.storybook?9:8);
  if(fen)paintWardenShoulder(m,P,sx,y0,face);
  else for(let j=0;j<3;j++){
   const h=.680-j*.028+y0,x=(.164+j*.010)*sx;
   const plate=options.storybook?[[x-.067,h+.002,.075],[x-.047,h+.018,.081],[x+.030,h+.018,.077],
    [x+.066,h+.002,.071],[x+.057,h-.026,.103],[x+.026,h-.038,.110],[x-.040,h-.037,.109],[x-.063,h-.024,.098]]:
    [[x-.066,h+.018,.070],[x+.061,h+.010,.064],[x+.054,h-.034,.099],[x-.052,h-.032,.103]];
   panel(plate,j?lerp(c.iron,c.steel,options.storybook?.29:0):c.steel,c.edge,8);
  }
  if(fen)paintWardenVambrace(m,P,elbow,hand,sx);
  else {const w=[hand[0],hand[1]+.060,hand[2]+.021];sphere(w,[.038,.086,.036],c.iron,5);}
  if(side<0){
   const H=hand[1]+.12,Z=hand[2]+.069, X=hand[0]-.028;
   if(fen){
    const R=.113,ring=(r,z,n)=>Array.from({length:n},(_,i)=>{
     const a=i/n*6.283185;return [X+Math.cos(a)*r*(.97+.019*Math.cos(i*4.1)),H+Math.sin(a)*r*1.04,z];
    });
    const rim=ring(R,Z,16),leather=ring(R*.85,Z+.015,16);
    panel(rim,c.gold,c.edge,8);
    panel(leather,c.blue,null,8);
    sphere([X,H,Z+.064],[.035,.059,.022],c.iron,8);
    for(let i=0;i<8;i++){
     const a=i/8*6.283185,p=[X+Math.cos(a)*R*.77,H+Math.sin(a)*R*.80,Z+.045];
     sphere(p,[.007,.013,.008],c.edge,8);
    }
    for(let j=0;j<3;j++){
     const x=X-.044+j*.017,y=H-.073+j*.016;
     beam([x,y,Z+.043],[x+.043,y+.014,Z+.046],.0016,.0008,c.goldEdge,8);
    }
   }else{
   const outside=[[X-.100,H+.123,Z],[X+.098,H+.117,Z],[X+.126,H+.059,Z],[X+.086,H-.090,Z],[X,H-.160,Z],[X-.083,H-.092,Z],[X-.125,H+.055,Z]];
   for(const v of outside){v[0]=X+(v[0]-X)*.87;v[1]=H+(v[1]-H)*1.12;}
   panel(outside,c.dark,options.storybook?c.edge:c.gold,8);
   panel(outside.map(([x,y,z])=>[X+(x-X)*.84,H+(y-H)*.84,z+.018]),c.blue,options.storybook?null:c.edge,8);
   panel([[X,H+.103,Z+(options.storybook?.046:.033)],[X+.051,H+.012,Z+(options.storybook?.048:.033)],[X,H-.091,Z+(options.storybook?.045:.035)],[X-.052,H+.011,Z+(options.storybook?.048:.033)]],c.gold,c.goldEdge);
   if(options.storybook)for(let i=0;i<outside.length;i++){
    const a=outside[i],b=outside[(i+1)%outside.length],t=.27+.14*Math.sin(i*2.13);
    const where=lerp(a,b,t),end=lerp(a,b,t+.22);
    where[2]+=.009;end[2]+=.009;
    beam(where,end,.0019,.0009,i%2?c.steel:c.iron,8);
   }
   sphere([X,H+.008,Z+(options.storybook?.071:.051)],[.026,.05,.024],c.steel,options.storybook?8:10);
   for(const [x,y,z] of outside)sphere([x*.2+X*.8,y*.2+H*.8,z+.027],[.008,.015,.008],c.edge,5);
   }
  }else if(fen){
   const [x,y,z]=hand,H=.30+face*.22;
   beam([x-.05,y-.37,z-.03],[x+.06,y+H,z+.02],.011,.010,c.brown,6,9);
   beam([x+.056,y+H-.042,z+.02],[x+.064,y+H+.034,z+.02],.016,.013,c.gold,8,7);
   panel([[x+.046,y+H+.019,z+.024],[x+.098,y+H+.100,z+.024],[x+.068,y+H+.165,z+.029],[x+.029,y+H+.091,z+.033]],c.steel,c.edge,8);
   beam([x+.069,y+H+.041,z+.045],[x+.080,y+H+.119,z+.048],.003,.0014,c.edge,8,5);
  }else{
   const a=P(...hand),aim=P(hand[0]+.10+face*.60-.49*pose.cut-1.6*pose.guard,hand[1]-.284+face*.39+2.7*pose.anticipation+1.9*pose.guard+.24*pose.cut,hand[2]+.269+face*.27-.83*pose.anticipation),
   axis=unit(sub(aim,a)),tip=add(a,scale(axis,.41));
   const side=unit(cross(axis,[0,.1,1])),faceVec=unit(cross(axis,side)), base=add(a,scale(axis,.041));
   const inside=add(a,scale(axis,-.079));
   m.beam(inside,base,.018,.014,c.brown,2,7);
   m.rock(inside,[.026,.035,.027],c.gold,2,4);
   m.beam(add(base,scale(side,-.068)),add(base,scale(side,.070)),.010,.009,c.goldEdge,2,5);
   const p1=add(base,scale(side,.023)),p2=add(base,scale(side,-.023)),ridge=add(base,scale(faceVec,.008));
   const back=add(base,scale(faceVec,-.008));
   m.tri(p1,ridge,tip,c.edge,8);m.tri(ridge,p2,tip,c.steel,8);
   m.tri(p2,back,tip,c.iron,2);m.tri(back,p1,tip,c.steel,2);
  }
 }
}
