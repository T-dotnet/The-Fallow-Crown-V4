// Thornback. The shell follows the animal's arch, with a second skin of
// scalloped lamellae. All joints are in local space, with the nose along +Z.
import {Forge,group,TAU,PI,sin,cos,clamp,smooth,mix,add,sub,mul,lerp,shift,tint,zero,unit,cross,METAL,GLOW,GLAZE,gold,gilt,brass} from './forge.mjs';

import {LEATHER,ENAMEL,BROCADE,STEEL,HORN,SCALE} from './materials.mjs';

const ink='111727',blue='1a354c',azure='295365',black='160f17',bone='f1d8a1',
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
// Curved, fluted keratin. Growth rings follow the changing tangent.
function horn(m,path,r,kind=0){
 const n=kind===2?6:9;
 const rings=[];
 let v=null;
 for(let j=0;j<path.length;j++){
  const t=unit(sub(path[Math.min(j+1,path.length-1)],path[Math.max(0,j-1)]));
  const axis=unit(cross(t,v||([0,0,1])));v=cross(axis,t);
  const a=Array.from({length:n},(_,i)=>{
   const u=TAU*i/n+j*.041;
   return add(path[j],mul(add(mul(v,sin(u)),mul(axis,cos(u)*.86)),r[j]));
  });
  const col=kind===1?['592d1d','976032','bc8a50','ecc37a','ffd98f','fff3d4']:
            kind===2?['988883','e2c99a','f7e5b3']:['49291f','784533','aa7349','d99b59','efc98e','efdabb'];
  if(j)m.join(rings[j-1],a,i=>tint(col[Math.min(j-1,col.length-1)],i%3===0?.8:i%2?1.08:1),kind===1?METAL:HORN);
  // Raised growth lines cut across the flutes, following the original
  // cross-sections even as the side horns curve away from the head.
  if(!kind&&(j===3||j===4)){
   const ridge=(f,k)=>a.map((p,i)=>lerp(lerp(path[j-1],path[j],f),lerp(rings[j-1][i],p,f),k));
   const top=ridge(.56,1.065);
   m.join(ridge(.43,1.006),top,tint(col[j-1],1.26),HORN);
   m.join(top,ridge(.63,1.006),tint(col[j-1],.63),HORN);
  }
  rings.push(a);
 }
 if(kind===2)return;
 for(const i of [1,2]){
  const w=r[i]*(i===1?1.13:1.04);
  const v=unit(sub(path[i+1],path[i-1]));
  band(m,sub(path[i],mul(v,w*.12)),add(path[i],mul(v,w*.14)),w,i===1?gold:brass);
 }
}
function skull(m){
 // Crown and cheek planes are lofted across the length of the head.
 const rows=[[-.087,.108,.096,.038],[-.015,.181,.13,.017],[.069,.186,.12,.012],[.153,.146,.094,-.012],[.225,.101,.066,-.05],[.26,.081,.049,-.065]];
 let row;
 for(const [z,x,y,h] of rows){
  const cur=Array.from({length:14},(_,i)=>[sin(TAU*i/14)*x,h+cos(TAU*i/14)*y,z]);
  if(row)m.join(row,cur,i=>i===0||i===13?hide:skin,SCALE);
  row=cur;
 }
 m.fan(row,black);
 solid(m,'281c1f',[0,-.071,.253],[.093,.055,.047],10,5,LEATHER);
 for(const s of sides){
  const P=(x,y,z)=>[x*s,y,z];
  const panel=(vertices,c,core)=>plate(m,vertices.map(v=>P(...v)),P(...core),c);
  // Barrel brow, cheekbone and a back-swept ear.
  panel([[.012,.145,.041],[.103,.172,.003],[.206,.113,-.028],[.209,.057,.063],[.164,.054,.148],[.094,.005,.203],[.052,.049,.166]],bronze,[.124,.135,.101]);
  panel([[.154,-.002,.154],[.205,.034,.044],[.197,-.072,-.013],[.127,-.101,.175],[.092,-.069,.234]],blue,[.186,-.052,.118]);
  panel([[.157,.041,.013],[.298,.122,-.099],[.248,.021,-.088],[.184,-.019,-.044]],wine,[.215,.041,-.021]);
  // The amber slit sits in a recessed dark socket.
  const A=P(.148,.018,.152),B=P(.175,.041,.104),C=P(.122,.003,.198);
  m.tube([B,A,C],[.026,.032,.011],black,GLAZE,8);
  wire(m,[P(.109,.015,.201),P(.171,.052,.137),P(.199,.077,.039)],.009,gold);
  wire(m,[P(.129,-.006,.189),P(.172,-.01,.135),P(.187,.012,.092)],.004,bronze);
  solid(m,black,P(.049,-.056,.289),[.021,.012,.012],7,4);
  // Splayed side horns frame the central brow without covering the eyes.
  horn(m,[P(.106,.098,.035),P(.145,.141,.032),P(.184,.19,.014),P(.223,.247,-.021),P(.253,.287,-.061),P(.275,.319,-.117),P(.288,.347,-.186)],[.079,.066,.059,.046,.032,.018,.001]);
  wire(m,[P(.047,.149,.061),P(.073,.113,.132),P(.054,.065,.187),P(.043,-.021,.274)],.006,gilt);
  for(let i=0;i<3;i++)bead(m,P(.17-i*.024,-.051-i*.009,.128+i*.031),.005);
 }
 plate(m,[[-.093,.118,.098],[0,.186,-.024],[.093,.118,.098],[.054,.042,.193],[0,-.019,.282],[-.054,.042,.193]],[0,.133,.151],blue,gilt);
 horn(m,[[0,.127,.106],[0,.167,.119],[0,.211,.12],[0,.257,.107],[0,.302,.084],[0,.343,.049],[0,.383,-.009]],[.064,.059,.048,.035,.025,.014,.001],1);
 plate(m,[[0,.122,.177],[.029,.073,.207],[0,.009,.265],[-.029,.073,.207]],[0,.078,.228],scarlet,gilt);
}
function muzzle(m){
 solid(m,hide,[0,-.017,.104],[.114,.052,.116]);
 solid(m,'58161e',[0,.023,.104],[.099,.02,.119]);
 for(const s of sides){
  const P=(x,y,z)=>[s*x,y,z];
  horn(m,[P(.077,-.022,.134),P(.108,-.011,.168),P(.137,.012,.186),P(.155,.049,.193),P(.159,.096,.187),P(.148,.138,.169),P(.134,.163,.143)],[.035,.039,.034,.027,.018,.011,.001]);
  for(let i=0;i<4;i++)m.rod(P(.078-i*.016,.01,.16+i*.011),P(.073-i*.016,.049,.16+i*.011),.009,.0004,bone,HORN,5);
 }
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
  for(let j=0;j<3;j++){
   const p=shellPoint(.59,.179-j*.165,.048);
   horn(m,[p,shift(p,s*.031,.035,-.025),shift(p,s*.059,.063,-.052),shift(p,s*.086,.094,-.087),shift(p,s*.111,.114,-.148)],[.044,.041,.032,.018,.001],1);
  }
 }
 for(let i=0;i<5;i++){
  const z=.219-i*.135,y=.048+.247*Math.sqrt(1-((z+.029)/.46)**2);
  const a=[0,y,z],h=[.341,.378,.348,.299,.222][i];
  const path=Array.from({length:7},(_,j)=>{const u=j/6;return shift(a,0,h*(u+.19*sin(u*PI)),h*(-.39*u-.45*u*u))});
  solid(m,ink,a,[.112,.069,.11],9,4,STEEL);
  horn(m,path,[.086,.072,.062,.047,.034,.019,.0008],i===0?1:0);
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
  solid(m,skin,[0,-.091,0],[.112,.173,.125]);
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
  solid(m,skin,[0,-.092,0],[.078,.151,.078],8,5);
  m.lathe(zero,[[-.183,.079],[-.167,.089],[-.131,.079],[-.068,.092],[-.05,.094]],j=>[gold,ink,blue,brass][j],STEEL,9);
  solid(m,bronze,[0,-.004,.047*f],[.081,.082,.054],8,4,METAL);
 });
 meshed(art,foot,zero,m=>{
  solid(m,hide,[0,-.022,.044],[.097,.05,.12],9,4);
  for(let i=-1;i<=1;i++){
   const p=[i*.058,-.023,.098-.018*Math.abs(i)];
   solid(m,skin,p,[.038,.052,.063],7,4);
   horn(m,[p,shift(p,.008*i,.008,.049),shift(p,.012*i,-.003,.075),shift(p,.019*i,-.034,.095)],[.029,.026,.021,.0005],2);
  }
 });
 return {thigh,shank,foot,side,front};
}
export function thornback(art){
 const root=group(art.actors),rig=group(root),body=group(rig),neck=group(body,[0,.003,.31]),jaw=group(neck,[0,-.1,.063]),tail=group(body,[0,-.009,-.379]);
 meshed(art,body,zero,shell);
 meshed(art,neck,zero,skull);
 const eyes=meshed(art,neck,[0,.019,0],m=>{
  for(const s of sides){
   solid(m,'ffa113',[s*.156,0,.162],[.023,.022,.025],9,5,GLOW);
   solid(m,black,[s*.170,-.001,.18],[.004,.016,.004],7,4);
   solid(m,'fff7bd',[s*.169,.009,.182],[.004,.005,.006],5,3,GLOW);
  }
 });
 meshed(art,jaw,zero,muzzle);
 meshed(art,tail,zero,m=>{
  const p=[[0,0,0],[0,-.063,-.098],[0,-.1,-.189],[0,-.087,-.269],[0,-.044,-.334]];
  m.tube(p,[.076,.061,.041,.024,.002],blue,SCALE,8);
  for(let i=1;i<4;i++)band(m,p[i],lerp(p[i],p[i+1],.21),.074-i*.014);
 });
 const legs=sides.flatMap(s=>[true,false].map(f=>limb(art,rig,s,f)));
 for(const {thigh,foot} of legs){
  thigh.rotation.order='ZXY';foot.rotation.order='XZY';
 }
 const a={id:'thorn',root,rig,body,neck,jaw,eyes,tail,legs};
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
export function poseThorn(a,time=0,event=null,progress=1,{dead=false,reduce=false,moving=false,travel,height=0}={}){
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
 const breathe=wave(2.15)*.01,slump=smooth(.49,.96,death);
 const roll=1.38*smooth(.16,.88,death)+.136*pulse(.7,.87,1,death);
 const bounce=.016*Math.abs(sin(phase*TAU))*move;
 rig.position.set(.13*death,.422+breathe-.071*wind-.033*drive-.026*recoil+bounce,-.079*wind+.222*drive-stop-.152*recoil);
 rig.rotation.set(0,0,roll);
 body.rotation.set(.109*wind+.052*drive-.053*brace-.173*recoil+.024*wave(2.15)+.045*move*sin(phase*TAU*2)-.33*clamp(height,-.7,.7)*drive,
  .034*wave(1.19)+.069*move*cos(phase*TAU),-.17*recoil+.047*move*sin(phase*TAU));
 neck.position.set(-.102*slump,.003-.02*slump,.31+.037*slump);
 neck.rotation.set(.112+.044*wave(2.15,-.65)+.097*wind-.112*drive-.246*brace-.28*recoil+.108*death,.092*wave(1.08)+.15*recoil-.465*slump,-.045*wave(.84)-.194*recoil-.314*slump);
 jaw.rotation.x=.034+.017*wave(2.15)+.26*wind+.42*drive+.25*recoil+.097*death;
 const blink=life*(1-drive)*pulse(4.86,4.92,5.04,time%5.21);
 eyes.scale.y=Math.max(.001,(1-blink+.17*drive)*(1-smooth(.09,.69,death)));
 eyes.visible=eyes.scale.y>.03;
 tail.rotation.set(.09*life*cos(time*2.3)+.49*wind,-.27*wave(1.71)+.3*move*sin(phase*TAU),0);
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
  const d=Math.min(.444,Math.hypot(y,z)),angle=Math.atan2(-z,y),bend=Math.acos(d/.444);
  const fold=smooth(0,.61,death);
  const upper=mix(angle+dir*bend,dir*1.19+.129*side,fold);
  thigh.position.set(side*.206,0,dir*.198);
  thigh.rotation.set(upper,0,mix(drape,side<0?-.258:-.53,fold));
  shank.position.set(0,-.222,0);
  shank.rotation.x=mix(-2*dir*bend,-dir*1.93,fold);
  foot.position.set(0,-.222,0);
  foot.rotation.set(-upper-shank.rotation.x+.092*lift-.58*death,.14*side,-thigh.rotation.z);
 }
 if(death>0)settle(a);
}
