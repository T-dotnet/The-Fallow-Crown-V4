import {TAU,cos,sin,tint,blend,normal} from './forge.mjs';
import {FUR,LEATHER} from './materials.mjs';

const painted=()=>globalThis.document?.documentElement?.dataset?.edition==='v3';

// Pigment follows the living muzzle. The upper lip catches a narrow
// reflection of the sky, while the underside rolls back towards the jaw.
// Keep the same fan and normals as the cut leather in the earlier editions.
export function nosePad(m,rim,color,centre){
 if(!painted())return m.fan(rim,color,LEATHER,centre);
 const hub=tint(color,.831);
 const edge=rim.map((_,i)=>{
  const rise=sin(TAU*i/rim.length);
  return blend(tint(color,.812+.383*rise),'eec5aa',.254*Math.max(0,rise)**4);
 });
 for(let i=0;i<rim.length;i++){
  const j=(i+1)%rim.length,n=normal(centre,rim[i],rim[j]);
  m.v(centre,n,hub,LEATHER);m.v(rim[i],n,edge[i],LEATHER);m.v(rim[j],n,edge[j],LEATHER);
 }
}

// The upper wing folds over the dark opening. Keep the lower edge low
// enough to reveal the hollow from the raised battlefield camera.
export function nostril(m,at,w,h,c){
 const loop=(k,d)=>Array.from({length:10},(_,i)=>{
  const a=TAU*i/10,u=cos(a),v=sin(a);
  return at(k*w*u,k*h*v*(1+.27*u),d);
 });
 const fold=loop(1,.011),hole=loop(.78,.008);
 const glazed=painted();
 m.join(loop(1.28,.002),fold,i=>glazed?
  blend(tint(c,.934+.43*sin(TAU*(i+.5)/10)),'ffe4bd',i===2?.42:0):
  tint(c,i<5?1.19:.69),LEATHER);
 m.join(fold,hole,glazed?i=>tint(c,i<5?.283:.76):tint(c,.45),LEATHER);
 m.fan(hole,'100b13',LEATHER,at(.02*w,-.08*h,.006));
}

// Work in the moving jaw's local space. A broad hinge narrows to a
// tucked chin, with the lip, gums and tongue all inside the same batch.
export function mandible(m,w,length,c,depth=1){
 const left=[[-.54,0],[-.96,.14],[-1,.38],[-.91,.63],[-.74,.84],[-.46,.959]];
 const outline=[...left,[0,1],...left.reverse().map(([x,z])=>[-x,z])];
 const row=(width,y,reach)=>outline.map(([x,t])=>[x*w*width,
  depth*(y+.018*(1-t)**2+.006*t**5),length*(.51+(t-.51)*reach)]);
 const chin=row(.61,-.064,.824),bow=row(.946,-.042,.987),lip=row(1,-.012,1);
 const rim=row(.957,.009,.977),gum=row(.844,.012,.924),tongue=row(.61,.005,.769);
 m.fan(chin,tint(c,.65),FUR);
 m.join(chin,bow,tint(c,.79),FUR);
 const shaded=painted();
 m.join(bow,lip,i=>{
  const reach=(outline[i][1]+outline[(i+1)%outline.length][1])*.5;
  return tint(c,shaded?.596+.471*reach:i===5||i===6?1.1:.97);
 },FUR);
 m.join(lip,rim,blend(c,'23111c',.77),LEATHER);
 m.join(rim,gum,'693034',LEATHER);
 m.join(gum,tongue,'360f1b',LEATHER);
 m.fan(tongue,'99403e',LEATHER,[0,.021,length*.55]);
}
