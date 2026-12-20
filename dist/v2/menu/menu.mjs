import {campaign3,route as editionURL} from '../../v3/routes.mjs';
import {readLens,nextLens,storeLens} from '../../v3/lens/settings.mjs';
import {campaignBookmarks,earlierActs} from '../../varda/bookmark.mjs';
import {unread} from '../diary/progress.mjs';
import {icon} from '../../shrine/icons.mjs';
import {createVault,slots as v1slots,titleOf} from '../../shrine/vault.mjs';
import {job,rank} from '../../shrine/jobs.mjs';
import {parse,prefix,freshCompany} from '../acts/profile.mjs';
import {keys,snapshot,describe,replaceCampaign,copyCompany} from './records.mjs';
import {battleSettings,toggleSetting} from '../preferences.mjs';

const $=q=>document.querySelector(q);
const read=k=>localStorage.getItem(prefix+k);
function get(k){try{return read(k)}catch{return null}}
const panel=$('#panel'),leaves=$('.leaves'),audio=$('audio'),sound=$('#sound');
const version='V2 and V3';
const status=text=>$('#status').textContent=text;
let parentPanel;
function show(title,subtitle,html,back){
 parentPanel=campaign3()?back:null;
 $('#panel-title').textContent=title;
 $('#eyebrow').textContent=subtitle;
 leaves.innerHTML=html;
 status('');
 if(!panel.open)panel.showModal();
 else if(campaign3())$('#close').focus({preventScroll:true});
 leaves.scrollTop=0;
}
function error(text){
 if(!panel.open)show('Device storage','The Fallow Crown','');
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
 modal.showModal();
}
function update(){
 const amount=unread(),badge=$('.unread');
 badge.hidden=!amount;
 badge.textContent=amount;
 badge.setAttribute('aria-label',amount+' unread');
 const prior=describe(snapshot()),{varda,latest}=campaignBookmarks('2');
 // Finishing The Gilded Thresher points to the capital even before the
 // first Act III order. A resumed earlier game still takes precedence.
 const arrival=prior?.complete&&!varda?.href&&!latest;
 const state=latest||prior;
 $('#map').href=editionURL(latest?.map||(arrival?'/varda/?v=2':'/v2/map/'));
 const selected=latest?.chapter||(arrival?'feast':prior?.dest.id);
 $('#chapters').href=editionURL('/v2/acts/')+(selected?'#'+selected:'');
 $('#start').hidden=!state;
 $('#new').classList.toggle('primary',!state);
 $('#save').disabled=!state;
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
 const third=campaign3(),points=campaignBookmarks('2'),action=writing?'save':'load';
 for(let i=0;i<=4;i++){
  const key='slot.'+i,raw=get(key),data=i?parse(raw):snapshot(),state=describe(data);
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
 leaves.insertAdjacentHTML('beforeend','<p class="fine">'+(third?'V2 and V3 share saves in this browser. Acts I–II, Act III and Acts IV–V each have their own slots.':'Each slot keeps your '+version+' company, supplies, battles and victories in this browser.')+' Autosave never overwrites your manual saves.</p>');
}
function settings(){
 const prefs=battleSettings();
 const rows=[['sound','Battle sound','sound'],['cinema','Action camera','inspect'],['reduce','Reduced motion','pause'],['fast','Fast battles','play'],['quality','Resolution','sun']];
 show('Settings','The Fallow Crown','<button class="setting" id="theme">'+icon('sound')+'Title music<b></b></button>'+
  rows.map(([id,label,mark])=>'<button class="setting" data-pref="'+id+'">'+icon(mark)+'<span>'+label+'</span><b></b></button>').join('')+
  (campaign3()?'<button class="setting" id="optic">'+icon('inspect')+'<span>Battle lens</span><b aria-live="polite"></b></button>':'')+
  '<button class="setting" id="tips">'+icon('info')+'How to play'+icon('right')+'</button>'+
  (campaign3()?'<p class="fine" id="optic-note"></p>':'')+
  '<p class="fine">Reduced motion shortens animations and turns off action shots.</p>');
 const controls=leaves.querySelectorAll('[data-pref]');
 function paint(){
  for(const b of controls){
   const id=b.dataset.pref;
   if(id!=='quality')b.setAttribute('aria-pressed',prefs[id]);
   b.querySelector('b').textContent=id==='quality'?{auto:'Adaptive',low:'Performance',high:'High'}[prefs.quality]:prefs[id]?'On':'Off';
  }
 }
 for(const b of controls)b.onclick=()=>{
  const stored=toggleSetting(prefs,b.dataset.pref);
  status(stored?'':'Settings could not be saved. Check device storage.');
  paint();
 };
 paint();
 const lens=$('#optic');
 if(lens){
  const describe=()=>{
   const mode=readLens();
   lens.querySelector('b').textContent={action:'Action',diorama:'Diorama',sharp:'Sharp'}[mode];
   $('#optic-note').textContent={
    action:'Keep the board sharp while planning. Soften distant scenery during close-ups.',
    diorama:'Tilt the battlefield and bring the figures into focus like a miniature.',
    sharp:'Keep the entire battlefield sharp, even during close-ups.'
   }[mode];
  };
  lens.onclick=()=>{
   const saved=storeLens(nextLens(readLens()));
   status(saved?'':'Could not save your lens choice. Check device storage.');
   describe();
  };
  describe();
 }
 $('#theme').onclick=toggle;
 $('#tips').onclick=()=>guide(()=>{settings();$('#tips').focus()});
 indicate();
}
function guide(back){show('How to play','Battle guide',$('#instructions').innerHTML,back)}
function indicate(){
 sound.setAttribute('aria-pressed',!audio.paused);
 sound.setAttribute('aria-label',audio.paused?'Enable music':'Mute music');
 sound.innerHTML=icon(audio.paused?'muted':'sound');
 if($('#theme')){
  $('#theme b').textContent=audio.paused?'Off':'On';
  $('#theme').setAttribute('aria-pressed',!audio.paused);
 }
}
let titleMusic=get('title.music')==='on';
async function toggle(){
 if(!audio.paused)audio.pause();
 else try{await audio.play()}catch{return error('Music unavailable. Please try again.')}
 titleMusic=!audio.paused;
 try{localStorage.setItem(prefix+'title.music',titleMusic?'on':'off')}
 catch{status('Music settings will last until you leave this page.')}
}
function resumeMusic(event){
 // Browsers may require a new gesture before playing the remembered theme.
 if(event?.target?.closest?.('#sound,#theme'))return;
 if(titleMusic&&audio.paused&&!document.hidden)audio.play().catch(()=>{});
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
$('#close').onclick=()=>parentPanel?parentPanel():panel.close();
panel.addEventListener('cancel',e=>{
 if(!parentPanel)return;
 e.preventDefault();parentPanel();
});
$('#load').onclick=()=>slots(false);
$('#save').onclick=()=>{
 const {latest}=campaignBookmarks('2');
 if(latest)return location.assign(latest.save);
 slots(true);
};
addEventListener('pagehide',()=>audio.pause());
addEventListener('pageshow',update);
addEventListener('pageshow',resumeMusic);
addEventListener('pointerdown',resumeMusic,{passive:true});
addEventListener('keydown',resumeMusic);
addEventListener('storage',update);
update();
$('#folio').inert=false;
$('#folio').removeAttribute('inert');
$('#folio').removeAttribute('aria-busy');
