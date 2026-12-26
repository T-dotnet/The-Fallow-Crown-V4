// Glassfen's enamel, soft vermilion warnings and gilt route are the
// visual vocabulary. The terrain and the resolvers vary across the road.
import * as T from '../../shrine/vendor/three.module.min.js';
import {tileVertex,tileFragment,routeVertex,routeFragment} from '../glassfen/inlay-paint.mjs';
import {paving,direction} from './paving.mjs';

const jade=[.132,.975,.822],hot=[1,.272,.096],amber=[1,.704,.165],ice=[.285,.72,1],
 storm=[.64,.572,1],silk=[.388,.964,.826],stone=[.74,.658,.492];
const colours={move:jade,jump:jade,frost:ice,storm,tempest:storm,hour:storm,veyrahour:storm,
 rally:silk,oath:silk,mend:silk,dressing:silk,tonic:silk,balm:silk,salt:silk,writ:silk,
 deluge:silk,sanctuary:silk,select:silk,bastion:silk,harbour:silk,guard:amber,
 channel:amber,beacon:amber,repair:amber,lantern:amber,use:amber,ring:amber,relay:amber};
const corners=[0,1,2,0,2,3],lift=.049;

// Static paving is surveyed once. No new meshes or materials are created
// on a hover, a tide change or an undo. Both passes stay out of reflections.
function batch(art,capacity,route,resolution){
 const geometry=new T.BufferGeometry();
 function attr(name,size){
  const a=new T.BufferAttribute(new Float32Array(capacity*size),size).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute(name,a);
  return a;
 }
 const position=attr('position',3),uv=attr('uv',2),flags=attr(route?'course':'marks',4);
 const tone=!route&&attr('tone',3),edge=!route&&attr('frontier',4),lip=route&&attr('lip',1);
 const material=new T.ShaderMaterial({
  uniforms:{clock:art.u.clockTime,resolution},transparent:true,side:T.DoubleSide,
  depthWrite:false,premultipliedAlpha:true,forceSinglePass:true,
  vertexShader:route?routeVertex:tileVertex,fragmentShader:route?routeFragment:tileFragment
 });
 const mesh=new T.Mesh(geometry,material);
 mesh.name=route?'Campaign · gilded route':'Campaign · enamel range';
 mesh.renderOrder=route?11:10;mesh.frustumCulled=false;mesh.visible=false;
 geometry.setDrawRange(0,0);art.hidden.add(mesh);
 let count=0;
 function add(tile,sea,marks,pigment,sides,submerged=false,arrival=0,departure=0){
  const {a,faces}=tile;
  function paint(face){
   for(const j of corners){
    const [x,h,z]=face[j],y=submerged?sea:Math.max(h,sea);
    position.setXYZ(count,a.x+x,y+lift,a.z+z);
    uv.setXY(count,x*2,z*2);flags.setXYZW(count,...marks);
    if(route){
     const from=-(x*marks[0]+z*marks[1])*2,to=(x*marks[2]+z*marks[3])*2;
     lip.setX(count,Math.max(0,arrival*from,Math.max(0,departure)*to));
    }else{
     tone.setXYZ(count,...pigment);edge.setXYZW(count,...sides);
    }
    count++;
   }
  }
  for(const face of faces)paint(face);
  if(departure){
   // Continuous brass over a bank or a partially submerged causeway.
   const [,,dx,dz]=marks,h=Math.max(sea,tile.tops[direction(dx,dz)]);
   const wall=departure>0?.479:.521,top=Math.max(h,h+departure);
   const p=(d,t,y)=>[dx*d-dz*t,y,dz*d+dx*t];
   paint([p(wall,-.5,h),p(wall,.5,h),p(wall,.5,h+departure),p(wall,-.5,h+departure)]);
   paint([p(wall,-.5,top),p(wall,.5,top),p(.5,.5,top),p(.5,-.5,top)]);
  }
 }
 function commit(){
  geometry.setDrawRange(0,count);mesh.visible=count>0;
  if(count)for(const attr of Object.values(geometry.attributes))attr.needsUpdate=true;
  count=0;
 }
 return {mesh,add,commit};
}

function ribbon(route,tiles,path,sea){
 let arrival=0;
 for(let i=0;i<path.length;i++){
  const tile=tiles.get(path[i]),prev=tiles.get(path[i-1]),next=tiles.get(path[i+1]);
  const {a}=tile,dx=next?next.a.x-a.x:0,dz=next?next.a.z-a.z:0;
  const course=[prev?a.x-prev.a.x:0,prev?a.z-prev.a.z:0,dx,dz];
  const d=direction(dx,dz);
  const drop=next?Math.max(sea,next.tops[d^1])-Math.max(sea,tile.tops[d]):0;
  route.add(tile,sea,course,null,null,false,arrival,drop);
  arrival=Math.max(0,-drop);
 }
 route.commit();
}

// A forecast can append an enemy turn or a tide. Only the selected
// action belongs to the preview. The Hour moves a different actor.
// Lantern reports tiles directly and its healing is negative damage.
function impact(rules,s,mode,to,lantern){
 const area=new Set(),harm=new Set(),aid=new Set();
 if(to&&!['move','jump','undo','end','select'].includes(mode)){
  const q=rules.preview(s,mode,to);
  // A discharge can also hit the caster. Ask the same pure resolver for
  // the actual hit list, including any protection from equipped gear.
  const discharge=lantern&&mode==='storm'&&q.tiles.includes(s.units.find(u=>u.id===s.active).at);
  const events=discharge?rules.apply(s,mode,to).events:q.events;
  const e=events?.find(e=>e.order==='hour'||e.actor===s.active&&e.kind!=='move');
  for(const p of q.tiles||e?.tiles||[])area.add(p);
  for(const hit of e?.hits||q.hits||[]){
   if(hit.damage>0)harm.add(hit.at);
   if(hit.damage<0||hit.heal||hit.focus>0)aid.add(hit.at);
  }
  if(lantern&&colours[mode]===silk)for(const p of area)aid.add(p);
 }
 return {area,harm,aid};
}

function warnings(s,rules,lantern){
 const zones=rules.danger(s);
 if(!lantern)return p=>zones[p]?.length||0;
 // The last two acts sum predicted damage instead of listing attacks.
 // A single heavy hit should not read as several overlapping orders.
 const counts={};
 for(const order of s.intents)if(order.power>0)
  for(const p of order.tiles)counts[p]=(counts[p]||0)+1;
 return p=>zones[p]?Math.max(1,(counts[p]||0)+Number(!!s.fire[p])):0;
}

// Both the relief and the portrait board use this same survey. It is
// independent of camera position, render scale and the animation clock.
export function fieldPreview(board,rules,{contextActions=[],lantern=false},s,mode,to){
 const active=s.units.find(u=>u.id===s.active);
 const legal=new Set(mode?rules.targets(s,mode):[]);
 const shortcuts=lantern?mode==='move':['','move','arts',...contextActions].includes(mode);
 const direct=new Set(shortcuts?rules.targets(s,'strike'):[]);
 const walking=mode==='move',steps=walking&&legal.has(to)?rules.path(s,to):[];
 // Lantern's movement paths omit the starting tile, including on the
 // shortest possible walk. Never alter the path stored by the resolver.
 const path=steps.length&&steps[0]!==active.at?[active.at,...steps]:steps;
 const {area,harm,aid}=impact(rules,s,mode,legal.has(to)?to:'',lantern);
 const warning=warnings(s,rules,lantern);
 const objectives=new Set(rules.objectiveTiles?.(s)||rules.stations?.(s)||
  board.bells?.filter(p=>!s.bells.includes(p)));
 if(board.rune&&!s.channelled&&!s.rune)objectives.add(board.rune);
 const enemies=new Set((rules.foes?.(s)||s.units).filter(u=>u.side==='enemy'&&u.hp&&!u.yielded&&
  !(s.sealed&&u.id==='heart')).map(u=>u.at));
 return {active,legal,direct,walking,path,area,harm,aid,warning,objectives,enemies,support:colours[mode]===silk};
}

export function inlay(art,board,rules,region){
 const {lantern=false}=region,tiles=paving(board,region),resolution={value:1};
 let size=0;
 for(const t of tiles.values())size+=t.faces.length*6;
 const grid=batch(art,size,false,resolution),route=batch(art,size+tiles.size*12,true,resolution);
 let last;
 return function update(s,mode='',to='',playing=false,clean=false){
  const show=!(playing||clean||s.result);
  grid.mesh.visible=show;route.mesh.visible=show&&route.mesh.geometry.drawRange.count>0;
  if(!show)return;
  const sea=art.u.sea.value;
  resolution.value=Math.min(2.25,art.u.viewport?.value.x/art.gl?.domElement?.clientWidth||
   globalThis.devicePixelRatio||1);
  // Lantern hides warnings by passing a shallow copy with empty intents
  // each frame. Its immutable turn data still identifies the same order.
  const same=last?.s===s||lantern&&last&&last.s.units===s.units&&last.s.active===s.active&&
   !last.s.intents.length&&!s.intents.length&&last.s.fire===s.fire&&last.s.bells===s.bells;
  if(same&&last.mode===mode&&last.to===to&&last.sea===sea)return;
  last={s,mode,to,sea};
  const {active,legal,direct,walking,path,area,harm,aid,warning,objectives,enemies}=fieldPreview(board,rules,region,s,mode,to);
  for(const tile of tiles.values()){
   const {a,sides}=tile,p=a.id,dest=legal.has(p),hit=area.has(p),enemy=enemies.has(p);
   const hole=s.broken.includes(p),repair=hole&&mode==='repair'&&dest;
   if(hole&&!dest&&!hit)continue;
   const hostile=enemy&&(direct.has(p)||dest||harm.has(p)||lantern&&hit&&!aid.has(p));
   const pigment=aid.has(p)?silk:dest||hit?colours[mode]||hot:hostile?hot:objectives.has(p)?amber:stone;
   const danger=warning(p),hurt=harm.has(p)&&!enemy;
   const flags=+!!danger+2*dest+4*hostile+8*hit+16*hurt+32*repair+64*(hit&&area.size>1);
   const marks=[+(active?.at===p)+2*(p===to)+4*objectives.has(p),flags,danger,+path.includes(p)];
   const frontier=sides.map(q=>+(hit?!area.has(q):dest&&(!legal.has(q)||walking&&!a.links.includes(q))));
   grid.add(tile,sea,marks,pigment,frontier,hole&&!repair);
  }
  grid.commit();
  ribbon(route,tiles,path,sea);
 };
}
