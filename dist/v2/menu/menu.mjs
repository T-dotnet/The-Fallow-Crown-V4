import {chapters} from '../../shrine/chronicle.mjs';
import {winterRoute,contracts} from '../../shrine/winter-story.mjs';

const story=[...chapters,...winterRoute],all=[...story,...contracts];
const $=q=>document.querySelector(q);
function read(name){
 try{
  const saved=JSON.parse(localStorage.getItem('fallow.v2.'+name));
  return Array.isArray(saved)?saved:[];
 }catch{return []}
}
function update(){
 const won=new Set(read('victories'));
 let recent;
 try{recent=localStorage.getItem("fallow.v2.last")}catch{}
 const pending=all.filter(c=>{
  const list=read('orders.'+c.id);
  return list.length&&list.length<=1024&&list.every(a=>Array.isArray(a)&&typeof a[0]==='string'&&(a[1]==null||typeof a[1]==='string'));
 });
 const resume=pending.find(c=>c.id===recent)||pending[0];
 const next=story.find(c=>!won.has(c.id));
 const dest=resume||next||story[0];
 const label=dest.contract?'Contract':dest.act===2?'Act II':'Act I';
 $('#start b').textContent=resume?'Resume battle':!next?'Replay campaign':next===story[0]?'Begin campaign':'Continue';
 $('#start small').textContent=label+' · '+dest.title;
 $('#start').href=dest.id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+dest.id;
}
update();
addEventListener('pageshow',e=>{if(e.persisted)update()});
addEventListener('storage',update);

const help=$('dialog'),music=$('audio'),sound=$('#sound');
$('#guide').onclick=()=>{help.showModal();help.scrollTop=0};
$('#close').onclick=$('#return').onclick=()=>help.close();
help.onclick=e=>{
 if(e.target!==help)return;
 const r=help.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)help.close();
};
music.volume=.44;
function indicate(){
 sound.setAttribute('aria-pressed',!music.paused);
 $('#sound span').textContent=music.paused?'off':'on';
}
music.onplay=music.onpause=indicate;
sound.onclick=async()=>{
 if(!music.paused)return music.pause();
 try{await music.play()}catch{indicate();$('#sound span').textContent='unavailable'}
};
addEventListener('pagehide',()=>music.pause());
