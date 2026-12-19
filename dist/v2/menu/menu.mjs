import {unread} from '../diary/progress.mjs';
import {chapters} from '../../shrine/chronicle.mjs';
import {winterRoute,contracts} from '../../shrine/winter-story.mjs';
import {icon} from '../../shrine/icons.mjs';

const story=[...chapters,...winterRoute],all=[...story,...contracts];
const $=q=>document.querySelector(q);
const prefix='fallow.v2.', keys=['victories','last',...all.map(c=>'orders.'+c.id)];
const read=k=>localStorage.getItem(prefix+k);
function get(k){try{return read(k)}catch{return null}}
function parse(raw){try{return JSON.parse(raw)}catch{return null}}
function valid(list){
 return Array.isArray(list)&&list.length>0&&list.length<=1024&&list.every(a=>Array.isArray(a)&&typeof a[0]==='string'&&(a[1]==null||typeof a[1]==='string'));
}
// Slots contain the whole V2 campaign. Only known battle keys are ever restored.
function snapshot(){
 const data={victories:[]},wins=parse(get('victories'));
 if(Array.isArray(wins))data.victories=all.filter(c=>wins.includes(c.id)).map(c=>c.id);
 for(const c of all){
  const key='orders.'+c.id,list=parse(get(key));
  if(valid(list))data[key]=list;
 }
 data.last=get('last');
 return data;
}
function describe(data){
 if(!data||!Array.isArray(data.victories)||data.victories.some(id=>!all.some(c=>c.id===id)))return null;
 const pending=all.filter(c=>data['orders.'+c.id]);
 if(pending.some(c=>!valid(data['orders.'+c.id])))return null;
 const recent=pending.find(c=>c.id===data.last)||pending[0];
 const wins=data.victories.length;
 if(!wins&&!recent)return null;
 const dest=recent||story.find(c=>!data.victories.includes(c.id))||story[0];
 const href=!recent?'/v2/scene/?battle='+dest.id+'&when=in':dest.id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+dest.id;
 return {dest,href,wins,pending};
}
const panel=$('#panel'),leaves=$('.leaves'),audio=$('audio'),sound=$('#sound');
const status=text=>$('#status').textContent=text;
function show(title,subtitle,html){
 $('#panel-title').textContent=title;
 $('#eyebrow').textContent=subtitle;
 leaves.innerHTML=html;
 status('');
 if(!panel.open)panel.showModal();
 leaves.scrollTop=0;
}
function error(text){
 if(!panel.open)show('Device storage','The Fallow Crown','');
 status(text);
}
function confirmAction(title,body,ok,run){
 const modal=$('#question');
 $('#prompt').textContent=title;
 $('#question p').textContent=body;
 $('#question .primary').textContent=ok;
 modal.returnValue='';
 modal.onclose=()=>{if(modal.returnValue==='yes')run()};
 modal.showModal();
}
function update(){
 const amount=unread(),badge=$('.unread');
 badge.hidden=!amount;
 badge.textContent=amount;
 badge.setAttribute('aria-label',amount+' unread');
 const state=describe(snapshot());
 $('#start').hidden=!state;
 $('#new').classList.toggle('primary',!state);
 $('#save').disabled=!state;
 if(state){
  $('#start').href=state.href;
  $('#start small').textContent=state.dest.title+' · '+(state.pending.length?'Battle in progress':state.dest.act===2?'Act II':'Act I');
 }
}
function replace(data,href){
 let old;
 try{
  old=keys.map(read);
  for(const k of keys)localStorage.removeItem(prefix+k);
  for(const k of keys)if(data[k]!=null)localStorage.setItem(prefix+k,k==='last'?data[k]:JSON.stringify(data[k]));
 }catch{
  if(old)try{
   keys.forEach(k=>localStorage.removeItem(prefix+k));
   old.forEach((v,i)=>{if(v!==null)localStorage.setItem(prefix+keys[i],v)});
  }catch{return error('Storage failed. Check your manual saves before continuing.')}
  return error('This browser could not restore your campaign. Check available storage.');
 }
 location.assign(href);
}
function slots(writing){
 show(writing?'Save game':'Load game','Device storage','');
 for(let i=0;i<=4;i++){
  const key='slot.'+i,raw=get(key),data=i?parse(raw):snapshot(),state=describe(data);
  const row=document.createElement('button'),label=i?'Slot '+i:'Autosave';
  row.className='slot';
  row.disabled=writing?!i:!state;
  const stamp=state&&Number.isFinite(data.updated)?new Date(data.updated).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'';
  const action=writing?(!i?'Automatic':raw!==null?'Overwrite':'Save'):state?'Load':'';
  const caption=state?state.dest.title:i&&raw!==null?'Unreadable save':'Empty slot';
  const progress=state?state.wins+' '+(state.wins===1?'victory':'victories')+' · '+state.pending.length+' ongoing':'';
  row.innerHTML='<i>'+[icon('replay'),'I','II','III','IV'][i]+'</i><div class="entry"><span class="sup">'+label+'</span><h3>'+caption+'</h3><span>'+progress+'</span></div><div class="date">'+stamp+'<b>'+action+'</b></div>';
  row.onclick=()=>{
   if(!i)return location.assign(state.href);
   if(get(key)!==raw){slots(writing);return status('This slot changed. Please choose again.')}
   if(!writing)return confirmAction('Load slot '+i+'?','This replaces your V2 autosave, including all battles in progress and victories. Your four manual saves stay intact.','Load game',()=>replace(data,state.href));
   const save=()=>{
    const current=snapshot();
    if(!describe(current))return error('No active campaign to save.');
    try{
     if(read(key)!==raw)return error('This slot changed. Reopen Save game.');
     localStorage.setItem(prefix+key,JSON.stringify({...current,updated:Date.now()}));
    }catch{return error('Unable to save. Check available storage.')}
    slots(true);status('Campaign saved in slot '+i+'.');
   };
   if(raw!==null)confirmAction('Overwrite slot '+i+'?','Your current V2 campaign will replace this manual save.','Overwrite',save);
   else save();
  };
  leaves.append(row);
 }
 leaves.insertAdjacentHTML('beforeend','<p class="fine">Each slot keeps all V2 battles and victories in this browser. Autosave never overwrites your manual saves.</p>');
}
function settings(){
 show('Settings','The Fallow Crown','<button class="setting" id="theme">'+icon('sound')+'Title music<b></b></button><button class="setting" id="tips">'+icon('info')+'How to play</button><p>Adjust battle speed, resolution and action camera in the battlefield menu.</p>');
 $('#theme').onclick=toggle;
 $('#tips').onclick=guide;
 indicate();
}
function guide(){show('How to play','Battle guide',$('#instructions').innerHTML)}
function indicate(){
 sound.setAttribute('aria-pressed',!audio.paused);
 sound.setAttribute('aria-label',audio.paused?'Enable music':'Mute music');
 sound.innerHTML=icon(audio.paused?'muted':'sound');
 if($('#theme')){
  $('#theme b').textContent=audio.paused?'Off':'On';
  $('#theme').setAttribute('aria-pressed',!audio.paused);
 }
}
async function toggle(){
 if(!audio.paused)return audio.pause();
 try{await audio.play()}catch{error('Music unavailable. Please try again.')}
}
for(const node of document.querySelectorAll('[data-icon]'))node.outerHTML=icon(node.dataset.icon);
audio.volume=.44;
audio.onplay=audio.onpause=indicate;
sound.onclick=toggle;
$('#new').onclick=()=>{
 const fresh='/v2/scene/?battle=glassfen&when=in';
 if(keys.some(k=>get(k)!==null))confirmAction('Start a new game?','This replaces your V2 autosave, including all victories and unfinished battles. Your four manual saves stay intact.','New game',()=>replace({},fresh));
 else location.assign(fresh);
};
$('#guide').onclick=guide;
$('#settings').onclick=settings;
$('#close').onclick=()=>panel.close();
$('#load').onclick=()=>slots(false);
$('#save').onclick=()=>slots(true);
addEventListener('pagehide',()=>audio.pause());
addEventListener('pageshow',update);
addEventListener('storage',update);
update();
