// Lida and Marko share a cut with the older winter coats. Lay a second
// narrow woven border along the return of the upper scarf. Negative U is
// private to their unpainted rolls and shoulders. The artist's goldwork
// keeps its original sheet and every vertex of its original registration.
import {BROCADE,METAL,PI,add,mul,normal,unit,zero} from '../shrine/forge.mjs';
import {garmentShadow} from '../shrine/companion-weave.mjs';

export function rollWeave(mesh){
 const {surface,uv}=mesh.geometry.attributes;
 // shawl() in companion-tailoring turns a 20-sided neck facing, then
 // three 32-sided rolls. Each roll has six strips and two fan caps.
 const cols=32,strip=6*cols,pass=7*strip;
 const du=[0,1,1,0,1,0],dv=[0,0,1,0,1,1];
 let index=-20*4*6;
 for(let i=0;i<surface.count;i+=3){
  if(surface.getX(i)!==BROCADE)continue;
  const k=index;index+=3;
  if(k<0||k>=3*pass||uv.getX(i)>1.5)continue;
  const row=Math.floor(k%pass/strip),offset=k>=2*pass?1:3;
  if(row===6){
   // The upper cap is exposed under the chin. Carry the weft across it
   // from the last ring, running inwards to the centre of the neck.
   if(k%strip<strip/2)continue;
   const u=(k%strip-strip/2)/3;
   uv.setXY(i,-offset-(u+.5)/cols,1.48);
   uv.setXY(i+1,-offset-u/cols,1);
   uv.setXY(i+2,-offset-(u+1)/cols,1);
   continue;
  }
  const col=Math.floor(k%strip/6);
  for(let j=0;j<3;j++){
   const v=k%6+j;
   uv.setXY(i+j,-offset-(col+du[v])/cols,(row+dv[v])/6);
  }
 }
 uv.needsUpdate=true;
 // clothPaint owns this costume material. The portrait is already on a
 // separate shader, and the original shared stage paint has no vesture.
 const m=mesh.material;
 if(!m?.uniforms?.vesture)return;
 m.fragmentShader=m.fragmentShader
  .replace('float sunValue=shade(sunCoord.xyz,ndl);',garmentShadow('st.x<-.5'))
  .replace('}else if(mode<4.5){',finish+'}else if(mode<4.5){');
}

export function shoulderPanels(m,P,rows,colours,mat,sign,trim){
 // Tangents of the same fitted sleeve let the wash turn continuously
 // over the cloth and steel, while leaving the raised hems sharp.
 const rings=rows.map(v=>Array.from({length:15},(_,i)=>{
  const u=i/14,a=(u-.084)*PI*1.2;
  const n=mul(normal(P(a-.01,v),P(a+.01,v),P(a,v+.01)),-sign);
  return {p:P(a,v),n,uv:[-5-u,v]};
 }));
 const top=rings[0],centre=mul(top.reduce((p,q)=>add(p,q.p),zero),1/top.length);
 const tilt=unit([sign*.33,1,-.13]);
 for(let i=0;i<top.length;i++){
  const a=top[i],b=top[(i+1)%top.length];
  m.tri(centre,a.p,b.p,colours[0],mat,[tilt,a.n,b.n],trim?[[-5,0],[-5,0],[-5,0]]:null);
 }
 for(let j=1;j<rows.length;j++)for(let i=0;i<14;i++){
  const a=rings[j-1],b=rings[j],q=[a[i],a[i+1],b[i+1],b[i]];
  const band=j===5||j===7;
  m.quad(...q.map(v=>v.p),colours[j-1],band?METAL:mat,
   band?null:q.map(v=>v.n),trim&&!band?q.map(v=>v.uv):null);
 }
}

const finish=`
 }else if(mode<4.5&&turned){
  relief=.56;
  bool sleeve=st.x< -4.5;
  float u=-st.x-(sleeve?5.:st.x< -2.5?3.:1.);
  float v=st.y;
  // Soft broken lines of pressure at the throat and between the stays.
  float curve=sin(18.84956*u+4.8*v);
  float t=sleeve?u*7.+.12*curve:v*5.3+.34*curve+.108*sin(56.5487*u+3.7*v);
  float fold=1.-smoothstep(.0,.18,abs(fract(t)-.5));
  float crest=1.-smoothstep(.0,.24,abs(fract(t+.166)-.5));
  float silk=.99+.088*crest-.197*fold+.147*tooth+.126*broad;
  float contact=sleeve?1.:smoothstep(.063,.127,length(restPoint.xz));
  vec3 dye=col;
  if(sleeve&&v<.805)dye=mix(vec3(.357,.091,.112),vec3(.702,.104,.079),smoothstep(.02,.47,v));
  float border=0.;
  if(detailTier>.58&&reflection<.5){
   // Offset the two threads by half a pick. Fine fibres disappear before
   // a single period falls below two physical pixels.
   float warp=fibre((sleeve?960.:1834.69)*u+43.*v+.54*curve);
   float weft=fibre(328.*v+31.41593*u+.72*warp);
   float slash=fibre(75.3982*u+16.*v+2.*curve);
   silk+=.047*warp+.053*weft+.028*warp*weft+.042*slash;
  }
  if(detailTier>.58&&reflection<.5&&(sleeve||st.x> -2.5)){
   // Small crosses of four lozenges between two lengths of gold cord.
   vec2 q=vec2(u*(sleeve?15.:32.),(v-(sleeve?.726:.815))*(sleeve?6.6:8.3));
   float px=max(fwidth(q.x),fwidth(q.y));
   float strength=1.-smoothstep(.064,.185,px);
   vec2 a=abs(vec2(fract(q.x+.5)-.5,q.y));
   float hi=max(a.x,a.y),lo=min(a.x,a.y);
   float crosslet=abs(hi-.164)+1.62*lo;
   float wire=abs(a.y-.385);
   float aa=max(.014,.56*px);
   float stitch=min(crosslet-.151,wire-.029);
   border=(1.-smoothstep(-aa,aa,stitch))*strength;
   float braid=(1.-smoothstep(.375,.438+aa,a.y))*strength;
   dye=mix(dye,dye*vec3(.541,.377,.473),braid*.71);
   dye=mix(dye,vec3(.939,.679,.275),border);
  }
  vec3 bounce=mix(vec3(.542,.471,.405),vec3(.416,.493,.613),night);
  vec3 shade=mix(light,bounce+.244*up,.28);
  c=dye*shade*silk*(.75+.25*contact);
  c+=vec3(.969,.746,.424)*(.038*fres*fres+border*(.069+.157*gloss));
`;
