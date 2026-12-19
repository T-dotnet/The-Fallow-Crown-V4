// Metalwork, grooved keratin and folded locks are built into the existing
// joint batches. No individual rivet, hair or ridge needs a separate mesh.
import {TAU,add,sub,mul,lerp,shift,unit,cross,blend,tint,cos,sin,normal,METAL} from './forge.mjs';
import {HORN,ENAMEL,STEEL,FUR} from './materials.mjs';

export const gilt='ffd478',leaf='e69a3c',brass='a66324',shade='592b1d',red='a41915';
export const navy='10243b',teal='28536c',dark='19141f',ivory='ffe5ac';
export const both=[-1,1];
export const mirror=s=>(x,y,z)=>[x*s,y,z];

// A raised, curved setting with a shadow under the gilt border.
export function inset(m,path,center,col=navy,material=ENAMEL,outer=leaf){
 const lower=path.map(v=>shift(v,0,-.008,-.004));
 const edge=path.map(v=>lerp(v,center,.094));
 const inner=path.map(v=>lerp(v,center,.177));
 m.join(lower,path,shade,STEEL);
 m.join(path,edge,(i)=>i%3?outer:gilt,METAL);
 m.join(edge,inner,brass,METAL);
 m.fan(inner,col,material,center);
}

export function lozenge(m,base,left,tip,right,heart,tones=[brass,gilt,leaf,shade],mat=METAL){
 const p=[base,right,tip,left];
 for(let i=0;i<4;i++)m.tri(p[i],p[(i+1)%4],heart,tones[i%tones.length],mat);
}

// The highlight follows the bend of the bristle. Use broad dark locks at
// the roots, then shorter honey or russet tips along the direction of growth.
export function lock(m,p,q,wing,r,col,lit=.25){
 const tangent=unit(sub(q,p));
 const edge=mul(unit(cross(tangent,wing)),r);
 const face=unit(cross(edge,tangent));
 const a=add(p,edge),b=sub(p,edge);
 const mid=add(lerp(p,q,.471),mul(face,r*.92));
 const l=add(mid,mul(edge,.611)),h=sub(mid,mul(edge,.61));
 const ridge=add(mid,mul(face,r*.41));
 m.quad(p,a,l,ridge,col,FUR);
 m.quad(b,p,ridge,h,tint(col,.71),FUR);
 m.tri(l,ridge,q,blend(col,'efbc72',lit),FUR);
 m.tri(ridge,h,q,tint(col,1.08),FUR);
}

const shades={
 tusk:['b67a46','e7bf83','f3dfb2','fff0c8'],
 crown:['412728','8b4b2c','dcaa6a','fae9be'],
 prow:['723817','b66b24','edb553','fff0b4'],
 spine:['30232b','62372d','aa6e42','efd598']
};
// Parallel-transport the cross-section, taper the grooves at the tip and
// bias the rings toward the root. The tusks grow paler as the tooth wears.
export function fluted(m,path,width,kind='crown',n=9){
 const colors=shades[kind],tooth=kind==='tusk',metal=kind==='prow';
 const finish=metal?METAL:HORN,steps=path.length-1;
 let old,previous,axis=Math.abs(unit(sub(path[1],path[0]))[2])>.883?[1,0,0]:[0,0,1];
 for(let j=0;j<=steps;j++){
  const p=path[j],u=j/steps;
  const dir=unit(sub(path[Math.min(j+1,steps)],path[Math.max(0,j-1)]));
  const across=unit(cross(dir,axis));
  axis=unit(cross(across,dir));
  const k=Math.min(2,Math.floor(u*3));
  const col=blend(colors[k],colors[k+1],u*3-k);
  const a=Array.from({length:n},(_,i)=>{
   const angle=TAU*i/n+.039*j;
   const r=width[j]*(1-(i%3?0:.103)*(1-u));
   return add(p,mul(add(mul(axis,cos(angle)),mul(across,sin(angle)*.86)),r));
  });
  if(old){
   const ring=(v,r)=>a.map((q,i)=>lerp(lerp(path[j-1],p,v),lerp(old[i],q,v),r));
   // Blend the horn along its growth, preserving broad lateral facets.
   // The fine interruptions below are the rings, not colour bands.
   for(let i=0;i<n;i++){
    const j=(i+1)%n,norm=normal(old[i],old[j],a[j]);
    const sun=i%3===0?(tooth?.923:.776):i%2?.971:1.103;
    const base=tint(previous,sun),tip=tint(col,sun);
    m.v(old[i],norm,base,finish);m.v(old[j],norm,base,finish);m.v(a[j],norm,tip,finish);
    m.v(old[i],norm,base,finish);m.v(a[j],norm,tip,finish);m.v(a[i],norm,tip,finish);
   }
   if(j===1&&!tooth){
    const l=ring(.266,1.02),r=ring(.467,1.079),b=ring(.886,1.052);
    m.join(l,r,brass,METAL);m.join(r,b,leaf,METAL);
    m.join(b,ring(.941,1.001),gilt,METAL);
   }else if(j<steps-1&&(!tooth||j===2||j===4)){
    const peak=ring(.461,1+(tooth?.034:.099)*(1-u*.69));
    m.join(ring(.315,1.001),peak,tint(col,tooth?.822:.535),finish);
    m.join(peak,ring(.516,1.002),tint(col,1.159),finish);
   }
  }
  if(j===steps)m.fan(a,colors[3],finish);
  old=a;previous=col;
 }
}
