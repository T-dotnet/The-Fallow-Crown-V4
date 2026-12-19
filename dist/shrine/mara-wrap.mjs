import {TAU,sin,cos,sub,add,cross,unit,lerp,shift,tint,CLOTH,BROCADE,METAL,brass,gold,gilt} from './forge.mjs';

// One length of red wool, tucked into the cuirass below the linen shawl.
// Each row runs around the throat. The centre fold turns against the bias
// of the lower one and the upper lip dips away from the moving jaw.
// Front, side and nape heights, width, depth, bias and thread colour.
const cut=[
 [.293,.327,.341,.137,.128, .022,'59111d'],
 [.315,.338,.351,.201,.147, .022,'861016'],
 [.332,.353,.366,.208,.161, .022,'ba1f13'],
 [.340,.362,.377,.208,.157, .021,'e52c12'],
 [.348,.369,.382,.205,.151, .019,'bd1d0f'],
 [.350,.371,.385,.203,.143, .018,'79131a'],
 [.355,.376,.393,.204,.148, .014,'98101b'],
 [.360,.382,.401,.205,.155, .010,'be1812'],
 [.379,.396,.414,.194,.148, .002,'d21f0e'],
 [.384,.400,.420,.162,.135,-.001,'f03d19'],
 [.387,.404,.425,.139,.118,-.004,'9f1915'],
 [.390,.408,.429,.120,.105,-.006,'73131c'],
 [.395,.414,.438,.123,.110,-.009,'ad1817'],
 [.401,.421,.448,.120,.109,-.010,'de2412'],
 [.406,.428,.453,.105,.098,-.006,'ed3819'],
 [.406,.426,.449,.081,.078,-.002,'bd2117'],
 [.414,.415,.442,.069,.066, .000,'851216'],
 [.416,.417,.420,.039,.036, .000,'5e0f19']
];
const count=32;
function section([front,side,back,w,d,k,color],i,j){
 const a=TAU*i/count,s=sin(a),c=cos(a);
 const pleat=.003*cos(3*a+.9)+.0018*sin(5*a-.1);
 // Recede between the pauldrons. The moving chin can graze the inner
 // return on a deep nod, so only the back rises above the cuirass.
 const shoulder=Math.max(0,w-.153)*s*s;
 let y=side+(c>0?front-side:side-back)*c+(k+.005*sin(3*a+.28*j))*s;
 if(j===16&&c>0)y=.4136;
 if(j===15&&c>0)y=Math.min(y,.407+.019*(1-c)**5);
 if(j<10)y-=shoulder*.16;
 const p=[s*(w+pleat-shoulder),y,c*(d+pleat)];
 return {p,c:tint(color,.963+.04*sin(3*a)+.027*cos(5*a))};
}

// Lay the gilt thread on the two planar halves of each embroidered panel.
// The tiny diamonds sit in the cloth even as the bias changes at the back.
function border(m,rows){
 const stitch=(j,v)=>rows[j].map(({p},i)=>{
  const a=TAU*i/count;
  return shift(lerp(p,rows[j+1][i].p,v),.00068*sin(a),0,.00068*cos(a));
 });
 m.join(stitch(7,.012),stitch(7,.093),gold,METAL);
 m.join(stitch(7,.952),stitch(7,.993),gilt,METAL);
 for(let i=0;i<count;i++){
  const next=(i+1)%count,t=TAU*(i+.5)/count;
  const a=rows[7][i].p,b=rows[7][next].p,c=rows[8][next].p,d=rows[8][i].p;
  const at=(u,v,h=.00092)=>{
   const lo=Math.min(u,v),hi=Math.max(u,v),e=u>v?b:d;
   const p=a.map((x,k)=>(1-hi)*x+(hi-lo)*e[k]+lo*c[k]);
   return shift(p,h*sin(t),.00032,h*cos(t));
  };
  if(i%2){
   // A pair of narrow leaves with a straight gilt spine.
   for(const s of [-1,1]){
    m.tri(at(.5,.274),at(.5+.437*s,.819),at(.5+.124*s,.562),gold,METAL);
    m.tri(at(.5,.274),at(.5+.278*s,.39),at(.5+.437*s,.819),gilt,METAL);
   }
   m.quad(at(.5,.93),at(.558,.617),at(.5,.21),at(.442,.617),gilt,METAL);
  }else{
   const diamond=(u,v,h)=>[at(.5-u,.518,h),at(.5,.518-v,h),at(.5+u,.518,h),at(.5,.518+v,h)];
   m.join(diamond(.341,.407,.00095),diamond(.123,.221,.00136),k=>[brass,gold,gilt,gold][k],METAL);
  }
 }
}

export function fieldWrap(m){
 const rows=cut.map((row,j)=>Array.from({length:count},(_,i)=>section(row,i,j)));
 for(const [j,row] of rows.entries())for(const [i,v] of row.entries()){
  const across=sub(row[(i+1)%count].p,row[(i+count-1)%count].p);
  const rise=add(unit(sub((rows[j+1]||row)[i].p,v.p)),unit(sub(v.p,(rows[j-1]||row)[i].p)));
  v.n=unit(cross(across,rise));
 }
 for(let j=1;j<rows.length;j++)for(let i=0;i<count;i++){
  const k=(i+1)%count,lo=rows[j-1],hi=rows[j];
  const tag=j===8||j===9?BROCADE:CLOTH;
  for(const v of [lo[i],lo[k],hi[k],lo[i],hi[k],hi[i]])m.v(v.p,v.n,v.c,tag);
 }
 border(m,rows);
}
