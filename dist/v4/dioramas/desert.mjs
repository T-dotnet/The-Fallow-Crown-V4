// The desert has kept a holy city up to its chin. A crowned king looks over
// his own church, and the last pool still has its palms.
import {Forge,PI,TAU,sin,cos,smooth,zero,arc,shift,mix,tint,STONE,METAL,GLOW,GLAZE,CLOTH,gold,gilt,brass} from '../../shrine/forge.mjs';
import {star,slab,rush,lily,local} from '../../shrine/road-craft.mjs';
import {ENAMEL} from '../../shrine/materials.mjs';
import {foliage} from './foliage.mjs';
import {tuft} from './terrain.mjs';
import {church,dome,cross,bell,candles,standard} from './holy.mjs';
import {sheet,column,palm,drift,motes} from './works.mjs';

const pale=['737f87','828d93','69757e'],stone=['7a858c','88929a','6e7a82'],sand=['d6a873','cc9c66','dfb684','c6925c'],beds=['b8683f','cf8c58','a5563a','dba878','c27a4a','94503c'];
const oasis={turf:['7d8a3a','8f9a44','6f7f36'],blades:['9cab46','b9bd58','7d9440','c7b85a'],soil:['8a5f38','96683d'],tufts:58,tongue:1};
const banks=new Set(['B7','C7','D7','E7','B8','E8','B9','E9','C10','D10','F8','A8','B10','E10']);
export const look={
 name:'The Buried King',table:2,crest:[[-5.5,4.2,-3.2],[-1.2,6,-4.6],[1.75,6.5,-5.1],[4.6,3.8,-5.1]],
 light:{act:'The Buried King',kind:'quarry',dusk:.03,mist:.02,horizon:'c08a4e',sunrise:'ffd98a',sky:'8f7a5c',deep:'14545a',shoal:'4aa79a',skyDistance:11.4,
  stone:['a39c8c','b3aa96','978f82','c0b69c'],wall:['7c776f','8a857c','6f6b66','959085'],lacquer:'1f5f78',leaf:'ffe0a0',glow:'ffd27a',metal:'c0913e',flame:[1.5,3,-4.2]},
 ground:{beds,rock:['6b757d','7a848a','5f6a73','858e92'],flag:pale,soil:['b87a42','a96d3b'],turf:sand,blades:['b99a4c','a38a44','cdb060'],wear:['8f8a44','d9b86a'],enamel:'1f6f86',tufts:7,tongue:1.5,
  zone:t=>banks.has(t.id)?green:look.ground,
  rough(m,r,p){for(let i=0;i<4;i++)slab(m,r,shift(p,r(-.4,.4),r(.05,.16),r(-.42,-.1)),r(.12,.3),r(.12,.26),.24,r.pick(stone),r(0,3),.05)},
  dress(m,r,p){
   // The wind combs each square into ripples and leaves a few stones.
   const a=.55+r(-.12,.12);
   for(let i=0;i<4;i++){const o=(i-1.5)*.23+r(-.03,.03),P=u=>shift(p,cos(a)*u-sin(a)*(o+.03*sin(u*9+i)),.004,sin(a)*u+cos(a)*(o+.03*sin(u*9+i)));
    for(let j=0;j<6;j++){const u=mix(-.36,.36,j/6),v=mix(-.36,.36,(j+1)/6),w=.018*sin(PI*(j+.5)/6);m.quad(shift(P(u),0,0,w),shift(P(v),0,0,w),shift(P(v),0,.012,-w),shift(P(u),0,.012,-w),r.pick(['eccb9b','e6c08b']),GLAZE)}}
   if(r()<.45)slab(m,r,shift(p,r(-.4,.4),.05,r(-.4,.4)),r(.07,.16),r(.06,.13),.08,r.pick(stone),r(0,3),.03);
  }},
 palm:{leafDark:'173a34',leafShade:'3c6b34',leafBody:'93a63c',leafLight:'f3df80',leafTurn:'d8943a',barkDark:'3a2430',barkBody:'8a5f42',barkLight:'eabf7c'}
};
const green={...look.ground,...oasis,dress:null,rough(m,r,p){for(const s of [-1,1])rush(m,r,shift(p,s*.3,0,-.3),.55,9,true)}};

// One face, cut from a hill. The gold mask has split and half of it is gone.
function king(m,r){
 const bump=(v,c,w)=>Math.exp(-(((v-c)/w)**2)),width=y=>.7*Math.sqrt(Math.max(0,1-((y-.12)/1.24)**2))*(y<-.2?1-.2*smooth(-.2,-1,y):1);
 const face=(x,y)=>{
  const a=Math.abs(x);let z=0;
  z+=.27*Math.exp(-((x/(.07+.075*smooth(.22,-.14,y)))**2))*smooth(-.24,-.15,y)*smooth(.42,-.1,y);
  z+=.06*bump(a,.115,.045)*bump(y,-.14,.05);
  z-=.15*bump(a,.27,.13)*bump(y,.17,.1);z+=.095*bump(a,.27,.12)*bump(y,.15,.06);
  z+=.1*bump(y,.34+.05*a,.05)*smooth(.6,.4,a)*smooth(.02,.09,a);
  z+=.055*bump(a,.43,.15)*bump(y,-.08,.16);
  z+=.085*bump(y,-.36,.04)*smooth(.25,.1,a)+.095*bump(y,-.475,.045)*smooth(.21,.08,a)-.07*bump(y,-.415,.02)*smooth(.27,.17,a);
  z+=.09*bump(y,-.72,.12)*smooth(.32,.08,a);
  return z;
 };
 const point=(u,v)=>{const y=mix(-1,1.02,v),a=mix(-1.72,1.72,u),w=width(y);const x=w*sin(a);return [x,y,.74*(w/.7)**.6*Math.max(-.15,cos(a))**.85*1||0]};
 const at=(u,v)=>{const q=point(u,v);if(!Number.isFinite(q[2]))q[2]=0;return [q[0],q[1],q[2]+face(q[0],q[1])*smooth(.0,.25,q[2])]};
 // The crack runs from the brow, beside the nose, to the jaw.
 const seam=y=>.1+.17*y+.05*sin(y*9)+.035*sin(y*23+1);
 sheet(m,at,(u,v)=>{
  const [x,y]=point(u,v),d=x-seam(y);
  if(d>.022)return [tint(stone[Math.floor((y+1)*4.6)%3],1-.1*Math.abs(sin((y+1)*14.4))**24),STONE];
  if(d>-.018)return ['5a3a22',STONE];
  return [Math.abs((y*9)%1)<.05?brass:y>.1&&y<.22&&Math.abs(Math.abs(x)-.27)<.15?gilt:gold,METAL];
 },72,84);
 const on=(x,y,o=.012)=>{const w=width(y),c=Math.sqrt(Math.max(0,1-(x/w)**2));const z=.74*(w/.7)**.6*c**.85;return [x,y,z+face(x,y)*smooth(0,.25,z)+o]};
 for(const s of [-1,1]){
  const lid=k=>Array.from({length:11},(_,i)=>{const u=i/10-.5;return on(s*.27+u*.27,.135-k*(.055*(1-4*u*u)),.012)});
  m.tube(lid(1),[.004,.012,.017,.02,.021,.021,.021,.02,.017,.012,.004],s<0?'143c56':'4a3a36',s<0?ENAMEL:STONE,6);
  m.tube(Array.from({length:11},(_,i)=>{const u=i/10-.5;return on(s*(.29+u*.38),.335+.05*sin((u+.5)*PI)-.02*u,.02)}),[.006,.018,.026,.03,.032,.032,.03,.028,.022,.014,.005],s<0?'143c56':stone[2],s<0?ENAMEL:STONE,6);
 }
 m.tube(Array.from({length:9},(_,i)=>{const u=i/8-.5;return on(u*.4,-.415+.02*Math.abs(u)*2,.004)}),[.003,.008,.011,.012,.012,.012,.011,.008,.003],'4a2a22',STONE,5);
 for(const s of [-1,1]){
  m.oval([s*.72,.06,.08],[.07,.19,.12],s<0?gold:stone[1],s<0?METAL:STONE,12,8,.7);
  m.lathe([s*.76,-.36,.12],[[0,.03],[.05,.085],[.12,.03]],gilt,METAL,10);m.oval([s*.76,-.4,.12],[.05,.07,.05],'b0301e',ENAMEL,8,6);
  // Ringlets fall behind the ears, bound twice in gold.
  for(let i=0;i<4;i++)for(let j=0;j<11;j++){const x=s*(.7+.13*i),y=.62-.17*j-.05*i,z=.02-.13*i+.03*sin(j*2+i);if(j<9-i*.5)m.oval([x+s*.04*sin(j),y,z],[.088,.1,.1],j===5||j===2?gilt:tint(stone[(i+j)%3],.92),j===5||j===2?METAL:STONE,9,6,.6)}
 }
 // Beard in rows of curls, with a gilded end to each.
 for(let i=0;i<9;i++){const x=(i-4)*.115,n=5-Math.floor(Math.abs(i-4)/2);for(let j=0;j<n;j++){const y=-.74-.135*j+.05*Math.abs(i-4)*.6,z=.7-.055*Math.abs(i-4)-.02*j;m.oval([x*(1-.05*j),y,z],[.066,.078,.09],j===n-1?gilt:x<seam(y)-.02?'1d5a78':stone[(i+j)%3],j===n-1?METAL:x<seam(y)-.02?ENAMEL:STONE,9,6,.65)}}
 // A crown of sun rays. Two of them are missing.
 m.lathe([0,.66,-.02],[[0,.7],[.04,.77],[.1,.73],[.26,.73],[.32,.79],[.37,.74]],i=>i===2?'1d5a78':i%2?gilt:gold,METAL,40,0,.3,null,false);
 m.lathe([0,1.0,-.02],[[0,.72],[.18,.66],[.36,.46],[.48,.2],[.54,.02]],(j,i)=>i%7===0?gilt:j%2?'8e1f1c':'a62c24',ENAMEL,28,0,.7);cross(m,[0,1.52,-.02],.52);
 // His halo is cut with a cross, and the paint has held.
 const h=[0,.3,-.28];m.ring(h,0,1.02,gold,METAL,40,'xy');m.ring(shift(h,0,0,.012),1.0,1.24,'8e1f1c',ENAMEL,40,'xy');for(const q of [1.0,1.24])m.tube(Array.from({length:41},(_,i)=>shift(h,q*cos(i*TAU/40),q*sin(i*TAU/40),.02)),.03,gilt,METAL,6);
 for(let i=0;i<28;i++){const a=i*TAU/28;m.oval(shift(h,1.12*cos(a),1.12*sin(a),.03),[.04,.04,.025],i%2?gilt:'2a8a9a',i%2?METAL:ENAMEL,7,4)}
 for(let i=0;i<17;i++){
  const a=(i-8)*TAU/17;if(i===11||i===12)continue;
  const b=[0,1.02,-.02],R=.75,h=i%2?.44:.7,L=arc(b,a-.13,R),Q=arc(b,a+.13,R),I=arc(b,a,R-.1),F=arc(b,a,R+.07,.03),t=arc(b,a,R+.2*h,h);
  m.tri(L,F,t,gilt,METAL);m.tri(F,Q,t,gold,METAL);m.tri(I,L,t,brass,METAL);m.tri(Q,I,t,brass,METAL);m.oval(t,[.035,.045,.035],i%2?'c23a1e':gilt,i%2?ENAMEL:METAL,8,5);
 }
 for(let i=0;i<13;i++){const a=(i-6)*TAU/19,p=arc([0,.84,-.02],a,.765);m.oval(p,[.05,.062,.05],i%3===0?'c23a1e':i%3===1?'2a8a9a':'ffe9a8',i%3===2?GLOW:ENAMEL,9,6)}
 const g=[0,.86,.79];m.oval(g,[.11,.14,.07],'e0482a',GLOW,14,9);m.ring(shift(g,0,0,.03),.13,.185,gilt,METAL,24,'xy');
}
function dunes(m){
 const X=6.75,Z=5.8,K=1.45,cz=-.72,wet=(x,z)=>Math.max(Math.abs(x+3)-1,Math.abs(z-2.3)-1);
 const spot=(u,v)=>{const z=(v*2-1)*Z,w=Math.min(X,X-K+(Z-Math.abs(z)));return [(u*2-1)*w,z+cz]};
 const height=(x,z,edge)=>{
  const u=x*.23+z*.34+1.2*drift(x*.3+3,z*.3),k=u-Math.floor(u),crest=k<.68?smooth(0,.68,k):smooth(1,.68,k);
  const y=.1+.36*crest*(.4+.9*drift(x*.4+7,z*.5))+.07*drift(x*1.6,z*1.6);
  return mix(mix(.045,y,smooth(0,.9,edge)),-.3,smooth(.16,-.02,wet(x,z)));
 };
 sheet(m,(u,v)=>{const [x,z]=spot(u,v),e=Math.min(u,1-u,v,1-v)*12;return [x,height(x,z,e),z]},(u,v)=>{
  const [x,z]=spot(u,v),line=sin((x*.75+z)*15+3.2*drift(x*1.3,z*1.3)),q=wet(x,z);
  return tint(q<.3?'93894e':drift(x*.5+7,z*.6)>.52?'e0b884':'cf9f6a',.9+.085*line+.1*drift(x*5,z*5));
 },150,124,GLAZE);
}
export function scenery(ctx){
 const {board:b,root,r,make,landmark}=ctx,leaves=foliage(ctx,look.palm,1.2);
 const solid=q=>{const c=b.solids.find(c=>c.id===q);return [c.x,c.y,c.z]};
 // The church stands behind every square, so it only has to go when seen from the back.
 const tall=(name,at,draw)=>{const o=make(name,at,draw);ctx.updates.push((t,s,view)=>{o.visible=cos(view.yaw)>.1&&view.span>5});return o};
 make('The dunes',zero,dunes);
 landmark('The buried king',[-1.3,3.02,-4.8],m=>{const f=new Forge();king(f,r);m.stamp(f,zero,-.34,1.2,-.08,.1)});
 tall('The sunken church',[1.75,1.96,-5.0],m=>church(m,r,{w:2.7,d:1.0,h:1.6,size:.48,bare:2}));
 standard(ctx,shift(b.point('K2'),.36,0,-.36),1.3);standard(ctx,shift(b.point('D4'),-.36,0,-.36),1.2);
 make('Fallen stones',zero,m=>{
  column(m,r,shift(solid('J1'),.18,-.02,0),2,.17,pale,{broken:.3});column(m,r,shift(solid('K1'),.1,-.02,0),2,.17,pale,{broken:.66});
  // The great bell lies where it rolled, cracked and still warm.
  const B=new Forge();bell(B,zero,1.5);B.tube([[.02,-.615,.43],[-.05,-.48,.35],[.05,-.36,.295],[-.02,-.24,.27],[.03,-.12,.25]],[.03,.026,.022,.016,.004],'ff7a2a',GLOW,5);m.stamp(B,shift(solid('H9'),-.02,.6,-.05),.15,1,.3,-.35);
  // Sand piled against the king and along the temple steps.
  for(const [x,z,w,d,k] of [[-2.75,-4.35,.62,.7,.5],[-1.35,-3.86,.95,.3,.2],[-.05,-4.5,.5,.62,.4],[-3.9,-4.8,.8,.7,.6]]){
   const y=x<-3.4?1.2:2;sheet(m,(u,v)=>{const a=u*TAU,q=v;return [x+w*q*cos(a),y+k*(1-smooth(0,1,q))+.015*sin(a*5+q*9),z-d*q*sin(a)]},(u,v)=>tint(sand[Math.floor(u*4)%4],.94+.1*v),28,8,GLAZE);
  }
  for(const q of ['B2','C1','B1','K7'])for(let i=0;i<3;i++)slab(m,r,shift(solid(q),r(-.32,.32),r(.1,.3),r(-.3,.3)),r(.2,.46),r(.2,.4),.4,r.pick([...pale,...look.ground.rock]),r(0,3),.09);
  // One dome came down off the church and stands on its side in the sand.
  const D=new Forge();dome(D,zero,.4,{kind:'blue',drum:0});m.stamp(D,shift(solid('K7'),.18,.2,.05),.5,1,.35,.62);
  for(const [x,z,k] of [[-3.3,1.75,.55],[-2.55,2.75,.62],[-3.55,2.65,.45]])lily(m,r,[x,.036,z],k);
  for(const [x,z] of [[-3.85,1.5],[-2.15,3.1],[-3.8,3.05],[-2.6,1.42],[-2.12,1.9]])rush(m,r,[x,-.02,z],r(.5,.75),12,true);
  // Ribs of something that did not reach the pool.
  for(let i=0;i<7;i++){const x=3.5+i*.3,z=3.95-.1*i,k=.7-.07*Math.abs(i-2);for(const s of [-1,1])m.tube([[x,.05,z],[x+.02,k*.55,z+s*k*.42],[x+.06,k,z+s*k*.2]],[.045,.036,.006],'88929a',STONE,7,true)}
  m.oval([5.75,.2,3.2],[.25,.14,.15],'88929a',STONE,12,7,.6);
  for(let i=0;i<22;i++){const x=r(-6,6),z=r(3.9,4.8);if(Math.abs(x)<5.4)for(let j=0;j<5;j++)tuft(m,r,[x+r(-.06,.06),.16,z+r(-.05,.05)],r(.1,.24),r.pick(look.ground.blades))}
 });
 const plant=(name,draw)=>{const m=new Forge();draw(m);const o=m.bake(root,leaves);o.name=name;return o};
 plant('The well palms',m=>{palm(m,r,shift(solid('A3'),.05,-.03,.05),3.1,{lean:[-.35,.25],k:1.12});palm(m,r,shift(solid('A3'),-.28,-.05,-.2),2.1,{lean:[-.6,-.2],k:.85,fronds:12})});
 plant('The young palm',m=>palm(m,r,[-5.35,.02,2.55],1.35,{lean:[-.35,.2],k:.85,fronds:12}));
 ctx.cutaways.push({o:plant('The far palms',m=>{palm(m,r,shift(solid('C1'),-.1,-.05,-.2),2.5,{lean:[.2,-.1],k:1});palm(m,r,shift(solid('B1'),-.3,-.05,-.1),1.7,{lean:[-.4,.1],k:.8,fronds:12})})});
 // Sand smokes off the crests.
 motes(ctx,'Blown sand',22,[-6,.4,-4,5,3.4,4.4],(m,r)=>m.quad([-.09,0,0],[0,-.006,.012],[.11,0,0],[0,.006,-.012],'ffe2a4',GLAZE),(o,p,a,b,t)=>{const u=(a+t*(.07+.06*b))%1;o.position.set(p[0]-1.5+3*u,p[1]+.25*sin(u*9+b*6),p[2]+.5*u);o.scale.setScalar(sin(PI*u)*(.6+.7*b)+.001)});
}
