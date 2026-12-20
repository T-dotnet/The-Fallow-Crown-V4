import {cadence,sampleAction,battleSeconds} from './timing.mjs';
import {nextOrder,quickAttack} from './relay.mjs';
import {selfRite,rites} from './callings.mjs';
import {densityChanges,qualityMode} from './resolution.mjs';
import {demo,demoReturn} from './edition.mjs';
import {recordDiscovery} from './diary-progress.mjs';
import {lockZoom,aimBadge,previewStep,packLabels,holdMillis,holdMotion,frameBudget} from './touch.mjs';
import {draggingTogether,frameActor,pinchZoom} from './zoom.mjs';
import {arrowTarget,bindOrderPresses,cameraFrame,captionPick,turnRate,wheelStep} from './controls.mjs';
import {reversal} from './reversal.mjs';
import {createVault,freshBook,chapter,prefKey,autoKey,hubUrl,hubTrail} from './vault.mjs';
import {purseVictory,supplies,candidates} from './provisions.mjs';
import {allyAt} from './battle-party.mjs';
import {createChapel} from './chapel.mjs';
import {equip,train,reward,unlocked,jobs,job,rank,artIds,battleArt,bossCalls,allGear as equipment,available} from './jobs.mjs';
import {makeStage} from './theatre.mjs';
import {step as arrivalStep} from './arrival.mjs';
import {createHUD,partIcon} from './hud.mjs';
import {createChambers} from './chambers.mjs';
import {createAudio} from './audio.mjs';
import {icon} from './icons.mjs';
import {dossier} from './dossier.mjs';
import {makeGlance} from './glance.mjs';
import {resetView,headings,direction,people,timeFor,axes,walk,casting,floorAt,tide,place,tacticalHandoff} from './director.mjs';
import {cell,field,goal,point,bell,road,mapId,thresher,winter} from './board.mjs';
import {clamp,sin,cos,smooth,shift,add,mul,PI,dot,sub} from './forge.mjs';
import {start,restore,configure,weather,targets,preview,issue,describe,foeAt,threat,sealed,objective,objectiveTiles,actionLabel} from './encounter.mjs';

const $=s=>document.querySelector(s);
const activity=[...candidates.flatMap(({id})=>['move-'+id,'art-'+id]),...supplies.map(v=>'use-'+v.id),...artIds,'move','jump','strike','bash','lightning','ember','frost','lantern','parry','counter','dodge','beacon'];
const map=mapId;
const isPart=id=>bell&&['hammer','halo','censer','heart'].includes(id);
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const labels={harvest:'Gilded Thresher',vesna:'Vesna’s Reprieve',slam:'Stonefall',incense:'Burning Incense',toll:'Drowned Toll',judgment:'Last Judgment',ruin:'The last bell',rally:'Rally',sunburst:'Sunburst',lunge:'Lunge',tempest:'Tempest',sanctuary:'Sanctuary',renew:'Renewal',move:'Advance',jump:'Leap',strike:'Sword strike',bash:'Shield bash',lightning:'Lightning',ember:'Ember',frost:'Frost',
 lantern:'Lantern',parry:'Parry',counter:'Counter',dodge:'Dodge',beacon:'Amber beacon','enemy-move':'Advance',spear:'Spear thrust',charge:'Charge',
 arrow:'Venom arrow',poison:'Venom',burn:'Burning',weather:'The tide turns',guard:'Guard'};
if(thresher)Object.assign(labels,{slam:'Reaping Hook',incense:'Chaff Fire',toll:'Winnowing Wind',judgment:'Last Measure',ruin:'The broken axle'});
const partyIcon={smith:'bash',scout:'spear',archer:'arrow',guard:'guard',healer:'health',mage:'frost',mara:'crown',extra:'arrow',mire:'spear',thorn:'charge'};
const inspectName={...Object.fromEntries(candidates.map(a=>[a.id,a.title])),hammer:'The iron hand',censer:'Vessel of fire',halo:'The bell crown',heart:'The last seal',mara:'The exiled heir',mire:'Guardian of the ford',extra:'Keeper of the ridge',thorn:'Beast of the fen'};
if(road)Object.assign(inspectName,{mire:'Patrol leader',extra:'Ranged patrol',thorn:'Charging beast'});
if(thresher)Object.assign(inspectName,{hammer:'The reaping sickle',censer:'The furnace',halo:'The winnowing fan',heart:'The sealed drive'});
const btn=(key,name,symbol,aria=name)=>'<button class="glass" data-inspect="'+key+'" aria-label="'+aria+'">'+icon(symbol)+name+'</button>';
const position=(node,x,y)=>{node.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)'};

export async function mount(){
 const canvas=$('#shrine'),intro=$('#veil'),pins=$('#pins'),card=$('#inspection'),movie=$('#cinematic'),beat=$('#beat');
 const qs=new URLSearchParams(demo?'':location.search);
 const inHub=qs.get('panel')==='jobs'&&['title','map','town','tavern','market','contracts'].includes(qs.get('back'));
 if(!inHub&&(bell||road)){
  const name=chapter(map).title;
  if(winter)document.body.classList.add('winter');
  document.title='The Fallow Crown · '+name;
  $('#veil h1').textContent=name;
  $('#battle').setAttribute('aria-label',document.title);
  canvas.setAttribute('aria-label',name+'. Drag to turn, pinch to zoom, or choose a destination in Targets.');
 }
 const opening=!demo&&!inHub;
 const progress=k=>{
  if(opening)return arrivalStep(intro,k>=1?'ready':k>=.9?'effects':k>.7?'cast':'paint');
  $('#progress div').style.width=k*100+'%';
  $('#loading').textContent=k>.7?'Kindling the lamps':inHub?'Preparing the fitting room…':k>.34?'Gathering the company':chapter(map).location;
 };
 const audio=createAudio(),hud=createHUD($('#hud'),send),dialog=createChambers(send);
 if(opening){
  intro.dataset.reduce=String(read(prefKey)?.reduce===true);
  arrivalStep(intro,'hud');
 }
 const chapel=createChapel(send,inHub?qs.get('from')||map:undefined);
 const glance=makeGlance($('#battle'),hud,inspect);
 function readFighter(id){
  const actor=people(vm.s).find(unit=>unit.id===id);
  if(!actor||vm.busy||vm.inspect||vm.details||vm.s.result)return;
  glance.show(actor,id==='mara'||vm.s.allies.some(a=>a.id===id));
 }
 if(opening)arrivalStep(intro,'scene');
 const stage=await makeStage(canvas,progress);
 if(opening)progress(.9);
 const savedPrefs=demo?null:read(prefKey),prefs=savedPrefs&&typeof savedPrefs==='object'?savedPrefs:{};
 const fresh=qs.get('new')==='1';
 const vault=demo?null:createVault(undefined,{guardAutosave:true}),book=vault?.get()||freshBook();
 const prior=fresh?null:book.battles[map];
 const profile=book.profile;
 if(!inHub&&!demo)recordDiscovery(map,{victory:prior?.s.result==='win'});
 const heads=headings();
 for(const id of Object.keys(heads))if(Number.isFinite(prior?.heads?.[id]))heads[id]=prior.heads[id];
 const vm={profile,auto:false,earnings:prior?.earnings||0,chapter:chapter(map),objective:chapter(map).brief,
  s:prior?configure({...restore(prior),bag:{...profile.bag}},profile):start(profile),heads,cam:resetView(innerWidth,innerHeight),mode:'move',selected:'',hover:'',status:'',review:null,
  choices:{},actions:{},details:'',inspect:'',heldView:null,orbit:0,closeZoom:1,lift:0,busy:false,sound:prefs.sound===true,cinema:prefs.cinema!==false,
  fast:prefs.fast===true,reduce:prefs.reduce??matchMedia('(prefers-reduced-motion: reduce)').matches,quality:qualityMode(prefs.quality),
  insets:{left:0,right:0,top:0,bottom:0}};
 let backup=reversal(prior?.undo,vm,{restore,configure,issue}),timeline=null,needsFrame=true,pinStamp='',statusTimer=0,displayClock=2.14,lastFrame=0,lastTime=0;
 let manual=false,quality=1,cameraMove=null;
 const budget=frameBudget(),frameDue=cadence();
 function newerSave(){
  // Reloading this battle could itself replace Continue after a slot
  // load in another tab. Let the title read the new destination instead.
  manual=true;vm.auto=false;
  dialog.close();chapel.close();glance.close();
  for(const layer of $('#battle').children)if(layer!==intro)layer.inert=true;
  $('#veil h1').textContent='Campaign updated';
  $('#loading').textContent='Your save changed in another tab. Return to the title to continue from the latest save.';
  $('#progress').hidden=true;
  const link=$('#rescue');
  link.href=hubUrl('title');link.textContent='Return to title';link.hidden=false;
  intro.hidden=false;link.focus();
 }
 function write(snapshot){
  if(demo||vault.put(snapshot))return true;
  if(vault.stale)newerSave();
  return false;
 }
 const save=(where='battle')=>{
  book.profile=vm.profile;
  // A visit to the fitting room from town must not start a fight or
  // replace the Continue destination with a different chapter.
  if(!inHub||prior)book.battles[map]={s:vm.s,heads:vm.heads,...(backup?{undo:backup}:{}),
   ...(vm.s.result==='win'&&vm.earnings?{earnings:vm.earnings}:{})};
  if(!inHub){book.map=map;book.where=where}
  return write(book);
 };
 function resize(reset=false){
  if(vm.chapel)vm.dock=chapel.insets();
  if(reset){cameraMove=null;vm.heldView=null;vm.cam=resetView(innerWidth,innerHeight)}
  quality=vm.quality==='low'?.65:vm.quality==='high'?1:Math.min(1,quality);
  stage.resize(innerWidth,innerHeight,quality,vm.quality);
  // The confirmation tray replaces the party panel. Re-measuring here
  // moves the selected square under the finger when mobile chrome changes
  // height, or when the renderer lowers its internal resolution.
  if(!vm.inspect&&!vm.details&&!vm.busy&&!vm.s.result&&(!vm.review||reset))vm.insets=hud.insets();
  needsFrame=true;
  // A paused capture has no frame loop to repopulate a resized drawing
  // buffer. Redraw exactly the held pose when the device scale changes.
  if(manual&&qs.has('capture'))paint();
 }
 function forgetSelection(){
  vm.selected='';vm.hover='';vm.review=null;vm.status='';clearTimeout(statusTimer);
 }
 function calculate(auto=false,after=null){
  const s=vm.s;
  vm.objective=objective(s)||vm.chapter.brief;vm.objectiveTiles=objectiveTiles(s);vm.actionLabel=actionLabel(s);
  const end=s.result?null:preview(s,'end');
  vm.endReview=end;vm.warning=threat(s);vm.weather=weather(s);vm.risk=end?.risk??0;vm.allyRisk=end?.allyRisk||[];vm.canUndo=!!backup;
  const keys=Object.fromEntries(activity.map(key=>[key,targets(s,key)]));
  vm.actions=Object.fromEntries(activity.map(key=>[key,Object.keys(keys[key]).length>0]));
  if(after!==null)vm.mode=nextOrder(s,vm.actions,after);
  else if(auto||!vm.actions[vm.mode])vm.mode=['beacon','strike','move','jump'].find(k=>vm.actions[k])||'';
  // After a move without a melee target, show a legal ranged attack.
  // This only lights the grid. Casting still needs a target and confirmation.
  if(after!==null&&!vm.mode&&!s.acted&&s.moved&&s.foes.some(f=>f.hp&&keys.lightning[f.at]))vm.mode='lightning';
  const mover=vm.mode==='move'?'strike':vm.mode.startsWith('move-')?'art-'+vm.mode.slice(5):'';
  vm.attackTiles=s.foes.filter(f=>f.hp&&(keys[mover]||keys[vm.mode])?.[f.at]).map(f=>f.at);
  vm.choices=keys[vm.mode]||{};vm.targetCount=Object.keys(vm.choices).length;
  refresh();
 }
 function refresh(){
  hud.update(vm);needsFrame=true;
  if(!vm.review&&!vm.busy&&!vm.inspect&&!vm.details&&!vm.s.result)vm.insets=hud.insets();
 }
 function note(text){
  vm.status=text;clearTimeout(statusTimer);
  statusTimer=setTimeout(()=>{vm.status='';refresh()},2200);refresh();
 }
 // Selection can change both the commanded fighter and the HUD footprint.
 // Neither should move the board underneath a finger or a second click.
 function holdView(){
  cameraMove=null;
  vm.heldView??=stage.tacticalView(vm);
 }
 // Start a manual camera move from the visible frame, even when an ally
 // was selected while zoomed in on someone else. Adopt the new follow
 // target without snapping the viewpoint to that actor on the first drag.
 function releaseView(){
  const held=vm.heldView;
  if(!held)return;
  vm.heldView=null;
  let next=stage.tacticalView(vm);
  if(Math.abs(next.span-held.span)>1e-6){
   vm.cam.zoom=clamp(vm.cam.zoom*next.span/held.span,.75,3.55);
   next=stage.tacticalView(vm);
  }
  vm.cam.pan=add(vm.cam.pan,sub(held.look,next.look));
 }
 function choose(key){
  if(!vm.actions[key])return;
  if(vm.s.allies.some(a=>key.endsWith('-'+a.id)||vm.mode.endsWith('-'+a.id)))holdView();
  cameraMove=null;
  forgetSelection();vm.mode=key;calculate();
  if(key.startsWith('use-')||key==='art-guard'||selfRite(key)||['parry','counter','dodge','beacon','lantern','sanctuary','rally','tempest','vesna','harvest'].includes(key))select(vm.s.at,key==='art-guard'||key==='beacon');
 }
 // The target list and cycling arrows can reach tiles outside a zoomed
 // view. Use the current command's camera, even before its first draw.
 function revealTarget(id){
  const {cam,insets,s}=vm;
  if(cam.zoom<=1&&cam.pan.every(v=>v===0))return;
  const view=stage.tacticalView(vm),{right,up}=axes(view.yaw,view.pitch);
  const target=point(id);
  target[1]=Math.max(floorAt(s,id),tide(s))+.046;
  const delta=sub(target,view.look),scale=innerWidth/view.span;
  const x=innerWidth*.5+dot(right,delta)*scale,y=innerHeight*.5-dot(up,delta)*scale;
  if(Math.min(x-insets.left,innerWidth-insets.right-x,y-insets.top,innerHeight-insets.bottom-y)<3){
   vm.heldView=null;cam.zoom=Math.min(1,cam.zoom);cam.pan=[0,0,0];delete cam.explore;
  }
 }
 function select(id,onBoard=false){
  cameraMove=null;
  if(vm.mode==='end')return send('cancel');
  const fighter=onBoard&&people(vm.s).some(a=>a.hp&&a.at===id);
  if(fighter&&vm.choices[id])holdView();
  if(vm.selected===id&&vm.review)return fighter?undefined:act(vm.mode,id);
  if(!vm.choices[id]){
   if(id===vm.s.at&&vm.actions.beacon)return choose('beacon');
   const enemy=foeAt(vm.s,id),ally=allyAt(vm.s,id);
   if(ally)return readFighter(ally.id);
   const attack=enemy&&quickAttack(vm.s,vm.mode,id,targets);
   if(attack&&vm.actions[attack]){choose(attack);return select(id,true)}
   if(enemy||id===vm.s.at)return readFighter(enemy?.id||'mara');
   if(vm.review){forgetSelection();return refresh()}
   return note((vm.mode?'Out of reach · ':'')+id+' · '+describe(vm.s,id));
  }
  vm.review=preview(vm.s,vm.mode,id);vm.selected=id;vm.status='';
  if(!fighter)revealTarget(id);
  hud.close();refresh();
 }
 function part(id){
  const u=vm.s.foes.find(v=>v.id===id);
  if(!u)return;
  if(!u.hp)return note(u.name+' · destroyed');
  holdView();
  if(vm.choices[u.at])return select(u.at,true);
  if(id==='heart'&&sealed(vm.s))return readFighter(id);
  if(vm.mode.startsWith('move-')||vm.mode.startsWith('art-'))return select(u.at,true);
  for(const key of ['strike','lunge','sunburst',...Object.keys(rites),'lightning']){
   if(vm.actions[key]&&targets(vm.s,key)[u.at]){choose(key);return select(u.at,true)}
  }
  return readFighter(id);
 }
 let healthLabels=[];
 function pinArt(data){
  healthLabels=[];
  const {poses,active}=data;
  const e=timeline?.event,p=timeline?.progress;
  const hits=e?.damage.filter(d=>p>=(d.id===e.attacker&&e.kind==='counter'?.61:.46))||[];
  const stamp=vm.inspect||vm.clean||vm.s.result?'off':vm.busy?'hits'+hits.map(d=>d.id+d.amount).join():
     JSON.stringify([vm.s.at,vm.s.hp,vm.objectiveTiles,people(vm.s).map(v=>[v.id,v.at,v.hp]),vm.selected,vm.hover,vm.mode]);
  if(stamp!==pinStamp){
   pinStamp=stamp;pins.replaceChildren();
   if(stamp==='off')return;
   if(e){
    for(const d of hits){
     const n=document.createElement('span');n.className='burst-label';n.dataset.unit=d.id;n.textContent='−'+d.amount;pins.append(n);
    }
   }else{
    for(const actor of people(vm.s)){
     if(!actor.hp)continue;
     const n=document.createElement('div'),focus=vm.selected===actor.at||vm.hover===actor.at;
     n.dataset.unit=actor.id;
     const targetable=vm.attackTiles?.includes(actor.at);
     const commander=vm.s.allies.find(a=>vm.mode.endsWith('-'+a.id))?.id||'mara';
     if(targetable)n.dataset.attack='true';
     if(actor.id===commander)n.dataset.command='true';
     if(isPart(actor.id)){
      const legal=vm.choices[actor.at]||targetable;
      if(!legal&&!focus&&actor.id!==vm.warning?.part)continue;
      n.className='pin weak'+(focus?' focus':'')+(legal?' legal':'');
      n.innerHTML=partIcon(actor.id)+'<b>'+actor.name+'</b>'+actor.hp;
      pins.append(n);continue;
     }
     n.className='pin'+(actor.id==='mara'?' home':vm.s.allies.some(a=>a.id===actor.id)?' home ally':'')+(focus?' focus':'');
     n.innerHTML=icon(targetable?'targets':partyIcon[actor.id])+'<b>'+actor.name+'</b>'+actor.hp+'<i style="width:'+100*actor.hp/actor.max+'%"></i>';
     pins.append(n);
    }
    if(!bell&&map!=='ford')for(const tile of vm.objectiveTiles){
     if(road&&people(vm.s).some(a=>a.hp&&a.at===tile))continue;
     const n=document.createElement('div');n.className='pin light';n.dataset.unit='beacon';n.dataset.tile=tile;
     n.innerHTML=icon('beacon')+' '+tile;pins.append(n);
    }
   }
  }
  const captions=[];
  for(const n of pins.children){
   const id=n.dataset.unit,pose=poses[id];
   let xy;
   if(vm.busy){
    if(!pose)continue;
    const age=clamp((p-(id===e?.attacker&&e?.kind==='counter'?.61:.46))/.43);
    n.style.opacity=1-smooth(.53,1,age);
    xy=stage.art.project(isPart(id)?shift(stage.giant.anchor(id),0,.41+age*.53):shift(pose.pos,0,1.04+age*.53));
   }else if(isPart(id)){
    const offset=id==='halo'?[1.39,.18]:id==='heart'?[1.1,.13]:[id==='hammer'?-.78:.78,.62];
    xy=stage.art.project(shift(stage.giant.anchor(id),...offset));
   }else xy=stage.art.project(id==='beacon'?(road?shift(point(n.dataset.tile),0,.41):[5.49,1.94,2]):shift(pose.pos,0,id==='thorn'?1.31:id==='mire'?1.68:1.55));
   if(e)position(n,xy[0],xy[1]);
   else{
    // One measurement per label or screen rotation, never per frame.
    if(n.pinWidth!==innerWidth){
     n.pinWidth=innerWidth;n.pinW=n.offsetWidth;n.pinH=n.offsetHeight;
    }
    captions.push({node:n,x:xy[0],y:xy[1]-8,w:n.pinW,h:n.pinH});
   }
  }
  const labels=packLabels(captions,innerWidth,vm.insets.top);
  for(const label of labels){
   position(label.node,label.x,label.y);
   if(label.node.dataset.unit!=='beacon')healthLabels.push(label);
  }
  if(!e&&stamp!=='off')hud.clearPaint(data,labels,p=>stage.art.project(p),id=>{
   const tile=place(vm.s,id);tile[1]=Math.max(tile[1],tide(vm.s));
   return stage.art.project(tile);
  });
 }
 function paint(){
  const data=stage.draw(vm,displayClock,timeline);
  pinArt(data);needsFrame=false;return data;
 }
 let queue=[],finalState=null,nextProfile=null,issued='';
 const toast=document.createElement('div');toast.id='growth';toast.setAttribute('role','status');toast.hidden=true;$('#battle').append(toast);
 let toastEnd;
 function growth(prev,profile){
  const gained=profile.xp[profile.job]-prev.xp[profile.job];
  if(!gained)return;
  const unlockedNow=jobs.filter(j=>unlocked(profile,j.id)&&!unlocked(prev,j.id)).map(j=>j.name);
  const items=equipment.filter(i=>available(profile,i.id)&&!available(prev,i.id)).map(i=>i.name);
  const newRank=rank(profile)>rank(prev)?' · Rank '+rank(profile):'';
  const known=bossCalls(prev),calls=bossCalls(profile).filter(id=>!known.includes(id)).map(id=>battleArt(id).name);
  const notice=[...calls,...unlockedNow,...items].join(' · ');
  toast.innerHTML=icon('job-'+profile.job)+'<div>'+job(profile.job).name+' · +'+gained+' JP'+newRank+(notice?'<strong>Unlocked · '+notice+'</strong>':'')+'</div>';
  toast.hidden=false;clearTimeout(toastEnd);toastEnd=setTimeout(()=>toast.hidden=true,notice?3400:1500);
 }
 let autoOrderView=false;
 function act(key,id=vm.s.at){
  const response=issue(vm.s,key,id);if(!response||vm.busy)return;
  cameraMove=null;
  releaseView();
  backup=!response.state.result&&(walk(key)||key.startsWith('move-'))?{key,to:id,s:vm.s,heads:vm.heads,profile:vm.profile}:null;
  nextProfile=response.events.reduce(reward,vm.profile);
  if(response.state.result)nextProfile=reward(nextProfile,{kind:response.state.result,boss:response.state.boss,thresher:response.state.thresher});
  nextProfile={...nextProfile,bag:{...response.state.bag}};
  if(response.state.result==='win'){
   const silver=nextProfile.silver;
   nextProfile=purseVictory(nextProfile,map);vm.earnings=nextProfile.silver-silver;
  }
  toast.hidden=true;
  forgetSelection();vm.busy=true;hud.close();
  issued=key;autoOrderView=vm.auto;finalState=response.state;queue=response.events.slice();
  refresh();advance();
 }
 function advance(){
  if(timeline){vm.s=timeline.event.frame;vm.heads=direction(timeline.event,vm.heads);timeline=null}
  const event=queue.shift();
  if(!event){
   vm.s=finalState;finalState=null;vm.busy=false;movie.hidden=true;
   const prev=vm.profile;vm.profile=nextProfile;nextProfile=null;growth(prev,vm.profile);
   if(!demo&&vm.s.result==='win')recordDiscovery(map,{victory:true});
   // Capture the resolved position before the command passes to someone
   // else. Even at high zoom the first frame stays where the last one ended.
   const previous=!manual&&!vm.reduce&&!vm.s.result&&stage.tacticalView(vm);
   if(vm.s.result)vm.auto=false;
   const saved=save();
   if(vault?.stale)return;
   calculate(true,issued);
   const handoff=previous&&tacticalHandoff(previous,stage.tacticalView(vm));
   if(handoff){
    vm.heldView=previous;
    if(vm.cam.explore)releaseView();
    else cameraMove={handoff,start:performance.now()};
   }
   const acting=vm.s.allies.find(a=>vm.mode.endsWith('-'+a.id));
   if(acting)$('#announcer').textContent=acting.name+' · '+(vm.mode.startsWith('move-')?'Move':acting.art);
   if(!saved)note('Device storage unavailable · progress is temporary');
   if(vm.s.result){
    vm.saveWarning=saved?'':'Could not save this result. Keep this window open to keep playing.';
    audio.play(vm.s.result);dialog.open('result',vm);
   }else if(vm.mode==='beacon')note(vm.actionLabel+' · '+vm.s.at);
   return;
  }
  const seconds=battleSeconds(event,timeFor(event),vm),key=event.guard||event.kind;
  timeline={event,seconds,progress:0,start:null,auto:autoOrderView,fast:vm.fast};
  const soundKind=({rally:'lantern',renew:'lantern',sanctuary:'beacon',lunge:'strike',sunburst:'ember',tempest:'lightning'})[event.kind];
  audio.playEvent(soundKind||vm.reduce?{...event,kind:soundKind||event.kind,reduced:vm.reduce}:event,timeline.seconds);
  movie.hidden=false;
  beat.innerHTML=(event.part&&!event.attack?partIcon(event.part):icon(key==='enemy-move'?'move':key))+'<strong></strong><span></span>';
  const itemName=supplies.find(a=>a.id===event.item)?.name;
  const artName=({smith:'Mill Hammer',scout:'Ice Hook',guard:'The Ferryman’s Oath',archer:'Fen Arrow',healer:'Field Dressing',mage:'River Frost'})[event.actor];
  beat.querySelector('strong').textContent=event.title||(event.kind==='beacon'&&vm.actionLabel)||event.weather||itemName||(artName&&['sanctuary','arrow','rally','frost','strike','spear'].includes(event.kind)?artName:labels[key])||battleArt(key)?.name||vm.chapter.title;
  beat.querySelector('span').textContent=event.text;
  $('#announcer').textContent=beat.textContent;
  needsFrame=true;
 }
 function skip(){
  if(!timeline)return;
  audio.skip?.();
  while(timeline){if(queue.length)vm.heads=direction(timeline.event,vm.heads);else break;timeline.event=queue.shift()}
  advance();needsFrame=true;
 }
 function inspect(id,model=false,focus='return',zoom=1){
  const unit=people(vm.s).find(v=>v.id===id);
  if(!unit)return;
  holdView();
  hud.close();vm.details=id;vm.inspect=model?id:'';vm.orbit=0;vm.closeZoom=zoom;vm.lift=0;vm.hover='';
  card.hidden=false;card.classList.toggle('reading',!model);
  card.setAttribute('role','dialog');card.setAttribute('aria-label',unit.name+' · '+(model?'View model':'Details'));
  const controls=btn('near','Close-up','in')+btn('far','View model','inspect');
  const head='<div class="ic-head">'+btn('return','Battlefield','left')+'<div class="ic-group">'+btn('previous','','left','Previous fighter')+btn('next','','right','Next fighter')+'</div></div>';
  card.innerHTML=head+(model?
   '<div class="ic-body"><div class="ic-info"><div class="ic-title">'+inspectName[id]+' · '+unit.hp+' / '+unit.max+' HP</div><div class="ic-name">'+unit.name+'</div></div><div class="ic-group">'+btn('record','Details','info')+(zoom>1?btn('far','View model','out'):btn('near','Close-up','in'))+'</div></div>':
   dossier(vm,unit,inspectName[id])+'<div class="di-controls">'+controls+'</div>');
  refresh();
  if(!model||focus!=='return')card.querySelector('[data-inspect="'+focus+'"]')?.focus({preventScroll:true});
 }
 function closeInspect(){
  const wasReading=!!vm.details;
  card.hidden=true;card.classList.remove('reading');card.removeAttribute('role');card.removeAttribute('aria-label');
  vm.inspect='';vm.details='';refresh();
  if(wasReading)canvas.focus({preventScroll:true});
 }
 function frameFighter(){
  const {cam}=vm;
  if(cam.explore||cam.zoom<=1.05||!cam.pan.some(Boolean)||vm.inspect||vm.review)return;
  const view=stage.tacticalView(vm);
  const feet=place(vm.s,view.tracking?.at||vm.s.at);
  cam.pan=frameActor(cam.pan,view,innerWidth,innerHeight,vm.insets,feet);
 }
 function camera(cmd,n=1){
  stage.focus.interrupt(displayClock);
  if(!vm.inspect)releaseView();
  const animate=cmd!=='scale'&&!vm.reduce&&!manual&&!vm.inspect&&!vm.s.result;
  const from=vm.cam;
  if(animate)vm.cam={...(cameraMove?.to||from)};
  cameraMove=null;
  const c=vm.cam;
  if(cmd==='reset')vm.cam=resetView(innerWidth,innerHeight);
  if(cmd==='focus'){c.zoom=Math.max(2.4,c.zoom);c.pan=[0,0,0];delete c.explore}
  if(cmd==='left'||cmd==='right')c.yaw+=(cmd==='left'?-1:1)*PI/4;
  if(cmd==='in'||cmd==='out'||cmd==='scale'){
   const k=cmd==='in'?1.32:cmd==='out'?1/1.32:n;
   if(vm.inspect)vm.closeZoom=clamp(vm.closeZoom*k,.67,2.7);
   else{c.zoom=clamp(c.zoom*k,.75,3.55);if(c.zoom<=1.05){c.pan=[0,0,0];delete c.explore}}
  }
  if(cmd!=='scale')frameFighter();
  if(animate){
   cameraMove={from,to:vm.cam,start:performance.now()};
   vm.cam=from;
  }
  vm.hover='';needsFrame=true;
 }
 function finishTurn(){
  if(!vm.endReview?.lethal)return act('end');
  // Only a guaranteed loss needs a second decision. Normal turns stay instant.
  forgetSelection();vm.mode='end';vm.targetCount=0;vm.choices={};
  vm.review={...vm.endReview,title:'Defeat predicted',note:'End the turn and accept defeat?'};
  hud.close();refresh();
 }
 // One confirmed order at a time. While the current move is animating the
 // player can stop the next decision without cancelling a committed order.
 let decide,autoAt=0,autoCount=0;
 function stopAuto(){
  vm.auto=false;
  refresh();
 }
 async function toggleAuto(){
  if(vm.auto)return stopAuto();
  if(vm.s.result||vm.busy||inHub||vm.chapel||vm.inspect||vm.details)return;
  hud.close();forgetSelection();glance.close();
  vm.auto=true;autoCount=0;autoAt=performance.now()+500;
  refresh();
  try{decide??=(await import('./autoplay.mjs')).autoOrder}
  catch{if(vm.auto){stopAuto();note('Auto battle unavailable. Check your connection.')}}
 }
 function automate(now){
  if(!vm.auto||document.hidden||!decide||vm.busy||vm.s.result||vm.chapel||vm.inspect||vm.details||dialog.isOpen())return;
  if(!autoAt){autoAt=now+(vm.fast||vm.reduce?220:510);return}
  if(now<autoAt||cameraMove?.handoff)return;
  autoAt=0;
  try{
   const order=++autoCount<=360&&decide(vm.s);
   if(order&&!order.id.startsWith('use-')&&
    (order.id==='end'||Object.hasOwn(targets(vm.s,order.id),order.tile))){
    act(order.id,order.tile);return;
   }
  }catch(err){console.error(err)}
  stopAuto();note('Auto battle paused · Choose the next order.');
 }
 function send(cmd,value){
  if(vault?.stale)return;
  if(cmd==='auto')return toggleAuto();
  if(vm.auto&&!['camera','skip'].includes(cmd))stopAuto();
  if(glance.visible){glance.close();if(cmd==='cancel')return}
  if(cmd!=='camera')cameraMove=null;
  if(cmd==='try'){
   vm.trial=value?{...vm.profile,[value.slot]:value.id}:null;
   needsFrame=true;return;
  }
  if(cmd==='leave'){
   chapel.close();vm.trial=null;vm.chapel=false;vm.closeZoom=1;vm.lift=0;vm.orbit=0;
   if(inHub){
    const from=chapter(qs.get('from')||book.map).id;
    return location.assign(hubUrl(qs.get('back'),from,null,hubTrail(qs)));
   }
   closeInspect();calculate(true);
   if(vm.s.result)dialog.open('result',vm);
   return;
  }
  if(cmd==='equip'||cmd==='train'){
   const next=cmd==='equip'?equip(vm.profile,value.slot,value.id):train(vm.profile,value);
   if(next!==vm.profile){
    vm.profile=next;vm.s=configure(vm.s,next);backup=null;
    const saved=save();
    if(vault?.stale)return;
    if(saved)audio.play('confirm');
    else note('Device storage unavailable · progress is temporary');
    chapel.open(next);needsFrame=true;
   }
   return;
  }
  if(cmd==='jobs'&&!vm.busy){
   hud.close();forgetSelection();toast.hidden=true;vm.chapel=true;vm.inspect='mara';vm.orbit=0;vm.lift=0;vm.closeZoom=1;
   card.hidden=true;chapel.open(vm.profile,value);vm.dock=chapel.insets();refresh();return;
  }
  if(vm.busy){if(cmd==='skip')skip();return}
  if(!['confirm','cancel','camera'].includes(cmd))audio.play('select');
  switch(cmd){
   case 'book':{
    if(demo)return location.assign(demoReturn);
    if(!['map','town','save','load','title','continue'].includes(value))return;
    if(value==='continue'&&vm.s.result!=='win')return;
    const dest=value==='continue'?'closing':value;
    const saved=save(dest==='closing'?'closing':'battle');
    if(vault.stale)return;
    if(!saved&&dest!=='load')return note('Device storage unavailable · cannot leave safely');
    location.assign(hubUrl(dest,map,'battle'));return;
   }
   case 'part':return part(value);
   case 'choose':return choose(value);
   case 'cycle':{
    if(!vm.review)return;
    const id=previewStep(vm.choices,vm.selected,value==='prev'?-1:1,point,stage.art.project);
    if(id&&id!==vm.selected)select(id);
    return;
   }
   case 'confirm':if(vm.review){audio.play('confirm');act(vm.mode,vm.selected||vm.s.at)}return;
   case 'end':return finishTurn();
   case 'tile':return select(value);
   case 'field':return select(value,true);
   case 'inspect':case 'details':return readFighter(value);
   case 'camera':return camera(value);
   case 'cancel':if(vm.inspect||vm.details)return closeInspect();if(hud.close())return;
    if(vm.s.allies.some(a=>vm.mode.endsWith('-'+a.id)))holdView();
    const keepAlly=vm.review&&vm.s.allies.some(a=>vm.mode.endsWith('-'+a.id));
    audio.play('cancel');forgetSelection();return calculate(!keepAlly);
   case 'undo':if(!backup)return;vm.mode=backup.key;vm.heldView=null;vm.s=backup.s;vm.heads=backup.heads;vm.profile=backup.profile;backup=null;toast.hidden=true;forgetSelection();save();return calculate();
   case 'options':case 'targets':return dialog.open(cmd,vm);
   case 'sound':case 'cinema':case 'reduce':case 'fast':case 'quality':{
    vm[cmd]=cmd==='quality'?value:!vm[cmd];
    const {sound,cinema,quality:choice,reduce,fast}=vm;
    if(!demo)store(prefKey,{...read(prefKey),sound,cinema,quality:choice,reduce,fast});audio.setEnabled(sound);
    if(cmd==='quality'){quality=1;budget.reset();resize()}
    refresh();if(dialog.isOpen())dialog.open('options',vm);return;
   }
   case 'after':
    card.hidden=false;card.innerHTML='<div class="ic-head">'+btn('result','Battle result','crown')+btn('restart','Fight again','replay')+'</div>';return;
   case 'result':return dialog.open('result',vm);
   case 'restart':
    if(!demo&&vm.s.result==='win'&&vault.get()?.battles[map]?.s.result==='win')
     return location.assign(hubUrl('intro',map,'chapters'));
    card.hidden=true;vm.earnings=0;vm.saveWarning='';vm.s=start(vm.profile);vm.heads=headings();vm.inspect='';backup=null;forgetSelection();camera('reset');save();calculate(true);return;
  }
 }
 function loop(now){
  if(manual)return;
  requestAnimationFrame(loop);
  if(document.hidden)return;
  if(dialog.isOpen()&&!needsFrame)return;
  automate(now);
  const gap=lastTime?(now-lastTime)/1000:0;
  lastTime=now;
  if(!vm.reduce&&!dialog.isOpen())displayClock+=Math.min(.1,gap);
  if(cameraMove){
   const {from,to,start,handoff}=cameraMove,t=(now-start)/(handoff?.duration||260);
   if(handoff)vm.heldView=t>=1?null:handoff.at(t);
   else vm.cam=cameraFrame(from,to,t);
   needsFrame=true;
   if(t>=1)cameraMove=null;
  }
  if(timeline){
   if(sampleAction(timeline,now)>=1){
    advance();
    // The next event's zero pose is already drawn below. Starting the
    // clock one frame later duplicated that pose at every cut.
    if(timeline)timeline.start=now;
   }
  }
  if(!vm.busy&&!needsFrame&&vm.reduce)return;
  if(!frameDue(now,vm.busy||needsFrame))return;
  if(lastFrame&&!vm.reduce&&!dialog.isOpen()&&vm.quality==='auto'){
   const next=budget.sample(now-lastFrame,quality);
   if(next!==quality){quality=next;resize()}
  }
  lastFrame=now;paint();
 }
 card.addEventListener('click',ev=>{
  const k=ev.target.closest('button')?.dataset.inspect;if(!k)return;
  if(k==='result'||k==='restart')return send(k);
  if(k==='return')return closeInspect();
  if(k==='record')return inspect(vm.details);
  if(k==='near'||k==='far')return inspect(vm.details,true,'record',k==='near'?2:1);
  const ids=people(vm.s).filter(v=>!bell||v.hp).map(a=>a.id);inspect(ids[(ids.indexOf(vm.details)+(k==='next'?1:-1)+ids.length)%ids.length],!!vm.inspect,k);
 });
 $('#skip').addEventListener('click',skip);
 densityChanges(()=>{budget.reset();quality=1;resize()});
 let priorSize=[innerWidth,innerHeight];
 window.addEventListener('resize',()=>{
  endTouches();
  if(priorSize[0]!==innerWidth||priorSize[1]!==innerHeight)vm.heldView=null;
  const turn=(priorSize[0]>priorSize[1])!==(innerWidth>innerHeight);
  priorSize=[innerWidth,innerHeight];
  resize(turn);
 });
 window.addEventListener('pointerdown',()=>{if(vm.sound)audio.unlock()},{passive:true});
 function commandSlot(index){
  if(index===0){holdView();hud.close();forgetSelection();return calculate(true)}
  const ally=vm.s.allies[index-1];
  if(!ally)return;
  const key=['move-','art-'].map(prefix=>prefix+ally.id).find(id=>vm.actions[id]);
  if(!key)return note(ally.name.split(' ')[0]+(ally.hp?' · Orders spent':' · Fallen'));
  hud.close();choose(key);
 }
 function aimKey(key){
  if(!vm.targetCount||vm.mode==='end')return;
  const actor=vm.s.allies.find(a=>vm.mode.endsWith('-'+a.id))||vm.s;
  const view=stage.tacticalView(vm),{right,up}=axes(view.yaw,view.pitch);
  const project=id=>{
   const tile=place(vm.s,id);tile[1]=Math.max(tile[1],tide(vm.s));
   return [dot(right,tile),-dot(up,tile)];
  };
  const id=arrowTarget(vm.choices,vm.selected||actor.at,key,project,!!vm.review);
  if(!id)return;
  select(id);
  if(document.activeElement?.tagName==='BUTTON')$('#hud [data-do="confirm"]')?.focus({preventScroll:true});
 }
 window.addEventListener('keydown',e=>{
  // Leave browser zoom, history and platform shortcuts to the browser.
  if(vault?.stale||dialog.isOpen()||presses.active||e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented||
   e.isComposing||e.target?.isContentEditable||e.target?.closest?.('input,textarea,select'))return;
  if(e.repeat&&['Enter',' ','Escape','1','2','3','u'].includes(e.key)){e.preventDefault();return}
  if((e.key==='Enter'||e.key===' ')&&e.target.closest?.('button,a,[role=button]'))return;
  if(e.shiftKey&&e.key.toLowerCase()==='a'&&!e.isComposing){
   e.preventDefault();
   if(!e.repeat)send('auto');
   return;
  }
  if(vm.auto&&e.key==='Escape'){e.preventDefault();return stopAuto()}
  if(vm.auto&&!vm.busy&&['1','2','3','m','j','s','b','l','f','r','p','d','c','ArrowUp','ArrowDown'].includes(e.key))stopAuto();
  if(glance.visible&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   if(e.key.toLowerCase()==='i'){e.preventDefault();return glance.open()}
   if(e.key==='Escape'){e.preventDefault();return glance.close()}
   if(!e.target?.closest?.('#unit-glance')&&!['Tab','Shift'].includes(e.key))glance.close();
  }
  if(vm.chapel){if(e.key==='Escape')send('leave');return}
  if(e.key==='Escape'&&vm.s.result){if(card.hidden)send('after');else send('result');return}
  if(e.key==='Escape'){e.preventDefault();return vm.busy?skip():send('cancel')}
  if(vm.busy||vm.inspect||vm.details||vm.s.result)return;
  if(e.key==='Enter'&&e.shiftKey&&!vm.review){e.preventDefault();return send('end')}
  if(e.key==='Enter'&&vm.review){e.preventDefault();return send('confirm')}
  if(e.key==='Home'||e.key===' '){e.preventDefault();return camera('focus')}
  if(['1','2','3'].includes(e.key)){e.preventDefault();cameraMove=null;return commandSlot(Number(e.key)-1)}
  if(e.key==='ArrowUp'||e.key==='ArrowDown'||(vm.review||e.shiftKey)&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();return aimKey(e.key);
  }
  if(vm.review&&(e.key==='['||e.key===']')){e.preventDefault();return send('cycle',e.key==='['?'prev':'next')}
  const cameraKey={ArrowLeft:'left',ArrowRight:'right',q:'left',e:'right','+':'in','=':'in','-':'out','0':'reset'}[e.key];
  if(cameraKey){e.preventDefault();return camera(cameraKey)}
  if(e.key.toLowerCase()==='j'&&e.shiftKey)return send('jobs');
  const unit=vm.s.allies.find(a=>vm.mode.endsWith('-'+a.id));
  const action={m:unit?'move-'+unit.id:'move',j:'jump',s:unit?'art-'+unit.id:'strike',b:'bash',l:'lightning',f:'frost',r:'ember',p:'parry',d:'dodge',c:'counter'}[e.key];
  if(action){hud.close();choose(action)}
  if(e.key==='t'&&vm.targetCount)send('targets');
  if(e.key==='u')send('undo');
 });
 const cursors=new Map(),badge=aimBadge($('#battle'));
 let suppress=false,aiming=false,aimed='',timer=0,lastAim=null,pinch=null;
 function pairs(){
  const [a,b]=[...cursors.values()];if(!b)return null;
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
 }
 function anchorPinch(){
  const pair=pairs();
  if(!pair){pinch=null;return}
  for(const p of cursors.values()){p.a=p.x;p.b=p.y}
  pinch={...pair,zoom:vm.inspect?vm.closeZoom:vm.cam.zoom,pan:vm.cam.pan,
   explore:vm.cam.explore,view:vm.inspect?null:stage.tacticalView(vm)};
 }
 function stopAim(){
  clearTimeout(timer);
  if(aiming){badge.hide();vm.hover='';needsFrame=true}
  aiming=false;aimed='';lastAim=null;
 }
 function endTouches(){
  cursors.clear();pinch=null;suppress=true;cameraMove=null;stopAim();
 }
 const presses=bindOrderPresses($('#battle'),canvas,vm,endTouches);
 function trackAim(x,y){
  const hit=stage.pick(vm,x,y);
  const target=hit&&vm.choices[hit.id]?hit.id:'';
  if(!lastAim||target!==aimed){
   aimed=target;vm.hover=target;needsFrame=true;
   lastAim=target?preview(vm.s,vm.mode,target):null;
  }
  if(!lastAim){badge.show(x,y,'','Slide to a lit tile','Lift here to cancel',false);return}
  const {title,note,warning}=lastAim;
  badge.show(x,y,target,title.endsWith(' '+target)?title.slice(0,-target.length-1):title,warning||note,warning);
 }
 function zoomGesture(from,to,ratio){
  if(vm.inspect)return camera('scale',ratio);
  const before=from.view||stage.tacticalView(vm);
  const {cam}=vm,old=from.pan||cam.pan;
  const dragging=from!==to&&draggingTogether(...cursors.values());
  camera('scale',ratio);
  if(cam.zoom<=1.05&&!dragging)return;
  if(dragging||from.explore)cam.explore=true;
  cam.pan=old;
  const after=stage.tacticalView(vm);
  cam.pan=lockZoom(old,before,after,from,to,innerWidth,innerHeight);
  frameFighter();
 }
 function beginAim(p){
  if(suppress||vm.busy||vm.inspect||vm.s.result||!vm.targetCount||dialog.isOpen())return;
  // Holding over empty scenery must still permit a slow camera drag.
  const hit=stage.pick(vm,p.x,p.y);
  if(!hit||!vm.choices[hit.id])return;
  aiming=true;trackAim(p.x,p.y);
 }
 canvas.addEventListener('pointerdown',e=>{
  if(presses.blocked(e.pointerId)||vm.busy||dialog.isOpen()||e.button>2||vm.details&&!vm.inspect)return;
  cameraMove=null;
  try{canvas.setPointerCapture(e.pointerId)}catch{return}
  const p={x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY,start:e.timeStamp,limit:e.pointerType==='touch'?9:5,
   touch:e.pointerType==='touch',pan:e.button===1||e.button===2||e.shiftKey,secondary:e.button===2};
  cursors.set(e.pointerId,p);
  suppress=cursors.size>1;
  if(suppress)anchorPinch();
  stopAim();
  if(p.touch&&!suppress)timer=setTimeout(()=>{if(cursors.get(e.pointerId)===p)beginAim(p)},holdMillis);
 });
 function pan(dx,dy){
  stage.focus.interrupt(displayClock);
  releaseView();
  const rate=stage.view.span/innerWidth;
  const {right,up}=axes(stage.view.yaw,stage.view.pitch);
  vm.cam.explore=true;
  vm.cam.pan=add(vm.cam.pan,add(mul(right,-dx*rate),mul(up,dy*rate))).map((v,i)=>clamp(v,i===1?-3:-5,i===1?3:5));
 }
 function orbit(dx,dy){
  stage.focus.interrupt(displayClock);
  cameraMove=null;
  releaseView();
  const rate=turnRate(vm.cam.zoom);
  vm.cam.yaw-=dx*rate;
  vm.cam.tilt=clamp(vm.cam.tilt+dy*rate*.5,.32,1.19);
  frameFighter();
 }
 canvas.addEventListener('pointermove',e=>{
  if(vm.busy||dialog.isOpen())return;
  const p=cursors.get(e.pointerId);
  if(p){
   if(p.trailing&&!pinch)return;
   // A slow frame can deliver a held slide before the timer callback.
   if(!aiming&&p.touch&&!suppress&&e.timeStamp-p.start>=holdMillis)beginAim(p);
   if(aiming&&holdMotion(p,e)!=='drag'){p.x=e.clientX;p.y=e.clientY;trackAim(p.x,p.y);return}
   const dx=e.clientX-p.x,dy=e.clientY-p.y;
   if(Math.hypot(e.clientX-p.a,e.clientY-p.b)>p.limit)suppress=true;
   if(!suppress)return;
   stopAim();p.x=e.clientX;p.y=e.clientY;
   if(pinch){
    const after=pairs();
    zoomGesture(pinch,after,pinchZoom(pinch,after)/(vm.inspect?vm.closeZoom:vm.cam.zoom));
   }else if(vm.inspect){vm.orbit-=dx*.009;vm.lift=clamp(vm.lift+dy*.002,-.34,.24)}
   else if(p.pan||e.shiftKey)pan(dx,dy);
   else orbit(dx,dy);
   vm.hover='';needsFrame=true;
  }else if(e.pointerType==='mouse'&&!vm.inspect&&!vm.details){
   const hover=stage.pick(vm,e.clientX,e.clientY,true)?.id||'';
   if(hover!==vm.hover){needsFrame=true;vm.hover=hover;canvas.style.cursor=vm.choices[hover]||foeAt(vm.s,hover)?'pointer':'grab'}
  }
 });
 canvas.addEventListener('pointerleave',()=>{if(!aiming){vm.hover='';needsFrame=true}});
 canvas.addEventListener('pointerup',e=>{
  const p=cursors.get(e.pointerId);cursors.delete(e.pointerId);
  if(pinch){
   anchorPinch();
   // A last finger sliding away after a pinch must not spin the board.
   if(cursors.size===1)cursors.values().next().value.trailing=true;
  }
  const held=p?.touch&&e.timeStamp-p.start>=holdMillis,wasAiming=aiming;
  stopAim();
  if(!p||suppress||cursors.size||vm.busy||vm.inspect||vm.details||vm.s.result||dialog.isOpen())return;
  if(p.pan){if(p.secondary&&vm.review)send('cancel');return}
  // A short tap uses the touchdown position, so a few pixels of lift-off
  // drift cannot change rows on a phone. A held aim follows the finger.
  if(!wasAiming&&Math.hypot(e.clientX-p.a,e.clientY-p.b)>p.limit)return;
  const hit=stage.pick(vm,held?e.clientX:p.a,held?e.clientY:p.b);
  // A held gesture always ends in a review, even on an already chosen cell.
  if(held&&(wasAiming||hit&&vm.choices[hit.id])){
   if(hit&&vm.choices[hit.id]&&vm.selected!==hit.id)send('field',hit.id);
   return;
  }
  const caption=captionPick(healthLabels,p.a,p.b,hit,vm.choices);
  const label=caption.id&&people(vm.s).find(unit=>unit.id===caption.id&&unit.hp);
  if(label)return isPart(label.id)?send('part',label.id):send('field',label.at);
  if(caption.covered&&vm.review&&vm.selected===hit?.id)return;
  if(!hit){if(vm.review)send('cancel');return}
  if(hit.part)return send('part',hit.part);
  send('field',hit.id);
 });
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();
  if(vm.busy||vm.details&&!vm.inspect||dialog.isOpen()||cursors.size)return;
  const {orbit:across,ratio}=wheelStep(e,innerHeight);
  if(across){
   if(vm.inspect)vm.orbit-=across*.009;
   else orbit(across,0);
   vm.hover='';needsFrame=true;return;
  }
  const at={x:e.clientX,y:e.clientY};
  if(ratio!==1)zoomGesture(at,at,ratio);
 },{passive:false});
 // A confirmed order has already been resolved. Save its final frame if the
 // phone backgrounds the page during the camera cut, even on the last blow.
 function saveInterruptedOrder(){
  if(!finalState||!nextProfile||demo||inHub||vault.stale||!vm.busy)return;
  const events=timeline?[timeline.event,...queue]:queue;
  const heads=events.reduce((h,e)=>direction(e,h),vm.heads);
  write({...book,profile:nextProfile,map,where:'battle',battles:{...book.battles,
   [map]:{s:finalState,heads,...(backup?{undo:backup}:{})}}});
 }
 window.addEventListener('pagehide',saveInterruptedOrder);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(vm.auto)stopAuto();saveInterruptedOrder();if(timeline)timeline.suspended=performance.now()}
  else{
   if(timeline?.suspended&&timeline.start!=null)timeline.start+=performance.now()-timeline.suspended;
   if(timeline)delete timeline.suspended;
   lastTime=0;lastFrame=0;needsFrame=true;
  }
 });
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();intro.hidden=false;$('#loading').textContent='Restoring the shrine…';$('#rescue').hidden=false});
 calculate(true,backup?.key||'');resize();audio.setEnabled(vm.sound);
 await Promise.all([document.fonts.ready,stage.prepareAllies?.(vm.s)]);resize();progress(1);
 if(qs.get('panel')==='jobs')send('jobs',qs.get('tab')||'job');
 else if(qs.has('focus')&&people(vm.s).some(a=>a.id===qs.get('focus')))inspect(qs.get('focus'),true);
 paint();intro.hidden=true;document.body.dataset.ready='true';
 if(vault){
  window.addEventListener('storage',e=>{
   if(vault.stale||e.key&&e.key!==autoKey)return;
   if(!vault.isCurrent()&&vault.stale)newerSave();
  });
  if(!vault.isCurrent()&&vault.stale)return newerSave();
 }
 if(!inHub){
  const saved=save();
  if(vault?.stale)return;
  if(!saved)note('Device storage unavailable · progress is temporary');
  if(fresh){
   const url=new URL(location.href);url.searchParams.delete('new');
   history.replaceState(null,'',url);
  }
 }
 if(vm.s.result&&!vm.chapel)dialog.open('result',vm);
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 const app={stage,vm,paint,send,play:()=>timeline,skip,pause(){manual=true},resume(){if(manual){manual=false;requestAnimationFrame(loop)}},time(n){displayClock=n},setPlay(e){timeline=e;vm.busy=!!e;refresh()},calculate,resize};
 if(qs.has('capture')){manual=true;window.glassfen=app}
 else requestAnimationFrame(loop);
 return app;
}
