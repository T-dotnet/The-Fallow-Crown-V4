import {surface} from './lesson-map.mjs';
import {rng,sin,cos,smooth,mix,TAU,PI} from '../shrine/forge.mjs';

const red='#ad190e',vermilion='#d32c0d',berry='#88140f',stem='#1d5831',green='#547029';
const house=[
 [4.1,red,[[27,46],[38,35],[49,23],[61,34],[73,46],[50,45],[27,46]]],
 [3.1,red,[[31,46],[30,70],[48,71],[68,70],[68,46]]],
 [3,vermilion,[[66,42],[35,43],[62,39],[39,39],[57,35],[43,35],[50,29],[52,32]]],
 [2.6,berry,[[58,31],[58,25],[64,25],[64,37]]],
 [3.1,red,[[45,70],[45,58],[48,54],[52,54],[55,58],[55,70]]],
 [2.1,berry,[[48,67],[49,57],[52,67]]],
 [2.3,vermilion,[[35,52],[40,51],[40,58],[35,58],[35,52]]],
 [2.3,vermilion,[[59,52],[64,52],[64,58],[59,58],[59,52]]]
];
const garden=[
 [1.9,stem,[[80,68],[77,57],[79,46],[77,36],[80,29]]],
 [1.7,green,[[79,46],[85,38],[84,43],[80,46],[75,42],[73,36],[79,46]]],
 [1.7,green,[[77,56],[84,50],[84,54],[78,57],[72,54],[72,50],[77,56]]],
 [1.54,stem,[[81,69],[65,74],[49,74],[28,73],[19,71]]],
 [2.3,green,[[19,71],[22,60],[19,53],[21,44],[19,37]]],
 [1.55,stem,[[22,60],[13,53],[14,59],[20,62],[26,53],[24,61],[21,62]]],
 [1.5,stem,[[22,60],[18,57],[13,44]]]
];
function makePath(paths){
 const parts=[];
 let last,total=0;
 function link(a,b,color,w){
  const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const cost=color?length:3+length*.239;
  parts.push({a,b,color,w,start:total,end:total+=cost});
 }
 for(const [w,color,path] of paths){
  if(last)link(last,path[0]);
  for(let i=1;i<path.length;i++)link(path[i-1],path[i],color,w);
  last=path[path.length-1];
 }
 return (c,p)=>{
  const at=total*p;
  let tip;
  for(const {a,b,color,w,start,end} of parts){
   const t=Math.min(1,(at-start)/(end-start)),x=mix(a[0],b[0],t),z=mix(a[1],b[1],t);
   if(color&&at>0){
    c.beginPath();c.moveTo(...a);c.lineTo(x,z);
    c.strokeStyle=color+'47';c.lineWidth=w*1.27;c.stroke();
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
    c.strokeStyle='#ff924937';c.lineWidth=w*.46;c.stroke();
   }
   tip=[x*.01,color?0:.052*sin(t*PI),z*.01];
   if(at<=end)break;
  }
  return tip;
 };
}
const cottage=makePath(house),orchard=makePath(garden);
function bloom(c,x,y,t,size,color){
 if(!t)return;
 c.save();c.translate(x,y);c.scale(t*size,t*size);
 c.fillStyle=color;
 for(let i=0;i<5;i++){
  c.rotate(TAU/5);c.beginPath();c.ellipse(0,-2,1.52,2.2,.114,0,TAU);c.fill();
 }
 c.fillStyle='#ffbb35';c.beginPath();c.arc(0,0,1.6,0,TAU);c.fill();c.restore();
}
export const scrapeX=v=>.786-.578*v;
export const first=[.27,0,.46],last=[.59,0,.52],shoot=[.8,0,.68],bud=[.13,0,.44];

export function handwriting(width=640){
 const c=surface(width,width*.8);
 // Only this small rectangle changes. No new texture or canvas per frame.
 c.scale(width/100,width/100);c.translate(0,-9);
 let previous,tip;
 function draw(house,erased,garden,back){
  const key=[house,erased,garden,back].join(',');
  if(previous===key)return tip;
  previous=key;
  c.clearRect(0,9,100,80);
  const x=scrapeX(erased)*100;
  if(erased){
   const r=rng(6091);
   for(let j=0;j<98;j++){
    const y=r(19.5,74),start=x+r(-1.1,4.88),end=r(65,78.7);
    if(end<start)continue;
    c.strokeStyle=r.pick(['#fff9be62','#8b4a172e','#fffad16b','#f3ddaf70']);
    c.lineWidth=r(.22,1.35);c.beginPath();c.moveTo(start,y);
    c.lineTo(end,y+r(-.56,.65));c.stroke();
   }
  }
  c.save();
  if(erased&&!back){
   c.beginPath();c.moveTo(0,9);
   for(let j=0;j<=80;j++)c.lineTo(x+.45*sin(14*j)+.4*cos(j),j+9);
   c.lineTo(0,89);c.clip();
  }
  tip=cottage(c,house);
  c.restore();
  if(garden){
   tip=orchard(c,garden);
   bloom(c,80,29,smooth(.12,.19,garden),1.3,red);
   bloom(c,85,38,smooth(.22,.28,garden),.64,vermilion);
   bloom(c,78,47,smooth(.31,.37,garden),.8,vermilion);
   bloom(c,84,51,smooth(.41,.49,garden),.77,berry);
   bloom(c,19,37,smooth(.74,.81,garden),1.05,vermilion);
   bloom(c,13,44,smooth(.94,1,garden),.87,red);
   for(let j=0;j<6;j++)bloom(c,32+6*j,76+(j%2),smooth(.7,.88,garden),.45,j%2?berry:vermilion);
  }
  return tip;
 }
 return {canvas:c.canvas,draw};
}
