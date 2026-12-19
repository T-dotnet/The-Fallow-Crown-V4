// Metalwork repeated at three scales, from the Keeper's signet to the
// working teeth of the weir. The front of every casting is positive Z.
import {Forge,PI,TAU,cos,sin,zero,shift,arc,lerp,tint,blend,
 METAL,ENAMEL,STEEL,GLOW} from '../shrine/forge.mjs';
import {ray} from '../shrine/road-craft.mjs';
import {both,ear,wheel,grain,leaf,saffron,bronze,row} from '../shrine/foreshore-granary-relief.mjs';
export {both,ear,wheel,grain,leaf,saffron,bronze,row,ray};

export const night='10142a',lapis='193974',iron='34465a',edge='9fc1cf',verdigris='237375',
 brass='c37931',pale='fff2c2',garnet='bb2223',fire='ff9b28',ice='76effc';

export function cast(parent,paint,name,work,p=zero){
 const m=new Forge();
 work(m);
 const mesh=m.bake(parent,paint,p);
 mesh.name=name;
 return mesh;
}

// Bevelled relief with cut sides and a back. Used for timbers, steel straps
// and enamel plaques. The wall follows the outline of the casting.
export function relief(m,path,centre,col=lapis,mat=ENAMEL,depth=.054,trim=saffron,inset=.87){
 const back=path.map(q=>shift(q,0,0,-depth));
 const face=path.map(q=>lerp(q,centre,1-inset));
 m.join(back,path,mat===STEEL?night:bronze,mat);
 m.join(path,face,i=>i%3?trim:blend(trim,pale,.45),METAL);
 m.fan(face,col,mat,centre);
 m.fan(back.reverse(),tint(col,.56),mat);
}

export function stone(m,p,w,h,c=garnet,mat=ENAMEL,n=8){
 const ring=(t,z)=>Array.from({length:n},(_,i)=>shift(p,w*t*sin(i*TAU/n),h*t*cos(i*TAU/n),z*w));
 const a=ring(1,0),b=ring(.763,.176);
 m.join(a,b,i=>i<n/2?saffron:leaf,METAL);
 m.fan(b,tint(c,.92),mat,shift(p,-w*.18,h*.16,w*.49));
 m.tri(shift(p,-w*.32,h*.398,w*.377),shift(p,-w*.49,h*.07,w*.278),shift(p,0,h*.279,w*.431),pale,GLOW);
}
export function bolt(m,p,r=.044,metal=leaf){
 const rim=Array.from({length:6},(_,j)=>ray(p,r,j*PI/3));
 m.fan(rim,metal,METAL,shift(p,0,0,r*.68));
}

// A cutout annulus, with two real shoulders. The open centre allows
// counterweights, water and the sky to pass behind the wheel.
export function rim(m,p,r,w,d,col=saffron,n=36,mat=METAL){
 const ring=(u,z)=>Array.from({length:n},(_,i)=>ray(p,u,i*TAU/n,z));
 const outer=ring(r,0),inner=ring(r-w,0),a=ring(r,-d),b=ring(r-w,-d);
 m.join(outer,inner,col,mat);
 m.join(a,outer,tint(col,.58),mat);
 m.join(inner,b,tint(col,.67),mat);
 m.join(b,a,tint(col,.5),mat);
}

export function wheelwork(m,p,r,count=14,inlay=lapis){
 const at=(x,a,z=0)=>ray(p,x*r,a,z*r),centre=z=>shift(p,0,0,z*r);
 const n=Math.max(24,count*2);
 rim(m,p,r,.209*r,.19*r,iron,n,STEEL);
 for(const [a,b,d,c] of [[.943,.981,.02,saffron],[.828,.942,.015,inlay],[.789,.831,.019,leaf]]){
  m.ring(centre(d),r*a,r*b,c,c===inlay?ENAMEL:METAL,n,'xy');
 }
 for(let i=0;i<count;i++){
  const a=i*TAU/count,h=PI/count;
  const tooth=[at(.984,a-h*.647,-.013),at(1.101,a-h*.449,-.013),
   at(1.101,a+h*.449,-.013),at(.984,a+h*.647,-.013)];
  m.panel(tooth,i%3?brass:saffron,METAL,.148*r,bronze);
  m.quad(at(1.063,a-h*.47,-.008),at(1.109,a-h*.45,-.008),at(1.109,a+h*.45,-.008),
   at(1.063,a+h*.47,-.008),leaf,METAL);
  bolt(m,at(.885,a,.021),.041*r,i%3?brass:leaf);
  if(i%2)continue;
  const spar=[at(.151,a-h),at(.502,a-h*.269),at(.816,a-h*.627),at(.816,a+h*.627),
   at(.502,a+h*.269),at(.151,a+h)];
  relief(m,spar,at(.447,a,.061),i%4?iron:bronze,STEEL,.11*r,saffron,.8);
  m.tri(at(.208,a,.052),at(.725,a-h*.23,.044),at(.739,a+h*.23,.044),leaf,METAL);
 }
 wheel(m,centre(.071),r*.238,r*.29,bronze,METAL,16);
 m.ring(centre(.087),r*.18,r*.225,saffron,METAL,16,'xy');
 stone(m,centre(.082),r*.173,r*.173,inlay);
}

// A tapered folded plate. Glancing highlights run the full length of
// either cutting edge. The ridge carries a wheat ear on the longer vanes.
export function blade(m,a,b,w,sweep=0,field=iron,grainHead=true){
 const x=b[0]-a[0],y=b[1]-a[1],length=Math.hypot(x,y);
 const P=(t,u,d=0)=>{
  const v=(u*w+sweep*sin(t*PI))/length;
  return shift(lerp(a,b,t),-v*y,v*x,d*w);
 };
 const rows=[[0,.387],[.17,.601],[.36,1],[.542,.965],[.812,.607],[.94,.307],[1,.015]];
 const sections=rows.map(([t,h])=>[
  P(t,-h,-.025),P(t,-h*.774,.148*h),P(t,0,.41*h),P(t,h*.733,.169*h),
  P(t,h,-.025),P(t,0,-.287*h)
 ]);
 for(let i=1;i<sections.length;i++){
  const A=sections[i-1],B=sections[i];
  for(let j=0;j<6;j++){
   const q=(j+1)%6;
   const col=[leaf,field,tint(field,1.44),brass,iron,night][j];
   m.quad(A[j],A[q],B[q],B[j],col,j===0||j===3?METAL:STEEL);
  }
 }
 if(grainHead)ear(m,P(.34,0,.436),P(.868,0,.413),.77,4,leaf);
 m.tri(P(.741,-.104,.294),P(.981,0,.09),P(.747,.104,.298),pale,METAL);
}

export function lantern(m,p,r){
 const ring=(y,w)=>[r*y,r*w];
 m.lathe(p,[ring(-1.434,.16),ring(-1,.752),ring(-.819,.937),ring(-.76,.75),
  ring(.762,.75),ring(.819,.937),ring(1,.752),ring(1.301,.306),ring(1.612,.053)],
  j=>j===3?fire:j%2?leaf:brass,METAL,8);
 m.lathe(p,[ring(-.8,.828),ring(.046,.931),ring(.801,.829)],
  (j,i)=>i%2?fire:'ffdf71',GLOW,8,0,0,null,false);
 for(let i=0;i<8;i++){
  const q=(k,w)=>arc(p,i*PI/4,w*r,k*r);
  m.tube([q(-.823,.883),q(0,.943),q(.822,.886)],.071*r,bronze,METAL,4);
 }
}

// Open links alternate in depth. Their centres are left transparent even
// on a phone, where a solid stripe would read as a pillar.
export function links(m,a,b,w,n){
 for(let j=0;j<n;j++){
  const p=lerp(a,b,j/n),q=lerp(a,b,(j+1)/n);
  const line=row(8,t=>{
   const angle=t*TAU,u=w*sin(angle),v=.5+.617*cos(angle);
   return shift(lerp(p,q,v),j%2?u:u*.441,0,j%2?0:u);
  });
  m.tube(line,.287*w,j%2?brass:edge,j%2?METAL:STEEL,4);
 }
}
