// The last two beds of the drowned infirmary. Distinguish the travellers by
// their outline as well as by colour, especially from above the hospital road.
import {Vector3,Matrix4,Quaternion} from './vendor/three.module.min.js';
import {Forge,group,TAU,PI,sin,cos,smooth,clamp,mix,shift,add,mul,sub,unit,dot,lerp,
 zero,tint,blend,METAL,SKIN,WOOD,CLOTH,ENAMEL,LEATHER,BROCADE,FUR} from './forge.mjs';

const bone='ebdaba',honey='e7ae54',brass='a56836',leather='6c3727',ink='221723';
const palettes={
 patient1:{cane:true,skin:'d5875b',shade:'9d4837',hair:'756454',silver:'ccbd9b',
  wool:'136169',hem:'61afa2',linen:'856446',scarf:'ed9e27',edge:'ffda7c',trousers:'452e32'},
 patient2:{cane:false,skin:'b26446',shade:'813933',hair:'291e28',silver:'65322b',
  wool:'a32938',hem:'de6050',linen:'3e5270',scarf:'1fafa1',edge:'9de3c5',trousers:'24304b'}
};
const pair=[-1,1];
const stripe=(a,b,c)=>i=>i%2===0?a:i===1?b:c;
const dotAt=(m,p,r,c,mat=METAL)=>m.oval(p,[r,r,r],c,mat,6,3);
function lozenge(m,p,w,h,c,mat=BROCADE){
 m.quad(shift(p,-w),shift(p,0,-h),shift(p,w),shift(p,0,h),c,mat);
}

// Lid, tear corner and iris share a pivot at eye level. These are geometry,
// so neither portrait atlas nor a screen-facing decal is needed in profile.
function face(chest,paint,C){
 const m=new Forge(),eyes=new Forge(),old=C.cane;
 m.lathe(zero,[[.012,.03,.032,0,.043],[.034,.063,.062,0,.03],[.066,.084,.08,0,.017],
  [.093,.094,.084,0,.012],[.119,.092,.078,0,.011],[.157,.094,.085,0,.007],
  [.211,.088,.083],[.242,.062,.059],[.253,.034,.035]],
  (j,i)=>j<1?C.shade:(j===2&&(i===1||i===14))?blend(C.skin,C.shade,.25):C.skin,SKIN,16,0,.71);
 m.lathe(zero,[[.073,.017,.007,0,.102],[.081,.019,.016,0,.103],
  [.092,.012,.014,0,.103],[.126,.008,.007,0,.089],[.14,.005,.006,0,.086]],
  j=>j===0?C.shade:blend(C.skin,'ffbe83',.12),SKIN,7,0,.45);
 for(const s of pair){
  m.oval([s*.092,.097,-.003],[.017,.032,.018],C.skin,SKIN,7,4);
  m.oval([s*.102,.1,.006],[.009,.019,.009],C.shade,SKIN,6,3);
  const a=s*.4,frame=new Forge(),eye=new Forge();
  const brow=old?'594039':C.hair;
  frame.tube([[-.028*s,.024,.002],[-.008*s,.025,.005],[.014*s,.022,.005],[.035*s,.012,0]],
   [.004,.007,.005,.001],brow,FUR,5);
  frame.tube([[-.021*s,-.013,.002],[.006*s,-.016,.005],[.027*s,-.011,.002]],
   [.001,.002,.001],C.shade,SKIN,4);
  if(old){
   frame.tube([[.027*s,.002,.002],[.042*s,-.002,-.004],[.05*s,-.008,-.009]],
    [.002,.0015,.0006],C.shade,SKIN,4);
   m.tube([[s*.019,.08,.102],[s*.036,.066,.094],[s*.042,.048,.083]],[.002,.002,.001],C.shade,SKIN,4);
  }
  eye.oval([0,0,.001],[.025,.0105,.005],'eccea1',SKIN,9,4);
  eye.oval([-.002*s,0,.006],[.010,.010,.003],old?'315154':'622e21',ENAMEL,8,4);
  eye.oval([-.002*s,.001,.009],[.006,.008,.002],ink,ENAMEL,6,3);
  dotAt(eye,[-.004,.005,.012],.0026,'fff2cb',ENAMEL);
  eye.tube([[-.024*s,-.002,.002],[-.01*s,.009,.006],[.007*s,.010,.007],[.019*s,.006,.006],[.029*s,.004,0]],
   [.001,.0035,.0035,.0029,.0007],ink,FUR,5);
  // A single dark seam remains when the eyelids meet.
  frame.tube([[-.024*s,0,.002],[0,-.002,.004],[.025*s,.001,.002]],[.001,.002,.001],C.shade,SKIN,4);
  m.stamp(frame,[s*.036,.116,.085],a);
  eyes.stamp(eye,[s*.036,0,.085],a);
  if(!old){
   m.rod([s*.104,.074,.009],[s*.106,.048,.011],.004,.003,honey,METAL,5);
   dotAt(m,[s*.106,.047,.012],.009,C.edge,ENAMEL);
  }
 }
 m.oval([0,.05,.097],[.023,.006,.003],blend(C.skin,'e2685f',.36),SKIN,8,3);
 m.tube([[-.027,.049,.092],[-.012,.055,.099],[0,.055,.101],[.012,.055,.099],[.027,.049,.092]],
  [.001,.003,.003,.003,.001],old?'703630':'722129',SKIN,5);
 const cap=old?C.hair:'e8cca2';
 m.lathe(zero,[[.042,.059,.046,0,-.047],[.088,.099,.063,0,-.04],
  [.157,.111,.103,0,-.01],[.212,.1,.101,0,-.014],[.247,.075,.074,0,-.021],[.263,.038,.045,0,-.029]],
  (j,i)=>tint(cap,.93+.08*cos(4.5*i+.4*j)),old?FUR:CLOTH,14,0,.54);
 if(old){
  // Two turns of linen over a narrow brow dressing.
  m.lathe(zero,[[.151,.11,.103],[.161,.114,.106],[.174,.115,.106],[.178,.113,.105],[.192,.113,.104]],
   stripe(bone,'e3caa5','d6bb92'),CLOTH,16,0,.3,([x,y,z])=>[x,y-.127*x,z-.005],false);
  m.tube([[.075,.144,.082],[.078,.158,.083],[.081,.179,.079]],[.011,.012,.013],'edddbb',CLOTH,6);
  for(const s of pair){
   for(let i=0;i<5;i++){
    const a=i/4;
    m.tube([[s*(.087-.064*a),.094-.055*a,.023+.069*a],
     [s*(.084-.066*a),.053-.046*a,.049+.058*a],
     [s*(.059-.052*a),.008-.025*a,.059+.045*a]],
     [.013,.021,.002],blend(C.hair,C.silver,.26+.36*(i%2)),FUR,6);
   }
   m.tube([[0,.067,.108],[s*.019,.065,.109],[s*.043,.054,.099],[s*.061,.029,.084]],
    [.006,.009,.009,.001],C.silver,FUR,6);
   m.tube([[s*.082,.229,.041],[s*.058,.25,.056],[s*.024,.262,.031],[-s*.003,.262,.006]],
    [.021,.021,.016,.001],blend(C.hair,C.silver,.52),FUR,6);
  }
 }else{
  // Hair is divided under the scarf. The two plaits are swept behind the ears.
  for(const s of pair){
   for(let j=0;j<3;j++){
    m.tube([[s*.002,.216+j*.008,.061-j*.01],[s*.034,.19+j*.012,.086-j*.005],
     [s*.078,.164+j*.014,.068-j*.006],[s*.094,.118+j*.018,.028-j*.01],
     [s*.095,.098,.006-j*.01]],[.014,.021,.02,.016,.005],blend(C.hair,C.silver,.27*j),FUR,6);
   }
   for(let j=0;j<6;j++){
    m.oval([s*(.09+.006*cos(j*PI)),.116-.026*j,-.038-.006*j],[.021,.025,.021],
     j===4?C.edge:j%2?C.hair:C.silver,j===4?BROCADE:FUR,6,3);
   }
   m.tube([[s*.005,.242,.062],[s*.063,.221,.07],[s*.101,.177,.045],[s*.114,.111,.002],
    [s*.113,.04,-.026],[s*.102,.01,-.062]],[.012,.015,.013,.012,.015,.009],bone,BROCADE,6);
   m.tube([[s*.006,.248,.067],[s*.064,.231,.074],[s*.106,.181,.05],[s*.119,.112,.006],[s*.119,.044,-.035]],
    .0038,honey,BROCADE,5);
  }
  m.oval([0,.131,-.109],[.089,.066,.053],'dac09a',CLOTH,9,5);
 }
 const head=group(chest,[0,.423,.039]);
 m.bake(head,paint);
 const gaze=eyes.bake(head,paint,[0,.116,0]);
 return {head,gaze};
}

function hand(m,p,C,s){
 m.oval(p,[.034,.03,.03],C.skin,SKIN,7,4);
 for(let i=0;i<4;i++){
  const y=.019-.012*i;
  m.tube([shift(p,-.009*s,y,.016),shift(p,.018*s,y,.023),shift(p,.029*s,y,.009)],
   [.008,.007,.006],i===3?blend(C.shade,C.skin,.72):C.skin,SKIN,5);
 }
 m.tube([shift(p,-s*.029,.005,.006),shift(p,-s*.017,.024,.021),shift(p,.004,.023,.023)],
  [.012,.011,.008],C.skin,SKIN,6);
}
function bedding(m,p,len,r,C){
 const cloth=C.cane?'c27e49':'e5b572',end=s=>shift(p,len*s);
 m.rod(end(-1),end(1),r,r,cloth,CLOTH,12);
 for(const s of pair){
  // Concentric rolled edges seen from either end of the quilt.
  const a=end(s);
  for(let i=0;i<3;i++){
   const h=i*.003,rad=r*(.94-i*.23);
   m.rod(shift(a,s*h),shift(a,s*(h+.003)),rad,rad,i%2?C.linen:bone,CLOTH,10);
  }
  m.rod(shift(p,len*s*.58),shift(p,len*s*.73),r+.004,r+.004,leather,LEATHER,10);
  m.rod(shift(p,len*s*.61),shift(p,len*s*.64),r+.006,r+.006,honey,BROCADE,10,false);
  m.rod(shift(p,len*s*.86),shift(p,len*s*.9),r+.002,r+.002,C.wool,CLOTH,10,false);
 }
}
function garments(chest,paint,C){
 const m=new Forge();
 m.lathe(zero,[[-.134,.164,.125],[-.118,.168,.132],[-.108,.163,.128],[-.092,.157,.122],
  [.063,.127,.107],[.148,.137,.106],[.266,.165,.129],[.338,.186,.121],[.384,.159,.092],[.413,.083,.073]],
  (j,i)=>j<3?[C.wool,honey,C.wool][j]:tint(C.linen,.96+.082*cos(i*2.7)),CLOTH,16,0,.26,
  ([x,y,z],a)=>[x,y-.027*cos(a)*smooth(.05,-.13,y),z+.009*sin(8*a+.7)*smooth(.26,0,y)]);
 m.lathe(zero,[[.046,.137,.114],[.056,.139,.118],[.095,.138,.119],[.1,.139,.115]],
  j=>j===1?leather:brass,LEATHER,13);
 m.lathe(zero,[[.362,.06,.062,0,.022],[.466,.06,.056,0,.036]],C.skin,SKIN,9);
 // Double wool collar with a pulled seam, worn beneath the scarf.
 m.lathe(zero,[[.288,.216,.145],[.302,.223,.149],[.31,.221,.149],[.349,.218,.14],[.389,.177,.12],[.416,.093,.09]],
  j=>[C.hem,honey,C.wool,C.wool,C.wool][j],BROCADE,17,0,.36,
  ([x,y,z],a)=>[x,y-(.042-.029*(y-.288)/.128)*cos(a)+.008*sin(3*a),z]);
 for(let i=0;i<3;i++){
  m.lathe([0,.349+.024*i,.024],[[0,.126,.118],[.014,.137,.123],[.038,.106,.11]],
   j=>j?C.scarf:blend(C.scarf,C.edge,.31),BROCADE,14,0,.39,
   ([x,y,z],a)=>[x,y-.028*cos(a)+(.133-.12*i)*x,z]);
 }
 for(const s of pair){
  const brooch=[.142*s,.326,.112];
  dotAt(m,brooch,.024,brass);
  dotAt(m,shift(brooch,0,.004,.008),.018,honey);
  dotAt(m,shift(brooch,0,.006,.02),.01,C.wool,ENAMEL);
  if(C.cane&&s>0)continue;
  const shoulder=[.166*s,.324,.015],elbow=[.209*s,.157,.076];
  const wrist=C.cane?[.024,.185,.19]:[.111*s,.135,.232];
  m.tube([shoulder,[.195*s,.253,.023],elbow,shift(elbow,-.025*s,-.013,.044),wrist],
   [.072,.066,.059,.055,.039],C.linen,CLOTH,9,true);
  m.rod(lerp(elbow,wrist,.65),wrist,.051,.041,s<0?bone:C.wool,BROCADE,8);
  m.rod(lerp(elbow,wrist,.82),lerp(elbow,wrist,.88),.048,.047,s<0?'b9997a':honey,CLOTH,8);
  hand(m,shift(wrist,-.013*s,.018,.02),C,-s);
 }
 if(C.cane){
  // A cloth sling and a small back pack, the staff arm is rigged separately.
  m.tube([[-.185,.201,.102],[-.135,.145,.182],[.036,.163,.19],[.137,.347,.121],[.119,.389,.036]],
   [.038,.052,.045,.02,.02],bone,CLOTH,8);
  m.tube([[-.176,.199,.148],[-.14,.161,.228],[.036,.166,.233],[.141,.353,.142]],
   [.005,.006,.005,.002],'b1855c',BROCADE,5);
  m.lathe([0,.02,-.197],[[0,.106,.051],[.032,.137,.074],[.169,.151,.078],[.224,.117,.072]],
   leather,LEATHER,10,0,.24);
  m.box([0,.189,-.266],[.224,.099,.028],'9e6235',LEATHER);
  bedding(m,[0,.299,-.219],.182,.066,C);
  for(const s of pair){
   m.box([.083*s,.148,-.279],[.027,.192,.019],'4c2b26',LEATHER);
   m.box([.083*s,.142,-.291],[.034,.025,.009],brass,METAL);
  }
 }else{
  bedding(m,[0,.205,.182],.167,.075,C);
  // A travelling medicine flask against one hip, with a cord stopper.
  m.tube([[-.108,.08,.063],[-.148,.073,.105],[-.162,.017,.089]],.008,leather,LEATHER,6);
  m.lathe([-.166,-.077,.095],[[0,.032],[.019,.044],[.062,.043],[.083,.022],[.095,.02],[.103,.026],[.115,.018]],
   j=>j===1?'327784':j===5?leather:honey,ENAMEL,9);
 }
 m.bake(chest,paint);
}

// A pleated cloak with the stitched sickroom star on the back. The hem and
// the two tails of the scarf move together without disturbing the shoulders.
function mantle(chest,paint,C){
 const m=new Forge();
 const drape=(u,v)=>[
  u*(.193+.105*v),.381-.638*v-.032*u*u+.018*v*cos(9*u),
  -.159-v*(C.cane?.071:.142)+.126*u*u+.018*cos(15*u+1.6*v)];
 const rows=[0,.05,.22,.46,.74,.875,.896,.934,.967,1];
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j];
  for(let i=0;i<20;i++){
   const u=i*.1-1,v=u+.1;
   const shade=[null,C.wool,C.wool,C.wool,C.wool,C.wool,honey,C.hem,C.wool,C.hem][j];
   m.quad(drape(u,a),drape(v,a),drape(v,b),drape(u,b),tint(shade,.91+.093*sin(i*1.6)),BROCADE);
   if(j===8){
    const p=drape((u+v)*.5,.949);
    lozenge(m,shift(p,0,0,-.008),.008,.009,honey);
   }
  }
  for(const s of pair)m.rod(drape(s,a),drape(s,b),.007,.007,C.hem,BROCADE,5,false);
 }
 const star=shift(drape(0,C.cane?.705:.474),0,0,-.042);
 for(let i=0;i<8;i++){
  const a=i*PI/4,r=i%2?.048:.074;
  m.tri(shift(star,.013*cos(a),.013*sin(a)),shift(star,-.013*cos(a),-.013*sin(a)),
   shift(star,r*sin(a),-r*cos(a),-.016),i%2?C.edge:honey,BROCADE);
 }
 dotAt(m,shift(star,0,0,-.006),.014,C.scarf,ENAMEL);
 for(const s of pair){
  const l=C.cane?.137:.181;
  const knot=[[s*.096,.39,-.06],[s*.142,.315,-.115],[s*.162,.252,-.155],[s*l,.144,-.203],[s*(l+.024),.089+.031*s,-.215]];
  for(let i=1;i<knot.length;i++){
   const a=knot[i-1],b=knot[i];
   m.quad(shift(a,-.024),shift(a,.024),shift(b,.029),shift(b,-.029),i===4?C.edge:C.scarf,BROCADE);
   m.rod(shift(a,.021),shift(b,.024),.0035,.0035,honey,BROCADE,5,false);
  }
 }
 const cloth=m.bake(chest,paint),pos=cloth.geometry.attributes.position,rest=pos.array.slice();
 cloth.geometry.boundingSphere.radius+=.13;
 const weights=new Float32Array(pos.count);
 for(let i=0;i<pos.count;i++)weights[i]=smooth(.351,-.223,pos.getY(i));
 function sway(x,z,wave){
  const a=pos.array;
  for(let i=0,j=0;i<weights.length;i++,j+=3){
   const w=weights[i];
   a[j]=rest[j]+x*w;
   a[j+1]=rest[j+1]+(.26*z+rest[j]*wave)*w;
   a[j+2]=rest[j+2]-z*w;
  }
  pos.needsUpdate=true;
 }
 return {cloth,sway};
}

const thigh=.268,shin=.257,ankle=.074,reach=.729;
function leg(rig,paint,C,s){
 const upper=new Forge(),lower=new Forge(),shoe=new Forge();
 upper.lathe(zero,[[-thigh-.019,.047],[-thigh+.007,.066],[-.194,.076],[-.17,.071],
  [-.085,.087],[.019,.084]],j=>tint(C.trousers,[.72,.88,1.12,.99,1][j]),CLOTH,9,0,.32);
 lower.lathe(zero,[[-shin,.044],[-.172,.055],[-.154,.063],[-.066,.066],[-.031,.057],[.015,.057]],
  j=>j===2?C.linen:C.trousers,CLOTH,8);
 const dressing=s===(C.cane?-1:1);
 for(let i=0;i<4;i++){
  const h=-.158+.029*i;
  lower.lathe(zero,[[h,.068],[h+.008,.069],[h+.036,.066]],j=>dressing?j?bone:'c4a780':j?leather:'945830',
   dressing?CLOTH:LEATHER,8,0,.2,([x,y,z])=>[x,y+.125*x*s,z],false);
 }
 shoe.lathe(zero,[[-ankle,.059,.109,0,.034],[-.055,.061,.112,0,.035],
  [-.044,.062,.109,0,.035],[-.017,.058,.099,0,.031],[.002,.049,.063,0,.004],
  [.041,.052,.054],[.055,.059,.061],[.069,.055,.058]],
  j=>['322327','885134','64372c',leather,'562b23',brass,leather][j],LEATHER,10,0,.27);
 shoe.tube([[-.054,-.031,.047],[-.037,-.01,.066],[0,-.006,.071],[.037,-.01,.066],[.054,-.031,.047]],
  .006,'b77a48',LEATHER,5);
 return {s,upper:upper.bake(rig,paint),lower:lower.bake(rig,paint),boot:shoe.bake(rig,paint)};
}
function staff(rig,paint,C){
 const m=new Forge(),sleeve=new Forge(),cuff=new Forge();
 m.lathe(zero,[[0,.013],[.027,.016],[.045,.014],[.378,.015,.015,.009,-.005],
  [.513,.015,.014,.006,.003],[.636,.017],[.651,.019],[.677,.018]],
  j=>j===0?'5b4b42':j===1||j===5?brass:'a15e33',WOOD,8,0,.18);
 m.tube([[0,.665,0],[0,.715,0],[0,.745,-.014],[0,.75,-.053],[0,.733,-.075],[0,.711,-.078]],
  [.017,.019,.017,.016,.014,.01],leather,WOOD,8,true);
 m.rod([0,.664,0],[0,.673,0],.021,.021,honey,METAL,8);
 hand(m,[0,reach,0],C,1);
 sleeve.lathe(zero,[[-.215,.041],[-.166,.06],[-.127,.059],[-.09,.068],[-.023,.074],[.024,.059]],
  j=>j===2?C.wool:C.linen,CLOTH,9,0,.35);
 cuff.lathe(zero,[[-.197,.032],[-.177,.041],[-.163,.044],[-.116,.046],[-.097,.049],[-.046,.06],[.014,.039]],
  j=>[leather,honey,C.wool,C.hem,C.linen,C.linen][j],BROCADE,9,0,.34);
 return {stick:m.bake(rig,paint),upper:sleeve.bake(rig,paint),lower:cuff.bake(rig,paint)};
}
const down=new Vector3(0,-1,0),dir=new Vector3();
function segment(mesh,a,b,length){
 mesh.position.fromArray(a);
 dir.fromArray(b).sub(mesh.position);
 mesh.scale.y=dir.length()/length;
 mesh.quaternion.setFromUnitVectors(down,dir.normalize());
}
function bend(limb,from,to,pole,a,b){
 const gap=sub(to,from),axis=unit(gap),d=Math.hypot(...gap);
 const mid=(d*d+a*a-b*b)/(2*d);
 const h=Math.sqrt(Math.max(0,a*a-mid*mid));
 const tangent=unit(sub(pole,mul(axis,dot(pole,axis))));
 const joint=add(from,add(mul(axis,mid),mul(tangent,h)));
 segment(limb.upper,from,joint,a);
 segment(limb.lower,joint,to,b);
}

// Two transfers per tile. The support foot and the cane stay at the same
// world mark until lifted. The first and last half steps return to the exact
// idle pose. Distance comes from the director, never from elapsed wall time.
function plant(s,d,n){
 const left=s<0,j=left?Math.floor(d):Math.floor(d+.5);
 const start=left?j+.22:Math.max(0,j-.29),end=left?j+.78:j===n?j-.014:j+.29;
 const a=left?(j===0?.04:j):j===0?-.069:j-.5;
 const b=left?(j+1===n?j+1.04:j+1):j===n?j-.069:j+.5;
 const t=clamp((d-start)/(end-start));
 const arc=t>0&&t<1?sin(PI*t)**2:0;
 const z=left&&d===n?.04:mix(a,b,t*t*(3-2*t))-d;
 return {z,arc,pitch:.184*sin(TAU*t)*arc};
}

// The chapel keeper turns the models and sets the tile height. Work below
// that frame when finding the lowest vertex of a casualty on the road.
function ground(rig){
 const stack=[new Matrix4()];
 let low=Infinity;
 function visit(node,depth){
  node.updateMatrix();
  const mat=stack[depth+1]??=new Matrix4();
  mat.multiplyMatrices(stack[depth],node.matrix);
  if(node.isMesh){
   const a=node.geometry.attributes.position.array,e=mat.elements;
   for(let j=0;j<a.length;j+=3)low=Math.min(low,e[1]*a[j]+e[5]*a[j+1]+e[9]*a[j+2]+e[13]);
  }
  for(const child of node.children)visit(child,depth+1);
 }
 visit(rig,0);
 rig.position.y=-low;
}

export function patient(art,id){
 const C=palettes[id];
 if(!C)throw new Error('No bridge patient '+id);
 const root=group(art.actors),rig=group(root),chest=group(rig),paint=art.paint;
 root.name=id;
 garments(chest,paint,C);
 const {head,gaze}=face(chest,paint,C),{cloth,sway}=mantle(chest,paint,C);
 const legs=pair.map(s=>leg(rig,paint,C,s)),arm=C.cane?staff(rig,paint,C):null;
 const shoulder=new Vector3(),palm=new Vector3();
 let settled=false;
 function tick(time,reduce=false,pose={}){
  const leaving=clamp(pose.leaving||0);
  root.visible=!pose.hide&&leaving<1;
  if(!root.visible)return;
  const fall=pose.dead?(reduce?1:clamp(pose.collapse??1)):0;
  if(settled&&fall===1)return;
  settled=fall===1;
  const t=reduce||settled?0:time,hit=reduce?0:clamp(pose.hit||0)*(1-fall);
  const walking=pose.moving&&!reduce&&!pose.dead;
  const d=walking?Math.max(0,pose.travel??pose.distance??0):0;
  // At cruise the first 150 ms have elapsed before covering any full stride.
  // Undo the director's .90*n+.30 second clock to plan the last footfall.
  const p=pose.progress||0;
  const n=walking&&p>0&&d>=1/6?Math.round((d+1/6)/p-1/3):Infinity;
  const weight=smooth(0,.15,d)*smooth(0,.15,n-d);
  const steps=pair.map(s=>plant(s,d,n));
  const swaySide=(steps[0].arc-steps[1].arc)*.029;
  const drop=Math.max(...steps.map(o=>o.arc));
  const breath=reduce||settled?0:sin(t*2.35+(C.cane?1:0));
  const rise=sin(d*TAU)*weight,lean=cos(d*TAU)*weight;
  const x=swaySide+(C.cane?.019:-.005),z=-.01-.073*fall;
  let y=.554-.018*(weight-drop)-.068*hit-.133*fall;
  for(let i=0;i<legs.length;i++){
   const {s,boot}=legs[i],step=steps[i];
   boot.position.set(.085*s,ankle+step.arc*(s<0&&C.cane?.064:.092),step.z);
   boot.rotation.set(step.pitch,.086*s,0,'YXZ');
   const dx=boot.position.x-x-.079*s,dz=boot.position.z-z;
   y=Math.min(y,boot.position.y+Math.sqrt(Math.max(0,(thigh+shin-.001)**2-dx*dx-dz*dz)));
  }
  for(const leg of legs){
   bend(leg,[x+.079*leg.s,y,z],leg.boot.position.toArray(),[.22*leg.s,0,1],thigh,shin);
  }
  chest.position.set(x,y+.046+breath*.004,z);
  chest.rotation.set((C.cane?.147:.087)+.043*weight+.015*lean-.23*hit+.42*fall+.13*leaving,
   -.082*rise+(C.cane?.062:-.04)+.25*hit,-.8*swaySide-(C.cane?.041:-.037)+.17*hit+.108*fall,'YXZ');
  head.rotation.set(-.073+.024*breath+.031*lean-.21*hit+.34*fall+.19*leaving,
   .061*rise+(reduce||settled?0:.064*sin(1.13*t))-.15*hit,.033*breath+.12*hit);
  const blink=(t+(C.cane?.71:2.5))%3.879;
  gaze.scale.y=reduce?1:Math.max(.052,1-smooth(.11,0,Math.abs(.11-blink))-.84*hit-fall);
  sway(.032*rise+.012*breath,.057*weight+.015*lean+.01*breath+.032*hit,.079*rise);
  if(arm){
   const {stick}=arm,step=steps[0];
   stick.position.set(.311+.068*fall,.073*step.arc,step.z+.154+.17*fall);
   stick.rotation.set(Math.asin((.211+.03*rise-stick.position.z)/reach)-.53*fall,0,.078+.26*fall);
   chest.updateMatrix();
   shoulder.set(.168,.317,.011).applyMatrix4(chest.matrix);
   palm.set(0,reach,0).applyQuaternion(stick.quaternion).add(stick.position);
   bend(arm,shoulder.toArray(),palm.toArray(),[.86,-.38,-1],.21,.198);
  }
  rig.rotation.set(.03*fall,.02*fall,(C.cane?1:-1)*1.51*smooth(.06,.98,fall));
  rig.position.set((C.cane?1:-1)*.52*fall,0,0);
  if(fall>0)ground(rig);
 }
 tick(0,true);
 return {root,tick,legs,arm,chest,head,cloth};
}
