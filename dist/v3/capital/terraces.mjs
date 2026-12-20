import {PI,TAU,arc,cos,sin,shift,blend,tint,rng,smooth,
 STONE,GLAZE,METAL,GLOW,FOAM,WOOD,gold,gilt,brass,ink} from '../../shrine/forge.mjs';
import {local} from '../../shrine/road-craft.mjs';

// Stone changes from wet, malachite-dark courses at the tide to a lit
// upper landing. Tint only the original pavement and roof tiles. Existing
// stair treads, path ribbons, planks, inlays and objective glyphs survive.
const districts={
 feast:['303f45','d3a56e','0a3740','a32e19','D9 J9'],
 witness:['485473','eed9aa','19315d','955127','B5 L5'],
 dye:['423667','c98669','311761','c13639','A5 J10'],
 cistern:['133545','91c3a9','08314c','0f7a76','C9 D10 J10 K9'],
 glass:['496289','cbdfdd','193754','4e9090','C8 L8'],
 hospice:['414f54','dbbca3','1c424b','89231f','A6 M7'],
 courier:['643b34','ea7537','145760','883323',''],
 salvage:['362f34','c58a52','125665','16516c',''],
 toll:['3b5648','d59d5c','122e34','754426','']
};
function patina({board,land},low,high){
 const {surface,position,normal,pigment,uv}=land.floor.geometry.attributes;
 const material=board.id==='courier'?GLAZE:board.id==='salvage'?WOOD:STONE;
 for(let i=0;i<position.count;i+=3){
  if(surface.getX(i)!==material||normal.getY(i)<.999)continue;
  if(material===STONE&&(uv.getX(i)<1.49||uv.getY(i)<1.49))continue;
  const h=position.getY(i);
  if(h<.42)continue;
  const level=smooth(.4,3.15,h);
  const c=[pigment.getX(i),pigment.getY(i),pigment.getZ(i)];
  const glaze=blend(low,high,level*.84);
  const col=blend(tint(c,.87+.11*level),glaze,.29);
  for(let n=i;n<i+3;n++)pigment.setXYZ(n,...col);
 }
 pigment.needsUpdate=true;
}

// A narrow archivolt is let into each exposed retaining wall. Build it
// directly in the wall's local frame, leaving the stair opening untouched.
function arch(m,P,height,body,inlay,scheme,water,coarse){
 const h=height-.193,r=Math.min(.325,.52*h),mid=-.207-r,base=-height;
 const v=(x,y,z=.573)=>P(x,y,z);
 const rect=(x,y,w,d,z,col,mat=METAL)=>
  m.quad(v(x-w/2,y-d/2,z),v(x+w/2,y-d/2,z),v(x+w/2,y+d/2,z),v(x-w/2,y+d/2,z),col,mat);
 // Even subdivisions retain the keystone on short, phone-sized arches.
 const segments=(coarse?6:8)-(height<.92?2:0);
 const round=(R,z)=>Array.from({length:segments+1},(_,i)=>{
  const a=PI*i/segments;
  return v(cos(a)*R,mid+sin(a)*R,z);
 });
 const silhouette=(R,z)=>[v(R,base,z),...round(R,z),v(-R,base,z)];
 const throat=silhouette(r-.043,.561),rim=silhouette(r,.602);
 // The existing masonry has an inlaid lock at z=.553. Keep the enamel
 // clear of it, including between the haunches on the lowest walls.
 for(let i=2;i<throat.length;i++)m.tri(throat[0],throat[i-1],throat[i],body,GLAZE);
 m.join(throat,rim,ink,GLAZE,false);
 const band=silhouette(r+.03,.586);
 m.join(rim,band,i=>i%4?gold:gilt,METAL,false);
 m.join(band,silhouette(r+.063,.502),brass,METAL,false);
 const cap=mid+r;
 for(const sign of [-1,1]){
  const x=sign*r;
  m.quad(v(x-.046,mid-.035,.608),v(x+.046,mid-.035,.608),
   v(x+.064,mid+.036,.625),v(x-.064,mid+.036,.625),gilt,METAL);
  rect(x,mid-.052,.066,.048,.607,inlay,GLAZE);
  if(height>1.3)m.quad(v(x-.059,base,.621),v(x+.059,base,.621),
   v(x+.035,base+.204,.607),v(x-.035,base+.204,.607),gold,METAL);
 }
 // Fold the two sides about a ridge. This takes the same triangle
 // count as a flat quad but each side catches a different highlight.
 const fold=(a,b,c,d,left,right,mat=METAL)=>{
  m.tri(a,b,c,left,mat);
  m.tri(a,c,d,right,mat);
 };
 const gem=(x,y,w,d,z,c,mat=METAL)=>fold(v(x,y-d,z+.012),v(x+w,y,z),
  v(x,y+d,z+.012),v(x-w,y,z),c,tint(c,.78),mat);
 gem(0,cap,.076,.047,.605,gilt);
 gem(0,cap,.045,.032,.621,inlay,GLAZE);
 if(water){
  const y=cap-.224;
  rect(0,y+.04,r*1.52,.111,.571,brass);
  m.quad(v(-r*.82,y+.053,.606),v(r*.82,y+.053,.606),
   v(r*.79,y+.096,.573),v(-r*.79,y+.096,.573),gilt,METAL);
  for(const s of [-1,1])gem(s*r*.66,y+.004,.046,.09,.59,gold);
  return y;
 }
 const length=cap-base-.087,span=length*.45,y=cap-.031-span;
 if(scheme==='lamp'){
  // The head of each lancet follows the opening. A fixed height can
  // pierce the arch on the short parapets beside the courier.
  for(const s of [-1,1]){
   const x=s*r*.318,w=r*.203,spring=y+span*.379,top=y+span*.685;
   const a=v(x-w,spring),b=v(x+w,spring),c=v(x,top,.584);
   m.quad(v(x-w,y-span*.64),v(x+w,y-span*.64),b,a,'e9892a',GLOW);
   fold(v(x,spring),b,c,a,'ffbc54','ffe48b',GLOW);
   rect(x,y-.05,r*.416,.037,.59,brass);
  }
  return;
 }
 if(scheme==='rose'){
  for(let i=0;i<8;i++){
   const a=TAU*i/8,R=r*.641;
   const q=(d,t=0,z=.571)=>v(cos(a+t)*R*d,y+sin(a+t)*span*d*.88,z);
   fold(q(.12,0,.602),q(.46,-.304),q(i%2?.83:1,0,.593),q(.46,.304),i%2?gold:gilt,i%2?brass:gold);
  }
  gem(0,y,.048,.061,.608,inlay,GLAZE);
  return;
 }
 rect(0,y,.027,span*1.71,.576,gold);
 gem(0,y+span*.627,.048,.23*span,.594,gilt);
 const rows=span>.46?4:2;
 for(let i=1;i<=rows;i++)for(const s of [-1,1]){
  const f=i/rows,Y=y+span*(-.91+f*1.12),w=r*s*(.743-.172*f),d=span*.49;
  fold(v(0,Y,.586),v(w*.56,Y+d*.23,.569),v(w,Y+d,.603),v(w*.32,Y+d*.55,.569),
   s>0?gold:brass,s>0?gilt:gold);
 }
}

// Water bends away from the spout and narrows under gravity. Broken
// streaks use the lacquer shader's flowing foam, never an animated texture.
function cascade(m,P,y,h,r,ice){
 const fall=-y-h,depth=.99;
 for(let k=0;k<8;k++){
  const x=(k-3.5)*.043;
  const Q=(u,x)=>P(x*(1-u*.31),y+fall*u*u,.581+(depth-.581)*u);
  const a=r(.026,.043),b=r(.017,.041);
  const c=ice?r.pick(['90b0c9','bce8ff','d4fbff']):r.pick(['258e9a','3796a6','4aa396','7bd7d1']);
  const path=u=>[Q(u,x-a*.51),Q(u,x+b*.51)];
  const n=ice?2:5;
  for(let j=0;j<n;j++){
   const u=j/n,w=(j+1)/n;
   m.quad(...path(u),...path(w).reverse(),j===0?tint(c,1.31):c,ice?GLAZE:FOAM);
  }
  if(ice||k%3===0)m.rod(Q(.38,x),Q(.98,x),.019,.005,'cefaff',ice?GLAZE:FOAM,4,false);
 }
 return P(0,-h,depth);
}

export function terraces(ctx){
 const {board,root,make,move,coarse}=ctx;
 const [low,high,body,inlay,gutters]=districts[board.id];
 const channels=gutters.split(' ');
 const r=rng(823+board.width),foam=[];
 patina(ctx,low,high);
 make(root,'Retaining walls · '+board.id,[0,0,0],m=>{
  for(const t of board.cells){
   if(t.kind==='bridge'||t.y<.57)continue;
   for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
    const near=board.cell(board.near(t.id,dx,dz)),height=t.y-(near?.y??0);
    if(height<.57||near&&(t.links.includes(near.id)||board.stair(t.id,near.id)))continue;
    if(t.id==='G3'&&board.id==='cistern'||board.bridges.includes(near?.id))continue;
    const P=local(t.p,Math.atan2(dx,dz));
    const drain=!near&&channels.includes(t.id)&&
     (dz===1||board.id==='witness'&&dx===Math.sign(t.x)||t.id==='M7'&&dx===1);
    const scheme=board.id==='courier'||height>.86&&['hospice','salvage','toll'].includes(board.id)?
     'lamp':board.id==='glass'||board.id==='cistern'||height<.92?'rose':'wheat';
    const y=arch(m,P,height,body,inlay,scheme,drain,coarse);
    if(drain)foam.push(cascade(m,P,y,height,r,board.id==='glass'));
   }
  }
 });
 if(!foam.length)return;
 const froth=make(root,'Foam at the quay',[0,0,0],m=>{
  for(const p of foam){
   for(let j=0;j<3;j++){
    const a=TAU*j/3;
    m.ring(shift(p,0,.005),.196+j*.084,.224+j*.087,'7cc9c8',FOAM,8,'xz',a,a+3.41);
   }
   for(let i=0;i<(coarse?7:15);i++){
    const q=arc(p,r(0,TAU),r(.047,.23));
    m.tri(q,shift(q,.036,r(.045,.191),.02),shift(q,.071,-.01,-.05),'9bf4ed',FOAM);
   }
  }
 });
 move((time,s,clip,sea)=>{froth.position.y=sea+.037+.014*sin(time*5.2)});
}
