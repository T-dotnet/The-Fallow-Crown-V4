// The Last Key. The regent has one hour, divided into the bridge's eight
// watches. The palace dial carries the same trefoil and wards as Veyra's
// lance. The two lifting chains restrain the two wings independently.
import {Forge,PI,TAU,cos,sin,shift,zero,lerp,tint,smooth,clamp,
 METAL,STONE,GLAZE,GLOW,ENAMEL,gilt,gold,brass} from '../shrine/forge.mjs';
import {joint,carve,seal,wire,leaf,light,bole,blue,deep,red,darkRed,sides} from '../shrine/foreshore-veyra-craft.mjs';
import {imperialKey} from '../shrine/foreshore-veyra-regalia.mjs';
import {crossKey} from '../shrine/foreshore-bridge-stone.mjs';

const dark='101a32',steel='293b57',aqua='187d89',glass='63e7c6',linen='fff1b6';
const hour=TAU/8;
// Local dial coordinates. +Z is the raised face, zero is twelve o'clock.
const radial=a=>(x,y,z)=>[x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),z];
const ring=(m,p,ri,ro,c,n=48,material=METAL)=>m.ring(p,ri,ro,c,material,n,'xy');
function rim(m,p,ri,ro,d,n=48,shine=light){
 const bevel=Math.min((ro-ri)*.28,d*.38);
 const row=(r,z)=>Array.from({length:n},(_,i)=>shift(p,r*sin(TAU*i/n),r*cos(TAU*i/n),z));
 let last=row(ri,-d);
 for(const [r,z,c] of [[ri,-bevel,bole],[ri+bevel,0,shine],[ro-bevel,0,leaf],[ro,-bevel,shine],[ro,-d,brass],[ri,-d,dark]]){
  const q=row(r,z);m.join(last,q,c,METAL);last=q;
 }
}
function jewel(m,p,r,c,shine){
 const loop=(k,z)=>Array.from({length:8},(_,i)=>shift(p,k*r*sin(hour*i),k*r*cos(hour*i),z*r));
 m.join(loop(1,0),loop(.81,.23),gold,METAL);
 m.join(loop(.81,.23),loop(.49,.52),c,ENAMEL);
 m.fan(loop(.49,.52),shine,GLOW,shift(p,0,0,r*.55));
}

// Twin masonry piers rise out of the water. The horizontal journals carry
// the axle and the lower drive rods, clear of the walkable parapet.
function cradle(m){
 m.box([0,1.14,-.24],[5.57,2.69,1.23],dark);
 for(const s of sides){
  const x=s*2.48;
  for(let i=0;i<9;i++){
   const y=.16+.451*i;
   m.box([x,y,-.22],[.69,.437,.98],i%2?'77819a':'525a71',STONE);
   m.box([x,y,.286],[.39,.438,.088],deep,ENAMEL);
  }
  for(const [y,w,h,c] of [[.29,1.018,.33,steel],[.51,1.05,.111,brass],
    [2.39,.911,.149,steel],[2.5,.981,.071,gold],[3.831,.881,.244,brass],[4.003,1.01,.111,gilt]]){
   m.box([x,y,-.2],[w,h,w+.32],c,METAL);
  }
  const foot=[x,4.06,-.21],pivot=[2*s,4.75,-.38];
  m.rod(foot,pivot,.263,.214,brass,METAL,12);
  m.rod([x,4.006,-.192],[.51*s,4.73,-.59],.172,.161,leaf,METAL,10);
  crossKey(m,[x,3.22,.338],.258,gilt);
  for(const j of sides){
   const p=x+j*.21;
   m.rod([p,.53,.34],[p,3.81,.34],.043,.043,gold,METAL,6);
  }
  // Overhanging journals carry the hanging drops at either end.
  m.box([s*3.034,4.076,-.207],[1.252,.147,.276],brass,METAL);
  m.box([s*3.058,4.162,-.212],[1.309,.057,.322],light,METAL);
  m.rod([x,3.51,-.207],[s*3.31,4.068,-.207],.111,.066,leaf,METAL,7);
  for(let i=0;i<3;i++){
   const a=s*(2.85+i*.31),h=3.61-.309*i;
   for(const f of sides)m.rod([a+f*.044,h,-.19],[a+f*.044,4.071,-.19],.021,.021,brass,METAL,5);
   m.lathe([a,h,-.19],[[-.421,.012],[-.294,.112],[-.238,.156],[-.114,.131],[0,.076],[.049,.114]],
    j=>[gold,gilt,blue,gold,brass][j],METAL,7);
  }
 }
 m.box([0,2.445,-.19],[5.29,.244,1.09],steel);
 m.box([0,2.59,-.19],[5.31,.055,1.13],gold,METAL);
 for(const s of sides){
  const x=1.04*s;
  for(let i=-4;i<=4;i++){
   const u=i*.173;
   m.rod([x+u,.006,.434],[x+u,1.126+Math.sqrt(.72-u*u),.434],.048,.048,steel,METAL,6);
  }
  for(const [r,w,c] of [[.817,.137,steel],[.881,.046,light],[.966,.022,brass]]){
   m.ring([x,1.126,.473+r*.031],r,r+w,c,METAL,16,'xy',0,PI);
   for(const j of sides)m.box([x+j*(r+w*.5),.562,.419],[w,1.128,.133],c,METAL);
  }
 }
 m.rod([0,4.9,-.943],[0,4.9,-.382],.56,.56,brass,METAL,24);
}

// Each feather is raised along its leading rib, rolled down at the
// trailing edge and tipped with a chased point. Light passes between them.
function wing(m,s){
 for(let i=0;i<6;i++){
  const x=3.09-.204*i,y=1.475-.453*i;
  let prev;
  for(const [f,w] of [[0,.095],[.22,.19],[.49,.263],[.74,.243],[.91,.134],[1,.004]]){
   const u=s*(.017+x*f),v=y*f-.46*sin(PI*f)+.079*i*sin(PI*f);
   const z=.158-.077*i+.24*sin(PI*f)-.13*f;
   const edge=(h,d)=>[u-s*.32*h*w,v+h*w,z+d*w];
   const row=[edge(-1,-.2),edge(-.86,.147),edge(.08,.526),edge(.81,.286),edge(1,.028),edge(.5,-.29)];
   if(prev){
    const colors=[brass,i%2?gold:'b56c21',light,gilt,brass,bole];
    for(let j=0;j<6;j++){
     const k=(j+1)%6;
     m.quad(prev[j],row[j],row[k],prev[k],colors[j],METAL);
    }
    if(f<.85){
     const a=lerp(prev[1],prev[2],.22),b=lerp(row[1],row[2],.22);
     m.quad(shift(a,0,0,.012),shift(b,0,0,.012),shift(row[2],0,0,.012),shift(prev[2],0,0,.012),
      i%2?'134a64':deep,ENAMEL);
    }
   }
   prev=row;
  }
 }
 // Overlapping scallops cover the hinge. The raised quills are bound
 // with gold wire behind the red enamel cheek.
 const q=(x,y,z)=>[x*s,y,z];
 for(let i=0;i<4;i++){
  const c=[q(.03,-.29,.18),q(.58,-.465,.253),q(1.103,-.148,.275),q(1.71,.051,.165),q(2.239,.36,.107)];
  const path=c.map(([x,y,z],j)=>[x*(1-.079*i),y-.067*i*j,z-.039*i]);
  wire(m,path,[.117,.133,.116,.086,.009],i%2?brass:gilt,METAL,6);
 }
 const p=q(.42,-.165,.324);
 rim(m,p,.183,.329,.275,18);
 seal(m,shift(p,0,0,.02),.235,0,darkRed);
 // A braced arm on the rear of the blades is visible on an orbit.
 m.rod(q(-.087,0,-.31),q(1.52,.046,-.326),.171,.069,brass,METAL,8);
}

function rays(m){
 for(let i=0;i<8;i++){
  const p=radial(hour*i),h=i%2?3.032:3.15;
  const foot=p(0,1.99,-.241),tip=p(0,h,.044),crest=p(0,2.498,.174);
  for(const s of sides){
   const a=p(s*.449,2.079,-.158),b=p(.282*s,2.474,-.034);
   m.tri(foot,a,crest,brass,METAL);m.tri(a,b,crest,s<0?gold:light,METAL);
   m.tri(b,tip,crest,s<0?gilt:leaf,METAL);
   m.tri(foot,b,a,bole,METAL);m.tri(foot,tip,b,brass,METAL);
   // Each gilded spear is flanked by two curled leaves.
   const curl=[p(s*.231,2.149,-.187),p(s*.467,2.238,-.141),
    p(s*.56,2.404,-.089),p(s*.515,2.514,-.043),p(s*.433,2.517,-.043)];
   wire(m,curl,[.079,.089,.061,.039,.009],gold,METAL,6);
   m.tri(p(s*.059,2.557,.164),p(s*.176,2.493,.077),p(0,h-.116,.081),s>0?bole:linen,METAL);
  }
  jewel(m,p(0,2.394,.167),.193,i%2?red:blue,i%2?'f2431d':'68d8f4');
  const q=radial(hour*(i+.5));
  // The smaller split points, between the rays, carry a drop of glass.
  wire(m,[q(-.327,2.117,-.221),q(0,2.519,-.119),q(.327,2.117,-.221)],.04,gilt,METAL,5);
  jewel(m,q(0,2.458,-.12),.117,aqua,glass);
 }
}

function face(m){
 rays(m);
 rim(m,[0,0,-.021],1.894,2.194,.425,64);
 m.rod([0,0,-.42],[0,0,-.266],1.99,1.99,dark,GLAZE,64);
 // Blue cloisonné sectors with a radial gradient made from separate
 // lozenges. The fillets are raised, so the low-angle view reads in relief.
 for(let i=0;i<16;i++){
  const a=TAU*i/16,p=radial(a),colour=i%2?deep:'0a485b';
  const f=p(0,.21,-.189),l=p(-.237,1.334,-.172),r=p(.237,1.334,-.172),v=p(0,1.48,-.151);
  const edge=p(0,.881,-.097);
  m.tri(f,l,edge,colour,ENAMEL);m.tri(edge,r,f,tint(colour,1.49),ENAMEL);
  m.tri(l,v,edge,i%2?blue:aqua,ENAMEL);m.tri(edge,v,r,i%2?deep:'136573',ENAMEL);
  m.rod(f,p(0,1.373,-.084),.013,.027,i%2?bole:gold,METAL,5,false);
  if(i%2===0){
   for(const s of sides)m.tri(p(0,.68,-.06),p(.129*s,1.072,-.067),p(0,1.184,-.066),s<0?brass:gold,METAL);
   jewel(m,p(0,1.231,-.044),.064,blue,'8bd8f3');
  }
 }
 ring(m,[0,0,-.065],1.302,1.35,leaf);
 rim(m,[0,0,.073],1.666,1.785,.339,56);
 // Eight stops under the hand and a chased ivory track.
 for(let i=0;i<8;i++){
  const p=radial(hour*i);
  m.panel([p(-.154,1.98,.145),p(-.117,2.22,.145),p(.117,2.22,.145),
   p(.154,1.98,.145),p(0,1.846,.145)],light,METAL,.118,bole);
  jewel(m,p(0,2.087,.16),.095,darkRed,'ffc18a');
 }
 // The spindle sits in front of both hands.
 m.rod([0,0,-.318],[0,0,.624],.205,.18,brass,METAL,24);
 rim(m,[0,0,.595],.193,.321,.14,24);
 seal(m,[0,0,.60],.235,0,darkRed);
 jewel(m,[0,0,.67],.087,red,'ff8a5a');
}

// Two independently geared rings. Raised teeth occupy the outer track,
// while a pierced arc in each ring exposes a bright enamel index.
function lockRing(m,s){
 const r=s<0?1.509:1.888,n=s<0?32:48;
 rim(m,zero,r-.123,r+.117,.136,n);
 ring(m,[0,0,.009],r-.083,r+.083,s<0?deep:darkRed,n,ENAMEL);
 for(let i=0;i<n;i++){
  const a=i*TAU/n,p=radial(a),wide=i%(n/8)===0;
  if(s>0){
   const w=wide?.091:.067;
   m.panel([p(-w,r+.086,-.016),p(-w*.91,r+.213,-.016),p(w*.91,r+.213,-.016),p(w,r+.086,-.016)],
    i%3?leaf:gilt,METAL,.117,bole);
  }
  if(wide){
   for(const j of sides)m.tri(p(0,r-.102,.025),p(j*.132,r,.096),p(0,r+.102,.025),j<0?gold:linen,METAL);
  }else{
   const w=i%2?.016:.024;
   m.quad(p(-w,r-.061,.018),p(w,r-.061,.018),p(w,r+.061,.018),p(-w,r+.061,.018),light,METAL);
  }
 }
 const socket=radial(PI*.5*s);
 m.panel([socket(-.182,r,.053),socket(0,r+.118,.053),socket(.182,r,.053),socket(0,r-.119,.053)],gilt,METAL,.032);
 jewel(m,socket(0,r,.064),.127,aqua,glass);
}

function hand(m){
 // Same crutch bow, double wards and gold engraving as the rider's key.
 const key=new Forge();
 imperialKey(key);
 m.stamp(key,zero,0,1.705);
 for(const s of sides){
  const anchor=[.078*s,.477,0];
  wire(m,[anchor,[s*.145,.873,0],[s*.073,1.11,0]],[.027,.044,.031],light,METAL);
  m.tri([s*.084,-.717,.012],[0,-1.61,.016],[0,-.657,.052],s<0?light:leaf,METAL);
 }
 m.rod([0,-1.47,0],[0,-1.798,0],.094,.004,light,METAL,8);
 jewel(m,[0,1.35,.079],.114,red,'fa6042');
}
function pointer(m){
 for(const s of sides){
  const p=[s*.067,.16,.014],q=[s*.059,1.027,.034];
  m.tri(p,q,[0,1.37,.056],gilt,METAL);
  m.tri(q,[s*.18,1.038,.034],[0,1.37,.056],s<0?light:leaf,METAL);
  m.tri(p,[0,.151,.056],[0,1.37,.056],s<0?'ff871d':red,s<0?GLOW:ENAMEL);
 }
 wire(m,[[0,-.021,0],[0,-.794,0]],.05,brass,METAL,8);
 rim(m,[0,-.878,.042],.079,.184,.084,16);
 jewel(m,[0,-.878,.049],.083,red,'ff5327');
}

export function buildHour(parent,paint){
 const root=joint(parent,'Veyra · the last hour',[2.2,0,-7.75]);
 root.rotation.y=-.15;
 carve(root,paint,'The water gate',cradle);
 const dial=joint(root,'Eight watches',[0,4.9,0]);
 dial.rotation.x=-.31;
 carve(dial,paint,'The palace star',face);
 const locks=sides.map(s=>{
  const id=s<0?'D6':'M7';
  const feather=carve(dial,paint,'Feathered brake · '+id,m=>wing(m,s),[1.986*s,-.16,-.358]);
  const ring=carve(dial,paint,'Lock ring · '+id,m=>lockRing(m,s),[0,0,s<0?.112:.066]);
  return {id,s,feather,ring};
 });
 const key=carve(dial,paint,'The sovereign’s hour',hand,[0,0,.394]);
 const sweep=carve(dial,paint,'Veyra’s decree',pointer,[0,0,.236]);
 function update(time,state,view,reduce,clip){
  // The complete assembly, including every moving tip, is north of the
  // parapet. Cut it away together as soon as the camera looks south.
  root.visible=cos(view.yaw)>=0;
  const t=reduce?2.4:time,e=clip?.event,k=clip?.progress??0;
  const beat=!reduce&&e?.actor==='boss'?smooth(.021,.367,k)*smooth(.875,.523,k):0;
  const charge=e?.order==='charge'?beat:0,decree=e?.order==='decree'?beat:0;
  const release=state.result==='win'||state.units?.some(u=>u.id==='boss'&&u.yielded);
  const eased=release?1:reduce?0:e?.kind==='win'?smooth(0,.79,k):
   e?.hits?.some(h=>h.id==='boss'&&h.yielded)?smooth(.46,.96,k):0;
  const round=clamp(state.round||1,1,8),drive=1-eased;
  key.rotation.z=-hour*round+eased*hour*(round-8)-.146*decree+.012*sin(t*2.75)*drive;
  sweep.rotation.z=2.21-t*.336-.703*decree-.311*charge;
  for(const {id,s,feather,ring} of locks){
   const winding=!reduce&&e?.to===id&&['ring','beacon','interact'].includes(e.kind);
   const closed=winding?smooth(.063,.878,k):+!!(state.bells??state.done)?.includes(id);
   const free=(1-closed)*drive;
   // West and east turn in opposite directions. Their two turquoise
   // sockets line up under the north ray once both chains have caught.
   ring.rotation.z=s*((.347+.099*sin(t*1.67)+.173*charge)*free+closed*PI*.5);
   feather.rotation.z=s*(.032+.027*sin(1.71*t)*free+.207*charge*free-.346*closed-.163*eased);
  }
 }
 return {root,update};
}
