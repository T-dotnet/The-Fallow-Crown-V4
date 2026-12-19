import {Forge,PI,TAU,sin,cos,METAL,ENAMEL,STEEL} from '../../shrine/forge.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {frame,leaf,rays,stone,gold,silver,sapphire,crystal,garnet,amber} from './regalia-craft.mjs';

const azure=['111f3c','152e54','326f95'];
const jade=['0c3027','13513a','4a925f'];
const pine=['0b2925','103a34','207160'];
const newLeaf=['1e3a21','44662a','94b442'];
const frost=['20345e','377fb1','a2e4ed'];
const dressed=new WeakSet();
const sides=[-1,1];

// The two combs begin just above Mara's existing gold hairpins. Sweep the
// tips back over the knot, leaving the brow, scar and loose curls untouched.
function reedCombs(m,small){
 // The band seats over the braided knot, where the locks project farther
 // than at the temples. Its centre clasp faces the player's camera.
 const band=(t,v,r=0)=>{
  const a=1.91*t,k=1.056+.123*Math.exp(-22*t*t);
  return [(.106*k+r)*sin(a),.147+.024*cos(t*PI*.5)+v,-.023-(.13*k+r)*cos(a)];
 };
 const n=small?12:22;
 const row=(h,r)=>Array.from({length:n+1},(_,i)=>band(2*i/n-1,h,r));
 const lower=row(-.006,.003),upper=row(.006,.003);
 m.join(row(-.011,-.001),lower,gold[1],METAL,false);
 m.join(lower,upper,azure[1],ENAMEL,false);
 m.join(upper,row(.011,-.001),gold[2],METAL,false);
 const tie=frame([0,.171,-.178],[0,.38,-1]);
 rays(m,tie,.038,8);
 stone(m,small,tie,.02,garnet);
 for(const s of sides){
  if(!small)for(let i=2;i<10;i++){
   const k=i*s*.094;
   m.quad(band(k,-.005,.004),band(k-.023,0,.005),band(k,.005,.004),
    band(k+.023,0,.005),gold[2],METAL);
  }
  const pin=[s*.101,.147,.023];
  for(const [i,tone] of [gold,azure,gold].entries()){
   const blade=(u,v,h)=>[
    s*(.098+.009*sin(PI*u)+(.057+.014*i)*u-.011*v+.007*h),
    .146+(.131-i*.034)*u+.015*sin(PI*u)+v*.018,
    .023-(.135+i*.009)*u+v*.016];
   leaf(m,small,blade,tone,gold,7,true);
  }
  const p=frame(pin,[s,.17,.48]);
  rays(m,p,.036,8);
  stone(m,small,p,.017,garnet,gold,1.16);
 }
}

// A reed-star pressed into the slanted cap. Follow the shallow cone of the
// original riveting so the new seat is visible from behind during combat.
function cap(m,small,s,q){
 const n=small?12:16;
 const point=(a,r,h)=>[s*(.021+q*r*sin(a)),h-.028*Math.min(1,r/.029)*sin(a),q*r*1.09*cos(a)];
 const ring=(r,h)=>Array.from({length:n},(_,i)=>point(i*TAU/n,r,h));
 const top=ring(.051,.085),inset=ring(.044,.084),boss=ring(.022,.09);
 m.join(ring(.057,.074),top,gold[1],METAL);
 m.join(top,inset,gold[2],METAL);
 m.join(inset,boss,azure[1],ENAMEL);
 m.fan(boss,azure[2],ENAMEL,point(0,0,.096));
 for(let j=0;j<8;j++){
  const a=PI*j/4;
  const tip=point(a,j%2?.03:.043,.091),root=point(a,.003,.101);
  const mid=point(a,.021,.096);
  for(const k of sides){
   const wing=point(a+k*.328,.016,.094);
   m.tri(root,wing,mid,gold[k<0?3:1],METAL);
   m.tri(wing,tip,mid,gold[k<0?2:1],METAL);
  }
 }
}

// Each hinged wing follows its own arm. The shield-side cap is broader.
function pinions(m,small,s){
 const q=s<0?1.06:.93;
 cap(m,small,s,q);
 for(const [j,tone] of [gold,azure,azure].entries()){
  const blade=(u,v,h)=>[
   s*(.021+q*(.077+.054*sin(2.16*u)+.006*j)+.011*h),
   .019+(.096-.052*j)*u-.018*sin(PI*u)+v*.031+.004*h,
   q*(.049-(.186-.011*j)*u)+.014*v];
  leaf(m,small,blade,tone,gold,8,true);
 }
 const p=frame([s*(.021+.084*q),.024,.043*q],[s*.8,.47,.56]);
 rays(m,p,.047,12);
 stone(m,small,p,.031,garnet,gold,1.05);
 if(!small){
  for(const k of [-1,1])m.oval(p(.033*k,.018,.007),[.004,.004,.004],gold[3],METAL,5,3);
 }
}

// The tip of Ivo's long kingfisher feather turns behind his cap. Keeping
// this on the head leaves the arrow, live bowstring and quiver independent.
function cockade(m,small){
 const start=[-.124,.226,.076];
 for(const [j,tone] of [pine,amber,jade].entries()){
  const vane=(u,v,h)=>[
   start[0]-(.122-j*.018)*u-.011*h,
   start[1]+(.109-j*.028)*u+.049*sin(PI*u)+v*.027,
   start[2]-(.303-j*.04)*u+v*.009];
  leaf(m,small,vane,tone,gold,9,true);
 }
 const p=frame([-.14,.232,.084],[-.88,.22,.62]);
 rays(m,p,.045,10);
 stone(m,small,p,.025,amber);
}

function leaves(m,small,s){
 // A layered collar of willow leaves, pinned above the leather shoulder
 // guard. The offset between the ranks keeps both edges visible at rest.
 for(const [i,tone] of [pine,jade,newLeaf,pine,jade].entries()){
  const a=(i-2)*.588;
  const blade=(t,v,h)=>{
   const u=a*(.58+.5*t)-.21*t+.299*v;
   const r=.045+.091*sin(t*1.58)+.009*h;
   return [s*(.013+r*cos(u)),.025-(.166-.028*Math.abs(i-2))*t+.009*h,
    (r+.008)*sin(u)];
  };
  leaf(m,small,blade,tone,gold,7,true);
 }
 const p=frame([s*.097,-.026,.059],[s*.81,.58,.55]);
 rays(m,p,.053,10);
 stone(m,small,p,.029,amber,gold,1.24);
}

// A small openwork kokoshnik braced against Sela's high knot. Its mirrored
// points echo the shape of her tideglass without covering the silver hair.
function iceComb(m,small){
 for(let i=-2;i<=2;i++){
  const blade=(u,v,h)=>[
   i*(.033+.041*u)+.029*v,
   .235+.122*u-.013*Math.abs(i)*u-.019*i*v,
   .063-.091*u-.015*i*i+.013*h];
  leaf(m,small,blade,i%2?frost:sapphire,silver,6,true);
 }
 const p=frame([0,.281,.044],[0,.66,1]);
 rays(m,p,.047,8);
 stone(m,small,p,.022,crystal,gold,1.29);
}

function rime(m,small,s){
 for(let i=-2;i<=2;i++){
  const a=i*.584;
  const facet=(t,v,h)=>{
   const u=a+.344*v;
   const r=.033+.078*sin(t*1.87)+h*.011;
   return [s*(.012+r*cos(u)),.051-(.137-.021*Math.abs(i))*t+.008*h,(r+.013)*sin(u)];
  };
  leaf(m,small,facet,i%2?sapphire:frost,silver,6);
 }
 const p=frame([s*.106,.008,.032],[s*.84,.78,.36]);
 rays(m,p,.061,12,silver);
 stone(m,small,p,.03,crystal,gold);
 if(!small)for(let j=0;j<6;j++){
  const a=j*PI/3;
  m.oval(p(.041*sin(a),.041*cos(a),.006),[.006,.006,.006],silver[3],STEEL,5,3);
 }
}

function mount(art,joint,draw,name,small,sign){
 const m=new Forge();
 draw(m,small,sign);
 const original=joint.children.find(child=>child.isMesh);
 const mesh=m.bake(joint,art.paint);
 mesh.scale.copy(original.scale);
 mesh.name=name;
}

// Geometry is built once per rig, using the existing paint and pivots. The
// initial renderer-detail uniform is unset until after the cast is built.
export function regalia(art,units,state){
 const canvas=art.gl?.domElement;
 const w=canvas?.clientWidth||globalThis.innerWidth||Infinity;
 const h=canvas?.clientHeight||globalThis.innerHeight||Infinity;
 const small=mobileDisplay()||Math.min(w,h)<=560;
 for(const [id,role,head,arm,title] of [
  ['mara','mara',reedCombs,pinions,'Mara · Winged reeds'],
  ['ivo','archer',cockade,leaves,'Ivo · Willow and amber'],
  ['sela','mage',iceComb,rime,'Sela · Winter stars']
 ]){
  // The travelling Warden shares the demo's harness. Other jobs have
  // their own hoods, crowns and pauldrons, which occupy these sockets.
  const job=id==='mara'&&state?.units?.find(u=>u.id==='mara')?.loadout?.job;
  if(job&&job!=='warden')continue;
  const a=units[id]||units[role];
  if(!a||a.id!==role||dressed.has(a))continue;
  mount(art,a.neck,head,title,small);
  for(const {sign,shoulder} of a.arms)mount(art,shoulder,arm,title+(sign<0?' L':' R'),small,sign);
  dressed.add(a);
 }
 return units;
}
