import {group,clamp,smooth,sin} from '../../shrine/forge.mjs';
import {windowAt} from '../../lantern/phoenix-fire-brush.mjs';
import {makeHart} from './iney-model.mjs';
import {winterLight} from './iney-light.mjs';

export {makeHart};

const keys=['left','right'];
const part=(s,id)=>s.units.find(u=>u.id===id);
const hit=(e,id)=>e?.hits?.find(h=>h.id===id&&h.damage>=0);
const killing=h=>!!h&&(h.dead||h.hp===0);

// A clip is evaluated directly from its before-frame. The final attack
// supplies the recoil. The following victory clip carries the full fall,
// including a held bow after the last gold leaves have blown away.
function motion(s,e,t,home,target,still){
 const kind=e?.kind,entry=kind==='entrance',win=kind==='win';
 const spear=kind==='sweep'&&keys.includes(e.actor);
 const storm=kind==='decree'&&e.actor==='boss',breach=kind==='breach';
 const rage=breach&&e.heroic==='enrage',side=e?.actor==='left'?-1:1;
 const pulse=(a,b,c,d)=>windowAt(a,b,c,d,t);
 const gone=!part(s,'boss').hp&&!win;
 const loss=id=>{
  if(!part(s,id).hp)return 1;
  if(!killing(hit(e,id)))return 0;
  return still?1:smooth(.421,.899,t);
 };
 const reacted=['boss',...keys].some(id=>hit(e,id)?.damage>0);
 const left=loss('left'),right=loss('right');
 const cracking=left>0&&left<1||right>0&&right<1;
 const angry=s.phase>=2?1:rage?smooth(.111,.438,t):0;
 if(still||gone)return {still:true,left,right,fall:gone||win?1:0,glow:angry*.51};
 const hitBack=reacted?pulse(.402,.494,.542,.79):0;
 const wind=spear||storm?pulse(.015,.208,.246,.458):0;
 const cast=spear||storm?pulse(.222,.422,.621,.939):0;
 const arch=entry?pulse(.205,.346,.404,.601):breach?pulse(.061,.227,.364,.589):
  win?pulse(.004,.164,.19,.417):0;
 const stamp=entry?pulse(.435,.593,.649,.914):breach?pulse(.421,.623,.648,.952):0;
 const fall=win?smooth(.238,.864,t):0;
 const glance=clamp(Math.atan2(target[0]-home[0],Math.max(1,target[2]-home[2])),-1.13,1.13);
 return {
  left,right,fall,hit:hitBack,
  turn:entry?-.59*(1-smooth(.047,.45,t)):hitBack*.49*(hit(e,'right')?1:-1)
   +(storm?glance*1.56:0)*(cast+wind*.44),
  step:entry?.687*pulse(.042,.162,.18,.346)-.284*pulse(.285,.415,.453,.548)
   :spear?side*(.481*wind-.326*pulse(.548,.656,.719,.917)):0,
  sweep:spear?side*(.377*wind-.674*pulse(.202,.467,.552,.83)+.133*pulse(.659,.86,.873,.981)):0,
  bow:entry?.994*(1-smooth(.039,.345,t))+.405*stamp
   :spear?.651*cast:storm?.88*cast:breach?.424*stamp:win?.098*pulse(.322,.585,.695,.863):0,
  rearUp:arch*(win?.568:.924)+wind*(storm?.931:.378),
  cry:storm||spear?(storm?1:.586)*pulse(.135,.34,.614,.88)
   :(entry||breach?pulse(.217,.375,.569,.732):win?pulse(.018,.19,.319,.526):0),
  shiver:hitBack*sin(t*53)+(cracking?.28*sin(t*37):0)
   +(stamp+arch)*.353*sin(33*t),
  glow:(1-fall)*clamp(.414*angry+.654*(wind+cast)+arch+stamp*.572+hitBack*.38)
 };
}

export function makeLord(art,b){
 const model=makeHart(art.solids,art.paint);
 const field=group(art.hidden);
 field.name='Iney · hush of snow';
 const light=winterLight(field,model,b);
 const home=b.point(b.spawn.boss);
 model.root.position.set(...home);
 model.pose(0);
 let disposed=false;
 function update(s,e,t=1,time=0,reduce=false,view={yaw:0,pitch:.42,span:16}){
  if(disposed)return;
  if(!e&&Number.isFinite(view.entrance)){
   t=view.entrance;e={kind:'entrance'};
  }
  const clock=reduce?2.47:time;
  const target=e?.to?b.point(e.to)??home:home;
  const pose=motion(s,e,t,home,target,reduce);
  model.pose(clock,pose);
  light(s,e,t,clock,view,pose);
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  field.removeFromParent();
  field.traverse(n=>{n.geometry?.dispose();n.material?.dispose()});
  model.dispose();
 }
 return {root:model.root,anchor:model.anchor,update,dispose};
}
