import {PI,sin,cos,zero,group,lerp,shift,add,mul,rgb,clamp,front,FUR,METAL,HORN,ENAMEL,LEATHER,GLOW} from '../../../../shrine/forge.mjs';
import {piece,circle,jewel,blade,ridge,chain,sides,brass,gold,leaf,bone,red,lapis,turquoise,flame,
 sun,spark} from '../../../../v3/heroic/kamen-craft.mjs';
import {black,coal,iron,flint,slate,dove,ink,burgundy,cinnabar,amber,vellum,yolk,blue,loft,plume,
 sickle,wheat} from './hunger-craft.mjs';
import {field,egg,bone as strut,carve,mottle,grain,sweep,leaf as tongue,spread,lock} from '../command/spirit-sculpt.mjs';

// One carved wolf's skull: cranium, cheeks, brow and long muzzle run into
// each other, and the guard hairs lie along it in smooth locks.
function sculpture(cell){
 const f=field([-1.55,-1.15,-.65],[1.55,1.35,2.5],cell);
 f.join(egg([0,.08,.36],[1.13,1,.9],0),egg([0,.46,.74],[.8,.6,.52],.22),
  egg([0,-.3,.55],[.98,.66,.62],.2),
  // The long nasal bridge and the two silvery whisker pads.
  strut([0,-.1,1.02],[0,-.34,2.12],.52,.33,.24),strut([0,.34,1.02],[0,-.1,1.72],.3,.15,.2));
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  f.join(egg(p(.7,-.24,.66),[.5,.5,.46],.22),egg(p(.82,-.5,.5),[.45,.36,.34],.18),
   strut(p(.14,.4,1.15),p(.7,.62,.92),.19,.2,.14),strut(p(.7,.62,.92),p(1.05,.42,.6),.2,.11,.14),
   egg(p(.3,-.44,1.78),[.34,.26,.55],.16),strut(p(.62,-.42,.92),p(.33,-.46,1.6),.24,.2,.16));
 }
 // Deep sockets for the witness eyes.
 for(const s of sides)f.join(carve(egg([s*.62,.17,1.44],[.43,.22,.22],.1)));
 return f;
}
function pelt([x,y,z],[,ny]){
 // Broad strokes drawn back from the nose, lit from above.
 const stroke=mottle(x*7,y*7,z*2.2),wash=mottle(x*1.6+9,y*1.6,z*1.6);
 const pale=clamp((z-1.2)/.8)*clamp((-.2-y)/.25);
 const eyes=Math.max(0,1-Math.hypot((Math.abs(x)-.62)/.6,(y-.16)/.34,(z-1.2)/.5));
 let c=lerp(rgb(black),rgb(iron),clamp(wash*1.5-.2));
 c=lerp(c,rgb(flint),clamp(ny*.8+stroke-.75));
 c=lerp(c,rgb(slate),clamp((stroke-.58)*2.4)*.7);
 c=lerp(c,rgb(dove),pale*(.45+.5*stroke));
 return lerp(c,rgb(ink),clamp(eyes*2.2));
}
function skull(m){
 const f=sculpture(.085*grain(m)),verts=f.skin(m,pelt,FUR);
 const on=(p,off=.02)=>{
  const hit=f.cast([p[0],p[1],p[2]+.9],[0,0,-1],2);
  return hit?add(hit.p,mul(hit.n,off)):p;
 };
 for(const v of spread(verts,.27*grain(m),({p:[x,y,z]})=>z<1.2&&!(y>-.25&&y<.6&&z>.8&&Math.abs(x)<1))){
  const [x,y,z]=v.p,tone=mottle(x*3.1,y*3.1,z*3.1);
  lock(m,v,[x*.8,y*.35-.25,-1],.3+.25*tone,.075,
   tone>.66?slate:tone>.5?flint:tone>.34?iron:coal,FUR,.3);
 }
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  // The ruff stands out from the jaw in long, curling locks.
  for(let i=0;i<13;i++){
   const k=i/12,root=p(.82+.16*sin(PI*k),.5-1.15*k,.45+.12*cos(i*2.1));
   const tip=p(1.42+.45*sin(PI*k)+.1*cos(i*3.2),.82-2.05*k+.1*sin(i*2.4),-.2+.3*k);
   const mid=add(lerp(root,tip,.5),p(.02,.1,.2));
   sweep(m,[root,mid,tip],tongue(.17,.1),(u,a)=>u>.78?dove:sin(a)>.55?flint:i%2?iron:coal,FUR,{seg:8,n:7});
   if(i<11)sweep(m,[add(root,p(-.1,0,.3)),add(mid,p(-.2,-.02,.33)),add(lerp(root,tip,.82),p(-.12,0,.3))],
    tongue(.11,.065),u=>u>.7?slate:i%3?black:iron,FUR,{seg:6,n:5});
  }
  // The tear mark and a thin ribbon of old gold follow the eye socket.
  const cheek=[p(.3,.02,1.3),p(.52,-.13,1.22),p(.76,-.18,1.1),p(.92,-.3,1),p(1.1,-.45,.8),p(1.36,-.66,.55)];
  const tear=cheek.map(q=>on(q));
  sweep(m,tear,u=>Array(2).fill(.008+.062*sin(PI*Math.min(.96,u*.8+.12))),ink,FUR,{seg:18,n:7});
  sweep(m,tear.map(q=>shift(q,0,.045,.045)),u=>Array(2).fill(.004+.028*sin(PI*Math.min(.95,u*.85+.1))),gold,METAL,{seg:18,n:6});
  // Upper lid: a smooth fold over the socket.
  sweep(m,[p(.2,.17,1.4),p(.55,.4,1.3),p(.95,.44,1.08),p(1.12,.3,.86)],
   u=>[.03+.07*sin(PI*u),.03+.04*sin(PI*u)],iron,FUR,{seg:14,n:8});
  // Forehead furrows rising between the brows.
  for(let i=0;i<3;i++)sweep(m,[on(p(.07,.34+i*.05,1.3),0),on(p(.22+i*.06,.68+i*.08,1),.05),
   p(.5+.1*i,1.12+.12*i,.42-.08*i)],tongue(.085,.05),i%2?slate:iron,FUR,{seg:7,n:6});
  for(let i=0;i<4;i++){
   const start=on(p(.056,.3-i*.1,1.2+i*.2),.01);
   m.tube([start,shift(start,.16*s,-.07,-.01),shift(start,.25*s,-.17,-.02)],[.026,.02,.006],iron,FUR,6);
  }
  // Dark lower lip and individual follicles.
  const lip=[p(.02,-.527,2.391),p(.273,-.624,2.314),p(.53,-.693,2.154),
   p(.661,-.641,1.879),p(.71,-.657,1.471),p(.712,-.567,.968),p(.783,-.612,.639)];
  sweep(m,lip,u=>[.045+.03*sin(PI*u),.045+.03*sin(PI*u)],ink,LEATHER,{seg:20,n:8});
  sweep(m,lip.map(q=>shift(q,0,-.043,-.043)),u=>[.066-.035*u,.066-.035*u],burgundy,LEATHER,{seg:20,n:7});
  for(let i=0;i<4;i++){
   const k=i/4,q=on(p(.34+.1*(i%2),-.36-.05*i,2.02-.2*i),.004);
   m.oval(q,[.023,.022,.021],ink,LEATHER,6,4);
   m.tube([q,shift(q,.3*s,.054-i*.034,.088),shift(q,(.647+.107*k)*s,-.039-.123*k,-.04-.061*i)],
    [.013,.008,.002],i===0?gold:dove,FUR,4);
  }
  // A pair of recurved, grain-engraved sabres. The roots are set well
  // outside the lower jaw so it can swing through the whole bite.
  const root=p(.543,-.651,2.069);
  sickle(m,root,p(.824,-1.276,2.263),p(.764,-1.777,1.503),.178,.141,front);
  m.rod(p(.546,-.682,2.064),p(.579,-.757,2.092),.167,.17,gold,METAL,10);
  jewel(m,p(.574,-.721,2.251),.059,.064,cinnabar,ENAMEL,6);
  for(let i=0;i<4;i++){
   const q=p(.579+.065*sin(i),-.63+.058*i,1.788-.229*i);
   m.rod(q,shift(q,s*.018,-.206-.073*(i%2),-.068),.091,0,vellum,HORN,7);
  }
 }
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.136;
  const p=[x,-.588-.111*Math.abs(x),2.279-x*x*.791];
  m.rod(p,shift(p,.018*x,-.162-.057*Math.abs(x),-.051),.081,.018,bone,HORN,7);
 }
 loft(m,[[.374,-.529,.699,.141],[1.239,-.561,.647,.144],[1.954,-.561,.528,.116],[2.274,-.545,.28,.069]],burgundy,LEATHER,10);
}

function nose(m){
 const f=field([-.56,-.3,-.16],[.56,.32,.38],.038*grain(m));
 f.join(egg([0,.04,.07],[.36,.19,.19],0),egg([0,-.1,.07],[.2,.13,.17],.09));
 for(const s of sides)f.join(egg([s*.23,.02,.09],[.22,.16,.16],.08));
 for(const s of sides)f.join(carve(egg([s*.2,.04,.27],[.1,.065,.11],.03)));
 f.join(carve(strut([0,.03,.27],[0,-.22,.2],.014,.02,.03)));
 f.skin(m,([x,y,z],[,ny])=>{
  const hollow=Math.hypot((Math.abs(x)-.2)/.14,(y-.04)/.1,(z-.19)/.14);
  if(hollow<1)return ink;
  return lerp(rgb(black),rgb(flint),clamp(ny*.9-.15+.35*(mottle(x*22,y*22,z*22)-.5)));
 },LEATHER);
}

// The jaw is one trough of bone under the tongue, from hinge to chin.
function jaw(m){
 const f=field([-.82,-.95,-.55],[.82,.55,1.9],.074*grain(m));
 const rows=[[-.19,-.1,.6,.35],[.15,-.22,.64,.36],[.5,-.33,.57,.27],[.86,-.37,.52,.22],
  [1.18,-.38,.47,.19],[1.45,-.37,.36,.17]];
 f.join(...rows.map(([z,y,w,h],i)=>egg([0,y,z],[w,h,.3],i?.2:0)));
 f.skin(m,([x,y,z],[,ny])=>{
  if(ny>.62&&z>.2&&Math.abs(x)<.4)return burgundy;
  const stroke=mottle(x*7,y*7,z*2.4);
  return lerp(lerp(rgb(black),rgb(iron),clamp(stroke*1.7-.35)),rgb(slate),clamp((stroke-.62)*2.2)*.6);
 },FUR);
 sweep(m,[[0,-.18,.25],[0,-.2,.8],[0,-.13,1.25],[0,-.17,1.62]],
  u=>[.3-.2*u*u,.075-.03*u],(u,a)=>Math.sin(a)>.95?burgundy:cinnabar,LEATHER,{seg:16,n:10,face:[0,1,0]});
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  m.rod(p(.385,-.228,1.41),p(.449,.076,1.436),.114,0,bone,HORN,8);
  for(let i=0;i<5;i++){
   const q=p(.46+.02*cos(i)-.008*i,-.2,1.172-.174*i);
   m.rod(q,shift(q,.011,.13+.077*(i%2),.034),.072,0,vellum,HORN,6);
  }
  // Beard locks along the jawline, combed back and down.
  for(let i=0;i<7;i++){
   const q=p(.34+.032*i,-.42,1.42-.2*i);
   sweep(m,[q,shift(q,s*.14,-.18,-.14),shift(q,s*.17,-.34-.18*sin(i*.578),-.36)],
    tongue(.1,.065),u=>u>.75?dove:i%3?flint:coal,FUR,{seg:6,n:6});
  }
 }
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.127;
  m.rod([x,-.2,1.56],[x,-.069,1.578],.069,.023,vellum,HORN,6);
 }
 for(let i=-3;i<=3;i++)sweep(m,[[i*.094,-.46,1.5],[i*.11,-.62,1.48],[i*.125,-.74-.08*cos(i),1.34]],
  tongue(.085,.06),u=>u>.7?dove:i%2?slate:iron,FUR,{seg:6,n:6});
}

function ear(m,s){
 const p=(x,y,z)=>[s*x,y,z];
 // A tall pricked leaf of hide with a warm hollow and a bright rim.
 const spine=[p(-.04,-.02,.02),p(.04,.55,.04),p(.24,1.18,-.07),p(.54,1.8,-.23)];
 const width=u=>[.5*Math.sin(Math.PI*(.3+.7*u))**.8+.008,.13*(1-u)+.018];
 sweep(m,spine,width,(u,a)=>sin(a)<0?coal:Math.abs(cos(a))>.72?slate:u>.86?black:iron,FUR,{seg:18,n:14});
 sweep(m,[p(-.02,.12,.13),p(.06,.56,.15),p(.22,1.04,.04),p(.4,1.42,-.08)],
  u=>[.27*sin(PI*(.18+.82*u))+.006,.05],(u,a)=>Math.abs(cos(a))>.6?black:burgundy,FUR,{seg:14,n:10});
 for(let i=0;i<7;i++){
  const t=i/7,q=p(-.2+.34*t,.16+.34*t,.17);
  sweep(m,[q,shift(q,s*.07,.24,.03),shift(q,s*(.17+.03*i),.46+.09*cos(i*3.21),-.02)],
   tongue(.06,.035),u=>u>.6?dove:i%2?iron:slate,FUR,{seg:6,n:6});
 }
 const rim=[p(-.45,.1,.1),p(-.36,.6,.08),p(-.09,1.1,-.04),p(.24,1.55,-.13),p(.54,1.8,-.22)];
 sweep(m,rim,u=>Array(2).fill(.008+.022*sin(PI*u)),gold,METAL,{seg:20,n:6});
 for(let i=0;i<4;i++){
  const q=p(.3+.04*i,.22+.22*i,.02);
  sweep(m,[q,shift(q,s*.2,.14,-.02),shift(q,s*(.34+.15*cos(i)),.27+.03*i,-.14)],
   tongue(.1,.06),u=>u>.7?slate:i%2?coal:black,FUR,{seg:6,n:6});
 }
}

function eyes(m,s){
 const p=(x,y,z)=>[s*x,y,z-.43*x-.14*x*x];
 const rim=[p(-.281,-.07,0),p(-.116,.046,.017),p(.189,.117,.01),
  p(.334,.176,-.023),p(.232,.003,.021),p(.042,-.089,.018),p(-.122,-.096,.013)];
 const core=rim.map(q=>lerp(q,[0,0,.067],.24));
 m.join(rim,core,flame,GLOW);
 m.fan(core,yolk,GLOW,[0,0,.087]);
 const oval=(w,h,z)=>circle(12,a=>p(w*sin(a),h*cos(a),z));
 m.fan(oval(.114,.077,.089),amber,GLOW,p(0,0,.116));
 m.fan(oval(.059,.078,.13),ink,ENAMEL,p(0,0,.134));
 m.fan([p(-.037,.044,.147),p(-.01,.066,.147),p(.017,.041,.147),p(-.009,.012,.147)],spark,GLOW);
 m.tube(rim.slice(0,4),[.024,.034,.021,.007],ink,LEATHER,5);
}

function brow(m,s){
 const p=(x,y,z)=>[s*x,y,z];
 const rim=[p(-.301,-.203,.107),p(-.244,.156,.061),p(-.043,.324,-.027),
  p(.318,.487,-.27),p(.553,.459,-.39),p(.444,.202,-.253),p(.163,.029,-.039)];
 ridge(m,rim,p(-.028,.116,.122),iron,FUR,slate,.25,.12);
 m.tube([p(-.281,-.171,.158),p(-.012,-.037,.112),p(.273,.114,-.037),p(.483,.314,-.217)],
  [.025,.039,.037,.008],gold,METAL,5);
 plume(m,p(-.156,.105,.07),p(.476,.573,-.274),.115,.083,flint,dove,.061*s);
}

function crest(m){
 // A single ear of rye grows out of the grain lodged in his brow.
 const seed=[0,.58,1.128];
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  const border=[p(.064,.493,1.164),p(.292,.726,1.026),p(.663,.851,.846),p(.986,.891,.567),p(1.21,.913,.316)];
  m.tube(border,[.07,.091,.092,.084,.016],brass,METAL,6);
  m.tube(border.map(q=>shift(q,0,.02,.057)),[.031,.041,.034,.026,.004],leaf,METAL,5);
  blade(m,p(.133,.541,1.146),p(.354,1.231,.712),.146,.116,lapis,ENAMEL,gold,s*.051);
  for(let i=0;i<3;i++){
   const k=.207*i;
   blade(m,p(.257+k,.681+k*.298,1.061-k*.619),p(.571+k,1.173+k*.253,.763-k*.739),
    .086,.071,gold,METAL,leaf,.044*s);
  }
  jewel(m,p(.621,.853,.936),.066,.077,turquoise,GLOW,6);
 }
 blade(m,[0,.198,1.324],[0,1.239,.693],.237,.143,blue,ENAMEL,gold);
 jewel(m,shift(seed,0,0,.146),.199,.268,cinnabar,ENAMEL,10);
 jewel(m,shift(seed,0,0,.246),.104,.176,sun,GLOW,8);
 wheat(m,[0,.793,1.027],[.04,1.554,.627],.144,.051,5);
}

export function face(parent,paint){
 const head=group(parent);
 head.name='The Gilded Hunger · the head';
 const bone=piece(head,paint,'The hollow skull',zero,skull);
 const mask=piece(head,paint,'The grain of the regent',zero,crest);
 const muzzle=piece(head,paint,'Jet nose',[0,-.271,2.288],nose);
 const chin=piece(head,paint,'The reaping jaw',[0,-.476,.574],jaw);
 const ears=sides.map(s=>piece(head,paint,'Ear · '+s,[s*.862,.711,-.129],m=>ear(m,s)));
 const lights=sides.map(s=>piece(head,paint,'The witness eyes · '+s,[s*.603,.169,1.316],m=>eyes(m,s)));
 const brows=sides.map(s=>piece(head,paint,'Black brow · '+s,[s*.603,.363,1.242],m=>brow(m,s)));
 const bells=sides.map(s=>piece(head,paint,'Black oath · '+s,[s*1.172,.132,.634],m=>{
  chain(m,zero,[s*.191,-.794,-.101],.049,7,.069);
  jewel(m,[s*.191,-.922,-.081],.117,.18,red,ENAMEL,6);
  blade(m,[s*.188,-1.052,-.059],[s*.213,-1.469,.023],.103,.079,gold,METAL,leaf);
 }));
 function pose(t,{snarl=0,gape=.13,blink=0,hurt=0,earsBack=0,still=false}={}){
  const wind=still?0:sin(t*1.379);
  chin.rotation.x=gape;
  muzzle.position.y=-.271+.081*snarl;
  muzzle.rotation.x=-.174*snarl;
  muzzle.scale.x=1+.09*snarl;
  for(let i=0;i<2;i++){
   const s=sides[i];
   lights[i].scale.y=(1-.953*blink)*(.941+.129*snarl);
   brows[i].rotation.z=s*(.267*snarl-.072*hurt);
   brows[i].position.y=.363-.072*snarl+.049*hurt;
   ears[i].rotation.set(-.064-.389*earsBack+.039*wind,-s*.151,s*(-.078-.718*earsBack+.042*wind));
   bells[i].rotation.set(-.061-.267*hurt,0,s*(.083*wind+.171*snarl));
  }
 }
 pose(0);
 return {root:head,bone,mask,muzzle,chin,ears,lights,pose};
}
