// Four tiling height drawings packed in one linear texture. Each mark has
// a dark hollow and a narrow, lighter lip. Coordinates wrap while drawing,
// so a vein that leaves one end of the plate continues at the other.
import {rng,cos,sin,PI} from './forge.mjs';

export const engravingSize=1024;
export const compactSize=256;
export const mobileSize=512;
export const largeSize=2048;

// All boards share one packed texture. Increase the detail in the drawing
// itself instead of scaling the old marks, and never allocate the large
// plate on a phone. Auto drops the extra samples before it drops resolution.
export function engravingPlate({x,y,px,mode,detailed},coarse,limit,detail){
 if(!detailed||detail<=0||mode==='low'||mode==='balanced')return 0;
 if(coarse){
  if(mode==='auto'&&(detail<.285||px<1.49))return 0;
  return mode==='high'&&limit>=mobileSize?mobileSize:compactSize;
 }
 if(limit>=largeSize&&x*y>=2800000)return largeSize;
 return limit>=engravingSize?engravingSize:limit>=mobileSize?mobileSize:compactSize;
}
export function engrave(n=engravingSize){
 if(![compactSize,mobileSize,engravingSize,largeSize].includes(n))throw new RangeError('Unknown engraving size');
 const scale=n/engravingSize;
 const mask=n-1,plate=new Uint8ClampedArray(n*n*4).fill(128),r=rng(619270);
 const put=(x,y,ch,amount)=>{
  plate[(((y&mask)*n+(x&mask))<<2)+ch]+=amount;
 };
 // Deposit a tapered, antialiased stroke. Both the hue and the depth are
 // chosen later, on the surface, from the stone kind and the weather.
 function gouge(ch,x,y,direction,len,size,ink,bend){
  // Keep the nib at least a texel wide. A short plate needs fewer,
  // shorter groups of cuts instead of a downscaled full-size allocation.
  len*=scale;
  bend*=scale;
  const dx=cos(direction),dy=sin(direction);
  const w=Math.ceil(size*1.6);
  for(let i=0;i<len;i++){
   const t=i/len,sway=4*bend*t*(1-t);
   const px=x+dx*i-dy*sway,py=y+dy*i+dx*sway;
   const gain=Math.min(1,7*t,4*(1-t))*ink;
   for(let j=-w;j<=w;j++){
    const value=gain*(Math.max(0,1-Math.abs(j/size-.91))*.79-Math.max(0,1-Math.abs(j/size+.25)));
    if(!value)continue;
    const u=px-dy*j,v=py+dx*j;
    const a=Math.floor(u),b=Math.floor(v),s=u-a,h=v-b;
    put(a,b,ch,value*(1-s)*(1-h));put(a+1,b,ch,value*s*(1-h));
    put(a,b+1,ch,value*(1-s)*h);put(a+1,b+1,ch,value*s*h);
   }
  }
 }
 // A dressing hammer leaves groups of facets, a toothed chisel much
 // shorter fans of closely spaced divots in the softer limestone.
 for(let i=0;i<510*scale;i++){
  const ch=i<270*scale?0:3,angle=ch?r(-.93,-.22):r(-.45,.21);
  const x=r(0,n),y=r(0,n),pitch=r(3.9,7.9),count=r(2,9);
  for(let j=0;j<count;j++){
   const step=j*pitch;
   gouge(ch,x-step*sin(angle)+r(-3,4),y+step*cos(angle)+r(-1,1),
    angle+r(-.052,.052),ch?r(5,26):r(8,47),r(.94,2.65),r(28,97),r(-1,1));
  }
 }
 // Branching mineral seams with short, broken side spurs.
 for(let i=0;i<42*scale;i++){
  let x=r(0,n),y=r(0,n),a=r(-.83,.54);
  const count=r(3,16);
  for(let j=0;j<count;j++){
   const len=r(7,35),strength=r(.41,1)*Math.min(1,(count-j)*.29);
   a+=r(-.57,.57);
   gouge(1,x,y,a,len+3,r(1.45,3.85),strength*159,r(-1.5,1.6));
   if(r()<.46)gouge(1,x,y,a+r.pick([-1,1])*r(.43,1.6),r(7,29),1.37,strength*92,1.6);
   x+=cos(a)*len*scale;y+=sin(a)*len*scale;
  }
 }
 // Fine longitudinal checks and exposed fibres, grouped in bands.
 for(let i=0;i<342*scale;i++){
  const x=r(0,n),y=r(0,n),angle=PI*.5+r(-.041,.041),bend=r(-2.8,2.8);
  for(let j=0;j<7;j++)gouge(2,x+j*3.8,y+r(-41,57),angle,r(9,111),r(.75,1.76),r(18,93),bend);
 }
 // Join a few of the short checks into longer broken strokes. This
 // coarser stratum remains distinct through the tactical-view mip levels.
 for(let i=0;i<89*scale;i++){
  const ch=r.pick([0,3,0,2]),x=r(0,n),y=r(0,n);
  const a=ch===2?PI*.5+r(-.025,.025):ch===3?r(-.84,-.38):r(-.47,.16);
  const len=r(43,129),width=r(1.86,4.1),ink=r(22,54);
  gouge(ch,x,y,a,len,width,ink,r(-1.18,2.08));
  gouge(ch,x+.28*len*scale*cos(a)-5*sin(a),y+.28*len*scale*sin(a)+5*cos(a),a+.041,
   len*.63,width*.55,ink*.79,-.71);
 }
 // The large drawing has room for short groups of stippled quartz and
 // the return stroke on the other edge of a wire. Avoid changing the
 // frequency of the larger marks as the panel expands.
 if(n===largeSize)for(let i=0;i<2900;i++){
  const x=r(0,n),y=r(0,n),type=r.pick([0,1,2,3]);
  const theta=type===2?PI*.5+r(-.021,.021):r(-.72,.197);
  const count=r(2,6),pitch=r(2.3,4.8);
  for(let j=0;j<count;j++){
   const s=j*pitch,a=x-s*sin(theta),b=y+s*cos(theta);
   gouge(type,a+r(-4,4),b,theta,r(1.8,7),r(.7,1.32),r(26,86),r(-.4,.4));
  }
 }
 return new Uint8Array(plate.buffer);
}
