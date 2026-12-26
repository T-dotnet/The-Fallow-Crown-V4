import {soldier} from '../../shrine/figures.mjs';
import {recruit,dress} from '../../varda/cast.mjs';
import {add,sub,spin,shift,clamp,sin,arc,smooth,lerp} from '../../shrine/forge.mjs';
import {paintBox,foil,gilt,flame,ice,sea,scarlet,jade,paper} from '../../v2/effects-paint.mjs';
import {pulse,place,sparks,ribbon,flight} from '../../v2/effects-strokes.mjs';
import {ward} from '../../v2/effects-trails.mjs';
import {actionID,heroID,subject,sample,seconds} from '../../v2/show/rehearsal.mjs';
import {composition,theatre,viewpoint} from './theatre.mjs';

// Keep the close view clear of distant targets and other battlefield
// effects. Gold leaf follows the actual sampled blade, nock or staff.
function accent(f,rig,id,p,yaw,t,action,{trail,order,origin,face}){
 const local=point=>add(p,spin(sub(point,origin),yaw-face));
 const root=shift(p,0,.009);
 if(action==='idle')return;
 if(action==='move'){
  // World-space contacts are transformed with the moving ground. The
  // footprint slips behind the runner as the pelvis passes that boot.
  for(const mark of rig.walk?.marks||[]){
   const age=(rig.walk.travel-mark.on)/.53;
   if(!mark.on||age<0||age>=1)continue;
   const sole=local([mark.x,mark.y+.014,mark.z]);
   f.ring(sole,.065+.156*age,.009,foil,.68*(1-age),18);
   f.glow(sole,.143,gilt,.24*(1-age),.051);
  }
  return;
 }
 if(action==='parry'){
  ward(f,id,rig,p,t,false,ice);
  return;
 }
 if(action==='dodge'){
  const alpha=pulse(t,.17,.367,.539,.749);
  if(alpha>0)for(let j=0;j<3;j++){
   const at=v=>arc(root,v*2.9+t*2+j*.64,.414+.033*j,.12+.193*j+v*.48);
   ribbon(f,at,ice,.61*alpha,.013,12);
  }
  return;
 }
 const body=add(p,spin([0,.868,.19],yaw));
 if(action==='hit'||action==='defeat'){
  const dead=action==='defeat',alpha=pulse(t,.42,.46,.49,.665);
  f.gleam(body,.28,foil,alpha,.42);
  sparks(f,body,t-.46,dead?gilt:scarlet,12,.736);
  if(dead){
   const fall=smooth(.708,.991,t);
   f.ring(root,.08+.61*fall,.015,foil,sin(Math.PI*fall)*.71);
   sparks(f,root,t-.749,gilt,13,.574,.25);
  }
  return;
 }
 const hue=({ember:flame,storm:ice,frost:ice,mend:sea,dressing:jade,oath:sea,hook:ice,rally:jade})[order]||foil;
 const energy=pulse(t,.123,.36,.489,.718);
 if(!energy)return;
 if(order==='bash'&&rig.guard){ward(f,id,rig,p,t,false,gilt);return}
 if(id==='ivo'){
  const launch=trail?.tip&&local(trail.tip);
  const tip=launch||place(rig.nocked,[0,0,.636],place(rig.sword,[0,0,0]));
  if(t<.345&&rig.nocked?.visible)f.gleam(tip,.128,hue,energy,.7);
  if(!launch)return;
  const u=clamp((t-.345)/.115),end=add(p,spin([0,.843,2.14],yaw));
  const at=v=>flight(launch,end,v,.16);
  const fade=1-smooth(.434,.524,t);
  ribbon(f,at,hue,fade,.024,12,Math.max(0,u-.69),u);
  const tipAt=at(u),tail=local(trail.tail);
  f.line(lerp(tail,at(u-.324),smooth(0,.35,u)),tipAt,.011,foil,fade,fade);
  f.gleam(tipAt,.151,hue,fade,.42);
  return;
 }
 const tip=place(rig.sword,[0,rig.sword.userData.tipY||.844,0]);
 if(trail?.points){
  const u=clamp((t-.21)/.035,0,trail.points.length-1);
  const sweep=i=>{
   const a=trail.points[Math.floor(i)],b=trail.points[Math.ceil(i)];
   return ['edge','heel'].map(key=>local(lerp(a[key],b[key],i%1)));
  };
  const strength=pulse(t,.249,.404,.475,.676);
  let [edge,heel]=sweep(Math.max(0,u-4));
  for(let i=1;i<=8;i++){
   const [b,c]=sweep(Math.max(0,u-4+i*.5)),a=strength*i/8;
   f.light.quad(edge,heel,c,b,hue,a*.117,a*.124);
   f.line(edge,b,.011,hue,a*.52,a*.83,.64);
   edge=b;heel=c;
  }
  f.gleam(tip,.134,hue,strength,.27);
  sparks(f,tip,t-.46,hue,10,.39,.19);
  return;
 }
 if(action==='strike'&&['mara','smith','guard','marshal','scout'].includes(id))return;
 const healing=order==='mend'||order==='dressing'||order==='rally';
 const focus=healing||id==='mara'||order==='oath'?place(rig.arms[1].hand,[0,.06,.044]):tip;
 f.glow(focus,.223,hue,energy*.56);
 f.gleam(focus,.116,paper,energy*.93,t);
 f.medallion(root,.431+.146*energy,hue,energy*.77,t*.951);
 for(let i=0;i<5;i++){
  const a=i*1.257+5*t,point=arc(root,a,.374+.096*sin(a),.067+1.12*((i*.419+t)%1));
  f.gleam(point,.036,hue,.83*energy,a);
 }
 sparks(f,focus,t-.43,hue,12,.61,.387);
}

export function createStage(art,profile){
 const rigs=Object.create(null),backdrop=theatre(art),fx=paintBox(art),{u}=art;
 u.sea.value=.032;
 u.night.value=.077;
 function prepare(hero){
  const h=subject(hero);
  if(!rigs[h.id]){
   rigs[h.id]=h.recruit?recruit(h.recruit,art):soldier('mara',art);
   if(h.id==='mara'&&profile){
    const {job,weapon,shield}=profile();
    dress(rigs.mara,art,{job,weapon,shield});
    rigs.mara.fitting={job,weapon,shield};
   }
   art.illumination?.dress(rigs[h.id]);
  }
  return rigs[h.id];
 }
 function frame(options={}){
  const {width=1280,height=720,turn=0,effects=true}=options;
  const hero=heroID(options.hero),all=hero==='all',action=actionID(options.action);
  const artID=all?undefined:options.artID,t=clamp(options.t??0);
  const plan=composition(all,width,height,options.party,options.roster),lamps=backdrop(plan);
  const view=viewpoint(plan,width,height,{...options,hero,action});
  const time=seconds(hero,action,artID)*t;
  u.focus.value=all?.228:.473;
  u.hit.value=0;
  u.energy.value.set(.31,.185,.046);
  u.spell.value.set(-1.11,2.98,.44);
  fx.begin(view);
  for(const [i,p] of lamps.entries()){
   const flicker=1+.096*sin(i*3.476+time*5);
   fx.glow(p,.123*flicker,gilt,.387,.179);
   fx.glow(p,.037,foil,.66,.058*flicker);
  }
  for(const rig of Object.values(rigs))rig.root.visible=false;
  for(const {id,p} of plan.stations){
   if(id.startsWith('open'))continue;
   const who=all?id:hero,rig=prepare(who);
   rig.root.visible=true;
   // Sample at the original board scale, then move the entire performance
   // onto a plinth. This keeps the IK, foot contacts and weapon trace in
   // the same frame whether the viewer turns around or seeks backwards.
   if(all&&who===options.selected){
    const mark=shift(p,0,.015)
    fx.ring(mark,.78,.044,gilt,.97,64)
    fx.ring(mark,.71,.021,foil,.95,64)
   }else if(all&&who===options.hover)fx.ring(shift(p,0,.01),.76,.032,foil,.94,64)
   const take=sample(rig,who,action,t,u,artID,options.clockFor?.(who));
   const yaw=(options.turns?.[who]??turn)+(all?.26:.487);
   rig.root.position.set(...p);
   rig.root.rotation.y=yaw;
   if(effects)accent(fx,rig,who,p,yaw,t,action,take);
  }
  art.illumination?.highlight(rigs[all?options.selected:hero]);
  fx.finish();
  return {...view,time};
 }
 function refit(){
  if(!rigs.mara)return;
  const {job,weapon,shield}=rigs.mara.fitting;
  const p=profile();
  if(p.job===job&&p.weapon===weapon&&p.shield===shield)return;
  rigs.mara.root.removeFromParent();
  rigs.mara.root.traverse(m=>{if(m.isMesh)m.geometry.dispose()});
  delete rigs.mara;
  prepare('mara');
 }
 return {frame,rigs,prepare,refit,fx};
}
