import {folioLink} from '../v4/company/routes.mjs';
import {heroes,sockets,fit,normalize,inventory} from '../lantern/gems-core.mjs';
import {gemArt} from '../lantern/gems-art.mjs';
import {candidates} from './gear.mjs';
import {isV4,campaign3} from '../v3/routes.mjs';
import {jobShelf,gearShelf,gearTabs,requirements,fittingLink} from '../shrine/armoury.mjs';
import {emblem} from '../shrine/treasure.mjs';
import {supplies} from '../shrine/provisions.mjs';
import {perkText,skillText,gearText,supplyText,signatureCost} from '../v2/acts/kit.mjs';
import {jobs,job,skill,skillJob,rank,rankSteps,totalJP,unlocked,allGear,capitalGear,workshopGear,item,available,calls,summons,writ,equip,train} from './gear.mjs';
import {glyph} from './hud-art.mjs';
import {materials} from './workshop-ui.mjs';
import {inlay} from './town-inlay.mjs';

const names={jobs:'Jobs',skills:'Skills',gear:'Gear',bag:'Bag',summons:'Summons'};
const cost=s=>s.id===writ.id?writ.cost:signatureCost(s.id);
const equipped='<span class="mint">'+glyph('confirm')+'Equipped</span>';
const badge=(icon,title,text,label='')=>'<article class="talent">'+glyph(icon)+'<div><h3>'+title+'</h3>'+
 (label?'<small>'+label+'</small>':'')+'<p>'+text+'</p></div></article>';
const requirementForCall={
 vesna:'Defeat the Drowned Bell in Act I.',
 harvest:'Defeat the Gilded Thresher in Act II.',
 deluge:'Clear The Winter Garden.',
 veyrahour:'Defeat Veyra in The Last Key.'
};

export function vestry({press,go,link,commit,open,start='',fitting,returnHref}){
 const illuminated=isV4();
 const titles=fitting?.tabs||(illuminated?{jobs:'Jobs',skills:'Skills',gear:'Gear',gems:'Gems',summons:'Summons'}:names),catalogue=fitting?.gear||allGear;
 const art=illuminated?{jobs:glyph('jobs'),skills:glyph('skill'),gear:glyph('armor'),gems:gemArt('ice1'),summons:glyph('crown')}:{};
 const usage=s=>(fitting?.cost(s)??cost(s))+' Focus · '+s.uses+(s.uses===1?' use':' uses');
 const linked=start.startsWith('gear-')?catalogue.find(g=>g.id===start.slice(5)):null;
 const third=campaign3(),training=start.startsWith('skills-')&&(!fitting||third);
 const key=training?'job-'+start.slice(7):start;
 let tab=linked?'gear':training?'skills':Object.hasOwn(titles,start)?start:'jobs',
  selection=third&&key.startsWith('job-')?job(key.slice(4))?.id:fittingLink(jobs,key),slot=linked?.slot||'weapon',piece=linked?.id;
 const fragment=()=>tab==='gear'?'gear-'+piece:tab==='jobs'?'job-'+selection:tab==='skills'?'skills-'+selection:tab;
 const outfit=p=>tab==='gems'&&seat!=='mara'&&p.party[heroes.indexOf(seat)-1]?{recruit:p.party[heroes.indexOf(seat)-1]}:tab==='gear'?{...p,[slot]:piece}:['jobs','skills'].includes(tab)?{...p,job:selection}:p;
 const caption=p=>{
  const q=outfit(p);
  const trial=p.job!==q.job?job(q.job):p[slot]!==q[slot]?item(q[slot]):null;
  return trial?'Preview · '+trial.name:job(p.job).name+' · Rank '+rank(p);
 };
 const bank=(amount)=>press('guide','',glyph('jp')+amount+' JP'+glyph('info'),'bank','aria-haspopup="dialog" aria-label="'+amount+' job points. Progress guide"');
 function tabs(p){
  const start='<nav class="vestry-tabs'+(illuminated?' illuminated':'')+'" aria-label="'+(fitting?.title||'Royal Vestry')+'">';
  const local=id=>press('tab',id,(art[id]||'')+titles[id],'section','aria-pressed="'+(tab===id)+'"');
  if(!illuminated)return start+Object.keys(titles).map(local).join('')+'</nav>';
  const school=tab==='jobs'?selection:p.job;
  const links=['skills','summons','gems'].filter(id=>titles[id]).map(id=>{
   const href=id==='skills'?folioLink('setup',fragment(),school):folioLink(id,fragment());
   return go(href,art[id]+titles[id],'screen-link','data-do="tab" data-id="'+id+'" title="Open '+titles[id]+' screen"');
  });
  return start+'<div class="vestry-local" role="group" aria-label="Vestry tabs">'+local('jobs')+local('gear')+'</div>'+
   '<div class="vestry-pages" role="group" aria-label="Full screens" style="--pages:'+links.length+'">'+links.join('')+'</div></nav>';
 }
 const api={job,rank,unlocked,perk:perkText,skillText,available,totalJP,text:gearText};
 function picker(p){
  if(tab==='bag'||tab==='summons'||tab==='gems')return '';
  if(tab==='gear')return gearTabs('city',p,slot,item);
  return jobShelf('city',p,jobs,selection,tab==='skills',api);
 }
 function jobBook(p){
  const j=job(selection),r=rank(p,j.id),xp=p.xp[j.id],base=rankSteps[r-1],next=rankSteps[r];
  const signature=j.skills[0],count=j.skills.filter(s=>p.learned.includes(s.id)).length;
  const note=unlocked(p,j.id)?'<div class="meter"><span>Rank '+r+'</span><progress aria-label="Rank '+r+'" max="'+
   (next?next-base:1)+'" value="'+(next?xp-base:1)+'"></progress><span>'+xp+(next?' / '+next:'')+' XP</span></div>':
   requirements(p,j,api);
  const header='<div class="bio"><div class="heading"><h2>'+j.name+'</h2>'+bank(p.jp[j.id])+'</div>'+note+'</div>';
  if(tab==='jobs')return header+badge('armor','Job bonus',perkText(j.id)||j.perk)+
   badge(signature.id,signature.name,skillText(signature.id)||signature.description,'Signature · '+usage(signature))+
   badge('crown','Mastery',(r<rankSteps.length?'Rank 5 required':count===j.skills.length?'Mastered':'Rank 5 reached')+' · '+count+' / '+j.skills.length+' skills learned');
  return header+'<p class="fine">Each job grants its signature. Learn it to carry it into other jobs.</p>'+j.skills.map(s=>{
   const native=j.id===p.job&&s.type==='active',known=p.learned.includes(s.id),saved=s.id===p[s.type];
   const can=unlocked(p,j.id)&&p.jp[j.id]>=s.cost;
   const cost=s.cost+' JP',verb=known?saved?'Remove':'Equip':'Learn';
   const need=third&&!known&&!can&&unlocked(p,j.id)?' · Need '+(s.cost-p.jp[j.id])+' more JP':'';
   const label=verb+' '+s.name+(known?'':' for '+cost)+need;
   const action=known?saved?'remove':'apply':'learn';
   const control=known&&native&&!saved?'<span class="mint">Learned</span>':press(action,s.id,known?verb:
    '<span>'+(can?'Learn':'Cost')+'<b>'+cost+'</b></span>','cut '+(saved?'':known?'apply':'primary'),
    'aria-label="'+label+'"'+(known||can?'':' disabled'));
   const type=s.type==='trait'?'Trait':(native?'Native':'Signature')+' · '+usage(s);
   const note=saved?(native?' · Saved for other jobs':' · Equipped'):'';
   return '<article tabindex="-1" data-skill="'+s.id+'" class="talent learn">'+glyph(s.id)+
    '<div><h3>'+s.name+'</h3><small>'+type+note+need+'</small><p>'+(skillText(s.id)||s.description)+'</p></div>'+control+'</article>';
  }).join('');
 }
 function gearBook(p){return gearShelf('city',p,catalogue,slot,piece,true,{...api,ownedFirst:illuminated})}
 const query=new URLSearchParams(globalThis.location?.search);
 let seat=heroes.includes(query.get('seat'))?query.get('seat'):'mara',socket=query.get('socket')==='armor'?'armor':'weapon';
 const socketView=()=>tab==='gems'?{seat,socket}:null;
 function stones(p){
  const gear=normalize(p.gems),current=gear[seat][socket];
  const who=h=>{
   const i=heroes.indexOf(h);
   return i===0?'Mara':candidates.find(c=>c.id===p.party[i-1])?.name.split(' ')[0]||'Place '+i;
  };
  const label=k=>k==='armor'?'Armour':'Weapon';
  const row=(action,keys,active,title)=>'<div class="gear-tabs">'+keys.map(k=>
   press(action,k,title(k),'kit-slot','aria-pressed="'+(active===k)+'"')).join('')+'</div>';
  const faces=heroes.map((h,i)=>{
   const code=i?p.party[i-1]:'mara';
   if(!code)return go(folioLink('party','gems'),'+ Add companion','kit-slot open-seat');
   return press('seat',h,'<img src="/v4/art/cards/'+code+'.webp" alt=""><span>'+who(h)+'</span>','kit-slot','aria-pressed="'+(h===seat)+'"');
  }).join('');
  const gemName=k=>inventory().find(g=>g.id===gear[seat][k])?.name||'Empty';
  return '<div class="gear-tabs gem-cast">'+faces+'</div>'+row('socket',sockets,socket,k=>'<span>'+label(k)+'<small>'+gemName(k)+'</small></span>')+
   '<div class="bio"><h2>'+who(seat)+' · '+label(socket)+'</h2><p>Gems stay with each party place when you change companions.</p><p>'+
   (socket==='weapon'?'Strikes take the gem’s element. Matching attacks deal 50% more damage.':
   'Halve matching attacks. Earth protects against physical blows, storm against writs, fire against flames and ice against hail.')+'</p></div>'+
   inventory().map(g=>{
    const owner=heroes.find(h=>sockets.some(k=>gear[h][k]===g.id));
    const worn=owner?who(owner)+' · '+label(sockets.find(k=>gear[owner][k]===g.id)):'Available';
    return '<article class="talent"><span style="width:2.5em;flex:none">'+gemArt(g.id)+'</span><div><h3>'+g.name+(p.workbench?.fine?.includes(g.id)?' · II':'')+
     '</h3><small>'+g.element+' · '+worn+'</small></div>'+press('stone',g.id,current===g.id?'Remove':owner?'Move':'Fit','cut',
     'aria-label="'+(current===g.id?'Remove ':owner?'Move ':'Fit ')+g.name+'"')+'</article>';
   }).join('');
 }
 function bag(p){
  if(fitting)return fitting.bag();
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
  if(tab==='gems')return go(folioLink('party','gems'),glyph('hire')+'Formation')+go(folioLink('merge','gems'),glyph('hammer')+'Gem forge','cut primary');
  if(tab==='skills')return ['active','trait'].map(type=>{
   const s=skill(p[type]);
   const label=type==='trait'?'Trait':s&&skillJob(s.id).id===p.job?'Native here':'Extra signature';
   return press('find',type,glyph(s?s.id:type==='active'?'magic':'trait')+
    '<span><small>'+label+'</small><b>'+(s?s.name:'Empty')+'</b></span>','kit-slot',s?'title="Find '+s.name+'"':'disabled');
  }).join('');
  if(tab==='bag'&&fitting)return fitting.footer(go,fragment());
  if(tab==='bag')return go(link('workshop'),glyph('hammer')+'Workshop')+go(link('market'),glyph('trade')+'Visit shop','cut primary');
  if(tab==='summons')return '<span>'+summons(p).length+' / '+calls.length+' unlocked</span>'+go(link('atlas'),glyph('quill')+'Act III map','cut primary');
  const role=tab==='jobs',id=role?selection:piece,owned=role?unlocked(p,id):available(p,id);
  const current=p[role?'job':slot]===id;
  const back=press('revert','',glyph('undo')+'Revert');
  const arts=press('view','skills',glyph('skill')+'Skills','cut primary');
  if(current)return equipped+(role?arts:go(returnHref||link('town'),glyph('confirm')+'Done','cut primary'));
  if(owned)return back+press('equip',id,glyph('equip')+(role?'Equip job':'Equip'),'cut apply');
  if(role)return back+arts;
  const g=item(id),need=g.drop?g.requirement:(g.threshold-totalJP(p))+' JP to unlock';
  if(g.drop==='workshop'&&!fitting)return back+go(link('workshop')+'#'+g.id,glyph('hammer')+'The Gilt Hide','cut primary');
  return '<span class="gate">'+glyph('lock')+need+'</span>'+back;
 }
 function render(p){
  if(tab==='gems'&&seat!=='mara'&&!p.party[heroes.indexOf(seat)-1])seat='mara';
  selection??=p.job;
  if(job(selection)?.secret&&!unlocked(p,selection))selection=p.job;
  piece??=p[slot];
  const page=({jobs:jobBook,skills:jobBook,gear:gearBook,bag,gems:stones,summons:spirits})[tab];
  return tabs(p)+picker(p)+'<section class="roll" tabindex="0" aria-label="'+titles[tab]+' details">'+page(p)+
   '</section><footer class="foot-'+tab+'">'+footer(p)+'</footer>';
 }
 function choose(action,id,p,refresh){
  if(tab==='gems'){
   if(action==='seat'){seat=id;return refresh()}
   if(action==='socket'){socket=id;return refresh()}
   if(action==='stone'){
    const remove=p.gems?.[seat]?.[socket]===id;
    return commit({...p,gems:fit(p.gems,seat,socket,remove?null:id)},remove?'Gem removed.':'Gem fitted.','[data-do="stone"][data-id="'+id+'"]');
   }
  }
  const chosen=tab==='gear'?'.gear-option[aria-pressed=true]':'.candidate[aria-pressed=true]';
  if(action==='guide')return open('Ranks &amp; training',
   (fitting?.guide||'<p>Mara earns job points (JP) for her battle job. Victory adds 16 JP and defeat adds 4. Finish the battle to collect them.</p>')+
   '<p>Each JP earned adds one XP. Spend the points on skills without losing your rank or the gear it unlocked.</p>'+
   '<ol>'+rankSteps.map((n,i)=>'<li>Rank '+(i+1)+' · '+n+' XP</li>').join('')+'</ol>'+
   '<p>Reach rank 5 and learn all three skills to master a job. Equip one extra signature and one trait. Summons are always available once earned.</p>');
  if(action==='tab'||action==='view'){
   tab=id;
   return refresh({focus:action==='view'?'.section[aria-pressed=true]':undefined});
  }
  if(action==='job'){selection=id;return refresh()}
  if(action==='slot'){
   const same=slot===id;
   slot=id;piece=p[id];
   return refresh(third?{reveal:true,focus:same?'.gear-option[aria-pressed=true]':undefined}:undefined);
  }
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
   return commit(equip(p,key,id),name+' equipped.',chosen,['equip',key,id]);
  }
  if(action==='learn'||action==='apply'||action==='remove'){
   const s=skill(id);
   const next=action==='learn'?train(p,id):equip(p,s.type,action==='apply'?id:'');
   const note=action==='learn'?'Learned '+s.name+' · −'+s.cost+' JP':s.name+(action==='apply'?' equipped.':' removed.');
   const focus='[data-skill="'+id+'"]'+(s.type==='active'&&selection===p.job?'':' button');
   return commit(next,note,focus,action==='learn'?['train',id]:['equip',s.type,action==='apply'?id:'']);
  }
 }
 const illustration=()=>tab==='gear'&&workshopGear.includes(item(piece))?piece:null;
 return {outfit,caption,render,choose,illustration,fragment,socketView};
}
