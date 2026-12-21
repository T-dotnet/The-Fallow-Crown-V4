// The same miniature is used in both editions. Geography comes from maps.mjs,
// never from a camera projection or a second set of tactical coordinates.
import {Forge,group,rng,cos,sin,rgb,smooth} from '../shrine/forge.mjs';
import {pave} from './land-paving.mjs';
import {banks} from './land-banks.mjs';
import {weather} from './land-weather.mjs';
import {fitPanels} from './land-finish.mjs';

function palette(dusk,horizon,deep,shoal,stone,wall,lacquer,leaf,air,flame){
 return {dusk,horizon,deep,shoal,stone:stone.split(' '),wall:wall.split(' '),
  lacquer,leaf,air,flame,mist:air==='rain'?.08:air==='snow'?.059:.034};
}
const colours={
 feast:palette(.124,'cb884d','0b2a3d','16676a',
  '827370 968981 79716c 877972 918880','393c42 484147 473c39 343b40','82211b','ffda79','rain',[0,3.6,-5.23]),
 witness:palette(.205,'948f90','173346','498895',
  'baa99f b69d8b c7b5aa bdb198 c1a590','565467 71626a 555369 876e68','1b4372','ffe4a7','paper',[0,2.6,-3.18]),
 dye:palette(.41,'575b7e','190f40','433a94',
  '897470 977568 b88163 827686 937881','473957 533348 4b405e 774a3e','352876','ffbe69','rain',[-3.7,1.6,-3.62]),
 cistern:palette(.693,'123744','09182b','096d72',
  '598982 698686 53787a 597a87 8b978a','1e3e49 22484a 275462 243445','084d4a','ffca67','drips',[0,1.97,-3.6]),
 glass:palette(.116,'97b7c0','163b5a','568fb2',
  '90a9ba 9dbece 89a1b3 a3c1c7 b7cdd7','496579 43707b 537490 748389','126d66','fdcf70','snow',[.5,2.65,-3.54]),
 hospice:palette(.397,'7b818a','0e2740','276478',
  'b7afa3 ab9787 968783 b8aa96 c7ad8d','5a4544 805348 71525b 835f4d','952726','ffdc89','rain',[0,3.2,-4.84]),
 lastkey:palette(.36,'183451','081830','136978','','','','','rain',[-4.638,3.636,-4.25]),
 courier:palette(.043,'c18d79','133748','21616a',
  '8b412e 98472a ac6035 824132 a7593a','663927 694234 744033 684839','195958','ffdf92','feathers',[4.62,3.4,-3.3]),
 salvage:palette(.52,'3a5461','0d2235','206267',
  '957759 886653 886453 8b6854 a08269','543a2c 49302a 453432 513c38','124967','fd923e','rain',[-2.67,2.1,-3.45]),
 toll:palette(.227,'82715d','15292b','33635d',
  'af8f69 b99671 97816d a57756 be9d6e','534847 675043 633836 75593b','781f2c','ffd87b','gold',[4.12,2.64,-3.88])
};

// A landmark may stand on the far bank but end up *in front* on an orbit.
// Cull the complete assembly, its lamps, moving parts and reflected image,
// when the ray from a playable square intersects its footprint.
function screens({p:[x,y,z],width,depth,height},cells,view){
 const c=cos(view.yaw),s=sin(view.yaw),rise=Math.tan(view.pitch);
 const near=view.span<6;
 const ix=Math.abs(s)<.0001?0:1/s,iz=Math.abs(c)<.0001?0:1/c;
 // Slab intersection without a vector allocation per square during pans.
 function hides(px,py,pz,margin){
  const dx=x-px,dz=z-pz,w=width/2+margin,d=depth/2+margin;
  if(!ix&&Math.abs(dx)>w||!iz&&Math.abs(dz)>d)return false;
  const tx=dx*ix,tz=dz*iz;
  const rx=ix?w*Math.abs(ix):Infinity,rz=iz?d*Math.abs(iz):Infinity;
  const lo=Math.max(.08,tx-rx,tz-rz),hi=Math.min(tx+rx,tz+rz);
  return lo<=hi&&y+height>py+lo*rise&&y<=py+hi*rise+1.29;
 }
 if(near&&hides(...view.look,.49))return true;
 return cells.some(t=>hides(t.x,t.y+.08,t.z,near?.24:.12));
}
const raised=(state,id,clip)=>{
 const e=clip?.event;
 if(e?.to===id&&(['beacon','interact'].includes(e.kind)||e.kind==='ring'&&(!e.order||['beacon','seal'].includes(e.order))))return smooth(.12,.79,clip.progress);
 return +(state.bells??state.done??[]).includes(id);
};

async function bridge(art,k){
 const [source,{buildHour}]=await Promise.all([import('../shrine/foreshore-bridge.mjs'),import('./land-hour.mjs')]);
 const land=source.build(art),hour=buildHour(land.root,art.paint);
 fitPanels(land.root,art.paint);
 return {...k,root:land.root,floor:land.walk,mist:.058,update(time,state,view,reduce,clip){
  const e=clip?.event;
  land.tick(time,view,reduce,{done:state.bells??state.done,
   action:['beacon','ring','interact'].includes(e?.kind)?'interact':'',targets:[e?.to],progress:clip?.progress});
  hour.update(time,state,view,reduce,clip);
 }};
}
export async function buildLand(art,board){
 const {id}=board,k=colours[id];
 if(board.boss)return bridge(art,k);
 const root=group(art.solids),base=new Forge(),r=rng(431+id.charCodeAt(1)*19+id.charCodeAt(0)*107);
 root.name='Varda · '+id;
 const updates=[],landmarks=[];
 function make(name,p,draw,parent=root){
  const m=new Forge();draw(m);
  const obj=m.bake(parent,art.paint,p);obj.name=name;
  return obj;
 }
 function landmark(name,p,width,depth,height,draw){
  const o=make(name,p,draw);
  landmarks.push({o,p,width,depth,height});
  return o;
 }
 // Every attachment, including the optical glass, can be reversed by undo.
 function mechanism(tile,fn){
  updates.push((t,s,v,still,clip)=>fn(raised(s,tile,still?null:clip),t,s,v));
 }
 const ctx={art,board,root,base,r,k,updates,make,landmark,mechanism};
 pave(ctx);
 const district=await (['feast','witness','courier'].includes(id)?import('./land-courts.mjs'):
  ['glass','hospice'].includes(id)?import('./land-gardens.mjs'):import('./land-water.mjs'));
 district[id](ctx);
 banks(ctx);
 const floor=base.bake(root,art.paint);
 floor.name='Walkable terraces';
 fitPanels(root,art.paint);
 if(!art.diorama)weather(ctx);
 let key='';
 function update(time,state,view,reduce,clip){
  const t=reduce?2.47:time,u=art.u;
  u.climate.value=17;
  u.horizon.value.set(...rgb(k.horizon));u.deepTint.value.set(...rgb(k.deep));u.shoalTint.value.set(...rgb(k.shoal));
  u.flame.value.set(...k.flame);u.beacon.value=1.15+.106*sin(t*4.63)+.052*sin(t*8.71);
  const stamp=[view.yaw,view.pitch,view.span,...view.look].join();
  if(key!==stamp){
   for(const item of landmarks)item.o.visible=!screens(item,board.cells,view);
   key=stamp;
  }
  for(const fn of updates)fn(t,state,view,reduce,clip);
 }
 return {...k,floor,root,update};
}
