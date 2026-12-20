import {Vector3} from '../../shrine/vendor/three.module.min.js';
import {group,PI,sin,atan2,clamp,smooth,zero} from '../../shrine/forge.mjs';
import {face} from './kamen-face.mjs';
import {body,heart} from './kamen-body.mjs';
import {arm} from './kamen-arms.mjs';

// Origin is the King's G3 plinth, not the sea bed. Local +Z faces the
// company. Only the inner rig is animated; the caller owns the root
// transform in every pose, including when sharing a close-up or a summon.
export function makeKamen(art,parent=art.actors){
 const root=group(parent),rig=group(root),spine=group(rig);
 root.name='Kamen · The Cairn King';
 const stone=body(spine,art.paint);
 const head=face(spine,art.paint);
 const left=arm(rig,art.paint,-1),right=arm(rig,art.paint,1);
 const anchors={
  boss:[stone.core,[0,0,.634]],heart:[stone.core,[0,0,.634]],
  head:[head.head,[0,.02,1.048]],lamp:[head.diadem,[0,.816,1.316]],
  eyeL:[head.head,[-.411,.094,1.071]],eyeR:[head.head,[.411,.094,1.071]],
  kilnL:[spine,[-2.288,3.349,0]],kilnR:[spine,[2.288,3.349,0]],
  left:[left.hand],right:[right.hand],hammer:[right.hand,right.point],fist:[left.hand,left.point],
  hammerHead:[right.hand,[0,1.562,0]],leftStump:[left.limb,[0,1.939,0]],rightStump:[right.limb,[0,1.939,0]],
  leftWrist:[left.br,[0,2.025,0]],rightWrist:[right.br,[0,2.025,0]],
  crown:[head.diadem,[0,2.421,0]],sun:[head.haloRoot]
 };
 function anchor(id){
  const [node,offset=zero]=anchors[id]||anchors.boss;
  return node.localToWorld(new Vector3(...offset)).toArray();
 }
 // All progress values are absolute, so scrubbing a replay and entering
 // an existing save produce the same pose as watching from the beginning.
 function pose(time=0,options={}){
  const {reduce=false,actor='boss',target=[0,0,4],phase=0}=options;
  const enter=reduce?1:clamp(options.enter??1),attack=reduce?0:clamp(options.attack??0);
  const fall=clamp(options.fall??0),section=clamp(options.section??0);
  const hit=reduce?0:clamp(options.hit??0);
  const opening=clamp(options.open??(phase>=1?1:0));
  const open=reduce?(opening>.5?1:0):opening;
  const clock=reduce?0:time,breath=reduce?0:sin(clock*(phase===2?2.549:1.757));
  const stagger=reduce?0:clamp(options.stagger??0);
  const emergence=smooth(-.087,.58,enter);
  const arrive=1-emergence;
  const settle=sin(PI*smooth(.483,.717,enter));
  const bow=smooth(.074,.608,fall);
  const sink=smooth(.279,1,fall);
  const finish=smooth(.522,.984,fall);
  const pitch=actor==='boss'?1:.647;
  const hand=actor==='left'?-1:actor==='right'?1:0;
  const lift=smooth(.018,.296,attack)*(1-smooth(.291,.46,attack));
  const impact=smooth(.303,.46,attack)*(1-smooth(.531,.968,attack));
  const roar=clamp(.601*settle+.152*hit+.633*stagger+pitch*(.769*lift+.356*impact)+bow);
  const facing=clamp(atan2(target[0],target[2]+2.418),-.758,.758);
  const look=sin(PI*smooth(0,.993,attack));
  const chin=reduce?0:.053*sin(clock*1.173);
  rig.visible=enter>.038&&fall<.998;
  rig.position.set(0,-10.176*arrive+.197*settle-10.633*sink,-1.816*arrive-2.836*finish);
  spine.position.set(hand*(-.123*lift+.191*impact),.052*breath+.156*lift-.252*impact-.316*bow-5.213*section,
    -1.237-.492*section-.182*lift+.417*impact-.123*hit);
  spine.rotation.set(.419*arrive-.135*lift+.19*impact-.142*hit-.207*stagger-.142*bow-.762*finish,
   -.136*hand*lift+.147*hand*impact+.025*chin-.136*bow,hand*(.121*lift-.088*impact)+.021*breath-.111*bow,'YXZ');
  head.head.position.y=4.157+.031*breath-.096*impact;
  head.head.rotation.set(.064+.034*breath+.138*impact-.197*lift-.155*hit-.066*settle+.46*arrive-.164*stagger+.324*bow,
   chin+look*facing-.19*bow,.021*breath-.084*hand*lift-.07*stagger-.149*bow,'YXZ');
  head.gaze.scale.y=.931+.1*breath+.181*roar;
  head.gaze.position.y=.095*(1-head.gaze.scale.y);
  head.jaw.position.y=-.021-.072*roar;
  head.jaw.rotation.x=.066*roar;
  const castOff=smooth(.191,.741,fall);
  head.diadem.position.set(1.861*castOff,1.811*sin(PI*castOff)-1.768*castOff,.879*castOff);
  head.diadem.rotation.set(.748*castOff,.829*castOff,-1.664*castOff);
  head.haloRoot.rotation.x=-.237+.084*lift-.453*arrive-.768*bow;
  head.haloRoot.position.y=4.528-.054*breath+.226*open-.47*sink;
  head.ring.rotation.z=.022*clock+.473*arrive+.231*open+.403*stagger+1.052*bow;
  head.wheel.rotation.z=-.064*clock-.609*arrive-.503*open-.274*stagger-1.727*bow;
  head.haloRoot.scale.setScalar(1-.497*finish-.416*section);
  for(let i=0;i<2;i++){
   const s=i*2-1;
   head.pendants[i].rotation.set(-.164*lift+.346*impact+.171*bow,0,
    s*(.089*breath+.183*arrive+.174*lift+.109*stagger)+.263*hand*impact);
   const seal=stone.doors[i];
   seal.position.set(s*(.611*open+.211*stagger),heart[1]-.06*open,heart[2]-.107*open);
   seal.rotation.set(-.086*open,s*open*.739,s*(.092*open+.163*stagger));
  }
  stone.core.rotation.z=.049*clock+.413*open;
  const state={spine,enter,actor,attack,target,phase,fall,reduce,section,bearing:options.bearing??0};
  left.pose(clock,{...state,broken:clamp(options.leftBreak??(options.left<=0?1:0)),hurt:clamp(options.hurtLeft??0)});
  right.pose(clock,{...state,broken:clamp(options.rightBreak??(options.right<=0?1:0)),hurt:clamp(options.hurtRight??0)});
 }
 pose();
 let disposed=false;
 function dispose(){
  if(disposed)return;
  disposed=true;
  root.removeFromParent();
  root.traverse(node=>node.geometry?.dispose());
 }
 return {root,pose,anchor,dispose};
}
