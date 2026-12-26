// The four open-air studies have different silhouettes. Keep them visible
// over the back row of the shallower, orthographic tabletop.
import {PI,TAU,arc,shift,cos,sin,lerp,tint,gold,brass,gilt,ink,ivory,
 WOOD,STONE,METAL,GLAZE,CLOTH,LEAF,GLOW} from '../../../shrine/forge.mjs';
import {strut,star,lantern} from '../../../shrine/road-craft.mjs';

function breaker(m,r,w){
 for(let j=0;j<22;j++){
  const p=arc([0,.053,0],j*2.4,w*r(.81,1.24),r(-.05,.21));
  const size=r(.047,.223);
  m.oval(p,[size*1.21,size,size],j%3?'70c9c6':'d9ffed',GLAZE,6,3);
 }
}
function arm(m,r,d){
 const pts=[[0,-.31,0],[d*.217,.545,-.129],[d*.664,1.179,.042]];
 const width=[.512,.445,.367];
 for(let i=0;i<29;i++){
  const angle=-.907+i*.204,radius=1.194-i*.033;
  pts.push([d*(.131+radius*cos(angle)),2.227+radius*sin(angle),.14+.27*sin(i*.188)]);
  width.push(.36-.0119*i);
 }
 m.tube(pts,width,'9b2939',GLAZE,12,true);
 const belly=pts.map(([x,y,z],i)=>[x,y,z+.798*width[i]]);
 m.tube(belly,width.map(v=>v*.58),'db5442',GLAZE,7);
 for(let i=1;i<pts.length-4;i++){
  const p=pts[i],q=pts[i+1],w=width[i];
  for(const side of [-1,1]){
   const c=shift(p,side*(q[1]-p[1])*.312,-side*(q[0]-p[0])*.312,w*1.33);
   m.ring(c,w*.128,w*.286,i%3?'ffac74':'f77e4c',GLAZE,7,'xy');
   m.oval(shift(c,0,0,-w*.053),[w*.146,w*.146,w*.066],'7e2030',GLAZE,5,3);
  }
 }
 breaker(m,r,.572);
}
function mantle(m,r){
 m.lathe([0,0,0],[[0,1.25],[.71,1.08],[1.46,1.29,.94],[2.49,1.57,1.26],[3.18,1.409,1.29,-.052,-.142],
  [3.74,1.011,1,-.12,-.318],[3.986,.4,.41,-.147,-.342],[4.052,.083,.072,-.164,-.351]],
  (j,i)=>tint(['571b38','7c1b39','9d2032','b42d2d','d54037','d9584e','e86845'][j],1+.089*cos(9*i)),GLAZE,22,0,.764);
 for(const d of [-1,1]){
  const eye=[d*.886,2.59,.988];
  m.oval(eye,[.499,.424,.246],'651535',GLAZE,15,7);
  m.oval(shift(eye,0,0,.118),[.377,.262,.168],'ffb138',GLOW,14,6);
  m.oval(shift(eye,0,0,.273),[.293,.062,.058],ink,GLAZE,10,5);
  m.oval(shift(eye,-.071,.071,.286),[.067,.052,.033],'fff8c9',GLOW,6,4);
  m.tube([shift(eye,-d*.557,.035),shift(eye,-d*.326,.226,.141),
   shift(eye,d*.244,.401,.102),shift(eye,d*.519,.275,-.234)],[.053,.146,.115,.067],'d6452b',GLAZE,7);
  for(let i=0;i<12;i++){
   const angle=r(.14,.998),w=r(.016,.063);
   m.oval([d*1.451*sin(angle),r(2.963,3.364),1.259*cos(angle)-.113],[w,w,w],'f89459',GLAZE,6,3);
  }
  for(let i=0;i<3;i++){
   const x=(.204+.406*i)*d;
   m.tube([[x,1.97,.86],[x*1.14,1.414,1.04],[x*1.83,.786,1.193],[x*1.64,.064,1.417]],
    [.214,.282,.237,.129],i%2?'ad2428':'851630',GLAZE,8);
  }
 }
 breaker(m,r,1.342);
}

function mast(m,r,k){
 const top=[0,4.438,0],pole='985126';
 m.rod([0,0,0],top,.157,.048,pole,WOOD,9);
 for(const s of [-1,1]){
  strut(m,[s*1.486,.06,-.281],top,.018,'d4b785',CLOTH);
  strut(m,[s*1.653,3.549,0],[0,4.137,0],.026,brass,WOOD);
 }
 m.rod([-1.657,3.564,0],[1.657,3.564,0],.054,.06,pole,WOOD,7);
 m.lathe([0,3.729,0],[[0,.082],[.15,.307],[.316,.327],[.374,.347]],j=>j===1?pole:gold,WOOD,10);
 // A billowing, torn square sail with a gilt compass rose.
 const pt=(i,j)=>[(i-6)*(.235-.0091*j),3.484-.273*j+(j===8?[.044,-.205,.533,.152,.071][i%5]:0),
  .061+.371*sin(PI*j/8)+.043*cos(i*PI/2)];
 for(let i=0;i<12;i++)for(let j=0;j<8;j++){
  const c=i===0||i===11||j===0||j===7?k.cloth:i%2?ivory:'cab990';
  m.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),c,CLOTH);
 }
 const p=[0,2.354,.522];
 m.ring(p,.526,.615,'9b3727',CLOTH,28,'xy');
 star(m,p,.55,'953027',8,'xy',CLOTH);
 star(m,shift(p,0,0,.012),.278,gilt);
 m.tri(top,shift(top,1.079,-.09,.19),shift(top,0,-.37),'b62823',CLOTH);
}

function palm(m,r){
 const trunk=t=>[.399*t*t,2.573*t,.153*t];
 for(let i=0;i<14;i++){
  const w=.195-i*.006;
  m.rod(trunk(i/14),trunk((i+1)/14),w*.85,w,tint('926338',i%2?1.105:.911),WOOD,7);
 }
 const p=trunk(1);
 for(let i=0;i<17;i++){
  const a=i*2.4,curve=r(1.69,2.67),len=r(1.13,1.7);
  const at=t=>arc(p,a,len*t,.852*sin(t*curve)-.87*t+i*.051*t);
  m.tube([p,at(.35),at(.68),at(1)],[.042,.03,.018,.005],'698027',LEAF,4);
  for(let j=0;j<12;j++){
   const t=j/12,w=.398*sin((.08+.81*t)*PI);
   for(const d of [-1,1])m.tri(at(t),at(t+.076),arc(at(t+.127),a+d*1.31,w,-w*.91),
    r.pick(['1c633b','407631','669332','a8ad42']),LEAF);
  }
 }
 for(let j=0;j<7;j++)m.oval(arc(p,j*TAU/7,.159,-.189),[.096,.146,.101],'8b4828',WOOD,7,4);
}

function hut(m,r,k){
 for(const d of [-1,1]){
  const foot=[.834*d,0,.31];
  m.tube([foot,shift(foot,d*.209,.591),shift(foot,-d*.078,1.082)],[.109,.145,.103],'794029',WOOD,7);
  for(let j=-1;j<2;j++)m.rod(foot,shift(foot,.459*j,0,.511),.08,.009,'62381c',WOOD,6);
 }
 m.box([0,1.11,0],[2.811,.239,2.042],'503330',WOOD);
 for(let i=0;i<8;i++){
  const y=1.276+.156*i;
  m.box([0,y,0],[i%2?2.38:2.509,.15,1.611],i%2?'724636':'885337',WOOD);
 }
 for(const x of [-.772,0,.772]){
  m.box([x,1.817,.815],[.54,.814,.073],ink,GLAZE);
  m.box([x,1.817,.858],[.412,.701,.054],x?'ffaf37':k.cloth,x?GLOW:GLAZE);
  m.box([x,1.817,.894],[.041,.732,.043],brass,METAL);
  m.box([x,1.872,.894],[.49,.067,.043],gold,METAL);
 }
 for(const d of [-1,1]){
  const roof=(x,y)=>[x*d,3.61-y*1.21,1.092];
  for(let j=0;j<9;j++){
   const a=roof(.171*j,j/9),b=roof(.171*(j+1),(j+1)/9);
   m.quad(a,b,shift(b,0,0,-2.184),shift(a,0,0,-2.184),j%2?'1b6264':'248270',GLAZE);
   strut(m,a,b,.084,gold,METAL);
  }
  lantern(m,[d*1.341,2.048,.982],.693,true,'8f4935');
 }
 m.tri([0,3.619,1.057],[-1.54,2.401,1.057],[1.54,2.401,1.057],'7d3c26',WOOD);
 star(m,[0,2.837,1.131],.335,gilt);
 m.rod([0,3.524,0],[0,4.027,0],.066,.015,gold,METAL,6);
}

export function outdoorSkyline(place,profile,tree,spire,effigy){
 if(profile.theme==='ship'){
  place(mantle,-.38,.882,1.2,-.21);
  place(mast,.368,.908,1.084,-.379);
  for(const d of [-1,1])place((m,r)=>arm(m,r,d),d*.738,.765,1.078,d*.129);
 }else if(profile.theme==='desert'){
  place(palm,-.819,.78,1.061,.3);place(palm,-.663,.902,1.37,.2);
  place(spire,.566,.871,1.253,.32);place(spire,.766,.785,.993,-.25);
  place((m,r,k)=>{
   m.lathe([0,0,0],[[.012,1.483],[.337,1.413],[.6,.73],[1.018,.512]],k.stone,STONE,12);
   m.ring([0,1.508,-.064],.86,.999,brass,METAL,32,'xy');
   effigy(m,[0,1.366,.17],k);
   m.lathe([0,1.92,.082],[[0,.551],[.067,.64],[.339,.659],[.391,.697]],j=>j===1?'af3119':gold,METAL,18);
   for(let j=0;j<11;j++){
    const p=arc([0,2.281,.082],TAU*j/11,.621);
    m.rod(p,shift(p,0,j%2?.242:.436),.081,0,gilt,METAL,6);
    m.oval(shift(p,0,-.123,.041),[.056,.082,.057],k.cloth,GLAZE,6,4);
   }
  },-.128,.858,1.53,-.213);
 }else if(profile.theme==='swamp'){
  for(const d of [-1,1])for(const u of [.715,.516])place(tree,u*d,.82,.922+u*.44,d*.316);
  place(hut,-.016,.885,1.118,-.23);
 }else return false;
 return true;
}
