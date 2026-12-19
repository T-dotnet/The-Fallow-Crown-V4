import {icon} from './icons.mjs';
import {isWinter,winterNames} from './winter-index.mjs';
import {
  jobs,job,skill,skillJob,signature,rankProgress,unlocked,mastered,canTrain,
  allGear as equipment,item,available,totalJP,seals,bossCalls,
} from './jobs.mjs';

const shortNames={warden:'Warden',cantor:'Cantor',duelist:'Duelist',storm:'Storm',saint:'Saint',founder:'Founder'};
const skillArt={
  riposte:'counter',fireproof:'ember',reservoir:'magic',longlight:'lantern',vault:'jump',
  vengeance:'parry',grounded:'lightning',deepfreeze:'frost',purity:'sun',mercy:'health',
};
const tabs={job:['Jobs','jobs'],skills:['Skills','magic'],gear:['Gear','armor']};
const escapeText=value=>String(value??'').replace(/[<>"'&]/g,c=>({
  '<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;',
})[c]);
const badge=id=>icon('job-'+id);
const sigil=id=>icon(skillArt[id]||id);
const trainedCount=(p,owner)=>owner.skills.filter(k=>p.learned.includes(k.id)).length;
const jp=n=>'<span class="cp-jp">'+icon('jp')+'<b>'+n+'</b> JP</span>';
const bank=n=>'<button type="button" class="cp-bank" data-cp="points" aria-label="'+
  n+' unspent JP · How to earn JP" aria-expanded="false" title="How to earn JP">'+jp(n)+icon('info')+'</button>';
const instructions=()=>'<details class="cp-help"><summary>'+icon('info')+'How to earn JP</summary>'+
  '<p>Earn points for your equipped job. Moving earns 4 JP, acting earns 8, and a reaction or takedown earns 4. A win grants 16 JP and a loss grants 4.</p>'+
  '<p>Spend JP to learn skills. XP counts every point you have earned in this job. Spending JP keeps your rank.</p></details>';
const action=(cmd,value,label,mark,style='',attrs='')=>
  '<button class="cp-action '+style+'" type="button" data-cp="'+cmd+'" data-value="'+value+'" '+attrs+'>'+
  (mark?icon(mark):'')+'<span>'+label+'</span></button>';

function header(p,tab){
  return '<header class="cp-head"><div class="cp-identity"><span class="cp-crest">'+icon('crown')+
    '</span><div><h2>Mara Venn</h2><span>'+escapeText(job(p.job).name)+'</span></div></div>'+
    '<nav aria-label="Character" class="cp-tabs">'+Object.entries(tabs).map(([id,[label,mark]])=>
      '<button type="button" data-cp="tab" data-value="'+id+'" aria-pressed="'+(tab===id)+'">'+
      icon(mark)+label+'</button>').join('')+'</nav>'+
    '<button type="button" class="cp-close" data-cp="leave" aria-label="Close character menu" title="Close">'+icon('close')+'</button></header>';
}

// Selection is independent of the equipped job. Even an unavailable costume can be tried.
function emblems(p,selected,skills){
  return '<div class="cp-emblems" role="group" aria-label="Choose a job to preview">'+jobs.map(j=>{
    const locked=!unlocked(p,j.id),wearing=p.job===j.id,master=mastered(p,j.id);
    const count=trainedCount(p,j),progress=rankProgress(p,j.id);
    const status=locked?'Locked · '+j.requirement:(wearing?'Equipped · ':'')+(master?'Mastered':'Rank '+progress.rank);
    const label=escapeText(j.name+' · '+status+' · '+count+' of '+j.skills.length+' skills learned');
    return '<button type="button" class="cp-emblem" data-cp="job" data-value="'+j.id+
      '" aria-pressed="'+(selected===j.id)+'" aria-label="'+label+'" title="'+label+'"'+
      (locked?' data-locked':'')+(wearing?' data-equipped':'')+'>'+
      '<span class="cp-arch">'+badge(j.id)+'</span><span class="cp-emblem-name">'+shortNames[j.id]+'</span>'+
      '<span class="cp-badge">'+(locked?icon('lock'):wearing?icon('confirm'):master?icon('crown'):'')+'</span>'+
      (skills?'<span class="cp-count">'+count+'/'+j.skills.length+'</span>':'')+'</button>';
  }).join('')+'</div>';
}

function jobPage(p,id){
  const j=job(id),sig=signature(id),progress=rankProgress(p,id);
  const {rank,xp,floor,next}=progress;
  const percent=next==null?100:Math.max(0,Math.min(100,(xp-floor)/(next-floor)*100));
  const masteredHere=mastered(p,id),learned=trainedCount(p,j);
  const ranks=Array.from({length:5},(_,i)=>'<i'+(i<rank?' class="cp-earned"':'')+'></i>').join('');
  return '<div class="cp-job"><div class="cp-name"><h3>'+escapeText(j.name)+'</h3>'+bank(p.jp[id])+'</div>'+
    '<div class="cp-rank"><strong>Rank '+rank+'</strong><span class="cp-pips" aria-hidden="true">'+ranks+'</span>'+
    '<span>'+xp+(next==null?'':' / '+next)+' XP</span></div>'+
    '<div class="cp-track" role="progressbar" aria-label="Rank progress" aria-valuenow="'+Math.round(percent)+
      '" aria-valuetext="'+xp+(next==null?' XP · Highest rank':' of '+next+' XP')+'"><i style="width:'+percent+'%"></i></div>'+
    '<p class="cp-story">'+escapeText(j.description)+'</p>'+
    '<div class="cp-perk">'+icon(id==='founder'?'bash':'armor')+'<div><strong>Job bonus</strong> '+escapeText(j.perk)+'</div></div>'+
    '<div class="cp-gift">'+sigil(sig.id)+'<div><strong>'+escapeText(sig.name)+'</strong><small>Signature · '+sig.uses+(sig.uses===1?' use':' uses')+'</small>'+
    '<p>'+escapeText(sig.description)+'</p></div></div>'+
    '<div class="cp-mastery">'+icon('crown')+'<div><strong>'+(masteredHere?'Mastered':'Mastery')+'</strong> '+
      learned+'/'+j.skills.length+' skills · '+(rank>=5?'Rank 5 reached':'Requires rank 5')+'</div></div>'+
    instructions()+'</div>';
}
function skillsPage(p,id){
  const j=job(id),locked=!unlocked(p,id);
  const lead=locked?'<p class="cp-unlock">'+icon('lock')+escapeText(j.requirement)+'</p>':
    id==='founder'?'<p class="cp-explain">Any job can call Vesna. Learn and equip her signature to carry the extra 2 HP of healing to another job.</p>':
    '<p class="cp-explain">Equip this job to use its signature for free. Learn it to use it with other jobs.</p>';
  const list=j.skills.map(k=>{
    const known=p.learned.includes(k.id),can=canTrain(p,k.id),worn=p[k.type]===k.id;
    const hint=k.type==='active'?'Signature': 'Trait';
    const uses=k.uses?' · '+k.uses+(k.uses===1?' use':' uses'):'';
    const title=known?(worn?'Remove':'Equip')+' '+k.name:'Learn '+k.name+' for '+k.cost+' JP';
    const block=known?'':can?'':locked?j.requirement:'Need '+Math.max(0,k.cost-p.jp[id])+' more '+shortNames[id]+' JP';
    const attrs='aria-label="'+escapeText(title+(block?' · '+block:''))+'" title="'+escapeText(block||title)+'"'+(block?' disabled':'');
    const control=known? action(worn?'remove':'apply',k.id,worn?'Remove':'Equip',null,worn?'cp-secondary':'cp-green',attrs):
      action('train',k.id,(locked?'Locked':can?'Learn':'Cost')+' <b>'+k.cost+' JP</b>',null,'cp-red',attrs);
    return '<div class="cp-skill" data-skill="'+k.id+'"><span class="cp-ability">'+sigil(k.id)+'</span>'+
      '<div class="cp-copy"><h4>'+escapeText(k.name)+'</h4><small>'+hint+uses+
      (known?' <em>· '+(worn?'Equipped':'Learned')+'</em>':'')+'</small>'+
      '<p>'+escapeText(k.description)+'</p></div>'+control+'</div>';
  }).join('');
  return '<div class="cp-lead"><div class="cp-name"><h3>'+escapeText(j.name)+'</h3>'+bank(p.jp[id])+'</div>'+lead+'</div>'+list+instructions();
}
function slots(p){
  return ['active','trait'].map(type=>{
    const current=p[type]&&skill(p[type]);
    return '<button type="button" class="cp-slot" data-cp="slot" data-value="'+type+'"'+
      (!current?' disabled':' title="Find '+escapeText(current.name)+' in Skills"')+'>'+
      (current?sigil(current.id):icon(type==='active'?'magic':'trait'))+
      '<span><small>'+(type==='active'?'Extra active':'Trait')+'</small><strong>'+
      (current?escapeText(current.name):'Empty')+'</strong></span></button>';
  }).join('');
}
function gearTabs(p,slot){
  return '<div class="cp-loadout" role="group" aria-label="Gear slot">'+['weapon','shield'].map(type=>
    '<button type="button" data-cp="gear" data-value="'+type+'" aria-pressed="'+(slot===type)+'">'+
      icon(type==='weapon'?'sword':'guard')+'<span><small>'+(type==='weapon'?'Weapon':'Shield')+'</small>'+
      '<strong>'+escapeText(item(p[type]).name)+'</strong></span></button>').join('')+'</div>';
}
function gearPage(p,slot,id,chapter){
  const list=equipment.filter(k=>k.slot===slot);
  const group=north=>{
    const pieces=list.filter(k=>isWinter(k.drop)===north);
    const count=pieces.filter(k=>available(p,k.id)).length;
    const call=seals.find(a=>isWinter(a.drop)===north),has=bossCalls(p).includes(call.id);
    return '<div class="cp-catalog">'+icon(north?'job-founder':'job-warden')+
      '<strong>'+(north?'The Price of Bread':'The Flood Ledger')+'</strong><span>'+count+' / '+pieces.length+'</span></div>'+
     '<div class="cp-lead"><div class="cp-gift">'+sigil(call.id)+'<div><strong>'+call.name+'</strong>'+
       '<small>Summon · '+(has?'Arts · Once per battle':'Defeat '+(north?'the Gilded Thresher':'the Drowned Bell'))+'</small>'+
       '<p>'+call.description+'</p></div></div></div>'+
     pieces.map(k=>{
      const locked=!available(p,k.id),worn=p[slot]===k.id;
      const state=locked?'Locked':worn?'Equipped':'Available';
      const source=locked?k.requirement:k.drop==='bell'?'The Drowned Bell':winterNames[k.drop];
      return '<button type="button" class="cp-piece" data-cp="item" data-value="'+k.id+'" aria-pressed="'+(id===k.id)+'">'+
        '<span class="cp-weapon">'+icon(k.id)+'</span><span class="cp-copy"><strong>'+escapeText(k.name)+'</strong>'+
        '<span>'+escapeText(k.description)+'</span><small class="'+(locked?'cp-locked':'')+'">'+
        (locked?icon('lock'):worn?icon('confirm'):'')+state+(source?' · '+escapeText(source):'')+
        '</small></span></button>';
    }).join('');
  };
  // The village can belong to a different act from the active battle.
  // In battle retain the original progression-based ordering.
  const north=chapter?isWinter(chapter):unlocked(p,'founder');
  return '<div class="cp-gear-lead"><span>Earned across all jobs</span>'+jp(totalJP(p))+'</div>'+
    group(north)+group(!north);
}
function bottom(p,tab,slot,id){
  if(tab==='skills')return slots(p);
  const jobSlot=slot==='job';
  if(p[slot]===id)return '<span class="cp-wearing">'+icon('confirm')+'Equipped</span>'+
    (jobSlot?action('tab','skills','View skills','magic','cp-green'):action('leave','','Done','confirm','cp-green'));
  const ready=jobSlot?unlocked(p,id):available(p,id);
  if(!ready){
    const requirement=jobSlot?(id==='founder'?'':'Reach ')+job(id).requirement:
      item(id).drop?item(id).requirement:(item(id).threshold-totalJP(p))+' JP to unlock';
    return '<span class="cp-requirement">'+icon('lock')+'<span>'+escapeText(requirement)+'</span></span>'+
      action('revert','','Revert','undo');
  }
  return action('revert','','Revert','undo','cp-secondary')+
    action('equip',id,jobSlot?'Equip job':'Equip','equip','cp-green');
}

export function createChapel(send,chapter){
  const panel=document.createElement('section');
  panel.className='fc-chapel';
  panel.setAttribute('aria-label','Mara Venn · Jobs, skills and gear');
  panel.hidden=true;
  document.body.append(panel);
  let profile,tab='job',selected,gear='weapon',pieces={},previewKey='',hover=null,previousFocus;
  let fingerprint='',scrollY={},helpOpen=false;

  const slot=()=>tab==='gear'?gear:'job';
  const pick=()=>tab==='gear'?pieces[gear]:selected;
  const positionKey=()=>tab+':'+(tab==='gear'?gear:selected);
  // Some phone browsers conceal their scrollbar until the first swipe. Give
  // these screens the same visible indication of further skills as desktop.
  function scrollMark(){
    if(panel.hidden)return;
    const area=panel.querySelector('.cp-scroll'),mark=panel.querySelector('.cp-scrollmark');
    const height=area.clientHeight,range=area.scrollHeight-height;
    mark.hidden=range<3||area.offsetWidth>area.clientWidth;
    if(mark.hidden)return;
    const size=Math.max(16,Math.round(height*height/area.scrollHeight));
    mark.style.top=area.offsetTop+'px';mark.style.height=height+'px';
    mark.firstChild.style.height=size+'px';
    mark.firstChild.style.transform='translateY('+Math.round((height-size)*area.scrollTop/range)+'px)';
  }
  const sizeObserver=new ResizeObserver(scrollMark);
  panel.addEventListener('scroll',scrollMark,true);
  function syncModel(){
    const focus=hover||{slot:slot(),id:pick()};
    const trial=focus.id!==profile[focus.slot]?focus:null;
    const key=trial?trial.slot+':'+trial.id:'';
    if(key===previewKey)return;
    previewKey=key;send('try',trial);
  }
  function remember(){
    const scroller=panel.querySelector('.cp-scroll');
    if(scroller)scrollY[scroller.dataset.position]=scroller.scrollTop;
    const help=panel.querySelector('details');
    if(help)helpOpen=help.open;
  }
  function draw(){
    const active=panel.contains(document.activeElement)?document.activeElement:null;
    const insideHelp=active?.matches('summary');
    const focus=active?.dataset;
    const position=positionKey();
    panel.dataset.tab=tab;
    panel.dataset.job=selected;
    const body=tab==='job'?jobPage(profile,selected):tab==='skills'?skillsPage(profile,selected):gearPage(profile,gear,pieces[gear],chapter);
    panel.innerHTML=header(profile,tab)+
      (tab==='gear'?gearTabs(profile,gear):emblems(profile,selected,tab==='skills'))+
      '<div class="cp-scroll" data-position="'+position+'">'+body+'</div>'+
      '<div class="cp-scrollmark" aria-hidden="true" hidden><i></i></div>'+
      '<footer class="cp-bottom">'+bottom(profile,tab,slot(),pick())+'</footer>';
    const help=panel.querySelector('details');
    if(help){
      help.open=helpOpen;
      const bank=panel.querySelector('.cp-bank');
      bank.setAttribute('aria-expanded',String(help.open));
      help.addEventListener('toggle',()=>{
        bank.setAttribute('aria-expanded',String(help.open));
        scrollMark();
      });
    }
    const scroller=panel.querySelector('.cp-scroll');
    scroller.scrollTop=scrollY[position]||0;
    sizeObserver.disconnect();sizeObserver.observe(scroller);scrollMark();
    if(focus){
      const candidates=[...panel.querySelectorAll('button:not(:disabled)')];
      const next=insideHelp?panel.querySelector('summary'):
        candidates.find(b=>b.dataset.cp===focus.cp&&b.dataset.value===focus.value)??
        candidates.find(b=>focus.value&&b.dataset.value===focus.value)??
        candidates.find(b=>b.dataset.cp==='tab'&&b.dataset.value===tab);
      next?.focus({preventScroll:true});
    }
  }
  function open(p,initial='job'){
    const first=panel.hidden;
    const stamp=JSON.stringify(p);
    if(!first&&fingerprint===stamp)return;
    if(first){
      previousFocus=document.activeElement;
      selected=p.job;pieces={weapon:p.weapon,shield:p.shield};gear='weapon';tab=Object.hasOwn(tabs,initial)?initial:'job';
      hover=null;scrollY={};helpOpen=false;panel.hidden=false;
    }else remember();
    profile=p;fingerprint=stamp;
    draw();
    if(first)panel.querySelector('[data-cp="tab"][data-value="'+tab+'"]')?.focus({preventScroll:true});
    syncModel();
  }
  function close(){
    if(panel.hidden)return;
    const wasFocused=panel.contains(document.activeElement);
    const origin=previousFocus;
    panel.hidden=true;hover=null;sizeObserver.disconnect();
    if(previewKey){previewKey='';send('try',null)}
    // The battle HUD becomes visible in the caller's leave handler.
    if(wasFocused)queueMicrotask(()=>{
      if(panel.hidden&&(document.activeElement===document.body||panel.contains(document.activeElement)))
        origin?.focus?.({preventScroll:true});
    });
  }
  function leave(){close();send('leave')}
  function select(button){
    const {cp:cmd,value}=button.dataset;
    if(cmd==='leave'){leave();return}
    if(cmd==='points'){
      const help=panel.querySelector('details');
      help.open=!help.open;
      if(help.open){
        help.querySelector('summary').focus({preventScroll:true});
        help.scrollIntoView({block:'nearest'});
      }
      return;
    }
    if(cmd==='train'){send('train',value);return}
    if(cmd==='apply'||cmd==='remove'){
      send('equip',{slot:skill(value).type,id:cmd==='remove'?'':value});return;
    }
    if(cmd==='equip'){send('equip',{slot:slot(),id:value});return}
    remember();hover=null;
    if(cmd==='tab')tab=value;
    if(cmd==='job')selected=value;
    if(cmd==='gear')gear=value;
    if(cmd==='item')pieces[gear]=value;
    if(cmd==='slot')selected=skillJob(profile[value]).id;
    if(cmd==='revert'){
      if(tab==='gear')pieces[gear]=profile[gear];
      else selected=profile.job;
    }
    draw();syncModel();
    if(cmd==='item'||cmd==='revert')panel.querySelector('.cp-piece[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
    if(cmd==='slot'){
      const row=panel.querySelector('[data-skill="'+profile[value]+'"]');
      row?.querySelector('button')?.focus({preventScroll:true});
      row?.scrollIntoView({block:'nearest'});
    }
  }
  panel.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(button&&!button.disabled)select(button);
    if(event.target.closest('summary'))requestAnimationFrame(()=>{
      panel.querySelector('details[open]')?.scrollIntoView({block:'nearest'});
    });
  });
  // Hover never commits a choice. A tap or click holds a preview until explicitly changed.
  panel.addEventListener('pointerover',event=>{
    if(event.pointerType!=='mouse'||panel.hidden)return;
    const button=event.target.closest('[data-cp=job],[data-cp=item]');
    hover=button?{slot:slot(),id:button.dataset.value}:null;
    syncModel();
  });
  panel.addEventListener('pointerleave',()=>{
    if(!hover||panel.hidden)return;
    hover=null;syncModel();
  });
  panel.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();leave();return}
    const control=event.target.closest('[data-cp]');
    if(!control)return;
    const kind=control.dataset.cp;
    const arrows=kind==='item'?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
    if(!['tab','job','gear','item'].includes(kind)||!arrows.includes(event.key))return;
    event.preventDefault();event.stopPropagation();
    const group=[...panel.querySelectorAll('[data-cp="'+kind+'"]')];
    const next=group[(group.indexOf(control)+(event.key===arrows[0]?-1:1)+group.length)%group.length];
    next.focus({preventScroll:true});select(next);
    if(kind==='item')document.activeElement?.scrollIntoView({block:'nearest'});
  });
  function insets(){
    const empty={left:0,top:0,right:0,bottom:0};
    if(panel.hidden)return empty;
    const r=panel.getBoundingClientRect();
    if(getComputedStyle(panel).getPropertyValue('--cp-dock').trim()==='bottom')
      empty.bottom=Math.ceil(innerHeight-r.top);
    else empty.right=Math.ceil(innerWidth-r.left);
    return empty;
  }
  return {open,close,isOpen:()=>!panel.hidden,insets};
}
