import {board,cells,mapId} from '../v2/edition.mjs';
import {model} from '../v2/framing.mjs';
import {outline} from '../v4/scene/profile.mjs';
import {rng,TAU} from '../shrine/forge.mjs';
import {v4bPaint} from './graphics.mjs';

const gold='#ffdc82',ink='#071721';
const hall=board.dungeon,place=hall?.diorama||hall?.place||mapId;
const frost=board.winter||place==='rimeway';
const beneath=new URL('../v4/diorama/scans/pebbles.webp',import.meta.url).href;
const stone=new URL('../v4/diorama/scans/paving.webp',import.meta.url).href;
const lumber=new URL('../v4/diorama/scans/timber.webp',import.meta.url).href;
const floor=frost?new URL('../v4/diorama/acts/scans/snow.webp',import.meta.url).href:
 place==='desert'?new URL('../v4/diorama/acts/scans/sandstone.webp',import.meta.url).href:
 place==='forest'||place==='swamp'?new URL('../v4/diorama/scans/moss.webp',import.meta.url).href:
 place==='ship'?lumber:hall?.theme==='foundry'?new URL('../v4/diorama/acts/scans/brick.webp',import.meta.url).href:
 hall?.theme==='court'?new URL('../v4/diorama/acts/scans/flags.webp',import.meta.url).href:stone;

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
function swatch(g,p,image,r){
 if(!image)return;
 const [[x,y],[a,b],,[c,d]]=p;
 g.save();
 g.transform(a-x,b-y,c-x,d-y,x,y);
 const n=Math.min(image.width,image.height)*.34;
 g.globalAlpha=.51;
 g.drawImage(image,r(0,image.width-n),r(0,image.height-n),n,n,0,0,1,1);
 g.restore();
}
function underlay(g,w,h,project,s,sea,r,classic,texture,yaw){
 const [cx,cz]=model.centre,[rx,rz]=model.size;
 const radius=Math.max(w,h)*.67;
 const night=hall&&!hall.diorama&&!hall.siege;
 const foundry=night&&hall.theme==='foundry',sand=place==='desert';
 const deep=foundry?'#36151a':sand?'#623f33':night?'#231c32':place==='swamp'?'#142f25':frost?'#154566':'#0c3640';
 const light=classic?'#8a6742':foundry?'#d34720':night?'#595074':place==='swamp'?'#739446':frost?'#649cb4':place==='desert'?'#b58347':'#228778';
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
 if(bed){
  g.globalCompositeOperation='overlay';g.globalAlpha=.55;
  const d=s*Math.max(rx,rz)*1.57;
  for(const ix of [-1,0])for(const iy of [-1,0])g.drawImage(bed,centre[0]+ix*d,centre[1]+iy*d,d,d);
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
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
 const shore=place==='forest'||place==='swamp'||place==='ford'||place==='orchard';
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
  oval(g,x,y,k*1.6,k*.72,'#021f2977','#a7ecd455',.6);
  if(i%5===0||shore&&i%2){
   oval(g,x,y-k*.35,k,k*.64,dark);
   oval(g,x-k*.16,y-k*.58,k*.89,k*.53,mid);
   oval(g,x-k*.37,y-k*.78,k*.44,k*.24,light);
  }else if(shore){
   oval(g,x,y-k*.16,k,k*.54,r.pick(['#b7b945','#73953c','#568358']));
  }
 }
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

// Each stone has real elevation and casts its own shadow. Back-to-front
// ordering is recomputed when the player rotates the board.
function terrain(g,sorted,project,s,sea,state,texture,r){
 for(const a of sorted){
  if(state.broken.includes(a.id))continue;
  const {x,z,kind}=a,water=a.y<=sea,bridge=kind==='bridge',y=Math.max(sea,a.y);
  const wet=water||kind==='water',wood=bridge||place==='ship'&&!water;
  const bottom=bridge?y-.19:sea;
  const top=square(project,a,y,.493),base=square(project,a,bottom,.493);
  if(!wet){
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    if(top[i][0]<top[j][0])continue;
    plate(g,[top[i],top[j],base[j],base[i]],wood?'#654027':i%2?'#726154':'#4f4946','#242a2a',.72);
    for(let k=1;k<(y-bottom)*2.6;k++){
     const dy=(base[i][1]-top[i][1])*k/((y-bottom)*2.6);
     line(g,[[top[i][0],top[i][1]+dy],[top[j][0],top[j][1]+dy]],'#1e181977',.78);
    }
   }
  }
  const fill=wet?'#2a737968':wood?'#ac7644':kind==='reeds'?'#929747':kind==='lookout'?'#efb66a':
   frost?'#dbe6ec':r.pick(['#ccc3a3','#e3d3a7','#baad90','#cac8b4']);
  plate(g,top,fill,wet?'#90d3bb55':'#302a22',.75);
  if(!wet){
   swatch(g,top,texture.get(wood?lumber:floor),r);
   line(g,top.slice(0,3),'#fff1c980',1);
   if(wood)for(let i=1;i<4;i++){
    const pos=z+i*.25-.5;
    line(g,[project([x-.48,y,pos]),project([x+.48,y,pos])],'#32150999',.9);
   }
  }
  if(kind==='shelter'){
   const [cx,cy]=project([x,y,z]);
   plate(g,[[cx-s*.15,cy-s*.13],[cx+s*.15,cy-s*.13],[cx+s*.12,cy+s*.05],[cx,cy+s*.16],[cx-s*.12,cy+s*.05]],'#354657',gold);
  }
  if(kind==='reeds')for(let i=0;i<6;i++){
   const dx=x+r(-.43,.43),dz=z+r(-.43,.43);
   line(g,[project([dx,y,dz]),project([dx+.05,y+r(.08,.28),dz])],i%2?'#3b522d':'#d6b448',1.3);
  }
 }
}
function square(project,{x,z},y,d){
 return [[x-d,y,z-d],[x+d,y,z-d],[x+d,y,z+d],[x-d,y,z+d]].map(project);
}

export {line,oval,gilt,plate,shade,square};
export function prepare(load){
 load(floor);load(beneath);
 if(cells.some(a=>a.kind==='bridge'))load(lumber);
}
export function landscape(bg,w,h,project,s,sea,texture,view,state,depth){
 const r=rng(1979+cells.length);
 underlay(bg,w,h,project,s,sea,r,v4bPaint.value,texture,view.yaw);
 terrain(bg,[...cells].sort((a,b)=>depth(a)-depth(b)),project,s,sea,state,texture,r);
}
