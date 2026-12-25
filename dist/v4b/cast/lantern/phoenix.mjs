// The firebird. Joints and timing answer to the game's own encounter; the
// figure is redrawn: a lean keel tipped forward, a long curved neck with a
// small falcon head, wings displayed as on an icon, and a sweeping train.
import {Vector3} from '../../../shrine/vendor/three.module.min.js';
import {Forge,group,TAU,sin,cos,GLOW} from '../../../shrine/forge.mjs';
import {head} from '../../../lantern/phoenix-head.mjs';
import {feet} from '../../../lantern/phoenix-feet.mjs';
import {mantle,fire,sun,night,sides} from '../../../lantern/phoenix-gold.mjs';
import {plume} from './phoenix-plume.mjs';
import {body} from './phoenix-body.mjs';
import {wings} from './phoenix-wings.mjs';

// Long lancets lie back from the brow, the middle one longest. Nothing stands
// up from the skull like a comb.
function crest(m){
 for(let i=-4;i<=4;i++){
  const k=Math.abs(i),s=Math.sign(i);
  const a=[i*.052,.02-.012*k,.10-.05*k],b=[s*(.10+.20*k),.86-.20*k,-2.75+.36*k];
  plume(m,a,b,.105-.008*k,[s*.22,.80,.55],{...(k%2?fire:k===4?night:mantle),detail:2,eye:k===0||k===2,shaft:true,seed:i+9,
   bend:[s*.10,.40-.06*k,0],twist:i*.05});
  if(k<4)plume(m,[a[0],a[1]+.04,a[2]+.05],[b[0]*.62,b[1]*.62+.16,b[2]*.56],.060,[s*.2,.78,.58],{...sun,shaft:'fff3b5',detail:1,mat:GLOW,bend:[0,.20-.03*k,.02],seed:i+20});
 }
 for(const s of sides)for(let i=0;i<4;i++)plume(m,[s*(.10+.05*i),-.02-.04*i,.10-.06*i],[s*(.30+.13*i),.26-.13*i,-1.05-.10*i],.066,[s*.6,.6,.5],{...(i%2?night:fire),detail:1,shaft:true,seed:i,bend:[s*.06,.10,0]});
}
export function makePhoenix(art){
 const root=group(art.solids);root.name='Phoenix';
 const chest=group(root);chest.name='Keel';
 const mask=head(chest,art.paint);
 mask.neck.position.set(0,.70,.16);mask.skull.position.set(0,1.72,.40);mask.skull.scale.set(.62,.66,.68);
 const crown=mask.skull.getObjectByName('Flame diadem'),m=new Forge();crest(m);
 crown.geometry.dispose();crown.geometry=m.geometry();
 const halo=mask.skull.getObjectByName('Sun wheel'),old=halo.geometry;halo.geometry=old.clone().scale(1.62,1.62,1.3);old.dispose();
 const train=body(chest,mask.neck,art.paint),span=wings(root,art.paint),before=root.children.length,grip=feet(root,art.paint);
 // Thigh, shin, foot and talons, in that order: a bundled copy of the game
 // renames the builders these parts take their names from.
 const legs=root.children.slice(before).map(pivot=>pivot.children);
 for(const leg of legs){leg[1].scale.x=leg[1].scale.z=.80;leg[2].scale.setScalar(.88)}
 const shoulder=new Vector3();
 function pose(time,{flight=0,spread=0,dive=0,hit=0,fall=0,cry=0,phase=0,brokenLeft=false,brokenRight=false,beat=1}={}){
  const cycle=TAU*time/1.32;
  const state={flight,spread,dive,hit,fall,cry,phase,brokenLeft,brokenRight,beat,cycle};
  const breath=.026*sin(time*1.628),pulse=beat*flight*(1-dive);
  // Standing, she leans like a falcon about to leave the wrist.
  const pitch=.46*(1-flight)+.80*flight+.101*dive-.17*cry-.119*hit+.40*fall-.037*pulse*cos(cycle);
  chest.position.set(0,2.02+breath+.067*pulse*sin(cycle-.96)-.08*hit-.66*fall+.06*cry,.02-.103*hit+.209*fall);
  chest.rotation.x=pitch;
  shoulder.set(.47,.50,-.10).applyQuaternion(chest.quaternion).add(chest.position);
  mask.move(time,state,pitch);
  // The neck rises out of the lean and draws back before it strikes.
  const up=(1-flight)*(1-fall);
  mask.neck.rotation.x-=up*(.40+.12*cry);mask.skull.rotation.x+=up*(.34+.10*cry);
  train(time,state,pitch);
  span(shoulder,time,state);
  grip(time,state);
  for(const [thigh,shin,foot,talons] of legs){
   for(const n of [thigh,shin,foot,talons])n.position.x*=.74;
   thigh.scale.x*=.64;thigh.scale.z*=.66;talons.scale.y=talons.scale.z=.88;talons.scale.x*=.88;
  }
 }
 pose(0);
 return {root,pose};
}
