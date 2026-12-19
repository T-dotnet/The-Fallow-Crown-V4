import {shift,zero,sin,cos,lerp,blend,WOOD,FOAM,METAL,brass,gold} from '../shrine/forge.mjs';
import {local,oak,cord,lantern} from '../shrine/road-craft.mjs';


// Broken lines on the water follow the silhouette of the walk, catching
// the advancing tide. They sit on the same moving datum as the reflection.
function ripples(ctx){
 const {art,board,r,k,make,updates}=ctx;
 const storm=['salvage','hospice','dye'].includes(board.id);
 const edge=make('River margins',zero,m=>{
  for(const tile of board.cells){
   if(tile.kind==='water')continue;
   for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
    const adj=board.cell(board.near(tile.id,dx,dz));
    if(adj&&adj.kind!=='water')continue;
    const P=local([tile.x,0,tile.z],Math.atan2(dx,dz));
    for(let i=0;i<(storm?6:3);i++){
     const x=r(-.56,.34),w=r(.11,.461),z=r(.559,storm?1.216:.864);
     const y=r(.006,.027),thick=r(.01,storm?.054:.029);
     const c=i%3?blend(k.shoal,'d2eae2',r(.36,.79)):k.leaf;
     m.quad(P(x,y,z),P(x+w*.514,y+.007,z+thick),P(x+w,y,z+r(-.031,.034)),P(x+w*.622,y,z-thick*.23),c,FOAM);
    }
   }
  }
 },art.hidden);
 updates.push((time,s,v,still)=>{
  edge.position.y=art.u.sea.value;
  edge.position.x=still?0:.037*sin(1.991*time);
  edge.position.z=still?0:.042*cos(1.712*time);
 });
}

function quays(ctx){
 const {board,r,k,base:m}=ctx;
 const piers={
  feast:[[-6.33,1.48,-4.871,2.44],[6.663,-.324,6.276,1.241]],
  witness:[[-1.491,3.262,1.443,3.251]],
  hospice:[[-6.13,2.75,-3.708,4.516],[3.678,5.414,6.151,5.011]],
  dye:[[-5.088,4.584,-3.747,4.588],[2.739,4.795,4.521,4.88]],
  salvage:[[-5.211,2.666,-3.078,3.42],[3.273,3.879,5.475,3.394],[6.222,-2.477,6.312,1.238]],
  toll:[[-3.819,3.19,-2.21,3.222],[2.111,3.214,3.354,3.164],[-6.179,-.884,-6.129,2.381]],
  courier:[[-1.463,.243,1.291,.244]]
 }[board.id];
 if(!piers)return;
 for(const [x,z,u,v] of piers){
  const n=Math.max(1,Math.round(Math.hypot(x-u,z-v)/1.28));
  let prev;
  for(let j=0;j<=n;j++){
   const p=lerp([x,0,z],[u,0,v],j/n);
   const h=r(.416,.747),q=shift(p,0,h);
   m.rod(shift(p,0,-.218),q,.086,.079,r.pick(oak),WOOD,7);
   for(let a=1;a<4;a++){
    const y=-a*.034;
    m.rod(shift(q,0,y),shift(q,0,y+.026),.093,.094,a===2?gold:brass,METAL,7,false);
   }
   m.rod(q,shift(q,0,.045),.082,.046,gold,METAL,7);
   if(j===0&&board.id!=='courier')lantern(m,shift(q,0,.034),.474,true,k.lacquer);
   const tie=shift(q,0,-.128);
   if(prev)cord(m,prev,tie,.017,.126);
   prev=tie;
  }
 }
}

export function banks(ctx){
 quays(ctx);
 ripples(ctx);
}
