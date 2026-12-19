// Castings, cut stone and the rush of water at the foot of the four works.
import {PI,TAU,sin,cos,arc,shift,zero,lerp,tint,blend,METAL,GLAZE,GLOW,
 brass,gold,gilt,ink,ivory} from '../shrine/forge.mjs';
import {ray,strut,stamp,local} from '../shrine/road-craft.mjs';

export function rim(m,p,lo,hi,d,c=gold,n=24,mat=METAL){
 const band=(r,z)=>Array.from({length:n},(_,i)=>ray(p,r,i*TAU/n,z));
 const a=band(lo,-d),b=band(hi,-d),f=band(hi,0),g=band(lo,0);
 m.join(a,b,tint(c,.67),mat);m.join(b,f,tint(c,.81),mat);
 m.join(f,g,c,mat);m.join(g,a,tint(c,.62),mat);
}
export function sheave(m,p,size,iron='764329',spokes=8){
 stamp(m,p,0,size,t=>{
  rim(t,zero,.787,1,.186,iron,spokes*3);
  for(const d of [.798,.957])t.ring([0,0,.012],d,d+.038,gilt,METAL,spokes*3,'xy');
  for(let j=0;j<spokes;j++){
   const a=j*TAU/spokes,at=(u,r,z=0)=>ray(zero,r,a+u,z);
   strut(t,at(0,.071,-.074),at(0,.836,-.074),.048,gold,METAL,5);
   t.tri(at(0,.412),at(-.19,.802),at(.19,.802),iron,GLAZE);
   t.rod(at(0,.867),at(0,.867,.063),.064,.042,gilt,METAL,6);
  }
  t.rod([0,0,-.239],[0,0,.059],.186,.211,brass,METAL,12);
  t.rod([0,0,.057],[0,0,.134],.173,.114,gilt,METAL,8);
 });
}

// A six-sided prism with a split crown. Each face carries a sliver of
// reflected colour along the same edge, even on tiny pieces of scree.
export function shard(m,p,h,w,colors,bend=0,angle=0){
 const pt=(i,t,r)=>shift(p,bend*t+w*r*sin(i*PI/3+angle),h*t,w*r*cos(i*PI/3+angle));
 const tip=pt(0,1,0);
 for(let i=0;i<6;i++){
  const base=pt(i,0,.78),other=pt(i+1,0,.78),top=pt(i,.661+.088*sin(i*PI/3),1);
  const side=pt(i+1,.661+.088*sin((i+1)*PI/3),1),c=colors[i%colors.length];
  m.quad(base,other,side,top,c,GLAZE);
  m.tri(top,side,tip,blend(c,ivory,.27),GLAZE);
  m.tri(shift(top,.001,.001,.002),shift(lerp(top,side,.177),0,0,.003),
   shift(lerp(top,base,.857),0,0,.002),blend(c,ivory,.68),GLAZE);
 }
}
export function firepot(m,p,k,tone='b01716'){
 stamp(m,p,0,k,t=>{
  t.lathe(zero,[[0,.263],[.044,.273],[.103,.119],[.36,.101],[.492,.238],[.57,.288],[.623,.283]],
   j=>j===2?ink:j===4?tone:gold,METAL,10);
  t.lathe(zero,[[.611,.217],[.691,.182],[.95,.044],[1.11,.004]],
   j=>j?'ffcf54':'ff7621',GLOW,8,0,0,(q,a,i,j)=>shift(q,.081*sin(j*2.15),.052*cos(i*4+j)));
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   t.rod(arc(zero,a,.241,.559),arc(zero,a,.263,.837),.05,0,gilt,METAL,5);
  }
 });
}

// The visible fringes belong to the moving tidal datum, not the stairs.
export function banks(ctx){
 const {board:b,r,k,art,updates}=ctx;
 const foam=ctx.make('Lines of the tide',zero,m=>{
  for(const t of b.cells){
   if(t.kind==='water'||t.kind==='bridge')continue;
   for(const [x,z] of [[0,1],[-1,0],[0,-1],[1,0]]){
    const next=b.cell(b.near(t.id,x,z));
    if(next&&next.kind!=='water'&&next.kind!=='bridge')continue;
    const P=local([t.x,0,t.z],Math.atan2(x,z));
    for(let i=0;i<4;i++){
     const u=r(-.478,.26),d=.536+.078*i,len=r(.116,.406),w=r(.009,.041);
     m.tri(P(u,.008,d),P(u+.23*len,.014,d+w),P(u+len,.007,d+.024),
      blend(i%2?ivory:k.leaf,k.shoal,r(.26,.84)),GLAZE);
    }
   }
  }
 });
 updates.push(t=>{foam.position.y=art.u.sea.value+.008+.007*sin(t*1.711)});
}
