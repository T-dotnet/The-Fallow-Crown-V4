import {paintClouds,revealed} from './fog.mjs';
import {districtGold,roadGold,nightGold,borderGold} from './atlas-ink.mjs';

const W=1672,H=941;
const sites={
 feast:[207,785],town:[495,699],witness:[268,367],dye:[870,734],
 cistern:[802,461],glass:[686,197],hospice:[1371,517],lastkey:[1304,216],
 courier:[368,160],salvage:[558,838],toll:[1053,282]
};
export const coords=Object.fromEntries(Object.entries(sites).map(([id,[x,y]])=>[id,[x/W,y/H]]));
function layer(world,key,before=null){
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 canvas.setAttribute('data-varda-'+key,'');
 Object.assign(canvas.style,{position:'absolute',top:'0',left:'0',pointerEvents:'none',display:'none'});
 world.insertBefore(canvas,before);
 return canvas;
}

// The processional road follows the painted pavements. These are bends in
// a street, not straight segments between chapter labels.
const streets=[
 ['feast','town',[[207,783],[242,785],[272,761],[290,734],[329,720],[392,740],[445,746],[495,722],[516,706]]],
 ['town','witness',[[504,718],[456,735],[398,740],[324,714],[290,671],[311,622],[352,579],[368,537],[311,487],[267,456],[259,395]]],
 ['town','dye',[[501,728],[551,712],[591,719],[604,745],[688,790],[732,819],[768,767],[809,735],[864,732]]],
 ['dye','cistern',[[870,771],[830,720],[770,669],[707,651],[668,576],[633,495],[672,513],[731,527],[791,531]]],
 ['cistern','glass',[[791,526],[715,525],[640,490],[620,454],[590,375],[640,362],[685,355],[680,298],[686,246]]],
 ['glass','hospice',[[692,244],[692,344],[777,337],[847,348],[932,359],[975,477],[1039,517],[1118,541],[1195,564],[1288,587],[1367,565]]],
 ['hospice','lastkey',[[1368,565],[1296,587],[1188,565],[1105,527],[982,492],[940,414],[867,361],[965,282],[1069,260],[1171,249],[1298,209]]],
 ['witness','courier',[[266,390],[251,325],[230,220],[266,172],[360,159]]],
 ['town','salvage',[[493,707],[458,726],[433,775],[494,818],[546,845]]],
 ['glass','toll',[[690,239],[682,348],[777,335],[856,339],[907,311],[970,285],[1059,268]]]
];
const lamps=[[145,885,42],[194,720,17],[221,721,15],[360,812,23],[289,695,16],[536,640,21],
 [257,403,20],[272,326,19],[548,44,65],[686,104,17],[715,736,22],[1240,532,15],[1309,489,23],
 [1072,221,24],[1410,361,18],[1532,83,26],[25,747,14],[171,776,18],[205,765,16]];
const sluices=[[303,188,44],[335,194,59],[708,590,38],[805,590,48],[890,590,40],
 [1234,655,42],[1352,671,58],[1433,692,43],[907,870,36],[1001,857,49]];
// Radial light on an engraved route and a single travelling fleck. Sample
// once per street so the lights move at a steady speed along each bend.
function trace([from,to,points]){
 let path='M'+points[0].join(' ');
 const samples=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],c=points[i+1]||b;
  const end=c===b?b:[(b[0]+c[0])/2,(b[1]+c[1])/2];
  const start=samples.at(-1)||a;
  path+='Q'+b.join(' ')+' '+end.join(' ');
  const n=Math.ceil((Math.hypot(start[0]-b[0],start[1]-b[1])+Math.hypot(end[0]-b[0],end[1]-b[1]))/3);
  for(let j=0;j<=n;j++){
   const t=j/n,z=1-t;
   const pair=[0,1].map(k=>z*z*start[k]+2*t*z*b[k]+t*t*end[k]);
   samples.push(pair);
  }
 }
 return {from,to,path,samples};
}
export function mappedRoads(visible){
 return streets.filter(([a,b])=>visible.includes(a)&&visible.includes(b)).map(trace);
}
function goldLayer(world,key,art){
 const sheet=document.createElementNS('http://www.w3.org/2000/svg','svg');
 sheet.setAttribute('viewBox','0 0 '+W+' '+H);
 sheet.setAttribute('aria-hidden','true');
 sheet.setAttribute('focusable','false');
 sheet.setAttribute('data-varda-'+key,'');
 sheet.innerHTML=art;
 world.append(sheet);
 return sheet;
}
function sky(world,mask){
 // Read a small alpha survey once. An ornament needs a clear margin on
 // all sides, so none can straddle a gold cut when a district opens.
 const stamp=document.createElement('canvas');
 stamp.width=Math.ceil(W/8);stamp.height=Math.ceil(H/8);
 const g=stamp.getContext('2d');
 g.drawImage(mask,0,0,W/8,H/8);
 const {data}=g.getImageData(0,0,stamp.width,stamp.height);
 const stars=nightGold((x,y)=>{
  const center=Math.floor(x/8)+Math.floor(y/8)*stamp.width;
  for(let r=-2;r<=2;r++)for(let c=-2;c<=2;c++)if(data[4*(center+c+r*stamp.width)+3]!==255)return false;
  return true;
 });
 return goldLayer(world,'stars',stars+borderGold());
}
function illustration(world,visible,trails){
 const sheet=goldLayer(world,'roads',districtGold(visible)+trails.map(roadGold).join(''));
 const roads=Array.from(sheet.querySelectorAll('[data-road]'));
 function place(x,y,width,height,selected,cleared){
  Object.assign(sheet.style,{display:'block',width:width+'px',height:height+'px',left:x+'px',top:y+'px'});
  for(const [index,{from,to}] of trails.entries()){
   const on=selected===from||selected===to;
   const opacity=on?'1':cleared.includes(to)?'.76':'.45';
   if(roads[index].getAttribute('opacity')!==opacity)roads[index].setAttribute('opacity',opacity);
  }
 }
 return {place,hide:()=>sheet.style.display='none'};
}
function illumination(canvas,visible,trails){
 const g=canvas.getContext('2d'),sample=document.createElement('canvas');
 sample.width=sample.height=100;
 const brush=sample.getContext('2d'),sun=brush.createRadialGradient(50,50,0,50,50,50);
 sun.addColorStop(0,'#fff9bd');sun.addColorStop(.24,'#ffd856af');
 sun.addColorStop(.58,'#ff93163c');sun.addColorStop(1,'#ff8a0000');
 brush.fillStyle=sun;brush.fillRect(0,0,100,100);
 function glow(x,y,r,a){
  g.globalAlpha=a;g.drawImage(sample,x-r,y-r,2*r,2*r);
 }
 function star(x,y,r,a){
  glow(x,y,r*2,a);
  g.globalAlpha=a;g.fillStyle='#fffbd3';
  g.beginPath();g.moveTo(x,y-r);
  for(let j=1;j<8;j++){
   const angle=j*Math.PI/4,step=r*(j%2?.21:1);
   g.lineTo(x+.83*step*Math.sin(angle),y-step*Math.cos(angle));
  }
  g.closePath();g.fill();
 }
 function draw(time,selected,still){
  g.clearRect(0,0,W,H);
  for(const [x,y,r] of lamps){
   const flicker=.67+.15*Math.sin(x+time*3.68)+.12*Math.cos(y+time*5.3);
   glow(x,y,r*(.75+.5*flicker),flicker);
   if(flicker>.83)star(x,y,r*.23,(flicker-.83)*8);
  }
  if(!still)for(const [x,y,h] of sluices){
   for(let i=0;i<10;i++){
    const u=(time*(.77+.047*i)+x*.227+i*.313)%1;
    const left=x+Math.cos(i*9.3+x)*8,top=y+u*h;
    g.globalAlpha=.58*Math.sin(Math.PI*u);g.strokeStyle='#e8ffff';g.lineWidth=.85;
    g.beginPath();g.moveTo(left,top);g.lineTo(left+Math.cos(i),top+7);g.stroke();
   }
  }
  if(!still)for(const {from,to,samples} of trails){
   if(selected!==from&&selected!==to)continue;
   const u=(time*.22+.32)%1;
   const [x,y]=samples[Math.floor((samples.length-1)*u)];
   star(x,y,8+2*Math.sin(time*4.1),Math.min(1,u*8,(1-u)*8));
  }
  if(visible.includes(selected)){
   const [x,y]=sites[selected],pulse=.5+.5*Math.sin(time*3);
   glow(x,y-22,34+pulse*8,.52+pulse*.31);
   star(x,y-22,10+pulse*3,.92);
  }
  g.globalAlpha=1;
 }
 return {draw,resize(scale){
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
  g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  g.lineJoin=g.lineCap='round';
 }};
}

// The fixed fog is above the lights, so even a deep link cannot draw a
// glowing road across hidden terrain. Zoom only changes canvas placement.
export function vardaPainting(world,ctx){
 const visible=revealed(ctx);
 const trails=mappedRoads(visible);
 const ink=illustration(world,visible,trails);
 const lights=layer(world,'lights'),clouds=layer(world,'clouds');
 const art=illumination(lights,visible,trails);
 paintClouds(clouds,visible);
 const stars=sky(world,clouds);
 let selected='',scale=0,still=false,shown=false;
 let lift=null,discovered='',request=0,stamp=0;
 function resetLift(){
  if(!lift)return;
  lift.frame.remove();
  lift.frame.width=lift.before.width=0;
  lift=null;
 }
 function part(now){
  const {frame,before,x,y,start}=lift;
  const t=Math.max(0,(now-start)/1610);
  if(t>=1){resetLift();return}
  const r=800*t**4*(5-4*t),g=frame.getContext('2d');
  g.globalCompositeOperation='copy';
  g.globalAlpha=Math.min(1,(1-t)*6);g.drawImage(before,0,0);
  const wash=g.createRadialGradient(x,y,Math.max(0,r-75),x,y,r+95);
  wash.addColorStop(0,'#fff');wash.addColorStop(.38,'#fffc');wash.addColorStop(1,'#fff0');
  g.globalAlpha=1;g.fillStyle=wash;g.globalCompositeOperation='destination-out';
  g.fillRect(0,0,W,H);
 }
 function tick(now){
  request=0;
  if(!shown||still||!world.isConnected)return;
  if(now-stamp>39||!stamp){
   stamp=now;
   art.draw(now/1000,selected,false);
   if(lift)part(now);
  }
  request=requestAnimationFrame(tick);
 }
 function place(x,y,width,height,snapshot){
  const scaleNext=snapshot.quality==='high'?1:Math.max(.55,Math.min(1,innerWidth*(devicePixelRatio||1)/W));
  const freeze=!!(snapshot.reduce||snapshot.capture);
  const dirty=!shown||selected!==snapshot.selected||still!==freeze||scale!==scaleNext;
  if(scale!==scaleNext){scale=scaleNext;art.resize(scale)}
  selected=snapshot.selected;still=freeze;
  ink.place(x,y,width,height,selected,snapshot.cleared||[]);
  if(stars)Object.assign(stars.style,{display:'block',width:width+'px',height:height+'px',left:x+'px',top:y+'px'});
  const reveal=snapshot.reveal;
  if(still)resetLift();
  else if(reveal&&reveal!==discovered&&visible.includes(reveal)&&reveal!=='town'){
   resetLift();discovered=reveal;
   const before=document.createElement('canvas');
   paintClouds(before,visible.filter(id=>id!==reveal));
   const frame=layer(world,'lift',stars);
   frame.width=W;frame.height=H;
   const [sx,sy]=sites[reveal],start=performance.now();
   lift={frame,before,x:sx,y:sy,start};
   part(start);
  }
  for(const canvas of [lights,clouds,lift?.frame]){
   if(canvas)Object.assign(canvas.style,{display:'block',width:width+'px',height:height+'px',transform:'translate3d('+x+'px,'+y+'px,0)'});
  }
  shown=true;
  if(dirty)art.draw(still?3.75:performance.now()/1000,selected,still);
  if(!request&&!still)request=requestAnimationFrame(tick);
 }
 function hide(){
  shown=false;cancelAnimationFrame(request);request=0;
  resetLift();ink.hide();lights.style.display=clouds.style.display='none';
  if(stars)stars.style.display='none';
 }
 return {coords,place,hide};
}
