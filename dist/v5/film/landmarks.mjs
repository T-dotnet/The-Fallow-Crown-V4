// Miniatures for Mara's opening film.
import {TAU,arc,shift,lerp,cos,sin,tint,gold,gilt,ivory,brass,METAL,WOOD,STONE,ENAMEL} from '../../shrine/forge.mjs';
import {arch,spire,cupola,hall} from '../../shrine/atlas.mjs';

const side=[-1,1],lapis='27588b',wine='8a251a',snow='e8f8ff';
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i*TAU/n,i));

export function fir(m,p,height,c,ice=false){
 const top=shift(p,0,height);
 m.rod(p,lerp(p,top,.7),height*.048,.01,'61351c',WOOD,5);
 for(let j=0;j<3;j++){
  const base=lerp(p,top,.14+j*.23),tip=lerp(p,top,.64+j*.18);
  const fringe=row(8,(a,i)=>arc(base,a+j*.47,height*(.278-j*.051)*(i%2?.68:1),i%2?.035:0));
  m.fan(fringe,tint(c,.7+j*.195),STONE,tip);
  if(ice){
   const edge=fringe.map((q,i)=>shift(lerp(q,tip,i%2?.28:.14),0,.012));
   m.fan(edge,j===2?snow:'b8d1e5',STONE,shift(tip,0,.014));
  }
 }
}

function wheel(m,p,r,n=12,kind='sun'){
 for(const [scale,c] of [[1,brass],[.955,gilt],[.85,brass],[.81,gold]])m.ring(p,r*(scale-.041),r*scale,c,METAL,32,'xy');
 for(let i=0;i<n;i++){
  const at=(j,u,z=0)=>shift(p,r*u*sin(TAU*j/n),r*u*cos(TAU*j/n),z);
  m.tri(at(i-.24,.31,.006),at(i,.839,.015),at(i+.24,.31,.006),i%2?gilt:gold,METAL);
  if(kind==='mill')m.box(at(i,.92,.016),[r*.15,r*.15,.116],brass,WOOD);
 }
 m.oval(shift(p,0,0,.022),[r*.296,r*.296,.079],gold,METAL,14,5);
 m.oval(shift(p,0,0,.089),[r*.178,r*.178,.038],kind==='sun'?'ffbe52':lapis,ENAMEL,10,5);
}

export function basilica(m,p,c,grand=false){
 hall(m,p,.79,.529,.461);
 if(grand)for(const s of side){
  const q=shift(p,s*.476,.005,-.039);
  spire(m,q,.145,.953,c);
  m.box(shift(q,0,.113,.097),[.278,.227,.298],ivory);
  arch(m,shift(q,0,0,.258),.138,.199,.069);
 }
 for(const s of side){
  const q=shift(p,.323*s,.452,-.073);
  m.lathe(q,[[0,.103],[.127,.096],[.173,.127]],i=>i===0?ivory:brass,METAL,9);
  cupola(m,shift(q,0,.172),.125,.268,c);
 }
 m.lathe(shift(p,0,.46),[[0,.256],[.068,.231],[.224,.22],[.245,.258]],(i,j)=>i===1?j%2?ivory:lapis:gold,METAL,16);
 cupola(m,shift(p,0,.691),.278,.473,grand?gold:c);
 arch(m,shift(p,0,.01,.308),.227,.354,.123);
 m.box(shift(p,0,.132,.279),[.214,.26,.022],wine);
 wheel(m,shift(p,0,.426,.293),.094,8);
}
