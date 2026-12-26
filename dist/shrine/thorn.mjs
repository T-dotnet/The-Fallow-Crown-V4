// Thornback. The shell follows the animal's arch, with a second skin of
// scalloped lamellae. All joints are in local space, with the nose along +Z.
import {Forge,group,TAU,PI,sin,cos,clamp,smooth,mix,add,sub,mul,lerp,shift,zero,unit,METAL,GLAZE,gold,gilt,brass} from './forge.mjs';

import {skull,gaze,jaw as muzzle} from './thorn-head.mjs';
import {fluted,lock} from './thorn-craft.mjs';
import {fittings,hoof,gaiter,plume} from './thorn-coat.mjs';
import {LEATHER,ENAMEL,BROCADE,STEEL,SCALE} from './materials.mjs';

const ink='111727',blue='1a354c',azure='295365',
 skin='453539',hide='2e2530',wine='831817',scarlet='e13017',bronze='b7712e';
const sides=[-1,1];
const solid=(m,c,p,d,n=8,k=4,mode=c===skin?SCALE:c===hide?LEATHER:GLAZE)=>m.oval(p,d,c,mode,n,k,.54);
const bead=(m,p,r,c=gold)=>solid(m,c,p,[r,r,r],6,3,METAL);
const wire=(m,path,r=.004,c=gold)=>m.tube(path,r,c,METAL,5);
const meshed=(art,parent,pos,build)=>{
 const m=new Forge(); build(m);return m.bake(parent,art.paint,pos);
};
const band=(m,p,q,r,c=gold)=>m.rod(p,q,r,r*.984,c,METAL,9,false);

// A gemstone with a dark bevel, fine gilded edge and a folded centre.
function plate(m,p,center,c,outer=gold){
 const edge=p.map(v=>lerp(v,center,.125));
 const d=unit(sub(center,mul(p.reduce(add,zero),1/p.length)));
 const finish=c===blue||c===azure||c===ink?SCALE:c===wine||c===scarlet?ENAMEL:METAL;
 m.join(p,p.map(v=>sub(v,mul(d,.012))),ink,STEEL);
 m.join(p,edge,outer,METAL);m.fan(edge,c,finish,center);
}
function shell(m){
 solid(m,hide,[0,.019,-.038],[.302,.253,.43],16,8);
 for(let i=0;i<5;i++){
  const z=.143-i*.076;
  m.lathe([0,-.075,z],[[-.147,.056,.031],[-.114,.149,.053],[-.071,.21,.062],[0,.246,.067]],i=>['452622',hide,skin][i],LEATHER,9,0,.46);
 }
 solid(m,skin,[0,.038,.169],[.277,.249,.232],13,6);
 for(const s of sides){
  // Each lamella conforms to the slope of the convex shell, with its point
  // raised above the plate behind it. The gilt seam traces a broken chevron.
  const shellPoint=(a,z,extra)=>{
   const r=Math.sqrt(Math.max(.04,1-((z+.035)/.477)**2));
   return [s*sin(a)*(.305*r+extra),.053+cos(a)*(.259*r+extra),z];
  };
  for(let row=0;row<3;row++){
   for(let j=0;j<6;j++){
    const t=.28+row*.462,z=.259-j*.111+row*.009;
    const P=(u,v,r=0)=>shellPoint(t+u*.295,z+v*.154,.026+(1-v)*.016+r);
    const v=[P(-1,.54),P(.97,.56),P(1,-.28),P(.55,-.58),P(.04,-1),P(-.52,-.65),P(-1,-.39)];
    const peak=P(.02,-.16,.024);
    plate(m,v,peak,[blue,azure,blue,ink][(j+row*2)%4],j%2?brass:gold);
    // Paired strokes of turquoise and rubbed brass follow the two lowest
    // facets of each plate. Use the same triangle planes as the shell.
    const inset=(i,u)=>shift(lerp(peak,v[i],u),s*sin(t)*.0014,cos(t)*.0014);
    for(const i of [3,5]){
     m.quad(inset(i,.69),inset(4,.59),inset(4,.67),inset(i,.72),i===3?'4d948e':brass,i===3?ENAMEL:METAL);
    }
    const k=P(.01,-.21,.025);
    if(row===1){
     const n=P(0,-.66,.018);
     m.quad(P(0,.14,.018),P(-.2,-.18,.024),n,P(.2,-.18,.024),j%2?gilt:gold,METAL);
    }
    if(row===2)bead(m,k,.009);
   }
  }
  const harness=Array.from({length:10},(_,i)=>shellPoint(1.59,.316-i*.075,.051));
  m.tube(harness,.018,scarlet,LEATHER,6);
  wire(m,harness.map(p=>shift(p,0,-.014)),.004,gold);
  // A second fine tie passes under the overlapping blue-black skirt.
  wire(m,harness.map((p,j)=>shift(p,s*.011,-.038-.035*Math.abs(sin(j*PI/3)),0)),.006,brass);
  for(let i=1;i<5;i++){
   const k=shellPoint(1.05,.26-i*.111,.073);
   const v=(x,y)=>shift(k,s*(.008-y*.54),y,x);
   m.quad(v(0,.041),v(.018,.004),v(0,-.043),v(-.018,.004),gold,METAL);
  }
  for(let j=0;j<3;j++){
   const h=harness[2+j*3];
   const p=shift(h,s*.032,-.114,-.065);
   m.tube([h,shift(h,s*.036,-.052,-.015),p],[.012,.029,.006],wine,BROCADE,5);
   bead(m,shift(h,s*.018,-.015,0),.014);
  }
  fittings(m,s,shellPoint);
  for(let j=0;j<3;j++){
   const p=shellPoint(.59,.179-j*.165,.048);
   fluted(m,[p,shift(p,s*.029,.033,-.014),shift(p,s*.063,.069,-.041),
    shift(p,s*.093,.091,-.092),shift(p,s*.12,.111,-.142)],
    [.048,.043,.033,.019,.001],'crown',7);
  }
 }
 for(let i=0;i<5;i++){
  const z=.219-i*.135,y=.048+.247*Math.sqrt(1-((z+.029)/.46)**2);
  const a=[0,y,z],h=[.341,.378,.348,.299,.222][i];
  const path=Array.from({length:8},(_,j)=>{
   const u=j/7,curve=[-.094,.098,-.047,.042,-.028][i];
   return shift(a,curve*u*u,h*(u+.224*sin(u*PI)),h*(-.241*u-.613*u*u));
  });
  solid(m,ink,a,[.112,.069,.11],9,4,STEEL);
  fluted(m,path,[.088,.08,.066,.059,.044,.033,.017,.001],i===0?'crown':'spine',8);
 }
 // Gorget and enamel chest drop.
 const bandPoints=Array.from({length:17},(_,j)=>[.275*sin(j/16*PI-PI/2),-.031-.134*sin(PI*j/16),.209+.125*sin(PI*j/16)]);
 m.tube(bandPoints,.026,wine,LEATHER,7);
 wire(m,bandPoints.map(p=>shift(p,0,.012,.019)),.005,gold);
 plate(m,[[0,-.103,.356],[.08,-.161,.331],[0,-.255,.367],[-.08,-.161,.331]],[0,-.17,.392],gold,gilt);
}
function limb(art,parent,side,front){
 const thigh=group(parent),shank=group(thigh),foot=group(shank);
 const f=front?1:-1;
 meshed(art,thigh,zero,m=>{
  // The hind haunch fills the back of the plate. A leaner foreleg
  // leaves a hollow behind the raised knee as the boar winds up.
  m.lathe(zero,[[-.268,.051,.063],[-.213,.086,.09,0,-f*.012],
   [-.136,.108,front?.11:.135,0,f*.019],[-.04,.113,.118],[.046,.079,.092]],skin,SCALE,8,0,.52);
  m.lathe(zero,[[-.157,.112,.117],[-.136,.122,.131],[-.015,.134,.15],[.043,.118,.136],[.086,.068,.084]],i=>[gold,blue,azure,ink][i],SCALE,10,0,.42);
  const P=(x,y,z)=>[side*x,y,z];
  plate(m,[P(.123,.041,0),P(.11,-.032,.121),P(.091,-.154,.074),P(.119,-.2,0),P(.091,-.154,-.074),P(.11,-.032,-.121)],P(.154,-.06,0),ink,gold);
  // The gilded tree matches the arch in the shrine.
  const Q=(u,v)=>P(.159-.035*Math.abs(v),-.06+.107*v,.066*u);
  wire(m,[Q(0,.71),Q(0,0),Q(0,-.92)],.0046,gilt);
  for(const sign of sides)for(const h of [-.42,.005]){
   m.quad(Q(0,h),Q(.18*sign,h+.23),Q(.53*sign,h+.36),Q(.32*sign,h+.12),gold,METAL);
  }
  bead(m,Q(0,.51),.012,gilt);
 });
 meshed(art,shank,zero,m=>{
  m.lathe(zero,[[-.24,.051,.057],[-.183,.068,.07],[-.11,.064,.074,0,-f*.01],
   [-.035,.083,.089],[.04,.064,.071]],skin,SCALE,8,0,.61);
  m.lathe(zero,[[-.183,.079],[-.167,.089],[-.131,.079],[-.068,.092],[-.05,.094]],j=>[gold,ink,blue,brass][j],STEEL,9);
  solid(m,bronze,[0,-.004,.047*f],[.081,.082,.054],8,4,METAL);
  gaiter(m,side);
  for(let i=-2;i<=2;i++){
   const q=[.069*side,-.166,i*.025];
   lock(m,q,shift(q,.026*side,-.068-.011*cos(i),-.022),[side,.06,.31],.017,hide,.168);
  }
 });
 meshed(art,foot,zero,hoof);
 return {thigh,shank,foot,side,front};
}
// The company stands tall on long legs, and so does the herd. Segment length
// and shoulder height are shared by the meshes and the planted-foot solver.
export const span=.258;
const stand=.1,short=.222;
// Draw each leg out to the longer segments. The hind cannon bows back into
// a hock, so the near and far pairs no longer fold as mirror images.
export function stretch(legs){
 for(const {thigh,shank,front} of legs)for(const part of [thigh,shank]){
  const mesh=part.children.find(n=>n.isMesh);
  mesh.geometry.scale(1,span/short,1);
  if(front||part!==shank)continue;
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const t=clamp(-p.getY(i)/span);
   p.setZ(i,p.getZ(i)-.062*sin(PI*t));
  }
  p.needsUpdate=true;
 }
}
export function thornback(art){
 const root=group(art.actors),rig=group(root),body=group(rig),neck=group(body,[0,.003,.31]),jaw=group(neck,[0,-.1,.063]),tail=group(body,[0,-.009,-.379]);
 meshed(art,body,zero,shell);
 meshed(art,neck,zero,skull);
 const eyes=meshed(art,neck,[0,.019,0],gaze);
 meshed(art,jaw,zero,muzzle);
 meshed(art,tail,zero,m=>{
  // Curl the brush above the raised lip behind H2. Its root, length and
  // joint remain in the campaign pose so a retreat still swings the tuft.
  const p=[[0,0,0],[.008,.076,-.049],[.014,.146,-.103],[.028,.187,-.157],
   [.042,.174,-.218],[.037,.139,-.255],[.021,.096,-.261],[0,.078,-.233]];
  m.tube(p,[.076,.061,.041,.038,.034,.026,.018,.002],blue,SCALE,8);
  plume(m);
  for(let i=1;i<4;i++)band(m,p[i],lerp(p[i],p[i+1],.21),.074-i*.014);
 });
 const legs=sides.flatMap(s=>[true,false].map(f=>limb(art,rig,s,f)));
 stretch(legs);
 for(const {thigh,foot} of legs){
  thigh.rotation.order='ZXY';foot.rotation.order='XZY';
 }
 const a={id:'thorn',royalBoar:true,root,rig,body,neck,jaw,eyes,tail,legs};
 a.animate=(...args)=>poseThorn(a,...args);
 poseThorn(a,0);
 return a;
}
const pulse=(a,b,c,t)=>smooth(a,b,t)*(1-smooth(b,c,t));
// The shell lands on its rim before the horns touch the ground. During
// the roll we solve the exact lowest point rather than guessing a pivot.
function settle(a){
 a.rig.position.y=0;
 let bottom=0;
 a.rig.traverse((node)=>{
  node.updateMatrix();
  if(node===a.rig)node.matrixWorld.copy(node.matrix);
  else node.matrixWorld.multiplyMatrices(node.parent.matrixWorld,node.matrix);
  if(!node.isMesh)return;
  const e=node.matrixWorld.elements,v=node.geometry.attributes.position.array;
  for(let i=0;i<v.length;i+=3){
   const y=e[1]*v[i]+e[5]*v[i+1]+e[9]*v[i+2]+e[13];
   if(y<bottom)bottom=y;
  }
 });
 a.rig.position.y=-bottom-.001;
 a.rig.updateWorldMatrix(true,true);
}
export function poseThorn(a,time=0,event=null,progress=1,options={}){
 const {dead=false,reduce=false,moving=false,travel,height=0,life:vital}=options;
 const {rig,body,neck,jaw,eyes,tail,legs}=a,t=clamp(progress);
 const e=event||{},attacks=e.actor==='thorn'&&e.kind==='charge'||e.attacker==='thorn';
 const parried=attacks&&['parry','counter'].includes(e.kind);
 const hit=e.hits?.includes('thorn')||e.damage?.some?.(d=>d.id==='thorn'&&d.amount>0);
 const fallen=e.defeated?.includes('thorn')||e.kind==='defeat'&&e.actor==='thorn';
 const contact=e.kind==='counter'?.61:.46;
 const death=fallen&&!reduce?smooth(contact,1,t):dead||fallen?1:0;
 // A settled body can stay on the board through several more turns.
 if(death===1&&a.settled)return;
 a.settled=death===1;
 const wind=attacks&&!reduce&&death<1?pulse(0,.23,.42,t):0;
 const drive=attacks&&!reduce&&death<1?pulse(.21,.46,.74,t):0;
 // On a block the central horn catches the shield's lower rim. Shorten
 // the lunge and lift the snout so it cannot pass under Mara's guard.
 const brace=parried?drive:0;
 const stop=brace*(e.kind==='counter'?.177:.151);
 const recoil=(hit||parried)&&!reduce&&death<1?pulse(contact-.02,contact+.108,.96,t):0;
 const walking=!reduce&&death===0&&!attacks&&(!e.actor||e.actor==='thorn')&&
  (moving||e.kind==='enemy-move'||e.kind==='move');
 const distance=walking?(travel??(t*Math.max(1,(e.path?.length||2)-1))):0;
 const move=walking?Math.min(1,Math.min(t,1-t)*9):0;
 // Dampen the amplitude, keeping the idle oscillator's phase continuous
 // even if the finishing blow comes late in the encounter.
 const phase=distance*1.5,life=reduce?0:(1-death)*(1-brace);
 const wave=(rate,offset=0)=>life*sin(time*rate+offset);
 // A battle asks for flanks and a head that can be seen moving from the court.
 const calm=vital?.calm||0;
 const breathe=wave(2.15)*(.01+.013*calm),slump=smooth(.49,.96,death);
 const roll=1.38*smooth(.16,.88,death)+.136*pulse(.7,.87,1,death);
 const bounce=.016*Math.abs(sin(phase*TAU))*move;
 rig.position.set(.13*death,.422+stand+breathe-.071*wind-.033*drive-.026*recoil+bounce,-.079*wind+.222*drive-stop-.152*recoil);
 rig.rotation.set(0,0,roll);
 body.rotation.set(.028*calm*wave(2.15,-.3)+.109*wind+.052*drive-.053*brace-.173*recoil+.024*wave(2.15)+.045*move*sin(phase*TAU*2)-.33*clamp(height,-.7,.7)*drive,
  .034*wave(1.19)+.069*move*cos(phase*TAU),-.17*recoil+.047*move*sin(phase*TAU));
 neck.position.set(-.102*slump,.003-.02*slump,.31+.037*slump);
 neck.rotation.set(.1*calm*wave(2.15,-.65)+.112+.044*wave(2.15,-.65)+.097*wind-.112*drive-.246*brace-.28*recoil+.108*death,.19*calm*wave(.53)+.092*wave(1.08)+.15*recoil-.465*slump,-.045*wave(.84)-.194*recoil-.314*slump);
 jaw.rotation.x=.034+.017*wave(2.15)+.26*wind+.42*drive+.25*recoil+.097*death;
 const blink=life*(1-drive)*pulse(4.86,4.92,5.04,time%5.21);
 eyes.scale.y=Math.max(.001,(1-blink+.17*drive)*(1-smooth(.09,.69,death)));
 eyes.visible=eyes.scale.y>.03;
 tail.rotation.set(.09*life*cos(time*2.3)+.49*wind,-(.27+.25*calm)*wave(1.71)+.3*move*sin(phase*TAU),0);
 for(const {thigh,shank,foot,front,side} of legs){
  const dir=front?1:-1;
  // Diagonal pairs alternate. During support the backward speed exactly
  // cancels forward motion of the body, even when the path is eased.
  const step=(phase+.16+(side===dir?.5:0))%1;
  const lift=step<.56?0:move*Math.pow(Math.sin(PI*(step-.56)/.44),1.3);
  const reach=step<.56?(.28-step)/1.5:(smooth(.56,1,step)-.5)*.56/1.5;
  const drape=.128*side;
  const y=(rig.position.y-.074-lift*.108)/cos(drape);
  const z=.043*dir+move*reach+.079*wind-.136*drive+.613*stop+.07*recoil;
  const d=Math.min(2*span,Math.hypot(y,z)),angle=Math.atan2(-z,y),bend=Math.acos(d/(2*span));
  const fold=smooth(0,.61,death);
  const upper=mix(angle+dir*bend,dir*1.19+.129*side,fold);
  thigh.position.set(side*.206,0,dir*.198);
  thigh.rotation.set(upper,0,mix(drape,side<0?-.258:-.53,fold));
  shank.position.set(0,-span,0);
  shank.rotation.x=mix(-2*dir*bend,-dir*1.93,fold);
  foot.position.set(0,-span,0);
  foot.rotation.set(-upper-shank.rotation.x+.092*lift-.58*death,.14*side,-thigh.rotation.z);
 }
 // Pose secondary movement before fitting the skin to its final joints.
 options.hooves?.(a,options);
 a.placeLegs?.();
 if(death>0)settle(a);
}
