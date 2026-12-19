// A wind-pruned rowan has taken root in the split north parapet.
import {Forge,PI,TAU,cos,sin,arc,add,sub,mul,cross,shift,tint,lerp,unit,rng,WOOD,LEAF} from '../shrine/forge.mjs';

const bark=['41222a','672f20','3b2425','734531','321c20','45242b'];
const leaves=['cc2912','c4120c','e8350e','fa4711','9e120d','e3220b','d81d0a','ed3d10','ee4411'];
function bough(m,r,path,width,n,veins){
 // A wandering ring follows the branch instead of a round tube of even width.
 let axis=[0,0,1],last;
 const ridges=Array.from({length:n},()=>r(.84,1.22));
 const seams=Array.from({length:n},()=>[]);
 path.forEach((p,i)=>{
  const v=unit(sub(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]));
  const e=unit(cross(axis,v));
  axis=unit(cross(v,e));
  const rim=Array.from({length:n},(_,j)=>{
   const a=TAU*j/n+.137*i;
   const radial=add(mul(e,sin(a)),mul(axis,cos(a)));
   const point=add(p,mul(radial,ridges[j]*width[i]*r(.92,1.05)));
   seams[j].push(point);
   return point;
  });
  if(last)m.join(last,rim,j=>tint(bark[j%bark.length],r(.88,1.1)),WOOD);
  last=rim;
 });
 if(veins)seams.forEach((ridge,k)=>{
  m.tube(ridge,width.map(w=>w*.075),k%3?'251c21':'bc7040',WOOD,4);
 });
}
function leaflet(m,p,a,w,k,c){
 const dir=[cos(a)*cos(k),sin(k),sin(a)*cos(k)];
 const L=[-sin(a),-.18,cos(a)];
 const tip=add(p,mul(dir,w));
 const spine=shift(lerp(p,tip,.45),0,w*.112);
 for(const side of [-1,1]){
  const R=mul(L,w*.215*side);
  const mid=add(spine,R);
  m.tri(p,add(lerp(p,mid,.66),mul(R,.42)),mid,side<0?tint(c,.87):c,LEAF);
  m.tri(p,mid,tip,side<0?tint(c,.73):c,LEAF);
 }
}
export function rowan(){
 const r=rng(307326),m=new Forge();
 // Upper boughs lift towards the sun. The lower branches are pulled down
 // under the fruit. The right branch stays short so Mara has room to act.
 const core=[[0,.43,0],[-.064,.72,.03],[-.231,1.16,.093],[-.148,1.677,.096],[.264,1.986,-.043],[.372,2.38,-.144],[.914,2.734,-.329],[1.046,3.126,-.377],[1.477,3.45,-.432],[1.88,3.568,-.42]];
 bough(m,r,core,[.37,.286,.23,.184,.174,.149,.12,.081,.036,.012],13,true);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  bough(m,r,[core[1],arc(core[0],a,.34,.103),arc(core[0],a+.24,.597,.042),arc(core[0],a+.029,.762,-.024)],[.086,.092,.057,.006],6,true);
 }
 const limbs=[
  [3,[-.674,2.3,.22],[-.905,3.038,.017],[-1.8,3.338,-.126]],
  [4,[.641,2.137,.248],[1.427,2.17,.442],[2.012,2.447,.641]],
  [5,[.249,2.928,.005],[.587,3.292,.238],[.831,3.95,.521]],
  [5,[-.227,2.84,-.35],[-.535,3.36,-.77],[-.224,3.968,-.98]],
  [6,[1.382,2.86,-.653],[1.928,2.781,-.72],[2.572,2.842,-1.03]],
  [6,[1.392,2.965,.11],[1.62,3.34,.63],[2.2,3.541,.774]],
  [7,[1.175,3.585,-.79],[1.41,3.942,-.91],[2.05,4.059,-.941]],
  [8,[1.866,3.611,-.273],[2.287,3.543,-.135],[2.783,3.276,.116]],
  [9,[2.12,3.845,-.378],[2.632,3.932,-.404],[3.22,3.929,-.45]],
  [3,[-.112,2.056,.651],[-.239,2.458,1.038],[-.02,2.515,1.636]],
  [4,[.207,2.284,-.982],[.388,2.633,-1.34],[.288,2.559,-1.893]],
  [2,[-.664,1.76,-.22],[-1.361,1.982,-.607],[-1.661,2.424,-.841]]
 ];
 function frond(p,a,span,sun){
  const q=arc(p,a,span,r(-.138,.19));
  const tip=arc(q,a+r(-.42,.42),span*.684,r(-.226,.099));
  m.tube([p,q,tip],[.014,.008,.001],'632c15',WOOD,4);
  for(let i=0;i<8;i++){
   const h=i<4?lerp(p,q,(i+.37)/4):lerp(q,tip,(i-3.63)/4);
   const length=r(.081,.16)*(i<5?1:.87);
   const c=tint(r.pick(leaves),sun*(i>4?1.136:.98));
   leaflet(m,h,PI*.5-a+(i%2?1:-1)*r(.494,1.302),length,r(-.47,.85),c);
  }
  if(r()<.48){
   for(let j=0;j<7;j++){
    const t=arc(q,TAU*j/7,r(.028,.057),r(-.071,-.014));
    const s=r(.018,.035);
    const bead=[shift(t,s,0,-s*.44),shift(t,-s,0,-s*.44),shift(t,0,0,s)];
    m.fan(bead,j%3?'ea2d0b':'ff5b1b',LEAF,shift(t,0,s));
    m.fan(bead.reverse(),'a3160c',LEAF,shift(t,0,-s));
   }
  }
 }
 for(const [index,u,v,w] of limbs){
  const path=[core[index],u,v,w];
  bough(m,r,path,[.081,.061,.041,.013],7,true);
  for(let j=0;j<6;j++){
   const p=j===5?w:lerp(path[Math.floor(j/2)+1],path[Math.min(3,Math.floor(j/2)+2)],j%2?.65:.12);
   const t=TAU*j/6+r(-.483,.483);
   const tip=arc(p,t,r(.166,.512),r(-.302,.438));
   const mid=shift(lerp(p,tip,.54),r(-.082,.082),r(-.019,.133),r(-.082,.082));
   m.tube([p,mid,tip],[.031,.02,.005],r.pick(bark),WOOD,5);
   for(let k=0;k<6;k++){
    const origin=lerp(mid,tip,k/5);
    const sun=r(.71,.95)+(origin[1]-2.12)*.13;
    frond(origin,k*1.551+r(0,.69),r(.124,.255),sun);
   }
  }
 }
 return m;
}
