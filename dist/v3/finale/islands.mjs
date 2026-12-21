// The new scenery is mounted by the tactics view only. It never adds
// cells, hit targets, orders or listeners to the campaign.
import {Box3,Vector3} from '../../shrine/vendor/three.module.min.js';
import {Forge,group,rng,sin,cos,zero} from '../../shrine/forge.mjs';
import {fitPanels} from '../../varda/land-finish.mjs';
import {chaseSky} from './sky.mjs';

const workshops={
 quarry:()=>import('./works.mjs'),rimeway:()=>import('./works.mjs'),stormlift:()=>import('./works.mjs'),
 firebird:()=>import('./lanterns.mjs'),kiln:()=>import('./villages.mjs'),mooring:()=>import('./villages.mjs'),
 rampart:()=>import('./river.mjs'),seedvault:()=>import('./river.mjs'),daybreak:()=>import('./river.mjs')
};

// A single box around a sloping roof and jetty hides the entire district
// when the jetty projects under a playable square. Keep a coarse rejection
// box, then test only occupied columns of relief in world coordinates.
function envelope(mount,margin,fixed){
 const result=new Box3(),columns=new Map(),vertices=[new Vector3(),new Vector3(),new Vector3()];
 const edge=.636,corner=new Vector3(),other=new Vector3();
 mount.traverse(node=>{
  if(!node.isMesh)return;
  const attr=node.geometry.attributes.position,skin=node===fixed ? .045 : margin;
  for(let i=0;i<attr.count;i+=3){
   for(let j=0;j<3;j++)vertices[j].fromBufferAttribute(attr,i+j).applyMatrix4(node.matrixWorld);
   const [a,b,c]=vertices;
   corner.copy(a).min(b).min(c).addScalar(-skin);other.copy(a).max(b).max(c).addScalar(skin);
   const x0=corner.x,z0=corner.z,x1=other.x,z1=other.z;
   result.expandByPoint(corner);result.expandByPoint(other);
   for(let x=Math.floor(x0/edge);x<=Math.floor(x1/edge);x++)for(let z=Math.floor(z0/edge);z<=Math.floor(z1/edge);z++){
    const key=x*4096+z;
    let box=columns.get(key);
    if(!box){box=new Box3();columns.set(key,box)}
    corner.x=Math.max(x0,x*edge);corner.z=Math.max(z0,z*edge);
    other.x=Math.min(x1,(x+1)*edge);other.z=Math.min(z1,(z+1)*edge);
    box.expandByPoint(corner);box.expandByPoint(other);
   }
  }
 });
 return {coarse:result,relief:[...columns.values()]};
}

// Sweep the full width of a boot and its tile toward the orthographic
// camera. Only a foreground crossing counts. A low hull can pass under
// the sightline while the mast of another boat may need to disappear.
function obstructs({coarse,relief},targets,view){
 const dx=sin(view.yaw),dz=cos(view.yaw),rise=Math.tan(view.pitch);
 function crosses({min:a,max:b},x,y,z,r,h){
  if(y>=b.y)return false;
  let near=.015,far=Infinity;
  if(Math.abs(dx)<1e-6){
   if(x<a.x-r||x>b.x+r)return false;
  }else{
   const i=(a.x-x-r)/dx,j=(b.x-x+r)/dx;
   near=Math.max(near,Math.min(i,j));far=Math.min(far,Math.max(i,j));
  }
  if(Math.abs(dz)<1e-6){
   if(z<a.z-r||z>b.z+r)return false;
  }else{
   const i=(a.z-z-r)/dz,j=(b.z-z+r)/dz;
   near=Math.max(near,Math.min(i,j));far=Math.min(far,Math.max(i,j));
  }
  return near<=far&&y+near*rise<b.y&&y+h+far*rise>a.y;
 }
 function blocked(x,y,z,r,h){
  if(!crosses(coarse,x,y,z,r,h))return false;
  for(const column of relief)if(crosses(column,x,y,z,r,h))return true;
  return false;
 }
 if(view.span<7&&blocked(...view.look,.78,1.81))return true;
 for(const {x,y,z,reach} of targets)if(blocked(x,y,z,.446,reach))return true;
 return false;
}

export async function makeIslands(art,board){
 // The miniature trays end at the last built quay. Only the quarry uses
 // the nearer shore workshop, which also fits its drain and marble raft.
 if(art.diorama&&board.id!=='quarry')return null;
 const {id}=board,build=(await workshops[id]())[id];
 const root=group(art.solids),parts=[];
 root.name='Varda · '+id+' · outer shore';
 const targets=board.cells.map(({x,y,z})=>({x,y,z,reach:2.08}));
 // Spawn positions, not tile material, identify the three-part bosses.
 // Reserve the entire span of the plumage or gilded machinery, including
 // the space over empty neighbouring tiles occupied by the moving arms.
 if(board.spawn.boss){
  const [centre,y,z]=board.point(board.spawn.boss),bird=id==='firebird';
  const width=bird?6:2.4,reach=bird?10.3:id==='daybreak'?7.4:5.1;
  for(let i=-8;i<=8;i++){
   targets.push({x:centre+i*width/8,y:y+(bird&&Math.abs(i)>2?1.26:0),z,reach});
  }
 }
 const r=rng([...id].reduce((n,c)=>n*31+c.charCodeAt(0),4975)>>>0);
 function site(name,at,yaw,build,padding=.055){
  const mount=group(root,at),m=new Forge(),ticks=[];
  mount.name=name;mount.rotation.y=yaw;
  function moving(name,at,draw,parent=mount){
   const f=new Forge();draw(f);
   const mesh=f.bake(parent,art.paint,at);mesh.name=name;return mesh;
  }
  build({m,mount,moving,tick:fn=>ticks.push(fn)});
  const fixed=mount.children.length>0,base=m.pos.length?m.bake(mount,art.paint,zero):null;
  if(base)base.name=name+' · masonry';
  mount.updateWorldMatrix(true,true);
  // One bound for the entire sweep of connected parts, so a hidden
  // wheel cannot leave a row of unsupported buckets hanging in the air.
  const bounds=envelope(mount,padding,fixed?base:null);
  parts.push({mount,ticks,bounds});
 }
 build({site,r,board,diorama:art.diorama});
 fitPanels(root,art.paint);
 let stamp,sky;
 function update(t,state,view,reduce=false,clip=null,visible=true){
  // The land and miniatures load concurrently. By first draw the
  // weather dome has been mounted and its uniforms belong to this page.
  sky??=chaseSky(art.hidden);
  sky.value=Number(visible&&!art.illumination);
  root.visible=visible;
  if(!visible)return;
  const key=[view.yaw,view.pitch,view.span<7,...(view.span<7?view.look:[])].join('/');
  for(const {mount,ticks,bounds} of parts){
   if(stamp!==key)mount.visible=!obstructs(bounds,targets,view);
   if(mount.visible)for(const tick of ticks)tick(reduce?2.47:t,state,reduce?null:clip,reduce);
  }
  stamp=key;
 }
 return {root,update};
}
