// Keep the ochre accents in each lock attached to its turn. Elliptical
// cross sections give a broad painted plane and a fine raised edge.
import {CatmullRomCurve3,Vector3} from '../shrine/vendor/three.module.min.js';
import {TAU,sin,cos,unit,sub,add,mul,cross,mix,blend,tint,FUR,CLOTH,METAL} from '../shrine/forge.mjs';

const turns=[0,.28,.43,1.26,2.49,3.98,5.26];
export function wave(m,knots,widths,dye,light,side,count,phase){
 const path=new CatmullRomCurve3(knots.map(p=>new Vector3(...p))).getPoints(count).map(p=>p.toArray());
 let prev;
 for(let i=0;i<=count;i++){
  const p=path[i],t=i/count,f=t*(widths.length-1),j=Math.min(Math.floor(f),widths.length-2);
  const w=mix(widths[j],widths[j+1],f-j),along=unit(sub(path[i+1]||p,path[i-1]||p));
  const h=unit(cross(along,sub(p,[0,.117,-.061]))),v=unit(cross(h,along));
  const swing=.61*cos(phase+4.86*t)*side;
  const stripe=Math.max(.02,sin(Math.PI*t))*(.76+.24*cos(phase+7*t));
  const row=turns.map((a,k)=>{
   const x=sin(a+swing),z=cos(a+swing),n=unit(add(mul(h,x*.6),mul(v,z)));
   const q=add(p,add(mul(h,x*w),mul(v,z*.6*w)));
   const sheen=k===1?.76:k===2?.14:k===6?.3:.05;
   const c=tint(blend(dye,light,sheen*stripe),(.79+.25*z)*(.91+.15*stripe));
   return {q,n,c};
  });
  if(prev)for(let k=0;k<row.length;k++){
   const j=(k+1)%row.length;
   for(const o of [prev[k],prev[j],row[j],prev[k],row[j],row[k]])m.v(o.q,o.n,o.c,FUR);
  }
  prev=row;
 }
}

// Fold a fine linen collar inside each existing mantle. The top roll
// dips below the chin and rises behind the ears as the head turns.
export function collar(m,lamp,pivot){
 const cut=lamp?['461520','611a23','852422','ad331d','882823','f9b554','98241a','752322','491518']:
  ['102235','132d40','215163','367b80','122e40','d4a64a','225466','142d40','121c35'];
 const levels=lamp?
  [[-.087,.066,.067],[-.059,.051,.049],[-.046,.054,.050],[-.036,.056,.052],
  [-.033,.056,.052],[-.029,.056,.052],[-.027,.056,.052],[-.023,.052,.047],[-.026,.034,.031],[-.066,.031,.026]]:
  [[-.087,.103,.089],[-.059,.099,.083],[-.046,.091,.079],[-.036,.083,.072],
  [-.033,.081,.068],[-.029,.080,.068],[-.027,.08,.068],[-.023,.074,.064],[-.028,.039,.031],[-.066,.036,.028]];
 const count=22;
 let prev;
 for(const [j,[height,w,d]] of levels.entries()){
  const row=Array.from({length:count},(_,i)=>{
   const a=TAU*i/count,c=cos(a),s=sin(a);
   const wave=.005*sin(3*a+.22*j+.3)+.0025*cos(5*a-.24*j);
   if(lamp){
    // Keep Lida's silk close to the throat. The gilt edge rises under
    // the higher fold of the scarf before turning behind the jaw.
    const rise=.012+.011*(1-c)+.056*s*Math.max(s,0)*Math.max(c,0);
    return [w*s,pivot+height+rise+.34*wave,(d+.18*wave)*c-.005];
   }
   // Marko's outer roll dips one panel right of centre. Tuck the inner
   // facing below that fold so its gilt lip cannot poke through the V.
   const tuck=.014*Math.max(0,1-.5*Math.abs(i-1));
   return [w*s,pivot+height+.016*(1-c)+.004*s+wave-tuck,(d+wave*.53)*c-.007];
  });
  if(prev)m.join(prev,row,i=>tint(cut[j-1],.92+.11*cos(1.42*i+j*.3)),j===6?METAL:CLOTH);
  prev=row;
 }
}
