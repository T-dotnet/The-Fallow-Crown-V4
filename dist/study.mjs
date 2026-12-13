import * as E from './study-engine.mjs';
import * as C from './campaign.mjs';
import {createCamera} from './action-camera.mjs';
const view=document.querySelector('#view'),world=document.querySelector('#world'),stage=document.querySelector('.stage');
const fields=document.querySelector('#cells'),actors=document.querySelector('#actors'),effects=document.querySelector('#effects'),feedback=document.querySelector('#feedback');
const camera=createCamera(world.querySelector('svg'));
const end=document.querySelector('#end'),commands=document.querySelector('#commands'),record=document.querySelector('#round'),meter=document.querySelector('#health');
const camp=document.querySelector('#camp-dialog'), campContent=document.querySelector('#camp-content'), roster=document.querySelector('#roster');
const powers=document.querySelector('#powers'),terrain=document.querySelector('#terrain');
const small=matchMedia('(max-width:600px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pt=id=>E.cells.get(id),xy=id=>{const {x,y}=pt(id);return x+' '+y};
const powerNames={venom:'Venom',rend:'Rend',brace:'Brace',pin:'Pinning Shot',mend:'Mend',lunge:'Lunge',claim:'Objective',ember:'Ember',lightning:'Lightning',frost:'Frost',boulder:'Pull Boulder',shove:'Shove',leap:'Leap Strike'};
const powerHints={venom:'Coat a tile within three steps. Allies and enemies can be poisoned.',rend:'Strike an adjacent enemy. It bleeds when it moves for two rounds.',brace:'Select the Sentinel to guard.',pin:'Pin an enemy within bow range.',mend:'Select an injured ally within two tiles.',lunge:'Close a two-tile gap and strike.',claim:'Stand on the objective tile, then select it.',ember:'Light dry grass. Fire spreads at the end of each turn.',lightning:'Strike a tree. Fire can spread from the woods.',frost:'Freeze deep water to open another route.',boulder:'Pull a boulder loose. Its marked downhill path can hit allies or enemies.',shove:'Push an adjacent patrol member away from Mara.',leap:'Strike from a higher terrace and land beside the target.'};
let progress=C.restore(),s=E.reset({mission:C.chapter(progress),job:progress.job,kit:progress.kit}),mode='move',anim=[],lock=false,notice='',timer,zone=E.cells.get(E.ally(s).at).zone,showPowers=false,fx=null,closePlan=false;
const pick=()=>E.ally(s);
let art={idle:'mara-idle.webp',walk:'mara-walk.webp',swing:'mara-swing.webp',recoil:'mara-recoil.webp'},patrol={},allyArt={};
fetch('art/ally-poses.json').then(r=>r.ok?r.json():null).then(p=>{if(p){allyArt=p;render();}}).catch(()=>{});
fetch('art/patrol-poses.json').then(r=>r.ok?r.json():null).then(p=>{if(p){patrol=p;render();}}).catch(()=>{});
const polygon=t=>[t.x+','+(t.y-t.h),(t.x+t.w)+','+t.y,t.x+','+(t.y+t.h),(t.x-t.w)+','+t.y].join(' ');
const htmlImg=(file,cls,w,size,flip=false)=>'<image class="actorimage '+cls+'" href="art/'+file+'" x="'+(-w/2)+'" y="'+(-size+2)+'" width="'+w+'" height="'+size+'" '+(flip?' transform="scale(-1 1)"':'')+' preserveAspectRatio="xMidYMax meet"/>';
function actor(v){
 const t=pt(v.at),enemy=!!v.opposition,size=(enemy?(v.sprite==='guard'?105:101):105)*(1+(t.y-325)/1080);
 const w=size*1.28,act=anim.find(a=>a.id===v.id),pose=act?.pose??'idle';
 const set=enemy?patrol[v.sprite]:v.id==='mara'?art:allyArt[v.id];
 const poseFile=key=>set?.[key]??set?.idle??(enemy?v.sprite+'-bank.webp':v.id+'-idle.webp');
 const flip=act?.toward?((pt(act.toward).x<t.x)!==enemy):v.facing?((v.facing.x<0)!==enemy):false;
 let movement='';
 if(act?.path?.length>1&&!reduced.matches){
  const p=act.path.map(xy);
  if(act.arc&&p.length===2){const [a,b]=act.path.map(pt);p.splice(1,0,(a.x+b.x)/2+' '+((a.y+b.y)/2-48));}
  movement='<animateTransform attributeName="transform" type="translate" values="'+p.join(';')+'" dur="'+act.time+'ms" fill="freeze"/>';
 }
 const phased=v.id==='mara'&&!reduced.matches&&['walk','swing'].includes(pose);
 const paintFrames=pose==='walk'?[0,1,2,3]:[4,5,6,7];
 const painting=phased?paintFrames.map((n,i)=>htmlImg('sprint/mara-'+n+'.webp',(pose==='walk'?'sprint-frame s':'strike-frame s')+i,w*1.10,size*1.06,flip)).join(''):pose==='walk'?htmlImg(poseFile('walk'),'walkstep',w,size,flip)+htmlImg(poseFile('idle'),'walkidle',w,size,flip):htmlImg(poseFile(pose),'',w,size,flip);
 const f=v.facing,angle=f?Math.atan2(f.y,f.x)*180/Math.PI:0;
 const facing=enemy?'<path class="facing-tick" transform="rotate('+angle+')" d="M16 -4l7 4-7 4"/>':'';
 const toxin=v.poison?'<g class="venom-on-unit"><path d="M-13 -36q-8 -12 -2 -24m26 40q9 -14 1 -28"/><circle cx="-12" cy="-28" r="2"/><circle cx="11" cy="-37" r="2.5"/></g>':'';
 const wound=v.bleed?'<path class="bleed-mark" d="M-9 -38l15 -10m-8 16 10-7"/>':'';
 return '<g class="actor '+(enemy?'enemy ':'')+(act?.hit?'hit':'')+'" data-unit="'+v.id+'" transform="translate('+xy(v.at)+')">'+movement+'<ellipse aria-hidden="true" cx="4" cy="5" rx="'+(w*.38)+'" ry="9" fill="url(#shade)"/>'+facing+painting+toxin+wound+'<path class="hp" d="M-15 '+(-size-5)+'h30"/><path class="hpfill" d="M-15 '+(-size-5)+'h'+(v.hp/v.max*30)+'"/></g>';
}
const hazard=id=>s.ice[id]?' ice':s.fire[id]?' burning':s.ash[id]?' scorched':'';
function scenery(){
 const fire=Object.keys(s.fire).filter(id=>pt(id).zone===zone).map(id=>'<g transform="translate('+xy(id)+')"><path class="effect-fire" d="M-12 2Q-21 -4 -11 -20c2 9 6 10 7 1 8-7 7-18 9-20 1 18 11 24 9 37Q7 12-12 2Z"/><path class="effect-fire" d="M-4 6Q-8 0-1 -13q0 6 5 7l2-9q8 9 2 20Z" fill="#ffeab2"/></g>').join('');
 const ice=Object.keys(s.ice).filter(id=>pt(id).zone===zone).map(id=>'<polygon points="'+polygon(pt(id))+'" fill="#98d5dd70" stroke="#caece7" stroke-width="1.6"/>').join('');
 const venom=Object.keys(s.venom).filter(id=>pt(id).zone===zone).map(id=>'<g class="venom-pool" transform="translate('+xy(id)+')"><ellipse rx="25" ry="9"/><path d="M-16 1Q-5 -7 7 -3T18 -2M-8 4Q2 0 10 3"/></g>').join('');
 const dust=Object.keys(s.ash).filter(id=>pt(id).zone===zone).map(id=>'<ellipse transform="translate('+xy(id)+')" rx="21" ry="9" fill="#25271e65"/>').join('');
 let moment='';
 if(!fx&&mode==='boulder'&&!lock){
  moment=[...E.cells.values()].filter(t=>t.zone===zone&&E.canCast(s,'boulder',t.id)).map(t=>{
   const path=E.boulderRoute(t.id);
   return '<polyline class="roll-guide" points="'+path.map(k=>{const u=pt(k);return u.x+','+u.y}).join(' ')+'"/>'+path.slice(1).map(k=>'<circle class="roll-dot" cx="'+pt(k).x+'" cy="'+pt(k).y+'" r="4"/>').join('');
  }).join('');
 }
 if(fx&&pt(fx.at)?.zone===zone){
  const {x,y}=pt(fx.at);
  if(fx.kind==='lightning')moment='<defs><radialGradient id="cast-falloff" gradientUnits="userSpaceOnUse" cx="'+x+'" cy="'+(y-35)+'" r="420"><stop offset="0" stop-color="#111d2f" stop-opacity="0"/><stop offset=".36" stop-color="#111d2f" stop-opacity=".07"/><stop offset="1" stop-color="#101726" stop-opacity=".65"/></radialGradient></defs><rect class="scene-dim" width="1000" height="563" fill="url(#cast-falloff)"/><g class="lightning-scene" transform="translate('+xy(fx.at)+')"><ellipse class="river-glint" cy="31" cx="40" rx="135" ry="24" fill="url(#spell-light)"/><ellipse class="light-splash" cy="-28" rx="113" ry="98" fill="url(#spell-light)"/><path class="bolt-bloom" d="M-34 -187 -27 -148 -4 -124 -17 -98 10 -78 -1 -57 12 -38 0 0 M-17 -98 -37 -88 -55 -57 -76 -52 M-1 -57 24 -65 42 -35"/><path class="fx-lightning" d="M-34 -187 -27 -148 -4 -124 -17 -98 10 -78 -1 -57 12 -38 0 0 M-17 -98 -37 -88 -55 -57 -76 -52 M-1 -57 24 -65 42 -35"/><path class="ember-wake" d="M-19 -3l-12 -22m19 30 2-27m13 19 14-29m-3 31 25-14" stroke="#ffc58a" stroke-width="2" fill="none"/><ellipse class="impact-ring" rx="39" ry="13" fill="none" stroke="#f4d8a9" stroke-width="2"/></g>';
  if(fx.kind==='venom'){const o=pt(fx.from);moment='<path class="venom-thread" d="M'+o.x+' '+(o.y-48)+'Q'+((o.x+x)/2)+' '+((o.y+y)/2-85)+' '+x+' '+(y-20)+'" pathLength="100"/><g class="venom-splash" transform="translate('+xy(fx.at)+')"><ellipse rx="29" ry="11"/><path d="M-15 -2q8-14 16-3t15-4"/></g>';}
  if(fx.kind==='rend'||fx.kind==='back'){
   const o=pt(fx.from),mirror=o&&o.x>x?-1:1;
   moment='<g transform="translate('+xy(fx.at)+')"><g transform="scale('+mirror+' 1)"><path class="combat-slash '+(fx.kind==='rend'?'crimson':'rear')+'" pathLength="100" d="'+(fx.kind==='rend'?'M-24 -27Q-2 -53 29 -58M-14 -20Q1 -43 27 -48':'M-40 -17Q-35 -52 8 -63Q22 -66 34 -55')+'"/></g></g>';
  }
  if(fx.kind==='strike'||fx.kind==='leap')moment='<path class="effects-blow" transform="translate('+xy(fx.at)+')" d="M-26 -26Q6 -49 26 -41 8 -37 -18 -23Z" fill="#ffe3a6" opacity=".9"/>';
  if(fx.kind==='boulder'&&fx.path){
   const o=pt(fx.from),motion=reduced.matches?'':'<animateTransform attributeName="transform" type="translate" values="'+[xy(fx.at),...fx.path.map(xy)].join(';')+'" keyTimes="0;.26;.5;.73;1" dur="620ms" fill="freeze"/>';
   const final=reduced.matches?fx.path.at(-1):fx.at;
   moment='<path class="boulder-tether" d="M'+o.x+' '+(o.y-45)+' Q'+((o.x+x)/2)+' '+((o.y+y)/2-45)+' '+x+' '+(y-13)+'"/><g transform="translate('+xy(final)+')">'+motion+'<ellipse cy="4" rx="18" ry="7" fill="#14221990"/><g class="rolling-boulder"><path d="M-16 2l-6-13 5-13 16-8 16 7 7 13-3 14-14 6Z" fill="#767b5d" stroke="#343e2b" stroke-width="2"/><path d="M-15-22 -1-28 10-21 2-14-14-13Z" fill="#aab599"/></g></g>';
  }
 }
 const bolts=anim.filter(a=>a.archer&&pt(a.from)?.zone===zone&&pt(a.to)?.zone===zone).map(a=>{
  const f=pt(a.from),t=pt(a.to);
  return '<path class="fx-arrow" d="M'+f.x+' '+(f.y-56)+' Q'+((f.x+t.x)/2)+' '+((f.y+t.y)/2-80)+' '+t.x+' '+(t.y-42)+'" fill="none"/>';
 }).join('');
 return dust+ice+fire+venom+moment+bolts;
}
function render(){
 const active=pick(),area=E.zones[zone],nextZone=(zone+1)%E.zones.length,other=E.zones[nextZone];
 document.querySelector('#zone-title').textContent=area.name;
 document.querySelector('#objective').textContent=s.mission==='archive'&&s.claim?'Ledger in hand · Return to the gate trail':C.routeInfo[s.mission].goal;
 document.querySelector('#mapzone').textContent='Scout';
 document.querySelector('#mapzone').setAttribute('aria-label','Scout '+other.name);
 document.querySelector('#terrain-art').setAttribute('href','art/'+area.art);
 document.querySelector('.water').style.display=zone?'none':'';
 const moves=mode==='move'&&!lock?E.walkable(s):new Map();
 fields.innerHTML=[...E.cells.values()].filter(t=>t.zone===zone).map(t=>{
  const e=E.enemyAt(s,t.id),f=E.friendAt(s,t.id),target=!lock&&(mode==='strike'?E.mayStrike(s,t.id):mode!=='move'&&E.canCast(s,mode,t.id)),m=moves.has(t.id);
  const label=t.name+', level '+t.z+(f?', '+f.name+(f.id===s.active?', selected':''):'')+(e?', '+e.name+' '+e.hp+' health':'')+((e??f)?.poison?', poisoned':'')+((e??f)?.bleed?', bleeding':'')+(s.venom[t.id]?', venom pool':'')+hazard(t.id)+(m?', reachable':'')+(target?', '+(mode==='strike'?'strike target':'terrain target'):'');
  const back=target&&['strike','rend'].includes(mode)&&E.isBackAttack(s,t.id);
  const gate=['w','aa','ar','ga'].includes(t.id);
  return '<polygon class="tile '+(t.id===active.at?'selected ':'')+(back?'rear-target ':target?'target ':'')+(gate?' exit-tile':'')+'" data-id="'+t.id+'" data-valid="'+m+'" points="'+polygon(t)+'" pointer-events="all" role="button" tabindex="'+((m||target||f)?'0':'-1')+'" aria-label="'+label+(back?', back attack':'')+'"><title>'+label+(back?', Back attack +4':'')+'</title></polygon>';
 }).join('');
 const visible=[...s.party.filter(v=>v.hp>0||anim.some(a=>a.id===v.id)),...s.foes.filter(e=>e.hp>0||anim.some(a=>a.id===e.id)).map(e=>({...e,opposition:true}))];
 actors.innerHTML=visible.filter(v=>pt(v.at).zone===zone).sort((a,b)=>pt(a.at).y-pt(b.at).y).map(actor).join('');
 effects.innerHTML=scenery();
 record.textContent='TURN '+String(s.round).padStart(2,'0')+' · '+active.job.toUpperCase();
 document.querySelector('#actorname').textContent=active.name;meter.max=active.max;meter.value=active.hp;
 meter.setAttribute('aria-label',active.name+' health');document.querySelector('.portrait img').setAttribute('src','art/'+active.id+'-idle.webp');
 roster.innerHTML=s.party.map(v=>'<button type="button" data-ally="'+v.id+'" aria-pressed="'+(v.id===s.active)+'" class="'+(v.acted?'spent':'')+'" '+(lock||!v.hp?'disabled':'')+'><img alt="" src="art/'+v.id+'-idle.webp"><span>'+v.name.split(' ')[0]+'</span><small>'+v.hp+'/'+v.max+' HP</small></button>').join('');
 for(const b of commands.querySelectorAll('[data-mode]')){b.setAttribute('aria-pressed',b.dataset.mode===mode);b.disabled=lock||!!s.result||(b.dataset.mode==='move'?(active.moved||active.acted):active.acted);}
 end.disabled=lock;end.innerHTML=s.result==='win'?'Return to camp <span aria-hidden="true">›</span>':s.result==='loss'?'Retry at camp <span aria-hidden="true">↻</span>':'Enemy turn <span aria-hidden="true">›</span>';
 terrain.setAttribute('aria-expanded',showPowers);powers.hidden=!showPowers;
 if(showPowers){
  const generic=[...(active.job==='Duelist'?['rend']:[]),'venom','ember','frost','lightning','boulder','shove'],sk=E.jobs[active.job].skill;
  const names=[...new Set([sk,...generic,...(s.mission==='ford'?[]:['claim'])])];
  powers.innerHTML=names.map(k=>'<button type="button" data-power="'+k+'" aria-pressed="'+(mode===k)+'" '+(active.acted||lock||s.result||s.magic[k]===0?'disabled':'')+'>'+powerNames[k]+(s.magic[k]===undefined?'':' · '+s.magic[k])+'</button>').join('');
 }
 feedback.textContent=notice||(s.result==='win'?'Mission complete. Return to camp to continue.':s.result==='loss'?'The squad is down. Return to camp to change jobs.':mode==='strike'?'Tap a gold-highlighted enemy within reach.':mode==='move'?(zone===pt(active.at).zone?'Choose a squad member, then tap mint tiles to move.':'Scouting another area. Tap Focus to return to your unit.'):powerHints[mode]);
}
function centre(){
 if(!small.matches){view.scrollLeft=0;return;}
 const t=pt(pick().at);view.scrollLeft=Math.max(0,world.offsetWidth*(zone===t.zone?t.x:500)/1000-view.clientWidth*.49);
}
function actionFraming(list){
 const visible=id=>id&&pt(id)?.zone===zone;
 const acts=list.filter(a=>a?.id),positions=[];
 const unitPosition=id=>[...s.party,...s.foes].find(u=>u.id===id)?.at;
 for(const e of acts){for(const id of [unitPosition(e.id),e.toward,e.from,e.to])if(visible(id))positions.push(pt(id));}
 if(fx&&visible(fx.at))positions.push(...[fx.at,fx.from,...(fx.path??[])].filter(visible).map(pt));
 const walk=acts.find(a=>a.path?.filter(visible).length>1&&!a.arc&&!a.hit);
 const path=walk?.path.filter(visible).map(pt)??[];
 if(!positions.length&&visible(pick().at))positions.push(pt(pick().at));
 return {points:positions,path};
}
function animate(list,time,done){
 clearTimeout(timer);lock=true;anim=list;
 if(!reduced.matches){world.classList.add('fitted');view.scrollLeft=0;}
 render();
 camera.play({...actionFraming(list),duration:time});
 timer=setTimeout(()=>{anim=[];fx=null;lock=false;world.classList.toggle('fitted',!closePlan);if(closePlan)centre();done?.();render()},reduced.matches?0:time+80);
}
function travel(){
 let other=E.walkable(s);
 return [...other.keys()].find(id=>pt(id).zone!==zone);
}
function target(id){
 if(lock||s.result)return;
 const active=pick(),friend=E.friendAt(s,id);
 if(friend&&friend.id!==active.id&&['move','strike'].includes(mode)){switchAlly(friend.id);return;}
 if(mode==='move'){
  const p=E.move(s,id);
  if(!p){notice='That tile isn’t reachable this turn.';render();return;}
  const old=zone;zone=pt(id).zone;
  const path=p.filter(v=>pt(v).zone===zone);const time=Math.max(180,170*(path.length-1));
  notice=old!==zone?active.name+' reaches '+E.zones[zone].name+'.':'Move complete. Strike, use terrain, or end your turn.';
  if(old!==zone){camera.reset();centre();}
  animate([{id:active.id,path,pose:'walk',time,toward:id}],time,()=>{mode='strike';if(!world.classList.contains('fitted'))centre()});
 }else if(mode==='strike'){
  const hit=E.strike(s,id);
  if(!hit){notice='Move next to an enemy to strike.';render();return;}
  notice=(hit.back?'Back attack! ':'')+active.name+' hit '+hit.enemy.name+' for '+hit.damage+'.';fx={kind:hit.back?'back':'strike',at:id,from:active.at};
  animate([{id:active.id,pose:'swing',toward:id,archer:hit.shooter,from:active.at,to:id},{id:hit.enemy.id,pose:'recoil',hit:true,toward:active.at}],365);
 }else{
  const r=E.cast(s,mode,id);
  if(!r){notice=powerHints[mode];render();return;}
  fx=r;notice=r.message;
  const list=r.targets.map(t=>({id:t.id,pose:'recoil',hit:true}));
  if(['venom','rend','boulder'].includes(r.kind))list.push({id:active.id,pose:'swing',toward:id});
  if(r.jump)list.push({id:active.id,path:r.jump,arc:true,time:420,pose:'swing'});
  if(r.push){let a=list.find(v=>v.id===r.push.id);if(a){a.path=r.push.path;a.time=300;}}
  animate(list,r.path?620:r.jump?500:r.kind==='lightning'?520:r.kind==='venom'?480:390);
 }
}
fields.addEventListener('click',e=>{const t=e.target.closest('[data-id]');if(t)target(t.dataset.id)});
fields.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const t=e.target.closest('[data-id]');if(t){e.preventDefault();target(t.dataset.id);}}});
commands.addEventListener('click',e=>{const x=e.target.closest('[data-mode]');if(x&&!x.disabled){mode=x.dataset.mode;notice='';render()}});
terrain.addEventListener('click',()=>{showPowers=!showPowers;render()});
powers.addEventListener('click',e=>{const button=e.target.closest('[data-power]');if(button&&!button.disabled){mode=button.dataset.power;notice='';render();}});
function switchAlly(id){
 if(lock||!E.select(s,id))return;
 zone=pt(pick().at).zone;mode='move';notice='';render();centre();
}
roster.addEventListener('click',e=>{const b=e.target.closest('[data-ally]');if(b&&!b.disabled)switchAlly(b.dataset.ally)});
function openCamp(){
 if(lock)return;
 if(s.result==='win'){C.complete(progress,s.mission);C.persist(progress);}
 campContent.innerHTML=C.campHTML(progress,s,pick());
 if(!camp.open)camp.showModal();
}
document.querySelector('#camp').addEventListener('click',openCamp);
function deploy(){
 const mission=C.chapter(progress);
 s=E.reset({mission,job:progress.job,kit:progress.kit});
 zone=pt(pick().at).zone;mode='move';notice='';showPowers=false;
 if(camp.open)camp.close();render();centre();
}
camp.addEventListener('change',e=>{
 if(e.target.id==='job-select'&&E.jobs[e.target.value])progress.job=e.target.value;
 else if(e.target.id==='kit-select'&&progress.inventory.includes(e.target.value))progress.kit=e.target.value;
 else return;
 C.persist(progress);campContent.innerHTML=C.campHTML(progress,s,pick());camp.querySelector('#'+e.target.id)?.focus();
});
camp.addEventListener('click',e=>{
 const a=e.target.closest('[data-camp]')?.dataset.camp;if(!a)return;
 if(a==='close'){camp.close();return;}
 if(a==='archive'||a==='ferry'){if(C.choose(progress,a)){C.persist(progress);openCamp();}return;}
 if(a==='replay'){if(confirm('Start over and clear both campaign choices and equipment?')){progress=C.initial();C.persist(progress);deploy();}return;}
 if(a==='deploy'){
  if(!s.result&&s.round>1&&s.mission===C.chapter(progress)&&!confirm('Restart this mission with the selected loadout?'))return;
  deploy();
 }
});
end.addEventListener('click',()=>{
 if(lock)return;if(s.result){openCamp();return;}
 const events=E.next(s),walk=events.filter(a=>a.path),hits=events.filter(a=>a.hit),burns=events.filter(a=>a.fire||a.poison||a.bleed>0);
 const visibleWalk=walk.map(a=>({...a,path:a.path.filter(id=>pt(id).zone===zone),pose:'walk',toward:a.path.at(-1),time:325})).filter(a=>a.path.length>1);
 notice=hits.length?'The patrol dealt '+hits.reduce((a,c)=>a+c.damage,0)+' total damage.':burns.length?'Hazards and statuses dealt '+burns.reduce((n,a)=>n+(a.bleed||a.damage||0),0)+' damage.':'The enemy patrols reposition.';
 mode='move';
 function fight(){
  const attacking=hits.filter(h=>pt(h.from).zone===zone).map(h=>({...h,pose:'swing',toward:h.to}));
  if(attacking.length||burns.length){
   const struck=new Set([...hits.map(h=>h.target),...burns.map(x=>x.id)]);
   for(const id of struck)attacking.push({id,pose:'recoil',hit:true});
   animate(attacking,360);
  }else render();
 }
 if(visibleWalk.length)animate(visibleWalk,325,fight);else fight();
});
document.querySelector('#focus').addEventListener('click',()=>{zone=pt(pick().at).zone;camera.reset();closePlan=true;world.classList.remove('fitted');notice='';render();centre()});
document.querySelector('#fit').addEventListener('click',()=>{camera.reset();closePlan=false;world.classList.add('fitted');view.scrollLeft=0});
document.querySelector('#mapzone').addEventListener('click',()=>{
 if(lock)return;
 const via=mode==='move'?travel():null;
 if(via){target(via);return;}
 camera.reset();zone=(zone+1)%E.zones.length;notice='';render();centre();
});
stage.dataset.variant='riverbank';render();requestAnimationFrame(()=>{centre();if(['choice','done'].includes(progress.phase))openCamp()});
