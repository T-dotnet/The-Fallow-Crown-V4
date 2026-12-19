import {byId,ending as conclusions,limits} from './story.mjs';
import {voiceClip} from './voices/index.mjs';
import {icon} from '../shrine/icons.mjs';
import {saveData} from '../shrine/arrival-frame.mjs';
import {battlePainting} from './loading.mjs';

// An establishing view and two inserts for each chapter, in world units.
// [x, y, z, minimum width, height, yaw, elevation]
const views={
 quarry:[[.42,3.17,-3.4,7.7,9.4,-.37,.32],[2.68,1.64,1.63,1.85,2.7,.53,.47],[.79,4.83,-6.04,2.58,3.04,.21,.088]],
 rimeway:[[0,2.34,-2.7,8.9,8.3,.31,.29],[-5,2.1,-3.94,1.67,2.58,-.22,.28],[-1.37,.35,1.49,4.6,4.9,-.52,.59]],
 stormlift:[[.4,3.99,-4.72,8.4,9.8,.27,.26],[0,6.13,-6.13,3.94,3.01,-.38,.06],[.37,1.87,1.68,1.3,1.91,-.51,.28]],
 firebird:[[0,5.73,-2.65,8.9,11.2,-.2,.13],[0,7.78,-2.14,2.65,3.78,.29,.07],[1.58,3.39,-6.5,5.39,6.62,-.23,.17]],
 rampart:[[.05,2.81,-2.64,6.08,8.84,-.26,.34],[-.446,3.11,-3.99,1.32,1.46,-.19,.27],[0,2.99,-3.49,4.54,4.84,.44,.32]],
 seedvault:[[-1.92,2.9,-2.93,9.54,9.27,-.52,.35],[-6,1.19,0,2.79,3.67,.48,.33],[5.51,3.16,-6.25,4.1,5.71,.23,.18]],
 daybreak:[[0,4.28,-3.45,8.04,10.86,.27,.35],[-.12,3.92,-3.31,4.69,5.39,-.44,.26],[0,1.43,1.05,6.3,7.99,-.24,.73]]
};
const notes={Mara:1.20,Tovin:1.28,Ivo:1.16,Sela:1.15,Petar:1.21,Sera:1.20};
const smooth=t=>t*t*(3-2*t);
export function scenePlan(id,ending=false){
 const chapter=byId(id);
 if(!chapter)throw new RangeError('Unknown Lantern chapter '+id);
 const lines=ending?conclusions[id]:chapter.opening;
 const shots=[{index:0,start:0,duration:1.84}];
 let duration=shots[0].duration;
 lines.forEach(([speaker,line],i)=>{
  const clip=voiceClip(id,ending,i);
  const length=Math.max(clip.duration+.24,line.length/18,2.64)+(i===lines.length-1?.72:0);
  shots.push({index:i+1,start:duration,duration:length,speaker,line,clip});
  duration+=length;
 });
 return {id,ending,chapter,shots,duration};
}

// Place the company on the dry southern apron. At daybreak the river
// covers that apron, so Sera and Mara move to the western bank instead.
function marks(b,plan){
 if(plan.marks)return plan.marks;
 const west=plan.id==='daybreak'&&plan.ending;
 const left=west?'C6':b.party[0],right=west?'E6':b.party[1];
 const lead=west?'D6':b.home;
 return {Mara:[lead,plan.shots[1].speaker==='Sela'?.56:-.39],
  Petar:[plan.id==='rimeway'?left:right,plan.id==='rimeway'?.85:-.38],
  Ivo:[left,.43],Sela:[right,-.55],Tovin:[left,.61],Sera:[plan.id==='firebird'?right:left,plan.id==='firebird'?-.6:.37]};
}
// Village commissions share the same stage, using the workshop, its first
// control and the far bank instead of the fixed vistas on the main road.
function workshopViews(b){
 const [x,y,z]=b.point(b.home),[a,h,c]=b.vista??[x,y+3,z-6];
 const [i,j,k]=b.point(b.controls?.[0]??b.home);
 return [[(a+x)/2,(h+y)/2,(c+z)/2,7.4,8.35,-.31,.37],
  [i,j+.56,k,2.43,2.56,.44,.48],[a-1.02,h-.37,c+2.8,4.82,5.3,-.35,.14]];
}
export function sceneView(b,plan,shot,p,aspect,reduce=false){
 const {id,ending}=plan,subject=shot.speaker;
 const [opening,detail,release]=views[id]??workshopViews(b);
 const focus=shot.index===1&&p>.61&&shot.duration>4;
 const egg=id==='firebird'&&!ending&&shot.index===2&&p>.59;
 const vista=ending&&id==='daybreak'&&shot.index===2&&p>.72;
 let x,y,z,w,h,yaw,pitch;
 const u=reduce?.5:smooth(focus?(p-.61)/.39:egg?(p-.59)/.41:vista?(p-.72)/.28:p);
 if(!subject||focus||egg||vista){
  const wide=ending&&id==='firebird'?[1.1,3.7,-4.7,8,9,.36,.25]:opening;
  const scene=egg?[0,1.44,1,1.64,2.14,.37,.25]:vista?opening:!subject?wide:ending?release:detail;
  [x,y,z,w,h,yaw,pitch]=scene;
  const sign=yaw<0?-1:1;
  yaw+=sign*(u-.5)*.21;
  pitch+=.054*(.5-u);
  const span=Math.max(w,h*aspect)*(vista?.88+.28*u:1.084-.13*u);
  return {look:[x,y-(subject?.094:.012)*span/aspect,z],span,yaw,pitch};
 }
 if(subject==='Dask'){
  [x,y,z]=b.point(b.spawn.boss);
  y+=ending?1.87:2.092;z+=ending?.79:.215;
  yaw=(id==='rampart'?-.26:.31)+.14*u;pitch=ending?.067:.087;
  w=1.69;h=1.81;
 }else{
  const [tile,face]=marks(b,plan)[subject];
  [x,y,z]=b.point(tile);
  const sign=Math.sign(face);
  const offset=subject==='Mara'?.08:0;
  x+=offset*Math.cos(face);y+=notes[subject];z-=offset*Math.sin(face);
  yaw=face-sign*(.48-.19*u);
  pitch=.105-.044*u;
  w=.96;h=1.12;
 }
 // Place eyes above the captions on a phone. A wider screen can reveal
 // shoulders and some of the setting without cropping the crown or hood.
 const span=Math.max(w,h*aspect)*(1.084-.164*u);
 return {look:[x,y-(aspect>2?.169:.127)*span/aspect,z],span,yaw,pitch};
}
function stageState(b,plan,s){
 const slots=marks(b,plan);
 s.intents=[];
 for(const u of s.units){
  if(u.side==='hero'){
   const [tile,yaw]=slots[u.name.split(' ')[0]];
   u.at=tile;u.face=yaw;
  }
  if(plan.ending&&u.side==='enemy'){
   u.hp=u.id==='boss'&&limits[plan.id]?limits[plan.id]:0;
   if(u.egg)u.cracked=true;
  }
 }
 if(plan.ending){
  s.result='win';s.bells=[...b.controls];s.broken=[];
  if(b.id==='rimeway')s.frozen=b.crossings.flat();
  if(b.id==='daybreak')s.breached=true;
 }
 return s;
}

// Reuse Petar's mallet and the archivist's rolled vellum. Only build a
// guest's rig on the days they speak. All nodes share the scene lifetime.
async function company(world,b,plan,direct){
 const {art,cast}=world;
 if(!art?.actors||!cast?.heroes)return;
 const speaks=name=>plan.shots.some(s=>s.speaker===name);
 const slots=marks(b,plan),guests={},used=new Set();
 const {animate}=await import('../shrine/motion.mjs');
 let pair;
 if(speaks('Petar')){
  const {answer}=await import('../shrine/foreshore-quarry-answer.mjs');
  pair=answer(art,art.actors,[0,0,0],art.paint);
  pair.petar.scale.setScalar(1.17);
  pair.tovin.root.visible=speaks('Tovin');
 }
 if(speaks('Tovin')){
  guests.Tovin=pair?.tovin||(await import('../shrine/companions.mjs')).recruit('guard',art);
  guests.Tovin.root.scale.setScalar(1);
  guests.Tovin.sword.visible=false;
 }
 if(speaks('Sera'))guests.Sera=(await import('../varda/film-residents.mjs')).resident('scribe',art);
 function place(name,root){
  const [tile,face]=slots[name];
  root.position.set(...b.point(tile));root.rotation.y=face;used.add(tile);
 }
 for(const [name,actor] of Object.entries(guests))place(name,actor.root);
 if(pair)place('Petar',pair.petar);
 const actors={Mara:cast.heroes.mara,Ivo:cast.heroes.ivo,Sela:cast.heroes.sela,...guests};
 const gesture=direct?await direct({world,b,plan,slots,pair,actors}):null;
 return (shot,p,t,reduce)=>{
  const beat=reduce?0:Math.sin(Math.PI*p);
  if(pair){
   pair.tick(t,reduce,false,0);
   // The working grip is shared with the quarry strike. Settle the
   // shaft outwards around the grip so the iron clears his eyeline.
   pair.mallet.rotation.z=-.98-beat*.053;
   pair.mallet.rotation.x=.66+.07*beat;
   const head=pair.petar.getObjectByName('Petar · stonecutter');
   if(head&&shot.speaker==='Petar')head.rotation.x+=beat*(.072*Math.sin(t*4.1)-.063);
  }
  for(const [name,a] of Object.entries(actors)){
   if(!a)continue;
   if(guests[name]){
    if(a!==pair?.tovin)animate(a,t);
   }else{
    a.root.visible=!used.has(slots[name][0]);
    if(!a.root.visible)continue;
   }
   if(a.sword)a.sword.visible=false;
   if(a.guard&&plan.ending&&name==='Mara')a.guard.visible=false;
   if(shot.speaker!==name||!a.neck)continue;
   const lookUp=plan.id==='firebird'||plan.id==='stormlift';
   a.neck.rotation.y+=.14*beat*Math.sin(1.37*t);
   a.neck.rotation.x+=beat*((lookUp?-.19:.03)+.057*Math.sin(t*5.04)+.043*Math.sin(t*3.37));
   a.torso.rotation.x+=beat*(name==='Sera'?.092:.049);
   if(name==='Tovin'&&plan.id==='firebird')a.arms[0].shoulder.rotation.x-=.43*beat;
  }
  gesture?.(shot,p,t,reduce);
 };
}

// Both recordings are short and independently seekable. Only a deliberate
// retry restarts a line. Delayed decodes follow the player's latest seek.
function soundtrack(plan,sound,read,notify,signal){
 const key='fallow.cinema.english.1',buffers=new Map(),pending=new Set(),missing=new Set();
 const score=new URL('../shrine/sound/music.mp3',import.meta.url).href;
 let ctx,voice,music,spoken=true,failed=false;
 try{spoken=localStorage.getItem(key)!=='off'}catch{}
 function stop(source){
  if(source){try{source.stop()}catch{}source.disconnect()}
 }
 function quiet(){stop(voice);stop(music);voice=music=null}
 function source(track,offset,bed=false){
  const node=ctx.createBufferSource();
  node.buffer=track;node.loop=bed;
  if(bed){
   const gain=ctx.createGain();gain.gain.value=.115;
   node.connect(gain);gain.connect(ctx.destination);
   node.onended=()=>gain.disconnect();
  }else node.connect(ctx.destination);
  node.start(0,offset);
  return node;
 }
 function sync(reset=false){
  if(signal.aborted)return;
  // A failed first recording can be retried during the establishing shot.
  const requested=read().shot.clip?.url??plan.shots[1].clip.url;
  const state=!spoken?'off':failed||ctx?.state==='closed'||missing.has(requested)?'unavailable':
   ctx?.state!=='running'?'blocked':buffers.has(requested)?'ready':'loading';
  notify(state,sound);
  // The notification may restore the first frame of a spoken line.
  const {playing,shot,time}=read(),url=shot.clip?.url;
  if(!playing||ctx?.state!=='running'){quiet();return}
  if(reset||!sound){stop(music);music=null}
  const bed=buffers.get(score);
  if(sound&&bed&&!music)music=source(bed,time%bed.duration,true);
  if(reset||!spoken||voice?.buffer!==buffers.get(url)){stop(voice);voice=null}
  const track=buffers.get(url);
  if(spoken&&track&&!voice&&time-shot.start<track.duration)voice=source(track,Math.max(0,time-shot.start));
 }
 async function load(url){
  if(pending.has(url)||buffers.has(url)||missing.has(url))return;
  pending.add(url);
  try{
   const r=await fetch(url,{signal});
   if(!r.ok)throw Error('Missing audio');
   const buffer=await ctx.decodeAudioData(await r.arrayBuffer());
   if(!signal.aborted)buffers.set(url,buffer);
  }catch{missing.add(url)}
  pending.delete(url);sync();
 }
 function prime(){
  if(signal.aborted)return;
  if(!spoken&&!sound){sync();return}
  if(!ctx||ctx.state==='closed'){
   if(ctx){ctx.onstatechange=null;quiet()}
   try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    ctx=new Audio();failed=false;
    ctx.onstatechange=()=>sync();
   }catch{ctx=null;failed=true;sync();return}
  }
  if(ctx.state!=='running'){
   try{ctx.resume()?.catch(()=>{})}catch{}
  }
  if(spoken)for(const s of plan.shots)if(s.clip)load(s.clip.url);
  if(sound)load(score);
  sync();
 }
 signal.addEventListener('abort',()=>{
  quiet();buffers.clear();
  if(ctx){ctx.onstatechange=null;ctx.close().catch(()=>{})}
 },{once:true});
 function retry(){
  if(!spoken||signal.aborted)return;
  for(const s of plan.shots)if(s.clip)missing.delete(s.clip.url);
  prime();
 }
 return {sync,prime,retry,quiet,toggle(keyName){
  if(keyName==='voice'){
   spoken=!spoken;
   try{localStorage.setItem(key,spoken?'on':'off')}catch{}
   if(spoken)return retry();
  }else if(keyName==='sound')sound=!sound;
  prime();
 }};
}

const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const button=(cmd,title,glyph,label='')=>'<button type="button" data-film="'+cmd+'" aria-label="'+title+'" title="'+title+'">'+
 (glyph?icon(glyph):'')+(label?'<span>'+label+'</span>':'')+'</button>';
function frame(root,plan,edition,reduce){
 const {chapter,shots,duration,id,ending}=plan;
 const dialog=document.createElement('dialog');
 dialog.className='cinema lantern-film is-ready'+(reduce?' is-reduced':'');
 dialog.dataset.filmId=plan.filmId??id+(ending?'-out':'-in');
 dialog.dataset.edition=String(edition);
 dialog.tabIndex=-1;dialog.open=true;
 dialog.setAttribute('aria-label',chapter.title+' · Cutscene');
 dialog.innerHTML='<div class="cine-picture" aria-hidden="true"><canvas></canvas></div>'+
  '<div class="cine-flash"></div><div class="cine-shade"></div>'+
  '<div class="cine-head"><div class="cine-brand"><div class="cine-seal">'+icon('sun')+'</div><div>'+
  '<small>Act '+(chapter.act===4?'IV':'V')+' · '+chapter.title+'</small><h2>'+chapter.subtitle+'</h2></div></div>'+
  '<div class="cine-tools">'+button('voice','Mute English dialogue','','EN')+button('sound','Enable music','muted')+
  button('exit','Skip','','Skip')+'</div></div>'+button('listen','Enable English dialogue','sound','Tap for voices')+
  '<div class="cine-foot"><div class="cine-lines" role="status" aria-atomic="true" aria-live="polite" hidden>'+
  '<strong></strong><blockquote></blockquote></div><div class="cine-controls">'+
  button('prev','Restart','replay')+button('pause','Pause','pause')+
  '<div class="cine-track"><div class="cine-bar" aria-hidden="true">'+
  shots.slice(1).map(s=>'<i style="left:'+100*s.start/duration+'%"></i>').join('')+
  '</div><input type="range" min="0" max="'+duration+'" step="0.01" value="0" aria-label="Cutscene position"></div>'+
  '<time></time>'+button('next','Next','right','Next')+'</div></div>';
 dialog.querySelector('[data-film=listen]').hidden=true;
 root.replaceChildren(dialog);
 return dialog;
}

// Use the same full-frame painting and phone focus as the arrival screen.
// A failed renderer must not spend an extra request on a metered connection.
export function scenePainting(id,view=globalThis){
 if(saveData(view))return {backgroundImage:'radial-gradient(ellipse at 60% 24%,#245167,#122e40 48%,#06121d 94%)'};
 const {image,crop,portrait}=battlePainting(id);
 return {backgroundImage:'url("'+image+'")',backgroundSize:'cover',
  backgroundPosition:view.matchMedia?.('(max-aspect-ratio:1/1)')?.matches?portrait:crop};
}

// Completion belongs to the route controller. Disposing a player, including
// during a route replacement, must never write a victory or advance a film.
export async function playScene(root,{id,edition='2',ending=false,profile,go,reduce,sound=false,step,ready}={},direction){
 const plan=direction?.plan??scenePlan(id,ending);
 const camera=direction?.view??sceneView;
 step?.('scene');
 if(!root||typeof document==='undefined'||typeof window==='undefined'){
  ready?.();return ()=>{};
 }
 reduce??=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 const dialog=frame(root,plan,edition,reduce),q=sel=>dialog.querySelector(sel);
 const canvas=q('canvas'),caption=q('.cine-lines'),timer=q('time'),slider=q('input'),flash=q('.cine-flash');
 const action=cmd=>q('[data-film="'+cmd+'"]');
 const life=new AbortController(),{signal}=life;
 const listen=(el,key,fn)=>el.addEventListener(key,fn,{signal});
 let world,b,state,act,started=false,paused=false,drag=false,raf=0,stamp=null,lastDraw=-1,heldView;
 let time=0,shot=plan.shots[0],displayed,aspect=1,still=false,recovery;
 function playing(){return started&&!paused&&!drag&&!recovery&&!document.hidden&&!signal.aborted}
 function change(cmd,label,glyph,words=false){
  const el=action(cmd);
  if(el.title===label)return;
  el.title=label;el.setAttribute('aria-label',label);
  if(glyph)el.innerHTML=icon(glyph)+(words?'<span>'+label+'</span>':'');
 }
 const score=soundtrack(plan,sound,()=>({time,shot,playing:playing()}),(status,music)=>{
  const voice=action('voice');
  voice.dataset.state=status;voice.setAttribute('aria-pressed',String(!['off','unavailable'].includes(status)));
  change('voice',status==='off'?'Enable English dialogue':status==='unavailable'?'Retry English dialogue':'Mute English dialogue');
  change('sound',music?'Mute music':'Enable music',music?'sound':'muted');
  change('listen',status==='unavailable'?'Retry voices':'Tap for voices','sound',true);
  action('listen').hidden=status!=='blocked'&&status!=='unavailable';
  if(recovery&&['ready','off','unavailable'].includes(status))finishRecovery(status==='ready');
 },signal);
 function cancelRecovery(){
  clearTimeout(recovery?.timer);recovery=null;
 }
 function finishRecovery(restart){
  const current=shot===recovery.shot;
  cancelRecovery();stamp=null;
  if(restart&&current){time=shot.start;draw(true)}
  if(playing())raf=requestAnimationFrame(loop);
 }
 function retryVoices(){
  if(action('voice').dataset.state==='off')return;
  // Hold only a spoken line. A missing connection must not trap the
  // player here, and a later seek always supersedes this request.
  if(started&&shot.clip&&!recovery){
   cancelAnimationFrame(raf);score.quiet();
   recovery={shot,timer:setTimeout(()=>{cancelRecovery();resume()},4000)};
  }
  score.retry();
 }
 function cleanup(){
  if(signal.aborted)return;
  cancelRecovery();life.abort();cancelAnimationFrame(raf);
  dialog.remove();world?.dispose();world=null;
 }
 function finish(){
  if(signal.aborted)return;
  cleanup();go?.('finished',id);
 }
 function fallback(error){
  if(still||signal.aborted)return;
  still=true;
  if(error)console.warn('Playing Lantern dialogue over the chapter painting.',error);
  canvas.hidden=true;
  dialog.classList.add('is-still');
  resize();
  world?.dispose();world=null;
 }
 function draw(force=false,seeked=false){
  shot=plan.shots.findLast(s=>s.start<=time);
  const p=Math.min(1,(time-shot.start)/shot.duration),changed=displayed!==shot;
  if(changed){
   displayed=shot;dialog.dataset.shot=String(shot.index);
   caption.hidden=!shot.line;
   q('.cine-lines strong').textContent=shot.speaker??'';
   q('blockquote').textContent=shot.line??'';
   change('prev',shot.index?'Previous':'Restart',shot.index?'left':'replay');
   change('next',shot===plan.shots.at(-1)?'Continue':'Next','right',true);
   if(!reduce&&shot.line&&playing())caption.animate?.([{opacity:.45},{opacity:1}],{duration:170});
  }
  if(changed||seeked)score.sync(seeked);
  slider.value=String(time);
  const elapsed=clock(time)+' / '+clock(plan.duration);
  if(timer.textContent!==elapsed){timer.textContent=elapsed;slider.setAttribute('aria-valuetext',elapsed)}
  q('.cine-track').style.setProperty('--played',100*time/plan.duration+'%');
  if(!reduce)flash.style.opacity=String(paused||drag?0:Math.max(0,1-(plan.duration-time)/.47));
  if(!world)return;
  const view=camera(b,plan,shot,p,aspect,reduce);
  const moment=reduce?2.47:time+.81;
  // Reduced motion holds a composition between cuts. Insert shots still
  // change with the script, even when their voice continues unbroken.
  if(reduce){
   const key=shot.index+' '+view.span+' '+view.look;
   if(!force&&key===heldView)return;
   heldView=key;
  }
  try{
   world.draw({state,time:moment,view,reduce,clean:true,threats:false,lines:false,redraw:true,
    afterPose:()=>act?.(shot,p,moment,reduce)});
  }catch(error){fallback(error)}
 }
 function resize(){
  if(still){Object.assign(q('.cine-picture').style,scenePainting(id,window));return}
  if(!world)return;
  const w=Math.max(1,dialog.clientWidth),h=Math.max(1,dialog.clientHeight);
  aspect=w/h;
  try{world.resize(w,h,Math.min(window.devicePixelRatio||1,2,Math.sqrt(3100000/(w*h))),'ultra')}
  catch(error){fallback(error)}
  if(started)draw(true);
 }
 function loop(now){
  raf=0;if(!playing())return;
  time+=Math.max(0,(now-(stamp??now))/1000);stamp=now;
  if(time>=plan.duration){finish();return}
  if(now-lastDraw>=1000/(still||reduce?16:32)){draw();lastDraw=now}
  raf=requestAnimationFrame(loop);
 }
 function resume(){
  stamp=null;cancelAnimationFrame(raf);
  if(playing()){
   score.prime();raf=requestAnimationFrame(loop);
  }else score.sync();
 }
 function seek(at){
  if(at>=plan.duration&&!drag){finish();return}
  const held=!!recovery;
  cancelRecovery();
  time=Math.max(0,Math.min(plan.duration-.001,at));stamp=null;
  draw(true,true);
  if(held)resume();
 }
 function control(cmd){
  if(cmd==='exit'){finish();return}
  if(cmd==='listen'||cmd==='voice'&&action('voice').dataset.state==='unavailable')retryVoices();
  else if(cmd==='voice'||cmd==='sound')score.toggle(cmd);
  if(cmd==='pause'){
   paused=!paused;
   dialog.classList.toggle('is-paused',paused);
   change('pause',paused?'Play':'Pause',paused?'play':'pause');
   flash.style.opacity='0';resume();
  }
  if(cmd==='next'||cmd==='prev'){
   const target=plan.shots[shot.index+(cmd==='next'?1:-1)];
   seek(target?.start??(cmd==='next'?plan.duration:0));
  }
 }
 function drop(){if(drag){drag=false;resume()}}
 listen(dialog,'click',e=>{
  const button=e.target.closest('button');
  if(button)control(button.dataset.film);
  else if(!e.target.closest('.cine-head,.cine-foot'))control('pause');
 });
 listen(dialog,'pointerdown',e=>{if(!e.target.closest('[data-film=listen],[data-film=voice]'))score.prime()});
 listen(slider,'pointerdown',()=>{drag=true;resume()});
 listen(slider,'input',()=>seek(Number(slider.value)));
 listen(window,'pointerup',drop);
 listen(window,'pointercancel',drop);
 listen(dialog,'keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.key==='Tab')return;
  const key=e.key.toLowerCase();
  if(e.target===slider&&['arrowleft','arrowright','home','end'].includes(key))return;
  if(e.target.tagName==='BUTTON'&&(key==='enter'||key===' '))return;
  const cmd=({arrowright:'next',arrowleft:'prev',' ':'pause',enter:'next',m:'sound',v:'voice',escape:'exit'})[key];
  if(cmd){e.preventDefault();if(!e.repeat)control(cmd)}
  else if(key==='home'){e.preventDefault();seek(0)}
 });
 listen(dialog,'cancel',e=>{e.preventDefault();finish()});
 listen(document,'visibilitychange',resume);
 listen(window,'resize',resize);
 listen(window,'pagehide',cleanup);
 listen(canvas,'webglcontextlost',()=>fallback());
 score.prime();
 async function setup(){
  const [editionScene,stage]=await Promise.all([import('../v2/edition.mjs'),import('./scene.mjs')]);
  if(signal.aborted||still)return;
  b=editionScene.board;
  if(b.id!==id)throw Error('The active survey does not match the requested chapter.');
  state=stageState(b,plan,editionScene.rules.start(profile??{}));
  const w=await stage.makeScene(canvas,state,x=>{if(!signal.aborted&&!still)step?.(x)});
  if(signal.aborted||still)w.dispose();
  else{world=w;act=await company(world,b,plan,direction?.cast)}
 }
 // Match the earlier acts' deadline for a stalled context. A late scene
 // cannot take the screen back once the chapter painting is visible.
 let timeout;
 const limit=new Promise(resolve=>{
  timeout=setTimeout(()=>{fallback();resolve()},12000);
  signal.addEventListener('abort',()=>resolve(),{once:true});
 });
 try{await Promise.race([setup(),limit])}catch(error){fallback(error)}
 clearTimeout(timeout);
 if(signal.aborted)return cleanup;
 resize();draw(true);started=true;
 ready?.();dialog.focus({preventScroll:true});resume();
 return cleanup;
}
