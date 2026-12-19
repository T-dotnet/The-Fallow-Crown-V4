const $=q=>document.querySelector(q);
const films=[
 ['run','The Glassfen Run','V1 · In battle · 0:05','Mara runs from the stone landing onto the bridge, then climbs the steps and turns onto the terrace. Both moves play at battle speed.'],
 ['footsteps','The Glassfen Crossing','Earlier walk · 0:05','Mara crosses the oak causeway and climbs the shrine steps.'],
 ['drowned-bell','The Drowned Bell','Act I · Boss fight · 0:54','Mara recognises a voice inside the bell. To free her mother she must break the halo, censer and heart.'],
 ['vesna','Vesna’s Reprieve','Summon · 0:06','Mara rings the bell for Queen Vesna. Its note strikes every enemy and restores her wounded companions.'],
 ['thresher-action','Reaping Hook','Act II · Boss fight · 0:08','A first look at the Gilded Thresher in combat. Dodge the hook, break the sickle with lightning and let Sela freeze the furnace.'],
 ['homecoming','Homecoming','Story and gameplay · 1:48',$('#story').textContent],
];
function choose(){
 const film=films.find(([id])=>'#'+id===location.hash)||films.find(([id])=>id==='homecoming')||films[0];
 const [id,title,category,story]=film;
 document.title=title+' · The Fallow Crown';
 $('#title').textContent=title;$('#category').textContent=category;$('#story').textContent=story;
 const v=$('#film');
 if(v.getAttribute('src')!==id+'.mp4'){
  v.pause();v.poster=id+'.jpg';v.src=id+'.mp4';v.querySelector('track').src=id+'.vtt';v.load();
 }
 $('#open').href=id+'.mp4';
 document.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.id===id)));
}
if(films.length>1)for(const [id,title] of films){
 const button=document.createElement('button');button.dataset.id=id;
 const cover=new Image();cover.src=id+'.jpg';cover.alt='';button.append(cover,title);
 button.onclick=()=>{location.hash=id;choose();$('#film').scrollIntoView({block:'center'});$('#film').play().catch(()=>{})};
 $('.shelf').append(button);
}
addEventListener('hashchange',choose);choose();
