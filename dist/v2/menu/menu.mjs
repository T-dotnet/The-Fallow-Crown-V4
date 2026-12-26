import {campaign3,isV4,route as editionURL} from '../../v3/routes.mjs';
import {hasGraphicsChoice,graphicsName,toggleGraphics,tabletopPreferred,toggleBattleView,battleMapsName,toggleBattleMaps} from '../../v5/graphics.mjs';
import {isV5} from '../../v5/film/edition.mjs';
import {movementGuide} from '../../v5/move-preview.mjs';
import {hasBlur,readLens,nextLens,storeLens} from '../../v3/lens/settings.mjs';
import {campaignBookmarks,earlierActs} from '../../varda/bookmark.mjs';
import {unread} from '../diary/progress.mjs';
import {icon} from '../../shrine/icons.mjs';
import {soundtrack} from '../../shrine/media-source.mjs';
import {createVault,slots as v1slots,titleOf} from '../../shrine/vault.mjs';
import {job,rank} from '../../shrine/jobs.mjs';
import {parse,prefix,freshCompany} from '../acts/profile.mjs';
import {keys,snapshot,describe,replaceCampaign,copyCompany} from './records.mjs';
import {battleSettings,toggleSetting} from '../preferences.mjs';
import {offered,unlocked,trials,setHard,battles,dungeonPath} from '../../trials/record.mjs';

const $=q=>document.querySelector(q);
const read=k=>localStorage.getItem(prefix+k);
function get(k){try{return read(k)}catch{return null}}
const panel=$('#panel'),leaves=$('.leaves'),audio=$('audio'),sound=$('#sound');
const version=isV4()?'V2, V3 and Version 5':'V2 and V3';
const status=text=>$('#status').textContent=text;
let parentPanel;
const panelVisible=()=>panel.open||panel.hasAttribute?.('open');
// Older embedded WebKit can style a dialog but has no modal API or
// method="dialog". Keep Cancel as the default on recovery prompts.
function present(sheet){
 if(typeof sheet.showModal==='function'){sheet.showModal();return}
 const prior=document.activeElement;
 const under=sheet!==panel&&panelVisible()?panel:$('#folio');
 under.style.visibility='hidden';
 sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');
 sheet.setAttribute('open','');sheet.style.maxHeight='94vh';
 function close(value){
  sheet.removeAttribute('open');
  sheet.removeEventListener('keydown',escape);
  under.style.visibility='';
  prior?.focus?.({preventScroll:true});
  sheet.returnValue=value;sheet.onclose?.();
 }
 function escape(event){if(event.key==='Escape'){event.preventDefault();close('no')}}
 sheet.addEventListener('keydown',escape);
 const form=sheet.querySelector('form');
 if(form){
  form.onsubmit=event=>{event.preventDefault();close(event.submitter?.value||'no')};
  form.onclick=event=>{
   const button=event.target.closest('button');
   if(button){event.preventDefault();close(button.value)}
  };
 }
 sheet.dismiss=close;
 sheet.querySelector('button')?.focus({preventScroll:true});
}
function show(title,subtitle,html,back){
 parentPanel=campaign3()?back:null;
 $('#panel-title').textContent=title;
 $('#eyebrow').textContent=subtitle;
 leaves.innerHTML=html;
 status('');
 if(!panelVisible())present(panel);
 else if(campaign3())$('#close').focus({preventScroll:true});
 leaves.scrollTop=0;
}
function error(text){
 if(!panelVisible())show('Device storage','The Fallow Crown','');
 status(text);
}
function confirmAction(title,body,ok,run){
 const modal=$('#question');
 const before=keys.map(get),epoch=get('epoch');
 $('#prompt').textContent=title;
 $('#question p').textContent=body;
 $('#question .primary').textContent=ok;
 modal.returnValue='';
 modal.onclose=()=>{
  if(modal.returnValue!=='yes')return;
  if(get('epoch')!==epoch||keys.some((key,i)=>get(key)!==before[i]))
   return error('The autosave changed. Please choose again.');
  run();
 };
 present(modal);
}
function titleBookmarks(prior=describe(snapshot())){
 const points=campaignBookmarks('2');
 // Older visits to an empty early battlefield could mark it as newer
 // than both later books. Only an actual autosave can own Continue.
 if(!prior&&!points.latest){
  const {varda,lantern}=points;
  points.latest=lantern?.updated>(varda?.updated||0)?lantern:varda?.href?varda:null;
 }
 return points;
}
function update(){
 const amount=unread(),badge=$('.unread');
 badge.hidden=!amount;
 badge.textContent=amount;
 badge.setAttribute('aria-label',amount+' unread');
 const prior=describe(snapshot()),{varda,lantern,latest}=titleBookmarks(prior);
 // Finishing The Gilded Thresher points to the capital even before the
 // first Act III order. A resumed earlier game still takes precedence.
 const arrival=prior?.complete&&!varda?.href&&!latest;
 const state=latest||prior;
 // V4's title has no World Map entry.
 const map=$('#map');
 if(map)map.href=editionURL(latest?.map||(arrival?'/varda/?v=2':'/v2/map/'));
 const selected=latest?.chapter||(arrival?'feast':prior?.dest.id);
 $('#chapters').href=editionURL('/v2/acts/')+(selected?'#'+selected:'');
 // Use the same save family as Continue. A new company belongs to Act I.
 if(globalThis.__place&&document.documentElement.dataset.cinema==='v5'){
  let link=$('#company-jobs');
  if(!link){
   link=document.createElement('a');link.id='company-jobs';link.textContent='Company & Jobs';
   $('#new').after(link);
  }
  const route=latest&&latest===lantern?'lantern':arrival||latest&&latest===varda?'varda':'jobs';
  const query=new URLSearchParams({battle:selected||'glassfen'});
  if(route!=='jobs'){query.set('v','3');query.set('screen','jobs')}
  link.href='/v4/'+route+'/?'+query;
 }
 $('#start').hidden=!state;
 $('#new').classList.toggle('primary',!state);
 $('#save').disabled=!state;
 const five=globalThis.document?.documentElement?.dataset?.cinema==='v5';
 if(isV4()||five){
  // A manual save or an import can exist without a Continue destination.
  const vault=createVault();
  const saved=!!(state||varda?.load||lantern?.load||
   [1,2,3,4].some(i=>get('slot.'+i)!==null)||v1slots.some(slot=>vault.get(slot)));
  $('#load').hidden=!saved;
  // With nothing saved, Version 5 shows neither Save nor Load.
  if(five){
   $('#save').hidden=!saved;
   const row=$('#save').parentElement;
   if(row)row.hidden=!saved;
  }
 }
 if(state){
  $('#start').href=arrival?editionURL('/varda/?v=2'):state.href;
  $('#start small').textContent=arrival?'Act III · A Queen for an Hour':latest?latest.title:state.opening==='prologue'?'Prologue':state.dest.title+' · '+(state.ending?'Closing scene':state.pending.length?'Battle in progress':state.dest.act===2?'Act II':'Act I');
 }
}
function replace(data,href){
 if(!replaceCampaign(data))return error('Could not restore this campaign. Check available browser storage and try again.');
 earlierActs();
 location.assign(href);
}
function imports(){
 const vault=createVault();
 const copies=v1slots.map(slot=>[slot,vault.get(slot)]).filter(([,book])=>book);
 if(!copies.length)return;
 const intro=document.createElement('button');
 intro.id='copy-v1';intro.className='setting';
 intro.innerHTML=icon('crown')+'Copy V1 company'+icon('right');
 intro.onclick=()=>{
  const returnToSlots=()=>{slots(false);$('#copy-v1')?.focus()};
  show('Copy V1 company','From this browser','<p>Bring your victories, jobs, skills, companions, equipment, supplies and silver into '+version+'. Ivo and Sela join your roster. Battles in progress stay in V1.</p>',returnToSlots);
  for(const [slot,book] of copies){
   const row=document.createElement('button'),source=slot==='auto'?'Autosave':'Slot '+slot;
   const data=copyCompany(book),p=data.profile;
   row.className='slot from-v1';
   row.innerHTML='<i>'+icon('job-'+p.job)+'</i><div class="entry"><span class="sup">V1 · '+source+'</span><h3>'+titleOf(book.map)+'</h3><span>'+p.cleared.length+' won · '+job(p.job).name+' · Rank '+rank(p)+'</span></div><div class="date">'+p.silver+' silver<b>Copy</b></div>';
   row.onclick=()=>confirmAction('Copy V1 '+source.toLowerCase()+'?',
    'This replaces your '+version+' autosave for Acts I and II, including ongoing battles. Your other acts, V1 game and all manual saves stay intact.',
    'Copy company',()=>replace(data,editionURL('/v2/acts/#'+book.map)));
   leaves.append(row);
  }
  const back=document.createElement('button');back.className='setting';back.innerHTML=icon('left')+'Back to '+version+' saves';
  back.onclick=campaign3()?returnToSlots:()=>slots(false);leaves.append(back);
 };
 leaves.append(intro);
}
function slots(writing){
 show(writing?'Save game':'Load game','Device storage','');
 const third=campaign3(),points=titleBookmarks(),action=writing?'save':'load';
 for(let i=0;i<=4;i++){
  const key='slot.'+i,raw=get(key),data=i?parse(raw):snapshot(),state=describe(data);
  if(isV4()&&!writing&&!state&&(!i||raw===null))continue;
  const row=document.createElement('button'),label=(third?'Acts I–II · ':'')+(i?'Slot '+i:'Autosave');
  row.className='slot';
  row.disabled=writing?!i:!state;
  const stamp=state&&Number.isFinite(data.updated)?new Date(data.updated).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'';
  const action=writing?(!i?'Automatic':raw!==null?'Overwrite':'Save'):state?'Load':'';
  const caption=state?.opening==='prologue'?'Prologue':state?state.dest.title+(state.ending?' · Closing scene':''):i&&raw!==null?'Unreadable save':'Empty slot';
  const progress=state?state.wins+' '+(state.wins===1?'victory':'victories')+' · '+state.pending.length+' ongoing'+(state.profile?' · '+state.profile.silver+' silver':''):'';
  row.innerHTML='<i>'+[icon('replay'),'I','II','III','IV'][i]+'</i><div class="entry"><span class="sup">'+label+'</span><h3>'+caption+'</h3><span>'+progress+'</span></div><div class="date">'+stamp+'<b>'+action+'</b></div>';
  row.onclick=()=>{
   if(!i){
    const active=describe(snapshot());
    return active?location.assign(active.href):slots(false);
   }
   if(get(key)!==raw){slots(writing);return status('This slot changed. Please choose again.')}
   if(!writing)return confirmAction('Load slot '+i+'?','This replaces your Acts I and II autosave. Your other acts and all manual saves stay intact.','Load game',()=>{
    if(get(key)!==raw){slots(false);return status('This slot changed. Please choose again.')}
    replace(data,state.href);
   });
   const save=()=>{
    const current=snapshot();
    if(!describe(current))return error('No active campaign to save.');
    try{
     if(read(key)!==raw)return error('This slot changed. Reopen Save game.');
     localStorage.setItem(prefix+key,JSON.stringify({...current,updated:Date.now()}));
    }catch{return error('Unable to save. Check available storage.')}
    slots(true);
    if(third)leaves.querySelectorAll('button.slot')[i]?.focus();
    status('Campaign saved in slot '+i+'.');
   };
   if(raw!==null)confirmAction('Overwrite slot '+i+'?','Your current '+version+' campaign will replace this manual save.','Overwrite',save);
   else save();
  };
  leaves.append(row);
 }
 const sections=[['lantern','Acts IV &amp; V · The Fallow Crown','lantern'],['varda','Act III · A Queen for an Hour','crown']];
 // Later chapters use their own autosave and slots. Keep the latest one
 // at the top and identify the same destination that Continue offers.
 if(third&&points.latest&&points.latest===points.lantern)sections.reverse();
 for(const [key,label,mark] of sections){
  if(!points[key]?.[action])continue;
  const row=document.createElement('button');
  row.className='setting';
  if(third){
   const current=points[key]===points.latest;
   row.className+=' save-section';
   row.innerHTML=icon(mark)+'<span>'+label+'<small></small></span>'+icon('right');
   row.querySelector('small').textContent=current?'Latest autosave · '+points[key].title:
    points[key].title?'Autosave and slots':'Manual slots';
  }else row.innerHTML=icon(mark)+label+icon('right');
  row.onclick=()=>{
   const href=campaignBookmarks('2')[key]?.[action];
   if(href)location.assign(href);else slots(writing);
  };
  leaves.prepend(row);
 }
 if(!writing)imports();
 leaves.insertAdjacentHTML('beforeend','<p class="fine">'+(third?version+' share saves in this browser. Acts I–II, Act III and Acts IV–V each have their own slots.':'Each slot keeps your '+version+' company, supplies, battles and victories in this browser.')+' Autosave never overwrites your manual saves.</p>');
}
function settings(){
 const prefs=battleSettings();
 const rows=[['sound','Battle sound','sound'],['cinema','Action camera','inspect'],['reduce','Reduced motion','pause'],['fast','Fast battles','play'],['quality','Resolution','sun']];
 show('Settings','The Fallow Crown','<button class="setting" id="theme">'+icon('sound')+'Title music<b></b></button>'+
  rows.map(([id,label,mark])=>'<button class="setting" data-pref="'+id+'">'+icon(mark)+'<span>'+label+'</span><b></b></button>').join('')+
  (isV5()?'<button class="setting" id="battle-maps" aria-describedby="battle-maps-note">'+icon('map')+
   '<span>Battle maps</span><b aria-live="polite">'+battleMapsName()+'</b></button>'+
   '<p class="fine" id="battle-maps-note">Only battle scenery changes. All five Act maps keep their original V5 artwork.</p>'+
   '<button class="setting" id="battle-view" aria-describedby="battle-view-note">'+icon('tiles')+
   '<span>Battle view</span><b aria-live="polite">'+(tabletopPreferred()?'2D':'Auto')+'</b></button>'+
   '<p class="fine" id="battle-view-note">Auto uses 3D when available. Choose 2D for a lighter board with portrait pieces.</p>':'')+
  (hasGraphicsChoice()?'<button class="setting" id="graphics">'+icon('sun')+'<span>Graphics style</span><b aria-live="polite">'+graphicsName()+'</b></button>':'')+
  (campaign3()?'<button class="setting" id="background-blur" aria-label="Background blur" aria-controls="optic" aria-describedby="optic-note">'+
   icon('inspect')+'<span>Background blur</span><b></b></button>'+
   '<button class="setting" id="optic" aria-describedby="optic-note">'+icon('focus')+'<span>'+(isV4()?'Battle lens':'Blur style')+'</span><b aria-live="polite"></b></button>':'')+
  (campaign3()?'<p class="fine" id="optic-note" role="status"></p>':'')+
  '<button class="setting" id="tips">'+icon('info')+'How to play'+icon('right')+'</button>'+
  '<p class="fine">Reduced motion shortens animations and turns off action shots.</p>');
 const graphics=$('#graphics');
 const battleMaps=$('#battle-maps');
 if(battleMaps)battleMaps.onclick=()=>{
  status(toggleBattleMaps()?'':'Could not save the map style. Check device storage.');
  battleMaps.querySelector('b').textContent=battleMapsName();
 };
 const battleView=$('#battle-view');
 if(battleView)battleView.onclick=()=>{
  status(toggleBattleView()?'':'Could not save the battle view. Check device storage.');
  battleView.querySelector('b').textContent=tabletopPreferred()?'2D':'Auto';
 };
 if(graphics)graphics.onclick=()=>{
  status(toggleGraphics()?'':'Could not save the graphics style. Check device storage.');
  graphics.querySelector('b').textContent=graphicsName();
  if(battleMaps)battleMaps.querySelector('b').textContent=battleMapsName();
 };
 const controls=leaves.querySelectorAll('[data-pref]');
 const blur=$('#background-blur'),lens=$('#optic');
 function paint(){
  for(const b of controls){
   const id=b.dataset.pref;
   if(id!=='quality')b.setAttribute('aria-pressed',prefs[id]);
   b.querySelector('b').textContent=id==='quality'?{auto:'Adaptive',low:'Performance',high:'High'}[prefs.quality]:prefs[id]?'On':'Off';
  }
  if(lens)describe();
 }
 for(const b of controls)b.onclick=()=>{
  const stored=toggleSetting(prefs,b.dataset.pref);
  status(stored?'':'Settings could not be saved. Check device storage.');
  paint();
 };
 paint();
 function describe(){
  const mode=readLens(),enabled=hasBlur(mode);
  blur.setAttribute('aria-pressed',String(enabled));
  blur.querySelector('b').textContent=enabled?'On':'Off';
  lens.hidden=!isV4()&&!enabled;
  lens.querySelector('b').textContent={gentle:'Gentle',action:'Action',sharp:'Sharp',low:'Low'}[mode];
  const note=enabled&&prefs.reduce?'Reduced motion pauses background blur. ':'';
  $('#optic-note').textContent=note+{
   gentle:'Gentle softens the edges of wide views and the background during close-ups.',
   action:'Action softens the background only during action close-ups past 1.6× zoom.',
   sharp:'The entire battlefield stays sharp, even during close-ups.',
   low:'Low keeps the battlefield sharp and lowers the camera to show the figures in profile.'
  }[mode];
 }
 if(lens){
  const change=control=>{
   const mode=readLens();
   const saved=storeLens(nextLens(mode,control),mode);
   status(saved?'':'Could not save your blur settings. Check device storage.');
   describe();
  };
  blur.onclick=()=>change('blur');
  lens.onclick=()=>change(isV4()?'cycle':'style');
 }
 $('#theme').onclick=toggle;
 $('#tips').onclick=()=>guide(()=>{settings();$('#tips').focus()});
 indicate();
}
// Both modes wait for the end of the story. Before that the menu says
// how to earn them, so nobody has to guess.
const requirement='Finish the story to unlock this mode. Win the last battle, The Crown Dam, in Act V.';
function hardPanel(){
 const open=unlocked(),{hard,won}=trials();
 show('Hard Mode',open?'Unlocked':'Locked',
  '<p>'+(open?'Replay any battle in the story against stronger enemies.':requirement)+'</p>'+
  '<p>Every enemy has 75% more HP and hits 50% harder. Your company, gear and rewards stay the same.</p>'+
  (open?'<button class="setting" id="hard-switch" aria-pressed="'+hard+'">'+icon('strike')+'<span>Hard Mode</span><b>'+(hard?'On':'Off')+'</b></button>'+
   '<button class="setting" id="hard-chapters">'+icon('map')+'<span>Choose a battle</span>'+icon('right')+'</button>'+
   '<p class="fine">Won on Hard: '+won.length+' of '+battles+'. A battle in progress keeps the difficulty it started with.</p>':''));
 if(!open)return;
 $('#hard-switch').onclick=()=>{
  const saved=setHard(!trials().hard);
  hardPanel();modes();$('#hard-switch').focus();
  if(!saved)status('Hard Mode could not be saved. Check device storage.');
 };
 $('#hard-chapters').onclick=()=>location.assign($('#chapters').href);
}
function dungeonPanel(){
 show('Dungeon Mode','Locked','<p>'+requirement+'</p><p>Fight 15 battles in a row. Every run builds new halls, creatures and puzzles. Bosses wait on floors 5, 10 and 15.</p><p>You can already play any single floor from the Dungeon tab in Chapters.</p>');
}
function modes(){
 if(!offered())return;
 let row=$('#trials');
 if(!row){
  row=document.createElement('div');row.id='trials';row.className='files trials';
  row.innerHTML='<button id="siege-mode">Castle Siege</button><button id="dungeon-mode"></button><button id="hard-mode"></button>';
  ($('#chapters').closest('nav')||$('#chapters').parentNode).append(row);
  $('#siege-mode').onclick=()=>location.assign(dungeonPath()+'?sieges');
  $('#dungeon-mode').onclick=()=>unlocked()?location.assign(dungeonPath()):dungeonPanel();
  $('#hard-mode').onclick=hardPanel;
 }
 const open=unlocked(),{hard}=trials();
 for(const [id,label] of [['dungeon','Dungeon Mode'],['hard','Hard Mode']]){
  const button=$('#'+id+'-mode');
  button.innerHTML=(open?'':icon('lock'))+'<span>'+label+(id==='hard'&&open&&hard?' · On':'')+'</span>';
  button.hidden=!!globalThis.__place&&!open;
  button.classList.toggle('locked',!open);
  button.setAttribute('aria-label',label+(open?id==='hard'?hard?', on':', off':'':', locked'));
 }
}
function guide(back){
 show('How to play','Battle guide',$('#instructions').innerHTML,back);
 if(isV5())leaves.querySelector('details')?.insertAdjacentHTML('beforebegin',
  '<details><summary>Compare moves and end a round</summary>'+movementGuide()+'</details>');
}
function indicate(){
 sound.setAttribute('aria-pressed',!audio.paused);
 sound.setAttribute('aria-label',audio.paused?'Enable music':'Mute music');
 sound.innerHTML=icon(audio.paused?'muted':'sound');
 if($('#theme')){
  $('#theme b').textContent=audio.paused?'Off':'On';
  $('#theme').setAttribute('aria-pressed',!audio.paused);
 }
}
const theme=soundtrack(audio);
let titleMusic=get('title.music')==='on';
async function toggle(){
 if(!audio.paused)theme.pause();
 else try{await theme.play()}catch{return error('Music unavailable. Please try again.')}
 titleMusic=!audio.paused;
 try{localStorage.setItem(prefix+'title.music',titleMusic?'on':'off')}
 catch{status('Music settings will last until you leave this page.')}
}
function resumeMusic(event){
 // Browsers may require a new gesture before playing the remembered theme.
 if(event?.target?.closest?.('#sound,#theme'))return;
 if(titleMusic&&audio.paused&&!document.hidden)theme.play().catch(()=>{});
}
for(const node of document.querySelectorAll('[data-icon]'))node.outerHTML=icon(node.dataset.icon);
audio.volume=.44;
audio.onplay=audio.onpause=indicate;
sound.onclick=toggle;
$('#new').onclick=()=>{
 const fresh={profile:freshCompany(),victories:[],opening:'prologue'};
 const href=describe(fresh).href;
 if(keys.some(key=>get(key)!==null))return confirmAction('Start a new game?','This replaces your '+version+' autosave for Acts I and II. Acts III–V and all manual saves stay intact.','New game',()=>replace(fresh,href));
 // Private browsing may allow play without persistent storage.
 if(replaceCampaign(fresh))earlierActs();
 location.assign(href);
};
$('#guide').onclick=()=>guide();
$('#settings').onclick=settings;
$('#close').onclick=()=>parentPanel?parentPanel():panel.dismiss?panel.dismiss():panel.close();
panel.addEventListener('cancel',e=>{
 if(!parentPanel)return;
 e.preventDefault();parentPanel();
});
$('#load').onclick=()=>slots(false);
$('#save').onclick=()=>{
 const {latest}=titleBookmarks();
 if(latest)return location.assign(latest.save);
 slots(true);
};
addEventListener('pagehide',()=>theme.release());
addEventListener('pageshow',update);
addEventListener('pageshow',modes);
addEventListener('storage',modes);
addEventListener('pageshow',resumeMusic);
addEventListener('pointerdown',resumeMusic,{passive:true});
addEventListener('keydown',resumeMusic);
addEventListener('storage',update);
update();
modes();
$('#folio').inert=false;
$('#folio').removeAttribute('inert');
$('#folio').removeAttribute('aria-busy');

// A shared settings link opens the control without changing the preference.
if(isV5()&&new URL(document.URL).searchParams.get('settings')==='battle-maps'){
 settings();
 const maps=$('#battle-maps');
 maps.focus({preventScroll:true});
 maps.scrollIntoView({block:'center'});
}
