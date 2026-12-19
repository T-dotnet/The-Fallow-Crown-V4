// The old boar's rack forks at the outer cheek horns. Its forehead
// remains the contact point of the charge, clear of the jewellery.
import {TAU,sin,cos,shift,add,mul,sub,lerp,unit,cross,blend,tint,METAL} from '../../shrine/forge.mjs';
import {HORN} from '../../shrine/materials.mjs';
import {direct,engrave,sides,reflect,wire,drop,brass,gold,teal,red} from './foes-craft.mjs';

const root='603422',bone='f1d6a0';

// Each antler has a single continuous ridge. Parallel transport keeps
// the growth marks aligned while the main beam curves towards the back.
function branch(m,knots,widths,stem=false){
 const n=stem?9:6;
 let axis=[0,0,1],last;
 for(let j=0;j<knots.length;j++){
  const p=knots[j],dir=unit(sub(knots[Math.min(knots.length-1,j+1)],knots[Math.max(0,j-1)]));
  const across=unit(cross(dir,axis));
  axis=unit(cross(across,dir));
  const next=Array.from({length:n},(_,i)=>{
   const a=TAU*i/n;
   return add(p,mul(add(mul(axis,cos(a)),mul(across,.805*sin(a))),widths[j]*(i%3?.913:1)));
  });
  const col=blend(stem?root:'9d6d43',bone,.119+.881*j/(knots.length-1));
  if(last)m.join(last,next,i=>tint(col,i%3===0?.728:1),HORN);
  if(stem&&j>0&&j<knots.length-2){
   const ring=f=>next.map((q,i)=>lerp(lerp(knots[j-1],p,f),lerp(last[i],q,f),1.052));
   m.join(ring(.33),ring(.41),tint(col,.65),HORN);
   m.join(ring(.41),ring(.52),tint(col,1.14),HORN);
  }
  if(j===knots.length-1)m.fan(next,bone,HORN);
  last=next;
 }
}
function rack(m,s){
 const F=reflect(s),high=s<0?.028:0;
 // The beam begins within the curve at the cheek, then clears the
 // smaller ivory tine beneath it. Keep the span under a single tile.
 const beam=[F(.316,.251,-.036),F(.354,.293,-.064),F(.399,.344,-.096),
  F(.423,.411,-.161),F(.416,.497,-.224),F(.383,.554,-.26),
  F(.339,.596+high,-.272),F(.278,.651+high,-.261)];
 branch(m,beam,[.025,.031,.034,.029,.023,.019,.011,.001],true);
 // One forward prong has snapped. Its short gold ferrule echoes the
 // binding at the base of each spine on the boar's coat.
 const fork=[beam[2],F(.401,.40,-.03),F(.393,.48,.017)];
 const points=s>0?fork:[...fork,F(.361,.54,.023)];
 branch(m,points,s>0?[.025,.021,.014]:[.025,.021,.013,.001]);
 if(s>0)m.rod(lerp(fork[1],fork[2],.673),fork[2],.018,.016,gold,METAL,8);
 branch(m,[beam[3],F(.474,.458,-.124),F(.485,.531,-.139),F(.462,.603,-.173)],
  [.021,.018,.012,.001]);
 branch(m,[beam[4],F(.419,.529,-.303),F(.382,.565,-.395)],[.018,.011,.001]);
 const pin=lerp(beam[1],beam[2],.53);
 for(const [u,v] of [[.217,.397],[.613,.836]]){
  m.rod(lerp(beam[1],beam[2],u),lerp(beam[1],beam[2],v),.034,.036,gold,METAL,9,false);
 }
 const link=[pin,shift(pin,s*.036,-.018,.029),shift(pin,s*.046,-.078,.034)];
 wire(m,link,.0046,brass);
 drop(m,link.at(-1),.012,.025,s<0?teal:red);
}
export function armThorn(a){
 engrave(direct(a.neck),m=>{
  for(const s of sides)rack(m,s);
 });
 a.neck.name='Ivory rack';
 a.body.name='Thornback mantle';
}
