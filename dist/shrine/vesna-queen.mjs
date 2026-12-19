// The same tessellated face that lay behind the broken seals. The queen has
// her own hands again. A new clapper hangs in the breastplate's empty socket.
import * as T from './vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,max,smooth,mix,shift,arc,rng,zero,
 gold,gilt,brass,ivory,METAL,GLOW,CLOTH,GLAZE} from './forge.mjs';
import {effigy,bell} from './colossus.mjs';

const ink='0e1d33',ocean='123d54',aqua='197677',madder='aa2926',plum='5b1d32',red='d54120',sun='ffcd63',sky='81f2e7';
const pairs=[-1,1],silk=12;
const path=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const sunward=(a,r,z=0)=>[r*sin(a),r*cos(a),z];
const star=(m,p,w,h,d,c,mat=METAL)=>{
 const points=[shift(p,-w),shift(p,0,h),shift(p,w),shift(p,0,-h)];
 m.fan(points,c,mat,shift(p,0,0,d));
 m.fan(points,brass,METAL,shift(p,0,0,-d*.4));
};
const beads=(m,path,r,c=gilt)=>{
 for(const [i,p] of path.entries())m.oval(p,[r,r,r],i%4?c:ivory,METAL,6,3);
};
function orphrey(m){
 // Rays of beaten leaf are interrupted by twelve cloisonné swallows.
 const r=rng(21932);
 m.ring([0,0,-.013],.028,1.485,brass,METAL,96,'xy');
 for(let i=0;i<96;i++){
  const a=i/96*TAU,b=a+TAU/96-.0027;
  for(let j=0;j<4;j++){
   const inner=.806+.106*j,outer=inner+.101;
   m.quad(sunward(a,inner),sunward(a,outer),sunward(b,outer),sunward(b,inner),r.pick([gold,'b96725','e48b22','f29a32','dca23b']),METAL);
  }
  const h=1.805+.44*cos(a*12)**12+.13*sin(a*12)**12;
  m.tri(sunward(a,1.489,-.03),sunward(b,1.489,-.03),sunward(.5*(a+b),h,-.05),i%2?gold:gilt,METAL);
 }
 for(const [r,w,c] of [[.806,.024,gilt],[1.121,.011,brass],[1.222,.032,gilt],[1.264,.207,ink],[1.462,.025,sun],[1.503,.026,brass],[1.554,.011,gilt],[1.646,.005,gilt]]){
  m.ring([0,0,.013],r,r+w,c,METAL,96,'xy');
 }
 for(let i=0;i<24;i++){
  const a=i*TAU/24,odd=i%2,l=odd?1.647:2.101;
  const tip=sunward(a,l,.013),root=sunward(a,1.249,.055);
  const mid=sunward(a,1.495,.137),p=sunward(a,1.365,.117);
  for(const s of pairs){
   const wing=sunward(a+.131*s,1.451,.045);
   m.tri(root,wing,mid,odd?aqua:madder,GLAZE);
   m.tri(wing,mid,tip,odd?ocean:plum,GLAZE);
   m.tube([root,wing,tip],.012,gilt,METAL,4);
   m.tri(root,sunward(a+.064*s,1.307,.087),p,gold,METAL);
   if(!odd)m.rod(wing,sunward(a+.059*s,l-.197,.054),.031,.001,sun,METAL,4);
  }
  m.rod(tip,root,.009,.019,gilt,METAL,5);
  m.oval(p,[.035,.035,.038],odd?sky:gilt,odd?GLOW:METAL,6,4);
  if(!odd){
   m.oval(tip,[.044,.044,.043],gilt,METAL,6,4);
   m.rod(sunward(a-.036,1.937,.05),sunward(a+.036,1.937,.05),.012,.012,gold,METAL,5);
  }
 }
}
function robe(m){
 // Dark blue velvet over a cinnabar stole. The lower edge trails in the tide.
 const pleat=([x,y,z],a)=>[x+.074*sin(a*15),y-.244*max(0,cos(a))**4,z+.042*cos(a*15)];
 m.lathe([0,0,-.082],[[-.17,1.594,1.04],[.295,1.387,.931],[.894,1.205,.785],[1.513,1.125,.651],[1.946,1.222,.641],[2.219,.911,.502],[2.42,.428,.421],[2.698,.356,.282]],(k,i)=>[ink,ink,ocean,'18314b',ocean][i%5],CLOTH,45,0,.13,pleat);
 m.lathe(zero,[[-.024,.28,.112,0,.932],[1.34,.39,.117,0,.649],[1.852,.394,.156,0,.51],[2.29,.311,.108,0,.292]],(k,i)=>[red,madder,plum,madder][i%4],CLOTH,16);
 m.lathe(zero,[[1.81,.68,.682],[1.957,.864,.657],[2.13,.887,.573],[2.34,.644,.454],[2.482,.418,.39]],
  (j,i)=>j===1?(i%2?plum:madder):[gold,red,aqua,brass][j],METAL,24,0,.12,([x,y,z],a)=>[x,y-.268*max(0,cos(a))**2,z]);
 for(const s of pairs){
  // Mantle with a damask hem and a broad outer stripe which can catch the wind.
  const cloak=(t,v)=>{
   const width=.825+1.415*t+.112*sin(3.9*v+4*t);
   const rip=sin(v*24+t*2);
   return [s*(.312-.124*t+width*v+.114*sin(t*4.2)),2.358-2.45*t-.055*rip-.291*v*(1-t),
    .417+.625*t+.066*rip-.757*v**2-.94*t*v];
  };
  let a=path(19,t=>cloak(t,0));
  for(let i=1;i<=38;i++){
   const b=path(19,t=>cloak(t,i/38));
   const hem=[gold,madder,red,plum,madder,gilt,aqua,gold];
   m.join(a,b,hem[i-1]??(i>=37?gold:[ink,ocean,'143b51','132849'][i%4]),silk,false);a=b;
  }
  for(const v of [.073,.928]){
   for(let i=0;i<15;i++){
    const t=i/15;
    m.fan([[t,v-.034],[t+.026,v],[t,v+.034],[t-.026,v]].map(([k,h])=>shift(cloak(k,h),0,0,.023)),i%2?sun:gilt,silk,shift(cloak(t,v),0,0,.048));
   }
  }
  // Strings of pearls and pieces of the broken seals.
  for(let i=0;i<3;i++){
   const chain=path(18,t=>[s*t*(.914+.115*i),1.84+.352*t-.12*sin(PI*t)-.164*i,.697-.312*t*t+.029*i]);
   m.tube(chain,.018,i===1?brass:gold,METAL,5);
   if(i!==1)beads(m,chain,.027);
   for(const j of [7,11,15]){
    const p=chain[j];
    star(m,shift(p,0,-.07),.044,.076,.031,gold);
    star(m,shift(p,0,-.071,.029),.025,.046,.017,i?madder:aqua,GLAZE);
   }
  }
  const shield=[s*1.065,1.936,.318];
  m.oval(shield,[.283,.242,.139],brass,METAL,12,5);
  m.oval(shift(shield,0,0,.016),[.245,.212,.174],gold,METAL,12,5);
  m.oval(shift(shield,0,0,.161),[.118,.106,.064],aqua,GLAZE);
  star(m,shift(shield,0,0,.226),.04,.082,.022,gilt);
 }
 for(const [r,w,c] of [[.416,.094,ink],[.459,.034,gilt],[.36,.017,gold],[.412,.011,red]]){
  m.ring([0,1.203,.932],r,r+w,c,METAL,44,'xy');
 }
 for(let i=0;i<18;i++)star(m,shift(sunward(i*TAU/18,.419),0,1.203,.963),.026,.041,.046,gilt);
 m.tube([[0,1.893,.667],[0,1.643,.923],[0,1.561,1.025]],.027,gold,METAL,5);
}
function arms(root,paint,s){
 const upper=new Forge(),fore=new Forge(),hand=new Forge(),chains=new Forge();
 upper.lathe(zero,[[-.977,.29],[-.813,.345],[-.696,.359],[-.445,.322],[-.388,.35],[-.329,.353],[-.29,.348],[-.118,.307],[.086,.246]],
  (j,i)=>[ocean,ink,ink,gold,plum,gold,i%2?red:madder,gold][j],CLOTH,14);
 fore.lathe(zero,[[-.174,.203],[-.06,.312],[.06,.291],[.285,.263],[.329,.273],[.496,.224],[.532,.196],[.611,.143],[.628,.138]],
  (j,i)=>[ink,ocean,madder,gold,i%2?'88351d':'b56321',gilt,aqua,gold][j],METAL,14);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  fore.rod(arc(zero,a,.281,.306),arc(zero,a,.221,.523),.017,.014,gilt,METAL,5);
  fore.oval(arc(zero,a,.256,.412),[.035,.041,.035],i%2?gilt:aqua,GLAZE,6,3);
 }
 // Palm up. Each segmented finger curls toward the small bell in her sleeve.
 hand.lathe(zero,[[-.053,.104,.101],[.051,.129,.114],[.212,.163,.096],[.285,.157,.068]],
  (j,i)=>j===1?'c58140':gold,METAL,12,0,.33);
 for(let i=0;i<4;i++){
  const u=(i-1.5)/1.5,l=[.286,.314,.285,.236][i];
  const finger=path(4,t=>[s*u*(.119+.067*t),.259+l*t,.036*t+.076*t*t-.014*i]);
  hand.tube(finger,[.044,.041,.032,.018],sun,METAL,6,true);
  hand.oval(finger[1],[.044,.029,.045],i===2?madder:brass,METAL,7,3);
 }
 hand.tube([[-s*.076,.082,.041],[-s*.179,.161,.071],[-s*.244,.214,.123],[-s*.266,.309,.163]],[.071,.058,.041,.026],sun,METAL,7,true);
 star(hand,[0,.15,.111],.061,.097,.023,aqua,GLAZE);
 for(const d of [-1,1]){
  const chain=path(11,t=>[d*.065+.131*s*t,.019-1.083*t,.026+.13*sin(PI*t)]);
  chains.tube(chain,.009,gold,METAL,4);
  beads(chains,chain.filter((_,i)=>!(i%2)),.022);
  star(chains,chain.at(-1),.064,.134,.043,gilt);
  star(chains,shift(chain.at(-1),0,.011,.036),.029,.073,.016,aqua,GLAZE);
 }
 const shoulder=upper.bake(root,paint,[s*.986,1.942,-.02]);
 const elbow=fore.bake(shoulder,paint,[0,-.877,0]);
 const palm=hand.bake(elbow,paint,[0,.617,0]);
 const chain=chains.bake(elbow,paint,[s*.089,.39,.238]);
 const chime=new Forge();bell(chime);
 const charm=chime.bake(chain,paint,[s*.105,-.675,.029]);charm.scale.setScalar(.81);
 return {s,shoulder,elbow,palm,chain,charm};
}

// Separate lighting for the apparition. The lacquer on her face catches the
// bell's warm light even at a night encounter or in the shadow of a tower.
function goldLeaf(uniforms){
 return new T.ShaderMaterial({uniforms,side:T.DoubleSide,
  vertexShader:`
   attribute vec3 pigment;attribute float surface;
   uniform float t;
   varying vec3 local,N,C;
   varying vec2 st;
   varying float mode,level;
   uniform float origin,scaleY;
   void main(){
    vec3 p=position;
    if(surface>11.5){
     float f=1.-smoothstep(.0,2.1,p.y);
     p.x+=sign(p.x)*.23*sin(p.y*4.+p.x+21.*t)*f;
     p.z+=.293*sin(p.x*4.+p.y+23.*t)*f;
    }
    vec4 v=modelMatrix*vec4(p,1.);
    N=normalize(normalMatrix*normal);C=pigment;
    mode=surface;local=position;st=uv;level=(v.y-origin)/scaleY;
    gl_Position=projectionMatrix*viewMatrix*v;
   }`,
  fragmentShader:`
   uniform float t,edge,toll;
   uniform sampler2D grain,queenMap;
   varying vec3 local,N,C;
   varying vec2 st;
   varying float mode,level;
   void main(){
    vec2 plane=local.xy+local.z*vec2(.73,.2);
    vec3 tooth=texture2D(grain,plane*.837).rgb-.5;
    float dust=fract(52.982*.987*fract(dot(floor(plane*258.),vec2(.06711056,.00583715))))-.5;
    float line=level+.061*sin(plane.x*12.+t*45.)+.044*(tooth.x+dust);
    float immerse=min(line,edge-line);
    if(immerse<0.)discard;
    // The entire carving breaks into gold tesserae when the bell sounds.
    // Fade all levels together so a partial torso never remains in the field.
    vec2 block=floor(plane*22.+tooth.x*1.23);
    float tile=fract(52.982*.987*fract(dot(block,vec2(.06711056,.00583715))));
    float split=smoothstep(.396,.467,t);
    float glint=.884*tile+.116*clamp(level*.27,0.,1.)-split;
    if(glint<0.)discard;
    vec3 n=normalize(N);if(n.z<0.)n=-n;
    float rim=pow(max(0.,1.-n.z),2.3);
    float key=max(0.,dot(n,normalize(vec3(-.72,.81,.41))));
    float gleam=max(0.,dot(n,normalize(vec3(-.41,.2,.873))));
    float light=smoothstep(.01,.17,key)*.38+.62*key;
    float fleck=.47*tooth.x+.334*tooth.y+.061*tooth.z+.139*dust;
    vec3 ochre=vec3(1.,.616,.163),ivory=vec3(1.,.867,.58),cyan=vec3(.143,.864,.878);
    vec3 c=C*(vec3(.397,.463,.621)+light*vec3(1.05,.891,.61))*(1.+fleck);
    if(abs(mode-1.)<.1){
     float strip=.5+.5*sin(n.x*8.+n.y*6.+4.*fleck);
     c+=.25*ochre*(.1+strip)+ivory*(.44*pow(gleam,14.)+.22*pow(strip,7.)*light);
     c=mix(c,c*vec3(.26,.64,.79),.73*(1.-smoothstep(-.276,-.164,fleck)));
     c+=ivory*.32*smoothstep(.177,.327,fleck+.129*light);
    }else if(abs(mode-6.)<.1){
     c=texture2D(queenMap,st).rgb*(vec3(.856,.824,.883)+.31*light)+ivory*pow(gleam,11.)*.103;
    }else if(abs(mode-3.)<.1)c=C*(.94+.34*toll);
    else if(abs(mode-8.)<.1)c+=cyan*.18+vec3(.29)*pow(gleam,9.);
    else{
     float weave=sin(plane.y*418.)*sin(plane.x*394.);
     c*=1.+.112*weave*(1.-smoothstep(.44,1.56,fwidth(plane.x)*197.));
    }
    c+=(vec3(.03,.24,.31)+.17*cyan*rim)*max(0.,-n.y)+rim*mix(cyan*.43,ivory*.48,smoothstep(-.04,.23,n.x));
    c+=toll*(.271*ivory*max(0.,-n.y)+ochre*.114);
    c+=cyan*exp(-abs(line)*1.36)*.62+ivory*exp(-immerse*7.)*.88;
    c+=split*vec3(.62,.421,.102)*exp(-glint*5.);
    gl_FragColor=vec4(c,.71);
   }`
 });
}

export function sculptQueen(root,art){
 const u={queenMap:art.u.queenMap||{value:null},grain:art.u.grain||{value:null},t:{value:0},origin:{value:0},scaleY:{value:1},edge:{value:0},toll:{value:0}};
 const paint=goldLeaf(u);
 const mask=new Forge(),faults=new Forge(),halo=new Forge(),gown=new Forge(),votive=new Forge(),drop=new Forge();
 effigy(mask,faults);orphrey(halo);robe(gown);bell(votive);
 // The fractures that once rained fire now hold gold.
 mask.stamp(faults,zero);
 // Enamel drops lock the gilt collar to the veil below each cheek.
 for(let i=-4;i<=4;i++){
  const a=i*.303,p=arc([0,-.911,-.068],a,.417);
  star(mask,p,.049,.097,.023,gilt);
  star(mask,arc(p,a,.023),.031,.066,.017,i%2?madder:aqua,GLAZE);
  mask.oval(shift(p,0,-.092),[.019,.028,.021],ivory,METAL,6,3);
 }
 const head=mask.bake(root,paint,[0,3.124,.225]);head.name='Vesna';
 const aureole=halo.bake(root,paint,[0,3.192,-.625]);aureole.name='Twelve swallows';
 gown.bake(root,paint).name='The queen’s mantle';
 const chime=votive.bake(root,paint,[0,1.563,1.018]);chime.scale.setScalar(1.69);chime.name='Recast bell';
 const sleeves=pairs.map(s=>arms(root,paint,s));
 const beads=[];
 drop.lathe(zero,[[-.081,.002],[-.016,.031],[.024,.028],[.043,.011]],(j,i)=>i%3?sky:gilt,GLAZE,7);
 for(const s of pairs)for(let i=0;i<5;i++){
  const mesh=drop.bake(head,paint);beads.push({i,s,mesh});
 }
 function pose(t,rise,toll){
  const reach=smooth(.179,.397,t),bow=smooth(.067,.254,t),release=smooth(.406,.622,t);
  const ring=max(0,t-.395),wave=sin(83*ring)*Math.exp(-ring*12);
  u.t.value=t;u.toll.value=toll;u.edge.value=mix(-.11,5.716,rise);
  u.origin.value=root.position.y;u.scaleY.value=root.scale.y;
  head.position.y=3.012+.115*bow+.033*wave-.12*release;
  head.rotation.set(.298-.414*bow+.216*release,.242-.395*bow+.189*reach,.118-.131*reach+.037*release,'YXZ');
  aureole.rotation.z=-.249+.557*reach-.072*wave;
  aureole.scale.setScalar(.68+.32*smooth(.063,.236,t)+.077*toll);
  chime.rotation.set(-.31+.623*reach-.361*wave,0,-.343*sin(39*t)-.347*wave);
  for(const {s,shoulder,elbow,palm,chain,charm} of sleeves){
   const extend=smooth(.167,.394,t+(s>0?.02:-.01));
   shoulder.rotation.set(-.416+.226*extend,s*.028,s*(.097+1.068*extend+.139*wave),'ZXY');
   elbow.rotation.set(.712-.165*extend,s*.029,s*(.813-1.962*extend)-shoulder.rotation.z,'ZXY');
   palm.rotation.set(-.173+.392*extend,-s*(.473-.246*extend),s*(.197-.57*extend+.155*wave));
   chain.quaternion.multiplyQuaternions(shoulder.quaternion,elbow.quaternion).invert();
   chain.rotateZ(s*(.29*sin(29*t)+.252*wave));
   charm.rotation.z=-s*.328*sin(51*t);
  }
  for(const {i,s,mesh} of beads){
   const f=(t*4.631+i*.2)%1,h=sin(PI*f);
   mesh.position.set(s*(.253+.617*f*f+.119*h),-.594+1.236*f,.341+.162*h);
   mesh.scale.setScalar(h*(.84+.37*sin(57*t+i)));
   mesh.rotation.z=-s*(.554*f+.109);
  }
 }
 return {head,aureole,chime,sleeves,beads,pose};
}
