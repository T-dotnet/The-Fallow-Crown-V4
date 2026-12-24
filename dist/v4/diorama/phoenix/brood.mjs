// The phoenix, its wings and its eggs at a glance. Rows open the same sheet
// as the counters on the board; the numbers come straight from the battle.
import {unit,nests} from '../../../lantern/roster.mjs';
const marks={
 boss:'<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 2-6 1-10z"/>',
 left:'<path d="M21 5C13 4 6 7 3 19c4-2 7-2 9-5 3 0 5-2 6-5 2-1 3-2 3-4z"/>',
 right:'<path d="M3 5c8-1 15 2 18 14-4-2-7-2-9-5-3 0-5-2-6-5C4 8 3 7 3 5z"/>',
 sun:'<path d="M12 2c4 0 7 6 7 11a7 7 0 0 1-14 0C5 8 8 2 12 2z"/><circle cx="12" cy="13" r="3" class="cut"/>',
 crescent:'<path d="M12 2c4 0 7 6 7 11a7 7 0 0 1-14 0C5 8 8 2 12 2z"/><path class="cut" d="M14 8a5 5 0 1 0 0 9 6 6 0 0 1 0-9z"/>',
 star:'<path d="M12 2c4 0 7 6 7 11a7 7 0 0 1-14 0C5 8 8 2 12 2z"/><path class="cut" d="m12 8 1.4 3.4L17 12l-2.7 2.3.8 3.7-3.1-2-3.1 2 .8-3.7L7 12l3.600-.6z"/>'
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+marks[id]+'</svg>';
const bar=u=>'<i class="bar" style="--part:'+u.hp/u.max+'"></i>';
const attr=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
function row(s,id){
 const u=unit(s,id),gone=u.hp<=0,away=!gone&&s.airborne&&!u.egg;
 const [name]=u.name.replace('The ','').split(' ·');
 const status=gone?u.egg?'Broken':'Fallen':u.cracked?'Hatched':away?'In flight':'';
 const time=u.egg&&!status?u.hatch:0;
 const label=[u.name,status||u.hp+' of '+u.max+' HP',time?'hatches in '+time+(time===1?' round':' rounds'):''].filter(Boolean).join(', ');
 return '<li><button data-do="details" data-key="'+id+'"'+(gone?' disabled':'')+' class="'+(gone?'gone':time===1?'soon':'')+(id==='boss'?' boss':'')+'" aria-label="'+attr(label)+'">'+
  icon(id)+'<span><b>'+name+'</b>'+(status?'<em>'+status+'</em>':'<em>'+u.hp+(id==='boss'?' / '+u.max:'')+' HP</em>')+bar(u)+'</span>'+
  (time?'<small><strong>'+time+'</strong>'+(time===1?'round':'rounds')+'</small>':'')+'</button></li>';
}
export function broodPanel(doc=document){
 let box,last='';
 function draw(s){
  const hud=doc.querySelector('#play #dock')?.parentElement;
  if(!hud)return;
  if(!box||!box.isConnected){
   box=doc.createElement('section');box.id='brood';box.setAttribute('aria-label','The phoenix and its eggs');last='';
   hud.querySelector('#tools').after(box);
  }
  const html='<ul>'+['boss','left','right'].map(id=>row(s,id)).join('')+'</ul><h2>Nests <span>Hatch in</span></h2><ul>'+nests.map(id=>row(s,id)).join('')+'</ul>';
  if(html===last)return;
  // Keep the keyboard where it was when a number changes.
  const key=box.contains(doc.activeElement)&&doc.activeElement.dataset.key;
  box.innerHTML=last=html;
  if(key)box.querySelector('[data-key="'+key+'"]:not(:disabled)')?.focus({preventScroll:true});
 }
 return {draw,remove(){box?.remove()}};
}
