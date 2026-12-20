import {PI,TAU,arc,shift,tint,blend,lerp,cos,
 METAL,GLAZE,GLOW,STONE,ENAMEL,gold,gilt,brass,ivory,ink} from '../../shrine/forge.mjs';
import {stamp,local,strut,ray,star} from '../../shrine/road-craft.mjs';

export const lapis='112e53',seaGreen='056061',ruby='a31d19';
export const sides=[-1,1];

// The cabochons are cut, including the setting and one highlight facet.
// Positive z faces the quayside in the goldsmith's local frame.
export function jewel(m,p,w,h,c,mat=ENAMEL){
 const pts=(scale,z)=>[[-w,0],[0,-h],[w,0],[0,h]].map(([x,y])=>shift(p,scale*x,scale*y,z));
 const edge=pts(.77,.023);
 m.join(pts(1,0),edge,i=>i===2?gilt:gold,METAL);
 m.fan(edge,c,mat,shift(p,0,h*.139,.061));
}
export function rosette(m,p,r,c,spokes=8){
 const q=d=>shift(p,0,0,d*r);
 m.ring(q(0),.005,r,lapis,GLAZE,spokes*2,'xy');
 m.ring(q(.031),.874*r,r,gold,METAL,spokes*2,'xy');
 for(let i=0;i<spokes;i++){
  const a=TAU*i/spokes;
  const P=(d,v=0,z=.07)=>ray(q(z),r*d,a+v/spokes);
  const a0=P(.061,0,.19),b=P(.53,-1.98),d=P(i%2?.754:.865),e=P(.53,1.98);
  m.tri(a0,b,d,i%2?ivory:gilt,METAL);
  m.tri(a0,d,e,i%2?gold:brass,METAL);
 }
 jewel(m,q(.19),.292*r,.292*r,c);
}

// A seam is a folded edge of the roof itself. The painted gore and the
// soldered rib meet along the exact same two curves. This keeps the gilt
// visible on the shoulder and avoids a second, nearly coplanar shell.
export function cupola(m,p,size,c,coarse,{lit=false,spire=1}={}){
 stamp(m,p,0,size,t=>{
  const small=size<.4,n=small?(coarse?8:12):(coarse?12:16),step=TAU/n;
  const ring=(h,r)=>Array.from({length:n},(_,i)=>arc([0,0,0],i*step,r,h));
  const foot=ring(-.39,.801),sill=ring(-.278,.928),base=ring(-.19,.851);
  const lintel=ring(.062,.851),soffit=ring(.121,.948);
  t.fan(foot.slice().reverse(),lapis,GLAZE);
  t.join(foot,sill,brass,METAL);
  t.join(sill,base,gilt,METAL);
  t.join(base,lintel,i=>i%2?lapis:'0e3952',GLAZE);
  t.join(lintel,soffit,gold,METAL);
  t.fan(soffit,brass,METAL);
  const face=.851*cos(step/2)+.012;
  for(let i=0;i<n;i++){
   const yaw=step*(i+.5),P=local([0,0,0],yaw),x=1.09/n;
   const a=P(-x,-.188,face),b=P(x,-.188,face),w=P(x,-.043,face),d=P(-x,-.043,face);
   const pane=lit||i%3===0;
   t.quad(a,b,w,d,pane?'ffbf46':gold,pane?GLOW:METAL);
   t.tri(d,w,P(0,.026,face+.011),pane?'ffe6a1':gilt,pane?GLOW:METAL);
  }
  // Keep the full outline on the bell towers. The tiny corner pinnacles
  // need fewer meridians, especially in a row of seven at the cistern.
  const profile=[[.119,.827],[.309,.982],[.54,1.016],[.781,.943],[.998,.746],[1.258,.386],[1.493,.126],[1.625,.066]]
   .filter((_,j)=>!small||j!==6&&(!coarse||j!==3));
  const seam=Array.from({length:n},(_,i)=>profile.map(([h,r])=>{
   const a=step*(i+.19*h);
   return [arc([0,0,0],a,r,h*spire),arc([0,0,0],a+step*.104,r*1.017,h*spire)];
  }));
  for(const [i,ridge] of seam.entries()){
   const next=seam[(i+1)%n];
   for(let j=1;j<profile.length;j++){
    const plate=tint(c,[.88,1.05,1.14,.97][i%4]*(j>3?1.17:1));
    t.quad(ridge[j-1][0],ridge[j-1][1],ridge[j][1],ridge[j][0],i%3?gold:gilt,METAL);
    t.quad(ridge[j-1][1],next[j-1][0],next[j][0],ridge[j][1],plate,GLAZE);
   }
   if(!small&&!coarse&&i%2===1){
    // Fold the lozenge at the widest latitude. A single flat diamond
    // between the upper and lower rings would be buried inside the dome.
    const point=(j,q,d=.012)=>{
     const [x,y,z]=lerp(ridge[j][1],next[j][0],q);
     return [x*(1+d),y,z*(1+d)];
    };
    const left=point(2,.13),right=point(2,.87),crest=point(2,.5,.055);
    const bottom=point(1,.5),top=point(3,.5);
    t.tri(left,bottom,crest,gold,METAL);
    t.tri(bottom,right,crest,blend(c,brass,.56),METAL);
    t.tri(right,top,crest,gilt,METAL);
    t.tri(top,left,crest,blend(c,gold,.64),METAL);
   }
  }
  const h=spire*1.599;
  t.lathe([0,h,0],[[0,.076],[.062,.129],[.148,.084],[.211,.031],[.649,.019]],gold,METAL,small?6:8);
  t.box([0,h+.492,0],[.317,.041,.046],gilt,METAL);
  t.box([0,h+.581,0],[.183,.031,.044],gold,METAL);
  strut(t,[-.115,h+.418,0],[.115,h+.347,0],.021,gold,METAL,4);
 });
}

export function bell(m,p,size,colour,coarse){
 stamp(m,p,0,size,t=>{
  const n=coarse?10:16;
  const shape=[[-1.171,.565],[-1.114,.587],[-1.044,.499],[-.968,.468],[-.82,.398],[-.344,.324],[-.236,.25],[-.19,.091]];
  t.lathe([0,0,0],shape,(j,i)=>j===4?i%3?colour:tint(colour,1.12):j%2?brass:gilt,METAL,n,0,.31,null,false);
  t.lathe([0,0,0],[[-1.166,.558],[-1.048,.394]],ink,GLAZE,n);
  t.rod([0,-1.027,0],[0,-1.249,0],.068,.064,brass,METAL,6);
  t.oval([0,-1.254,0],[.126,.139,.126],gold,METAL,7,3);
  t.ring([0,-.153,0],.09,.168,gilt,METAL,10,'xy');
  star(t,[0,-.565,.38],.172,ivory,8);
 });
}

export function censer(m,p,r,coarse){
 stamp(m,p,0,r,t=>{
  // Only the glass emits light. Keep the brass foot and hood separate,
  // with the glass ending inside the lip of the hood.
  const bowl=t.lathe([0,0,0],[[0,.076],[.143,.127],[.206,.337],[.322,.32]],
   j=>j===1?brass:gold,METAL,6,0,0,null,false);
  t.fan(bowl[0].slice().reverse(),brass,METAL);
  const glass=t.lathe([0,0,0],[[.338,.29],[.896,.29]],(j,i)=>i%2?'fbb039':'ffdc83',GLOW,6,0,0,null,false);
  t.join(bowl.at(-1),glass[0],gilt,METAL);
  for(let i=0;i<6;i++)strut(t,arc([0,0,0],i*PI/3,.292,.291),arc([0,0,0],i*PI/3,.292,.967),.034,brass,METAL,coarse?3:4);
  t.lathe([0,0,0],[[.893,.383],[.982,.392],[1.151,.074]],(j,i)=>j?i%2?seaGreen:lapis:gilt,GLAZE,6);
 });
}

// A pierced gable with an ogee peak. The underside is solid masonry so a
// reverse orbit shows a real abutment rather than the back of a painting.
export function ogee(m,p,width,height,c,coarse){
 const outline=(side,w,h,z)=>{
  const P=(x,y)=>shift(p,side*width*x*w,height*y*h,z);
  return [P(.5,0),P(.494,.19),P(.45,.396),P(.34,.588),P(.17,.752),P(.076,.847),P(0,1)];
 };
 for(const s of sides){
  const inner=outline(s,.828,.817,.094),lip=outline(s,.886,.878,.167),outer=outline(s,1,1,.022);
  m.join(inner,lip,ivory,STONE,false);
  m.join(lip,outer,i=>i%2?gold:gilt,METAL,false);
  m.join(outer,outline(s,1,1,-.221),c,GLAZE,false);
  if(!coarse)m.join(outline(s,.934,.937,.115),outline(s,.957,.961,.087),lapis,GLAZE,false);
 }
}
