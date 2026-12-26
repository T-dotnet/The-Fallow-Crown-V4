// Lay the two transparent passes over the same survey. Each landing can
// have several flights. Clip adjacent flights to a common mitre so no
// square receives a double wash and no ribbon disappears into the stone.
const bearings=[[-1,0],[1,0],[0,-1],[0,1]];
export function direction(dx,dz){return dx?+(dx>0):2+ +(dz>0)}

function flight(b,a,next,{lantern,varda}){
 if(!next||!a.links.includes(next.id))return;
 const h=next.y-a.y;
 if(h<.22)return;
 const stair=b.stair?.(a.id,next.id);
 // Sizes come from each terrain builder. Offset the vertical stroke
 // slightly towards the low landing to clear the projecting metal lip.
 if(b.dungeon?.diorama){
  // Cut steps on dressed stone, a grassy slope on open ground.
  if(stair)return a.paved||next.paved?{n:3,start:.23,end:.5,lip:true}:{start:.16,end:.5,ramp:true};
  if(a.kind==='water')return {n:3,start:.239,end:.48,lip:true};
 }else if(lantern){
  if(b.ferries)return {n:h>.55?5:3,start:.14,end:.484};
  if(stair){
   if(b.ramps.some(([low,high])=>low===a.id&&high===next.id))
    return {start:.074,end:.48,ramp:true};
   return {n:Math.ceil(h/.183),start:.112,end:.48};
  }
  if(a.kind==='water')return {n:3,start:.239,end:.48};
 }else if(varda){
  if(stair)return {n:Math.ceil(h/.163),start:.014,end:.48};
  if(a.kind==='water')return {n:3,start:.22,end:.48};
 }else if(b.boss){
  if(b.winter&&h>.27&&next.kind!=='water')return {n:h>.5?4:3,start:.145,end:.48};
  if(!b.winter&&a.level)return {n:3,start:.142,end:.476};
 }else if(stair){
  const n=Math.max(3,Math.round(h/(b.winter?.148:.121)));
  return {n,start:Math.max(.018,.474-(n-1)*.522/n),end:.48};
 }
}

function landing(b,a,region){
 const sides=bearings.map(([dx,dz])=>a.edges.map(b.cell).find(t=>t.x===a.x+dx&&t.z===a.z+dz));
 const lifts=sides.map(t=>flight(b,a,t,region));
 const base=lifts.map(t=>t?.start??.5);
 const faces=[],tops=lifts.map((t,i)=>t?sides[i].y:a.y);
 const face=(x0,x1,z0,z1,y0,y1)=>faces.push([[x0,y0,z0],[x0,y1,z1],[x1,y1,z1],[x1,y0,z0]]);
 if(!b.id&&a.kind==='bridge'){
  // The Choir's raised drawbridge falls towards the south.
  tops[2]+=.232;tops[3]-=.232;
  face(-.5,.5,-.5,.5,tops[2],tops[3]);
 }else if(!b.id&&['stair','ramp'].includes(a.kind)){
  const rise=(a.kind==='stair'?.31:.235)*.202;
  tops[2]+=2*rise;tops[3]-=2*rise;
  for(let i=0;i<5;i++){
   const z=-.5+i*.2,y=a.y+(2-i)*rise;
   face(-.5,.5,z,z+.2,y,y);
   if(i<4)face(-.5,.5,z+.2,z+.2,y,y-rise);
  }
 }else{
  face(-base[0],base[1],-base[2],base[3],a.y,a.y);
  for(const [i,t] of lifts.entries()){
   if(!t)continue;
   const {start,end,n}=t,top=tops[i];
   const sign=i%2?1:-1,k=i<2?2:0;
   // At the inner edge of the flight its two sides meet the central
   // rectangle. Widen it out to the corners of the shared tile edge.
   function point(d,y,j){
    const across=(j?1:-1)*(base[k+j]+(.5-base[k+j])*(d-start)/(.5-start));
    return i<2?[sign*d,y,across]:[across,y,sign*d];
   }
   function strip(left,right,h0,h1){
    faces.push([point(left,h0,0),point(left,h0,1),point(right,h1,1),point(right,h1,0)]);
   }
   if(t.ramp)strip(start,end,a.y,top);
   else for(let j=0;j<n;j++){
    const d=start+(end-start)*j/(n-1);
    const y=a.y+(top-a.y)*j/n,next=a.y+(top-a.y)*(j+1)/n;
    if(!t.lip||j<n-1)strip(d,d,y,next);
    if(j<n-1)strip(d,start+(end-start)*(j+1)/(n-1),next,next);
   }
   strip(end,.5,top,top);
  }
 }
 return {a,faces,tops,sides:sides.map(t=>t?.id)};
}

export function paving(board,region){
 return new Map(board.cells.map(a=>[a.id,landing(board,a,region)]));
}
