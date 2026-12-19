// Glassfen's two passes share the survey and the same stair profiles.
// The scene already suppresses art.hidden in reflections and shadow maps.
import * as T from '../../shrine/vendor/three.module.min.js';
import {board,cell,cells,targets,path,danger,preview} from '../../v2/edition.mjs';
import {tileVertex,tileFragment,routeVertex,routeFragment} from './inlay-paint.mjs';

const jade=[.132,.975,.822],hot=[1,.272,.096],amber=[1,.704,.165],
 frost=[.285,.72,1],storm=[.64,.572,1],silk=[.388,.964,.826],stone=[.74,.658,.492];
const colours={move:jade,jump:jade,frost,storm,tempest:storm,rally:silk,oath:silk,dressing:silk,
 tonic:silk,balm:silk,salt:silk,guard:amber,channel:amber,beacon:amber,repair:amber,lantern:amber};
const shortcuts=['','move','arts','beacon','repair','channel'];
const directions=[[-1,0],[1,0],[0,-1],[0,1]];
const corners=[[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]];
const floor=(a,sea)=>Math.max(a.y,sea);

// shrine/island.mjs carves the flight out of the low tile. Counting
// board levels alone would draw the line inside the first five risers.
const flights=new Map(board.stairs.map(([lo,hi])=>{
 const a=cell(lo),b=cell(hi),n=b.level-a.level===1?4:6;
 return [lo,{dx:b.x-a.x,dz:b.z-a.z,n,top:b.y}];
}));
function paving(a,y,face){
 const stair=flights.get(a.id);
 if(!stair)return face(1,0,-.5,.5,y,y);
 const {dx,dz,n,top}=stair;
 let left=-.5,h=y;
 for(let j=1;j<=n;j++){
  // Just in front of each stone nosing to keep the gilding visible.
  const right=j===n?.49:.48-(n-j)*.52/n;
  const rise=y+(top-y)*j/n;
  face(dx,dz,left,right,h,h);
  face(dx,dz,right,right,h,rise);
  left=right;h=rise;
 }
 face(dx,dz,left,.5,h,h);
}

// Reuse two small dynamic buffers. A second pass only covers cells in
// the selected route, including the vertical faces at either bank.
function batch(art,label,route,resolution){
 const geometry=new T.BufferGeometry();
 const capacity=(cells.length*(route?3:1)+flights.size*12)*6;
 const attr=(name,size)=>{
  const a=new T.BufferAttribute(new Float32Array(capacity*size),size).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute(name,a);
  return a;
 };
 const pos=attr('position',3),uv=attr('uv',2);
 const flags=attr(route?'course':'marks',4);
 const ink=!route&&attr('tone',3),edge=!route&&attr('frontier',4);
 const lip=route&&attr('lip',1);
 const material=new T.ShaderMaterial({
  uniforms:{clock:art.u.clockTime,resolution},transparent:true,side:T.DoubleSide,
  depthWrite:false,premultipliedAlpha:true,forceSinglePass:true,
  vertexShader:route?routeVertex:tileVertex,fragmentShader:route?routeFragment:tileFragment
 });
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Glassfen · '+label;mesh.renderOrder=route?11:10;
 mesh.frustumCulled=false;mesh.visible=false;art.hidden.add(mesh);
 let count=0;
 function add(a,y,marks,pigment,sides,drop,arrival=0){
  const first=count;
  function face(dx,dz,lo,hi,base,top){
   for(const [forward,across] of corners){
    const d=forward?hi:lo,t=across-.5;
    const x=dx*d-dz*t,z=dz*d+dx*t;
    pos.setXYZ(count,a.x+x,(forward?top:base)+.049,a.z+z);
    uv.setXY(count,x*2,z*2);
    count++;
   }
  }
  paving(a,y,face);
  if(drop){
   // Keep the vertical strip clear of the bank's overhanging stone,
   // and wrap its top edge back to the landing.
   const {dx,dz}=drop,end=drop.y>y?.479:.521,h=Math.max(y,drop.y);
   face(dx,dz,end,end,y,drop.y);
   face(dx,dz,end,.5,h,h);
  }
  for(let k=first;k<count;k++){
   flags.setXYZW(k,...marks);
   if(!route){ink.setXYZ(k,...pigment);edge.setXYZW(k,...sides)}
   else{
    const x=uv.getX(k),z=uv.getY(k);
    const from=-(x*marks[0]+z*marks[1]),to=x*marks[2]+z*marks[3];
    const rise=Math.max(0,arrival*from,drop&&drop.y>y?(drop.y-y)*to:0);
    lip.setX(k,Math.max(0,y+rise+.049-pos.getY(k)));
   }
  }
 }
 function commit(){
  mesh.visible=count>0;
  geometry.setDrawRange(0,count);
  if(count)for(const a of Object.values(geometry.attributes))a.needsUpdate=true;
  count=0;
 }
 return {mesh,add,commit};
}

function ribbon(batch,tiles,sea){
 for(let i=0;i<tiles.length;i++){
  const a=cell(tiles[i]),prev=cell(tiles[i-1]),next=cell(tiles[i+1]);
  const dx=next?next.x-a.x:0,dz=next?next.z-a.z:0;
  const course=[prev?a.x-prev.x:0,prev?a.z-prev.z:0,dx,dz];
  const y=floor(a,sea),h=next?floor(next,sea):y;
  // The causeway can disappear under high water. Its two banks,
  // unlike stair runs, meet the next tile in one vertical step.
  const ledge=h!==y&&!board.stair(a.id,next.id)?{dx,dz,y:h}:null;
  const arrival=prev&&!board.stair(prev.id,a.id)?Math.max(0,floor(prev,sea)-y):0;
  batch.add(a,y,course,null,null,ledge,arrival);
 }
 batch.commit();
}

// The initiative wrapper can append another actor's whole turn, a tide
// and more hits to a forecast. Only the selected order paints its reach.
function impact(s,mode,to,legal){
 const area=new Set(),harm=new Set(),aid=new Set();
 if(legal.has(to)&&!['move','jump','undo','end','select'].includes(mode)){
  const e=preview(s,mode,to).events.find(e=>e.actor===s.active&&e.kind!=='move');
  if(e){
   for(const p of e.tiles)area.add(p);
   for(const h of e.hits){
    if(h.damage)harm.add(h.at);
    if(h.heal||h.focus>0)aid.add(h.at);
   }
  }
 }
 return {area,harm,aid};
}

export function inlay(art){
 const resolution={value:1};
 const grid=batch(art,'enamel range',false,resolution),route=batch(art,'gilded route',true,resolution);
 let last;
 return function update(s,mode='',to='',playing=false,clean=false){
  const show=!(playing||clean||s.result);
  grid.mesh.visible=show;route.mesh.visible=show&&route.mesh.geometry.drawRange.count>0;
  if(!show)return;
  const sea=art.u.sea.value;
  // The shared renderer can change raster density without changing CSS size.
  resolution.value=Math.min(2.25,art.u.viewport?.value.x/art.gl?.domElement?.clientWidth||
   globalThis.devicePixelRatio||1);
  if(last?.s===s&&last.mode===mode&&last.to===to&&last.sea===sea)return;
  last={s,mode,to,sea};
  const active=s.units.find(u=>u.id===s.active);
  const legal=new Set(mode?targets(s,mode):[]);
  const direct=shortcuts.includes(mode)?targets(s,'strike'):[];
  const walking=mode==='move',trail=walking&&legal.has(to)?path(s,to):[];
  const {area,harm,aid}=impact(s,mode,to,legal);
  const threats=danger(s);
  const enemies=new Set(s.units.filter(u=>u.side==='enemy'&&u.hp).map(u=>u.at));
  for(const a of cells){
   const p=a.id,dest=legal.has(p),focus=to===p,self=active?.at===p,hit=area.has(p);
   const hole=s.broken.includes(p),repair=hole&&mode==='repair'&&dest;
   if(hole&&!repair&&!dest&&!hit)continue;
   const objective=a.kind==='beacon'&&!s.beacon||a.kind==='rune'&&!s.channelled;
   const hostile=enemies.has(p)&&(dest||direct.includes(p)||harm.has(p));
   const warning=threats[p]?.length||0,hurt=harm.has(p)&&!enemies.has(p);
   const pigment=aid.has(p)?silk:dest||hit?colours[mode]||hot:hostile?hot:objective?amber:stone;
   // Keep the attack, range and threat bits independent. A cast can
   // affect a place beyond its aiming radius, including the caster.
   const flags=+!!warning+2*dest+4*hostile+8*hit+16*hurt+32*repair+64*(hit&&area.size>1);
   const marks=[+self+2*focus+4*objective,flags,warning,+trail.includes(p)];
   const sides=directions.map(([dx,dz])=>{
    const q=board.near(p,dx,dz);
    return +(hit?!area.has(q):dest&&(!legal.has(q)||walking&&!a.links.includes(q)));
   });
   grid.add(a,hole&&!repair?sea:floor(a,sea),marks,pigment,sides);
  }
  grid.commit();
  ribbon(route,trail,sea);
 };
}
