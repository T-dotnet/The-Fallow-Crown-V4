import {TAU,cos,sin,tint,blend} from './forge.mjs';
import {FUR,LEATHER} from './materials.mjs';

// The upper wing folds over the dark opening. Keep the lower edge low
// enough to reveal the hollow from the raised battlefield camera.
export function nostril(m,at,w,h,c){
 const loop=(k,d)=>Array.from({length:10},(_,i)=>{
  const a=TAU*i/10,u=cos(a),v=sin(a);
  return at(k*w*u,k*h*v*(1+.27*u),d);
 });
 const fold=loop(1,.011),hole=loop(.78,.008);
 m.join(loop(1.28,.002),fold,i=>tint(c,i<5?1.19:.69),LEATHER);
 m.join(fold,hole,tint(c,.45),LEATHER);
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
 m.join(bow,lip,i=>tint(c,i===5||i===6?1.1:.97),FUR);
 m.join(lip,rim,blend(c,'23111c',.77),LEATHER);
 m.join(rim,gum,'693034',LEATHER);
 m.join(gum,tongue,'360f1b',LEATHER);
 m.fan(tongue,'99403e',LEATHER,[0,.021,length*.55]);
}
