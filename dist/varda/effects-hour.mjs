// Turn the Hour. Collapse and reopen the figure inside two brass clocks.
// Only the light crosses the intervening board, never a running skeleton.
import {TAU,PI,add,sub,mul,unit,cross,arc,up,sin,smooth} from '../shrine/forge.mjs';
import {gilt,foil,pearl,wine,stone} from '../v2/effects-paint.mjs';
import {lift,pulse} from '../v2/effects-motion.mjs';
import {support} from '../v2/effects-steps.mjs';
import {flight,grain,ribbon} from '../v2/effects-trails.mjs';

const saved=new WeakMap(),umber=[.29,.088,.029];
export function unfold(units){
 for(const a of Object.values(units))if(saved.has(a)){
  a.root.scale.copy(saved.get(a));
  saved.delete(a);
 }
}
export function reversePose(actor,s,e,t,sea,reduce){
 const root=actor.root;
 const point=support(s,t<.5?e.from:e.to,sea);
 root.position.set(...point);
 if(reduce)return;
 // The hold in the middle hides the discontinuity even on very long
 // rewinds. Preserve the distinct recruitment scale for subsequent poses.
 const fold=pulse(t,.203,.417,.573,.803);
 const turn=smooth(.158,.816,t);
 if(fold>0){
  saved.set(actor,root.scale.clone());
  root.scale.x*=1-.99999*fold;
  root.scale.z*=1-.99999*fold;
  root.scale.y*=1-.99999*fold*fold;
  root.position.y+=.806*fold*fold;
 }
 root.rotation.y-=turn*TAU;
}

function dial(f,p,r,a,phase,small=false){
 if(a<=.003)return;
 const at=(u,v)=>arc(p,u,v*r);
 if(small)for(let i=0;i<24;i++){
  const q=i*TAU/24;
  f.line(at(q,1),at(q+TAU/24,1),.037,umber,.86*a,.86*a,0,f.ink);
 }
 f.ring(p,r,.012,gilt,a,36);
 f.ring(p,.84*r,.007,foil,a*.71,32);
 for(let i=0;i<12;i++){
  const u=i*TAU/12;
  f.line(at(u,i%3?.88:.75),at(u,1.02),i%3?.008:.016,foil,a);
 }
 const needle=(u,length)=>{
  const base=at(u,.02),tip=at(u,length);
  f.line(base,tip,small?.01:.016,foil,a);
  for(const s of [-1,1])f.line(tip,at(u+s*.126,length-.14),.01,pearl,a);
 };
 needle(phase,.76);needle(.43+phase/12,.51);
 f.glow(p,r*.38,gilt,.58*a);
}

export function glimpse(f,s,eligible,target,sea,time){
 const focus=eligible.find(u=>u.at===target);
 for(const u of focus?[focus]:eligible){
  const from=lift(support(s,u.at,sea),.57),to=lift(support(s,u.echo,sea),.114);
  const alpha=focus?.98:.72,cycle=(time*.72)%1;
  const side=unit(cross(up,sub(to,from))),point=v=>flight(from,to,v,.56);
  dial(f,to,.391,alpha,-1.83*time,true);
  // Umbra underneath the light keeps the preview legible on sunlit stone.
  for(let i=0;i<14;i++)f.line(point(i/14),point((i+1)/14),.032,umber,alpha,alpha,0,f.ink);
  ribbon(f,point,gilt,.893*alpha,.019,14,0,1,foil);
  const v=.045+.898*cycle;
  const tip=point(v),base=point(Math.max(.005,v-.126));
  const head=add(tip,mul(unit(sub(base,tip)),.17));
  for(const s of [-1,1])f.line(tip,add(head,mul(side,s*.081)),.015,foil,alpha);
  f.gleam(tip,.16,pearl,alpha*sin(cycle*PI),-time);
  f.gleam(lift(to,.133),.286,foil,alpha,-time);
 }
}

function hourglass(f,p,amount,t){
 if(amount<.002)return;
 const pivot=lift(p,.852),rotation=-3.12*t;
 const radius=.142+.365*amount;
 const spread=.794*(.54+.46*amount);
 // Glass cups share a waist. Facets of foil turn inward like the leaves
 // of a shutter, while the grains travel up through the throat.
 for(const sign of [-1,1]){
  const end=lift(pivot,spread*sign);
  f.ring(end,radius,.024,gilt,amount,32);
  f.ring(lift(end,-.055*sign),radius*.95,.008,pearl,.92*amount,32);
  for(let i=0;i<16;i++){
   const a=rotation+TAU*i/16;
   const left=arc(end,a,radius),right=arc(end,a+TAU/16,radius);
   const bend=arc(pivot,a+sign*.32,.191*amount,sign*.289);
   f.ink.facet(left,right,pivot,stone,pearl,foil,amount*(i%2?.108:.172));
   if(i%2===0){
    f.line(left,pivot,.009,foil,.697*amount,.26*amount);
    f.ink.facet(left,bend,right,wine,gilt,foil,.86*amount);
    f.line(left,bend,.009,gilt,.79*amount);
    f.line(right,bend,.009,pearl,.64*amount);
   }
   if(i%4===0)f.gem(left,lift(left,.117*sign),.046,wine,foil,amount,a);
  }
 }
 for(let i=0;i<48;i++){
  const q=(2.91*t+grain(i))%1,a=i*2.39996-4*t;
  const v=2*q-1;
  const pos=arc(pivot,a,v*v*radius*(.23+.659*grain(77+i)),spread*v);
  f.line(pos,lift(pos,-.019-.056*grain(i+117)),.011,i%3?gilt:pearl,amount*sin(PI*q),.06*amount);
 }
 f.ring(pivot,.115,.026,foil,.9*amount,16);
 f.gleam(pivot,.387,foil,amount,rotation);
}

export function turnHour(f,s,e,t,sea){
 const from=lift(support(s,e.from,sea),.064),to=lift(support(s,e.to,sea),.064);
 const depart=pulse(t,.016,.174,.376,.536),arrive=pulse(t,.472,.635,.783,.988);
 const wind=pulse(t,.193,.383,.57,.788);
 const lead=smooth(.332,.583,t),tail=smooth(.421,.674,t);
 const point=v=>flight(lift(from,.852),lift(to,.852),v,.912);
 dial(f,from,.731,depart,-TAU*t*1.72);
 dial(f,to,.731,arrive,-TAU*t*1.72);
 hourglass(f,from,depart,t);hourglass(f,to,arrive,t);
 ribbon(f,point,foil,wind,.048,24,tail,lead,pearl);
 for(let i=0;i<3;i++){
  const wire=v=>arc(point(v),TAU*(2*v+i/3-t),.189*sin(PI*v),.134*sin(9*v-8*t+i*TAU/3));
  ribbon(f,wire,gilt,wind*.813,.017,21,tail,lead);
 }
 const leadPoint=point(lead),mid=point(.5*(lead+tail));
 f.glow(mid,.716,gilt,.275*wind);
 f.gleam(leadPoint,.519,pearl,.814*wind*sin(lead*PI),-TAU*t);
 f.illuminate(mid,gilt,.371*(depart+arrive)+.913*wind,.131*wind);
}
