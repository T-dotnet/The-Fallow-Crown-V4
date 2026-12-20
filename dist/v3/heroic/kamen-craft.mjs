// Hammered brass over indigo basalt. A layer of red bole shows between
// the engraved surfaces and the much cooler, freshly broken stone.
import {Forge,PI,TAU,sin,cos,shift,add,sub,mul,lerp,unit,cross,front,tint,
 METAL,GLAZE,STEEL,ENAMEL,GLOW} from '../../shrine/forge.mjs';

export const sides=[-1,1],iron='273146',basalt='222a41',obsidian='11162b',slate='505c75',
 ash='808aa3',edge='aab1ba',ink='0b0c1b',brass='a15921',gold='e3a331',leaf='ffda75',
 bone='fff3c1',bole='6f261e',red='a11e20',lapis='123373',peacock='147780',turquoise='5bf8eb',
 coal='a82510',flame='fe691d',sun='ffca41',spark='fffec3';
export const circle=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*TAU/n,i));
export const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
export const polar=(p,a,r,z=0)=>shift(p,r*sin(a),r*cos(a),z);
export function piece(parent,paint,name,at,draw){
 const m=new Forge();
 draw(m);
 const mesh=m.bake(parent,paint,at);
 mesh.name=name;
 return mesh;
}
export function ridge(m,outline,center,col,mat=STEEL,trim=gold,depth=.064,inset=.134){
 const inside=outline.map(p=>lerp(p,center,inset));
 const back=outline.map(p=>shift(p,0,0,-depth));
 m.join(back,outline,mat===METAL?brass:basalt,mat);
 m.join(outline,inside,i=>i%3?trim:tint(trim,.681),trim===gold||trim===leaf?METAL:mat);
 m.fan(inside,col,mat,center);
 m.fan(back.reverse(),tint(col,.47),mat);
}

export function halo(m,p,r,w,d,col=gold,mat=METAL,n=48){
 const at=(s,z)=>circle(n,a=>polar(p,a,s,z));
 const face=at(r,0),inside=at(r-w,0),back=at(r,-d),inner=at(r-w,-d);
 m.join(face,inside,col,mat);
 m.join(inside,inner,tint(col,.637),mat);
 m.join(inner,back,tint(col,.711),mat);
 m.join(back,face,tint(col,.827),mat);
}
export function rivet(m,p,r,c=leaf,n=6){
 m.fan(circle(n,a=>polar(p,a,r)),c,METAL,shift(p,0,0,.62*r));
}
export function jewel(m,p,w,h,c,mat=ENAMEL,n=8){
 const ring=(r,k)=>circle(n,a=>shift(p,w*r*sin(a),h*r*cos(a),k*w));
 const a=ring(1,0),b=ring(.813,.184),d=ring(.519,.411);
 m.join(a,b,i=>i<n/2?gold:leaf,METAL);
 m.join(b,d,i=>tint(c,i%3?.879:.612),mat);
 m.fan(d,c,mat,shift(p,-.091*w,.064*h,.479*w));
 m.tri(shift(p,-w*.461,h*.221,w*.438),shift(p,-w*.227,h*.439,w*.434),
  shift(p,-w*.128,h*.194,w*.492),spark,GLOW);
}

// A fluted lancet. Its raised keel catches sunlight along the full edge
// even on the silhouette. Used on the beard, the mantle and the aureole.
export function blade(m,a,b,w,h,col,mat=STEEL,lip=gold,sweep=0){
 const axis=unit(sub(b,a)),x=unit(cross(axis,front)),z=cross(x,axis);
 const row=(t,d)=>{
  const at=(u,v)=>add(lerp(a,b,t),add(mul(x,sweep*sin(t*PI)+w*u*d),mul(z,v*h*d)));
  return [at(-1,0),at(-.784,.28),at(-.132,1),at(.769,.324),at(1,0),at(.071,-.476)];
 };
 const A=row(.314,1),B=row(.628,.811);
 for(let i=0;i<6;i++){
  const j=(i+1)%6,cut=i===0||i===3;
  const c=cut?lip:tint(col,[1,.786,1.12,1,.736,.62][i]),k=cut&&lip===gold?METAL:mat;
  m.tri(a,A[i],A[j],c,k);
  m.quad(A[i],B[i],B[j],A[j],c,k);
  m.tri(B[i],b,B[j],c,k);
 }
}

// A fracture has a dark edge, the orange body of the vein, and a hot
// hairline. Width varies between the broken faces instead of staying
// constant across corners like an applied wire.
export function fissure(m,points,width=.041,hot=sun,pale=spark){
 const axis=i=>unit(cross(front,sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)])));
 const section=(p,i,k,z)=>{
  const r=i===0||i===points.length-1?.109:.881+.247*sin(i*8.367);
  return add(shift(p,0,0,z*width),mul(axis(i),width*r*k));
 };
 for(const [w,z,c,mat] of [[1.82,.012,ink,GLAZE],[1.179,.129,hot===turquoise?peacock:coal,GLOW],
  [.724,.219,hot,GLOW],[.251,.33,pale,GLOW]]){
  const at=(i,k)=>section(points[i],i,k*w,z);
  for(let i=1;i<points.length;i++)m.quad(at(i-1,-1),at(i-1,1),at(i,1),at(i,-1),c,mat);
 }
}

export function chain(m,a,b,sag,n,r){
 const point=t=>shift(lerp(a,b,t),0,-sag*4*t*(1-t),.174*sag*sin(t*PI));
 for(let i=0;i<n;i++){
  const p=point(i/n),q=point((i+1)/n),v=sub(q,p),axis=unit(v);
  const x=unit(cross(axis,front)),y=cross(x,axis);
  const w=i%2?add(mul(x,.32),mul(y,.947)):add(mul(x,.933),mul(y,-.357));
  const ring=path(9,t=>add(lerp(p,q,.5+.687*cos(t*TAU)),mul(w,r*sin(t*TAU))));
  m.tube(ring,r*.317,i%2?gold:leaf,METAL,4);
 }
}
