import * as T from '../../shrine/vendor/three.module.min.js';
import {Forge,shift,arc,lerp,smooth,rng,sin,cos,TAU,LEAF,WOOD,METAL,GLAZE} from '../../shrine/forge.mjs';
import {cells} from '../../v2/glassfen/board.mjs';

// Tufts spring from below the low-water mark. Only the seed heads stand
// above the tallest tide. The old post at the bend has become a nursery.
function sedge(m,p,h,r){
 for(let i=0;i<13;i++){
  const a=i*2.4,foot=arc(p,a,r(.01,.095)),reach=r(.08,.22);
  const elbow=arc(foot,a,reach*.17,h*r(.44,.62)),tip=arc(foot,a,reach,h*r(.61,1));
  const b=a+1.56,c=r.pick(['446b53','7c924e','92a258','547349','bdac63']);
  const left=arc(elbow,b,-.015),right=arc(elbow,b,.015);
  m.quad(arc(foot,b,-.018),arc(foot,b,.018),right,left,'3f6453',LEAF);
  m.tri(left,right,tip,c,LEAF);
 }
 for(let j=0;j<2;j++){
  const top=arc(p,r(0,TAU),r(.06,.14),h*r(1.04,1.31));
  m.rod(p,top,.009,.006,'987f45',LEAF,3,false);
  m.rod(lerp(top,p,.14),top,.018,.012,j?'ac652e':'dc9a47',LEAF,4);
 }
}

function drum(m,nest,r){
 const base=[0,0,0],h=nest?.62:.41;
 m.lathe(base,[[-.22,.235],[h-.14,.194],[h-.09,.218],[h-.061,.204]],
  (j,i)=>j===1?'986339':i%2?'4d6860':'78917d',0,20,0,.16);
 m.lathe(base,[[h-.12,.219],[h-.08,.226],[h-.05,.217]],'dc9b44',METAL,20);
 m.lathe(base,[[h-.05,.212],[h,.21],[h+.082,.196]],
  (j,i)=>j?'c5b383':i%2?'245357':'346466',GLAZE,20,0,0,
  (q,a,i,j)=>j===2?shift(q,0,.034*sin(i*2.3)+.045*cos(a)):q);
 for(let i=0;i<10;i++){
  const a=TAU*i/10;
  m.tri(arc(base,a-.11,.211,h-.117),arc(base,a+.11,.211,h-.117),
   arc(base,a,.214,h-r(.18,.25)),'e4b75a',METAL);
 }
 if(!nest)return;
 const basket=[0,h+.104,0];
 m.lathe(basket,[[-.06,.113],[0,.188],[.044,.201],[.021,.142],[-.003,.096]],
  (j,i)=>i%3?'85613a':'805135',WOOD,11);
 for(let i=0;i<23;i++){
  const a=TAU*i/23,b=r(-.003,.053);
  m.rod(arc(basket,a-.42,.215,b),arc(basket,a+.43,r(.207,.267),b+r(-.027,.032)),
   .012,.006,r.pick(['b38448','c69b60','563f2b']),WOOD,3,false);
 }
 for(let i=0;i<3;i++)m.oval(arc(basket,i*TAU/3,.063,.04),[.041,.056,.039],'f1dfa8',0,6,3);
}

function bank(art,x,z,seed,post){
 const m=new Forge(),r=rng(seed),root=[0,-.056,0];
 if(post)drum(m,post===2,r);
 for(let i=0;i<(post?5:4);i++){
  const v=arc(root,i*2.4,r(post?.29:.08,.43));
  m.oval(shift(v,0,.079),[r(.125,.2),r(.12,.199),.131],r.pick(['547067','415e53','998f67']),0,6,3);
  sedge(m,v,r(.39,post?.57:.51),r);
 }
 const mesh=m.bake(art.solids,art.paint,[x,0,z]);
 mesh.name=post===2?'The cranes’ nest':post?'Gilt ruin':'Drowned reeds';
 let radius=0,top=0;
 for(let i=0;i<m.pos.length;i+=3){
  radius=Math.max(radius,Math.hypot(m.pos[i],m.pos[i+2]));
  top=Math.max(top,m.pos[i+1]);
 }
 return {mesh,x,z,radius:radius+.04,top:top+.025};
}

// A red-crowned crane in level flight. Distinct elbow, wrist and remiges
// let the hand fold on recovery without shearing off the shoulder.
function crane(){
 const m=new Forge(),white='fff6dc',slate='253042';
 m.oval([0,0,0],[.057,.065,.168],white,0,8,4);
 m.tube([[0,.005,.076],[0,.05,.14],[0,.074,.261],[0,.059,.37]],[.056,.035,.021,.022],slate);
 m.oval([0,.062,.369],[.031,.037,.049],white,0,7,4);
 m.oval([0,.088,.374],[.026,.016,.031],'cd392c',0,6,3);
 m.rod([0,.06,.407],[0,.054,.529],.016,0,'ad7235',0,5,false);
 m.rod([0,.009,-.099],[0,.027,-.25],.047,0,white,0,6,false);
 for(const side of [-1,1]){
  const leg=[.02*side,-.02,-.103],ankle=[.032*side,-.047,-.461];
  m.rod(leg,ankle,.01,.006,slate,0,4,false);
  for(const dx of [-.012,.012])m.rod(ankle,shift(ankle,dx,-.005,-.057),.006,0,slate,0,3,false);
  const rows=[[.036,.043,.078,-.093],[.133,.06,.092,-.165],[.232,.051,.074,-.198],
   [.307,.048,.117,-.17],[.419,.03,.139,-.11],[.525,.026,.137,-.056],[.591,.016,.097,-.008]]
   .map(([x,y,f,b])=>[[side*x,y,f],[side*x,y+.018,(f+b)*.55],[side*x,y-.014,b]]);
  for(let i=1;i<rows.length;i++){
   const [a,b,c]=rows[i-1],[d,e,f]=rows[i];
   m.quad(a,b,e,d,white,1);
   m.quad(b,c,f,e,'e6e7dc',1);
   const tip=shift(lerp(c,f,.6),side*.041,-.018,-.073);
   m.quad(lerp(b,c,.56),c,tip,lerp(e,f,.66),'384555',1);
  }
  for(let j=0;j<7;j++){
   const a=j*.242-.07,root=[side*(.566-.019*j),.019,.109-.027*j];
   const tip=[side*(.557+.254*cos(a)),.01-.022*sin(a),.098-.345*sin(a)];
   const v=lerp(root,tip,.78);
   m.quad(shift(root,0,0,.025),shift(root,0,0,-.036),
    shift(v,side*-.024*sin(a),0,-.03*cos(a)),tip,j%2?'303c4a':slate,1);
  }
 }
 return m.geometry();
}

function flock(art){
 const g=new T.InstancedBufferGeometry().copy(crane());
 g.instanceCount=3;
 for(const [name,size] of [['flight',4],['beat',4],['air',3]])
  g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(3*size),size).setUsage(T.DynamicDrawUsage));
 const mat=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
   attribute float surface;
   attribute vec3 pigment, air;
   attribute vec4 flight, beat;
   varying vec4 feather;
   vec2 turn(vec2 v,float a){
    return mat2(cos(a),sin(a),-sin(a),cos(a))*v;
   }
   void main(){
    vec3 p=position;
    if(surface>.5){
     float side=sign(p.x);
     p.x=abs(p.x);
     if(p.x>.419){
      p.xz=turn(p.xz-vec2(.419,.139),-.96*beat.z)+vec2(.419,.139);
      p.xy=turn(p.xy-vec2(.419,.03),beat.w)+vec2(.419,.03);
     }
     if(abs(position.x)>.232){
      p.xz=turn(p.xz-vec2(.232,.074),.44*beat.z)+vec2(.232,.074);
      p.xy=turn(p.xy-vec2(.232,.051),-.5*beat.z)+vec2(.232,.051);
     }
     p.xy=turn(p.xy-vec2(.036,.043),beat.y)+vec2(.036,.043);
     p.x*=side;
    }
    p.xy=turn(p.xy,air.x);
    p.xz=turn(p.xz,-beat.x);
    feather=vec4(mix(pigment*(.955+.04*normal.y),vec3(.92,.81,.625),air.z),air.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(flight.xyz+p*flight.w,1.);
   }`,
  fragmentShader:`
   varying vec4 feather;
   void main(){
    if(feather.a<.003)discard;
    gl_FragColor=feather;
   }`
 });
 const mesh=new T.Mesh(g,mat);
 mesh.name='Red-crowned cranes';
 mesh.frustumCulled=false;
 art.hidden.add(mesh);
 return mesh;
}

// Two passages over the north water with a long rest between them. Vary
// the wing beats, not the spacing of the birds in the loose family V.
function migrate(birds,time,view,reduce,c,s,cp,sp){
 const clock=time%36.8,far=clock>16.6;
 const opacity=reduce?0:smooth(5.8,8.7,view.span);
 birds.visible=false;
 if(!opacity||(!far&&clock>11.5)||clock>31)return;
 const {flight,beat,air}=birds.geometry.attributes;
 birds.geometry.instanceCount=far?2:3;
 for(let i=0;i<birds.geometry.instanceCount;i++){
  const age=clock-(far?16.6:0)-i*.42;
  const x=far?-6.82+1.69*age:13.82-2.21*age;
  const z=(far?-9.31:-7.38)+.37*sin(.8*age)+(i===1?.85:i===2?-.91:0);
  const ph=age*(8.25-i*.26)+1.9*i,drive=smooth(-.47,.19,sin(.99*age+.29*i));
  const climb=far?2.94-2.17*smooth(3.6,10,age):1.28+2.25*smooth(1.5,6.65,age);
  const y=climb+i*.034+.11*sin(age*.94)+.027*drive*sin(ph-1.8);
  const size=(far?.473:.654)-i*.043;
  const dep=x*s+z*c,across=x*c-z*s;
  const end=far?13.3:10.5;
  let k=opacity*smooth(0,1.5,age)*smooth(end,end-1.55,age)*smooth(2.6,4.2,-dep);
  // Let the architecture occlude the birds naturally. As the camera turns
  // away, mask any flight path that would come in front of a playable tile.
  const low=y*cp-dep*sp-size*.93;
  for(const tile of cells){
   if(!k)break;
   const dx=Math.abs(across-(tile.x*c-tile.z*s))-.72-size*.93;
   if(dx>.28)continue;
   const d=tile.x*s+tile.z*c;
   const dy=low-((tile.y+1.57)*cp-(d-.72)*sp);
   k=Math.min(k,smooth(0,.28,Math.max(dx,dy,d-.72-dep-size*.93)));
  }
  const fold=drive*smooth(-.14,.91,cos(ph));
  flight.setXYZW(i,x,y,z,size);
  beat.setXYZW(i,Math.atan2(far?1.69:-2.21,.296*cos(.8*age)),
   .11+.78*drive*sin(ph),fold,.23*drive*sin(ph-.55)-.57*fold);
  air.setXYZ(i,.126*sin(age*.92+.27*i),k,far?.42:.12);
  if(k>.003)birds.visible=true;
 }
 if(birds.visible)flight.needsUpdate=beat.needsUpdate=air.needsUpdate=true;
}

export function shallows(art){
 const banks=art.illumination?[bank(art,-4.36,-4.74,124,2),bank(art,6.36,-1.38,440,1),
  bank(art,-5.96,.24,732,0)]:[bank(art,-4.36,-4.74,124,2),bank(art,7.97,-1.38,440,1),
  bank(art,7.1,4.12,337,0),bank(art,-6.58,.55,732,0)];
 const birds=flock(art);
 function tick(time,view,reduce){
  const c=cos(view.yaw),s=sin(view.yaw),cp=cos(view.pitch),sp=sin(view.pitch);
  const sea=art.u.sea.value;
  for(const {mesh,x,z,radius,top} of banks){
   const dep=x*s+z*c,across=x*c-z*s;
   const crest=top*cp-(dep-radius)*sp;
   let k=1;
   // Submerge the bank where it would obscure a playing edge on rotation.
   // Silhouettes behind the edge already yield to it in the depth buffer.
   for(const tile of cells){
    const d=tile.x*s+tile.z*c;
    const dx=Math.abs(across-(tile.x*c-tile.z*s))-radius-.72;
    const dy=Math.max(tile.y,sea)*cp-(d+.72)*sp-crest;
    k=Math.min(k,smooth(0,.28,Math.max(dx,dy,d-.72-dep-radius)));
    if(!k)break;
   }
   mesh.position.y=(k-1)*(top+.03);
   mesh.visible=k>.001;
  }
  migrate(birds,time,view,reduce,c,s,cp,sp);
 }
 function dispose(){
  for(const item of [...banks.map(b=>b.mesh),birds]){
   item.removeFromParent();
   item.geometry.dispose();
  }
  birds.material.dispose();
 }
 return {tick,birds,banks,dispose};
}
