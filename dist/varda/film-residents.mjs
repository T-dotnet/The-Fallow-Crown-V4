// The civilian wardrobe hangs on the campaign joints. The outer garments,
// castings and tools are made for the person in front of the lens.
import {Forge,PI,TAU,zero,sin,cos,shift,arc,tint,CLOTH,WOOD,METAL,FUR,BROCADE,brass,gold,gilt} from '../shrine/forge.mjs';
import {recruit} from '../shrine/companions.mjs';
import {lock} from '../shrine/foreshore-veyra-craft.mjs';
import {direct,engrave,remake,sides,line} from '../v2/glassfen/foes-craft.mjs';
import {wire,livery,disc} from './cast-regalia.mjs';
import {features,portraitMaterial,shadeNeck} from './cast-portrait.mjs';

const ivory='fff1cf',lapis='183c71',sage='a2a76c',plum='781527',coal='201421';
const roles={
 scribe:['Sera','healer',1.007,lapis,'111b42','096580'],
 baker:['Sima','healer',.89,'ae4b24','6c281c','f9cf7a'],
 council:['Councillor','mage',1.061,'aa1527','570d19',gold],
 surveyor:['Surveyor','mage',1.02,sage,'384239','b98c49']
};

function feather(m){
 const axis=t=>[-.117-.102*t,.158+.192*t,.027-.151*t*t];
 for(const s of sides){
  const edge=t=>shift(axis(t),s*.027*sin(PI*t),s*.008*sin(PI*t),.003);
  m.join(line(16,axis),line(16,edge),s===1?'218aca':'146682',BROCADE,false);
  for(let i=0;i<13;i++)wire(m,[axis(i/17),edge((i+3)/17)],.0016,i%3?'5bf0ed':'1a3f67',CLOTH,3);
 }
 wire(m,line(18,axis),.0019,gilt);
}
function head(m,id){
 const clerk=id==='scribe',girl=id==='baker',elder=id==='council';
 const feminine=clerk||girl;
 features(m,id);
 const shade=clerk?coal:elder?'72625e':girl?'6d2719':'3d261e';
 const highlight=clerk?'c9bba5':elder?'efdcb5':girl?'c06b3b':'744434';
 m.oval([0,.145,-.051],[.114,.117,.102],shade,FUR,17,8);
 for(const s of sides){
  const Q=(x,y,z)=>[x*s,y,z];
  for(let j=0;j<5;j++){
   const x=j*.005,ripple=sin(j*3.81+s*.83);
   const points=[Q(.012,.168+x,.055),Q(.054,.166+x*.7,.077),Q(.086,.147+x,.049),
    Q(.099+x,.113,.028),Q(.093+x,girl?.087:.066,.04),
    Q(.079+x,(girl?.063:.041)+.009*ripple,.056),
    Q(.087+x,(girl?.071:.024)+.011*ripple,.061+.005*ripple)];
   lock(m,points,[.019,.021,.019,.012,.009,.005,.001],tint(shade,.8+j*.09),j%2?highlight:null,s,14,FUR);
  }
  if(clerk){
   const p=Q(.104,.052,.053);
   m.ring(p,.011,.015,gilt,METAL,13,'xy');
   disc(m,shift(p,0,-.016),.007,ivory);
  }else if(elder||!feminine){
   const length=elder?.081:.031;
   for(let j=0;j<8;j++){
    const x=j/7,wave=sin(j*3.42+s*.65),tip=.008+.034*(1-x);
    const y=-length*(.53+.47*x)+wave*.007;
    lock(m,[Q(.074-.066*x,.061-.031*x,.048+.035*x),Q(.058-.052*x,.029-.011*x,.071+.029*x),
     Q(.047-.043*x,.004,.065+.034*x),Q(tip+.003*wave,y*.71,.072+.02*x),
     Q(tip-.006+.006*wave,y,.063+.017*x)],
     [.009,.013,.013,.009,.001],tint(shade,.97+.12*wave),j%2?highlight:null,s,10,FUR);
   }
  }
 }
 if(clerk){
  // A peaked scholar's hood. Its folded edge stops above the ears.
  const rim=(a,t)=>[sin(a)*(.123+.01*t),.191+.047*cos(a)-t*(.211-.117*cos(a)),cos(a)*.093-.044-.06*t];
  const edge=t=>line(28,u=>rim(.96+u*(TAU-1.92),t));
  m.join(edge(0),edge(1),lapis,BROCADE,false);
  for(const s of sides)wire(m,line(12,t=>rim(.96*s,t)),.0046,gold);
  m.lathe(zero,[[.19,.122,.128,0,-.036],[.238,.111,.124,0,-.042],[.274,.072,.079,0,-.07],[.28,.02,.033,0,-.118]],lapis,BROCADE,21);
  wire(m,line(30,t=>arc([0,.19,-.036],TAU*t,.125)),.005,gilt);
  feather(m);
 }else{
  const cloth=girl?ivory:elder?plum:sage;
  m.lathe(zero,[[.183,.12,.123],[.197,.135,.137],[.227,.143,.131],[.261,.118,.122],[.281,.064,.067],[.289,.007,.012]],
   j=>j===0?(girl?'d59a63':gold):cloth,BROCADE,21,0,.38);
  const brim=(a,h)=>[(.12+h)*sin(a),.183+h,(.124+h)*cos(a)];
  for(const h of [0,.014])wire(m,line(28,t=>brim(t*TAU,h)),.0027,girl?'c68d43':gilt);
  for(let i=0;i<14;i++){
   const a=TAU*i/14;
   const P=(x,y)=>brim(a+x,.007+y);
   m.quad(P(-.067,0),P(0,.005),P(.067,0),P(0,-.005),girl?ivory:cloth,BROCADE);
   wire(m,[arc(zero,a,.122,.192),arc(zero,a,.145,.225),arc(zero,a,.112,.264),arc(zero,a,.023,.288)],
    [.004,.006,.004,.001],girl?'e6cfa2':elder?gold:'687755',CLOTH);
  }
  if(elder)disc(m,[0,.218,.136],.018,gilt);
 }
}
function complexion(paint,id){
 const mat=portraitMaterial(paint,id);
 if(mat===paint)return mat;
 const g=mat.uniforms.enemyMap.value.image.getContext('2d');
 // Fine creases, flour, and the archivist's ink, in the portrait's
 // original millimetre chart. Each head owns its canvas texture.
 g.setTransform(2,0,0,-2,256,512);
 const stroke=(colour,path,width=1.3)=>{g.strokeStyle='#'+colour;g.lineWidth=width;g.stroke(new Path2D(path))};
 if(id==='baker'){
  for(let i=0;i<24;i++)stroke('ffefcf6e','M'+(16+i*.79)+' '+(81+5*cos(i*2.7))+'l8 4',2.3);
 }else if(id==='scribe'){
  stroke('271d3995','M-59 77L-48 80M-54 83L-48 84');
  stroke('692023b0','M-51 98Q-41 92-29 94M29 94Q41 93 51 98');
 }else if(id==='council'){
  for(let i=0;i<3;i++)stroke('66241980','M-42 '+(144+i*6)+'q40 -8 82 1');
  stroke('f8d8adcb','M-48 126L-25 121M25 122L53 126',2.5);
 }else stroke('602324aa','M-34 62L-39 47M38 47L33 62');
 return mat;
}
function clothes(a,id){
 const clerk=id==='scribe',girl=id==='baker',elder=id==='council';
 engrave(direct(a.torso),m=>{
  const collar=(height,depth)=>line(22,t=>[.174*sin((t-.5)*PI),.389-height*sin(t*PI),.027+depth*sin(t*PI)]);
  m.join(collar(.055,.126),collar(.179,.144),clerk||girl?ivory:elder?gold:'728048',BROCADE,false);
  for(const r of [.05,.179])wire(m,collar(r,.149),.005,gilt);
  if(girl){
   const top=[[-.087,.279,.177],[.087,.279,.177],[.119,.029,.146],[-.119,.029,.146]];
   m.panel(top,ivory,CLOTH,.004);
   for(const s of sides)wire(m,[[.078*s,.256,.179],[.112*s,.366,.109],[.1*s,.399,.014]],.012,ivory,CLOTH);
  }else{
   const badge=[0,.241,.184];
   disc(m,badge,.049,brass);disc(m,shift(badge,0,0,.015),.036,elder?plum:clerk?lapis:sage);
   for(const s of sides)wire(m,[shift(badge,-.023,.016*s,.033),shift(badge,.023,-.016*s,.033)],.003,gilt);
  }
 });
 if(girl||elder)engrave(direct(a.rig),m=>{
  const edge=t=>line(20,k=>{
   const x=2*k-1,y=girl?.342:.519;
   return [x*(.116+t*.046),.05-y*t,.143+.075*t-.052*x*x+.006*cos(11*x)];
  });
  const cloth=girl?ivory:'ba1725';
  for(let i=0;i<6;i++)m.join(edge(i/6),edge((i+1)/6),cloth,BROCADE,false);
  for(const j of [.89,.964])wire(m,edge(j),.005,girl?'9b4b2a':gilt);
 });
}
function keepsake(a,id,art){
 const m=new Forge();
 if(id==='baker'){
  // A scored loaf under Sima's arm.
  m.oval([0,.083,.061],[.068,.067,.166],'c57223',WOOD,17,9);
  for(let i=-2;i<=2;i++)wire(m,line(10,t=>[(t-.5)*.086,.145-.006*i*i-.011*cos(t*TAU),.061+i*.048+t*.017]),.004,'ffe3a2',CLOTH);
 }else if(id==='surveyor'||id==='scribe'){
  m.rod([0,-.115,0],[0,.147,0],.033,.033,ivory,CLOTH,15);
  for(const y of [-.071,.092])m.rod([0,y,0],[0,y+.016,0],.036,.036,plum,CLOTH,15);
  disc(m,[0,.093,.037],.019,gold);
 }else return;
 m.bake(a.arms[0].hand,art.paint).name=id==='baker'?'The shared loaf':'Bound vellum';
}
export function resident(id,art){
 const [name,role,scale,colour,shade,trim]=roles[id];
 const a=recruit(role,{actors:art.actors,paint:{}});
 a.root.traverse(o=>{if(o.isMesh)o.material=art.paint});
 a.root.name=name;a.speaker=name;a.civilian=true;
 a.root.scale.setScalar(scale);a.sword.visible=false;
 const face=direct(a.neck);
 livery(a.root,colour,shade,trim);
 shadeNeck(direct(a.torso),id,a.neck.position.y);
 remake(face,m=>head(m,id));
 face.scale.set(id==='council'?1.09:id==='baker'?.95:1,id==='baker'?.93:1,.991);
 face.material=complexion(art.paint,id);
 clothes(a,id);keepsake(a,id,art);
 return a;
}
