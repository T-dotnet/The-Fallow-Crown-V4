// Goldwork on a pleated surface. Cut each convex embroidered piece at the
// exact edges of the triangles beneath it. Interpolating on the original
// mathematical cloth curve instead would sink a straight thread through a
// sharp pleat. The cut is done once when the garment is sewn.
import {METAL} from './forge.mjs';

function clip(poly,distance){
 if(!poly.length)return poly;
 const result=[];
 let a=poly.at(-1),d=distance(a);
 for(const b of poly){
  const k=distance(b);
  if(d*k<0){
   const f=d/(d-k);
   result.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);
  }
  if(k>=0)result.push(b);
  a=b;d=k;
 }
 return result;
}
const xs=p=>p[0],ys=p=>p[1];
export function embroidery(m,cols,rows,point){
 const map=Array.from({length:cols+1},(_,x)=>Array.from({length:rows+1},(_,y)=>point(x/cols,y/rows)));
 return function sew(polygon,color,depth=.0016,tag=METAL){
  const outline=polygon.map(([x,y])=>[x*cols,y*rows]);
  const x0=Math.max(0,Math.floor(Math.min(...outline.map(xs))));
  const x1=Math.min(cols,Math.ceil(Math.max(...outline.map(xs))));
  for(let i=x0;i<x1;i++){
   const strip=clip(clip(outline,p=>p[0]-i),p=>i+1-p[0]);
   const y0=Math.max(0,Math.floor(Math.min(...strip.map(ys))));
   const y1=Math.min(rows,Math.ceil(Math.max(...strip.map(ys))));
   for(let j=y0;j<y1;j++){
    const cell=clip(clip(strip,p=>p[1]-j),p=>j+1-p[1]);
    if(cell.length<3)continue;
    const a=map[i][j],b=map[i+1][j],c=map[i+1][j+1],d=map[i][j+1];
    // Match Forge.quad's diagonal from top left to bottom right.
    for(const side of [-1,1]){
     const part=clip(cell,p=>side*((p[0]-i)-(p[1]-j)));
     if(part.length<3)continue;
     const placed=part.map(([x,y])=>{
      const u=x-i,v=y-j,high=Math.max(u,v),low=Math.min(u,v),e=side>0?b:d;
      return a.map((q,k)=>(1-high)*q+low*c[k]+(high-low)*e[k]-(k===2?depth:0));
     });
     for(let k=2;k<part.length;k++){
      const [x,y]=part[0],[s,t]=part[k-1],[u,v]=part[k];
      const area=(s-x)*(v-y)-(t-y)*(u-x);
      if(Math.abs(area)<1e-7)continue;
      m.tri(placed[0],placed[area>0?k-1:k],placed[area>0?k:k-1],color,tag);
     }
    }
   }
  }
 };
}

// Turn an open stroke or a closed outline into joined ribbons before
// cutting it against the weave. Limit mitres on the lightning's tight
// corners so no thread shoots out across the neighbouring panel.
export function satin(sew,points,r,color,depth=.0016,tag=METAL){
 const nearly=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8;
 const closed=nearly(points[0],points.at(-1)),n=points.length-(closed?1:0);
 const normals=points.slice(1).map(([x,y],i)=>{
  const u=x-points[i][0],v=y-points[i][1],l=Math.hypot(u,v)||1;
  return [-v/l,u/l];
 });
 const pair=points.slice(0,n).map(([x,y],i)=>{
  const a=normals[i-1]??(closed?normals.at(-1):normals[0]);
  const b=normals[i]??a;
  const k=r/Math.max(.5,1+a[0]*b[0]+a[1]*b[1]);
  const dx=k*(a[0]+b[0]),dy=k*(a[1]+b[1]);
  return [[x-dx,y-dy],[x+dx,y+dy]];
 });
 for(let i=0;i<normals.length;i++){
  const a=pair[i],b=pair[(i+1)%n];
  sew([a[0],b[0],b[1],a[1]],color,depth,tag);
 }
}
