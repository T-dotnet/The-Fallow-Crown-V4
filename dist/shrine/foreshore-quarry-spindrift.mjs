// The open water on either side of Sela's bridge never quite stops.
// Each floe has a faceted submerged foot, a slanted crown and a broken
// crescent of foam. Lay the other crests where the flow meets the cliffs.
import {TAU,rng,shift,lerp,arc,FOAM} from './forge.mjs';
import {FROST,forge} from './foreshore-quarry-craft.mjs';

const milk=['95efff','7dd9f7','7ccfec','b6faff','8ddfff','dcefff'];
const deep=['1a80ad','286f9c','348db2','3bb7d5','42afd2','7cd7e4'];
const crest=['dbf9f4','ceffff','85ede8','69d8dc','65dde5'];

function skim(m,r,p,radius,n){
 for(let i=0;i<n;i++){
  const t=r(0,TAU),w=r(.022,.069),a=r(.144,.629);
  const x=radius*r(.767,1.581),c=r.pick(crest);
  const q=(f,d)=>arc(p,t+a*f,x+w*d,.027+.017*f);
  m.tri(q(0,0),q(.43,.11),q(.441,1),c,FOAM);
  m.quad(q(.441,1),q(.43,.11),q(.831,-.36),q(.84,.24),c,FOAM);
  m.tri(q(.84,.24),q(.831,-.36),q(1,-.38),c,FOAM);
 }
}
function shard(m,r,p,w,h){
 const n=6,a=r(-.361,.361),dx=w*r(-.717,.492),dz=w*r(-.57,.338);
 const edge=(t,k,bias)=>Array.from({length:n},(_,i)=>{
  const u=t+r(-bias,bias),v=arc(p,a+(i+r(-.124,.124))*TAU/n,w*k*r(.891,1.167),u*h);
  return shift(v,dx*u,0,dz*u);
 });
 const A=edge(-.236,1,.065),B=edge(.376,.736,.161),C=edge(.792,.344,.073);
 const tip=shift(p,dx,h,dz);
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  m.tri(A[i],A[j],B[i],r.pick(deep),FROST);
  m.tri(A[j],B[j],B[i],r.pick(deep),FROST);
  m.tri(B[i],B[j],C[i],r.pick(deep),FROST);
  m.tri(B[j],C[j],C[i],r.pick(milk),FROST);
  m.tri(C[i],C[j],tip,r.pick(milk),FROST);
  if(i%2!==0){
   const q=lerp(A[i],B[i],.518);
   m.tube([q,B[i],C[i],tip],[.008,.018,.022,.007],r.pick(crest),FROST,3);
  }
 }
}
function drift(m){
 const r=rng(65217);
 for(const [x,z,w,h] of [
  // Glass turn, below the relay.
  [3.593,1.187,.276,.673],[3.711,3.546,.418,.961],[3.052,5.442,.271,.479],
  [4.862,5.823,.402,.747],[-.973,2.117,.343,.584],[-.792,-.762,.28,.422],
  // Eastern outlet.
  [6.179,8.314,.523,.986],[7.429,8.763,.299,.449],[4.227,8.636,.309,.578],
  [10.584,5.361,.436,.847],[11.318,4.881,.516,1.361],
  // The workers' quay.
  [-.781,9.041,.349,.677],[-2.219,9.217,.522,1.018],[-2.774,10.289,.264,.571],
  [-4.907,8.156,.289,.537],[-6.674,6.792,.487,.884],[-8.673,5.361,.359,.686],
  [-9.646,5.861,.307,.371],[-.771,-7.069,.384,.719],[1.113,-6.789,.64,1.282],
  [1.737,-7.884,.198,.589],[7.081,-7.476,.312,.879]
 ]){
  const p=[x,.012,z];
  shard(m,r,p,w,h);
  for(let i=0;i<4;i++)shard(m,r,arc(p,i*TAU/4+r(-.64,.371),w*r(.714,1.286)),w*r(.211,.484),h*r(.214,.596));
  skim(m,r,p,w,14);skim(m,r,p,w*1.94,7);
 }
}
function riffles(m,board){
 const r=rng(1866),cells=new Set(board.cells.map(({p})=>p[0]+' '+p[2]));
 for(const {id,p} of board.cells)for(const [x,z] of [[1,0],[-1,0],[0,-1],[0,1]]){
  if(cells.has((p[0]+x)+' '+(p[2]+z)))continue;
  const ice=board.frost.includes(id);
  const foot=[p[0]+x*(ice?.57:.813),.026,p[2]+z*(ice?.57:.813)];
  for(let i=0;i<6;i++){
   const k=r(-.526,.491),t=r(-.096,.238),d=r(.069,.317),w=r(.027,.077);
   const v=(a,b)=>shift(foot,z*(k+a*d)+x*(t+b*w),a*.012,-x*(k+a*d)+z*(t+b*w));
   const c=r.pick(crest);
   m.tri(v(-1,0),v(.01,.691),v(.05,-.36),c,FOAM);
   m.tri(v(.01,.691),v(.05,-.36),v(.98,.411),c,FOAM);
  }
 }
}
export function spindrift(art,paint,board){
 const glass=forge(art.solids,paint,'The thaw · stranded glass',drift);
 const foam=forge(art.hidden,paint,'The thaw · white water',m=>riffles(m,board));
 return level=>{
  glass.position.y=level;
  foam.position.y=level;
  if(art.u?.sea)art.u.sea.value=level;
  if(art.u?.tide)art.u.tide.value=.17+level;
 };
}
