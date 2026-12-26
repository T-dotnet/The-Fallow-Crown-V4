import {board,cells,mapId} from '../v2/edition.mjs';
import {model} from '../v2/framing.mjs';
import {outline} from '../v4/scene/profile.mjs';
import {rng,TAU} from '../shrine/forge.mjs';
import {v4bPaint,originalBattleMaps} from './graphics.mjs';
import {scanURL,bankModels} from './terrain-source.mjs';

const gold='#ffdc82',ink='#071721';
const hall=board.dungeon,place=hall?.diorama||hall?.place||mapId;
const frost=board.winter||place==='rimeway';
const beneath=scanURL('pebbles'),lumber=scanURL('timber');
const floor=scanURL(frost?'snow':place==='desert'?'sandstone':
 place==='forest'||place==='swamp'||place==='falls'?'moss':place==='ship'?'timber':
 hall?.theme==='foundry'?'brick':hall?.theme==='court'?'flags':'paving');
const oldFloor=place==='falls'&&!frost?scanURL('paving'):floor;
// Only the tabletop needs sprites. Leave them unbuilt for the WebGL scene.
let scenery,palette;
const wall=scanURL(frost?'slate':place==='desert'?'sandstone':place==='ship'?'timber':
 place==='archive'?'salt':['ford','quarry','falls','forest'].includes(place)?'cliff':place==='kiln'?'brick':
 hall?.theme==='foundry'||place==='firebird'?'basalt':hall?.theme==='crypt'?'limestone':'ashlar');

function trace(g,points){
 g.beginPath();g.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
}
function stroke(g,c,w){
 g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function line(g,points,c,w=1){
 trace(g,points);stroke(g,c,w);
}
function plate(g,points,fill,edge,w=1){
 trace(g,points);g.closePath();
 if(fill){g.fillStyle=fill;g.fill()}
 if(edge)stroke(g,edge,w);
}
function oval(g,x,y,rx,ry,c,edge,w=1){
 g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);
 if(c){g.fillStyle=c;g.fill()}
 if(edge)stroke(g,edge,w);
}
function gilt(g,x,y,r,c=gold){
 const points=Array.from({length:16},(_,i)=>{
  const a=i*TAU/16,d=r*(i%2?.28:i%4?.63:1);
  return [x+Math.cos(a)*d,y+Math.sin(a)*d];
 });
 plate(g,points,c);
}
function shade(gradient,...colors){
 colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
 return gradient;
}
function swatch(g,p,image,r,alpha=.51,scale=.34){
 if(!image&&originalBattleMaps.value)return;
 const u=r(),v=r();
 if(!image||!image.width)return;
 const [[x,y],[a,b],,[c,d]]=p;
 g.save();
 g.transform(a-x,b-y,c-x,d-y,x,y);
 const n=Math.min(image.width,image.height)*scale;
 g.globalAlpha=alpha;
 g.drawImage(image,u*(image.width-n),v*(image.height-n),n,n,0,0,1,1);
 g.restore();
}
function underlay(g,w,h,project,s,sea,r,classic,texture,yaw,state){
 const [cx,cz]=model.centre,[rx,rz]=model.size;
 const radius=Math.max(w,h)*.67;
 const night=hall&&!hall.diorama&&!hall.siege;
 const foundry=night&&hall.theme==='foundry',sand=place==='desert';
 const deep=foundry?'#36151a':sand?'#623f33':night?'#231c32':place==='swamp'?'#142f25':frost?'#154566':'#0c3640';
 const light=v4bPaint.value?'#8a6742':foundry?'#d34720':night?'#595074':place==='swamp'?'#739446':frost?'#649cb4':place==='desert'?'#b58347':'#228778';
 g.fillStyle=shade(g.createRadialGradient(w*.48,h*.5,0,w*.5,h*.5,radius),light,deep,'#04121c');
 g.fillRect(0,0,w,h);
 const centre=project([cx,0,cz]),a=s*Math.hypot(rx,rz)*1.11,b=a*.64;
 for(const d of [1,1.012,1.12])oval(g,...centre,a*d,b*d,null,'#ecbd643d',.8);
 for(let i=0;i<144;i++){
  const t=i*TAU/144,x=Math.cos(t)*a,y=Math.sin(t)*b;
  line(g,[[centre[0]+x,centre[1]+y],[centre[0]+x*1.012,centre[1]+y*1.012]],'#f4c86b59');
  if(!(i%9))gilt(g,centre[0]+x,centre[1]+y,s*.15,'#eccb7790');
 }
 for(let i=0;i<270;i++)oval(g,r(0,w),r(0,h),r(.34,1.16),.65,'#ffd87177');
 const rim=(pad,y)=>outline(pad,y,model).map(project);
 const top=rim(.15,sea),bottom=rim(.15,-.62);
 g.save();
 g.shadowColor='#01090f';g.shadowBlur=s*.47;g.shadowOffsetY=s*.32;
 plate(g,bottom,'#261a1a',gold,1.4);
 g.restore();
 for(let i=0;i<top.length;i++){
  const j=(i+1)%top.length;
  const tint=i%2?'#105b5c':'#103a41';
  plate(g,[top[i],top[j],bottom[j],bottom[i]],tint,'#7d4627');
 }
 plate(g,rim(.16,sea-.12),'#8a481e','#e59b3b',1.2);
 plate(g,top,'#263937',gold,1.4);
 const pool=rim(0,sea);
 plate(g,pool,shade(g.createLinearGradient(0,centre[1]-b,0,centre[1]+b),deep,light,deep),'#df9349',1.3);
 g.save();g.clip();
 const bed=texture.get(beneath);
 if(bed&&classic){
  g.globalCompositeOperation='overlay';g.globalAlpha=.55;
  const d=s*Math.max(rx,rz)*1.57;
  for(const ix of [-1,0])for(const iy of [-1,0])g.drawImage(bed,centre[0]+ix*d,centre[1]+iy*d,d,d);
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
 }
 if(!classic){
  // The riverbed is painted in board coordinates. Its scale stays fixed
  // when zooming in, and the grain moves with the board during an orbit.
  g.save();
  const o=project([cx,sea,cz]),u=project([cx+1,sea,cz]),v=project([cx,sea,cz+1]);
  g.transform(u[0]-o[0],u[1]-o[1],v[0]-o[0],v[1]-o[1],o[0],o[1]);
  if(bed){
   g.globalCompositeOperation='overlay';g.globalAlpha=.33;
   const d=4.73,cols=Math.ceil(rx/d),rows=Math.ceil(rz/d);
   for(let i=-cols;i<cols;i++)for(let j=-rows;j<rows;j++)g.drawImage(bed,i*d,j*d,d+.006,d+.006);
   g.globalCompositeOperation='source-over';g.globalAlpha=1;
  }
  const brush=rng(531);
  for(let i=0;i<920;i++){
   const x=brush(-rx,rx),z=brush(-rz,rz),d=brush(.042,.48);
   const tint=brush.pick(['#cffff242','#d8edec26','#fff2ac36','#03192644']);
   line(g,[[x,z],[x+d*.66,z-.033],[x+d,z-.017]],tint,brush(.012,.045));
  }
  for(const c of cells)if(c.y>sea&&c.kind!=='bridge'&&!state.broken.includes(c.id)){
   const x=c.x-cx,z=c.z-cz;
   oval(g,x+.134,z+.21,.874,.748,'#0115234a');
   oval(g,x,z,.706,.655,'#00111b58','#b5eee766',.024);
  }
  g.restore();
 }
 for(let i=0;i<520;i++){
  const [x,y]=project([cx+r(-rx,rx),sea,cz+r(-rz,rz)]);
  line(g,[[x,y],[x+s*r(.025,.28),y-.4]],r.pick(['#c9fff536','#ffdb743b','#051a273b']),r(.5,1.5));
 }
 g.restore();
 banks(g,project,s,sea,r,yaw);
}

// Small landmarks stay outside the playable grid and behind all counters.
// Anchor them to the edge furthest from the current camera, not to the HUD.
function banks(g,project,s,sea,r,yaw){
 const [cx,cz]=model.centre,[rx,rz]=model.size;
 const shore=['forest','swamp','ford','orchard','bloom'].includes(place)||place==='glassfen'&&!originalBattleMaps.value;
 const underground=hall&&!hall.diorama&&!hall.siege;
 const foundry=underground&&hall.theme==='foundry';
 const dark=frost?'#275668':place==='desert'?'#875437':foundry?'#542521':'#303e42';
 const mid=frost?'#799eab':place==='desert'?'#e5ac67':foundry?'#bf4822':'#65746a';
 const light=frost?'#f4efdb':place==='desert'?'#ffdf8e':foundry?'#ffaf4d':'#b3ae82';
 const site=(u,v)=>project([cx+rx*u,sea,cz+rz*v]);
 for(let i=0;i<148;i++){
  const angle=r(0,TAU),dx=Math.cos(angle),dz=Math.sin(angle);
  const d=r(.77,.96)/Math.max(Math.abs(dx),Math.abs(dz));
  const [x,y]=site(dx*d,dz*d),k=s*r(.036,.19);
  const decorated=scenery&&!originalBattleMaps.value;
  if(decorated&&(i%5&&!shore||i%3&&shore&&i%2===1))continue;
  oval(g,x,y,k*1.6,k*.72,'#021f2977','#a7ecd455',.6);
  if(decorated&&(i%5===0||i%2)){
   const left=[x-k,y-k*.17],tip=[x-k*.44,y-k*1.21],mid=[x+k*.62,y-k*.81],right=[x+k,y-k*.06];
   plate(g,[left,tip,mid,right,[x+k*.26,y+k*.231]],'#'+palette.stone,ink,.46);
   plate(g,[left,tip,mid,[x-k*.07,y-k*.49]],'#'+palette.edge);
   plate(g,[mid,right,[x+k*.26,y+k*.231],[x-k*.07,y-k*.49]],'#061b2a5e');
   continue;
  }
  if(i%5===0||shore&&i%2){
   oval(g,x,y-k*.35,k,k*.64,dark);
   oval(g,x-k*.16,y-k*.58,k*.89,k*.53,mid);
   oval(g,x-k*.37,y-k*.78,k*.44,k*.24,light);
  }else if(shore){
   const leaf=r.pick(['#b7b945','#73953c','#568358']);
   if(decorated){
    const u=y-k*.16;
    g.beginPath();g.ellipse(x,u,k,k*.54,0,.279,TAU-.12);g.lineTo(x,u);
    g.fillStyle=leaf;g.fill();
    line(g,[[x-k*.91,u],[x-k*.71,u-k*.315],[x-.096*k,u-k*.483]],'#c0c983ad',.74);
   }else oval(g,x,y-k*.16,k,k*.54,leaf);
  }
 }
 if(!originalBattleMaps.value&&scenery?.backdrop(g,project,s,sea,yaw))return;
 const back=Math.cos(yaw)>0?-1:1;
 const [x,y]=site(0,back*.91);
 if(place==='ship'){
  // A pair of coiling arms, still visible beyond the deck at low zoom.
  const k=s*.82;
  for(const d of [-1,1]){
   const [a,b]=site(d*.75,back*.82);
   for(const [width,c] of [[.44,ink],[.36,'#b7463e'],[.12,'#f8945b']]){
    g.beginPath();g.moveTo(a,b);
    g.bezierCurveTo(a+d*2*k,b-k,a+d*1.8*k,b-4*k,a,b-3.7*k);
    g.bezierCurveTo(a-d*k,b-3.6*k,a-d*k,b-2.2*k,a,b-2.3*k);
    stroke(g,c,k*width);
   }
   for(let i=0;i<10;i++){
    const t=i*.24-.6;
    oval(g,a+d*1.32*k*Math.cos(t),b-2*k-1.68*k*Math.sin(t),k*.072,k*.072,gold);
   }
  }
  oval(g,x,y-k*.9,k*1.47,k*1.66,'#83273a','#ec8751',k*.09);
  for(const d of [-1,1]){
   oval(g,x+d*k*.73,y-k*1.11,k*.34,k*.26,gold);
   oval(g,x+d*k*.73,y-k*1.11,k*.18,k*.068,ink);
  }
  return;
 }
 const forest=place==='forest',rust=place==='ford'||place==='orchard';
 const leaves=frost?['#194359','#3d7781','#93b6af','#d7e7d9']:
  rust?['#732419','#ba3e16','#e9711b','#ffb631']:
  place==='swamp'?['#1b3832','#3b6336','#73914b','#bcb04a']:
  ['#123c39','#0e6049','#44805a','#a1b64d'];
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const [x,y]=site(side*(.88-.125*i),back*r(.76,.95));
   const k=s*r(.48,.81),top=y-k*r(2.36,3.83);
   if(underground||hall?.siege||place==='desert'){
    const edge=place==='desert'?'#da9b4f':'#746452';
    plate(g,[[x-k,y],[x-k*.75,top],[x+k*.75,top],[x+k,y]],mid,dark);
    plate(g,[[x,y],[x,top],[x+k*.75,top],[x+k,y]],dark,edge);
    for(let j=0;j<3;j++)line(g,[[x-k*.85,top+k*j],[x+k*.85,top+k*j]],edge,k*.064);
    line(g,[[x-k*.94,top],[x+k*.94,top]],light,k*.29);
    if(i%2===0)gilt(g,x,top-k*.34,k*.45);
   }else{
    oval(g,x,y,k*.96,k*.31,'#152f36aa');
    plate(g,[[x-k*.39,y],[x-k*.14,y-k*.3],[x-k*.22,top],[x+k*.11,top],[x+k*.14,y-k*.3],[x+k*.34,y]],'#4d3026');
    line(g,[[x-k*.12,y],[x-k*.18,top+k]],'#b48046',k*.06);
    for(const side of [-1,1]){
     line(g,[[x,top+k*1.8],[x+side*k*.76,top+k*.98],[x+side*k*.95,top]],'#56301c',k*.114);
    }
    for(let j=0;j<55;j++){
     const a=r(-1,1),b=r(-1,1),rr=k*r(.13,.43);
     const tone=leaves[Math.floor((1-a*.31-b*.68)*1.97)];
     const u=x+k*a*1.11,v=top+k*b;
     oval(g,u,v,rr,rr*.91,tone,'#47251955',.48);
     for(let n=0;n<4;n++)oval(g,u+r(-rr,rr),v+r(-rr,rr),rr*.19,rr*.11,n?'#ffdd873d':'#41160944');
    }
   }
  }
 }
 // A gold mark over the gate distinguishes it from the capture points.
 const h=s*(hall?.siege?4.6:2.94),d=s*.91;
 for(const side of [-1,1]){
  const a=x+d*side;
  line(g,[[a,y],[a,y-h]],dark,d*.38);
  line(g,[[a-d*.12,y],[a-d*.12,y-h]],light,d*.095);
  for(const j of [0,.17,.84,1])line(g,[[a-d*.23,y-h*j],[a+d*.23,y-h*j]],gold,d*.104);
  if(!forest){
   const f=a+d*side*.5;
   plate(g,[[a,y-h],[f,y-h],[f,y-h+d*1.38],[a+side*d*.26,y-h+d*1.14],[a,y-h+d*1.38]],'#90231a',gold,.8);
   gilt(g,a+side*d*.24,y-h+d*.55,d*.18);
  }
  if(forest){
   for(let i=0;i<3;i++){
    const x0=a+side*i*.33*d,y0=y-h-i*.32*d;
    line(g,[[x0,y0],[x0+side*.33*d,y0-.32*d],[x0+side*.37*d,y0-.96*d]],gold,d*.104);
   }
  }
 }
 const e=y-h;
 g.beginPath();g.arc(x,e+d*1.12,d,Math.PI,TAU);
 stroke(g,dark,d*.235);stroke(g,gold,d*.049);
 line(g,[[x,e],[x,e+d*.76]],gold,d*.045);
 gilt(g,x,e+d*.73,d*.2);

 plate(g,[[x-d*1.49,e],[x,e-d*.9],[x+d*1.49,e],[x+d*.93,e+d*.12],[x-d*.93,e+d*.12]],
  forest?'#166952':underground?'#4c3943':'#b0391c',gold,Math.max(1,s*.033));
 gilt(g,x,e-d*.33,d*.31);
}

// Give each exposed side a cap, staggered joints and a darker waterline.
// The same crop belongs to a given face even after turning the board.
function masonry(g,face,height,s,side,wood,texture,r){
 const [a,b,c,d]=face;
 if(Math.abs(b[0]-a[0])<.45||d[1]-a[1]<.4)return;
 const high=wood?'#be8040':'#'+(palette?.edge||'c5b18e');
 const mid=wood?'#754328':'#'+(palette?.stone||'847569');
 plate(g,face,mid);
 swatch(g,face,texture.get(wood?lumber:wall),r,wood?.45:.44,Math.min(.88,.41*height+.19));
 const point=(u,v)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+(d[1]-a[1])*v];
 const step=Math.max(1,Math.round(height*(wood?5:2.86)));
 const lineWidth=Math.max(.64,Math.min(1.6,s*.017));
 for(let j=0;j<step;j++){
  const t=j/step,end=(j+1)/step;
  if(j){
   line(g,[point(.01,t),point(.99,t)],'#0e1c24b3',lineWidth);
   line(g,[point(.02,t+.073/step),point(.98,t+.073/step)],'#ffdfa548',lineWidth);
  }
  if(!wood){
   const cut=j%2?r(.21,.34):r(.56,.717);
   line(g,[point(cut,t),point(cut,end)],'#2521229c',lineWidth);
   plate(g,[point(cut,t),point(1,t),point(1,end),point(cut,end)],j%2?'#ffeaba20':'#21193729');
  }
 }
 const glaze=shade(g.createLinearGradient(...point(.5,0),...point(.5,1)),'#110c1d47','#201b2111','#091d2d9c');
 plate(g,face,glaze,'#14252ba3',lineWidth);
 if(side%2===0)plate(g,face,'#09162c31');
 const lip=Math.min(.34,.085/height);
 plate(g,[point(0,0),point(1,0),point(1,lip),point(0,lip)],high,'#22191a91',lineWidth);
 line(g,[point(.012,0),point(.988,0)],'#fff6c2c9',lineWidth);
 if(!wood&&s>24){
  for(const u of [.14,.86]){
   const start=point(u,lip),base=point(u,Math.min(.94,lip+.21/height));
   line(g,[start,base],'#261f1bb0',s*.081);
   line(g,[[start[0]-.6,start[1]],[base[0]-.6,base[1]]],mid,s*.054);
   oval(g,...start,s*.028,s*.025,'#ffd585','#966233',.51);
  }
 }
 if(!wood)line(g,[c,d],'#75cbb57a',lineWidth*1.28);
}
// Glassfen's three spillways sit just below the parapet. Project every
// strand in world space so it stays on the right face during an orbit.
function spillway(g,project,s,sea,{x,y,z}){
 const at=(dx,h,dz=.523)=>project([x+dx,sea+(y-sea)*h,z+dz]);
 const r=rng(1139+x*27);
 const span=x===1?.315:.237;
 const centre=at(0,.798);
 const shadeStone=shade(g.createLinearGradient(...at(0,1),...at(0,0)),'#38404d','#102e38','#0b5969');
 const stone=(i,w)=>at(span*w*Math.cos(i*Math.PI/9),.79+span*w*Math.sin(i*Math.PI/9)/(y-sea));
 const arch=Array.from({length:10},(_,i)=>stone(i,1));
 plate(g,[...arch,at(-span,0),at(span,0)],shadeStone);
 for(let i=0;i<9;i++){
  const rim=i===4?1.39:1.26;
  plate(g,[stone(i,1),stone(i,rim),stone(i+1,rim),stone(i+1,1)],i===4?'#d59549':i%2?'#baaf91':'#9e9884','#453f38',.72);
 }
 const lip=at(0,.931);
 gilt(g,...lip,s*.058);
 const blue=shade(g.createLinearGradient(...centre,...at(0,0)),'#146775','#6dd3dd','#2691aaba','#baebed');
 const point=(u,t)=>at(u*span*(.847+.26*t),.789*(1-t),.527+.118*(2*t-t*t));
 plate(g,[point(-1,0),point(1,0),point(1,1),point(-1,1)],blue);
 for(let i=0;i<16;i++){
  const u=r(-1,1),j=r(0,.657),t=r(j+.121,1);
  line(g,[point(u,j),point(u,(j+t)/2),point(u,t)],r.pick(['#e3fbffc7','#eefff979','#18859e9f']),s*r(.009,.036));
 }
 for(let i=0;i<30;i++){
  const p=at(r(-span,span),r(.008,.081),r(.613,.791));
  const w=s*r(.031,.103);
  oval(g,...p,w,w*.614,i%3?'#e6ffffa8':'#77d4dfc1');
 }
}

// Veil Falls has a three-square channel with two bridges. Sort the water
// in the same depth order as the banks, leaving both bridge decks clear.
// These objects only enter the painter's list. They never enter the board.
function streams(sea){
 const parts=[];
 const drop=(x,y,z,bottom,width=1)=>{
  parts.push({x,y,z,bottom,width,watercourse:'fall'});
 };
 if(place==='falls'){
  for(const x of [-1,0,1]){
   drop(x,7.997,-4.91,5.18);
   drop(x,5.18,-.942,2.10);
   drop(x,2.10,2.048,sea);
   for(const [y,start,end] of [[5.18,-4.57,-2.003],[2.10,-.59,.997],[sea,2.44,4.98]]){
    const n=Math.ceil(end-start),d=(end-start)/n;
    for(let i=0;i<n;i++)parts.push({x,y,z:start+(i+.5)*d,d,watercourse:'pool'});
   }
  }
 }else if(place==='forest'){
  const a=board.cell('G3'),b=board.cell('G4');
  drop(a.x,a.y,a.z+.481,b.y,.816);drop(b.x,b.y,b.z+.481,sea,.866);
 }
 return parts;
}
function river(g,project,s,{watercourse,x,y,z,bottom,width,d}){
 const r=rng(6291+Math.round(219*x)+Math.round(681*z));
 if(watercourse==='pool'){
  const p=(u,v)=>project([x+u,y,z+v*d]);
  plate(g,[p(-.51,-.54),p(.51,-.54),p(.51,.54),p(-.51,.54)],'#166073');
  for(let i=0;i<25;i++){
   const u=r(-.438,.438),v=r(-.477,.471);
   line(g,[p(u-.061,v),p(u+.059,v+.041)],i%3?'#66c6cdb2':'#d7ffff76',s*r(.013,.074));
  }
  return;
 }
 const rise=y-bottom;
 const at=(u,t)=>project([x+u*width*(.926+.102*t),y-rise*t*t,z+.421*t]);
 const lip=at(0,0),toe=at(0,1);
 const blue=shade(g.createLinearGradient(...lip,...toe),'#8fdbda','#3084a1','#83c5d8','#e7ffff');
 plate(g,[at(-.562,0),at(.562,0),at(.526,1),at(-.526,1)],blue);
 for(let i=0;i<24;i++){
  const u=r(-.527,.527),lo=r(.024,.756),hi=r(lo+.12,1),w=s*r(.014,.084);
  line(g,[at(u,lo),at(u+.013,(lo+hi)/2),at(u,hi)],r.pick(['#d4ffffb8','#2192a473','#c2fff880','#137b9a9a']),w);
 }
 line(g,[at(-.53,0),at(.53,0)],'#d4ffffdc',s*.056);
 for(let i=0;i<24;i++){
  const w=s*r(.034,.167),p=at(r(-.526,.526),r(.967,1.012));
  oval(g,...p,w,w*.563,i%3?'#dafefac1':'#569abca6');
 }
}

// A slit or hanging standard picks out the high courses of a castle.
// Keep every cut and the flag's point on its own exposed wall face.
function embrasure(g,face,s,height,bearing){
 const [a,b,,d]=face,wall=Math.abs(b[0]-a[0]);
 if(wall<8||height<1.03)return;
 const p=(u,v)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+(d[1]-a[1])*v/height];
 if(!bearing){
  const arch=[p(.362,.926),p(.362,.413),p(.5,.262),p(.638,.413),p(.638,.926)];
  plate(g,arch,'#111522','#be9053',s*.037);
  line(g,[p(.5,.419),p(.5,.855)],'#ffb353ca',s*.047);
  return;
 }
 const length=Math.min(1.88,height-.16);
 const at=(u,t)=>p(u,.132+t*length);
 plate(g,[at(.199,0),at(.82,0),at(.863,.816),at(.52,1),at(.189,.82)],'#17132298');
 plate(g,[at(.19,0),at(.78,0),at(.78,.774),at(.48,.959),at(.19,.774)],'#'+palette.cloth,'#edb84d',s*.038);
 plate(g,[at(.202,0),at(.362,0),at(.486,.937),at(.202,.767)],'#170a2655');
 line(g,[at(.057,.018),at(.943,.018)],'#f2c577',s*.065);
 gilt(g,...at(.479,.401),wall*.224,'#ffeab4');
}
function paving(g,cell,project,y,s,wood,r){
 const {x,z}=cell,w=Math.max(.58,s*.016);
 const edge=square(project,cell,y,.465);
 line(g,[edge[3],edge[0],edge[1]],'#fff6d4b8',w);
 line(g,edge.slice(1),'#4d321984',w);
 if(wood){
  for(let i=0;i<5;i++){
   const pos=z+i*.181-.452;
   const p=(dx,dz)=>project([x+dx,y,pos+dz]);
   if(i)line(g,[p(-.467,0),p(.467,0)],'#2f180ea6',w*1.23);
   line(g,[p(-.443,.017),p(.443,.017)],'#f3c4849b',w);
   for(const d of [-1,1])oval(g,...p(.396*d,.088),.021*s,.018*s,'#ffe0a3','#502815',.48);
  }
 }else{
  const a=project([x,y,z]),shadow=s*.61;
  const wear=shade(g.createRadialGradient(...a,.041*s,...a,shadow),'#ffebc520','#69431d00','#402b2348');
  plate(g,edge,wear);
  if(cell.kind==='lookout'){
   plate(g,square(project,cell,y,.438),null,'#d39d54',w);
   for(const p of square(project,cell,y,.369))gilt(g,...p,s*.048);
  }
  if(r()<.36){
   const d=r(-.28,.27);
   line(g,[[x+d,y,z-.47],[x+d+.047,y,z-.379],[x+d+.006,y,z-.31],[x+d+.065,y,z-.248]].map(project),'#53352266',w*.81);
  }
 }
}

// Each stone has real elevation and casts its own shadow. Back-to-front
// ordering is recomputed when the player rotates the board.
function terrain(g,sorted,project,s,sea,state,texture,classic,r){
 for(const a of sorted){
  if(a.watercourse){river(g,project,s,a);continue}
  if(state.broken.includes(a.id))continue;
  const {x,z,kind}=a,water=a.y<=sea,bridge=kind==='bridge',y=Math.max(sea,a.y);
  const tile=classic?r:rng(9031+Math.round(1543*x)+Math.round(3449*z));
  const wet=water||kind==='water',wood=bridge||place==='ship'&&!water;
  const bottom=bridge?y-.19:sea;
  const top=square(project,a,y,.493),base=square(project,a,bottom,.493);
  if(!wet){
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    if(top[i][0]<top[j][0])continue;
    if(!classic){
     const face=[top[i],top[j],base[j],base[i]];
     masonry(g,face,y-bottom,s,i,wood,texture,rng(8167+(x+17)*113+z*741+i*193));
     if(i===2&&place==='glassfen'&&z===-1&&x>=0&&x<=2&&y>1.9)spillway(g,project,s,sea,a);
     if(i===2&&!wood&&hall?.siege&&place!=='falls'&&palette){
      const ledge=front.get(a.id);
      if(ledge>1.03)embrasure(g,face,s,y-bottom,kind==='lookout'||ledge>=1.78&&Math.floor(Math.abs(x))%3===1);
     }
     continue;
    }
    plate(g,[top[i],top[j],base[j],base[i]],wood?'#654027':i%2?'#726154':'#4f4946','#242a2a',.72);
    for(let k=1;k<(y-bottom)*2.6;k++){
     const dy=(base[i][1]-top[i][1])*k/((y-bottom)*2.6);
     line(g,[[top[i][0],top[i][1]+dy],[top[j][0],top[j][1]+dy]],'#1e181977',.78);
    }
   }
  }
  const fill=wet?'#2a737968':wood?'#ac7644':kind==='reeds'?'#929747':kind==='lookout'?'#efb66a':
   frost?'#dbe6ec':!classic&&['forest','falls','swamp'].includes(place)?tile.pick(['#acb677','#8ca668','#bac095','#96af7b']):
   tile.pick(['#ccc3a3','#e3d3a7','#baad90','#cac8b4']);
  plate(g,top,fill,wet?'#90d3bb55':'#302a22',.75);
  if(!wet){
   swatch(g,top,texture.get(wood?lumber:classic?oldFloor:floor),tile);
   if(!classic)paving(g,a,project,y,s,wood,tile);
   line(g,top.slice(0,3),'#fff1c980',1);
   if(wood&&classic)for(let i=1;i<4;i++){
    const pos=z+i*.25-.5;
    line(g,[project([x-.48,y,pos]),project([x+.48,y,pos])],'#32150999',.9);
   }
  }
  if(kind==='shelter'){
   const [cx,cy]=project([x,y,z]);
   plate(g,[[cx-s*.15,cy-s*.13],[cx+s*.15,cy-s*.13],[cx+s*.12,cy+s*.05],[cx,cy+s*.16],[cx-s*.12,cy+s*.05]],'#354657',gold);
  }
  if(kind==='reeds')for(let i=0;i<6;i++){
   const dx=x+tile(-.43,.43),dz=z+tile(-.43,.43);
   line(g,[project([dx,y,dz]),project([dx+.05,y+tile(.08,.28),dz])],i%2?'#3b522d':'#d6b448',1.3);
  }
 }
}
function square(project,{x,z},y,d){
 return [[x-d,y,z-d],[x+d,y,z-d],[x+d,y,z+d],[x-d,y,z+d]].map(project);
}

export {line,oval,gilt,plate,shade,square};
const front=new Map();
if(hall?.siege){
 const rows=new Map(cells.map(a=>[a.x+','+a.z,a.y]));
 for(const a of cells)front.set(a.id,a.y-(rows.get(a.x+','+(a.z+1))??.032));
}
export function prepare(load){
 load(floor);load(beneath);load(wall);
 if(oldFloor!==floor)load(oldFloor);
 if(cells.some(a=>a.kind==='bridge'))load(lumber);
}
export function landscape(bg,w,h,project,s,sea,texture,view,state,depth){
 const r=rng(1979+cells.length);
 const classic=originalBattleMaps.value;
 if(!classic&&scenery===undefined){
  scenery=bankModels(model,board);palette=scenery?.palette;
 }
 underlay(bg,w,h,project,s,sea,r,classic,texture,view.yaw,state);
 if(!classic)scenery?.draw(bg,project,s,sea,view);
 const sorted=classic?[...cells]:[...cells,...streams(sea)];
 terrain(bg,sorted.sort((a,b)=>depth(a)-depth(b)),project,s,sea,state,texture,classic,r);
}
