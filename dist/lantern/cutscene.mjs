import {atmosphere} from '../v5/film/atmosphere.mjs';
import {qualityMode} from '../shrine/resolution.mjs';
import {filmClock,filmScale} from '../v5/film/cadence.mjs';
import {soundtrack} from './film-score.mjs';
import {byId,ending as conclusions,limits} from './story.mjs';
import {voiceClip} from './voices/index.mjs';
import {icon} from '../shrine/icons.mjs';
import {isV4} from '../v3/routes.mjs';
import {saveData} from '../shrine/arrival-frame.mjs';
import {battlePainting} from './loading.mjs';
import {isV5} from '../v5/film/edition.mjs';
import {filmWebGL} from '../v5/webgl.mjs';
import {breathe} from '../v5/film/camera.mjs';

// An establishing view and two inserts for each chapter, in world units.
// [x, y, z, minimum width, height, yaw, elevation]
const views={
 quarry:[[.42,3.17,-3.4,7.7,9.4,-.37,.32],[2.68,1.64,1.63,1.85,2.7,.53,.47],[.79,4.83,-6.04,2.58,3.04,.21,.088]],
 rimeway:[[0,2.34,-2.7,8.9,8.3,.31,.29],[-5,2.1,-3.94,1.67,2.58,-.22,.28],[-1.37,.35,1.49,4.6,4.9,-.52,.59]],
 stormlift:[[.4,3.99,-4.72,8.4,9.8,.27,.26],[0,6.13,-6.13,3.94,3.01,-.38,.06],[.37,1.87,1.68,1.3,1.91,-.51,.28]],
 firebird:[[0,5.73,-2.65,8.9,11.2,-.2,.13],[0,7.78,-2.14,2.65,3.78,.29,.07],[1.58,3.39,-6.5,5.39,6.62,-.23,.17]],
 rampart:[[.05,2.81,-2.64,6.08,8.84,-.26,.34],[-.446,3.27,-3.99,1.32,1.46,-.19,.27],[0,2.99,-3.49,4.54,4.84,.44,.32]],
 seedvault:[[-1.92,2.9,-2.93,9.54,9.27,-.52,.35],[-6,1.19,0,2.79,3.67,.48,.33],[5.51,3.16,-6.25,4.1,5.71,.23,.18]],
 daybreak:[[0,4.28,-3.45,8.04,10.86,.27,.35],[-.12,3.92,-3.31,4.69,5.39,-.44,.26],[0,1.43,1.05,6.3,7.99,-.24,.73]]
};
// Give each exchange a title distinct from the map objective.
const titles={
 quarry:['The Old Aqueduct','The Other End'],rimeway:['Two Taps','The Back of the Book'],
 stormlift:['A Yard Short','The Last Hook'],firebird:['A Fistful of Ash','One More Crossing'],
 rampart:['A Line for Petar','Room for an Answer'],seedvault:['The Dry Sacks','An Hour for the Pears'],
 daybreak:['Six Feet Short','Half a Page'],kiln:['Three Knocks','The Roof'],mooring:['The Carts','An Apple Tree']
};
const notes={Mara:1.20,Tovin:1.28,Ivo:1.16,Sela:1.15,Petar:1.21,Sera:1.20};
const smooth=t=>t*t*(3-2*t);
export function scenePlan(id,ending=false){
 const chapter=byId(id);
 if(!chapter)throw new RangeError('Unknown Lantern chapter '+id);
 const lines=ending?conclusions[id]:chapter.opening;
 const shots=[{index:0,start:0,duration:ending?2.16:id==='firebird'||limits[id]?3.24:2.82}];
 let duration=shots[0].duration;
 lines.forEach(([speaker,line],i)=>{
  const clip=voiceClip(id,ending,i);
  const strike=id==='firebird'&&ending&&i===5;
  const length=Math.max(clip.duration+(strike?1.83:.24),line.length/18,2.64)+(i===lines.length-1?.72:0);
  shots.push({index:i+1,start:duration,duration:length,speaker,line,clip});
  duration+=length;
 });
 return {id,ending,chapter,shots,duration,title:titles[id][Number(ending)]};
}

// Place the company on the dry southern apron. At daybreak the river
// covers that apron, so Sera and Mara move to the western bank instead.
function marks(b,plan){
 if(plan.marks)return plan.marks;
 if(plan.id==='firebird'&&plan.ending)return {
  Mara:['F10',.74],Petar:['G10',Math.PI/2],Tovin:['I10',-1.11],Sera:['J10',-.79],
  Ivo:['G10',.45],Sela:['I10',-.77]
 };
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
// Cuts are part of the seekable exchange. Even when the camera is
// locked, the listener can look from a speaker to the thing they name.
const cutaways={
 'quarry-in':{2:[.462,[-4.056,1.278,4.259,.918,1.06,.116,.614]],3:[.48,2],5:[.54,1]},'quarry-out':{1:[.54,2],5:[.59,0]},
 'rimeway-in':{1:[.54,1],3:[.5,[5,1.17,-2.5,2.36,2.94,.39,.357]]},'rimeway-out':{1:[.61,2]},
 'stormlift-in':{1:[.54,[-.744,1.356,4.093,.91,1.125,.34,.231]],3:[.47,0],5:[.54,1]},'stormlift-out':{1:[.48,2],5:[.57,1]},
 'firebird-in':{1:[.58,1],2:[.51,0],5:[.49,[0,1.44,1,1.64,2.14,.37,.25]],6:[.54,[-5,2.21,-1,1.74,2.13,-.41,.2]]},
 'firebird-out':{1:[.47,2],3:[.56,[.79,1.374,4.18,1.23,1.38,-.72,.24]],
  5:[.51,[.419,1.56,3.951,1.21,1.43,.2,.17]],6:[.43,[-.27,1.604,3.99,2.2,1.93,-.117,.19]],
  7:[0,2],8:[.6,2],10:[.51,[.19,1.46,1.07,5.67,4.8,.24,.68]]},
 'rampart-in':{1:[.53,1],6:[.6,2]},'rampart-out':{3:[.54,2],5:[.62,0]},
 'seedvault-in':{1:[.54,1],3:[.62,[6.01,1.291,.08,2.533,2.67,-.427,.456]],4:[.47,2],5:[.61,0]},'seedvault-out':{1:[.61,2],4:[.48,1]},
 'daybreak-in':{3:[.49,1],4:[.47,0],7:[.62,[-4,2.36,-1.5,2.24,2.34,.33,.32]],8:[.59,[.213,1.49,3.8,1.142,1.34,.198,.203]]},
 'daybreak-out':{2:[.52,0],3:[0,2],7:[.56,[-4.59,2.671,-.114,.95,1.18,.2,1.063]],
  8:[0,[-4.59,2.686,-.114,.99,1.19,.25,1.17]],10:[.7,0]},
 'kiln-in':{1:[.58,1]},'kiln-out':{2:[.57,2]},
 'mooring-in':{1:[.54,1]},'mooring-out':{1:[.61,2]}
};
// The opening move travels from a story landmark towards the conflict.
// The final view is also the starting point for the later wide insert.
const approach={
 quarry:[3.02,1.45,-1.71,-.34],rimeway:[-3.59,-.76,1.48,.37],
 stormlift:[-3.13,1.21,-.78,-.31],firebird:[.43,1.27,1.82,.448],
 rampart:[-1.42,-.95,2.25,-.4],seedvault:[-2.47,-.642,2.31,.45],
 daybreak:[1.71,2.17,-1.02,-.407],kiln:[-2.69,-1.54,1.61,.39],mooring:[1.52,-2.15,2.21,-.379]
};
export function sceneView(b,plan,shot,p,aspect,reduce=false){
 const {id,ending}=plan,subject=shot.speaker;
 const frames=views[id]??workshopViews(b);
 const insert=cutaways[id+(ending?'-out':'-in')]?.[shot.index];
 const focus=insert&&p>=insert[0];
 let x,y,z,w,h,yaw,pitch;
 const u=reduce?.5:smooth(focus?(p-insert[0])/(1-insert[0]):insert?p/insert[0]:p);
 if(!subject||focus){
  const wide=ending&&id==='firebird'?[1.1,3.7,-4.7,8,9,.36,.25]:frames[0];
  const scene=focus?(Array.isArray(insert[1])?insert[1]:frames[insert[1]]):wide;
  [x,y,z,w,h,yaw,pitch]=scene;
  if(!ending&&id==='firebird'&&focus&&!reduce){
   // Follow the launch through its bank, then cut wide enough to see
   // both the crest of the dive and the shadow crossing the gate.
   if(shot.index===1){
    const rise=smooth(Math.max(0,Math.min(1,(p-.612)/.248)));
    const bank=Math.sin(Math.PI*smooth(Math.max(0,Math.min(1,(p-.603)/.357))));
    x-=2.38*bank;y+=2.42*rise;z+=2.22*rise;
    w+=2.09*rise+.67*bank;h+=1.38*rise;
    if(isV5()){
     // The long diorama neck clears the gate ahead of the wings.
     // Lead the first downbeat, then settle as the body catches up.
     const climb=smooth(Math.max(0,Math.min(1,(p-.59)/.13)));
     const settle=smooth(Math.max(0,Math.min(1,(p-.735)/.174)));
     const room=1-smooth(Math.min(1,(p-.58)/.07));
     y+=.345+.838*climb*(1-settle)+.103*room;
     w+=1.28;h+=1.39;
    }
   }
   if(shot.index===2){
    y+=2.03-.75*u;h+=1.62;w+=.86;
    // The diorama's gold halo rises over the gate on the recovery.
    if(isV5())y+=.78*smooth(Math.max(0,Math.min(1,(p-.805)/.105)));
   }
  }
  if(!subject&&!ending){
   const [dx,dy,dz,arc]=approach[id],offset=reduce?0:1-u;
   // The crest projects almost two world units above the head joint.
   if(id==='firebird'){w=11.2;h=12.9}
   x+=dx*offset;y+=dy*offset;z+=dz*offset;
   yaw+=arc*offset;pitch+=.069*offset;
   const span=Math.max(w,h*aspect)*(.946-.267*offset);
   return {look:[x,y-.012*span/aspect,z],span,yaw,pitch};
  }
  const sign=yaw<0?-1:1;
  yaw+=sign*(u-.5)*.21;
  pitch+=.054*(.5-u);
  const retreat=ending&&shot===plan.shots.at(-1);
  const span=Math.max(w,h*aspect)*(retreat?.91+.28*u:1.084-.13*u);
  return {look:[x,y-(subject?.114:.012)*span/aspect,z],span,yaw,pitch};
 }
 if(subject==='Dask'){
  [x,y,z]=b.point(b.spawn.boss);
  y+=ending?1.87:2.092;z+=ending?.79:.215;
  yaw=(id==='rampart'?-.26:.31)+.14*u+(shot.index>3?-.17:0);pitch=ending?.067:.087;
  w=1.69;h=1.81;
 }else{
  const [tile,face]=marks(b,plan)[subject];
  [x,y,z]=b.point(tile);
  const sign=Math.sign(face);
  const offset=subject==='Mara'?.08:0;
  x+=offset*Math.cos(face);y+=notes[subject];z-=offset*Math.sin(face);
  yaw=face-sign*(.48-.19*u);
  pitch=.105-.044*u;
  w=shot.index%3===0?1.23:.975;h=shot.index%3===0?1.49:1.12;
 }
 // Place eyes above the captions on a phone. A wider screen can reveal
 // shoulders and some of the setting without cropping the crown or hood.
 const span=Math.max(w,h*aspect)*(1.084-.164*u);
 return {look:[x,y-(aspect>2?.169:.127)*span/aspect,z],span,yaw,pitch};
}
export function stageState(b,plan,s){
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
export async function company(world,b,plan,direct){
 const {art,cast}=world;
 if(!art?.actors||!cast?.heroes)return;
 const speaks=name=>plan.shots.some(s=>s.speaker===name);
 const slots=marks(b,plan),guests={},used=new Set();
 const {animate}=await import('../shrine/motion.mjs');
 let pair;
 if(speaks('Petar')){
  const {answer}=await import('../shrine/foreshore-quarry-answer.mjs');
  const figure=isV5()?(await import('../v5/film/mason.mjs')).stonecutter:undefined;
  pair=answer(art,art.actors,[0,0,0],art.paint,figure);
  pair.petar.scale.setScalar(1.17);
  pair.tovin.root.visible=speaks('Tovin');
 }
 if(speaks('Tovin')){
  guests.Tovin=pair?.tovin||(await import('../shrine/companions.mjs')).recruit('guard',art);
  // Only dress the visible ferryman. At Lantern Gate the director
  // copies Little Hen from his wrist for the bell strike below.
  if(globalThis.document?.documentElement?.dataset?.edition==='v3'){
   const kit=await import('../v2/tovin.mjs').catch(()=>null);
   if(kit){
    kit.dressTovin(guests.Tovin,art);
    (await import('../shrine/companion-weave.mjs')).markSleeves?.(guests.Tovin);
   }
  }
  guests.Tovin.root.scale.setScalar(1);
  guests.Tovin.sword.visible=false;
 }
 if(speaks('Sera')&&plan.id!=='firebird')guests.Sera=(await import('../varda/film-residents.mjs')).resident('scribe',art);
 function place(name,root){
  const [tile,face]=slots[name];
  root.position.set(...b.point(tile));root.rotation.y=face;used.add(tile);
 }
 for(const [name,actor] of Object.entries(guests))place(name,actor.root);
 if(pair)place('Petar',pair.petar);
 const actors={Mara:cast.heroes.mara,Ivo:cast.heroes.ivo,Sela:cast.heroes.sela,...guests};
 const stage={world,b,plan,slots,pair,actors};
 const gesture=direct?await direct(stage):(await import('./film-actors.mjs')).directScene(stage);
 // Standalone films also build Ivo and Sela from scratch. Give them
 // the same bounded first-frame wait as the visiting speakers.
 let director;
 if(isV5()){
  const [{dressCast},{petarVoice,daskVoice},{createDirector,lineTrack}]=await Promise.all([
   import('../v5/film/dress.mjs'),import('../v5/film/speakers.mjs'),import('../v5/film/acting.mjs')]);
  dressCast(art,actors,{job:world.state?.units.find(u=>u.id==='mara')?.loadout?.job});
  // Petar's voice rig also finishes his hair and coat.
  const voices={},anchors={};
  const eye=(tile,h)=>{const [x,y,z]=b.point(tile);return [x,y+h,z]};
  if(pair){
   voices.Petar=petarVoice(pair.petar,art.paint);
   anchors.Petar=eye(slots.Petar[0],1.3);
  }
  if(speaks('Dask')){
   // The Heroic miller arrives after the company, so find him on the first frame.
   voices.Dask=daskVoice(world.cast.crown?.root??art.stage);
   anchors.Dask=eye(b.spawn.boss,2);
  }
  director=createDirector({shots:plan.shots,voice:lineTrack,voices,anchors,
   cast:Object.entries(actors).filter(([,a])=>a).map(([name,actor])=>({name,actor}))});
 }
 await Promise.all([pair?.ready,...Object.values(actors).map(a=>a?.ready)]);
 return (shot,p,t,reduce,view)=>{
  const beat=reduce?0:Math.sin(Math.PI*p);
  if(pair){
   if(director)pair.tick(t,reduce,false,0,{shot,p,plan});
   else{
    pair.tick(t,reduce,false,0);
    // The working grip is shared with the quarry strike.
    pair.mallet.rotation.z=-.98-beat*.053;
    pair.mallet.rotation.x=.66+.07*beat;
    const head=pair.petar.getObjectByName('Petar · stonecutter');
    if(head&&shot.speaker==='Petar')head.rotation.x+=beat*(.072*Math.sin(t*4.1)-.063);
   }
  }
  for(const [name,a] of Object.entries(actors)){
   if(!a)continue;
   if(guests[name]){
    if(a!==pair?.tovin)animate(a,t);
   }else{
    a.root.visible=!used.has(slots[name][0]);
    if(!a.root.visible)continue;
    // The battle renderer caches a still pose. Re-sample it before adding
    // the film's gesture, or a resize / seek would keep tilting the head.
    if(reduce&&!world.board)animate(a,t);
   }
   if(a.sword)a.sword.visible=false;
   if(name==='Tovin'&&a.guard&&!plan.ending&&!direct)a.guard.visible=true;
   if(a.guard&&plan.ending&&name==='Mara')a.guard.visible=false;
   if(shot.speaker!==name||!a.neck)continue;
   const lookUp=plan.id==='firebird'||plan.id==='stormlift';
   if(director){
    if(lookUp)a.neck.rotation.x-=.19*beat;
   }else{
    a.neck.rotation.y+=.14*beat*Math.sin(1.37*t);
    a.neck.rotation.x+=beat*((lookUp?-.19:.03)+.057*Math.sin(t*5.04)+.043*Math.sin(t*3.37));
    a.torso.rotation.x+=beat*(name==='Sera'?.092:.049);
   }
   if(name==='Tovin'&&plan.id==='firebird')a.arms[0].shoulder.rotation.x-=.43*beat;
  }
  gesture?.(shot,p,t,reduce,view);
  director?.apply(shot,p,t,{reduce,authored:name=>{
   // Preserve the wrist targets for the map, mallet, wire, book and
   // shield. The special preludes have their own glances and blocking.
   if(plan.filmId?.endsWith('-prelude'))return 'watch';
   if(name==='Mara'&&['quarry','daybreak'].includes(plan.id))return 'contact';
   if(name==='Ivo'&&['stormlift','mooring'].includes(plan.id))return 'prop';
   if(name==='Tovin'&&['firebird','seedvault'].includes(plan.id))return 'contact';
   if(name==='Sera'&&plan.id==='daybreak'&&plan.ending)return 'contact';
   if(!plan.ending&&['Sela','Mara'].includes(name))return 'prop';
  }});
 };
}

const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const button=(cmd,title,glyph,label='')=>'<button type="button" data-film="'+cmd+'" aria-label="'+title+'" title="'+title+'">'+
 (glyph?icon(glyph):'')+(label?'<span>'+label+'</span>':'')+'</button>';
function frame(root,plan,edition,reduce,replay){
 const {chapter,shots,duration,id,ending}=plan;
 const dialog=document.createElement('dialog');
 dialog.className='cinema lantern-film is-ready'+(reduce?' is-reduced':'');
 dialog.dataset.filmId=plan.filmId??id+(ending?'-out':'-in');
 // The act preludes lead to another film. Only opening reels lead to battle.
 const battle=isV4()&&dialog.dataset.filmId.endsWith('-in');
 const exit=replay?'Close':battle?'Skip to battle':'Skip';
 dialog.dataset.edition=String(edition);dialog.dataset.renderer='loading';
 dialog.tabIndex=-1;dialog.open=true;
 dialog.setAttribute('aria-label',(plan.title||chapter.title)+' · Cutscene');
 dialog.innerHTML='<div class="cine-picture" aria-hidden="true"><canvas></canvas></div>'+
  '<div class="cine-flash"></div><div class="cine-shade"></div>'+
  '<div class="cine-head"><div class="cine-brand"><div class="cine-seal">'+icon('sun')+'</div><div>'+
  '<small>Act '+(chapter.act===4?'IV':'V')+' · '+chapter.title+'</small><h2>'+(plan.title||chapter.subtitle)+'</h2></div></div>'+
  '<div class="cine-tools">'+button('voice','Mute English dialogue','','EN')+button('sound','Enable music and effects','muted')+
  button('exit',exit,'',exit)+'</div></div>'+button('listen','Enable English dialogue','sound','Tap for voices')+
  '<div class="cine-foot"><div class="cine-delay" hidden><span role="status">Loading the 3D scene…</span>'+
  button('illustrated','Play illustrated version','quill','Play illustrated version')+'</div>'+
  '<div class="cine-lines" role="status" aria-atomic="true" aria-live="polite" hidden>'+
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
export async function playScene(root,{id,edition='2',ending=false,profile,go,reduce,prefs={},sound=false,step,ready,replay=false}={},direction){
 const v5=isV5();
 const plan=direction?.plan??scenePlan(id,ending);
 const camera=direction?.view??sceneView;
 step?.('scene');
 if(!root||typeof document==='undefined'||typeof window==='undefined'){
  ready?.();return ()=>{};
 }
 reduce??=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 const quality=v5?qualityMode(prefs.quality):'ultra';
 const scale=!reduce&&quality==='auto'?filmScale():null;
 const dialog=frame(root,plan,edition,reduce,replay),q=sel=>dialog.querySelector(sel);
 const canvas=q('canvas'),caption=q('.cine-lines'),timer=q('time'),slider=q('input'),flash=q('.cine-flash'),delay=q('.cine-delay');
 const action=cmd=>q('[data-film="'+cmd+'"]');
 const life=new AbortController(),{signal}=life;
 const listen=(el,key,fn)=>el.addEventListener(key,fn,{signal});
 const due=filmClock(v5,16);
 let air,world,generation=0,started=false,paused=false,drag=false,raf=0,stamp=null,lastUI=-1,heldView;
 let time=0,shot=plan.shots[0],displayed,aspect=1,still=false,waiting=false,illustrated=false,recovery;
 function playing(){return started&&!waiting&&!paused&&!drag&&!recovery&&!document.hidden&&!signal.aborted}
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
  change('sound',music?'Mute music and effects':'Enable music and effects',music?'sound':'muted');
  action('sound').setAttribute('aria-pressed',String(music));
  change('listen',status==='unavailable'?'Retry voices':'Tap for voices','sound',true);
  action('listen').hidden=status!=='blocked'&&status!=='unavailable';
  if(recovery&&['ready','off','unavailable'].includes(status))finishRecovery(status==='ready');
 },signal,edition);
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
  if(started&&!waiting&&shot.clip&&!recovery){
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
 function hold(value){
  const release=waiting&&!value;
  const refocus=release&&document.activeElement===action('illustrated');
  waiting=value;delay.hidden=!value;
  dialog.classList.toggle('is-waiting',value);
  if(refocus)dialog.focus({preventScroll:true});
  if(release&&started)resume();
 }
 function fallback(error,pending=false){
  if(signal.aborted)return;
  if(error)console.warn('Playing Lantern dialogue over the chapter painting.',error);
  still=true;
  canvas.hidden=true;
  dialog.classList.toggle('is-still',!pending);
  dialog.dataset.renderer=pending?'loading':'painting';
  resize();
  if(!pending){
   world?.dispose();world=null;
   if(v5&&!reduce&&!air)air=atmosphere(q('.cine-picture'));
  }
  hold(pending);
 }
 function draw(force=false,seeked=false){
  shot=plan.shots.findLast(s=>s.start<=time);
  const p=Math.min(1,(time-shot.start)/shot.duration),changed=displayed!==shot;
  if(changed){
   displayed=shot;dialog.dataset.shot=String(shot.index);
   if(still&&direction?.painting)resize();
   if(shot.place)q('.cine-brand small').textContent='Epilogue · '+shot.place;
   caption.hidden=!shot.line;
   q('.cine-lines strong').textContent=shot.speaker??'';
   q('blockquote').textContent=shot.line??'';
   change('prev',shot.index?'Previous':'Restart',shot.index?'left':'replay');
   change('next',shot===plan.shots.at(-1)?replay?'Close':'Continue':'Next','right',true);
   if(!reduce&&shot.line&&playing()&&!seeked)caption.animate?.([{opacity:.45},{opacity:1}],{duration:170});
  }
  if(changed||seeked)score.sync(seeked);
  if(!v5||force||changed||time-lastUI>.075){
   lastUI=time;
   slider.value=String(time);
   const elapsed=clock(time)+' / '+clock(plan.duration);
   if(timer.textContent!==elapsed){timer.textContent=elapsed;slider.setAttribute('aria-valuetext',elapsed)}
   q('.cine-track').style.setProperty('--played',100*time/plan.duration+'%');
  }
  if(!reduce){
   const fadeIn=1-time/.57,fadeOut=1-(plan.duration-time)/(plan.fadeOut||.51);
   flash.style.opacity=String(waiting||paused||drag?0:Math.max(0,fadeIn,fadeOut));
  }
  air?.draw(time,plan.filmId==='daybreak-epilogue'?'hearing':id);
  if(!world)return;
  let view=camera(world.board,plan,shot,p,aspect,reduce);
  const moment=reduce?2.47:time+.81;
  if(v5)view=breathe(view,{time:moment,local:time-shot.start,reduce,shot});
  // Reduced motion holds a composition between cuts. Insert shots still
  // change with the script, even when their voice continues unbroken.
  if(reduce){
   const key=shot.index+' '+view.span+' '+view.look;
   if(!force&&key===heldView)return;
   heldView=key;
  }
  try{
   if(changed&&!view.continuous&&scale?.cut())sizeStage();
   world.draw({shot,p,time:moment,view,reduce});
  }catch(error){fallback(error)}
 }
 function sizeStage(){
  const w=Math.max(1,dialog.clientWidth),h=Math.max(1,dialog.clientHeight);
  aspect=w/h;
  const density=scale?.value??Math.min(window.devicePixelRatio||1,2,Math.sqrt(3100000/(w*h)));
  world.resize(w,h,density,quality);
 }
 function resize(){
  if(still){
   Object.assign(q('.cine-picture').style,direction?.painting?.(shot,window)??scenePainting(id,window));
   air?.resize();return;
  }
  if(!world)return;
  try{sizeStage()}
  catch(error){fallback(error)}
  if(started)draw(true);
 }
 function loop(now){
  raf=0;if(!playing())return;
  // A slow first shader compile or a suspended tab must not skip whole
  // speeches. Resync the voice to the displayed line after a long frame.
  const elapsed=Math.max(0,(now-(stamp??now))/1000);stamp=now;
  time+=Math.min(.4,elapsed);
  if(time>=plan.duration){finish();return}
  if(world)scale?.sample(elapsed*1000);
  if(due(now,reduce||still&&!air))draw(false,elapsed>.4);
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
  if(!started&&!world&&!still){fallback(null,true);openCurtain?.()}
  const held=!!recovery;
  cancelRecovery();
  time=Math.max(0,Math.min(plan.duration-.001,at));stamp=null;
  draw(true,true);
  if(held)resume();
 }
 function control(cmd){
  if(cmd==='exit'){finish();return}
  if(cmd==='illustrated'&&waiting){
   illustrated=true;generation++;
   fallback();return;
  }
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
 listen(slider,'lostpointercapture',drop);
 listen(slider,'blur',drop);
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
 // A WebView may deliver no pointerup when its host app goes away
 // during a scrub. Pause and loading holds are independent of dragging.
 listen(document,'visibilitychange',()=>{
  if(document.hidden)drag=false;
  resume();
 });
 listen(window,'resize',resize);
 listen(window,'pagehide',cleanup);
 // Keep Skip reachable even while the arrival frame covers the player.
 const cover=root.ownerDocument?.querySelector('#load.battle-arrival:not([hidden])');
 const shortcut=cover&&action('exit').cloneNode(true);
 if(shortcut){
  dialog.inert=true;
  shortcut.className='lantern-film-skip';
  cover.append(shortcut);
  listen(shortcut,'click',finish);
  listen(window,'keydown',event=>{
   if(!started&&event.key==='Escape'){event.preventDefault();finish()}
  });
  signal.addEventListener('abort',()=>shortcut.remove(),{once:true});
 }
 // A slow stage leaves the clock parked at the start, or the user's
 // selected caption. A deliberate illustrated play bypasses late results.
 let openCurtain;
 listen(canvas,'webglcontextlost',event=>{
  if(illustrated)return;
  event?.preventDefault?.();generation++;
  fallback();openCurtain?.();
 });
 listen(canvas,'webglcontextrestored',()=>{if(!signal.aborted&&!illustrated)setup()});
 score.prime();
 async function setup(){
  const take=++generation;
  const current=()=>!signal.aborted&&take===generation;
  const progress=key=>{if(current()&&!started)step?.(key)};
  try{
   if((!direction?.stage||direction.requiresWebGL)&&!filmWebGL(canvas)){fallback();return}
   const stage=direction?.stage??(await import('./film-stage.mjs')).makeFilmStage;
   if(!current())return;
   const built=direction?.stage?await stage(canvas,progress):await stage(canvas,plan,profile,progress,direction?.cast);
   if(!current()){built?.dispose();return}
   if(!built){fallback();return}
   const joining=still;
   world=built;still=false;
   // Size and paint behind the illustration, then reveal a complete frame.
   resize();
   if(still||!current())return;
   if(!started)draw(true);
   if(still||!current())return;
   air?.remove();air=null;
   canvas.hidden=false;
   dialog.classList.toggle('is-still',false);
   dialog.dataset.renderer='3d';
   hold(false);
   if(joining&&!reduce)canvas.animate?.([{opacity:0},{opacity:1}],{duration:420});
  }catch(error){if(current())fallback(error)}
 }
 let timeout;
 const curtain=new Promise(resolve=>{
  openCurtain=resolve;
  timeout=setTimeout(()=>{if(!world&&!still)fallback(null,true);resolve()},12000);
  signal.addEventListener('abort',resolve,{once:true});
 });
 await Promise.race([setup(),curtain]);
 clearTimeout(timeout);openCurtain=null;
 if(shortcut){shortcut.remove();dialog.inert=false}
 if(signal.aborted)return cleanup;
 if(still)draw(true);
 started=true;
 ready?.();dialog.focus({preventScroll:true});resume();
 return cleanup;
}
