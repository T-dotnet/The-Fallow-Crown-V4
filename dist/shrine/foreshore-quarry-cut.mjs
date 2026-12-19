// Orthographic architectural section. A rotating map can put a district,
// the bronze tube or the statue itself between the viewer and the player.
// Use small upright proxy cylinders, measured at the quarry benches, to
// decide which of those connected assemblies must move out of the way.
// Only cut in the map view. The whole sculpture stays in the close orbit.
import {sin,cos,sub,spin} from './forge.mjs';

export function section(board,base,statue,ward,call){
 // Bench centres and height above the waterline in the angel's frame.
 const parts=[
  [statue,[[0,1.35,3.36,8.739],[-4.8,2.88,1.92,6.771],[7,2.026,2.65,6.82],
   [-6.91,-2.413,3.664,7.77],[6.91,-2.413,3.664,7.77]]],
  [call.stand,[[-6.11,4.474,1.016,5.675],[-8.688,3.183,1.325,5.166]]],
  [ward[1].mesh,[[-2.702,2.944,1.588,5.645],[-4.968,2.48,1.327,4.476]]],
  [ward[2].mesh,[[-9.73,2.573,2.748,6.956]]],
  [ward[3].mesh,[[11.378,.731,3.115,8.763]]],
  [ward[4].mesh,[[9.441,6.632,3.611,6.162],[9.414,9.608,2.311,4.462]]],
  [ward[5].mesh,[[7.956,13.129,1.875,3.297],[6.314,15.556,1.675,2.556]]]
 ];
 const origin=base.position.toArray();
 const cells=board.cells.map(({p})=>spin(sub(p,origin),-base.rotation.y));
 return view=>{
  const a=view.yaw-base.rotation.y,c=cos(a),s=sin(a);
  const tilt=Math.tan(view.pitch);
  const close=view.look&&Math.hypot(...sub(view.look,board.bossFocus))<2.657;
  const orbit=!close&&c<.945&&(view.span>15.1||view.pitch>.427);
  function covers([x,z,r,h]){
   for(const p of cells){
    const dx=x-p[0],dz=z-p[2];
    const along=s*dx+c*dz;
    if(along<.114)continue;
    const across=c*dx-s*dz;
    if(Math.abs(across)>r)continue;
    const depth=along-Math.sqrt(Math.max(0,r*r-across*across));
    if(p[1]+.067+tilt*Math.max(.061,depth)<h)return true;
   }
   return false;
  }
  for(const [mesh,shape] of parts)mesh.visible=!orbit||!shape.some(covers);
 };
}
