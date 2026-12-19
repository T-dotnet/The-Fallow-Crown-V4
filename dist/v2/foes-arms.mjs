import * as T from '../shrine/vendor/three.module.min.js';
import {METAL,CLOTH,GLOW,GLAZE,WOOD,MOSAIC,TAU,sin,cos,shift,lerp,zero,PI} from '../shrine/forge.mjs';
import {dark,iron,steel,bone,gold,leaf,brass,blue,red,wine,hide,sides,rod,wire,loop,disc,jewel,stud,star,rosette,fringe} from './foes-craft.mjs';

export function reliquary(m){
 // A convex processional icon, curved once around the arm and once over
 // the crown. Concentric stepped rims echo the stone arch on the terrace.
 const z=x=>.195-.43*x*x;
 const p=(x,y,d=0)=>[x,y,z(x)+d];
 const cap=Array.from({length:15},(_,i)=>[-.289*cos(i*PI/14),.514+.215*sin(i*PI/14)]);
 const outline=[...cap,[.324,.475],[.33,.429],[.395,.365],[.363,-.419],[.283,-.659],[.242,-.708],[0,-.741],[-.242,-.708],[-.283,-.659],[-.363,-.419],[-.395,.365],[-.33,.429],[-.324,.475]];
 // The carved backing is solid when the camera travels behind the Knight.
 const edge=(s,d)=>outline.map(([x,y])=>p(x*s,y*s,d));
 const a=edge(1,-.068),b=edge(1,0),c=edge(.942,.018),d=edge(.892,.013);
 m.join(a,b,brass,METAL);m.join(b,c,gold,METAL);m.join(c,d,brass,METAL);
 m.fan([...a].reverse(),hide,WOOD,p(0,0,-.068));
 m.fan(d,blue,GLAZE,p(0,0,.016));
 loop(m,b,.014,leaf);loop(m,d,.012,gold);
 for(const side of sides){
  const straps=[[side*.21,.46],[side*.21,-.495]];
  rod(m,p(...straps[0],-.077),p(...straps[1],-.077),.024,brass);
  for(const y of [.37,.22,-.28,-.45])stud(m,p(side*.212,y,-.089),.023,gold);
  const x=side*.294;
  wire(m,[p(x,.352,.032),p(x,.004,.046),p(side*.268,-.374,.041)],.01,leaf);
  for(let i=0;i<9;i++){
   const j=i/8,v=p(side*(.319-.021*j),.293-.644*j,.042);
   jewel(m,v,.017,.031,i%2?leaf:gold);
  }
  const corner=p(side*.254,.42,.049);
  rosette(m,corner,.052);
  stud(m,p(side*.364,.362,.024),.026);
  for(let i=0;i<4;i++){
   const t=i*.082;
   const a=p(side*(.314-.167*t),-.412-.64*t,.041);
   jewel(m,a,.017,.022,gold);
  }
 }
 for(const y of [-.106,.102])rod(m,[0,y,0],p(0,y,-.087),.019,iron);
 rod(m,[0,-.121,0],[0,.121,0],.024,hide);
 // The frame encloses the same full-height Vesna with the little boat
 // that watches the battle from the gallery.
 const w=.261,lo=-.368,hi=.416;
 const rim=[];
 for(let i=0;i<=16;i++){
  const t=i/16;
  const x=(t-.5)*2*w,dy=Math.sqrt(Math.max(0,1-(2*t-1)**2));
  rim.push([p(x,hi+.119*dy,.045),p(x,lo-.064*dy,.045)]);
 }
 const uv=([x,y])=>[.5+x/(2*w),(y-lo+.064)/(hi-lo+.183)];
 for(let i=1;i<rim.length;i++){
  const strip=[rim[i-1][1],rim[i][1],rim[i][0],rim[i-1][0]];
  m.quad(...strip,bone,MOSAIC,null,strip.map(uv));
 }
 loop(m,[...rim.map(r=>r[0]),...[...rim].reverse().map(r=>r[1])],.011,gold,6);
 for(let i=-6;i<=6;i++){
  const t=i/6,r=.057-.024*Math.abs(t);
  const a=p(t*.222,.539-.06*t*t,.035);
  const b=p(t*.246,.578-.098*t*t+r,.047);
  m.fan([shift(a,-.009),b,shift(a,.009)],leaf,METAL,shift(lerp(a,b,.55),0,0,.011));
 }
 rosette(m,p(0,.633,.051),.052);
 star(m,p(0,-.518,.046),.047,leaf);
 for(const side of sides){
  // The sockets stay visible after their corresponding seals break.
  const site=p(side*.151,-.518,.038);
  disc(m,site,.098,brass,.012,16);
  disc(m,shift(site,0,0,.012),.086,dark,.009,16);
  m.ring(shift(site,0,0,.024),.08,.099,leaf,METAL,18,'xy');
  wire(m,[[-.024,.078],[.017,.022],[-.016,-.016],[.012,-.08]].map(([x,y])=>shift(site,x*side,y,.024)),.007,brass);
 }
 const rimline=Array.from({length:13},(_,i)=>p((i-6)*.04,-.656+.049*((i-6)/6)**2,.043));
 wire(m,rimline,.011,gold);
 fringe(m,p(-.206,-.608,.052),p(.206,-.608,.052),9,.008);
 for(const side of sides)stud(m,p(side*.228,-.614,.04),.025,leaf);
}
export function seal(m){
 const path=Array.from({length:22},(_,i)=>{
  const t=TAU*i/22;
  const r=.079+.005*cos(11*t)+.002*sin(6*t);
  return [r*cos(t),r*sin(t),.012];
 });
 m.join(path,path.map(p=>shift(p,0,0,-.019)),wine,GLAZE);
 m.fan(path,'b21f12',GLAZE,[0,0,.026]);
 m.ring([0,0,.022],.052,.058,'ff9949',METAL,18,'xy');
 for(const d of sides){
  const v=[d*.022,-.051,.004];
  m.panel([v,shift(v,d*.03),shift(v,d*.051,-.071),shift(v,d*.026,-.058),shift(v,d*.018,-.073)],wine,CLOTH,.006,gold);
 }
 star(m,[0,0,.025],.057,leaf);
 jewel(m,[0,0,.029],.015,.021,'fffddb',.006,GLOW);
}
// Keep the paint shader and all lighting uniforms from the shared stage.
// Only the icon sampler differs. A missing texture retains the original
// campaign portrait. No shader material clones or duplicated shadow maps.
export function setIcon(art,panel){
 if(typeof document==='undefined'||!art.paint?.uniforms)return Promise.resolve();
 art.queenIcon??=new T.TextureLoader().loadAsync(new URL('./queen.webp',import.meta.url).href);
 return art.queenIcon.then(texture=>{
  texture.anisotropy=4;
  const source=art.paint;
  panel.material=new T.ShaderMaterial({vertexShader:source.vertexShader,fragmentShader:source.fragmentShader,
   uniforms:{...source.uniforms,queenMap:{value:texture}},side:T.DoubleSide});
 }).catch(()=>{});
}
export function glaive(m){
 // The two forked edges of the spear each carry one of the twin suns.
 // Pointing along negative local Y lets the blades rest near the mosaic.
 const p=(y,z=0)=>[0,y,z];
 m.rod(p(-.737),p(1.13),.028,.021,'5c3533',WOOD,9);
 for(let i=0;i<5;i++){
  const t=TAU*i/5;
  rod(m,[.024*cos(t),-.69,.024*sin(t)],[.018*cos(t),1.032,.018*sin(t)],.004,i%2?gold:brass,4);
 }
 m.rod(p(-.164),p(.164),.036,.036,hide,WOOD,9);
 for(const y of [-.656,-.608,-.412,-.19,-.166,.155,.184,.539,.93,1.04]){
  m.rod(p(y),p(y+.027),.035,.034,gold,METAL,9);
  m.rod(p(y-.006),p(y),.036,.035,leaf,METAL,9);
 }
 m.lathe(p(1.004),[[0,.03],[.045,.054],[.11,.031],[.184,.005]],
  i=>[brass,gold,leaf][i],METAL,7);
 const q=(x,y,z=0)=>[x,y,z];
 const spear=[[0,-.578,0],[-.066,-.756,0],[-.079,-.973,0],[0,-1.273,0],[.079,-.973,0],[.066,-.756,0]];
 for(const face of sides){
  const scale=face>0?spear:[...spear].reverse();
  m.fan(scale,steel,METAL,q(0,-.857,face*.052));
  m.fan(scale.map(([x,y])=>[x*.73,y*.921-.071,face*.022]),blue,METAL,q(0,-.862,face*.057));
  rod(m,q(0,-.816,face*.057),q(0,-1.269,face*.002),.007,gold,5);
  rosette(m,[0,-.788,face*.048],.043);
 }
 for(const side of sides){
  const blade=[[0,-.745],[.076,-.807],[.129,-.765],[.181,-.629],[.194,-.862],[.122,-1.031],[.066,-1.109],[.038,-.988],[.025,-.843]];
  const path=blade.map(([x,y])=>[side*x,y,.009]);
  const inset=path.map(a=>[a[0]*.84,a[1]+.017,-.008]);
  m.join(path,inset,leaf,METAL);
  m.fan(path,gold,METAL,[side*.113,-.862,.031]);
  m.fan([...inset].reverse(),steel,METAL,[side*.104,-.839,-.037]);
  wire(m,path.slice(1,7),.009,leaf);
  jewel(m,[side*.136,-.869,.029],.019,.063,blue,.005);
 }
 loop(m,spear,.005,leaf);
}
export function bow(m){
 for(const side of sides){
  const arc=[[0,.078,.004],[0,.143,.063],[0,.274,.114],[0,.395,.051],[0,.47,-.111],[0,.548,-.106],[0,.637,-.037]].map(([x,y,z])=>[x,y*side,z]);
  m.tube(arc,[.028,.03,.031,.026,.021,.019,.011],hide,WOOD,7);
  for(const s of sides)wire(m,arc.map((a,i)=>shift(a,s*.017*(1-i*.069),0,.012)),.007,gold);
  for(const sign of sides){
   const p=[.029*sign,.518*side,-.107],end=[.018*sign,.627*side,-.024];
   m.tri(p,end,[.015*sign,.588*side,-.106],leaf,METAL);
   stud(m,p,.014,gold);
  }
  for(const i of [1,3,5])m.rod(arc[i],lerp(arc[i],arc[i+1],.26),.032,.029,brass,METAL,7);
  for(const i of [2,4])stud(m,shift(arc[i],-.014,0,.012),.021,leaf);
  jewel(m,shift(arc[1],0,0,.031),.028,.051,leaf);
 }
 m.rod([0,-.101,0],[0,.101,0],.033,.033,hide,CLOTH,8);
}
export function arrow(m){
 m.rod(zero,[0,0,.736],.01,.009,bone,WOOD,5);
 m.rod([0,0,.719],[0,0,.788],.035,0,leaf,METAL,6);
 for(const sign of sides)m.quad([0,0,0],[0,.027*sign,.029],[0,.024*sign,.112],[0,0,.148],red,CLOTH);
}
export function quiver(m){
 m.lathe(zero,[[-.043,.037],[0,.103],[.041,.121],[.065,.104],[.472,.121],[.493,.126],[.518,.117]],i=>[brass,brass,gold,hide,wine,gold][i],CLOTH,9);
 for(let i=0;i<7;i++){
  const a=i/7*TAU,x=cos(a),z=sin(a),h=.726+.051*sin(a*4.12);
  const p=t=>[x*(.065+.18*(t-.49)),t,z*(.073+.25*(t-.49))];
  m.rod(p(.457),p(h),.01,.01,bone,WOOD,6);
  m.rod(p(h-.123),p(h-.025),.014,.018,red,CLOTH,5);
  m.quad(p(h-.143),shift(p(h-.119),.035*x,0,.035*z),shift(p(h-.046),.033*x,0,.033*z),p(h-.029),i%2?leaf:red,CLOTH);
 }
 for(let i=0;i<9;i++){
  const a=i*TAU/9;
  rod(m,[cos(a)*.11,.065,sin(a)*.11],[cos(a)*.122,.461,sin(a)*.122],.005,gold,4);
 }
}
