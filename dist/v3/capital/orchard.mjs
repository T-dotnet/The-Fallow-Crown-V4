import {PI,TAU,arc,sin,shift,tint,blend,lerp,
 METAL,GLAZE,STONE,WOOD,LEAF,gilt,brass,rng} from '../../shrine/forge.mjs';
import {local,stamp,strut} from '../../shrine/road-craft.mjs';
import {lapis,seaGreen} from './goldsmith.mjs';

// Each crown is built from a sequence of forks. A spray starts on the
// bough above it, falls under its own weight and opens out into tapered
// individual leaves. Leave narrow cuts of sky between sprays.
export function orchard(ctx,name,p,size,seed,palette){
 const {site,make,coarse}=ctx;
 const g=site(name,p,.063),r=rng(seed);
 make(g,'Braided roots and maple leaves',[0,0,0],m=>stamp(m,[0,0,0],0,size,t=>{
  const base=[0,0,0];
  t.lathe(base,[[-.38,1.079],[.064,1.078],[.32,.981],[.49,1.03],[.566,1.047]],
   (j,i)=>j===2?lapis:i%2?'40434b':'595353',STONE,10);
  t.lathe(base,[[.443,1.068],[.494,1.066]],gilt,METAL,10,0,0,null,false);
  t.lathe(base,[[.558,1.036],[.611,.912]],seaGreen,GLAZE,10);
  const wood='61251b',shade='392025';
  function limb(path,radii,facing){
   for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j],w=radii[j-1],e=radii[j];
    t.rod(a,b,w,e,blend(shade,wood,.52+sin(facing)*.38),WOOD,w>.127?7:4,false);
    if(w>.128)for(const d of [facing,facing+1.6]){
     t.rod(arc(a,d,w*.858),arc(b,d,e*.909),w*.159,e*.173,'915036',WOOD,4,false);
    }
   }
  }
  const trunk=[[0,.56,0],[.111,1,.057],[-.148,2.126,.014],[.142,2.701,-.095],[-.224,3.29,.04]];
  limb(trunk,[.34,.238,.187,.134,.067],.53);
  for(let i=0;i<9;i++){
   const a=TAU*i/9;
   limb([trunk[1],arc(base,a,.436,.644),arc(base,a+.29,r(.68,.929),.586)],[.155,.092,.032],a);
  }
  function spray(a,d,s){
   const f=tint(r.pick(palette),r(.66,1.16));
   const b=arc(a,d,.203*s,-.297*s),c=arc(b,d+.28,.069*s,-r(.312,.831)*s);
   t.tri(a,arc(b,d+PI/2,.327*s),c,tint(f,.76),LEAF);
   t.tri(a,c,arc(b,d-PI/2,.284*s),f,LEAF);
   for(let j=0;j<(coarse?5:12);j++){
    const u=r(.018,.83),base=lerp(a,c,u),dir=r(d-2.27,d+2.27);
    const start=arc(base,dir,.093*s),edge=arc(start,dir,.19*s,-.173*s);
    const tip=arc(edge,dir,.062*s,-r(.083,.384)*s);
    const w=r(.042,.101)*s;
    t.quad(start,arc(edge,dir+PI/2,w),tip,arc(edge,dir-PI/2,w),r.pick(palette),LEAF);
   }
  }
  for(let i=0;i<12;i++){
   const order=i<7?2:i<10?3:4,a=i*2.39+.72,origin=trunk[order],width=order===2?1.67:order===3?1.38:.821;
   const joint=arc(origin,a-.37,width*.53,r(.252,.586)),end=arc(joint,a,width*.37,r(.379,.89));
   limb([origin,joint,end],[.116,.061,.022],a);
   for(let j=0;j<3;j++){
    const angle=a+(j-1)*1.333,v=arc(j?end:joint,angle,r(.306,.561),r(.147,.504));
    limb([j?end:joint,v],[.052,.009],angle);
    for(let k=0;k<(coarse?3:5);k++){
     const d=angle+TAU*k/5;
     spray(arc(v,d,r(.024,.291),r(-.125,.074)),d,r(.59,1.27));
    }
   }
  }
 }));
 return g;
}

export const crimson=['821323','a2211a','bd2813','d93016','ef5915','d7370b','f3961e'];
export const amber=['9e4813','bd4b0d','bf3a11','dc740f','f6940f','e98b25','efb025'];

// Rope ivy is rooted in the edge of a cornice. It clings to the plaster
// instead of growing across a tread or masking a stair silhouette.
export function vine(m,p,yaw,h,seed,palette,coarse){
 const P=local(p,yaw),r=rng(seed);
 for(let i=0;i<(coarse?3:6);i++){
  const x=r(-.193,.193),end=h*r(.54,1.05),s=r(-.14,.14);
  let u=P(x,0,0);
  for(let j=0;j<8;j++){
   const t=(j+1)/8;
   const v=P(x+sin(i+5.3*t)*.059+s*t,-t*end,.063*sin(t*PI)+.016);
   if(i===2)strut(m,u,v,.013,brass,WOOD,3);
   for(const sign of [-1,1]){
    const q=shift(v,.083*sign,-.108,.061);
    m.quad(u,shift(v,sign*.074,0,.082),q,shift(v,sign*.028,0,.104),r.pick(palette),LEAF);
   }
   u=v;
  }
 }
}
