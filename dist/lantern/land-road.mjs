// Every step descends from a marked edge. A sheer drop has a continuous
// chased lip. The two broad inclines in the quarry carry cart tracks.
import {PI,TAU,shift,tint,blend,arc,sin,STONE,GLAZE,METAL,GLOW,
 gold,gilt,brass,ink} from '../shrine/forge.mjs';
import {slab,dressFace,local,star,strut,inlay} from '../shrine/road-craft.mjs';
import {both} from '../shrine/winter-trim.mjs';

const edges=[[1,0],[-1,0],[0,1],[0,-1]];
export function incline({base:m,r,k},P,a,h,ramp){
 const n=ramp?1:Math.ceil(h/.183),width=.869;
 if(ramp){
  const A=(x,t)=>P(x,.014-t*h,.457+t*.452);
  m.quad(A(-.434,0),A(-.434,1),A(.434,1),A(.434,0),k.stone[2],STONE);
  for(const s of both){
   const x=.434*s;
   m.tri(A(x,0),A(x,1),P(x,-h,.457),k.wall[1],STONE);
   const track=(dx,t)=>shift(A(.238*s+dx,t),0,.008);
   m.quad(track(-.04,0),track(-.04,1),track(.04,1),track(.04,0),k.wall[1],STONE);
   strut(m,track(.039*s,0),track(.039*s,1),.011,gilt);
  }
 }else{
  // Leave at least a boot's width clear even below a .76 rise.
  const run=.38/(n-1);
  for(let j=1;j<n;j++){
   const drop=-h*j/n,z=.484+run*(j-.5);
   m.box(P(0,drop-.101,z),[width,.199,run+.006],r.pick(k.stone),STONE,a);
   m.box(P(0,drop-.019,z+run*.52),[width,.031,.012],j%2?gold:k.lacquer,j%2?METAL:GLAZE,a);
  }
 }
 for(const s of both){
  const x=.427*s;
  strut(m,P(x,-.038,.448),P(x,-h,.911),.058,k.wall[0],STONE,6);
  strut(m,P(x,.013,.457),P(x,.03-h,.927),.018,gilt);
 }
}

function parapet({base:m,r,k,board:b,art},P,a,h){
 const chalk=b.id==='quarry',ice=b.id==='rimeway',storm=b.id==='stormlift';
 const strip=(z,w,y,c,mat)=>m.quad(P(-.464,y,z),P(.464,y,z),P(.464,y,z+w),P(-.464,y,z+w),c,mat);
 strip(.395,.075,.007,k.lacquer,GLAZE);
 strip(.389,.017,.011,gold,METAL);
 strip(.465,.014,.011,gilt,METAL);
 for(let i=-2;i<=2;i++){
  const x=i*.178;
  m.quad(P(x-.058,.012,.435),P(x,.012,.407),P(x+.058,.012,.435),P(x,.012,.462),i%2?k.leaf:gold,METAL);
 }
 if(storm){
  // The bearing plates sit above the diagonal ties. Hanging walkways
  // have daylight underneath, not a cliff running to the riverbed.
  m.box(P(0,-.197,.491),[.978,.094,.048],'bb703f',METAL,a);
  for(const s of both){
   strut(m,P(s*.423,-.182,.452),P(0,-.519,.212),.068,k.wall[2],GLAZE,5);
   m.box(P(s*.397,-.184,.521),[.064,.087,.016],gold,METAL,a);
  }
  return;
 }
 if(h<.29)return;
 const row=(x,y,w,d,c,z,mat=STONE)=>m.box(P(x,y,z),[w,d,.047],c,mat,a);
 row(0,-.139,.998,.067,ice?'9fe1e3':brass,.501,ice?GLAZE:METAL);
 const rows=Math.max(1,Math.round((h-.12)/(chalk?.351:.46))),rise=(h-.149)/rows;
 for(let j=0;j<rows;j++){
  const pieces=ice?1:j%2?2:3;
  for(let i=0;i<pieces;i++)row((i+.5)/pieces-.5,-.164-rise*(j+.5),1/pieces-.009,
   rise-.011,r.pick(k.wall),.496+r(-.009,.011),ice?GLAZE:STONE);
  if(chalk){
   const bed=t=>P(t-.5,-.163-rise*(j+.441)+.069*sin((t+j)*3),.534);
   for(let i=0;i<4;i++){
    const u=bed(i/4),v=bed((i+1)/4);
    m.quad(u,v,shift(v,0,-.03),shift(u,0,-.03),j%2?'c5ae85':'956946',STONE);
   }
  }
 }
 if(ice){
  for(let i=-2;i<=2;i++){
   const x=i*.185,length=r(.066,.884)*(h-.166);
   m.rod(P(x,-.152,.509),P(x-.032,-.15-length,.541),r(.041,.106),.005,
    i%3?'79c0d8':'c1eaeb',GLAZE,5,false);
  }
 }else if(h>.79&&!chalk){
  if(art?.hall?.edge)return art.hall.edge(m,P,a,h);
  row(0,-.387,.321,.46,k.lacquer,.544,GLAZE);
  for(const s of both)m.tri(P(0,-.234,.577),P(s*.109,-.433,.58),P(0,-.537,.578),s<0?gilt:gold,METAL);
 }
}

function foundation(ctx,tile){
 const {base:m,r,board:b,k}=ctx,{x,y,z,p,id}=tile;
 const dark=r.pick(k.wall),tone=r.pick(k.stone);
 if(b.id==='stormlift'){
  m.box(shift(p,0,-.207),[.973,.21,.973],dark,GLAZE);
  if((tile.col+tile.row)%2===0){
   m.lathe(p,[[-y-.154,.277],[-.57,.193],[-.439,.252],[-.294,.43]],
    i=>i===1?'ac5a30':dark,GLAZE,6);
  }else m.lathe(p,[[-.551,.17],[-.287,.481]],dark,GLAZE,6);
 }else m.box([x,y*.5-.157,z],[.98,y+.061,.982],dark);
 const start=m.tags.length;
 slab(m,r,p,.995,.995,.146,tone,0,.067);
 dressFace(m,start,p);
 ctx.art?.hall?.pave(m,start,tile);
 if(b.id==='quarry'){
  // Small fossils continue through the cut corners into the exposed bed.
  const x0=r(-.384,.094);
  for(let i=0;i<5;i++){
   const pos=(j,w)=>shift(p,x0+.235*j/5+.056*sin(j*1.82)+w,.004,(j-2.5)*.167);
   m.quad(pos(i,0),pos(i+1,0),pos(i+1,.027),pos(i,.027),tint(tone,i%2?1.22:.793));
  }
 }else if(b.id==='rimeway'){
  for(const s of both){
   const pos=(a,b)=>shift(p,s*a,.005,b);
   m.tri(pos(.439,-.414),pos(.21,-.438),pos(.467,.217),blend(tone,'a2eff0',.557),GLAZE);
   m.tri(pos(.231,-.426),pos(.147,-.442),pos(.371,-.064),blend(tone,'cee7f2',.44),GLAZE);
  }
 }else if(!ctx.art?.hall){
  const storm=b.id==='stormlift';
  for(const sx of both)for(const sz of both){
   const B=(u,v,h=.007)=>shift(p,sx*u,h,sz*v);
   m.tri(B(.449,.445),B(.452,.209),B(.217,.441),storm?'a95938':k.lacquer,GLAZE);
   m.quad(B(.381,.391,.009),B(.419,.349,.009),B(.379,.313,.009),B(.341,.349,.009),gold,METAL);
  }
 }
 for(const [dx,dz] of edges){
  const next=b.cell(b.near(id,dx,dz)),h=y-(next?.y??-.127);
  if(h<.241)continue;
  const a=Math.atan2(dx,dz),P=local(p,a);
  if(next&&b.stair(id,next.id))incline(ctx,P,a,h,b.ramps.some(([l,q])=>l===next.id&&q===id));
  else if(next?.kind==='water'&&tile.links.includes(next.id)){
   for(let i=1;i<3;i++)m.box(P(0,-h*i/3-.075,.494+(i-.5)*.122),[.753,.147,.128],k.stone[i],STONE,a);
  }else if(!next||!tile.links.includes(next.id))parapet(ctx,P,a,h);
 }
}
function signs({base:m,r,k,board:b},{p,id,kind,glyph}){
 if(kind==='beacon'||kind==='rune')inlay(m,p,k.lacquer,kind==='rune'?'86efdd':k.leaf,glyph);
 if(kind==='lookout'){
  m.ring(shift(p,0,.008),.314,.354,k.lacquer,GLAZE,16);
  star(m,shift(p,0,.011),.321,gilt,8,'xz');
 }
 if(kind==='shelter')for(const s of both){
  const q=shift(p,s*.319,.077,-.35);
  m.box(q,[.227,.154,.216],k.wall[1],STONE);
  m.box(shift(q,0,.088),[.242,.033,.222],gold,METAL);
  m.box(shift(q,0,.13),[.218,.059,.206],k.stone[0],STONE);
 }
 if(kind!=='reeds')return;
 for(const s of both)for(let i=0;i<6;i++){
  const q=shift(p,s*r(.234,.391),.011,r(-.399,.271)),h=r(.044,.221);
  if(b.id==='stormlift')m.ring(q,.038,.071,'dc834c',METAL,10,'xz',0,PI*1.75);
  else if(b.id==='firebird'){
   m.rod(q,shift(q,0,h*.343),.081,.049,ink,STONE,5);
   m.tri(q,shift(q,0,h,.012),shift(q,.05,.012,.041),'fb5636',GLOW);
  }else{
   const c=b.id==='quarry'?(i%2?'c889da':'8752a8'):(i%2?'cafdff':'67b9d6');
   m.rod(q,shift(q,s*.048,h),.063,.009,c,GLAZE,5);
  }
 }
}

export function paving(ctx){
 const {base:m,r,board:b,k}=ctx;
 for(const t of b.cells){
  if(t.kind==='bridge'){
   // The north cable walk lands above the central conductor.
   for(const [dx,dz] of edges){
    const other=b.cell(b.near(t.id,dx,dz));
    if(other&&other.y<t.y&&b.stair(t.id,other.id)){
     const a=Math.atan2(dx,dz);
     incline(ctx,local(t.p,a),a,t.y-other.y,false);
    }
   }
   continue;
  }
  if(t.kind==='water'){
   slab(m,r,shift(t.p,0,-.121),.998,.998,.207,tint(k.stone[1],.46));
   for(let i=0;i<3;i++){
    const a=r(0,TAU),p=arc(t.p,a,.389,.054);
    m.tri(p,shift(p,.043,.034),shift(p,.103,.003,.047),k.leaf,GLOW);
   }
   continue;
  }
  foundation(ctx,t);
  signs(ctx,t);
 }
}
