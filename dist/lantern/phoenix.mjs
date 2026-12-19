import {Vector3} from '../shrine/vendor/three.module.min.js';
import {group,TAU,sin,cos} from '../shrine/forge.mjs';
import {head} from './phoenix-head.mjs';
import {body} from './phoenix-body.mjs';
import {wings} from './phoenix-wings.mjs';
import {feet} from './phoenix-feet.mjs';

// Articulated in tile units. Parent motion (translation, banking, heading
// and dive angle) belongs to the encounter. Only the anatomy moves here.
export function makePhoenix(art){
 const root=group(art.solids);root.name='Phoenix';
 const chest=group(root);chest.name='Keel';
 const mask=head(chest,art.paint);
 const train=body(chest,mask.neck,art.paint),span=wings(root,art.paint),grip=feet(root,art.paint);
 const shoulder=new Vector3();
 function pose(time,{flight=0,spread=0,dive=0,hit=0,fall=0,cry=0,phase=0,brokenLeft=false,brokenRight=false,beat=1}={}){
  const cycle=TAU*time/1.32;
  const state={flight,spread,dive,hit,fall,cry,phase,brokenLeft,brokenRight,beat,cycle};
  const breath=.029*sin(time*1.628);
  const pulse=beat*flight*(1-dive);
  const pitch=.731*flight+.101*dive-.074*cry-.119*hit+.509*fall-.037*pulse*cos(cycle);
  chest.position.set(0,1.878+breath+.067*pulse*sin(cycle-.96)-.08*hit-.594*fall,-.04-.103*hit+.209*fall);
  chest.rotation.x=pitch;
  shoulder.set(.571,.467,.036).applyQuaternion(chest.quaternion).add(chest.position);
  mask.move(time,state,pitch);
  train(time,state,pitch);
  span(shoulder,time,state);
  grip(time,state);
 }
 pose(0);
 return {root,pose};
}
