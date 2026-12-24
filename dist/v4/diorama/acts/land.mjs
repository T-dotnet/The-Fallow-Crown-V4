// The ground a crossing stands on: a bed under the water, low banks around
// the case and whatever grows there. Squares stay clear, nothing here is
// part of the rules, and anything tall stays at the back and the flanks.
import {Box3,Vector3} from '../../../shrine/vendor/three.module.min.js';
import {Forge,TAU,PI,sin,cos,rng,unit,shift,arc,clamp,smooth,mix,tint,STONE} from '../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
import {noise,boulder} from '../flora.mjs';
import {recipes} from './plants.mjs';

export function terrain(theme,board,{centre:[cx,cz],size:[sx,sz],chamfer},solids,floorMesh){
 const g=theme.ground,dry=board.cells.filter(c=>c.kind!=='water'&&c.kind!=='bridge'),pools=board.cells.filter(c=>c.kind==='water'||c.kind==='bridge');
 const over=(x,z,pad=.02)=>{const a=Math.abs(x-cx)-sx+pad,b=Math.abs(z-cz)-sz+pad;return [a,b,(a+b+chamfer)*.7071]};
 const inset=(x,z)=>-Math.max(...over(x,z,0));
 const gap=(x,z,list)=>{let d=9;for(const c of list)d=Math.min(d,Math.hypot(Math.max(0,Math.abs(x-c.x)-.5),Math.max(0,Math.abs(z-c.z)-.5)));return d};
 const clear=(x,z)=>gap(x,z,board.cells);
 // Where the scenery already stands, and how high its foot is.
 const W=Math.ceil(sx*2/.12),H=Math.ceil(sz*2/.12),used=new Uint8Array(W*H),v=new Vector3();
 const cellAt=(x,z)=>{const i=Math.floor((x-cx+sx)/.12),j=Math.floor((z-cz+sz)/.12);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
 solids.updateMatrixWorld(true);
 solids.traverse(o=>{
  const p=o!==floorMesh&&o.isMesh&&o.visible&&!o.isInstancedMesh&&o.geometry.attributes.position;if(!p)return;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(v.y>.75||v.y<-.35)continue;const q=cellAt(v.x,v.z);if(q>=0)used[q]=1}
 });
 const busy=(x,z,reach=.18)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=cellAt(x+a*reach,z+b*reach);if(q>=0&&used[q])return true}return false};
 function height(x,z){
  const d=clear(x,z),near=gap(x,z,dry),pool=gap(x,z,pools);
  const wide=noise(x*.62+3+g.seed,z*.62+17),mid=noise(x*1.7+8,z*1.7),fine=noise(x*5.3,z*5.3)*.6+noise(x*11.7,z*11.7)*.4;
  const back=smooth(-sz*.42,-sz*.86,z-cz),flank=smooth(sx*.58,sx*.93,Math.abs(x-cx)),front=smooth(sz*.45,sz*.8,z-cz);
  const edge=g.shape?.(x-cx,z-cz,{sx,sz})??0;
  const land=smooth(.40,.66,wide*.62+g.back*back+g.flank*flank*(1-.45*front)+edge+(g.dry??0))*smooth(.30,1.05,d)*smooth(.1,.7,pool);
  let h=-.25+.07*fine+.12*smooth(.45,0,near);
  h+=land*(g.rise*(.55+.45*mid)+.12*fine+g.high*back*(.5+.7*mid)*smooth(.8,2,d));
  // Scenery built to stand in water keeps its feet visible.
  if(busy(x,z,.22))h=Math.min(h,mix(h,.10+.05*fine,g.keep??.75));
  // Come down to the lip of the case.
  h=mix(Math.min(h,.20),h,smooth(.0,.55,inset(x,z)));
  return h;
 }
 const known=new Map(),ground=(x,z)=>{const k=Math.round(x*400)+'_'+Math.round(z*400);let y=known.get(k);if(y===undefined){y=height(x,z);known.set(k,y)}return y};
 const floor=(x,z)=>gap(x,z,dry)===0?.8:height(x,z);
 return {height:ground,floor,clear,over,inset,busy,gap:(x,z)=>gap(x,z,dry),cx,cz,sx,sz};
}
const mark=(m,from,kind)=>{for(let i=from;i<m.tags.length;i++){m.uv[i*2]=40;m.uv[i*2+1]=kind}};
function lay(m,land,tone){
 const step=.112,{over,height,cx,cz,sx,sz}=land;
 const inside=(x,z)=>{
  let [a,b]=over(x,z);const s=Math.sign(x-cx),t=Math.sign(z-cz);x-=s*Math.max(0,a);z-=t*Math.max(0,b);
  const c=Math.max(0,over(x,z)[2])*.7071;return [x-s*c,z-t*c];
 };
 const normal=(x,z)=>unit([height(x-.056,z)-height(x+.056,z),.112,height(x,z-.056)-height(x,z+.056)]);
 for(let x=cx-sx-.05;x<cx+sx+.05;x+=step)for(let z=cz-sz-.05;z<cz+sz+.05;z+=step){
  const raw=[[x,z],[x,z+step],[x+step,z+step],[x+step,z]];
  if(raw.every(p=>Math.max(...over(...p))>0)||raw.every(p=>land.gap(...p)===0))continue;
  const q=raw.map(p=>inside(...p)),y=q.map(p=>height(...p));
  const from=m.tags.length;
  m.quad(...q.map((p,i)=>[p[0],y[i],p[1]]),tone,STONE,q.map(p=>normal(...p)));mark(m,from,0);
 }
}
export function landscape(art,board,theme,land){
 const r=rng(theme.ground.seed*977+31),few=mobileDisplay()?.45:1,parts=[],g=theme.ground;
 const put=(name,draw)=>{const m=new Forge();draw(m);if(!m.tags.length)return;const o=m.bake(art.solids,art.paint);o.name='Diorama · '+name;parts.push(o);return o};
 const rock=(m,p,size,seed,flat)=>{const from=m.tags.length;boulder(m,p,size,seed,flat,theme.rocks);mark(m,from,1)};
 put('Bed and banks',m=>lay(m,land,g.tone??'70695c'));
 put('Loose stones',m=>{
  // Stones gather at the foot of every wall that stands in water.
  for(const c of board.cells){
   if(c.kind==='water'||c.kind==='bridge')continue;
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const next=board.cell(board.near(c.id,dx,dz));if(next&&next.kind!=='water')continue;
    for(let i=0;i<3;i++){
     const s=r(-.5,.5),out=.5+r(.07,.26),x=c.x+dx*out+dz*s,z=c.z+dz*out+dx*s,size=r(.035,.12)*(next?.7:1);
     if(land.gap(x,z)>.02&&land.inset(x,z)>.15)rock(m,[x,land.height(x,z)+size*.15,z],size,r(1,900),.7);
    }
   }
  }
  for(let i=0;i<(g.stones??260)*few;i++){
   const x=land.cx+r(-1,1)*land.sx,z=land.cz+r(-1,1)*land.sz,h=land.height(x,z),d=land.clear(x,z);
   if(land.inset(x,z)<.22||d<.16||h<-.11||land.busy(x,z))continue;
   const big=i%9===0&&d>.55;rock(m,[x,h+.01,z],big?r(.12,.27):r(.02,.075),r(1,900),.7);
  }
 });
 // Growth: each recipe is asked for a plant at a spot and may decline it.
 for(const [name,plan] of Object.entries(theme.plants)){
  const grow=recipes[plan.kind??name];if(!grow)throw Error('Diorama: unknown plant '+name);
  const kept=[];
  put(name,m=>{
   for(let i=0;i<plan.count*few;i++){
    const x=land.cx+r(-1,1)*land.sx,z=land.cz+r(-1,1)*land.sz,h=land.height(x,z),d=land.clear(x,z);
    if(land.inset(x,z)<(plan.inset??.16)||d<(plan.away??.14)||land.busy(x,z,plan.room??.14))continue;
    const [lo,hi]=plan.level??[.04,9];if(h<lo||h>hi)continue;
    if(noise(x*1.15+50+(plan.patch??0),z*1.15)<(plan.thin??.40))continue;
    if(plan.space){if(kept.length>=(plan.most??40)*few||kept.some(k=>Math.hypot(k[0]-x,k[1]-z)<plan.space))continue;kept.push([x,z])}
    grow(m,r,[x,Math.max(h,plan.float?.0:-9)-.01,z],{...plan,front:z-land.cz>land.sz*.5});
   }
  });
 }
 // Weeds in the seams at the outer edge of the squares.
 const w=theme.weeds;
 if(w)put('Weeds in the joints',m=>{
  for(const c of board.cells){
   if(['water','bridge','boss'].includes(c.kind))continue;
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const o=board.cell(board.near(c.id,dx,dz)),drop=!o||o.y<c.y-.3,wall=o&&o.y>c.y+.3;
    if(!drop&&!wall||o&&board.stair(o.id,c.id))continue;
    for(let i=0;i<3;i++)if(r()<w.rate){const s=r(-.46,.46),k=r(.41,.475);recipes[w.kind??'grass'](m,r,[c.x+dx*k+dz*s,c.y+.004,c.z+dz*k+dx*s],{...w,size:w.size*(wall?1.3:.8),front:false})}
   }
  }
 });
 return {parts,dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose()}}};
}
