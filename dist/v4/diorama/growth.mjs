// Hand laid scenery around the playable squares: a marsh bed, boulders,
// sedge, ferns, moss, ivy and drift. Squares stay clear at their centres
// and nothing here is part of the rules.
import {Forge,TAU,sin,cos,rng,unit,shift,smooth,STONE} from '../../shrine/forge.mjs';
import {cells,cell,near,stair} from './survey.mjs';
import {noise,boulder,tuft,cattail,fern,ivy,pad,driftwood} from './flora.mjs';

const dry=cells.filter(c=>!['water','court','bridge'].includes(c.kind));
// Distance from any square on the board, including open pools.
const clear=(x,z,list=cells)=>{
 let d=9;
 for(const c of list)d=Math.min(d,Math.hypot(Math.max(0,Math.abs(x-c.x)-.5),Math.max(0,Math.abs(z-c.z)-.5)));
 return d;
};
// How far a point lies past the inner edge of the case, with its cut corners.
export const over=(x,z)=>{
 const a=Math.abs(x-.19)-6.95,b=Math.abs(z+.86)-5.81;return [a,b,(a+b+1.31)*.7071];
};
// Low banks stay behind and beside the board so the approach is unobstructed.
export function bed(x,z){
 const d=clear(x,z),land=clear(x,z,dry);
 const wide=noise(x*.55+4,z*.55+9),small=noise(x*2.4,z*2.4)*.6+noise(x*6.1,z*6.1)*.4;
 let h=-.098+.055*small+.085*smooth(.55,0,land);
 const back=smooth(-1.5,-4.5,z),flank=smooth(5.4,6.8,Math.abs(x-.19));
 const rise=smooth(.46,.70,wide+.24*back+.19*flank+.04)*smooth(.42,1.35,d);
 h+=rise*(.17+.30*back+.05*flank+.15*small);
 // The bank runs down inside the rim. Standing higher than the case at its
 // edge, it showed daylight between the grass and the base.
 return Math.min(h,.25+.45*Math.max(0,-Math.max(...over(x,z))));
}
function marsh(m){
 const step=.115;
 // Draw the last row in to meet the case along its cut corners.
 const inside=(x,z)=>{
  let [a,b]=over(x,z);const sx=Math.sign(x-.19),sz=Math.sign(z+.86);
  x-=sx*Math.max(0,a);z-=sz*Math.max(0,b);
  const c=Math.max(0,over(x,z)[2])*.7071;
  return [x-sx*c,z-sz*c];
 };
 const pick=(x,z)=>[x,bed(x,z),z];
 const normal=(x,z)=>unit([bed(x-.05,z)-bed(x+.05,z),.1,bed(x,z-.05)-bed(x,z+.05)]);
 for(let x=-6.9;x<7.2;x+=step)for(let z=-6.8;z<5.1;z+=step){
  const raw=[[x,z],[x,z+step],[x+step,z+step],[x+step,z]];
  if(raw.every(p=>Math.max(...over(...p))>0)||raw.every(p=>clear(...p,dry)===0))continue;
  const q=raw.map(p=>inside(...p));
  m.quad(...q.map(p=>pick(...p)),'50652a',STONE,q.map(p=>normal(...p)));
 }
}
export function growth(art){
 const r=rng(80421),land=new Forge(),stones=new Forge(),plants=new Forge();
 marsh(land);
 // Stones collect where the water has undercut the old terraces.
 const free=(x,z)=>clear(x,z,dry);
 for(const c of dry)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const next=cell(near(c.id,dx,dz)),low=!next||['water'].includes(next.kind);
  if(!low)continue;
  for(let i=0;i<4;i++){
   const s=r(-.5,.5),out=.5+r(.05,.23),x=c.x+dx*out+dz*s,z=c.z+dz*out+dx*s,size=r(.045,.15)*(next?.72:1);
   if(free(x,z)>.01)boulder(stones,[x,bed(x,z)+size*.12,z],size,r(1,900));
  }
 }
 // Larger outcrops and planted margins outside the squares.
 for(let i=0;i<2400;i++){
  const x=r(-6.5,6.9),z=r(-6.4,4.7),h=bed(x,z),d=clear(x,z);
  const a=Math.abs(x-.19)-6.75,b=Math.abs(z+.86)-5.62;
  if(d<.12||Math.max(a,b,(a+b+1.31)*.7071)>0)continue;
  const front=z>3.4;
  if(i%19===0&&h>-.07&&d>.3)boulder(stones,[x,h+.01,z],r(.05,front?.13:.25),r(1,900));
  else if(h>.045&&(i%2||h>.2))tuft(plants,r,[x,h-.012,z],Math.floor(r(13,25)),r(.09,front?.17:.29),r(.05,.12));
  else if(h>-.055&&i%9===0&&d>.45)cattail(plants,r,[x,h,z],front?r(.23,.34):r(.4,.68));
  else if(h<-.05&&i%16===0&&d>.25)for(let k=0;k<4;k++)pad(plants,r,x+r(-.2,.2),z+r(-.2,.2));
 }
 driftwood(land,r,[-3.1,.04,4.1],[-1.55,.02,4.42],.066);
 driftwood(land,r,[6.3,.1,-3.6],[5.95,.03,-2.2],.08);
 // Growth on the masonry. Keep to the outer sixth of every square.
 for(const c of dry){
  const open=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dz])=>{
   const o=cell(near(c.id,dx,dz));
   return {dx,dz,drop:!o||o.y<c.y-.3,wall:o&&o.y>c.y+.3,steps:o&&stair(o.id,c.id)};
  });
  for(const {dx,dz,drop,wall,steps} of open){
   if(steps||!drop&&!wall)continue;
   const place=(s,k)=>[c.x+dx*k+dz*s,c.y+.004,c.z+dz*k+dx*s];
   for(let i=0;i<(wall?4:3);i++){
    const s=r(-.46,.46);
    if(r()<.72)tuft(plants,r,place(s,r(.40,.47)),Math.floor(r(9,20)),wall?r(.09,.19):r(.05,.115),r(.025,.06),.006);
   }
   if(wall&&r()<.55)fern(plants,r,place(r(-.35,.35),.40),r(.15,.25));
   if(drop&&c.y>.9&&r()<.62){
    const s=r(-.4,.4),n=1+Math.floor(r(0,3));
    for(let i=0;i<n;i++)ivy(plants,r,place(s+i*.085,.56),[dx,0,dz],Math.min(c.y-.12,r(.35,1.15)));
   }
   for(let i=0;i<3;i++){
    const p=place(r(-.45,.45),r(.37,.46));boulder(stones,shift(p,0,.006),r(.011,.034),r(1,900));
   }
  }
  if(c.kind==='reeds')for(let i=0;i<9;i++){
   const a=i*TAU/9+r(-.2,.2);tuft(plants,r,[c.x+.40*sin(a),c.y,c.z+.40*cos(a)],16,r(.13,.27),.055,.0085);
  }
 }
 const parts=[[land,'Marsh bed'],[stones,'River stones'],[plants,'Sedge and moss']].map(([m,name])=>{
  const mesh=m.bake(art.solids,art.paint);mesh.name='Diorama · '+name;return mesh;
 });
 return {parts,bed,dispose(){for(const p of parts){p.removeFromParent();p.geometry.dispose()}}};
}
