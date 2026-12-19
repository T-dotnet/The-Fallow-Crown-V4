// Glassfen's shoreline is 12 samples per square. Keep its red channel for
// the stone contact test. Pack the two quadratures of the local currents
// and a much wider depth contour in the unused channels of that same read.
import * as T from '../../shrine/vendor/three.module.min.js';
import {smooth,clamp} from '../../shrine/forge.mjs';
import {willowSeat} from '../../v2/glassfen/grove.mjs';
import {weirs} from '../../v2/glassfen/tidal-falls.mjs';

// Little backwaters form downstream of the lantern stair, the octagonal
// willow well, the foot of the west stair and the ends of the log bridge.
const pools=[
 [-5.36,-.06,1.41,-1],[-4.76,3.72,1.19,1],[-3.18,4.67,1.22,-1],
 [-2.04,3.23,1.09,1],[2.19,3.33,1.31,-1],[5.43,3.92,1.14,1],
 [5.71,.28,1.26,-1],[-1.55,.51,.91,1],
 ...weirs.filter(row=>row[3]<0).map(([x,,,,z],i)=>[x,z+.21,.825,i===1?-1:1])
];

export function currents(map){
 const {data,width:w,height:h}=map.image,n=w*h;
 const rgba=new Uint8Array(n*4),depth=new Float32Array(n);
 const sine=new Float32Array(n),cosine=new Float32Array(n);
 // Walk out from the measured banks. Two chamfer passes with diagonal
 // neighbours round the shoals without scanning every cell for each pixel.
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
  const dx=(x+.5)/12-8-willowSeat[0]+.049,dz=(y+.5)/12-6-willowSeat[2]-.013;
  const well=Math.max(Math.abs(dx),Math.abs(dz),.7071*(Math.abs(dx)+Math.abs(dz)))-.478;
  const edge=Math.max(data[i],Math.round(255*clamp(1-well/.75)));
  rgba[4*i]=edge;
  depth[i]=edge>0?(1-edge/255)*9:28;
 }
 for(const d of [1,-1]){
  for(let y=d>0?1:h-2;y>0&&y<h-1;y+=d)for(let x=d>0?1:w-2;x>0&&x<w-1;x+=d){
   const i=y*w+x,j=i-d*w;
   depth[i]=Math.min(depth[i],depth[i-d]+1,depth[j]+1,Math.min(depth[j-1],depth[j+1])+1.4142);
  }
 }
 for(const [cx,cz,r,spin] of pools){
  const x0=(cx+8)*12-.5,y0=(cz+6)*12-.5,reach=12*r;
  for(let j=Math.max(0,Math.floor(y0-reach));j<Math.min(h,y0+reach);j++){
   for(let i=Math.max(0,Math.floor(x0-reach));i<Math.min(w,x0+reach);i++){
    const x=(i-x0)/reach,y=(j-y0)/reach,d=Math.sqrt(x*x+y*y);
    if(d>=1)continue;
    const weight=smooth(0,.18,d)*smooth(1,.5,d);
    const phase=2*spin*Math.atan2(y,x)+d*11.7+cx;
    const index=j*w+i;
    sine[index]+=weight*Math.sin(phase);
    cosine[index]+=weight*Math.cos(phase);
   }
  }
 }
 for(let i=0;i<n;i++){
  const row=Math.floor(i/w),taper=smooth(0,9,Math.min(row,h-1-row));
  rgba[4*i+1]=Math.round(128+clamp(sine[i],-1,1)*127);
  rgba[4*i+2]=Math.round(128+clamp(cosine[i],-1,1)*127);
  rgba[4*i+3]=Math.round(255*taper*smooth(24,.6,depth[i]));
 }
 const field=new T.DataTexture(rgba,w,h,T.RGBAFormat);
 field.minFilter=field.magFilter=T.LinearFilter;
 field.name='Glassfen · banks, eddies and shoals';
 field.needsUpdate=true;
 return field;
}
