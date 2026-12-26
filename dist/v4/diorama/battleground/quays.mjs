// Only the outer, vertical faces of solid landings receive new masonry.
// A neighbour of any kind owns its entire square, even when submerged.
import {Forge,PI,cos,sin,shift,blend,tint,gold,brass,METAL,STONE,WOOD,GLAZE} from '../../../shrine/forge.mjs';

function support(m,r,{stone,edge,shore,cloth},h,fine){
 const wood=shore==='wreck',cold=shore==='frost'||shore==='salt';
 const base=wood?'613922':stone,cap=wood?'be7d3d':blend(stone,edge,.64),mat=wood?WOOD:STONE;
 // A broken chamfer runs around the coping. The tapered console is made
 // from cross-sections, so both the lip and the foot cast real shadows.
 const ring=(y,w,d)=>[[-w,y,0],[-w,y,d*.56],[-w*.73,y,d],[w*.73,y,d],[w,y,d*.56],[w,y,0]];
 let prev;
 for(const [y,w,d,c] of [[0,.415,.085,cap],[-.028,.428,.117,edge],[-.091,.421,.117,cap],[-.122,.396,.07,base]]){
  const row=ring(y,w,d);
  if(prev)m.join(prev,row,c,mat);else m.fan(row,c,mat);
  prev=row;
 }
 m.fan(prev,tint(base,.51),mat);
 const foot=Math.min(h-.075,.608);
 for(const s of [-1,1]){
  const x=s*.31;
  const top=ring(-.109,.076,.10).map(v=>shift(v,x));
  const neck=ring(-.171,.063,.088).map(v=>shift(v,x));
  const toe=ring(-foot,.042,.042).map(v=>shift(v,x));
  m.join(top,neck,tint(cap,.89),mat);m.join(neck,toe,tint(base,.84),mat);
  m.fan(toe,tint(base,.64),mat);
  if(wood||fine)m.rod([x,-.056,.104],[x,-.056,.128],.029,.022,gold,METAL,6);
 }
 if(wood)return;
 if(cold){
  for(let i=0;i<6;i++){
   const x=r(-.27,.27);
   m.rod([x,-.085,.082],[x+.007,-r(.21,Math.min(h,.446)),.071],r(.019,.052),0,r.pick(['b3d7ef','e4f3fb','6cafd1']),GLAZE,5,false);
  }
 }else if(h>.635){
  // A fan of dressed voussoirs around a small blue-green spillway.
  const p=[0,-foot+.075,.046],n=7;
  const point=(i,w,z=0)=>shift(p,w*cos(i*PI/n),w*sin(i*PI/n),z);
  for(let i=0;i<n;i++){
   const a=i+.024,b=i+.976,w=i===3?.336:.302;
   const face=[point(a,.193),point(a,w),point(b,w),point(b,.193)];
   const q=face.map(v=>shift(v,0,0,i===3?.057:.038));
   m.join(face,q,tint(stone,.7),STONE);
   m.quad(...q,i===3?brass:blend(stone,cap,r(.15,.92)),i===3?METAL:STONE);
   m.tri(p,point(i,.196),point(i+1,.196),tint(cloth,.37),GLAZE);
  }
 }else{
  const points=[[0,-.078,.12],[.107,-.147,.07],[0,-.241,.066],[-.107,-.147,.07]];
  m.fan(points,brass,METAL,[0,-.142,.13]);
  m.rod([0,-.147,.113],[0,-.147,.135],.039,.028,cloth,GLAZE,6);
 }
}

export function dressQuays(m,r,profile,board,land,palette,fine){
 const [cx,cz]=profile.centre,[sx,sz]=profile.size;
 // Leave suspended platforms and the openwork bridges at Varda alone.
 if(profile.id==='stormlift'||profile.act===3)return;
 const candidates=[];
 for(const c of board.cells){
  if(c.y<.435||['water','court','bridge','beacon','boss','rune','bell'].includes(c.kind))continue;
  for(const [dx,dz] of [[0,1],[-1,0],[1,0],[0,-1]]){
   if(board.cells.some(o=>o.x===c.x+dx&&o.z===c.z+dz))continue;
   const x=c.x+dx*.501,z=c.z+dz*.501;
   const a=Math.abs(x-cx)-sx,b=Math.abs(z-cz)-sz;
   if(Math.max(a+.46,b+.46,a+b+profile.chamfer+.62)>=0)continue;
   if(land.busy?.(x+dx*.27,z+dz*.27,.065)||land.fire?.(x,z)[0]<.14)continue;
   if(c.y-land.height(x,z)<.33)continue;
   const rank=r()+.36*dz+.09*Math.abs(dx)-.4*(c.y>2);
   candidates.push({x,z,y:c.y,dir:Math.atan2(dx,dz),rank});
  }
 }
 // Cap cost on very broad maps and leave gaps between stretches of trim.
 const count=Math.min(fine?20:14,Math.ceil(candidates.length*.47));
 for(const {x,y,z,dir} of candidates.sort((a,b)=>b.rank-a.rank).slice(0,count)){
  const relief=new Forge();
  support(relief,r,palette,y-.11,fine);
  m.stamp(relief,[x,y-.11,z],dir);
 }
}
