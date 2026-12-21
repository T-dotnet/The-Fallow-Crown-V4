// Only the eyes, temples and root of the nose are visible through the
// Choir's masks. Fit both eyes to one short strip in the head's own frame.
import {ENEMY,GLOW,TAU,sin,cos,cross,unit,sub,clamp,smooth,rng} from '../shrine/forge.mjs';
import {portraitInk} from '../shrine/portrait-ink.mjs';

const width=384,height=144;
const cantorPaints=new WeakMap();
export function choirPaint(paint,cantor){
 if(cantor&&cantorPaints.has(paint))return cantorPaints.get(paint);
 const material=portraitInk(paint,cantor?'Red Cantor':'Choir Knight',g=>illuminate(g,cantor),
  {grid:width,height,size:512,large:1024});
 if(cantor&&material!==paint){
  // The two archers share their coloured glass for the life of this scene.
  cantorPaints.set(paint,material);
  material.addEventListener('dispose',()=>{
   if(cantorPaints.get(paint)===material)cantorPaints.delete(paint);
  });
 }
 return material;
}

// Follow the convexity of the helmet. Each row sinks behind the steel
// towards the cheeks so the metal lip remains proud in profile.
export function choirFace(m,cantor){
 const centre=cantor?218:176;
 const meridians=[0,11,19,26,32,38,45,51,57,63,69,75,82,89,96,106,118,132,146,161];
 const columns=[...meridians.slice(1).reverse().map(x=>-x),...meridians];
 const levels=[-52,-39,-31,-24,-19,-15,-12,-9,-6,-3,0,3,6,9,12,15,18,22,28,35,44,57,70];
 const at=(x,y,offset=0)=>{
  const d=Math.abs(x),u=(d-64)/32,corner=4*u+(x<0?-.5:.5),open=clamp(1-u*u);
  const upper=corner+(cantor?10:7)*open,lower=corner-(cantor?8:7)*open;
  const rise=(a,b,w,h)=>Math.exp(-(((d-a)/w)**2+((y-b)/h)**2));
  const socket=-9*rise(64,2,43,25)+9*rise(64,0,25,12)
   +4.6*rise(64,upper+1,30,3.8)-2.5*rise(64,upper+6,30,3.4)
   +3.5*rise(64,lower-1,32,3.6)-2.2*rise(64,lower-7,32,4);
  const bone=8*rise(67,31,53,12)+7*rise(93,-28,34,17)+13*rise(0,-13,21,37);
  const edges=cantor?29*smooth(39,70,y)+23*smooth(16,50,-y):24*smooth(15,43,Math.abs(y));
  const depth=202-(cantor?.00328:.00383)*d*d;
  return [.001*x,.001*(centre+y),.001*(depth+socket+bone-edges+offset)];
 };
 const grid=levels.map(y=>columns.map(x=>({
  p:at(x,y),uv:[.5+x/width,.5+y/height],
  n:unit(cross(sub(at(x+1,y),at(x-1,y)),sub(at(x,y+1),at(x,y-1))))
 })));
 for(let i=1;i<levels.length;i++)for(let j=1;j<columns.length;j++){
  const q=[grid[i-1][j-1],grid[i-1][j],grid[i][j],grid[i][j-1]];
  m.quad(...q.map(v=>v.p),'29181c',ENEMY,q.map(v=>v.n),q.map(v=>v.uv));
 }
 // Reflected shrine lamps are set into the cornea. Both point to the
 // same side of the court even though the aperture itself is mirrored.
 for(const s of [-1,1]){
  const x=s*63-3.9;
  m.fan([at(x-1.9,3,1.1),at(x-.7,5.2,1.1),at(x+2,4,1.1),at(x+.7,1.9,1.1)],
   'fff9d0',GLOW,at(x,3.5,1.42));
 }
}

function illuminate(c,cantor){
 const r=rng(cantor?879:203);
 const shape=(colour,path)=>{c.fillStyle='#'+colour;c.fill(new Path2D(path))};
 const stroke=(colour,size,path)=>{
  c.strokeStyle='#'+colour;c.lineWidth=size;c.stroke(new Path2D(path));
 };
 const oval=(colour,x,y,w,h,tilt=0)=>{
  c.beginPath();c.ellipse(x,y,w,h,tilt,0,TAU);c.fillStyle='#'+colour;c.fill();
 };
 const shade=(colour,x,y,w,h)=>{
  c.save();c.translate(x,y);c.scale(w,h);
  const paint=c.createRadialGradient(0,0,0,0,0,1);
  paint.addColorStop(0,'#'+colour);paint.addColorStop(1,'#'+colour.slice(0,6)+'00');
  c.fillStyle=paint;c.fillRect(-1,-1,2,2);c.restore();
 };
 c.translate(0,height/2);
 c.fillStyle='#110f19';c.fillRect(-width/2,-height/2,width,height);
 shade(cantor?'bc6540':'854831',0,1,151,81);
 shade(cantor?'f0a35e':'bd825b',-4,-8,24,55);
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  shade(cantor?'d88751':'ad6340',69,-17,66,53);
  shade(cantor?'ffb970':'dd9663',81,-21,41,16);
  shade('461921ee',64,6,51,27);
  shade('70252c',30,-1,19,27);
  shade('e9a86097',63,25,46,11);
  shape('4216229d','M20 26L71 35 121 17 94 6 49 13 27 -6Z');
  // Gold scale and wind marks on the Cantors, creases and a pale
  // interrupted strand through the Knight's lowered brow.
  c.save();c.translate(0,s*(cantor?2:1.3));
  shape('281422',cantor?'M20 24Q37 23 72 39Q91 42 115 26Q83 35 74 31Q33 13 22 16Z':
   'M25 23L42 21 74 33 101 32 119 20 88 24 100 20 83 22 43 12 27 15Z');
  for(let i=0;i<24;i++){
   const t=i/23,x=26+t*76,y=(cantor?21:18)+(cantor?14:10)*sin(t*2.52)+r(-2,2);
   const v=(cantor?7:5)*cos(t*2.8);
   stroke(cantor?'683523aa':i%4?'a07753b3':'452121',r(.45,1.3),
    'M'+x+' '+(y-3)+'q3 3 10 '+v);
  }
  c.restore();
  if(cantor){
   shape('ac251b','M53 -19Q91 -17 115 3L105 -16 97 -14 89 -36 83 -20 70 -30 72 -19Z');
   shape('ffae42','M77 -18L90 -13 85 -24Z');
   oval('ffe798',95,-12,1.5,1.6);
  }else{
   stroke('512229',1.7,'M47 -16Q63 -21 89 -10 M93 -6L117 -11 M98 0L122 2');
   stroke('ecaf70ad',1.1,'M51 -19Q67 -22 90 -11 M98 -9L110 -12');
  }
  // Aperture, tear line and hooded lid. Restrict the iris to the real
  // opening so a dark crescent of lash cuts across its upper edge.
  c.save();c.translate(0,s*.5);c.scale(1,cantor?1.16:.94);
  shape('491721','M29 -5Q49 24 87 14L108 18 96 5Q66 1 32 -9Z');
  shape('c97a4b','M34 -2Q48 21 91 13Q53 18 34 -2Z');
  shape('2e1118','M29 -5Q54 15 95 9L110 16 97 3Q65 -18 29 -5Z');
  const slit=new Path2D('M34 -4Q53 11 94 6Q66 -13 34 -4Z');
  c.save();c.clip(slit);
  c.fillStyle='#f3cf91';c.fillRect(26,-15,86,34);
  shade('ffeec1',60,-6,34,14);
  const x=63;
  oval('211424',x,.6,12.3,12.6);
  oval(cantor?'af421f':'265274',x,.2,10.4,10.8);
  shade(cantor?'ffc02b':'7af2ef',x,-6.5,12,10);
  for(let i=0;i<32;i++){
   const t=i*TAU/32;
   oval(cantor?'ffe98b9f':'d9ffe799',x+8*cos(t),8*sin(t),r(.77,2.3),r(.23,.51),t);
  }
  oval('100f1e',x,.7,5.6,7.7);
  shade('311423af',x,8,33,9);
  oval('ffffdf',x-3.9*s,3.7,2.1,1.7);
  oval(cantor?'fff4ad':'b8fcf1',x+4*s,-4.7,.95,1.03);
  c.restore();
  shape('1e101d',cantor?'M30 -5Q53 18 92 10L115 20 107 13 119 16 94 4Q51 10 30 -5Z':
   'M29 -5Q49 15 93 10L107 12 96 5Q55 9 29 -5Z');
  stroke('733027',2.4,'M34 -5Q64 -15 93 4');
  stroke('ffc57fb8',1.2,'M42 -9Q64 -15 89 -2');
  c.restore();
  c.restore();
 }
 // Small scumbles follow the local grain. Keep the dark mouth of the
 // hood as quiet as the unpainted lining beyond this strip.
 for(let i=0;i<2900;i++){
  c.fillStyle=i%2?'#fde09a1d':'#40141f33';
  c.fillRect(r(-117,117),r(-38,42),r(.42,3.6),r(.38,1.23));
 }
}
