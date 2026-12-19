// A district's service is picked out in gold on one broad, pitched enamel
// surface. The upper ridge is also the contact point of the charge.
import {TAU,sin,cos,shift,lerp,gilt,gold,brass,METAL,ENAMEL} from '../shrine/forge.mjs';
import {sides} from '../v2/glassfen/foes-craft.mjs';

const ivory='ffebbc',lapis='131b40',wine='8a131b';
const tip=[0,.383,-.009];
const plate=(x,y,h=0)=>[x,y,.31-.693*y+h];
const mark=(x,y,h=.004)=>plate(x*.081,.185+y*.078,h);
function device(m,id,trim){
 const p=mark;
 const petal=(a,b,c,d,color=gilt)=>{
  m.tri(a,b,c,color,METAL);
  m.tri(a,c,d,gold,METAL);
 };
 const bar=(x,y,u,v,w=.053)=>{
  const a=Math.atan2(v-y,u-x),dx=w*sin(a),dy=w*cos(a);
  m.quad(p(x+dx,y-dy),p(u+dx,v-dy),p(u-dx,v+dy),p(x-dx,y+dy),gilt,METAL);
 };
 const circle=(x,y,r,n=12)=>Array.from({length:n},(_,i)=>p(x+r*sin(TAU*i/n),y+r*cos(TAU*i/n),.008));
 const stud=(x,y,r,c=trim)=>m.fan(circle(x,y,r,8),c,ENAMEL,p(x,y,.022));
 if(id==='feast'||id==='glass'){
  const snow=id==='glass',n=snow?6:8;
  for(let i=0;i<n;i++){
   const a=i*TAU/n,s=sin(a),c=cos(a);
   const q=(u,v)=>p(u*c+v*s,v*c-u*s);
   const k=i%2&&!snow?.589:.865;
   petal(q(0,.108),q(-.127,.373),q(0,k),q(.127,.373),snow?ivory:gilt);
   if(snow)for(const side of sides)m.tri(q(.043*side,.379),q(.228*side,.64),q(.052*side,.532),ivory,METAL);
  }
  stud(0,0,.252,gilt);
 }else if(id==='cistern'){
  for(const s of sides){
   bar(0,0,0,.826*s);
   bar(0,0,.825*s,0);
  }
  m.join(circle(0,0,.655,16),circle(0,0,.473,16),i=>i%4?gilt:gold,METAL);
  stud(0,0,.197,'5ed1bf');
 }else if(id==='salvage'){
  m.join(circle(0,.59,.212),circle(0,.59,.093),gilt,METAL);
  bar(0,.416,0,-.68,.076);bar(-.444,.226,.444,.226,.068);
  for(const s of sides){
   bar(0,-.64,s*.593,-.34,.069);
   m.tri(p(s*.36,-.201),p(s*.711,-.51),p(s*.676,-.008),gilt,METAL);
  }
 }else if(id==='toll'){
  bar(0,.752,0,-.659);bar(-.722,.446,.722,.446);
  for(const s of sides){
   for(const t of sides)bar(.533*s,.478,.533*s+.203*t,-.143,.024);
   m.tri(p(.533*s,-.504),p(.533*s-.299,-.153),p(.533*s+.299,-.153),gilt,METAL);
  }
  stud(0,.447,.147,wine);
 }else if(id==='witness'||id==='courier'){
  // A bound register with a wax seal, or the winged post's open quill.
  if(id==='witness'){
   for(const s of sides)m.quad(p(.052*s,-.397),p(.052*s,.442),p(.681*s,.572),p(.681*s,-.212),ivory,ENAMEL);
   m.join(circle(0,-.487,.291),circle(0,-.487,.2),gold,METAL);
   stud(0,-.487,.207,'e02c16');
  }else{
   for(const s of sides)for(let i=0;i<3;i++){
    const h=.287*i-.632;
    petal(p(.033*s,h),p(.237*s,h+.316),p((.613+.128*i)*s,h+.668),
     p(.323*s,h+.172),ivory);
   }
   petal(p(0,-.858),p(-.119,.031),p(0,.74),p(.119,.031));
  }
 }else{
  // The indigo drop and the hospice lamp share an almond of glass.
  const dye=id==='dye',q=dye?-.224:.016;
  if(!dye){
   bar(-.612,-.368,.612,-.368);
   m.tri(p(-.497,-.4),p(0,-.742),p(.497,-.4),gold,METAL);
  }
  const rim=[[0,.877],[-.426,q+.232],[-.354,q-.177],[0,q-.385],[.354,q-.177],[.426,q+.232]];
  const shape=(r,h)=>rim.map(([x,y])=>p(x*r,q+(y-q)*r,h));
  m.join(shape(1,.004),shape(.743,.009),gilt,METAL);
  m.fan(shape(.743,.009),dye?trim:'ff961a',ENAMEL,p(-.087,q,.026));
 }
}

export function chamfron(m,id,[field,shade,trim],ram){
 const swift=id==='witness'||id==='courier';
 const broad=id==='feast'||ram;
 const w=broad?.117:swift?.091:.101;
 const backing=ram?'133744':id==='glass'?lapis:field;
 // The plate flares over the eyebrows, with rolled gilding on the
 // shoulders of the crest. It narrows to a single point on the muzzle.
 const outline=[[0,.036],[.038,.097],[w,.146],[w*.98,.211],[w*.55,.254],[0,.296]];
 const rim=[...outline,...outline.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
 const row=(r,h)=>rim.map(([x,y])=>plate(x*r,.181+(y-.181)*r,h));
 const front=row(.871,0);
 m.join(row(1,-.046),row(1.051,-.021),shade,ENAMEL);
 m.join(row(1.051,-.021),row(1,-.004),i=>i<5?brass:gold,METAL);
 m.join(row(1,-.004),front,i=>i%3?gilt:gold,METAL);
 m.fan(front,backing,ENAMEL,plate(0,.181));
 device(m,id,trim);
 const lower=plate(0,.267,.005),mount=[0,.19,.022];
 for(const s of sides){
  const wing=[s*w*.931,.219,.101];
  const crest=[s*w*(swift?.339:.627),.304,.031];
  const fold=[s*w*.224,.258,.125];
  m.tri(wing,fold,lower,gold,METAL);
  m.tri(fold,crest,tip,trim,ENAMEL);
  m.tri(wing,crest,fold,shade,ENAMEL);
  m.tri(wing,mount,crest,brass,METAL);
  m.tri(mount,tip,crest,shade,ENAMEL);
  m.tri(fold,lower,tip,s>0?gold:gilt,METAL);
  if(ram){
   // A broad steel shoe around the ram's leading edge.
   const heel=shift(lower,s*.026,-.009,-.005),top=shift(tip,s*.024,-.024,-.012);
   m.quad(lower,heel,top,tip,s<0?gilt:brass,METAL);
  }else{
   const seam=[wing,lerp(wing,crest,.76),crest,tip];
   m.tube(seam,[.006,.011,.009,.0008],gold,METAL,5);
  }
 }
}
