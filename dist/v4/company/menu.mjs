import {pages,seal,stones,badge,ornaments} from './folios.mjs'
import {company} from './campaign.mjs'
import {equipment} from './equipment.mjs'
import {memberFor} from './formation.mjs'
import {heroes} from '../../v2/show/rehearsal.mjs'

document.body.insertAdjacentHTML('afterbegin',pages)
const query=new URLSearchParams(location.search),campaign=company(query)
const {camp,nav}=campaign
const pick=heroes.find(h=>h.id===query.get('pick'))?.id||'mara'
const choice=pick!=='mara'
const $=s=>document.querySelector(s),dialog=$('dialog')
const renderEquipment=equipment(campaign,pick,ask,message)
const companyURL=nav.menu(pick)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
const btn=(cmd,key,text,type='')=>'<button class="cut '+type+'" data-'+cmd+'="'+key+'">'+text+'</button>'
function ask(title,msg,yes,apply){
 dialog.innerHTML='<h3>'+title+'</h3><p>'+msg+'</p><div class="row">'+btn('cancel',0,'Cancel')+btn('yes',0,yes,'primary')+'</div>'
 dialog.querySelector('[data-cancel]').onclick=()=>dialog.close()
 dialog.querySelector('[data-yes]').onclick=()=>{dialog.close();apply();show()}
 dialog.showModal()
}

function size(){
 const narrow=innerWidth<780||innerWidth/innerHeight<.87
 const reading=narrow&&$('.current .skill-note')
 document.body.classList.toggle('reading',!!reading)
 const scale=reading?innerWidth/720:Math.min(innerWidth/1440,innerHeight/940)
 document.body.style.zoom=scale
 document.body.style.setProperty('--page-width',innerWidth/scale+'px')
 document.body.style.setProperty('--page-height',innerHeight/scale+'px')
}

function message(t){
 dialog.innerHTML='<h3>Company</h3><p>'+t+'</p><button class="cut">Close</button>'
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.showModal()
}
function save(next,operation,...args){
 const ok=camp?camp[operation](...args):campaign.save(next)
 if(!ok)message('Could not save. Reload to check the latest formation.')
 return ok
}
import {tree,learn,links,ledger,forge} from './progress.mjs'
import {setup,prepareSlot} from './setup.mjs'
import {jobs,job,rank,train,unlocked} from '../../varda/gear.mjs'
import {icon} from '../../shrine/icons.mjs'
const special=['skills','avenger','ashguard']
const recipes=['merge','shatter','create']
const fromPanel=query.get('source')==='panel'
const fromVestry=query.get('source')==='vestry'
// The job being studied can change without changing Mara's equipment.
const schools=p=>jobs.filter(j=>Object.hasOwn(p.jp,j.id)&&unlocked(p,j.id))
let school=history.state?.school||query.get('school')||campaign.profile.job
const studying=()=>!choice&&special.includes(location.hash.slice(1))
function returnToPanel(){
 if(document.referrer&&history.length>1){
  const prev=new URL(document.referrer)
  if(prev.origin===location.origin&&prev.pathname===companyURL.replace(/\?.*/s,''))return history.back()
 }
 location.replace(companyURL+'#skills')
}
function toSetup(){
 if(fromPanel)return returnToPanel()
 if(history.state?.fromSetup)return history.back()
 history.replaceState(null,'','#setup')
 show()
}
function openTree(hash,jobId){
 if(jobId)focused=[0,0,0]
 school=jobId||school
 const state={school,fromSetup:true}
 history.pushState(state,'',hash)
 show()
}
// Visiting another branch or job is a selection within this screen.
// Back and Escape both return to the slot the player was working on.
document.addEventListener('click',event=>{
 if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
 const a=event.target.closest('a')
 if(!a)return
 if(fromPanel&&a.matches('.skill-atlas .back')){
  event.preventDefault()
  return returnToPanel()
 }
 if(a.matches('#setup .back')&&document.referrer&&history.length>1){
  const prev=new URL(document.referrer)
  if(prev.origin===location.origin&&prev.pathname===a.pathname&&prev.search===a.search){
   event.preventDefault()
   return history.back()
  }
 }
 if(!a.getAttribute('href')?.startsWith('#'))return
 if(studying()&&a.hash==='#setup'){
  event.preventDefault()
  toSetup()
 }else if(special.includes(a.hash.slice(1))&&(studying()||location.hash==='#setup')){
  event.preventDefault()
  if(!studying())return openTree(a.hash,a.dataset.school)
  history.replaceState({...history.state,school},'',a.hash)
  show()
 }
})
for(const id of [...special,'setup',...recipes]){
 const panel=document.getElementById(id)
 const back=panel.querySelector('.back')
 back.href=companyURL;back.textContent='←　Company'
 if(fromVestry){back.href=nav.room;back.textContent=nav.early||nav.late?'←　Jobs & gear':'←　Royal Vestry'}
 const footer=panel.querySelector('footer')

 footer.lastElementChild.remove()
 if(recipes.includes(id)){footer.firstElementChild.remove();continue}
 const title=panel.querySelector('.book-title')
 if(id==='setup'){
  panel.classList.add('book-page')
  title.innerHTML='<h2>Skill setup</h2>'
  panel.querySelector('header .row').innerHTML='<a class="cta open-tree" href="#skills">'+icon('skill')+'Skill tree →</a>'
 }else{
  panel.classList.add('skill-atlas')
  back.href=fromPanel?companyURL+'#skills':'#setup'
  back.textContent=fromPanel?'← Character skills':'← Skill setup'
  title.innerHTML='<h2>Skill tree</h2>'
 }
 footer.firstElementChild.remove()
 footer.classList.add('skill-note')
}
let focused=[2,0,0],recipe=[3,1,0]
function command(el,fn){
 el.tabIndex=0;el.setAttribute('role','button');el.onclick=fn
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}}
}
function skillScreen(screen,b){
 const live=campaign.profile
 const available=schools(live)
 school=history.state?.school||school
 const preview=school!==live.job&&available.some(j=>j.id===school)
 const p=preview?{...live,job:school}:live
 const j=job(p.job), bank=p.jp[j.id], info=tree(p,b),rows=info.rows, i=focused[b], node=rows[i]
 const q=s=>screen.querySelector(s)
 q('header .row').innerHTML=icon(j.id)+'<b>'+bank+' JP</b>'
 const title=q('.book-title')
 title.innerHTML='<small>'+(preview?'Studying':'Equipped')+' · Rank '+rank(p)+'</small>'+
  (available.length>1?'<select aria-label="Job to study">'+available.map(item=>'<option value="'+item.id+'">'+item.name+'</option>').join('')+'</select>':'<h2>'+j.name+'</h2>')
 const select=title.querySelector('select')
 if(select){
  select.value=j.id
  select.onchange=()=>{
   school=select.value
   focused=[0,0,0]
   history.replaceState({...history.state,school},'','#skills')
   show()
  }
 }
 const coords=[[50,12],[28,37],[72,37],[17,62],[50,62],[83,62],[28,87],[72,87]]
 const marks=[['','heart','sanctuary','leaf','lantern','sun','beacon','sunburst'],
  ['','sword','warden','duelist','mason','lancer','sun','lightning'],
  ['','ember','magic','censer','beacon','hearth','sunburst','phoenix']]
 const schoolPanel=q('.school')
 schoolPanel.innerHTML=special.map((hash,path)=>{
  const data=tree(p,path)
  const routes=links.flatMap((parents,k)=>parents.map(parent=>{
   const [x,y]=coords[parent],[xx,yy]=coords[k],m=(y+yy)/2
   return '<path class="'+(data.rows[parent].owned&&data.rows[k].open?'ready':'')+'" d="M'+x+' '+y+' V'+m+' H'+xx+' V'+yy+'"/>'
  })).join('')
  const buttons=data.rows.map((r,k)=>{
   const state=k===0&&!path&&!p.learned.includes(j.skills[0].id)?'Signature':r.key===p.finalSkill?'Equipped':r.owned?'Learned':rank(p)<r.needed?'Rank '+r.needed:r.open?r.cost+' JP':'Locked'
   const [x,y]=coords[k],chosen=b===path&&i===k
   return `<button data-path="${path}" data-node="${k}" class="talent-node ${chosen?'chosen':''} ${r.owned?'known':r.open?'available':'closed'}"
    aria-pressed="${chosen}" style="left:${x}%;top:${y}%">${seal(k?marks[path][k]:j.skills[path].id,k===0?64:54)}
    <span>${r.name}</span><small>${state}</small></button>`
  }).join('')
  return `<div class="talent-card" data-active="${path===b}">
   <a href="#${hash}"><small>Specialisation ${['I','II','III'][path]}　·　${data.rows.filter(r=>r.owned).length}/8</small><h2>${data.title}</h2></a>
   <div class="talents"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${routes}</svg>${buttons}</div></div>`
 }).join('')
 schoolPanel.onclick=e=>{
  const button=e.target.closest('[data-node]')
  if(!button)return
  const path=+button.dataset.path
  focused[path]=+button.dataset.node
  history.replaceState({...history.state,school},'','#'+special[path])
  show()
  if(e.detail===0)document.querySelector('.current .talent-node.chosen')?.focus({preventScroll:true})
 }
 const requires=links[i].map(v=>rows[v].name).join(' or ')
 const transferable=!i&&!b&&!p.learned.includes(j.skills[0].id)
 const known=node.owned&&!transferable
 const auto=(!i&&!b&&!preview)||(i>=6&&preview)
 const label=known?(auto?(i?'Equip this job first':'Always active'):i===0||i>=6?'Skill setup':'Learned'):!node.open?'Locked':bank<node.cost?'Need '+(node.cost-bank)+' more JP':'Learn for '+node.cost+' JP'
 const aside=q('.detail')
 const kind=!i?(b?'Trait':'Signature'):i>=6?'Final skill':'Job bonus'
 aside.innerHTML=seal(i?marks[b][i]:j.skills[b].id,78)+
  '<div><small>'+kind+'</small><h2>'+node.name+'</h2></div><div><p>'+node.description+(transferable?' Learn to use it with other jobs.':'')+'</p><small>Rank '+node.needed+(requires?' · '+requires:'')+'</small></div><button class="cta">'+label+'</button>'
 const act=aside.querySelector('button')
 act.disabled=!label.startsWith('Learn for')&&label!=='Skill setup'
 act.onclick=()=>{
  if(known){
   if(i>=6)prepareSlot('finalSkill',node.key)
   else prepareSlot(b?'trait':'active',j.skills[b].id)
   toSetup();return
  }
  let saved
  if(!i)saved=save(train(live,j.skills[b].id),'train',j.skills[b].id)
  else{
   const next=learn(p,b,i)
   saved=save({...next,job:live.job},'learn',b,i,p.job)
  }
  if(saved&&!auto){
   if(i>=6)prepareSlot('finalSkill',node.key)
   if(!i)prepareSlot(b?'trait':'active',j.skills[b].id)
  }
  show()
 }
}
function forgeScreen(screen,n){
 const p=campaign.profile,w=ledger(p.workbench),i=recipe[n],s=stones[i],fine=w.fine.includes(['earth1','ice1','storm1','fire1'][i]),q=t=>screen.querySelector(t)
 q('header .row b').textContent=w.shards+' shards'
 q('.case small').textContent='Loose stones'
 q('.case').innerHTML='<small>Spare stones</small><h2>Gem case</h2><div class="division"></div>'+stones.map((v,k)=>'<article class="'+(k===i?'picked':'')+'"><div style="width:48px;text-align:center">'+v.art+'</div>'+v.name+'<i>× '+w.spares[k]+'</i></article>').join('')+'<div class="division"></div><small>Protected set</small><p>Your four socket gems are always safe. Only spare stones are consumed.</p>'
 q('.case').querySelectorAll('article').forEach((el,k)=>command(el,()=>{recipe[n]=k;forgeScreen(screen,n)}))
 const art=s.art.replace('class="paint"','class="paint enlarged"')
 if(n!==2)q('.recipe').innerHTML=n===0?s.art+' + '+s.art:s.art
 if(n!==1)q('.relic').innerHTML=!n&&i===3?ruby:art
 q('.forge h1').textContent=n===1?'2 shards':(n===0?'Fine ':'')+s.name
 q('.forge p').textContent=[s.element+' · Grade II','Use shards to make spare stones.',s.element+' · Spare stone'][n]
 const possible=forge(p,recipes[n],i)!==p
 const need=[fine?'Already upgraded':'Need 2 spare stones','No spare stones','Need 4 shards'][n]
 const verb=['Merge 2 stones','Shatter 1 stone','Spend 4 shards'][n]
 const desc=['Upgrade your socket gem permanently. Gain 1 power in a weapon or 3 HP in armour.','Break one spare stone into 2 shards. This cannot be undone.','Make one spare stone for merging or shattering.'][n]
 const aside=q('aside')
 aside.innerHTML=ornaments+'<div class="center">'+badge+'<small>Forge preview</small><h2>'+['Merge gems','Shatter gem','Create gem'][n]+'</h2></div><div class="division"></div><h3>'+s.name+'</h3><p>'+desc+'</p><small>Spare stones</small><p>'+w.spares[i]+(possible?' → '+(w.spares[i]+[-2,-1,1][n]):'')+'</p><small>Shards</small><p>'+w.shards+(possible&&n?' → '+(w.shards+[0,2,-4][n]):'')+'</p><div class="bottom"><button class="cta">'+(possible?verb:need)+'</button></div>'
 aside.querySelector('button').disabled=!possible
 aside.querySelector('button').onclick=()=>ask(verb+'?',s.name+' · '+desc,verb,()=>save(forge(p,recipes[n],i),'forge',recipes[n],i))
}
const ruby=$('#merge .relic').innerHTML

function show(){
 const key=location.hash.slice(1)||'company'
 const personal=key==='gems'||key==='summons'
 if(key==='party'||personal&&choice&&!campaign.profile.party.includes(memberFor(pick)))return location.replace(companyURL+'&edit=1')
 if(key==='vestry')return location.replace(nav.menu(pick,'gems'))
 if(nav.early&&[...recipes,'gems'].includes(key)||key==='supports'&&!camp)return location.replace(companyURL)
 if(['jobs','weapon','armour'].includes(key))return location.replace(choice?companyURL:nav.native(campaign.profile,key))
 if(choice&&[...special,'setup'].includes(key))return location.replace(companyURL)
 const shared=['bag','supports'].includes(key)
 if(!personal&&!shared&&![...special,...recipes,'setup'].includes(key))return location.replace(companyURL)
 const active=document.getElementById(personal||shared?'equipment':key)
 if(!active.classList.contains('current'))window.scrollTo(0,0)
 document.querySelectorAll('section').forEach(s=>s.classList.toggle('current',s===active))
 size()
 if(shared||personal)renderEquipment(active,key)
 if(key==='setup'){
  const p=campaign.profile
  active.dataset.rank=rank(p)
  const other=schools(p).find(j=>j.id!==p.job&&!p.learned.includes(j.skills[0].id))
  setup(active,p,save,show,other,nav.native(p,'jobs'))
 }
 if(special.includes(key))skillScreen(active,special.indexOf(key))
 if(recipes.includes(key))forgeScreen(active,recipes.indexOf(key))
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dialog.open&&!e.defaultPrevented)document.querySelector('.current .back,.current .leave')?.click()
})
window.addEventListener('resize',size)
window.addEventListener('hashchange',show)
show()
