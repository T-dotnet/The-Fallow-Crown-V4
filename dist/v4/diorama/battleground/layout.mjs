import {Forge,cos,sin,rng} from '../../../shrine/forge.mjs';
import {skiff,lilyPool,piles,wreckage} from './waterways.mjs';
import {geode,basalt,floe,shrine,copse,column,barricade} from './outcrops.mjs';
import {dressQuays} from './quays.mjs';

const buoyant=new Set([skiff,lilyPool,floe,wreckage]);
// Desired positions are fractions of the case's half extents. A forecourt
// stays low in silhouette. Larger uprights belong on the two flanks.
const arrangements={
 lagoon:[[skiff,.151,.777,.98,.164],[lilyPool,-.26,.756,.92,-.34],[lilyPool,.698,.813,.72,.53],[piles,-.852,.4,.8,1.22]],
 river:[[skiff,-.706,.668,1.18,-.51],[piles,.692,.744,.98,.17],[lilyPool,-.83,.242,1.17,.49],[lilyPool,.47,.76,.9,.1]],
 canal:[[skiff,.71,.654,1.16,.71],[piles,-.692,.71,1,-.28],[lilyPool,.354,.798,1.11,.22]],
 frost:[[copse,-.816,.47,1.06,-.71],[floe,.633,.726,1.26,.53],[floe,.453,.76,.89,.68],[copse,.809,.256,.79,.4]],
 salt:[[geode,-.815,.43,1.23,-.71],[geode,.745,.681,1.09,.32],[floe,-.597,.784,1,.68]],
 slag:[[basalt,-.759,.565,1.19,.82],[basalt,.776,.58,.89,-.47],[basalt,.32,.798,.63,.1]],
 seam:[[geode,-.733,.663,1.18,.82],[geode,.782,.466,.98,-.47],[piles,.55,.775,.85,.1]],
 vigil:[[shrine,-.73,.629,1.03,.42],[shrine,.745,.61,1.06,-.39],[lilyPool,.346,.8,.86,.4]],
 fort:[[barricade,.662,.685,1.26,.51],[barricade,-.645,.666,1.2,-.51],[piles,-.434,.77,.88,-.25]],
 grove:[[copse,.713,.647,1.26,.92],[copse,-.791,.575,1.07,-.45],[lilyPool,-.433,.78,1.13,.68]],
 ruins:[[column,.837,.438,.87,-.45],[column,-.686,.791,.73,.17]],
 wreck:[[wreckage,-.649,.735,1.19,.19],[wreckage,.706,.5,.802,.61],[piles,-.858,.267,.86,.64]]
};
// Leave room for the choir's two sunken arches at (+/-6.084, 4.733).
const nave=[[skiff,-.819,.353,.96,1.16],[piles,.808,.338,.8,-1.19],[lilyPool,-.39,.776,.89,.32],[lilyPool,.38,.791,.86,-.45]];
// The low ice shelves at the Rimeway already fill both foreground
// corners. Use the strip between the glacier and the cutters instead.
const glacier=[[copse,-.855,-.206,.871,-.14],[copse,.853,-.303,.792,.16],
 [floe,.218,.871,1.061,.1],[floe,-.173,.826,.83,-.18]];

// The stage's usual occupancy test skips the floor so it can grow plants
// on it. Some of the floor meshes also include raised scenery between the
// cells, such as the glacier's ice spires and the quarry's crystal beds.
// Index their vertices once, then test the entire oriented footprint.
export function raisedScenery(floor,profile){
 const points=floor?.geometry?.attributes?.position;
 if(!points)return;
 const [cx,cz]=profile.centre,[sx,sz]=profile.size;
 const step=.12,W=Math.ceil(2*sx/step),H=Math.ceil(2*sz/step);
 const left=cx-sx,top=cz-sz,filled=new Uint8Array(W*H);
 floor.updateWorldMatrix(true,false);
 const e=floor.matrixWorld.elements;
 const bed=profile.theme==='desert'?.53:.27;
 for(let k=0;k<points.count;k++){
  const x=points.getX(k),y=points.getY(k),z=points.getZ(k);
  if(x*e[1]+y*e[5]+z*e[9]+e[13]<bed)continue;
  const i=Math.floor((x*e[0]+y*e[4]+z*e[8]+e[12]-left)/step);
  const j=Math.floor((x*e[2]+y*e[6]+z*e[10]+e[14]-top)/step);
  if(i>=0&&i<W&&j>=0&&j<H)filled[j*W+i]=1;
 }
 return (x,z,C,S,w,d,a,b)=>{
  const x0=Math.max(0,Math.floor((x-a-left)/step)),x1=Math.min(W-1,Math.floor((x+a-left)/step));
  const z0=Math.max(0,Math.floor((z-b-top)/step)),z1=Math.min(H-1,Math.floor((z+b-top)/step));
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   if(!filled[j*W+i])continue;
   const dx=left+(i+.5)*step-x,dz=top+(j+.5)*step-z;
   if(Math.abs(dx*C-dz*S)<w&&Math.abs(dx*S+dz*C)<d)return true;
  }
  return false;
 };
}

function seedFor(profile,board){
 let seed=2373;
 for(const c of profile.name+':'+(board.dungeon?.floor??0))seed=(Math.imul(31,seed)+c.charCodeAt(0))|0;
 return seed;
}

// Measure the finished model, including overhanging leaves, the oar and
// the lantern. Use the oriented box, not a distance to the nearest centre.
function extents(batch){
 let w=0,d=0;
 for(let i=0;i<batch.pos.length;i+=3){
  w=Math.max(w,Math.abs(batch.pos[i]));d=Math.max(d,Math.abs(batch.pos[i+2]));
 }
 return [w,d];
}
function fit(profile,board,land,neighbours,extent,target,float){
 const {centre:[cx,cz],size:[sx,sz],chamfer}=profile;
 const [,u,v,size,yaw]=target,C=cos(yaw),S=sin(yaw);
 const minWater=board.seaLevels?.[0]??.032;
 for(const scale of [size,size*.81]){
  const w=extent[0]*scale+.064,d=extent[1]*scale+.064;
  const a=Math.abs(C)*w+Math.abs(S)*d,b=Math.abs(S)*w+Math.abs(C)*d;
  const h=(Math.abs(C)+Math.abs(S))*.5;
  // Search outward from the composition. Reject a footprint touching a
  // square (including channels and bridges), a bevel or an older prop.
  for(let i=0;i<196;i++){
   const R=.197*Math.sqrt(i),x=cx+sx*u+R*cos(2.4*i),z=cz+sz*v+R*sin(2.4*i);
   const X=Math.abs(x-cx)+a-sx,Z=Math.abs(z-cz)+b-sz;
   if(Math.max(X,Z,X+Z+chamfer)>-.025)continue;
   if(neighbours.some(o=>Math.abs(x-o.x)<o.a+a&&Math.abs(z-o.z)<o.b+b))continue;
   if(land.raised?.(x,z,C,S,w,d,a,b))continue;
   if(board.cells.some(c=>{
    const dx=x-c.x,dz=z-c.z;
    return Math.abs(dx)<a+.5&&Math.abs(dz)<b+.5&&Math.abs(C*dx-S*dz)<w+h&&Math.abs(S*dx+C*dz)<d+h;
   }))continue;
   let fits=true,base=-1;
   for(const l of [-.83,0,.83])for(const t of [-.8,0,.8]){
    const px=x+l*w*C+t*d*S,pz=z-l*w*S+t*d*C;
    if(land.busy?.(px,pz,.09)||land.fire?.(px,pz)[0]<.08){fits=false;break}
    const y=land.height(px,pz);
    if(float&&y>minWater-.018||y>.59){fits=false;break}
    base=Math.max(base,y);
   }
   if(fits)return {x,y:float?0:Math.max(base-.06,minWater),z,yaw,scale,a,b};
  }
 }
}

export function shoreline(profile,board,land,palette,fine,place){
 const sites=[],r=rng(seedFor(profile,board));
 // The dunes are one continuous scenic mesh. Its own vertices mark all
 // the sand as occupied in the general water survey. Two reserved sites
 // flank the oasis and the skeleton, with both plinths sunk into the sand.
 const desert=profile.theme==='desert';
 const bed=desert?{height:()=>.216,raised:land.raised}:land;
 const plan=profile.id==='choir'?nave:profile.id==='rimeway'&&!profile.heroic?glacier:arrangements[palette.shore];
 for(const target of plan){
  const [make]=target,batch=new Forge(),float=buoyant.has(make);
  make(batch,r,palette,fine);
  const extent=extents(batch),site=fit(profile,board,bed,sites,extent,target,float);
  if(!site)continue;
  const position={...site,float,width:extent[0]*site.scale,depth:extent[1]*site.scale};
  sites.push(position);
  place(batch,position);
 }
 return sites;
}

export function ornaments(profile,board,land,palette,fine){
 const fixed=new Forge(),floating=new Forge();
 const sites=shoreline(profile,board,land,palette,fine,(batch,{x,y,z,yaw,scale,float})=>{
  (float?floating:fixed).stamp(batch,[x,y,z],yaw,scale);
 });
 dressQuays(fixed,rng(seedFor(profile,board)+7),profile,board,land,palette,fine);
 return {fixed,floating,sites};
}
