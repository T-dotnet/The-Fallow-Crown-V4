import {source} from './sanctuary-source.mjs';
import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,group,cos,sin,PI} from '../shrine/forge.mjs';
import {westWall,iconHouse,iconPainting,greatBell,clapper,beam} from './sanctuary-vaults.mjs';
import {rowan} from './sanctuary-rowan.mjs';
import {rightBank,rowanBank,cairns} from './sanctuary-flanks.mjs';
import {banner,candles,chain} from './sanctuary-votives.mjs';

export function build(art){
 const rear=group(art.solids,[0,0,-6.18]);
 rear.name='Gallery of the Morning Office';
 westWall().bake(rear,art.paint);
 const water=source(art,rear);
 const anvil=[0,3.876,0];
 beam().bake(rear,art.paint,anvil);
 const shell=greatBell().bake(rear,art.paint,anvil);
 const tongue=clapper().bake(shell,art.paint,[0,-.413,0]);
 const rig=new Forge();
 for(const sign of [-1,1]){
  chain(rig,[sign*.92,3.841,.08],[sign*1.553,2.38,.14],15,.328,.017);
  chain(rig,[sign*1.54,2.38,.14],[sign*1.54,1.34,.134],10,.018,.014);
 }
 rig.bake(rear,art.paint);
 banner(art,rear,[-4.205,3.27,.334],.677,1.705);
 banner(art,rear,[4.224,3.261,.338],.666,1.774);
 const lanterns=candles(art,rear,[
  [[-4.204,1.24,.461],5],[[-1.522,1.24,.49],6],[[1.54,1.24,.524],4],[[4.22,1.24,.441],5]
 ],607);
 const shrine=group(art.solids,[7.395,0,-2.445]);
 shrine.name='Vesna of the Last Ferry';
 shrine.rotation.y=-.699;
 iconHouse().bake(shrine,art.paint);
 const panel=iconPainting().bake(shrine,art.paint);
 const east=rightBank().bake(art.solids,art.paint);
 const votives=candles(art,shrine,[
  [[-1.339,.619,.571],6],[[-.477,.619,.169],4],[[.508,.619,.121],3],[[1.292,.619,.541],7]
 ],455);
 const tree=rowan().bake(art.solids,art.paint,[-7.53,.237,-1.066]);
 tree.rotation.z=.136;tree.scale.set(1.122,1.14,1);
 tree.name='The windward rowan';
 const root=group(art.solids);
 rowanBank().bake(root,art.paint);
 const niche=candles(art,root,[[[-7.246,.561,.898],7],[[-7.139,.566,1.112],4]],197);
 const rocks=cairns(1).bake(art.solids,art.paint);
 const wreck=cairns(-1).bake(art.solids,art.paint);
 // The shrine and both shields share one texture allocation on phones.
 if(typeof document!=='undefined')art.queenIcon??=new T.TextureLoader()
  .loadAsync(new URL('./queen.webp',import.meta.url).href);
 const ready=art.queenIcon?art.queenIcon.then(texture=>{
   texture.anisotropy=4;
   // At the altar this icon replaces the campaign painting on this panel only.
   // Shared scene uniforms must track the same sunlight and mirror pass.
   panel.material=new T.ShaderMaterial({
    side:T.DoubleSide,vertexShader:art.paint.vertexShader,fragmentShader:art.paint.fragmentShader,
    uniforms:{...art.paint.uniforms,queenMap:{value:texture}}
   });
  }).catch(()=>{}):Promise.resolve();
 function tick(time,view,reduce,state,clip){
  const yaw=view.yaw;
  const ring=clip?.event?.kind==='ring'?clip.progress:0;
  water.visible=rear.visible=lanterns.visible=cos(yaw)>-.04;
  tree.visible=sin(yaw)>-.16&&cos(yaw)>-.865;
  root.visible=niche.visible=sin(yaw)>-.249&&cos(yaw)>-.85;
  shrine.visible=east.visible=votives.visible=cos(yaw+.78)>-.16;
  rocks.visible=sin(yaw)<.34;
  wreck.visible=sin(yaw)>-.314;
  const hand=clip?.event?.to==='J4'?-1:1;
  const envelope=reduce?0:hand*sin(PI*ring);
  const rest=reduce?0:.012*sin(time*.8);
  shell.rotation.z=rest+.39*envelope*sin(2*PI*ring);
  // Lag behind the yoke until the striker meets the inside of the lip.
  const pendulum=-.71*envelope*sin(2*PI*ring-.323);
  tongue.rotation.z=reduce?0:-rest+Math.max(-.515,Math.min(.515,pendulum));
 }
 return {tick,ready,rear,shrine,shell,tongue,tree};
}
