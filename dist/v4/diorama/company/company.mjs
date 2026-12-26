// The company page. One figure, one sheet and one button that commits.
// Every number comes from the battle's own opening board, and every change is
// saved through the campaign's own book, in this study's private drawer.
import {availableJobs,memberTabs,canForge} from './access.mjs';
import {jobPicker,figure} from './jobs.mjs';
import {company} from '/v4/company/campaign.mjs';
import {titleDestinations} from '/v2/menu/resume.mjs';
import {formation as lineup,memberFor} from '/v4/company/formation.mjs';
import {personalOptions} from '/v4/company/equipment.mjs';
import {skillSlots} from '/v4/company/setup.mjs';
import {tree,links,ledger,learn,setFinal,forge} from '/v4/company/progress.mjs';
import {palettes,colour,saveColour} from '/v4/company/skins.mjs';
import {jewelArt} from '/v4/company/folios.mjs';
import {heroes} from '/v2/show/rehearsal.mjs';
import {gearText,perkText,skillText,deploy} from '/v2/acts/kit.mjs';
import {travel} from '/v2/acts/profile.mjs';
import {openCampaign} from '/varda/save.mjs';
import {all as chaptersOf} from './chapters.mjs';
import * as rules from '/varda/gear.mjs';
import {survey} from '/lantern/survey.mjs';
import {rules as combat} from '/lantern/combat.mjs';
import {formation as deployment} from '/lantern/book.mjs';
import {icon} from '/shrine/icons.mjs';
import {emblem} from '/shrine/treasure.mjs';
import {paintedPortrait} from '/shrine/portraits.mjs';

const $=q=>document.querySelector(q),root=$('#folio'),canvas=$('#realm'),body=document.body;
// In the packaged campaign this is the fitting room of every act, and works
// on the player's own save. Everywhere else it is a study.
const live=!!globalThis.__place&&!globalThis.__place.study,asked=new URLSearchParams(location.search);
// The old Royal Vestry defaults to Act III. An unscoped V5 bookmark must
// never grant an early company that act's equipment or training.
if(live&&!/^\/v4\/(jobs|varda|lantern)\/(?:[?#]|$)/.test(asked.get('room'))){
 asked.set('room',titleDestinations().company);
 if(!asked.has('back'))asked.set('back','/v4/menu/');
}
const book=company(live?asked:new URLSearchParams({room:'/v4/lantern/?v=3&screen=battle&battle=firebird'})),{nav}=book;
// A save from Acts I and II has no record of the city yet. The shared gear
// rules expect one, so show them an empty one and keep it out of the save.
const campaign=!nav.early?book:{nav,get profile(){return {...book.profile,varda:[]}},save({varda,...next}){return book.save(next)}},line=lineup(campaign);
// Acts I to III keep one plain profile. Give it the later book's verbs.
const change=action=>(...args)=>{const p=campaign.profile,next=action(p,...args);return next!==p&&campaign.save(next)};
const camp=campaign.camp||{get profile(){const p=campaign.profile;return {...p,training:p,fielded:p.party}},write:next=>campaign.save(next),
 equip:change(rules.equip),train:change(rules.train),learn:change(learn),setFinal:change(setFinal),forge:change(forge)};
const room=new URL(nav.room,'https://game.invalid'),chapter=live&&chaptersOf(nav)[nav.battle||room.searchParams.get('battle')]||null;
// Where this page was opened from, and the fight it is preparing for.
const door=live?asked.get('back')||nav.home:'/v4/diorama/village/?region=2';
const from=!live?'gallery':door.includes('/menu/')?'main menu':/\/(town)\/|screen=(town|village|market|tavern)/.test(door)?'village':/battle\.html|screen=battle|\/first\/|\/choir\//.test(door)?'battle':/\/acts\//.test(door)?'chapters':'map';
function onward(){
 if(!live)return {href:'/v4/diorama/phoenix/',art:'/v4/art/firebird.webp',label:'Next battle',title:'Lantern Gate'};
 if(!chapter)return null;
 const {id,title,act}=chapter,art='/v4/art/thumbs/'+(id==='kiln'&&act===4?'broken-kiln':id)+'.webp';
 if(from==='battle')return {href:door,art,label:'Return to',title};
 if(nav.early){const go=travel(id,'map');return {href:go.closing||go.launch,art,label:go.closing?'Watch ending':go.pending?'Resume':'Next battle',title}}
 if(nav.late){const held=!!camp.current?.battles[id];return {href:'/v3/lantern/?v=3&screen='+(held?'battle':'scene')+'&battle='+id,art,label:held?'Resume':'Next battle',title}}
 const city=openCampaign('?v=3&battle='+id),held=city.pending.includes(id);
 return {href:city.link(held?'battle':'opening',id),art,label:held?'Resume':'Next battle',title};
}
const battle=combat(survey('firebird',false)),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cast=()=>heroes.filter(h=>h.id==='mara'||line.hired(h.id));
const person=id=>heroes.find(h=>h.id===id);
const inParty=id=>id==='mara'||line.party.includes(id);
const face=id=>'<img src="'+(paintedPortrait(memberFor(id))||'/v4/art/cards/'+memberFor(id)+'.webp')+'" alt="">';
const titles={jobs:['Jobs','jobs'],gear:['Gear','armor'],skills:['Skills','skill'],gems:['Gems','magic'],summons:['Summons','crown'],colours:['Colours','sun']};
function tabsFor(id){
 const active=inParty(id);
 const summons=active&&personalOptions(campaign,id,'summons','all').list.some(c=>c.known);
 return memberTabs({captain:id==='mara',active,early:nav.early,summons});
}
const first=new URLSearchParams(location.search);
const ui={pick:cast().some(h=>h.id===first.get('pick'))?first.get('pick'):'mara',open:false,tab:'jobs',slot:'job',choice:'',learn:false,path:0,node:0,school:'',gem:'weapon',dye:-1,bench:false,swap:false,note:'',bad:false};
let world,timer;

// What the figure would bring to the next battle, with or without a trial.
function kit(id,training){
 const p=camp.profile,rest=line.party.map(memberFor),mine=memberFor(id);
 const fielded=inParty(id)?p.fielded:[mine,...rest].slice(0,2);
 if(nav.early){
  const units=deploy({spawn:{},aim:()=>0},{...(training||p.training),party:fielded}).units;
  return units.find(u=>(u.recruit||({ivo:'archer',sela:'mage'})[u.id]||u.id)===mine);
 }
 const s=battle.start(deployment({...p,fielded,training:training||p.training},'firebird',2));
 return s.units.find(u=>u.side==='hero'&&(u.recruit||u.id)===mine);
}
const status=id=>id==='mara'?'Captain':inParty(id)?'In party':'Reserve';
const nameOf=id=>id==='mara'?'Mara Venn':person(id).fullName;
const roleOf=id=>id==='mara'?rules.job(campaign.profile.job).name:person(id).role;

const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
function header(){
 return '<header class="v-head"><div class="v-title">'+
  (ui.open?'<button type="button" class="v-round" data-act="close" aria-label="Back to the company" title="Back to the company">'+icon('left')+'</button>':
   '<a class="v-round" href="'+esc(door)+'" aria-label="Back to the '+from+'" title="Back to the '+from+'">'+icon('left')+'</a>')+
  '<div><h1 tabindex="-1">'+(ui.open?'<span class="c-long">Company</span><span class="c-short">'+person(ui.pick).name+'</span>':'Company')+'</h1><p>'+(line.party.length+1)+' of 3 in the party</p></div></div>'+
  '<nav aria-label="Company actions">'+(!ui.open?'<button type="button" class="c-change" data-act="jobs">'+icon('jobs')+'<span>'+(availableJobs(campaign.profile,rules).length>1?'Change job':'View job')+'</span></button>':'')+'<span class="v-chip v-silver" title="Silver">'+icon('coin')+'<b>'+campaign.profile.silver+'</b><span>silver</span></span></nav></header>';
}
function portraits(){
 if(body.dataset.view!=='unavailable'||ui.open)return '';
 return '<div class="c-portraits">'+[line.party[0],'mara',line.party[1]].filter(Boolean).map(id=>
  '<button type="button" data-act="pick" data-val="'+id+'">'+face(id)+'<b>'+person(id).name+'</b><small>'+roleOf(id)+'</small></button>').join('')+'</div>';
}
function roster(){
 const card=h=>'<button type="button" class="c-card"'+(h.id==='mara'?' data-lead':'')+' data-act="pick" data-val="'+h.id+'" aria-pressed="'+(ui.open&&h.id===ui.pick)+'" aria-label="'+[h.fullName,roleOf(h.id),status(h.id)].join(', ')+'">'+
  face(h.id)+'<span>'+h.name+'<small>'+(h.id==='mara'?roleOf(h.id):status(h.id))+'</small></span></button>';
 const all=cast(),active=[line.party[0],'mara',line.party[1]].filter(Boolean).map(person),rest=all.filter(h=>!inParty(h.id));
 const open=line.party.length<2&&rest.length?'<span class="c-card c-empty"><i>'+icon('hire')+'</i><span>Open<small>Pick a reserve</small></span></span>':'';
 return '<footer class="v-dock c-dock"><div class="c-group" role="group" aria-label="Party">'+active.map(card).join('')+open+'</div>'+
  (rest.length?'<div class="c-group c-rest" role="group" aria-label="Reserve">'+rest.map(card).join('')+'</div>':'<div></div>')+
  (ui.open||!onward()?'':(({href,art,label,title})=>'<a class="v-battle" href="'+esc(href)+'"><img src="'+art+'" alt=""><span><small>'+label+'</small>'+title+'</span>'+icon('strike')+'</a>')(onward()))+'</footer>';
}
function moves(){
 if(body.dataset.view==='unavailable')return '';
 const arts=person(ui.pick).arts;
 return '<div class="c-moves" role="group" aria-label="Watch a move"><button type="button" data-act="play" data-val="strike">'+icon('strike')+'<span>'+(person(ui.pick).technique||'Strike')+'</span></button>'+
  arts.map(a=>'<button type="button" data-act="play" data-val="'+a.id+'">'+icon(a.id)+'<span>'+a.label+'</span></button>').join('')+'</div>';
}
const row=({act,val,on,art,small,title,text,tag,off})=>'<button type="button" class="c-row" data-act="'+act+'" data-val="'+val+'" aria-pressed="'+!!on+'"'+(off?' data-off':'')+'><i>'+art+'</i><span>'+(small?'<small>'+small+'</small>':'')+'<b>'+title+'</b>'+(text?'<em>'+text+'</em>':'')+'</span>'+(tag?'<strong>'+tag+'</strong>':'')+'</button>';
const slotTile=(act,val,on,art,small,title)=>'<button type="button" class="c-slot" data-act="'+act+'" data-val="'+val+'" aria-pressed="'+on+'"><i>'+art+'</i><span><small>'+small+'</small><b>'+title+'</b></span></button>';

function gear(){
 const p=campaign.profile,slots={weapon:'Weapon',shield:'Armour'};
 const items=rules.allGear.filter(g=>g.slot===ui.slot&&rules.available(p,g.id));
 const worn=p[ui.slot];items.sort((a,b)=>(b.id===worn)-(a.id===worn));
 const pick=items.find(i=>i.id===ui.choice)||rules.item(worn);
 return {html:'<div class="c-slots c-two">'+Object.keys(slots).map(k=>slotTile('slot',k,ui.slot===k,emblem(p[k]),slots[k],rules.item(p[k]).name)).join('')+'</div>'+
  '<div class="c-list" role="group" aria-label="'+slots[ui.slot]+'">'+items.map(i=>row({act:'choice',val:i.id,on:i===pick,art:emblem(i.id),title:i.name,text:gearText(i.id)||i.description,tag:i.id===worn?'Equipped':''})).join('')+'</div>',
  hint:pick.id===worn?(items.length>1?'Choose another '+slots[ui.slot].toLowerCase()+' to preview it.':''):'Trying on '+pick.name+'.',
  label:pick.id===worn?'':'Equip '+pick.name,run:pick.id===worn?null:()=>camp.equip(ui.slot,pick.id),done:pick.name+' equipped.'};
}
const slotNames={active:'Extra signature',trait:'Trait',finalSkill:'Final skill'};
function skills(){
 const h=person(ui.pick);
 if(ui.pick!=='mara'){
  return {html:'<h3>'+h.technique+'</h3><p class="c-text">'+h.description+'</p><div class="c-list">'+h.arts.map(a=>row({act:'play',val:a.id,art:icon(a.id),title:a.label,text:a.description,tag:a.focus+' Focus'})).join('')+'</div>',hint:body.dataset.view==='unavailable'?'':'Tap a skill to watch it.'};
 }
 const p=campaign.profile,toggle='<div class="c-switch" role="group" aria-label="Skills"><button type="button" data-act="learn" data-val="" aria-pressed="'+!ui.learn+'">Equipped</button><button type="button" data-act="learn" data-val="1" aria-pressed="'+ui.learn+'">Learn</button></div>';
 const {j,signature,options}=skillSlots(p);
 const available=Object.keys(slotNames).filter(k=>options[k].length);
 if(!available.length)ui.learn=true;
 if(ui.learn)return study(p,available.length?toggle:'');
 const key=available.includes(ui.slot)?ui.slot:available[0],list=options[key],worn=list.find(s=>s.id===p[key]);
 ui.slot=key;
 const mark=s=>icon(s.key?'crown':s.id),pick=list.find(s=>s.id===ui.choice)||worn||list[0];
 return {html:toggle+'<div class="c-slots c-four"><div class="c-slot c-fixed"><i>'+icon(signature.id)+'</i><span><small>'+j.name+'</small><b>'+signature.name+'</b></span></div>'+
   available.map(k=>{const s=options[k].find(x=>x.id===p[k]);return slotTile('slot',k,k===key,s?mark(s):icon({active:'sword',trait:'leaf',finalSkill:'crown'}[k]),slotNames[k],s?.name||'Empty')}).join('')+'</div>'+
   '<div class="c-list">'+list.map(s=>row({act:'choice',val:s.id,on:s===pick,art:mark(s),title:s.name,text:skillText(s.id)||s.description,tag:s===worn?'Equipped':''})).join('')+'</div>',
  hint:pick===worn?pick.name+' is equipped.':'Goes into the '+slotNames[key].toLowerCase()+' slot.',label:pick===worn?'Remove':'Equip',
  run:()=>{const id=pick===worn?'':pick.id;return key==='finalSkill'?camp.setFinal(id):camp.equip(key,id)},done:pick.name+(pick===worn?' removed.':' equipped.')};
}
const coords=[[50,9],[27,36],[73,36],[17,63],[50,63],[83,63],[30,90],[70,90]];
const marks=[['','heart','sanctuary','leaf','lantern','sun','beacon','sunburst'],['','sword','warden','duelist','mason','lancer','sun','lightning'],['','ember','magic','censer','beacon','hearth','sunburst','phoenix']];
function study(p,toggle){
 const open=availableJobs(p,rules),school=open.find(j=>j.id===ui.school)||rules.job(p.job);
 const view={...p,job:school.id},{title,rows}=tree(view,ui.path),node=rows[ui.node],bank=p.jp[school.id],rank=rules.rank(view);
 const base=!ui.node&&!ui.path&&!p.learned.includes(school.skills[0].id),known=node.owned&&!base;
 const state=(r,i)=>i===0&&!ui.path&&!p.learned.includes(school.skills[0].id)?r.cost+' JP':r.owned?'Learned':rank<r.needed?'Rank '+r.needed:r.open?r.cost+' JP':'Locked';
 const wires=links.flatMap((from,k)=>from.map(a=>{const [x,y]=coords[a],[u,v]=coords[k],m=(y+v)/2;return '<path'+(rows[a].owned&&rows[k].open?' class="on"':'')+' d="M'+x+' '+y+'V'+m+'H'+u+'V'+v+'"/>'})).join('');
 const need=links[ui.node].map(i=>rows[i].name).join(' or ');
 const can=!known&&(node.open||base)&&bank>=node.cost;
 return {html:toggle+'<div class="c-school"><label>Job<select id="school">'+open.map(j=>'<option value="'+j.id+'"'+(j===school?' selected':'')+'>'+j.name+'</option>').join('')+'</select></label><p>Rank '+rank+'</p><p><b>'+bank+'</b> JP to spend</p></div>'+
  '<div class="c-paths" role="group" aria-label="Paths">'+[0,1,2].map(i=>'<button type="button" data-act="path" data-val="'+i+'" aria-pressed="'+(i===ui.path)+'">'+tree(view,i).title+'</button>').join('')+'</div>'+
  '<div class="c-tree" aria-label="'+title+'"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+wires+'</svg>'+
  rows.map((r,i)=>'<button type="button" data-act="node" data-val="'+i+'" aria-pressed="'+(i===ui.node)+'" class="'+(r.owned&&!(i===0&&base&&!ui.path)?'known':r.open?'ready':'shut')+'" style="left:'+coords[i][0]+'%;top:'+coords[i][1]+'%"><i>'+icon(i?marks[ui.path][i]:school.skills[ui.path].id)+'</i><b>'+r.name+'</b><small>'+state(r,i)+'</small></button>').join('')+'</div>',
  detail:'<b>'+node.name+'</b> '+node.description,hint:known?'Learned.':rank<node.needed?'Needs rank '+node.needed+'.':!node.open&&!base?'Learn '+need+' first.':bank<node.cost?'Needs '+(node.cost-bank)+' more JP.':'Costs '+node.cost+' of '+bank+' JP.',
  label:known?'Learned':'Learn',run:can?()=>base||(!ui.node&&ui.path)?camp.train(school.skills[ui.path].id):camp.learn(ui.path,ui.node,school.id):null,done:node.name+' learned.'};
}
function gems(){

 let ok=false;const write=next=>{ok=camp.write(next)};
 const o=personalOptions(campaign,ui.pick,'gems',ui.gem,ui.choice||undefined,write),item=o.list.find(g=>g.id===o.focus);
 const book=ledger(campaign.profile.workbench),runes=['earth1','ice1','storm1','fire1'],names=['Root Jasper','Rime Pearl','Violet Bell','Lamp Garnet'];
 const bench=(mode,i,label,can)=>!can?'':'<button type="button" data-act="'+mode+'" data-val="'+i+'">'+label+'</button>';
 return {html:'<div class="c-slots c-two">'+o.tabs.map(t=>slotTile('gem',t.id,t.id===ui.gem,t.mark,t.detail+' gem',t.title)).join('')+'</div>'+
  '<p class="c-text">'+o.note+'</p><div class="c-gems" role="group" aria-label="Gem case">'+o.list.map(g=>'<button type="button" data-act="choice" data-val="'+g.id+'" aria-pressed="'+(g===item)+'"><i>'+g.mark+'</i><b>'+g.title+'</b><small'+(g.owner?' class="used"':'')+'>'+(g.owner?g.label:'Free')+'</small></button>').join('')+'</div>'+
  (nav.early||!canForge(book)?'':'<details class="c-bench"'+(ui.bench?' open':'')+'><summary>Gem workshop <b>'+book.shards+' shards</b></summary>'+runes.map((id,i)=>!book.spares[i]&&book.shards<4?'':'<div><i>'+jewelArt(id,34)+'</i><span>'+names[i]+(book.fine.includes(id)?' II':'')+'<small>'+book.spares[i]+' spare</small></span>'+
   bench('merge',i,'Merge 2',book.spares[i]>1&&!book.fine.includes(id))+bench('shatter',i,'Break',book.spares[i]>0)+bench('create',i,'Make',book.shards>3)+'</div>').join('')+'<p>Merge two spares to improve a gem. Break one for 2 shards. Make one for 4.</p></details>'),
  detail:item?'<b>'+item.title+'</b> '+item.text:'',hint:o.confirm?'Now with '+item.label+'.':item?.owner?'Fitted here.':'Ready to fit.',label:o.action,run:()=>{o.apply();return ok},done:o.action==='Remove'?item.title+' removed.':item.title+' fitted.'};
}
function summons(){

 let ok=false;const o=personalOptions(campaign,ui.pick,'summons','all',ui.choice||undefined,next=>{ok=camp.write(next)}),item=o.list.find(c=>c.known&&c.id===o.focus);
 return {html:'<p class="c-text">Each summon works once per battle. Share it, or save it for one caster.</p><div class="c-list">'+o.list.filter(c=>c.known).map(c=>row({act:'choice',val:c.id,on:c===item,art:c.mark,title:c.title,text:c.text,tag:c.detail.replace('Caster · ','')})).join('')+'</div>',
  hint:'',label:o.action,run:o.apply?()=>{o.apply();return ok}:null,done:o.action==='Share'?item.title+' is shared.':item.title+' saved for '+person(ui.pick).name+'.'};
}
function colours(){
 const id=memberFor(ui.pick),worn=colour(id),pick=ui.dye<0?worn:ui.dye;
 return {html:'<div class="c-dyes" role="group" aria-label="Cloth colour">'+palettes.map(([name,hex],i)=>'<button type="button" data-act="dye" data-val="'+i+'" aria-pressed="'+(i===pick)+'"><i style="--dye:#'+hex+'"></i>'+name+(i===worn?'<small>Wearing</small>':'')+'</button>').join('')+'</div>',
  hint:'Only the cloth changes.',label:pick===worn?'Wearing':'Wear '+palettes[pick][0],run:pick===worn?null:()=>saveColour(id,pick),done:palettes[pick][0]+' cloth saved.'};
}
let commit=null;
function sheet(){
 const id=ui.pick,h=person(id),view={jobs:()=>jobPicker(campaign,camp,ui.choice),gear,skills,gems,summons,colours}[ui.tab]();commit=view;
 const base=kit(id);let trial=base;
 const p=camp.profile.training;
 if(id==='mara'&&ui.choice&&(ui.tab==='gear'||ui.tab==='jobs'||ui.tab==='skills'&&!ui.learn)){
  const next=ui.slot==='finalSkill'?p:rules.equip(p,ui.slot,ui.choice);if(next!==p)trial=kit(id,next);
 }
 const stat=(label,a,b)=>'<div'+(a!==b?' class="'+(b>a?'up':'down')+'"':'')+'><dt>'+label+'</dt><dd>'+(a===b?a:'<s>'+a+'</s>'+b)+'</dd></div>';
 const party=id==='mara'?'':ui.swap?'':inParty(id)?'<button type="button" class="v-quiet" data-act="bench">To reserve</button>':'<button type="button" class="v-quiet" data-act="join">Join party</button>';
 return '<section class="v-sheet c-sheet" aria-label="'+h.fullName+'"><div class="c-person">'+
  '<div><h2>'+nameOf(id)+'</h2><p>'+roleOf(id)+' · '+(id==='mara'?'Captain':'Fixed role')+'</p></div>'+party+'<button type="button" class="c-step" data-act="step" data-val="-1" aria-label="Previous character">'+icon('left')+'</button>'+'<button type="button" class="c-step" data-act="step" data-val="1" aria-label="Next character">'+icon('right')+'</button></div>'+
  (ui.swap?'<div class="c-swap"><p>Who goes to reserve?</p>'+line.party.map((k,i)=>'<button type="button" class="v-quiet" data-act="seat" data-val="'+i+'">'+face(k)+person(k).name+'</button>').join('')+'<button type="button" class="v-quiet" data-act="unswap">Cancel</button></div>':'')+
  '<dl class="v-stats c-stats">'+stat('HP',base.max,trial.max)+stat('Power',base.power,trial.power)+stat('Move',base.move,trial.move)+stat('Range',base.range,trial.range)+stat('Focus',base.maxFocus,trial.maxFocus)+'</dl>'+
  '<nav class="c-tabs" aria-label="'+h.name+'">'+tabsFor(id).map(k=>'<button type="button" data-act="tab" data-val="'+k+'" aria-pressed="'+(k===ui.tab)+'">'+titles[k][0]+'</button>').join('')+'</nav>'+
  '<div class="c-body">'+view.html+'</div>'+
  '<div class="v-commit c-commit">'+(view.detail?'<p class="c-detail">'+view.detail+'</p>':'')+'<p class="hint'+(ui.note?ui.bad?' fault':' receipt':'')+'" role="status">'+(ui.note||view.hint||'')+'</p>'+
  (view.train?'<button type="button" class="j-learn" data-act="train">'+(campaign.profile.jp[campaign.profile.job]?'Learn skills · '+campaign.profile.jp[campaign.profile.job]+' JP':'View skills')+'</button>':view.label?'<button type="button" class="v-primary" data-act="commit"'+(view.run?'':' disabled')+'>'+view.label+'</button>':'')+'</div></section>';
}
function render(keep=true){
 const gridScroll=root.querySelector('.j-grid')?.scrollTop||0;
 const sheetScroll=root.querySelector('.c-sheet')?.scrollTop||0;
 const old=document.activeElement?.closest?.('#folio')&&document.activeElement.dataset,scroll=root.querySelector('.c-body')?.scrollTop||0;
 if(ui.open&&!tabsFor(ui.pick).includes(ui.tab))setTab(ui.pick==='mara'?'jobs':'skills');
 body.dataset.tab=ui.open?ui.tab:'';
 if(!ui.open)commit=null;
 body.dataset.page=ui.open?'member':'company';
 root.innerHTML=header()+(ui.open?sheet()+(ui.tab==='jobs'?'<div class="j-stage" aria-hidden="true">'+figure(ui.choice||campaign.profile.job)+'</div>':moves()):'')+portraits()+roster()+(ui.open?'':'<div class="c-names" aria-hidden="true">'+['mara',...line.party,...cast().filter(h=>!inParty(h.id)).map(h=>h.id)].map(id=>'<span data-name="'+id+'">'+person(id).name+'</span>').join('')+'</div>');
 if(keep){
  const b=root.querySelector('.c-body');if(b)b.scrollTop=scroll;
  const panel=root.querySelector('.c-sheet');if(panel)panel.scrollTop=sheetScroll;
  const grid=root.querySelector('.j-grid');if(grid)grid.scrollTop=gridScroll;
  if(old?.act)[...root.querySelectorAll('[data-act]')].find(n=>n.dataset.act===old.act&&n.dataset.val===old.val&&!n.disabled)?.focus({preventScroll:true});
 }
 const selected=root.querySelector('.j-tile[aria-pressed=true]');
 if(selected){
  const grid=selected.parentNode;
  if(selected.offsetTop<grid.scrollTop||selected.offsetTop+selected.offsetHeight>grid.scrollTop+grid.clientHeight)
   grid.scrollTop=selected.offsetTop-4;
  if(old?.act==='commit')selected.focus({preventScroll:true});
 }
 if(body.dataset.ready==='true'&&body.dataset.tab!=='jobs')loadStage();
 document.title=(ui.open?nameOf(ui.pick)+' · ':'')+'Company · The Fallow Crown'+(live?'':' dioramas');
}
const trial=()=>{
 const p=campaign.profile;if(!ui.open||ui.pick!=='mara'||!['jobs','gear'].includes(ui.tab)||!ui.choice)return p;
 return rules.equip(p,ui.slot,ui.choice);
};
function settle(){clearTimeout(timer);ui.choice='';ui.dye=-1;ui.note='';ui.bad=false;ui.swap=false;world?.refit();world?.tint(ui.pick,colour(memberFor(ui.pick)))}
function setTab(tab){
 ui.tab=tab;ui.slot=tab==='jobs'?'job':tab==='skills'?'active':'weapon';
 ui.learn=false;ui.school='';ui.node=ui.path=0;
}
function show(pick,open=true,push=true){
 settle();ui.pick=pick;ui.open=open;setTab(pick==='mara'?'jobs':'skills');
 if(push){
  const q=new URLSearchParams(location.search);
  for(const key of ['tab','pick','learn'])q.delete(key);
  history.pushState({pick,open},'',location.pathname+(q.size?'?'+q:'')+(open?'#'+pick:''));
 }
 render(false);world?.show(pick,open);
 const focus=open?root.querySelector('[data-act=tab][aria-pressed=true]'):root.querySelector('.c-card[data-val="'+pick+'"]');
 focus?.focus({preventScroll:true});
}
function say(text,bad=false){
 ui.note=text;ui.bad=bad;render();clearTimeout(timer);
 timer=setTimeout(()=>{ui.note='';const n=root.querySelector('.hint');if(n){n.textContent=commit?.hint||'';n.classList.remove('receipt','fault')}},3200);
}
const failed='Could not save. Check device storage, then try again.';
function saveLine(text){const ok=line.save();if(!ok)line.reset();ui.swap=false;world?.company(line.party,cast().map(h=>h.id));say(ok?text:failed,!ok)}
const step=d=>{const ids=['mara',...line.party,...cast().filter(h=>!inParty(h.id)).map(h=>h.id)];show(ids[(ids.indexOf(ui.pick)+d+ids.length)%ids.length])};
const acts={
 jobs:()=>show('mara'),
 train(){settle();setTab('skills');ui.learn=true;render(false);world?.resize();$('#school')?.focus()},
 pick:v=>ui.open&&v===ui.pick?show(v,false):show(v),close:()=>show(ui.pick,false),step:v=>step(+v),
 tab(v){if(!tabsFor(ui.pick).includes(v))return;settle();setTab(v);render(false);world?.resize();root.querySelector('[data-act=tab][data-val='+v+']').focus({preventScroll:true})},
 slot(v){settle();ui.slot=v;render()},gem(v){settle();ui.gem=v;render()},
 choice(v){if(ui.tab==='jobs'&&!availableJobs(campaign.profile,rules).some(j=>j.id===v))return;clearTimeout(timer);ui.choice=v;ui.note='';render();world?.refit()},
 learn(v){settle();ui.learn=!!v;ui.node=0;render()},path(v){ui.path=+v;ui.node=0;ui.note='';render()},node(v){ui.node=+v;ui.note='';render()},
 dye(v){ui.dye=+v;ui.note='';render();world?.tint(ui.pick,+v)},
 play(v){world?.play(v==='strike'?'strike':'art',v)},
 commit(){if(!commit?.run)return;const {run,done}=commit,ok=run();ui.choice='';ui.dye=-1;world?.refit();done||!ok?say(ok?done:failed,!ok):render()},
 join(){if(line.party.length<2){line.seat(ui.pick,line.party.length);saveLine(person(ui.pick).name+' joined the party.')}else{ui.swap=true;render()}},
 unswap(){ui.swap=false;render()},seat(v){line.seat(ui.pick,+v);saveLine(person(ui.pick).name+' joined the party.')},
 bench(){line.bench(ui.pick);saveLine(person(ui.pick).name+' moved to reserve.')}
};
for(const mode of ['merge','shatter','create'])acts[mode]=v=>{if(ui.tab!=='gems'||nav.early||!inParty(ui.pick))return;ui.bench=true;const ok=camp.forge(mode,+v);say(ok?{merge:'Gem improved.',shatter:'Gem broken into 2 shards.',create:'New gem made.'}[mode]:failed,!ok)};
// A tap on a figure opens its sheet under the finger. The click the browser
// sends after that same tap is not meant for whatever now lies there.
let tapped=-Infinity;canvas.addEventListener('pointerup',e=>{tapped=e.timeStamp},true);
root.addEventListener('click',e=>{if(e.detail&&e.timeStamp-tapped<350)return;const b=e.target.closest('[data-act]');if(b&&!b.disabled)acts[b.dataset.act]?.(b.dataset.val)});
root.addEventListener('change',e=>{if(e.target.id==='school'){ui.school=e.target.value;ui.path=ui.node=0;render();$('#school')?.focus()}});
root.addEventListener('toggle',e=>{
 if(!e.target.matches('.c-bench'))return;
 if(!ui.bench&&e.target.open)e.target.scrollIntoView({block:'nearest'});
 ui.bench=e.target.open;
},true);
canvas.addEventListener('choose',e=>{if(e.detail.startsWith('open')){const spare=cast().find(h=>!inParty(h.id));if(spare)show(spare.id)}else show(e.detail)});
canvas.addEventListener('hover',e=>{for(const n of root.querySelectorAll('[data-name]'))n.classList.toggle('hot',n.dataset.name===e.detail);
 for(const n of root.querySelectorAll('.c-card'))n.classList.toggle('hot',n.dataset.val===e.detail)});
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches?.('select'))return;
 if(ui.tab==='jobs'&&ui.open&&e.target.closest?.('.j-grid')&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();const tiles=[...root.querySelectorAll('.j-tile')],index=tiles.indexOf(e.target);
  const columns=getComputedStyle(root.querySelector('.j-grid')).gridTemplateColumns.split(' ').length;
  tiles[index+({ArrowUp:-columns,ArrowDown:columns,ArrowLeft:-1,ArrowRight:1})[e.key]]?.focus();return;
 }
 if(e.key==='Escape'&&!ui.open){e.preventDefault();root.querySelector('.v-round')?.click();return}
 if(e.key==='Escape'&&ui.open){e.preventDefault();return ui.swap?acts.unswap():show(ui.pick,false)}
 if(ui.open&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
 const zoom={'+':1.25,'=':1.25,'-':.8,'0':0}[e.key];if(zoom!==undefined)world?.magnify(zoom);
});
function restore(){const id=location.hash.slice(1);settle();const tab=new URLSearchParams(location.search).get('tab');
 ui.open=cast().some(h=>h.id===id)||tabsFor('mara').includes(tab);
 if(ui.open){ui.pick=id&&cast().some(h=>h.id===id)?id:'mara';setTab(tabsFor(ui.pick).includes(tab)?tab:ui.pick==='mara'?'jobs':'skills')}render(false);world?.show(ui.pick,ui.open)}
addEventListener('popstate',restore);addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
if(tabsFor(ui.pick).includes(first.get('tab'))){setTab(first.get('tab'));ui.open=true}ui.learn=first.has('learn');
if(cast().some(h=>h.id===location.hash.slice(1))){ui.pick=location.hash.slice(1);ui.open=true}
render(false);
// Name tags follow the figures while the whole company is in view.
function names(art,view,posts){
 for(const n of root.querySelectorAll('[data-name]')){
  const at=posts.find(c=>c.id===n.dataset.name);if(!at){n.hidden=true;continue}
  const [x,y]=art.project([at.p[0],at.p[1]+(at.reserve?1.84:-.10),at.p[2]+(at.reserve?0:.55)]);
  n.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';n.classList.add('on');
 }
}
// The job grid uses the costume atlas. Direct links need no WebGL start-up.
let started=false;
async function loadStage(){
 if(started||body.dataset.tab==='jobs')return;
 started=true;
 try{
 const {makeStage}=await import('./stage.mjs');
 world=await makeStage(canvas,{reduce:reduced.matches,profile:trial,dye:id=>colour(memberFor(id)),onframe:names});
 await world.company(line.party,cast().map(h=>h.id));
 world.show(ui.pick,ui.open);world.now();body.dataset.view='relief';
 }catch(error){
  console.warn('Using painted company portraits.',error);world=null;body.dataset.view='unavailable';render();
 }
 if(first.has('capture')&&window.study)window.study.world=world;
}
await loadStage();
body.dataset.ready='true';
reduced.addEventListener('change',()=>world?.settings(reduced.matches));
if(first.has('capture'))window.study={world,ui,acts,show,camp};
