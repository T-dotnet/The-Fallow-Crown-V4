// The Glassfen carillon. Radius and coursing are in the bell tower's
// local coordinates so the red roof keeps its old footprint in battle.
import {PI,TAU,arc,shift,add,spin,lerp,tint,STONE,METAL,WOOD,gold,gilt,brass,ivory} from './forge.mjs';
import {ENAMEL} from './materials.mjs';

export function corbels(m,p,yaw){
 const F=(x,y,z)=>add(p,spin([x,y,z],yaw));
 for(const s of [-1,1]){
  const block=(x,w,y,z)=>[F(s*x,y,z),F(s*w,y,z),F(s*w,y,-.132),F(s*x,y,-.132)];
  const top=block(.284,.456,.009,.023);
  const mid=block(.301,.451,-.041,.018),base=block(.38,.435,-.136,-.003);
  m.quad(...top,ivory);
  m.join(top,mid,k=>k===0?'ca9751':'997248',METAL);
  m.join(mid,base,'b39370');
  m.quad(...base,'806754');
 }
}

export function bronzeBell(m,p){
 const yoke=shift(p,0,1.861);
 m.box(yoke,[.588,.103,.119],'4d3324',WOOD);
 for(const x of [-.21,0,.21])m.box(shift(yoke,x),[.044,.117,.127],brass,METAL);
 // Roll the lip back up into a shaded inner wall. The clapper and iron
 // shank are visible through both arcade levels on a low camera.
 const casting=[[1.456,.117],[1.272,.247],[1.247,.268],[1.266,.293],[1.308,.284],
  [1.35,.233],[1.417,.181],[1.561,.153],[1.638,.144],[1.683,.109],[1.711,.048],[1.827,.051]];
 const cast=['68432c','3d302a','a57138',gold,'cf8a38',gold,'e6a14a','be7736',gold,'b2722c',brass];
 m.lathe(p,casting,i=>cast[i],METAL,16,0,.26,null,false);
 for(const [y,r] of [[1.31,.282],[1.409,.189],[1.566,.158],[1.641,.15]]){
  m.lathe(p,[[y-.009,r-.002],[y,r+.006],[y+.008,r-.007]],i=>i?gilt:brass,METAL,16,0,0,null,false);
 }
 for(let j=0;j<12;j++){
  const a=j*TAU/12,at=(u,y,r)=>arc(p,a+u,r,y);
  const diamond=(h,w,d)=>[at(0,1.481-h,.173+h*.186+d),at(-w,1.481,.173+d),at(0,1.481+h,.173-h*.186+d),at(w,1.481,.173+d)];
  m.join(diamond(.062,.193,0),diamond(.047,.154,.007),brass,METAL);
  m.fan(diamond(.047,.154,.007),j%3?'926135':'3c514a',ENAMEL,at(0,1.481,.19));
 }
 m.rod(shift(p,0,1.271),shift(p,0,1.5),.026,.018,'68412c',METAL,8);
 m.lathe(p,[[1.157,.028],[1.198,.066],[1.251,.063],[1.273,.024]],i=>[brass,gold,'b5752a'][i],METAL,8);
}

const roof=[[2.126,.61,10],[2.185,.53,9],[2.25,.45,8],[2.331,.369,7],
 [2.41,.295,5],[2.501,.211,4],[2.612,.131,3],[2.73,.064]];
const clay=['96361e','b14621','ae4017','913218','a6431a','bd5022','a7321b'];

export function tileRoof(m,p){
 // The fascia covers the old hairline gap between eaves and entablature.
 m.lathe(p,[[2.077,.783],[2.099,.855],[2.121,.866],[2.148,.815]],
  i=>['78361e','af662c','603626'][i],WOOD,4,PI/4,0,null,false);
 for(let i=0;i<4;i++){
  const F=(u,y,w)=>add(p,spin([u*w,y,w],i*PI/2));
  for(let j=0;j<roof.length-1;j++){
   const [y0,w0,n]=roof[j],[y1,w1]=roof[j+1];
   const L=u=>F(u,y0,w0),H=u=>F(u,y1,w1);
   // A shadow bed catches the narrow joints under the overlapping tiles.
   m.quad(L(-1),L(1),H(1),H(-1),'62261b');
   for(let k=0;k<n;k++){
    const c=clay[(j*31+k*13+i*3)%clay.length];
    const u=f=>(k+f)*2/n-1;
    const a=shift(L(u(.016)),0,.009),b=shift(L(u(.982)),0,.009);
    const l=H(u(.016)),r=H(u(.982));
    const key=shift(lerp(a,b,.5),0,.009);
    const crown=shift(lerp(l,r,.5),0,.003);
    m.quad(a,key,crown,l,c,STONE);
    m.quad(key,b,r,crown,tint(c,.87),STONE);
    m.quad(L(u(.016)),L(u(.982)),b,a,'7a3122',STONE);
    m.tri(a,b,key,tint(c,1.083),STONE);
    m.tri(l,r,crown,'6a2c1e',STONE);
   }
  }
  // Standing seams follow the actual change of pitch at each course.
  m.tube(roof.map(([y,w])=>F(1,y+.012,w)),[.025,.024,.021,.022,.021,.02,.017,.015],gold,METAL,5,true);
  m.tube([F(-1,2.119,.61),F(1,2.119,.61)],.012,'c48338',METAL,5);
 }
 const finial=[[2.713,.088],[2.749,.105],[2.771,.067],[2.795,.035],[2.831,.056],[2.879,.046],[2.907,.026],[3.052,.005]];
 m.lathe(p,finial,i=>[brass,gold,'ac6231',gilt,gold,brass,gold][i],METAL,8,PI/8);
}
