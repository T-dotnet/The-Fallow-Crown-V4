import {arch} from '../shrine/battle-ornaments.mjs';
import {supplies} from '../shrine/provisions.mjs';
import {perkText,skillText,gearText,supplyText,signatureCost} from '../v2/acts/kit.mjs';
import {jobs,job,skill,skillJob,rank,rankSteps,totalJP,unlocked,allGear,capitalGear,workshopGear,item,available,calls,summons,writ,equip,train} from './gear.mjs';
import {glyph} from './hud-art.mjs';
import {materials} from './workshop-ui.mjs';
import {inlay} from './town-inlay.mjs';

const short={warden:'Warden',cantor:'Cantor',duelist:'Duelist',storm:'Oracle',saint:'Saint',founder:'Bell',regent:'Regent'};
const signs={riposte:'counter',fireproof:'ember',reservoir:'magic',longlight:'lantern',vault:'jump',
 vengeance:'parry',grounded:'lightning',deepfreeze:'frost',purity:'sun',mercy:'health'};
const names={jobs:'Jobs',skills:'Skills',gear:'Gear',bag:'Bag',summons:'Summons'};
const usage=s=>(s.id===writ.id?writ.cost:signatureCost(s.id))+' Focus · '+s.uses+(s.uses===1?' use':' uses');
const equipped='<span class="mint">'+glyph('confirm')+'Equipped</span>';
const requirement=j=>['founder','regent'].includes(j.id)?j.requirement:'Reach '+j.requirement;
const badge=(icon,title,text,label='')=>'<article class="talent">'+glyph(icon)+'<div><h3>'+title+'</h3>'+
 (label?'<small>'+label+'</small>':'')+'<p>'+text+'</p></div></article>';
const requirementForCall={
 vesna:'Defeat the Drowned Bell in Act I.',
 harvest:'Defeat the Gilded Thresher in Act II.',
 deluge:'Clear The Winter Garden.',
 veyrahour:'Defeat Veyra in The Last Key.'
};

export function vestry({press,go,link,commit,open,start=''}){
 const linked=start.startsWith('gear-')?item(start.slice(5)):null;
 let tab=linked?'gear':['gear','bag','summons'].includes(start)?start:'jobs',selection,slot=linked?.slot||'weapon',piece=linked?.id;
 const outfit=p=>tab==='gear'?{...p,[slot]:piece}:['jobs','skills'].includes(tab)?{...p,job:selection}:p;
 const caption=p=>{
  const q=outfit(p);
  const trial=p.job!==q.job?job(q.job):p[slot]!==q[slot]?item(q[slot]):null;
  return trial?'Preview · '+trial.name:job(p.job).name+' · Rank '+rank(p);
 };
 const bank=(amount)=>press('guide','',glyph('jp')+amount+' JP'+glyph('info'),'bank','aria-haspopup="dialog" aria-label="'+amount+' job points. Progress guide"');
 const tabs=()=>'<nav class="vestry-tabs" aria-label="Royal Vestry">'+Object.entries(names).map(([id,title])=>
  press('tab',id,title,'section','aria-pressed="'+(tab===id)+'"')).join('')+'</nav>';
 function picker(p){
  if(tab==='bag'||tab==='summons')return '';
  if(tab==='gear')return '<div class="tabs gear-tabs" role="group" aria-label="Equipment slot">'+
   ['weapon','shield'].map(key=>press('slot',key,glyph(key==='weapon'?'sword':'guard')+
   '<span><small>'+(key==='weapon'?'Weapon':'Shield')+'</small><b>'+item(p[key]).name+'</b></span>','kit-slot',
   'aria-pressed="'+(slot===key)+'"')).join('')+'</div>';
  return '<div class="gallery professions" role="group" aria-label="Choose a job">'+jobs.map(j=>{
   const own=j.id===p.job,ready=unlocked(p,j.id),stamp=own?'confirm':ready?'':'lock';
   const label=j.name+(own?' · Equipped':'')+' · '+(ready?'Rank '+rank(p,j.id):j.requirement);
   return press('job',j.id,'<span class="cameo">'+glyph('job-'+j.id)+arch+(stamp?'<i>'+glyph(stamp)+'</i>':'')+'</span>'+
    '<b>'+short[j.id]+'</b>','candidate'+(ready?'':' locked'),'aria-label="'+label+'" title="'+label+'" aria-pressed="'+(j.id===selection)+'"');
  }).join('')+'</div>';
 }
 function jobBook(p){
  const j=job(selection),r=rank(p,j.id),xp=p.xp[j.id],base=rankSteps[r-1],next=rankSteps[r];
  const signature=j.skills[0],count=j.skills.filter(s=>p.learned.includes(s.id)).length;
  const note=unlocked(p,j.id)?'<div class="meter"><span>Rank '+r+'</span><progress aria-label="Rank '+r+'" max="'+
   (next?next-base:1)+'" value="'+(next?xp-base:1)+'"></progress><span>'+xp+(next?' / '+next:'')+' XP</span></div>':
   '<p class="gate">'+glyph('lock')+requirement(j)+'</p>';
  const header='<div class="bio"><div class="heading"><h2>'+j.name+'</h2>'+bank(p.jp[j.id])+'</div>'+note+'</div>';
  if(tab==='jobs')return header+badge('armor','Job bonus',perkText(j.id)||j.perk)+
   badge(signature.id,signature.name,skillText(signature.id)||signature.description,'Signature · '+usage(signature))+
   badge('crown','Mastery',(r<rankSteps.length?'Rank 5 required':count===j.skills.length?'Mastered':'Rank 5 reached')+' · '+count+' / '+j.skills.length+' skills learned');
  return header+'<p class="fine">Each job grants its signature. Learn it to carry it into other jobs.</p>'+j.skills.map(s=>{
   const native=j.id===p.job&&s.type==='active',known=p.learned.includes(s.id),saved=s.id===p[s.type];
   const can=unlocked(p,j.id)&&p.jp[j.id]>=s.cost;
   const cost=s.cost+' JP',verb=known?saved?'Remove':'Equip':'Learn';
   const label=verb+' '+s.name+(known?'':' for '+cost);
   const action=known?saved?'remove':'apply':'learn';
   const control=known&&native&&!saved?'<span class="mint">Learned</span>':press(action,s.id,known?verb:
    '<span>'+(can?'Learn':'Cost')+'<b>'+cost+'</b></span>','cut '+(saved?'':known?'apply':'primary'),
    'aria-label="'+label+'"'+(known||can?'':' disabled'));
   const type=s.type==='trait'?'Trait':(native?'Native':'Signature')+' · '+usage(s);
   const note=saved?(native?' · Saved for other jobs':' · Equipped'):'';
   return '<article tabindex="-1" data-skill="'+s.id+'" class="talent learn">'+glyph(signs[s.id]||s.id)+
    '<div><h3>'+s.name+'</h3><small>'+type+note+'</small><p>'+(skillText(s.id)||s.description)+'</p></div>'+control+'</article>';
  }).join('');
 }
 function gearBook(p){
  const list=allGear.filter(g=>g.slot===slot),ready=list.filter(g=>available(p,g.id)).length;
  const section=(title,items)=>'<h3 class="band">'+title+'</h3>'+items.map(g=>{
   const allowed=available(p,g.id);
   const state=!allowed?glyph('lock')+g.requirement:p[slot]===g.id?glyph('confirm')+'Equipped':'Owned';
   const icon=workshopGear.includes(g)?inlay(g.id):glyph(g.id);
   return press('piece',g.id,icon+'<span><b>'+g.name+'</b><span>'+(gearText(g.id)||g.description)+
    '</span><small>'+state+'</small></span>','gear-option'+(allowed?'':' locked'),'aria-pressed="'+(piece===g.id)+'"');
  }).join('');
  const capital=g=>capitalGear.includes(g);
  return '<div class="heading earned"><span>'+ready+' / '+list.length+' owned · Lifetime</span>'+bank(totalJP(p))+'</div>'+
   section('The Gilt Hide',list.filter(g=>workshopGear.includes(g)))+
   section('A Queen for an Hour',list.filter(g=>capital(g)&&!workshopGear.includes(g)))+
   section('The Flood Ledger',list.filter(g=>!g.drop||g.drop==='bell'))+
   section('The Price of Bread',list.filter(g=>g.drop&&g.drop!=='bell'&&!capital(g)));
 }
 function bag(p){
  const fittings=workshopGear.filter(g=>available(p,g.id)).map(g=>
   press('fitting',g.id,inlay(g.id)+'<span><b>'+g.name+'</b><small>'+(p[g.slot]===g.id?'Equipped':'View in Gear')+'</small></span>'+
    glyph('right'),'gear-option mn-fitting','aria-label="View '+g.name+' in Gear"')).join('');
  return '<div class="bio"><h2>Field bag</h2><p>Mara can use one supply per round.</p></div>'+supplies.map(i=>
   '<article class="talent supply">'+glyph(i.id)+'<div><h3>'+i.name+'</h3><p>'+supplyText(i.id)+'</p>'+
   '<small>Buy '+i.cost+' · Sell '+i.sell+' silver</small></div><strong>× '+p.bag[i.id]+'</strong></article>').join('')+
   '<h3 class="band">Workshop materials</h3>'+materials(p)+
   '<p class="fine">Equip a Watch sword or Guard shield in Gear, or take it to Anka to craft a new piece.</p>'+
   (fittings?'<h3 class="band">Stolen &amp; crafted gear</h3>'+fittings:'');
 }
 function spirits(p){
  const held=summons(p);
  const list=held.includes('veyrahour')?[...calls].reverse():calls;
  return '<div class="bio"><h2>Summons</h2><p>Earn these calls through victories. Mara can use them with any job. They take no skill slot.</p></div>'+
   list.map(a=>{
    const open=held.includes(a.id);
    const msg=open?'<span class="mint">'+glyph('confirm')+'Ready in battle</span>':
     '<span class="gate">'+glyph('lock')+requirementForCall[a.id]+'</span>';
    return badge(a.id,a.label,a.description+msg,a.cost+' Focus · Once per battle');
   }).join('');
 }
 function footer(p){
  if(tab==='skills')return ['active','trait'].map(type=>{
   const s=skill(p[type]);
   const label=type==='trait'?'Trait':s&&skillJob(s.id).id===p.job?'Native here':'Extra signature';
   return press('find',type,glyph(s?signs[s.id]||s.id:type==='active'?'magic':'trait')+
    '<span><small>'+label+'</small><b>'+(s?s.name:'Empty')+'</b></span>','kit-slot',s?'title="Find '+s.name+'"':'disabled');
  }).join('');
  if(tab==='bag')return go(link('workshop'),glyph('hammer')+'Workshop')+go(link('market'),glyph('trade')+'Visit shop','cut primary');
  if(tab==='summons')return '<span>'+summons(p).length+' / '+calls.length+' unlocked</span>'+go(link('atlas'),glyph('quill')+'Act III map','cut primary');
  const role=tab==='jobs',id=role?selection:piece,owned=role?unlocked(p,id):available(p,id);
  const current=p[role?'job':slot]===id;
  const back=press('revert','',glyph('undo')+'Revert');
  const arts=press('view','skills',glyph('skill')+'Skills','cut primary');
  if(current)return equipped+(role?arts:go(link('town'),glyph('confirm')+'Done','cut primary'));
  if(owned)return back+press('equip',id,glyph('equip')+(role?'Equip job':'Equip'),'cut apply');
  if(role)return back+arts;
  const g=item(id),need=g.drop?g.requirement:(g.threshold-totalJP(p))+' JP to unlock';
  if(g.drop==='workshop')return back+go(link('workshop')+'#'+g.id,glyph('hammer')+'The Gilt Hide','cut primary');
  return '<span class="gate">'+glyph('lock')+need+'</span>'+back;
 }
 function render(p){
  selection??=p.job;
  piece??=p[slot];
  const page=({jobs:jobBook,skills:jobBook,gear:gearBook,bag,summons:spirits})[tab];
  return tabs()+picker(p)+'<section class="roll" tabindex="0" aria-label="'+names[tab]+' details">'+page(p)+
   '</section><footer class="foot-'+tab+'">'+footer(p)+'</footer>';
 }
 function choose(action,id,p,refresh){
  const chosen=tab==='gear'?'.gear-option[aria-pressed=true]':'.candidate[aria-pressed=true]';
  if(action==='guide')return open('Ranks &amp; training',
   '<p>Mara earns job points (JP) for her battle job. Victory adds 16 JP and defeat adds 4. Finish the battle to collect them.</p>'+
   '<p>Each JP earned adds one XP. Spend the points on skills without losing your rank or the gear it unlocked.</p>'+
   '<ol>'+rankSteps.map((n,i)=>'<li>Rank '+(i+1)+' · '+n+' XP</li>').join('')+'</ol>'+
   '<p>Reach rank 5 and learn all three skills to master a job. Equip one extra signature and one trait. Summons are always available once earned.</p>');
  if(action==='tab'||action==='view'){
   tab=id;
   return refresh({focus:action==='view'?'.section[aria-pressed=true]':undefined});
  }
  if(action==='job'){selection=id;return refresh()}
  if(action==='slot'){slot=id;piece=p[id];return refresh()}
  if(action==='piece'){piece=id;return refresh({keep:true,reveal:true})}
  if(action==='fitting'){
   tab='gear';slot=item(id).slot;piece=id;
   return refresh({focus:'.gear-option[aria-pressed=true]'});
  }
  if(action==='find'){
   const pick=p[id];
   selection=skillJob(pick).id;
   return refresh({focus:'[data-skill="'+pick+'"] button'});
  }
  if(action==='revert'){
   if(tab==='gear')piece=p[slot];else selection=p.job;
   return refresh({focus:chosen});
  }
  if(action==='equip'){
   const key=tab==='jobs'?'job':slot;
   const name=tab==='jobs'?job(id).name:item(id).name;
   return commit(equip(p,key,id),name+' equipped.',chosen);
  }
  if(action==='learn'||action==='apply'||action==='remove'){
   const s=skill(id);
   const next=action==='learn'?train(p,id):equip(p,s.type,action==='apply'?id:'');
   const note=action==='learn'?'Learned '+s.name+' · −'+s.cost+' JP':s.name+(action==='apply'?' equipped.':' removed.');
   const focus='[data-skill="'+id+'"]'+(s.type==='active'&&selection===p.job?'':' button');
   return commit(next,note,focus);
  }
 }
 const illustration=()=>tab==='gear'&&workshopGear.includes(item(piece))?piece:null;
 return {outfit,caption,render,choose,illustration};
}
