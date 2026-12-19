import {gate} from './crown-gate.mjs';
import {arm} from './crown-blades.mjs';
import {seedvault} from './crown-hoist.mjs';
import {zero,METAL,ENAMEL} from '../shrine/forge.mjs';
import {both,ear,saffron,bronze,lapis,iron,brass,garnet,cast,relief,wheelwork,blade,
 lantern} from './crown-work.mjs';

function rampart(root,paint){
 // A small field machine between two lance standards. The centres and
 // the seven vanes foreshadow the lock in the last two engagements.
 const backing=cast(root,paint,'The Keeper’s field standard',m=>{
  for(const s of both){
   const p=(x,y,z=0)=>[s*x,y,z];
   m.lathe(p(1.567,0),[[.01,.328],[.117,.279],[.282,.177],[.639,.149],[.711,.168],
    [.747,.119],[2.073,.078],[2.132,.109],[2.356,.074]],j=>j%2?brass:iron,METAL,9);
   m.rod(p(1.563,.462),p(.341,1.866),.137,.081,bronze,METAL,8);
   m.rod(p(1.563,.482,.106),p(.341,1.865,.08),.027,.024,saffron,METAL,5);
   blade(m,p(1.559,2.206),p(1.577,2.927),.13,0,lapis);
   const flag=[p(1.544,2.177,-.042),p(.969,2.067,-.042),p(.84,.589,-.026),
    p(1.24,.877,-.022),p(1.491,.281)];
   relief(m,flag,p(1.228,1.463,.058),garnet,ENAMEL,.082);
   ear(m,p(1.232,1.018,.079),p(1.239,1.895,.085),1.1,4);
   m.rod(p(1.579,1.708),p(1.972,1.667),.068,.041,iron,METAL,7);
   lantern(m,p(1.941,1.835,-.041),.149);
   m.rod(p(.324,.004),p(.276,1.727),.142,.113,iron,METAL,7);
  }
  blade(m,[0,2.139,-.092],[0,3.03,-.073],.172,0,lapis);
 });
 const cog=cast(backing,paint,'Seven-spoked field wheel',m=>wheelwork(m,zero,.839,14,lapis),[0,1.763,.201]);
 return (t,k)=>{
  cog.rotation.z=.094*t+.84*k.wind-.652*k.fire;
  cog.rotation.x=.781*k.loss;
  cog.position.z=.201-.213*k.loss;
  cog.position.y=1.763-.576*k.loss;
 };
}
export function mechanism(root,paint,stage){
 if(stage===0)return rampart(root,paint);
 if(stage===1)return seedvault(root,paint);
 const central=gate(root,paint),arms=both.map(s=>arm(root,paint,s));
 return (t,k)=>{
  central(t,k);
  for(const update of arms)update(t,k);
 };
}
