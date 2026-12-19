import {relics,seals} from './jobs.mjs';
import {spoilsFor} from './winter-gear.mjs';
import {icon} from './icons.mjs';
import {cell,dist,elevation,goal,field} from './board.mjs';
import {describe,foeAt,preview,threat,sealed} from './encounter.mjs';

const settings=[
  ['sound','Sound','sound'],
  ['cinema','Cinematic camera','video'],
  ['reduce','Reduced motion','pause'],
  ['fast','Double battle speed','play'],
];
const orders={harvest:'Gilded Thresher',vesna:'Vesna’s Reprieve','art-smith':'Mill Hammer','art-scout':'Ice Hook',rally:'Rally',sunburst:'Sunburst',lunge:'Lunge',tempest:'Tempest',sanctuary:'Sanctuary',
  move:'Move',jump:'Leap',strike:'Strike',bash:'Shield bash',
  lightning:'Lightning',ember:'Ember',frost:'Frost',lantern:'Lantern',
  parry:'Parry',counter:'Counter',dodge:'Dodge',beacon:'Light beacon',
  'art-archer':'Arrow','art-healer':'Mend','art-guard':'Ward','art-mage':'Frost',
};
const walking=mode=>mode==='move'||mode==='jump'||mode.startsWith('move-');
const artMarks={vesna:'crown','art-smith':'bash','art-scout':'spear','art-archer':'arrow','art-healer':'health','art-guard':'guard','art-mage':'frost'};
const escapeText=value=>String(value??'').replace(/[<>"'&]/g,c=>({
  '<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;',
})[c]);
const button=(command,label,mark,style='')=>
  '<button type="button" class="ch-button '+style+'" data-order="'+command+'">'+
  (mark?icon(mark):'')+'<span>'+label+'</span></button>';
const dismiss=(label='Close')=>'<button type="button" class="ch-close" data-order="close" aria-label="'+
  label+'">'+icon('close')+'</button>';
const title=(name,caption,mark)=>
  '<header class="ch-heading"><span class="ch-pennant">'+icon(mark)+'</span><div>'+
  '<span class="ch-caption">'+escapeText(caption)+'</span><h2 id="ch-title">'+escapeText(name)+'</h2>'+
  '</div>'+dismiss()+'</header>';
const footer=(...items)=>'<footer class="ch-foot">'+items.join('')+'</footer>';

const battle=vm=>vm.chapter?.title||(vm.s.boss?'The Drowned Bell':'Glassfen');
import {roundsPlayed} from './round-count.mjs';
import {demo} from './edition.mjs';
const links=demo?{visit:['Back to site','left']}:{map:['Act map','beacon'],town:['Town','home'],save:['Save','end'],load:['Load','undo'],title:['Title','crown']};
const book=key=>'<button type="button" data-order="book" data-id="'+key+'">'+icon(links[key][1])+'<span>'+links[key][0]+'</span></button>';
const navigation='<nav class="ch-travel" aria-label="Campaign">'+Object.keys(links).map(book).join('')+'</nav>';
function guide(vm){
  const {s}=vm;
  const tactics={
   ford:'Defeat all three patrols. The captain can wade across the shallows. Wet enemies conduct lightning.',
   ferry:'Reach B2 with Mara and spend an action to light the last lantern before turn 9. Use the bridges or freeze a passage.',
   archive:'Reach F2 as Mara and spend an action to take the ledger. Return to F8 with the book.',
   kiln:'Break a seal at C2 and I2. Each seal feeds the vents on its side. Frost quenches a vent.',
   gate:'End two consecutive turns with Mara on F3. Guard against the patrol. Stepping off resets the wheel.'
  };
  const jobTip='<p><b>Jobs and gear.</b> Open Jobs in the top bar. Moving earns 4 JP, an action earns 8, and a finishing blow earns 4 extra. Spending JP keeps your rank. Train a signature to equip it on a second job. A trait is passive once equipped.</p>';
  const orders='<p><b>Choose a tile.</b> Tap a lit tile to preview. Confirm the order or tap the same empty tile again. On touchscreens, hold a lit tile and slide to see the forecast, then lift to preview. The arrows cycle through legal targets.</p>'+
    '<p><b>Find your fighter.</b> The camera reticle centres your active fighter. Tap a figure, portrait or health badge to check a unit without interrupting orders. Choose Details or press I to inspect it, then Close-up to see its model.</p>'+
    '<p><b>Read a forecast.</b> The red panel shows the target’s HP before and after the strike. Stripes on your health bar show predicted losses if you end here. Gold and jade diamonds show your remaining action and movement.</p>'+
    '<p><b>Move the camera.</b> Drag to turn and tilt. Pinch or scroll to zoom. Scroll sideways to turn. Pan with two fingers or drag with the right mouse button. The reticle finds your fighter.</p>'+
    '<p><b>Keyboard.</b> Use 1 for Mara and 2 or 3 for companions. Press ↑ or ↓ to start aiming, then use the arrows to change targets. Enter confirms. Esc or right-click cancels. U undoes movement. Shift + Enter ends the turn. Shift + A toggles Auto battle. Esc stops it after the current order. Auto never uses supplies.</p>'+
    '<p><b>Camera keys.</b> Home finds your fighter. Q and E rotate. Use + or − to zoom and 0 to reset.</p>'+
    '<p><b>Recruit companions.</b> Visit the tavern in '+(vm.chapter?.act===2?'Loafbridge':'Reedmarket')+' to hire and assign up to two companions.</p>'+
    '<p><b>Give orders.</b> Each ally can move and take one action per turn. Tap their party badge to give orders. Choose Mara in the command bar to return to her orders. End turn finishes the turn for everyone. If defeat is certain, you can cancel before it happens.</p>'+
    '<p><b>Use the bag.</b> Mara can use one item per turn without spending an action. Tonic restores 10 HP. Balm restores 6 HP and cures venom. Salt restores one Lightning and one Frost charge.</p>'+
    '<p><b>Watch the sky.</b> The forecast counts turns until the next change. Storms flood the causeway. Fog shortens spell range.</p>';
  const tips=s.thresher?'<p><b>The Gilded Thresher.</b> '+vm.chapter.tip+'</p><p><b>Interrupt.</b> Destroy the tool with the lit badge to prevent its next attack. The font at H9 is usable once.</p>':s.boss?
    '<p><b>Break the seals.</b> Destroy the Stone Fist, Censer and Bell Halo to expose the Heart. Attack the Heart from E3 or G3 to silence the Bell.</p>'+
    '<p><b>Stop the next attack.</b> The lit badge marks the source. Break it or use Bash against the attacking seal to cancel this turn’s attack. Tap a badge to find a part.</p>'+
    '<p><b>Escape the marks.</b> Leave the marked tiles before you end your turn. Parry or counter the fist. Stand on ice to block the fire sweep. Both towers are safe from the toll.</p>'+
    '<p><b>Use the nave.</b> Lightning travels through connected water to the arms. The font at F7 restores up to 8 HP and one Lightning charge once. Melt ice or quench fire to make steam. Hide in it with your lantern out to avoid Last Judgment.</p>':
    (s.road?'<p><b>'+battle(vm)+'.</b> '+(vm.chapter?.tip||tactics[s.road]||vm.objective)+'</p>':'<p><b>Light the beacon.</b> Reach '+goal+' on the eastern bank and spend an action to light it. You can leave enemies alive.</p>')+
    '<p><b>Watch your footing.</b> High ground extends spell range. The rune at '+field.find(a=>a.kind==='+').id+' restores up to 6 HP and one Lightning charge once. Leap from high ground or out of water.</p>'+
    '<p><b>Use the water.</b> Frost makes a path across water. Lightning travels through connected water and can hit Mara too.</p>'+
    '<p><b>Shape the field.</b> Ember ignites dry reeds and planks. Melt ice or quench fire to create steam cover. Lantern extends your reach but reveals you in cover.</p>'+
    '<p><b>React.</b> Parry blocks a melee blow. Counter takes half damage and strikes back. Dodge can evade an arrow and move Mara aside.</p>';
  return '<details class="ch-guide"><summary>'+icon('info')+'How to play</summary><div>'+tips+orders+jobTip+'</div></details>';
}
function options(vm){
  const switches=settings.map(([id,label,mark])=>
    '<button type="button" role="switch" class="ch-setting" data-order="'+id+'" aria-label="'+label+'">'+
    icon(mark)+'<span>'+label+'</span><span class="ch-toggle" aria-hidden="true"></span></button>').join('');
  const quality=['auto','low','high'].map((value,index)=>
    '<label><input type="radio" name="ch-quality" value="'+value+'"><span>'+['Auto','Low','High'][index]+'</span></label>').join('');
  return title('Battle settings',battle(vm)+' · Turn '+vm.s.turn,'crown')+
    '<div class="ch-scroll"><div class="ch-settings">'+navigation+switches+
    '<div class="ch-quality" role="radiogroup" aria-label="Graphics quality"><span>Graphics quality</span>'+
    '<div>'+quality+'</div></div>'+guide(vm)+'</div></div>'+
    footer(button('ask','Restart','replay','ch-text'),
      demo?'': '<a class="ch-gallery" href="/screens/" target="_blank" rel="noopener" aria-label="Open gallery in a new tab">Gallery '+
      '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M2 14 13 3M5 3h8v8" fill="none" stroke="currentColor" stroke-width="2"/></svg></a>',
      button('close','Done','confirm','ch-positive'));
}
function restart(vm){
  return title('Restart battle?',battle(vm),'replay')+
    '<div class="ch-scroll"><p class="ch-prose" id="ch-note">Mara returns to turn one. Your jobs, JP, skills and equipment carry over.</p></div>'+
    footer(button('back','Keep playing','left'),button('restart','Restart','replay','ch-red'));
}

function result(vm){
  const {s}=vm,won=s.result==='win';
  const stats=[['Turns',roundsPlayed(s)],['Health',Math.max(0,s.hp)+' / '+(s.max??35)],[s.boss?'Parts broken':'Foes slain',s.foes.filter(f=>!f.hp).length+' / '+s.foes.length]];
  const success={ford:'Mara recovers the sealed orders.',ferry:'Three lights guide the boats to shore.',archive:'Sera takes the ledger from Mara’s hands.',kiln:'Both seals break. The furnaces fall dark.',gate:'The sluice opens. The basilica stands revealed.'};
  const ending=vm.chapter?.act===2?won?vm.chapter.success:!s.hp?'Mara fell at '+battle(vm)+'.':vm.objective+' · The objective was lost.':s.road?(won?success[s.road]:s.road==='ferry'&&s.turn>=9?'The ninth bell sounds. The jetty slips beneath the river.':'Mara fell at '+battle(vm)+'.'):s.boss?(won?'The Drowned Bell falls silent.':'Mara fell beneath the Drowned Bell.'):
    (won?'The amber beacon burns over Glassfen.':'Mara fell before she could light the beacon.');
  const seal=s.boss&&seals.find(a=>a.drop===(s.thresher?'thresh':'bell'));
  const loot=s.boss&&!s.thresher?relics:spoilsFor(s.thresher?'thresh':vm.chapter?.id);
  const spoils=won&&loot.length>0;
  const treasure=spoils?'<div class="ch-spoils"><div class="ch-relics">'+
    loot.map(k=>'<strong>'+icon(k.id)+escapeText(k.name)+'</strong>').join('')+'</div>'+
    (seal?'<div>Summon '+seal.name+' · Arts · Once per battle</div>':'')+
    '<span>'+(s.boss&&!s.thresher?'Bellfounder and relics':loot.length===1?'Equipment':'Relics')+' unlocked · Equip in Jobs &amp; gear</span></div>':'';
  const jp=demo?'':vm.profile?(vm.earnings?'+'+vm.earnings+' silver · ':'')+vm.profile.jp[vm.profile.job]+' JP available':'';
  return '<div class="ch-mural">'+dismiss('Review the battlefield')+'</div>'+
    '<div class="ch-scroll"><section class="ch-result">'+
    '<div class="ch-laurel">'+icon(won&&!s.boss?'beacon':'crown')+'</div>'+
    '<h2 id="ch-title">'+(won?'Victory':'Defeat')+'</h2>'+
    '<p id="ch-note">'+(spoils&&jp?ending.slice(0,-1)+' · '+jp:ending)+'</p>'+treasure+
    (!spoils&&jp?'<p class="ch-earn">'+jp+' · Jobs and gear carry over</p>':'')+
    '<dl>'+stats.map(([label,n])=>'<div><dt>'+label+'</dt><dd>'+escapeText(n)+'</dd></div>').join('')+'</dl>'+
    (demo?'<p class="ch-earn">This demo covers the first battle. Progress lasts until you leave.</p>':'')+
    '<nav class="ch-travel" aria-label="Battle rewards">'+(demo?book('visit'):book('map'))+
    '<button type="button" data-order="jobs" data-id="gear">'+icon('jobs')+'<span>Jobs &amp; gear</span></button></nav></section></div>'+
    (demo?footer(button('after','Review','inspect'),button('restart',won?'Replay':'Retry','replay','ch-positive')):won?footer(button('after','Review','inspect'),button('restart','Replay','replay'),
      button('continue','Continue','play','ch-positive')):
      footer(button('after','Review battlefield','inspect'),button('restart','Fight again','replay','ch-red')));
}

function tileInfo(vm,id){
  const {s,mode}=vm,tile=cell(id);
  const review=preview(s,mode,id);
  if(!tile||!review)return null;
  const foe=foeAt(s,id),steps=(review.path?.length||1)-1;
  const actor=s.allies?.find(a=>mode.endsWith('-'+a.id));
  const friend=id===s.at?{name:'Mara',hp:s.hp,max:s.max}:s.allies?.find(a=>a.hp&&a.at===id);
  const splash=mode==='lightning'&&s.foes.find(f=>f.hp>0&&review.tiles.includes(f.at));
  const destination=!s.boss&&(vm.objectiveTiles||[goal]).includes(id)&&(mode==='move'||mode==='jump');
  const [terrain,...notes]=describe(s,id).split(' · ');
  const name=foe?.name||friend?.name||terrain;
  const details=[];
  const warning=s.boss?threat(s):null;
  if(foe){
    details.push(foe.hp+' HP');
    if(terrain!==foe.name)details.push(terrain);
    if(warning?.part===foe.id)details.push(warning.name+' next');
  }
  else if(friend)details.push(friend.hp+' / '+friend.max+' HP');
  else if(splash)details.push('Conducts to '+splash.name);
  else if(destination)details.push('Objective');
  else if(walking(mode))details.push(steps+(steps===1?' step':' steps'));
  const climb=elevation(id,actor?.at||s.at);
  if(climb!==0)details.push((climb>0?'↑ ':'↓ ')+Math.abs(climb));
  if(!foe&&!destination&&!splash&&notes.length)details.push(notes.join(' · '));
  if(!details.length)details.push(review.note||'Level ground');
  if(warning?.tiles.includes(id)&&walking(mode))details.push('Marked');
  if(actor&&review.risk)details.push('Mara −'+review.risk+' HP');
  for(const a of review.allyRisk||[])if(a.id!==actor?.id)details.push(a.name.split(' ')[0]+' −'+a.amount+' HP');
  const rank=destination||foe&&(foe.id===warning?.part||s.boss&&foe.id==='heart'&&!sealed(s))?0:foe?1:splash?2:tile.kind==='+'&&!s.rune?3:4;
  const risk=actor?review.allyRisk?.find(a=>a.id===actor.id)?.amount||0:review.risk;
  const lethal=actor?!!review.allyRisk?.find(a=>a.id===actor.id)?.lethal:review.lethal;
  const outcome=review.lethal?(review.remainingHp<=0&&!actor?'Lethal':'Defeat'):lethal?'Lethal':'';
  return {id,name,details:details.join(' · '),rank,steps,risk,outcome,
    distance:Math.min(...(vm.objectiveTiles?.length?vm.objectiveTiles:[goal]).map(g=>dist(id,g))),mark:foe?'enemy':friend?'health':destination?'beacon':splash?'lightning':null};
}
function targets(vm){
  const moving=walking(vm.mode);
  const actor=vm.s.allies?.find(a=>vm.mode.endsWith('-'+a.id));
  const choices=Object.keys(vm.choices??{}).filter(id=>cell(id)).map(id=>tileInfo(vm,id)).filter(Boolean);
  choices.sort((a,b)=>a.rank-b.rank||a.risk-b.risk||(moving?a.distance-b.distance:0)||
    a.steps-b.steps||a.id.localeCompare(b.id));
  const rows=choices.map(({id,name,details,risk,outcome,mark})=>
    '<button type="button" class="ch-tile" data-order="tile" data-id="'+escapeText(id)+'">'+
    '<span class="ch-id">'+escapeText(id)+'</span><span class="ch-tile-text">'+
    '<strong>'+(mark?icon(mark):'')+escapeText(name)+'</strong><span>'+escapeText(details)+'</span></span>'+
    '<span class="ch-risk'+(risk||outcome?' ch-loss':'')+'">'+
    (outcome||(risk?'−'+risk+' HP':'Safe'))+'</span></button>').join('');
  const heading=(actor?actor.name.split(' ')[0]+' · ':'')+((vm.mode==='beacon'&&vm.actionLabel)||orders[vm.mode]||(moving?'Move':'Orders'))+' · '+choices.length+(choices.length===1?' target':' targets');
  return title(moving?'Choose a tile':'Choose a target',heading,artMarks[vm.mode]||(actor?'move':vm.mode||'targets'))+
    '<div class="ch-scroll">'+(rows||'<p class="ch-prose">No targets in reach.</p>')+'</div>'+
    footer('<span class="ch-explain" id="ch-note">Expected HP loss for '+escapeText(actor?.name||'Mara')+' if you end the turn here</span>',button('close','Back','left'));
}

// Keep a single native modal. Switching the restart prompt in place preserves the
// browser's original focus return point, including when Android dismisses it.
export function createChambers(send){
  const dialog=document.createElement('dialog');
  dialog.className='fc-chamber';
  dialog.setAttribute('aria-labelledby','ch-title');
  document.body.append(dialog);
  let page='',model,guideOpen=false,scroll=0;

  function sync(){
    dialog.dataset.motion=model.reduce?'reduced':'full';
    dialog.dataset.quality=model.quality||'auto';
    if(page!=='options')return;
    for(const [id] of settings){
      const control=dialog.querySelector('[data-order="'+id+'"]');
      control.setAttribute('aria-checked',String(!!model[id]));
      control.querySelector('.ch-toggle').textContent=model[id]?'On':'Off';
    }
    for(const choice of dialog.querySelectorAll('input[name="ch-quality"]')){
      choice.checked=choice.value===dialog.dataset.quality;
    }
  }
  function show(key){
    page=key;
    dialog.dataset.page=key;
    dialog.dataset.encounter=model.s.thresher?'thresh':model.s.boss?'bell':model.s.road||'glassfen';
    dialog.dataset.outcome=model.s.result||'';
    dialog.innerHTML=({targets,options,result,restart})[key](model);
    if(dialog.querySelector('#ch-note'))dialog.setAttribute('aria-describedby','ch-note');
    else dialog.removeAttribute('aria-describedby');
    if(key==='options'){
      const guide=dialog.querySelector('details');
      guide.addEventListener('click',event=>{
        if(!event.target.closest('summary'))return;
        requestAnimationFrame(()=>{
          if(guide.open&&guide.isConnected)guide.scrollIntoView({block:'start'});
        });
      });
    }
    sync();
    const focus={targets:'tile',options:'book',result:!demo&&model.s.result==='win'?'continue':'restart',restart:'back'}[key];
    const first=dialog.querySelector('[data-order="'+focus+'"]')||dialog.querySelector('button');
    first?.setAttribute('autofocus','');
    if(!dialog.open)dialog.showModal();
    else first?.focus({preventScroll:true});
  }
  function open(key,vm){
    model={...vm};
    if(key==='options'&&dialog.open&&(page==='options'||page==='restart')){sync();return}
    show(key);
  }
  function close(){
    if(dialog.open)dialog.close();
    page='';
  }
  function dismissPage(){
    if(page==='restart'){
      show('options');
      dialog.querySelector('details').open=guideOpen;
      dialog.querySelector('.ch-scroll').scrollTop=scroll;
      dialog.querySelector('[data-order="ask"]').focus({preventScroll:true});
      return;
    }
    const ended=page==='result';
    close();
    if(ended)send('after');
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();dismissPage()});
  dialog.addEventListener('click',event=>{
    if(event.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismissPage();
      return;
    }
    const button=event.target.closest('button');
    if(!button)return;
    const {order,id}=button.dataset;
    if(order==='book'||order==='jobs'||order==='continue'){
      close();
      if(order==='continue')send('book','continue');
      else send(order,id);
      return;
    }
    if(order==='close'||order==='back'){dismissPage();return}
    if(order==='ask'){
      guideOpen=dialog.querySelector('details').open;
      scroll=dialog.querySelector('.ch-scroll').scrollTop;
      show('restart');return;
    }
    if(settings.some(([key])=>order===key)){
      model[order]=!model[order];sync();send(order);return;
    }
    if(order==='tile'||order==='after'||order==='restart'){close();send(order,id)}
  });
  dialog.addEventListener('change',event=>{
    const radio=event.target;
    if(radio.name!=='ch-quality'||!radio.checked)return;
    model.quality=radio.value;sync();send('quality',radio.value);
  });
  dialog.addEventListener('keydown',event=>{
    if(page!=='targets'||!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
    const list=[...dialog.querySelectorAll('.ch-tile')];
    if(!list.length)return;
    event.preventDefault();
    const index=list.indexOf(document.activeElement);
    const next=event.key==='Home'?0:event.key==='End'?list.length-1:
      Math.max(0,Math.min(list.length-1,index+(event.key==='ArrowDown'?1:-1)));
    list[next].focus({preventScroll:true});
    list[next].scrollIntoView({block:'nearest'});
  });
  return {open,close,isOpen:()=>dialog.open};
}
