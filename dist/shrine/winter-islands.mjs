// The Price of Bread. Board points are the source of truth for every walk,
// step and bridge. Only inspection can cut away a walkable terrace.
import {Box3,BufferAttribute,DynamicDrawUsage} from './vendor/three.module.min.js';
import {Forge,rng,sin,rgb} from './forge.mjs';
import {axes} from './director.mjs';
import {carve} from './winter-ground.mjs';
import {scales,furrow} from './winter-grain.mjs';
import {orchard,honey} from './winter-groves.mjs';
import {weir,mill} from './winter-races.mjs';
import {letter,rope} from './winter-palace.mjs';
import {saltroad,gorge} from './winter-contracts.mjs';

// Each catchment has its own pigment recipe. Colours in the water and sky
// are linear values in the game's painted output space, like the miniatures.
function palette(climate,seed,dusk,sky,deep,shoal,tops,edges,ink,lining,flakes,light,paint){
 const list=s=>s.split(' ');
 return {climate,seed,dusk,sky,deep,shoal,tops:list(tops),edges:list(edges),ink,lining,flakes:list(flakes),light,paint};
}
const provinces={
 scales:palette(6,719,.25,'29445e','0a223e','2b5b79',
  '99b0c7 98afc4 90a8bd a8bdc9 93a9c1 bbc7d5','3a506b 213c5c 526282 394667 434862',
  '14365d','efe9c5','a1c0d3 e7e8d7 d8f5fd 6081a2',[0,3.8,-5.58],scales),
 furrow:palette(7,281,.03,'33454b','092030','24535b',
  '98633c b87036 9d653a a87941 92663b 996134','694137 50342c 713b1d 694231 7d5929',
  '633019','ffd27a','e98b27 fac753 d7a138 e06415',[.24,2.4,-5.8],furrow),
 orchard:palette(8,347,.365,'431e2b','170d1d','602726',
  '654441 80554b 824e3b 644641 71402e 775543','261b2b 332026 4a2933 432b23 3b2022',
  '511724','ffc16c','e24018 f76f1c c1290a ff9933',[4.44,2.91,-5.46],orchard),
 weir:palette(9,655,.47,'2e5262','092d4a','288ca0',
  '698fa6 63979c 637e9a 7294a8 89afbf 6c8c9d','1f3554 365370 244963 47586e 33506b',
  '0a3b46','c4fcff','9acdf6 f2f0e2 87e1fa adf2fd',[5.55,3.05,-6.29],weir),
 mill:palette(10,101,.15,'352434','191424','733128',
  '97442d b1563c 9e5440 88493c 994226 974b39','593132 462737 653326 733629 502a2b',
  '6a2218','fcd985','ce6319 804225 fcbf5c c04b18',[-4.12,3.35,-5.6],mill),
 letter:palette(11,449,.19,'1f4d48','052231','147272',
  '649d8c 70a592 a4b996 639589 739686 98ad94','34504a 3a5f58 264b49 54695d 436355',
  '073e3b','ffe9a8','8cca95 e4c85a 82a653 e2eee0',[0,3.22,-5.56],letter),
 rope:palette(12,377,.435,'47465d','171828','465172',
  '555466 685349 67667a 5f5a62 5d5c74 6f6769','342e40 282539 333852 373043 444250',
  '381d35','ffbf61','804831 af6346 9c7d43 d18b4d',[4,3.61,-5.71],rope),
 honey:palette(13,311,.042,'5c563c','11333c','456453',
  '78834a 6d844b 808247 7a7943 89824f 919555','48472c 4d4a3e 665133 685333 605b3d',
  '68381e','ffdc69','ffc9bb fee5c9 f7a490 ef9f5a',[-.5,2.54,-4.88],honey),
 saltroad:palette(14,663,.088,'555670','182c41','3b6d84',
  'baad92 bda77f b3aa9a c7b890 ada99f b7a68c','796967 786c69 736565 787079 6a6172',
  '242e62','ffdf92','a59989 dbb887 f7e7bc daa676',[7.68,1.86,-2.16],saltroad),
 gorge:palette(15,883,.929,'141935','090e24','193363',
  '575a7c 5d688b 4f5168 53546b 595d78 635879','252234 222236 2c2d44 312d47 252536',
  '1f1b3d','ffce67','6c708c 6673a7 bb8c65 986435',[-4.42,3.54,-3.18],gorge)
};

// Project the sight line from each walkable square through the actual
// horizontal bounds of each landmark. A low branch behind an actor stays in
// view, while a tower between that actor and the camera loses its whole roof,
// all attached lights, moving parts and their shadows together.
function obstruction(prop,centres,view,right){
 const {p,radius,h}=prop;
 const x=right[0],z=right[2],slope=Math.tan(view.pitch);
 const close=view.span<6;
 const visibleHalf=view.span*.59;
 const limit=radius+(close?.37:.16);
 const rx=(p[0]-view.look[0])*x+(p[2]-view.look[2])*z;
 if(Math.abs(rx)>visibleHalf+radius)return false;
 const near=(q,y,extra=0)=>{
  const dx=p[0]-q[0],dz=p[2]-q[2],side=dx*x+dz*z;
  const r=limit+extra;
  if(Math.abs(side)>=r)return false;
  const depth=dz*x-dx*z,offset=Math.sqrt(r*r-side*side);
  if(depth<.12)return false;
  return y+slope*Math.max(.09,depth-offset)<p[1]+h&&y+slope*(depth+offset)+1.4>p[1];
 };
 if(close&&near(view.look,view.look[1]-.46,.18))return true;
 for(const q of centres)if(near(q,q[1]+.06))return true;
 return false;
}

// Inspect can rotate to a very low angle, even on a lower terrace. Cut
// complete sections of ground at tile seams. Once needed, reuse one index
// buffer so the board still draws in a single batch through an entire orbit.
function cuts(q,halfX,halfZ,target,right,slope){
 const dx=q[0]-target[0],dz=q[2]-target[2],x=right[0],z=right[2];
 const depth=dz*x-dx*z,side=Math.abs(dx*x+dz*z);
 if(depth<.412||side>.97+halfX*Math.abs(x)+halfZ*Math.abs(z))return false;
 const near=depth-halfZ*Math.abs(x)-halfX*Math.abs(z);
 return q[1]>target[1]+.151+Math.max(0,near)*slope;
}
function floorCuts(geometry,sections,cutTiles){
 const size=geometry.attributes.position.count;
 let indices=null,last=[];
 return (target,right,slope)=>{
  if(!target&&!last.length)return '';
  const skip=target?sections.filter(a=>cuts(a.p,a.halfX,a.halfZ,target,right,slope)):[];
  if(skip.length!==last.length||skip.some((a,i)=>a!==last[i])){
   if(!indices){
    const Index=size>65535?Uint32Array:Uint16Array;
    indices=new BufferAttribute(new Index(size),1).setUsage(DynamicDrawUsage);
    geometry.setIndex(indices);
   }
   let start=0,n=0;
   cutTiles.clear();
   for(const a of skip){
    if(a.tile)cutTiles.add(a.tile);
    for(let i=start;i<a.first;i++)indices.array[n++]=i;
    start=a.end;
   }
   for(let i=start;i<size;i++)indices.array[n++]=i;
   indices.needsUpdate=true;
   geometry.setDrawRange(0,n);
   last=skip;
  }
  return skip.map(a=>a.first).join(',');
 };
}

export function buildWinter(art,board){
 const k=provinces[board.id],r=rng(k.seed),base=new Forge(),props=[],updates=[],glints=[];
 const sections=[],cutTiles=new Set();
 const centres=board.field.map(tile=>board.point(tile.id));
 const {u}=art;
 u.climate.value=k.climate;u.horizon.value.set(...rgb(k.sky));
 u.deepTint?.value.set(...rgb(k.deep));u.shoalTint?.value.set(...rgb(k.shoal));
 const ctx={art,board,k,r,base,glints,
  section(first,p,halfX,halfZ,tile){
   const end=base.tags.length;
   if(end>first)sections.push({first,end,p,halfX,halfZ,tile});
  },
  // World-space anchor at the foot of the object, model in local coordinates.
  prop(name,p,radius,h,make,yaw=0,scale=1){
   const batch=new Forge();make(batch);
   const mesh=batch.bake(art.solids,art.paint,p);
   mesh.rotation.y=yaw;mesh.scale.setScalar(scale);mesh.name=name;
   props.push({p,radius:radius*scale,h:h*scale,mesh});return mesh;
  },
  animate(fn){updates.push(fn)},
  lamp(mesh,p,size,colour,fire=false){glints.push({mesh,p,size,colour,fire})}
 };
 carve(ctx);k.paint(ctx);
 const floor=base.bake(art.solids,art.paint);
 floor.name=board.id+' terraces';
 const trim=floorCuts(floor.geometry,sections,cutTiles);
 for(const prop of props){
  const {min,max}=new Box3().setFromObject(prop.mesh);
  prop.top=[(max.x+min.x)/2,max.y,(max.z+min.z)/2];
  prop.halfX=(max.x-min.x)/2;prop.halfZ=(max.z-min.z)/2;
 }
 function tick(time,view,reduce,state,inspect){
  const t=reduce?2.16:time,{right}=axes(view.yaw,view.pitch),slope=Math.tan(view.pitch);
  let stamp=trim(inspect,right,slope)+'|';
  for(const prop of props){
   const near=inspect&&cuts(prop.top,prop.halfX,prop.halfZ,inspect,right,slope);
   prop.mesh.visible=!near&&!obstruction(prop,centres,view,right);
   stamp+=+prop.mesh.visible;
  }
  u.flame.value.set(...k.light);
  u.beacon.value=1.09+.081*sin(t*4.77);
  for(const fn of updates)fn(t,view,reduce,state);
  return stamp;
 }
 return {floor,tick,props,glints,cutTiles,dusk:k.dusk};
}
