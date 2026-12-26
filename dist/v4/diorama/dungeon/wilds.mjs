// The survey owns the centres and heights of the playing squares. Between
// them a single continuous mesh carries the soil down into the river.
// The turf, rocks and roots sample the same height function as the mesh.
import {TAU,PI,sin,cos,arc,shift,clamp,smooth,mix,blend,tint,unit,cross,sub,rng,zero,GLAZE,LEAF,CLOTH,WOOD,GLOW} from '../../../shrine/forge.mjs';
import {lily,rush} from '../../../shrine/road-craft.mjs';
import {drift,noise} from '../../../siege/fields/works.mjs';
import {path,sides} from './goldwork.mjs';

const palettes={
 bloom:{turf:['154339','3d713d','adc94a'],rock:['294345','545254','917963'],soil:'6b4437',bloom:['ffe3af','f24b53','ffe757']},
 swamp:{turf:['224637','457446','94a044'],rock:['233b40','3f4b47','777b54'],soil:'563b2c',bloom:['ffd0ae','e384af','ffc349']},
 forest:{turf:['244828','508437','a9b749'],rock:['303846','536067','917d61'],soil:'935c39',bloom:['fa5b31','ffc14c','cc8dff','fff6c1']},
 desert:{turf:['b75932','e19746','fed17a'],rock:['844031','b96532','e8a264'],soil:'c88341',bloom:['fff8b6','ffc452']},
 ship:{turf:['202944','415568','779293'],rock:['27263b','374058','56657a'],soil:'5f5e73',bloom:['cf565a','d4799c','ffa236']}
};
const hue=([lo,mid,hi],v)=>v<.5?blend(lo,mid,2*v):blend(mid,hi,v*2-1);
const corners=[[0,0],[1,0],[0,1],[1,1]];
const stamp=(x,z)=>x+32*z;
const natural=t=>t&&!t.paved&&t.kind!=='water'&&t.kind!=='bridge';
export function contour(b,look){
 const id=b.dungeon.diorama,pal=palettes[id],dunes=id==='desert',reef=id==='ship';
 const cells=new Map(),edges=[];
 for(const t of [...b.cells,...b.solids]){
  if(natural(t)&&!(look.zone?.(t)??look).deck){
   const o={t,green:look.zone?.(t)?.finish==='oasis'};
   cells.set(stamp(t.col,t.row),o);edges.push(t);
  }else if(t.paved)cells.set(stamp(t.col,t.row),{stone:t.y});
 }
 const [cx,cz]=[b.cells[0].col-b.cells[0].x,b.cells[0].row-b.cells[0].z];
 const here=(x,z)=>cells.get(stamp(Math.round(x+cx),Math.round(z+cz)));
 // Warp the shore and the crests, but leave a clear footprint below each
 // figure. Two nearby rises blend into a hill instead of two separate ramps.
 function surface(x,z){
  const u=x+cx,v=z+cz,dx=u-Math.round(u),dz=v-Math.round(v);
  const lip=smooth(.214,.543,Math.hypot(dx,dz)),jag=reef?.297:dunes?.15:.249;
  const X=u+lip*jag*(drift(x*1.25,z*1.25)-.5),Z=v+lip*jag*(drift(43+x*1.25,z*1.25)-.5);
  const i=Math.floor(X),j=Math.floor(Z),width=dunes?.418:reef?.261:.324;
  const a=smooth(.5-width,.5+width,X-i),b=smooth(.5-width,.5+width,Z-j);
  let y=0,cover=0,paved=0,oasis=0;
  for(const [di,dj] of corners){
   const cell=cells.get(stamp(i+di,j+dj));
   if(!cell)continue;
   const w=(di?a:1-a)*(dj?b:1-b);
   if(cell.stone){paved+=w;continue}
   cover+=w;y+=w*cell.t.y;
   if(cell.green)oasis+=w;
  }
  if(cover<.001)return {y:-.187,cover:0,green:0};
  y/=cover;
  const green=oasis/cover;
  const broad=drift(x*1.521+2,z*1.521),grit=noise(x*6,z*6);
  const coarse=reef?.22:dunes?.133:.176;
  const roll=(broad-.389)*coarse+(grit-.5)*coarse*.34;
  const ripple=sin(x*15.1+z*9.3+2.6*sin(z*2.7)+3.3*broad);
  y+=lip*(roll+(dunes?.026*ripple:.008));
  // Low shoals run out into the shallows. High banks break more sharply.
  const coast=cover+paved,lift=smooth(.04,y>1?.543:.814,coast);
  const ledge=here(x,z)?.stone;
  y=mix(-.196,y,lift);
  if(paved>.001)y=mix(y,-.16,smooth(.359,.696,paved));
  if(ledge)y=Math.min(ledge-.052,y);
  return {y,cover,green};
 }
 const at=(x,z)=>surface(x,z).y;
 const point=(x,z,off=0)=>[x,at(x,z)+off,z];
 return {here,at,point,surface,edges,pal,dunes,reef,id};
}
function ground(m,land,b){
 const {dunes,reef,pal,surface}=land;
 const n=10,w=(b.width+1)*n,h=(b.height+1)*n;
 const x0=b.cells[0].x-b.cells[0].col-1,z0=b.cells[0].z-b.cells[0].row-1;
 const grid=Array.from({length:h+1},(_,j)=>Array.from({length:w+1},(_,i)=>{
  const x=x0+i/n,z=z0+j/n,{y,cover,green}=surface(x,z);
  return {p:[x,y,z],cover,green};
 }));
 const vertex=(i,j)=>grid[clamp(j,0,h)][clamp(i,0,w)];
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  const t=grid[j][i],p=t.p,[x,y,z]=p;
  const across=sub(vertex(i+1,j).p,vertex(i-1,j).p),down=sub(vertex(i,j+1).p,vertex(i,j-1).p);
  const N=unit(cross(down,across));
  const shade=drift(x*1.83,z*1.83),fleck=noise(6*x,6*z);
  const stone=clamp(smooth(.808,.461,N[1])+.541*(1-smooth(.002,.364,y)));
  const material=hue(pal.rock,clamp(.65*shade+.29*fleck));
  let tone=hue(pal.turf,clamp(.151+.65*shade+.179*fleck));
  if(dunes&&t.green>0)tone=blend(tone,hue(palettes.forest.turf,shade),smooth(.19,.835,t.green));
  const path=drift(1.7+x*.828,3+z*1.117);
  tone=blend(tone,pal.soil,.823*smooth(.527,.779,path));
  t.color=tint(blend(tone,material,stone),.8+.339*fleck);
  t.normal=N;t.uv=[46+(dunes?t.green:0),reef?1:stone];
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=grid[j][i],b=grid[j+1][i],c=grid[j+1][i+1],d=grid[j][i+1];
  if(Math.max(a.cover,b.cover,c.cover,d.cover)<.045)continue;
  const quad=(i+j)%2?[a,b,c,a,c,d]:[b,c,d,b,d,a];
  for(const t of quad)m.v(t.p,t.normal,t.color,GLAZE,t.uv);
 }
}

// Broken strata, with smaller weathered layers following the same outline.
export function outcrop(m,r,p,w,d,h,pal,{moss=false,sand=false}={}){
 const count=8,a=r(0,.71),tip=r(-.254,.251);
 const rim=path(count-1,u=>{
  const angle=a+u*(count-1)/count*TAU+r(-.132,.132);
  return [w*cos(angle)*r(.76,1.08),r(-.094,.081)*h,d*sin(angle)*r(.76,1.08)];
 });
 const ring=(y,s)=>rim.map(([x,v,z])=>shift(p,x*s+tip*w*y,h*y+v,z*s));
 const courses=sand?[[0,.797],[.246,1],[.284,.87],[.326,.881],[.35,.995],[.65,.96],[.691,.87],[.725,.91],[.91,.833],[1,.75]]:
  [[0,.813],[.478,.991],[.77,.929],[.928,.81],[1,.594]];
 let upper;
 const shade=r(.71,1.117);
 for(let i=0;i<courses.length;i++){
  const row=ring(...courses[i]);
  if(upper)m.join(row,upper,j=>tint(pal.rock[sand?[0,1,2,0,1,1,0,2,1,2][i]:i<2?0:1],shade*(.813+.056*(j%4)+.04*i)),GLAZE);
  upper=row;
 }
 m.fan(upper.slice().reverse(),moss?pal.turf[1]:tint(pal.rock[2],shade),GLAZE);
}
export function fern(m,r,p,w,pal){
 for(let j=0;j<7;j++){
  const a=j*2.399+r(-.28,.28),length=r(.53,1.05)*w,h=r(.492,.831)*w;
  const stem=t=>arc(p,a,length*t,h*(1.67*t-1.11*t*t));
  m.tube(path(4,stem),.014*w,pal.turf[1],LEAF,3);
  for(let i=1;i<=5;i++)for(const s of sides){
   const u=i/6,q=stem(u),size=.201*w*sin(PI*u);
   const end=arc(stem(u+.168),a+s*1.229,size,.038*w);
   m.quad(q,arc(stem(u+.033),a+s*1.537,size*.72),end,stem(u+.119),tint(pal.turf[i>3?2:1],r(.831,1.291)),LEAF);
  }
 }
}
export function blooms(m,r,p,h,pal){
 const c=r.pick(pal.bloom);
 for(let i=0;i<4;i++){
  const q=arc(p,i*2.392,r(.048,.179)),top=arc(q,i,h*.169,r(.646,1.13)*h);
  m.rod(q,top,.009,.006,pal.turf[1],LEAF,4,false);
  for(let j=0;j<5;j++){
   const a=j*TAU/5;
   m.quad(top,arc(top,a-.731,.044,.027),arc(top,a,.087,.038),arc(top,a+.731,.044,.027),c,CLOTH);
  }
  m.oval(shift(top,0,.03),[.033,.026,.032],'ffbe28',GLOW,5,3);
 }
}
export function sedge(m,r,p,h,pal){
 for(let j=0;j<11;j++){
  const a=r(0,TAU),w=h*r(.027,.073),lean=r(.18,.93)*h;
  const q=arc(p,a,h*r(.03,.213)),mid=arc(q,a,lean*.41,h*r(.396,.617)),tip=arc(q,a,lean,h*r(.605,1.21));
  m.quad(q,arc(mid,a-PI/2,w),tip,arc(mid,a+PI/2,w),tint(r.pick(pal.turf),r(.845,1.481)),LEAF);
 }
}
function reeds(m,r,p,h,pal){
 sedge(m,r,p,h*.813,pal);
 for(let j=0;j<3;j++){
  const a=r(0,TAU),base=arc(p,a,.1),q=arc(base,a,r(.04,.18),h*r(.73,1.13));
  m.rod(base,q,.013,.008,'788835',LEAF,4,false);
  m.rod(q,shift(q,.012,.159),.034,.029,'904126',CLOTH,6);
  m.rod(shift(q,.012,.159),shift(q,.021,.214),.022,.003,'f7c962',CLOTH,4);
 }
}
function root(m,r,land,p,bearing,w,length){
 const line=path(13,t=>{
  const a=bearing+.161*sin(10*t+bearing),d=length*t;
  const x=p[0]+sin(a)*d,z=p[2]+cos(a)*d;
  return land.point(x,z,w*(.282+.474*sin(14*t+bearing)**2)*(1-t));
 });
 m.tube(line,path(13,t=>w*(1-t*.982)),r.pick(['533326','493029','664332']),WOOD,7);
 m.tube(line.map((q,i)=>shift(q,.024,w*(1-i/13)*.94)),path(13,t=>w*.117*(1-t*.99)),'876040',WOOD,4);
}
function fringe(m,land,look){
 const {id,dunes,reef,pal,edges,point,here}=land,r=rng(245);
 const peat=id==='swamp';
 const directions=[[1,0],[0,1],[-1,0],[0,-1]];
 for(const t of edges){
  const g=look.zone?.(t)??look,green=g.finish==='oasis';
  if(t.kind==='reeds')g.rough?.(m,r,[t.x,t.y,t.z]);
  if(reef)g.dress?.(m,r,[t.x,t.y,t.z],t);
  // A low leaf bed gathers around the rim. Keep objective markings and
  // the centre disc below a unit's feet completely free.
  if(!reef&&(!dunes||green)){
   for(let j=0;j<12;j++){
    const a=r(0,TAU),d=r(.324,.505),p=point(t.x+sin(a)*d,t.z+cos(a)*d,-.028);
    if(p[1]<.026)continue;
    sedge(m,r,p,r(.068,.232),pal);
    if(j===0&&r()<.59)blooms(m,r,p,r(.174,.318),pal);
    if(j===4&&r()<.558)fern(m,r,p,r(.253,.466),pal);
   }
  }
  for(const [dx,dz] of directions){
   const beside=here(t.x+dx,t.z+dz);
   if(beside?.t&&beside.t.y>=t.y-.426||beside?.stone)continue;
   const outside=!beside;
   const edge=(x,d)=>point(t.x+d*dx+dz*x,t.z+d*dz-dx*x);
   const count=reef?5:dunes&&!green?2:3;
   for(let i=0;i<count;i++){
    const u=(i+r(.04,.96))/count-.5;
    const rock=edge(u,r(.489,.764)),y=Math.max(rock[1],beside?.t?.y??0);
    const w=reef?r(.102,.399):r(.091,.304),h=r(.321,1.143)*w+.061;
    const out=outside&&!here(rock[0],rock[2]);
    if(Math.abs(rock[0])>6.286||rock[2]>4.898||rock[2]<-5.967)continue;
    if(!dunes||green||r()<.311||t.y>.95){
     const top=Math.max(y,.016)+h;
     outcrop(m,r,[rock[0],y-.221,rock[2]],w,w*r(.7,1.46),h+.221,pal,{moss:!dunes&&!reef&&r()<.56,sand:dunes&&!green});
     if(!dunes&&!reef&&out&&r()<.271)sedge(m,r,[rock[0],top-.027,rock[2]],.2,pal);
    }
    const p=edge(u,r(.291,.469));
    if(p[1]>.08){
     if(!dunes&&!reef&&r()<.241)fern(m,r,shift(p,0,-.061),r(.36,.579),pal);
     if(reef&&r()<.406)rush(m,r,p,r(.126,.264),7,true);
     if(dunes&&r()<.207)rush(m,r,p,r(.198,.442),9,green);
    }
    if(!outside||dunes&&!green)continue;
    const q=edge(u,r(.741,.889));
    if(q[1]>.17||here(q[0],q[2])?.stone||Math.abs(q[0])>6.34||q[2]>4.724||q[2]<-5.75)continue;
    const foot=[q[0],.017,q[2]];
    if(peat&&r()<.408)reeds(m,r,foot,r(.348,.762),pal);
    if(!reef&&r()<.257)lily(m,r,foot,r(.125,.272));
    if((reef||!peat)&&r()<.51)for(let l=0;l<5;l++){
     const foam=arc(foot,l*2.399,r(.082,.211),.011),size=r(.034,.12);
     m.oval(foam,[size,size*.547,size*.93],l%2?'adc8c3':'63adb0',GLAZE,6,3);
    }
   }
  }
  if(peat&&['B4','C1'].includes(t.id)||id==='forest'&&['A4','C1','K2'].includes(t.id)){
   const p=[t.x,t.y,t.z];
   for(let i=0;i<8;i++)root(m,r,land,p,i*TAU/8,r(.093,.214),r(.861,1.773));
  }
 }
}
export function wilds(ctx,look){
 const land=contour(ctx.board,look);
 ctx.make('Diorama · Living banks',zero,m=>ground(m,land,ctx.board));
 ctx.make('Diorama · River margin',zero,m=>fringe(m,land,look));
 return t=>land.here(t.x,t.z)?.t===t;
}
