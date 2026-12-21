import {Forge,TAU,cos,sin,shift,lerp,tint,METAL,ENAMEL,GLAZE,SKIN,CLOTH} from '../../shrine/forge.mjs';
import {frame,stone,garnet,gold,leaf} from '../../v3/glassfen/regalia-craft.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {wave} from '../../varda/watch-finery.mjs';

// On large, tailored pieces the weaver supplies a continuous UV chart.
// Small pieces get the same gold thread in the local plane of the cloth.
// Only the green channel of the ruby cloth selects the gold stitching.
export const weave=`
 if(abs(mode-14.)<.25||abs(mode-4.)<.25){
  bool tailored=st.x>=8.;
  bool mantle=st.x>2.&&st.x<3.&&st.y<.6666;
  #ifdef CIVIC_BROCADE
  // The watch uses the large square for its damask, not a mantle seal.
  mantle=false;
  #endif
  vec2 loomUV=tailored?st-vec2(8.,0.):mantle?vec2(st.x-2.,st.y*1.5):brush.xy*1.21;
  vec3 threadMap=texture2D(embroidery,loomUV).rgb;
  float gilt=smoothstep(.21,.66,threadMap.g);
  float red=smoothstep(.035,.30,col.r-max(col.g,col.b));
  float weaveAmount=tailored?.94:mantle?.42:mode>13.?.69:red*.42;
  vec3 leaf=vec3(1.,.72,.274)*(.78+.27*key+.17*sunValue);
  leaf+=vec3(.26,.25,.18)*smoothstep(.63,.91,threadMap.g);
  c*=.96+.10*threadMap.r;
  c=mix(c,leaf,gilt*weaveAmount);
 }
`;

// A narrow gold fillet, with the two folded leaves framing the cabochon.
// Keep the centre clear of the brow and the old wound.
const arc=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n));
const locks=['6e2d20','9f4124','b74f2a','d06a37'];
const pearl=(m,p,r)=>m.oval(p,[r,r*1.09,r],'ffe4be',ENAMEL,7,4,.77);
function circlet(m,small){
 const n=small?16:32;
 const band=(t,h)=>{const a=(2*t-1)*1.42;
  return [.096*sin(a),.15+.011*sin(a*2)**2+h,.108*cos(a)-.01];
 };
 const rows=[-.005,.001,.005].map(h=>arc(n,t=>band(t,h)));
 m.join(rows[0],rows[1],gold[1],METAL,false);
 m.join(rows[1],rows[2],gold[2],METAL,false);
 m.tube(rows[2],.0017,gold[3],METAL,4);
 const P=frame([0,.156,.1],[0,.19,1]);
 for(const s of [-1,1]){
  leaf(m,small,(u,v,h)=>P(s*(.004+.032*u),.017*u+.005*v,.002+h*.004-.006*u),gold);
  const p=[.092*s,.07,.013];
  m.rod(p,shift(p,.003*s,-.029,.004),.0026,.0017,gold[2],METAL,5);
  pearl(m,p,.0058);
  pearl(m,shift(p,.003*s,-.03,.004),.009);
 }
 stone(m,small,P,.0135,garnet,gold,1.5);
}

function hair(m,head,small){
 // Copper glazes over the original sculpt, including its twisted bun.
 const {pigment,surface}=head.geometry.attributes;
 for(let i=0;i<surface.count;i++){
  const material=surface.getX(i);
  const r=pigment.getX(i),g=pigment.getY(i),b=pigment.getZ(i);
  if(material===GLAZE)pigment.setXYZ(i,.068+r*1.82,.011+g*1.53,b*1.25);
  if(material===SKIN)pigment.setXYZ(i,r*1.22,g*1.45,b*1.78);
 }
 // Broad swept locks with a thin broken highlight on their outside edge.
 function curl(points,r,dye,phase=0){
  wave(m,points,[.25*r,.8*r,r,.63*r,.37*r,.009*r],dye,'f4934f',
   Math.sign(points[2][0]),small?9:17,phase);
 }
 for(const s of [-1,1]){
  const p=(x,y,z)=>[x*s,y,z];
  for(let i=0;i<7;i++){
   const k=i/6,phase=i*2.13+s,bias=s<0?.016:-.012;
   const lift=.013*sin(phase),fly=.018*cos(phase);
   curl([p(-.014*s,.217-.022*k,.055),p(.026,.25-.057*k+lift,.049+.04*k),
    p(.065,.249-.081*k+lift,.039+.046*k),p(.099,.203-.064*k+.48*lift,-.005+.059*k),
    p(.097+bias,.145-.053*k+fly,-.073+.045*k),
    p(.08+bias+.031*k,.124-.044*k+fly,-.139+.033*k),
    p(.087+fly+bias,.144-.071*k+lift,-.158+.029*k)],
    .025-.012*k,locks[(i+1)%3],phase);
   if(!small&&i%2===0)curl([p(.04,.226-.026*k,.06),p(.084,.228-.048*k+lift,.064),
    p(.122+bias,.18-.051*k+lift,.039),p(.11+bias,.13-.044*k,-.03),
    p(.148+bias,.13-.062*k+fly,-.08),p(.147+bias,.155-.068*k+fly,-.111)],
    .0045,locks[1],phase);
  }
  curl([p(.047,.197,.078),p(.076,.175,.072),p(.087,.141,.057),
   p(.075,.117,.066),p(.078,.087,.075),p(.093,.068,.072),
   p(.09,.05,.065),p(.079,.044,.063)],.0077,locks[1]);
  curl([p(.063,.188,.068),p(.085,.175,.056),p(.106,.142,.041),
   p(.103,.123,.022),p(.098,.118,.015)],.0045,locks[2]);
 }
 curl([[.012,.218,.061],[.002,.199,.083],[-.02,.18,.094],[-.046,.159,.097],
  [-.054,.14,.088],[-.064,.127,.079],[-.07,.111,.074]],.0051,locks[0]);
 curl([[.031,.205,.074],[.002,.249,.048],[-.031,.264,.033],[-.084,.235,.012],
  [-.092,.196,-.043],[-.071,.159,-.11],[-.117,.11,-.144]],.026,locks[2],1.3);
}

// The plait falls from behind the ear over the shield shoulder. The lower
// part rests on the cloak, so it follows the torso as the head looks away.
function braid(m,small){
 const spine=[[-.039,.562,-.135],[-.095,.526,-.119],[-.124,.503,-.043],
  [-.134,.477,.039],[-.144,.433,.095],[-.146,.387,.128],[-.123,.337,.158],[-.109,.284,.162]];
 const at=t=>{
  const v=t*(spine.length-1),j=Math.min(spine.length-2,Math.floor(v));
  return lerp(spine[j],spine[j+1],v-j);
 };
 for(let k=0;k<3;k++){
  const points=arc(small?35:56,t=>{
   const a=TAU*(k/3+t*3.3),r=.024-.009*t;
   return shift(at(t),r*cos(a),.009*sin(a)*(1-t),r*sin(a));
  });
  m.tube(points,points.map((_,i)=>.023-.009*i/points.length),locks[k],GLAZE,small?5:7);
  m.tube(points.map((p,i)=>shift(p,-.009,0,.018-.007*i/points.length)),.0024,locks[3],GLAZE,4);
 }
 m.rod(at(.95),at(1),.029,.027,gold[2],METAL,9);
 m.tube([at(1),[-.105,.26,.159],[-.089,.239,.161],[-.095,.209,.154]],
  [.026,.027,.017,.001],locks[1],GLAZE,8);
}
function scarf(m,small){
 // Three folds changing bias, cut low across the chin. Raised areas of
 // warm vermilion alternate with deeper madder tucked under each lip.
 const colors=['661328','a41723','c72a23','df4430','832023','b71e24','de382d','862021','cf2d24','dc4229'];
 const section=[[.305,.15,.14],[.337,.196,.175],[.349,.206,.182],
  [.365,.203,.178],[.369,.196,.17],[.375,.21,.175],[.394,.214,.171],
  [.407,.197,.152],[.404,.18,.146],[.428,.152,.125],[.417,.066,.081]];
 const folds=section.map(([h,w,d],j)=>arc(small?24:40,t=>{
  const a=t*TAU,s=sin(a),c=cos(a),crease=.009*sin(a*4+j*.67);
  return [(w+crease)*s,h+.043*s-.028*c+.014*sin(a*2+j*.16),c*(d+crease)];
 }));
 for(let j=0;j<colors.length;j++)m.join(folds[j],folds[j+1],i=>tint(colors[j],.93+.07*cos(i*.67+j)),CLOTH,false);
 m.tube(folds[1],.004,gold[1],METAL,5);
 const wheat=frame([.086,.365,.17],[.39,.4,1]);
 m.rod(wheat(-.045,-.041),wheat(.028,.029),.003,.002,gold[2],METAL);
 for(let i=-2;i<=2;i++){
  for(const s of [-1,1]){
   const stem=i*.012;
   leaf(m,small,(t,v,h)=>wheat(stem+.017*t+s*.013*t+.005*v,
    stem+.017*t-s*.013*t-.005*v,.003+.006*h),gold,gold,4);
  }
 }
 for(let i=0;i<14;i++){
  const a=-.88+.089*i;
  pearl(m,[.174*sin(a),.301+.064*a*a+.014*a,.18*cos(a)],.0082);
 }
 braid(m,small);
}

const headpieces=new WeakMap();
export function dressHero(art,actor,job){
 if(actor?.id!=='mara'||!actor.neck)return;
 // A field may inherit a fitted job. A later registration must respect it.
 if(!job&&headpieces.has(actor))return;
 const warden=!job||job==='warden';
 let outfit=headpieces.get(actor);
 if(!outfit){
  const head=actor.neck.children.find(part=>part.isMesh);
  if(!head)return;
  const small=mobileDisplay(),m=new Forge(),cloth=new Forge();
  hair(m,head,small);
  circlet(m,small);
  scarf(cloth,small);
  const comb=m.bake(head,art.paint),wrap=cloth.bake(actor.torso,art.paint);
  comb.name='Vesna’s comb';
  wrap.name='Mara · sheaf and pearls';
  outfit={comb,wrap};
  headpieces.set(actor,outfit);
 }
 outfit.comb.visible=outfit.wrap.visible=warden;
}
