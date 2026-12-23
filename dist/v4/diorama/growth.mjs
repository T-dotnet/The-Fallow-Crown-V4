// Hand laid scenery around the playable squares: a marsh bed, boulders,
// sedge, ferns, moss, ivy and drift. Squares stay clear at their centres
// and nothing here is part of the rules.
import {Forge,TAU,PI,sin,cos,rng,add,sub,mul,unit,cross,shift,arc,lerp,clamp,smooth,mix,tint,LEAF,WOOD,STONE} from '../../shrine/forge.mjs';
import {cells,cell,near,stair} from './survey.mjs';

const dry=cells.filter(c=>!['water','court','bridge'].includes(c.kind));
const hash=(x,y,z=0)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
function noise(x,y,z=0){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),e=t=>t*t*(3-2*t),u=e(x-i),v=e(y-j),w=e(z-k);
 const at=(a,b,c)=>hash(i+a,j+b,k+c);
 return mix(mix(mix(at(0,0,0),at(1,0,0),u),mix(at(0,1,0),at(1,1,0),u),v),mix(mix(at(0,0,1),at(1,0,1),u),mix(at(0,1,1),at(1,1,1),u),v),w);
}
// Distance from any square on the board, including open pools.
const clear=(x,z,list=cells)=>{
 let d=9;
 for(const c of list)d=Math.min(d,Math.hypot(Math.max(0,Math.abs(x-c.x)-.5),Math.max(0,Math.abs(z-c.z)-.5)));
 return d;
};
// Low banks stay behind and beside the board so the approach is unobstructed.
export function bed(x,z){
 const d=clear(x,z),land=clear(x,z,dry);
 const wide=noise(x*.55+4,z*.55+9),small=noise(x*2.4,z*2.4)*.6+noise(x*6.1,z*6.1)*.4;
 let h=-.098+.055*small+.085*smooth(.55,0,land);
 const back=smooth(-1.5,-4.5,z),flank=smooth(5.4,6.8,Math.abs(x-.19));
 const rise=smooth(.46,.70,wide+.24*back+.19*flank+.04)*smooth(.42,1.35,d);
 h+=rise*(.17+.30*back+.05*flank+.15*small);
 return h;
}
function marsh(m){
 const step=.115,over=(x,z)=>{
  const a=Math.abs(x-.19)-6.95,b=Math.abs(z+.86)-5.81;return [a,b,(a+b+1.31)*.7071];
 };
 // Draw the last row in to meet the case along its cut corners.
 const inside=(x,z)=>{
  let [a,b]=over(x,z);const sx=Math.sign(x-.19),sz=Math.sign(z+.86);
  x-=sx*Math.max(0,a);z-=sz*Math.max(0,b);
  const c=Math.max(0,over(x,z)[2])*.7071;
  return [x-sx*c,z-sz*c];
 };
 const pick=(x,z)=>[x,bed(x,z),z];
 const normal=(x,z)=>unit([bed(x-.05,z)-bed(x+.05,z),.1,bed(x,z-.05)-bed(x,z+.05)]);
 for(let x=-6.9;x<7.2;x+=step)for(let z=-6.8;z<5.1;z+=step){
  const raw=[[x,z],[x,z+step],[x+step,z+step],[x+step,z]];
  if(raw.every(p=>Math.max(...over(...p))>0)||raw.every(p=>clear(...p,dry)===0))continue;
  const q=raw.map(p=>inside(...p));
  m.quad(...q.map(p=>pick(...p)),'50652a',STONE,q.map(p=>normal(...p)));
 }
}
// One rounded, split river stone.
function boulder(m,p,size,seed,flat=.68){
 const nu=15,nv=9,at=(i,j)=>{
  const a=TAU*i/nu,b=PI*(j/nv-.5),d=[cos(b)*sin(a),sin(b),cos(b)*cos(a)];
  let r=.70+.50*noise(d[0]*1.45+seed,d[1]*1.45+3,d[2]*1.45+seed*.7)+.17*noise(d[0]*4+seed,d[1]*4,d[2]*4);
  // Two cleavage planes keep the stones from reading as pebbles of clay.
  for(let k=0;k<3;k++){
   const n=unit([hash(seed,k)-.5,hash(seed,k+4)-.2,hash(seed,k+8)-.5]),t=n[0]*d[0]+n[1]*d[1]+n[2]*d[2];
   if(t>.05)r=Math.min(r,(.66+.2*hash(seed,k+12))/t);
  }
  return add(p,mul([d[0],d[1]*flat,d[2]],r*size));
 };
 const tone=tint(['77736a','6d6b66','857c6d','615f5c'][Math.floor(hash(seed,2)*4)],.82+.3*hash(seed,6));
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
  const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];
  if(j===0)m.tri(q[0],q[2],q[3],tone,STONE);else if(j===nv-1)m.tri(q[0],q[1],q[2],tone,STONE);
  else{m.tri(q[0],q[1],q[2],tone,STONE);m.tri(q[0],q[2],q[3],tone,STONE)}
 }
}
const greens=['5d7136','73833c','889147','4c6631','9b9652','6c7a3a'],straw=['b09a5c','c0aa6b','958149'];
// Flag growth for the wind and store how far each point stands above its root.
function flex(m,from,root){
 for(let i=from;i<m.tags.length;i++){m.uv[i*2]=60;m.uv[i*2+1]=Math.max(0,m.pos[i*3+1]-root)}
}
function blade(m,root,a,h,reach,w,c){
 const s=[cos(a)*w,0,-sin(a)*w],at=t=>add(root,[sin(a)*reach*t*t,h*(t-.22*t*t*t),cos(a)*reach*t*t]);
 const p0=at(0),p1=at(.48),p2=at(.8),p3=at(1);
 m.quad(sub(p0,s),add(p0,s),add(p1,mul(s,.86)),sub(p1,mul(s,.86)),tint(c,.58),LEAF);
 m.quad(sub(p1,mul(s,.86)),add(p1,mul(s,.86)),add(p2,mul(s,.5)),sub(p2,mul(s,.5)),tint(c,.88),LEAF);
 m.tri(sub(p2,mul(s,.5)),add(p2,mul(s,.5)),p3,tint(c,1.1),LEAF);
}
function tuft(m,r,p,n,h,spread=.07,w=.0075){
 const from=m.tags.length;
 for(let i=0;i<n;i++){
  const a=r(0,TAU),d=spread*Math.sqrt(r()),tall=h*r(.55,1.12);
  blade(m,arc(p,r(0,TAU),d),a,tall,tall*r(.18,.78),w*r(.7,1.25),r()<.17?r.pick(straw):r.pick(greens));
 }
 flex(m,from,p[1]);
}
function cattail(m,r,p,h){
 const from=m.tags.length;
 tuft(m,r,p,11,h*.86,.06,.011);
 for(let i=0;i<3;i++){
  const top=add(p,[r(-.11,.11),h*r(.86,1.14),r(-.11,.11)]),neck=lerp(p,top,.8);
  m.rod(p,top,.006,.004,'8b8448',LEAF,5,false);
  m.rod(neck,lerp(p,top,.955),.0165,.0145,'5a3520',LEAF,8);
 }
 flex(m,from,p[1]);
}
function fern(m,r,p,size){
 const turn=r(0,TAU),from=m.tags.length;
 for(let i=0;i<8;i++){
  const a=turn+i*TAU/8+r(-.2,.2),length=size*r(.75,1.15),c=r.pick(['4d6d2b','5f7e33','71893b']);
  const at=t=>arc(p,a,length*t,size*(.72*t-.78*t*t));
  for(let j=1;j<11;j++){
   const t=j/11,q=at(t),next=at(t+.06),w=length*.27*Math.pow(sin(PI*Math.min(1,t*.86+.12)),.8);
   for(const s of [-1,1]){
    const tip=add(arc(q,a+s*1.12,w),[0,-.016,0]);
    m.tri(q,next,tip,tint(c,s>0?1.05:.83),LEAF);
   }
  }
 }
 flex(m,from,p[1]);
}
// Five blunt lobes about a sunken midrib, hung from a short stalk.
const lobes=[[0,.30],[.30,.62],[.62,.50],[1,.40],[.70,.02],[.80,-.42],[.40,-.44],[.20,-.95],[0,-1.32]];
function ivyLeaf(m,at,side,out,size,roll,c){
 const down=[0,1,0],cs=cos(roll),sn=sin(roll);
 const place=([x,y])=>{
  const u=(x*cs-y*sn)*size,v=(x*sn+y*cs)*size,lift=size*(.30*Math.abs(x)-.16*x*x-.20*Math.max(0,-y)*Math.max(0,-y)+.22);
  return add(at,add(mul(side,u),add(mul(down,v),mul(out,lift))));
 };
 const heart=place([0,-.12]),face=k=>unit(add(mul(out,.8),add(mul(side,k*.42),[0,.45,0])));
 for(const s of [-1,1])for(let i=1;i<lobes.length;i++){
  const a=place([lobes[i-1][0]*s,lobes[i-1][1]]),b=place([lobes[i][0]*s,lobes[i][1]]);
  m.tri(heart,a,b,tint(c,(s>0?1.08:.90)*(.93+.14*(i%2))),LEAF,[face(0),face(s),face(s)]);
 }
}
function ivy(m,r,top,out,length){
 const side=[out[2],0,-out[0]];let p=add(top,mul(out,.03));
 const pts=[p],from=m.tags.length;
 const steps=Math.ceil(length/.055);
 for(let i=0;i<steps;i++){
  p=add(p,add([0,-.055,0],add(mul(side,r(-.032,.032)),mul(out,r(-.006,.011)))));pts.push(p);
  // Older leaves are larger. The runner ends in a few small new ones.
  const age=1-.5*i/steps;
  for(let k=0;k<4;k++){
   const c=add(p,add(mul(side,r(-.095,.095)),add(mul(out,r(.010,.055)),[0,r(-.04,.04),0])));
   const col=r()<.09?r.pick(['8c4526','a15c2b']):r.pick(['34502a','41602c','4f6d33','5c7638']);
   ivyLeaf(m,c,side,out,r(.024,.040)*age,r(-.75,.75),col);
  }
 }
 m.tube(pts,.005,'4c3a26',WOOD,5);
 // Only the leaves tremble. The runner is rooted to the wall.
 for(let i=from;i<m.tags.length;i++)if(m.tags[i]===LEAF){m.uv[i*2]=60;m.uv[i*2+1]=.05}
}
function pad(m,r,x,z){
 const a=r(0,TAU),w=r(.075,.14),n=14,c=r.pick(['5a7237','6b7e3b','4d6a38']),p=[x,.052,z];
 const rim=Array.from({length:n},(_,i)=>arc(p,a+.17+(TAU-.34)*i/(n-1),w*(1+.05*sin(i*3)),.004+.004*sin(i*2)));
 for(let i=1;i<n;i++)m.tri(p,rim[i-1],rim[i],tint(c,.88+.2*(i%2)),LEAF);
}
function driftwood(m,r,a,b,w){
 const n=13,p=Array.from({length:n},(_,i)=>{const t=i/(n-1);return add(lerp(a,b,t),[.05*sin(t*7),.06*sin(PI*t),.04*sin(t*5+1)])});
 m.tube(p,p.map((_,i)=>w*(1-.62*i/n)*(1+.12*sin(i*2.7))),'8d7a62',WOOD,10,true);
 for(const t of [4,8])m.rod(p[t],add(p[t],[r(-.1,.1),r(.12,.27),r(-.2,.2)]),w*.42,.007,'8d7a62',WOOD,7);
}

export function growth(art){
 const r=rng(80421),land=new Forge(),stones=new Forge(),plants=new Forge();
 marsh(land);
 // Stones collect where the water has undercut the old terraces.
 const free=(x,z)=>clear(x,z,dry);
 for(const c of dry)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const next=cell(near(c.id,dx,dz)),low=!next||['water'].includes(next.kind);
  if(!low)continue;
  for(let i=0;i<4;i++){
   const s=r(-.5,.5),out=.5+r(.05,.23),x=c.x+dx*out+dz*s,z=c.z+dz*out+dx*s,size=r(.045,.15)*(next?.72:1);
   if(free(x,z)>.01)boulder(stones,[x,bed(x,z)+size*.12,z],size,r(1,900));
  }
 }
 // Larger outcrops and planted margins outside the squares.
 for(let i=0;i<2400;i++){
  const x=r(-6.5,6.9),z=r(-6.4,4.7),h=bed(x,z),d=clear(x,z);
  const a=Math.abs(x-.19)-6.75,b=Math.abs(z+.86)-5.62;
  if(d<.12||Math.max(a,b,(a+b+1.31)*.7071)>0)continue;
  const front=z>3.4;
  if(i%19===0&&h>-.07&&d>.3)boulder(stones,[x,h+.01,z],r(.05,front?.13:.25),r(1,900));
  else if(h>.045&&(i%2||h>.2))tuft(plants,r,[x,h-.012,z],Math.floor(r(13,25)),r(.09,front?.17:.29),r(.05,.12));
  else if(h>-.055&&i%9===0&&d>.45)cattail(plants,r,[x,h,z],front?r(.23,.34):r(.4,.68));
  else if(h<-.05&&i%16===0&&d>.25)for(let k=0;k<4;k++)pad(plants,r,x+r(-.2,.2),z+r(-.2,.2));
 }
 driftwood(land,r,[-3.1,.04,4.1],[-1.55,.02,4.42],.066);
 driftwood(land,r,[6.3,.1,-3.6],[5.95,.03,-2.2],.08);
 // Growth on the masonry. Keep to the outer sixth of every square.
 for(const c of dry){
  const open=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dz])=>{
   const o=cell(near(c.id,dx,dz));
   return {dx,dz,drop:!o||o.y<c.y-.3,wall:o&&o.y>c.y+.3,steps:o&&stair(o.id,c.id)};
  });
  for(const {dx,dz,drop,wall,steps} of open){
   if(steps||!drop&&!wall)continue;
   const place=(s,k)=>[c.x+dx*k+dz*s,c.y+.004,c.z+dz*k+dx*s];
   for(let i=0;i<(wall?4:3);i++){
    const s=r(-.46,.46);
    if(r()<.72)tuft(plants,r,place(s,r(.40,.47)),Math.floor(r(9,20)),wall?r(.09,.19):r(.05,.115),r(.025,.06),.006);
   }
   if(wall&&r()<.55)fern(plants,r,place(r(-.35,.35),.40),r(.15,.25));
   if(drop&&c.y>.9&&r()<.62){
    const s=r(-.4,.4),n=1+Math.floor(r(0,3));
    for(let i=0;i<n;i++)ivy(plants,r,place(s+i*.085,.56),[dx,0,dz],Math.min(c.y-.12,r(.35,1.15)));
   }
   for(let i=0;i<3;i++){
    const p=place(r(-.45,.45),r(.37,.46));boulder(stones,shift(p,0,.006),r(.011,.034),r(1,900));
   }
  }
  if(c.kind==='reeds')for(let i=0;i<9;i++){
   const a=i*TAU/9+r(-.2,.2);tuft(plants,r,[c.x+.40*sin(a),c.y,c.z+.40*cos(a)],16,r(.13,.27),.055,.0085);
  }
 }
 const parts=[[land,'Marsh bed'],[stones,'River stones'],[plants,'Sedge and moss']].map(([m,name])=>{
  const mesh=m.bake(art.solids,art.paint);mesh.name='Diorama · '+name;return mesh;
 });
 return {parts,bed,dispose(){for(const p of parts){p.removeFromParent();p.geometry.dispose()}}};
}
