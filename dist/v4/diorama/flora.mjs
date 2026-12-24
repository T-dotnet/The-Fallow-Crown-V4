// Plants, river stones and drift for the models, laid by hand from the
// game's own mesh builder. None of it is part of any board's rules.
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {TAU,PI,sin,cos,add,sub,mul,unit,cross,arc,lerp,mix,tint,LEAF,WOOD,STONE} from '../../shrine/forge.mjs';
export const hash=(x,y,z=0)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
export function noise(x,y,z=0){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),e=t=>t*t*(3-2*t),u=e(x-i),v=e(y-j),w=e(z-k);
 const at=(a,b,c)=>hash(i+a,j+b,k+c);
 return mix(mix(mix(at(0,0,0),at(1,0,0),u),mix(at(0,1,0),at(1,1,0),u),v),mix(mix(at(0,0,1),at(1,0,1),u),mix(at(0,1,1),at(1,1,1),u),v),w);
}
// One rounded, split river stone.
export function boulder(m,p,size,seed,flat=.68,tones=['77736a','6d6b66','857c6d','615f5c']){
 // A phone shows a stone a few pixels wide.
 const [nu,nv]=mobileDisplay()?[9,6]:[15,9],at=(i,j)=>{
  const a=TAU*i/nu,b=PI*(j/nv-.5),d=[cos(b)*sin(a),sin(b),cos(b)*cos(a)];
  let r=.70+.50*noise(d[0]*1.45+seed,d[1]*1.45+3,d[2]*1.45+seed*.7)+.17*noise(d[0]*4+seed,d[1]*4,d[2]*4);
  // Two cleavage planes keep the stones from reading as pebbles of clay.
  for(let k=0;k<3;k++){
   const n=unit([hash(seed,k)-.5,hash(seed,k+4)-.2,hash(seed,k+8)-.5]),t=n[0]*d[0]+n[1]*d[1]+n[2]*d[2];
   if(t>.05)r=Math.min(r,(.66+.2*hash(seed,k+12))/t);
  }
  return add(p,mul([d[0],d[1]*flat,d[2]],r*size));
 };
 const tone=tint(tones[Math.floor(hash(seed,2)*tones.length)],.82+.3*hash(seed,6));
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
  const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];
  if(j===0)m.tri(q[0],q[2],q[3],tone,STONE);else if(j===nv-1)m.tri(q[0],q[1],q[2],tone,STONE);
  else{m.tri(q[0],q[1],q[2],tone,STONE);m.tri(q[0],q[2],q[3],tone,STONE)}
 }
}
export const greens=['5d7136','73833c','889147','4c6631','9b9652','6c7a3a'],straw=['b09a5c','c0aa6b','958149'];
// Flag growth for the wind and store how far each point stands above its root.
export function flex(m,from,root){
 for(let i=from;i<m.tags.length;i++){m.uv[i*2]=60;m.uv[i*2+1]=Math.max(0,m.pos[i*3+1]-root)}
}
export function blade(m,root,a,h,reach,w,c){
 const s=[cos(a)*w,0,-sin(a)*w],at=t=>add(root,[sin(a)*reach*t*t,h*(t-.22*t*t*t),cos(a)*reach*t*t]);
 const p0=at(0),p1=at(.48),p2=at(.8),p3=at(1);
 m.quad(sub(p0,s),add(p0,s),add(p1,mul(s,.86)),sub(p1,mul(s,.86)),tint(c,.58),LEAF);
 m.quad(sub(p1,mul(s,.86)),add(p1,mul(s,.86)),add(p2,mul(s,.5)),sub(p2,mul(s,.5)),tint(c,.88),LEAF);
 m.tri(sub(p2,mul(s,.5)),add(p2,mul(s,.5)),p3,tint(c,1.1),LEAF);
}
export function tuft(m,r,p,n,h,spread=.07,w=.0075,tones=greens,dry=straw){
 const from=m.tags.length;
 for(let i=0;i<n;i++){
  const a=r(0,TAU),d=spread*Math.sqrt(r()),tall=h*r(.55,1.12);
  blade(m,arc(p,r(0,TAU),d),a,tall,tall*r(.18,.78),w*r(.7,1.25),r()<.17?r.pick(dry):r.pick(tones));
 }
 flex(m,from,p[1]);
}
export function cattail(m,r,p,h){
 const from=m.tags.length;
 tuft(m,r,p,11,h*.86,.06,.011);
 for(let i=0;i<3;i++){
  const top=add(p,[r(-.11,.11),h*r(.86,1.14),r(-.11,.11)]),neck=lerp(p,top,.8);
  m.rod(p,top,.006,.004,'8b8448',LEAF,5,false);
  m.rod(neck,lerp(p,top,.955),.0165,.0145,'5a3520',LEAF,8);
 }
 flex(m,from,p[1]);
}
export function fern(m,r,p,size){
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
export function ivy(m,r,top,out,length){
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
export function pad(m,r,x,z){
 const a=r(0,TAU),w=r(.075,.14),n=14,c=r.pick(['5a7237','6b7e3b','4d6a38']),p=[x,.052,z];
 const rim=Array.from({length:n},(_,i)=>arc(p,a+.17+(TAU-.34)*i/(n-1),w*(1+.05*sin(i*3)),.004+.004*sin(i*2)));
 for(let i=1;i<n;i++)m.tri(p,rim[i-1],rim[i],tint(c,.88+.2*(i%2)),LEAF);
}
export function driftwood(m,r,a,b,w){
 const n=13,p=Array.from({length:n},(_,i)=>{const t=i/(n-1);return add(lerp(a,b,t),[.05*sin(t*7),.06*sin(PI*t),.04*sin(t*5+1)])});
 m.tube(p,p.map((_,i)=>w*(1-.62*i/n)*(1+.12*sin(i*2.7))),'8d7a62',WOOD,10,true);
 for(const t of [4,8])m.rod(p[t],add(p[t],[r(-.1,.1),r(.12,.27),r(-.2,.2)]),w*.42,.007,'8d7a62',WOOD,7);
}
// Turn painted, faceted foliage into leaves. Every patch of the original
// canopy gives off small cards of its own colour, so the tree keeps the
// shape and palette it was designed with.
export function leafify(positions,tones,list,r,{density=150,size=.062,most=9000,droop=.35,narrow=.30,gain=1}={}){
 const pos=[],col=[],norm=[],uv=[];let area=0;
 const at=i=>[positions[i*3],positions[i*3+1],positions[i*3+2]];
 const patches=list.map(i=>{const a=at(i),b=at(i+1),c=at(i+2),n=cross(sub(b,a),sub(c,a)),s=Math.hypot(...n)/2;area+=s;return {i,a,b,c,n:s?mul(n,.5/s):[0,1,0],s}});
 const rate=Math.min(density,most/Math.max(area,.001));
 for(const {i,a,b,c,n,s} of patches){
  let many=s*rate;many=Math.floor(many)+(r()<many%1?1:0);
  const lit=[0,1,2].map(q=>tones[i*3+q]*gain),top=Math.max(...lit,1),low=Math.min(...lit)*.45,tone=lit.map(q=>(q-low)/top);
  for(let k=0;k<many;k++){
   let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}
   const p=add(add(a,add(mul(sub(b,a),u),mul(sub(c,a),v))),mul(n,r(-.05,.05)*size/.06));
   const l=size*r(.65,1.35),turn=r(0,TAU);
   const dir=unit(add(mul(n,r(-.3,.7)),[sin(turn),-droop*r(.2,1.8),cos(turn)])),side=mul(unit(cross(dir,add(n,[r(-.4,.4),r(-.4,.4),r(-.4,.4)]))),l*narrow);
   const lift=mul(unit(cross(side,dir)),l*.12),tip=add(p,mul(dir,l)),mid=add(p,mul(dir,l*.45)),L=add(mid,add(side,lift)),R=add(mid,sub(lift,side));
   const shade=r(.72,1.32),face=unit(add(n,mul(unit(cross(side,dir)),.45)));
   for(const [q,w] of [[[p,L,tip],1],[[p,tip,R],.84]])for(const x of q){pos.push(...x);norm.push(...face);uv.push(0,0);col.push(...tone.map(t=>Math.min(1,t*shade*w)))}
  }
 }
 return {pos,col,norm,uv};
}
