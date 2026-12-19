import {add,lerp,color,location,clamp} from './glassfen-world.mjs';
import {gridNodes,wet} from './glassfen-engine.mjs';
const ink={lightning:'86caff',ember:'ff7832',frost:'74f5ff',beacon:'ffca70',lantern:'ffd592',spit:'a5ea66',parry:'ffe5a7',counter:'ffbc70',strike:'ffda91'};
export function radiance(fx,t,reduce){
 const tint=ink[fx?.kind],beat=fx?.kind==='frost'?.46:.39;
 if(!tint||reduce||t>=1)return {origin:[0,0,0],rgb:[0,0,0]};
 const pulse=clamp((t-.16)/.21)*Math.exp(-Math.max(0,t-beat)*5);
 const origin=add(location(fx.to??fx.at),[0,.65,0]);
 return {origin,rgb:color(tint).map(c=>c*pulse)};
}
export function particles(mesh,fx,t,s,reduce){
 for(const id in s.steam){
  const p=location(id);
  for(let i=0;i<8;i++){
   const k=i/8;
   mesh.disk(add(p,[.17*Math.sin(i*3),.15+.62*k,.13*Math.cos(i)]),.39-k*.16,color('daf8f3'),4,.21*(1-k));
  }
 }
 if(!ink[fx?.kind]||reduce||t<.12||t>=.91)return;
 const q=location(fx.to??fx.at),a=location(fx.from??s.at),c=color(ink[fx.kind]);
 if(['ember','spit','frost'].includes(fx.kind)){
  for(let i=0;i<9;i++){
   const f=clamp((t-.12-i*.009)/.27);
   if(f===1)continue;
   const p=add(lerp(a,q,f),[0,.72-.37*f+.48*Math.sin(f*Math.PI),0]);
   mesh.rock(p,[.088-i*.009,.09-i*.009,.08-i*.008],i?c:color('fff5c9'),5,i+9);
  }
 }
 const f=clamp((t-.34)/.57);
 if(!f)return;
 for(let i=0;i<24;i++){
  const theta=i*2.4,r=(.26+(i%7)*.09)*Math.sqrt(f),ice=fx.kind==='frost';
  const x=r*Math.cos(theta),z=r*Math.sin(theta);
  const h=ice?.17:.13+.29*(1-f)+Math.sin(f*Math.PI)*(.16+.09*(i%6));
  const p=add(q,[x,h,z]),k=ice?Math.sin(f*Math.PI):1-f;
  mesh.beam(p,add(p,[x*.19,k*(ice?.23+(i%5)*.11:.088),z*.19]),k*(ice?.085:.016),.002,i%3?c:color('fffadd'),5,5);
 }
}
export function drawGrid(mesh,s,targets,preview,project){
 const path=targets[preview]??[];
 for(const id of Object.keys(gridNodes)){
  const p=location(id),bridge=id.startsWith('plank');
  if(bridge&&(s.ice[id]||wet(s,id)))p[1]=.59;
  const active=!!targets[id],selected=path.includes(id);
  const tint=color(selected?'ffe49b':active?'7af2ce':s.fire[id]?'ff7246':wet(s,id)?'75c9ff':'efe1b4');
  const rx=bridge?.91:['crown','cairn','hollow','alcove'].includes(id)?.57:.81;
  const rz=bridge?.55:p[2]<0?.60:.74;
  const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,z])=>add(p,[x*rx,.14,z*rz]));
  const inner=corners.map(v=>lerp(p,v,active?.93:.955));
  mesh.quad(...inner,tint,4,selected?.46:active?.40:.105);
  corners.forEach((v,i)=>{const j=(i+1)%4;mesh.quad(v,corners[j],inner[j],inner[i],tint,4,active?.97:.72)});
  if(active)project(id,add(p,[0,.14,0]),corners);
 }
}
