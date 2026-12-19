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
 const round=(R,z)=>Array.from({length:coarse?8:11},(_,i)=>{
  const a=PI*i/(coarse?7:10);
  return v(cos(a)*R,mid+sin(a)*R,z);
 });
 const silhouette=(R,z)=>[v(R,base,z),...round(R,z),v(-R,base,z)];
 const throat=silhouette(r-.043,.561),rim=silhouette(r,.602);
 m.fan(throat,body,GLAZE);
 m.join(throat,rim,ink,GLAZE,false);
 const band=silhouette(r+.03,.586);
 m.join(rim,band,i=>i%4?gold:gilt,METAL,false);
 m.join(band,silhouette(r+.063,.502),brass,METAL,false);
 const cap=mid+r;
 for(const sign of [-1,1]){
  const x=sign*r;
  rect(x,mid,.096,.071,.607,gilt);
  rect(x,mid-.052,.066,.048,.607,inlay,GLAZE);
  if(height>1.3)rect(x,base+.102,.081,.204,.608,gold);
 }
 const gem=(x,y,w,d,z,c,mat=METAL)=>m.quad(v(x-w,y,z),v(x,y-d,z),v(x+w,y,z),v(x,y+d,z),c,mat);
 gem(0,cap,.076,.047,.605,gilt);
 gem(0,cap,.045,.032,.611,inlay,GLAZE);
 if(water){
  const y=cap-.224;
  rect(0,y+.04,r*1.52,.111,.571,brass);
  rect(0,y+.077,r*1.62,.038,.584,gilt);
  for(const s of [-1,1])gem(s*r*.66,y+.004,.046,.09,.59,gold);
  return y;
 }
 const length=cap-base-.087,span=length*.45,y=cap-.031-span;
 if(scheme==='lamp'){
  // Lit by the oil press behind the arch. Leave a mullion of dark bronze.
  for(const s of [-1,1]){
   const x=s*r*.318;
   rect(x,y,r*.406,span*1.28,.573,'e9892a',GLOW);
   gem(x,y+span*.643,r*.204,.112,.576,'ffb649',GLOW);
   rect(x,y-.05,r*.416,.037,.58,brass);
  }
  return;
 }
 if(scheme==='rose'){
  for(let i=0;i<8;i++){
   const a=TAU*i/8,R=r*.641;
   const q=(d,t=0)=>v(cos(a+t)*R*d,y+sin(a+t)*span*d*.88,.579);
   m.quad(q(.12),q(.44,-.29),q(i%2?.83:1),q(.44,.29),i%2?gold:gilt,METAL);
  }
  gem(0,y,.048,.061,.581,inlay,GLAZE);
  return;
 }
 rect(0,y,.027,span*1.71,.576,gold);
 gem(0,y+span*.627,.048,.23*span,.583,gilt);
 const rows=span>.46?4:2;
 for(let i=1;i<=rows;i++)for(const s of [-1,1]){
  const f=i/rows,Y=y+span*(-.91+f*1.12),w=r*s*(.743-.172*f),d=span*.49;
  m.quad(v(0,Y,.58),v(w*.56,Y+d*.23,.58),v(w,Y+d,.58),v(w*.32,Y+d*.55,.58),s>0?gilt:gold,METAL);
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
