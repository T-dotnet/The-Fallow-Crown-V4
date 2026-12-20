import {Forge,PI,TAU,arc,shift,sin,cos,lerp,tint,METAL,GLAZE,WOOD,ENAMEL,GLOW} from '../../shrine/forge.mjs';

export const gold='e5a645',pale='ffe091',bronze='925024',ink='112741',blue='154f80',teal='137171',red='a32216',oak='674329',sides=[-1,1];
export const at=(m,p,k,f,yaw=0,pitch=0,roll=0)=>{
 const b=new Forge();f(b);m.stamp(b,p,yaw,k,pitch,roll);
};
export const bar=(m,a,b,w,c=gold,tag=METAL,n=5)=>m.rod(a,b,w,w,c,tag,n,false);
export const row=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n,i));
export const cord=(m,a,b,bow,r,c=bronze)=>{
 const p=row(10,t=>shift(lerp(a,b,t),0,-4*bow*t*(1-t)));
 m.tube(p,r,c,WOOD,4);
};
export function diamond(m,p,w,h,c=red){
 const tips=[[0,h],[w,0],[0,-h],[-w,0]].map(([x,y])=>shift(p,x,y));
 for(let i=0;i<4;i++)m.tri(tips[i],tips[(i+1)%4],shift(p,0,0,w*.51),tint(c,[1.34,.9,.61,1.14][i]),ENAMEL);
}
export function flower(m,p,r,n=8,heart=red){
 const C=(k,a,d=0)=>shift(p,k*r*sin(a),k*r*cos(a),d*r);
 m.ring(p,.015*r,r,ink,ENAMEL,n*2,'xy');
 m.ring(C(0,0,.025),r*.906,r,gold,METAL,n*2,'xy');
 for(let i=0;i<n;i++){
  const a=i*TAU/n,b=PI*.72/n;
  const root=C(.19,a,.04),tip=C(.88,a,.04),mid=C(.57,a,.177);
  for(const s of sides){
   const edge=C(.505,a+s*b,.056);
   m.tri(root,edge,mid,s<0?gold:bronze,METAL);
   m.tri(tip,edge,mid,s<0?pale:gold,METAL);
  }
 }
 m.oval(C(0,0,.079),[r*.29,r*.29,r*.128],gold,METAL,n,3);
 m.oval(C(0,0,.174),[r*.193,r*.193,r*.116],heart,ENAMEL,n,3);
}

// A keeled pediment. The raised outline and counter-coloured underside
// are visible from the back and in the water, including the end returns.
export function gable(m,p,w,h,c=blue){
 const profile=[[0,1],[.12,.762],[.44,.616],[.69,.502],[.87,.351],[1,0]];
 const rim=(k,z)=>{
  const right=profile.map(([x,y])=>shift(p,k*w*x,k*h*y,z*w));
  return [...right.slice(1).reverse().map(q=>[2*p[0]-q[0],q[1],q[2]]),...right];
 };
 const back=rim(.99,-.246);
 m.fan(back,c,ENAMEL,shift(p,0,.25*h,-.246*w));
 let edge=back;
 for(const [k,z,colour,tag] of [[1.03,-.122,ink,GLAZE],[1.025,-.091,gold],[1,.041,bronze],[.951,.085,pale],[.873,.07,gold],[.791,.034,ink,ENAMEL],[.722,.065,gold]]){
  const next=rim(k,z);
  m.join(edge,next,colour,tag??METAL,false);edge=next;
 }
 m.fan(edge,c,ENAMEL,shift(p,0,.32*h,.031*w));
 m.quad(back[0],edge[0],edge.at(-1),back.at(-1),bronze,METAL);
 for(const side of sides){
  for(let i=0;i<3;i++){
   const a=shift(p,side*.238*w,.03*h,w*.101),b=shift(p,side*(.292+.139*i)*w,(.362-.098*i)*h,w*.112);
   const d=shift(p,side*(.27+.102*i)*w,(.096-.022*i)*h,w*.164);
   m.tri(a,b,d,i===0?pale:gold,METAL);
  }
 }
 flower(m,shift(p,0,h*.276,w*.09),Math.min(.24*h,.28*w),8,teal);
}

// Fold gilt sheet over the joints of an upright, unrotated lathe.
// Both feet of each fold sit on the actual polygon, even at the neck.
// The roof closes its underside, so no tube faces are buried in it.
export function gildRibs(m,rings,width,rise,shade,stride=1){
 const n=rings[0].length;
 for(let i=0;i<n;i+=stride){
  const a=i*TAU/n,c=shade(i),shadow=tint(c,.84);
  const dx=rise*sin(a),dz=rise*cos(a);
  let last;
  for(const row of rings){
   const p=row[i],l=row[(i+n-1)%n],r=row[(i+1)%n];
   const w=Math.min(.38,width/Math.hypot(p[0]-l[0],p[2]-l[2]));
   const next=[lerp(p,l,w),shift(p,dx,0,dz),lerp(p,r,w)];
   if(last){
    m.quad(last[0],last[1],next[1],next[0],c,METAL);
    m.quad(last[1],last[2],next[2],next[1],shadow,METAL);
   }else m.tri(next[2],next[1],next[0],shadow,METAL);
   last=next;
  }
  m.tri(...last,c,METAL);
 }
}

// Copper plates swell to an onion profile. The ribs follow the individual
// gores. An eight-pointed processional cross is soldered to the spike.
export function cupola(m,p,s,colour=teal,n=14,cross=true){
 const profile=[[0,.56],[.09,.77],[.182,.77],[.37,.94],[.671,1],[.962,.891],[1.24,.606],[1.451,.29],[1.779,.07]];
 const R=profile.map(([h,r])=>[h*s,r*s]);
 const rings=m.lathe(p,R,(j,i)=>j<2?j?gold:bronze:tint(colour,[.82,1,1.14,.91][i%4]),ENAMEL,n,0,.31);
 gildRibs(m,rings.slice(2),s*.022,s*.029,i=>i%3?gold:pale);
 m.lathe(p,[[1.65*s,.128*s],[1.755*s,.137*s],[1.892*s,.062*s],[2.43*s,.032*s]],gold,METAL,8);
 if(cross){
  for(const [y,w,d] of [[2.34,.14,0],[2.17,.264,0],[1.951,.144,.069]]){
   bar(m,shift(p,-s*w,s*(y+d)),shift(p,s*w,s*(y-d)),s*.036,pale);
  }
 }else{
  m.oval(shift(p,0,2.186*s),[.154*s,.284*s,.154*s],pale,METAL,8,4);
 }
}

export function pier(m,p,w,d,cap='9d9073'){
 const h=p[1]+.28;
 m.box(shift(p,0,-h*.5),[w*.94,h,d*.92],'384152');
 for(const [y,g,s,c,tag] of [[-.27,.125,.978,ink,GLAZE],[-.186,.042,1,gold,METAL],[-.082,.159,1.043,cap,0]]){
  m.box(shift(p,0,y),[w*s,g,d*s],c,tag);
 }
 for(const s of sides){
  m.box(shift(p,s*w*.42,-h*.53,d*.459),[w*.082,h*.684,.066],'635346');
  m.box(shift(p,s*w*.42,-.297,d*.461),[w*.113,.077,.095],bronze,METAL);
 }
}
export function boards(m,p,w,d,n=7){
 for(let i=0;i<n;i++){
  const q=shift(p,w*((i+.5)/n-.5),-.052);
  m.box(q,[w/n-.01,.105,d],['6b3e22','8c5830','875133','73432a'][i%4],WOOD);
  for(const s of sides)m.box(shift(q,0,.057,s*d*.378),[.037,.016,.037],gold,METAL,.24);
 }
 for(const s of sides){
  m.box(shift(p,0,-.153,s*d*.39),[w,.114,.118],oak,WOOD);
  for(const t of sides){
   const q=shift(p,t*w*.414,0,s*d*.39);
   m.rod(shift(q,0,-q[1]-.16),shift(q,0,.063),.092,.078,oak,WOOD);
   m.rod(shift(q,0,.064),shift(q,0,.103),.089,.066,gold,METAL);
  }
 }
}
export function lamp(m,p,s=1,c=red){
 const P=(y,r)=>[s*y,s*r];
 m.lathe(p,[P(-.12,.026),P(-.036,.084),P(0,.076),P(.077,.16),P(.109,.169),P(.135,.115)],
  j=>[gold,bronze,c,pale,gold][j],METAL,10);
 m.lathe(p,[P(.106,.098),P(.157,.118),P(.26,.061),P(.286,.045)],'ff9d35',GLOW,10);
 for(let i=0;i<5;i++){
  const a=i*TAU/5;
  bar(m,arc(p,a,s*.151,s*.09),arc(p,a,s*.08,s*.263),.011*s,gold);
 }
 m.rod(shift(p,0,s*.188),shift(p,.033*s,.382*s),.051*s,0,'ffe597',GLOW,7);
}
export function pendant(m,c=teal){
 for(let i=0;i<3;i++)bar(m,[0,0,0],arc([0,-.56,0],TAU*i/3,.147),.009,pale);
 lamp(m,[0,-.653,0],1,c);
}
export const sway=phase=>(mesh,t,still)=>{
 const a=still?0:.096*sin(1.452*t+phase)+.023*sin(.671*t+.3);
 mesh.rotation.set(.53*a,.35*a,a);
};
