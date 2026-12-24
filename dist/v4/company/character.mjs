import * as city from '../../varda/gear.mjs'
import * as early from '../../shrine/jobs.mjs'
import {gearText,perkText,skillText} from '../../v2/acts/kit.mjs'
import {icon} from '../../shrine/icons.mjs'
import {emblem} from '../../shrine/treasure.mjs'
import {skillSlots} from './setup.mjs'
import {setFinal} from './progress.mjs'
import {personalOptions} from './equipment.mjs'

const titles={jobs:'Jobs',gear:'Gear',skills:'Skills',summons:'Summons',gems:'Gems',profile:'Profile'}
const symbols={jobs:'jobs',gear:'armor',skills:'skill',summons:'crown',gems:'magic',profile:'hire'}
const slots={active:'Extra signature',trait:'Trait',finalSkill:'Final skill'}
const sockets={weapon:'Weapon',armor:'Armour'}
const gemHelp={weapon:'Matching attacks deal 50% more damage.',armor:'Matching attacks deal half damage.'}
const gearNames={weapon:'Weapon',shield:'Armour'}
const guide={active:'Learn the signature of another job.',trait:'Learn a trait from the second or third path.',finalSkill:'Reach rank 5 and learn a final skill.'}

function selectionTitle(tab,slot){
 if(tab==='profile')return 'Try a skill'
 if(tab==='summons')return 'Choose summon'
 if(tab==='jobs')return 'Choose job'
 if(tab==='gems')return 'Choose '+sockets[slot].toLowerCase()+' gem'
 return 'Choose '+(slots[slot]||gearNames[slot]).toLowerCase()
}

export function characterPanel(panel,campaign,{close,confirm,refresh,formation,play,preview}){
 const {nav,camp}=campaign,rules=nav.early?early:city
 const q=s=>panel.querySelector(s),tabs=q('.character-tabs'),list=q('.rows'),message=q('.feedback')
 let person,tab,slot,party,highlighted
 function tree(){
  const url=new URL(nav.menu('mara','skills'),location.origin)
  url.searchParams.set('source','panel')
  location.assign(url)
 }
 const row=(label,title,description,art,action,current=false)=>{
  const b=document.createElement('button')
  b.type='button'
  b.className='load-row'
  b.innerHTML='<span class="medallion">'+art+'</span><span class="row-copy"><small></small><b></b><span></span></span><i aria-hidden="true"></i>'
  const copy=b.children[1]
  copy.firstChild.textContent=label
  copy.children[1].textContent=title
  copy.lastChild.textContent=description
  if(current)b.setAttribute('aria-current','true')
  b.onclick=action
  list.append(b)
  return b
 }
 function note(text){
  const el=document.createElement('p')
  el.textContent=text
  list.append(el)
 }
 function save(ok){
  if(!ok){message.textContent='Could not save. Please check the campaign.';return}
  const from=slot
  slot=''
  refresh()
  q('[data-row="'+from+'"]')?.focus({preventScroll:true})
  message.textContent='Saved for the next battle'
 }
 function equip(key,id){
  const final=key==='finalSkill',p=campaign.profile
  save(camp?(final?camp.setFinal(id):camp.equip(key,id)):
   campaign.save(final?setFinal(p,id):rules.equip(p,key,id)))
 }
 function open(key){
  clearPreview()
  slot=key
  draw()
  q('.step-back').focus()
 }
 function summary(key,...args){
  const b=row(...args,()=>open(key))
  b.dataset.row=key
 }
 function hub(){
  const p=campaign.profile,j=rules.job(p.job)
  if(tab==='profile'){
   const technique=row(person.role,person.technique,person.description,icon(person.mark),()=>{})
   const detail=document.createElement('div')
   detail.className='load-row profile-technique'
   detail.append(...technique.childNodes)
   detail.lastElementChild.remove()
   const stats=document.createElement('div')
   stats.className='profile-stats'
   stats.setAttribute('aria-label','Character stats')
   for(const [label,value] of [['HP',person.hp],['Move',person.move],['Range',person.range]]){
    const stat=document.createElement('span')
    stat.textContent=label==='HP'?value+' HP':label+' '+value
    stats.append(stat)
   }
   detail.querySelector('.row-copy').append(stats)
   technique.replaceWith(detail)
   if(person.arts.length){
    const heading=document.createElement('h3')
    heading.className='profile-skills-title'
    heading.textContent='Skills'
    list.append(heading)
    for(const s of person.arts){
     row('Preview skill',s.label,s.description,icon(s.id),()=>play('art',s.id))
    }
   }
  }
  if(tab==='jobs'){
   summary('job','Current job · Rank '+rules.rank(p),j.name,perkText(j.id)||j.perk,icon('job-'+j.id))
   const s=j.skills[0]
   row('Job signature',s.name,skillText(s.id)||s.description,icon(s.id),()=>{tab='skills';draw()})
  }
  if(tab==='gear')for(const [key,label] of Object.entries(gearNames)){
   const g=rules.item(p[key])
   summary(key,label,g.name,gearText(g.id)||g.description,emblem(g.id))
  }
  if(tab==='skills'){
   const {options}=skillSlots(p)
   for(const [key,label] of Object.entries(slots)){
    const s=options[key].find(x=>x.id===p[key])
    summary(key,label,s?.name||'Empty',s?(skillText(s.id)||s.description):options[key].length?'Choose a learned skill.':guide[key],s?icon(s.key?'crown':s.id):icon({active:'sword',trait:'leaf',finalSkill:'crown'}[key]))
   }
  }
  if(tab==='gems'){
   for(const [key,name] of Object.entries(sockets)){
    const {tabs,list}=personalOptions(campaign,person.id,tab,key)
    const socket=tabs.find(t=>t.id===key),g=list.find(x=>x.id===socket.gem)
    summary(key,name+' gem',g?.title||'Empty',g?g.text:gemHelp[key],g?.mark||icon(key==='weapon'?'sword':'armor'))
   }
   note('Gems stay with each formation place.')
  }
  if(tab==='summons'){
   const {list}=personalOptions(campaign,person.id,tab,'assigned')
   for(const c of list)summary(c.id,'Assigned summon',c.title,c.text,c.mark)
   summary('all','Summons','Choose a summon','Each summon can be used once per battle.',icon('crown'))
  }
 }
 function clearPreview(){
  highlighted=undefined
  preview?.(null)
 }
 function fitChoice(item,label,detail,art,worn){
  const id=item.id
  const b=row(label,item.name,detail,art,()=>select())
  const wrap=document.createElement('div')
  wrap.className='fit-choice'
  b.replaceWith(wrap)
  wrap.append(b)
  const change=document.createElement('button')
  change.type='button'
  change.className='cut primary change-choice'
  change.textContent=worn?'Equipped':'Change'
  change.setAttribute('aria-label',worn?item.name+' equipped':'Change to '+item.name)
  change.disabled=worn
  wrap.append(change)
  function select(){
   highlighted=id
   for(const choice of list.querySelectorAll('.fit-choice')){
    const selected=choice===wrap
    choice.classList.toggle('is-preview',selected)
    choice.firstElementChild.setAttribute('aria-pressed',selected)
   }
   preview?.(worn?null:rules.equip(campaign.profile,slot,id))
  }
  change.onclick=()=>{clearPreview();equip(slot,id)}
  if(highlighted===id)select()
 }
 function choices(){
  const p=campaign.profile
  if(tab==='profile'){
   for(const s of person.arts)row('Try skill',s.label,s.description,icon(s.id),()=>play('art',s.id))
   return
  }
  if(tab==='jobs'||tab==='gear'){
   const jobs=tab==='jobs'
   const items=jobs?rules.jobs.filter(j=>Object.hasOwn(p.jp,j.id)&&rules.unlocked(p,j.id)):
    rules.allGear.filter(g=>g.slot===slot&&rules.available(p,g.id))
   items.sort((a,b)=>Number(b.id===p[slot])-Number(a.id===p[slot]))
   for(const item of items){
    const id=item.id,worn=p[slot]===id
    const detail=jobs?perkText(id)||item.perk:gearText(id)||item.description
    fitChoice(item,(worn?'Equipped':'Preview')+(jobs?' · Rank '+rules.rank(p,id):''),detail,jobs?icon('job-'+id):emblem(id),worn)
   }
   if(items.length===1)note(jobs?'Earn job points to unlock more jobs.':'Find more equipment in battle or earn job points.')
   return
  }
  if(tab==='skills'){
   const options=skillSlots(p).options[slot]
   if(!options.length)note(guide[slot])
   for(const s of options){
    const worn=s.id===p[slot]
    row(worn?'Equipped · Remove':'Equip',s.name,skillText(s.id)||s.description,icon(s.key?'crown':s.id),()=>equip(slot,worn?'':s.id),worn)
   }
   return
  }
  const gems=tab==='gems',group=gems?slot:'all'
  const options=id=>personalOptions(campaign,person.id,tab,group,id,next=>save(camp?camp.write(next):campaign.save(next)))
  const {list,tabs}=options(),worn=tabs.find(s=>s.id===slot)?.gem
  if(gems)note(gemHelp[slot])
  for(const c of list){
   const {apply,action,confirm:question}=options(c.id)
   const current=gems?worn===c.id:c.caster===(person.recruit||person.id)
   const change=()=>question?confirm(action,question,action,apply):apply()
   const info=()=>confirm(c.title,c.text+' '+(c.known?c.detail:'Defeat its guardian to unlock this summon.'),'Got it',()=>{})
   row(action+(apply&&!current?' · '+c.detail:''),c.title,c.text,c.mark,apply?change:info,current&&!!(gems||c.known))
  }
 }
 function back(){
  clearPreview()
  if(!slot)return close()
  const key=slot
  slot=''
  draw()
  q('[data-row="'+key+'"]')?.focus()
 }
 function draw(){
  const captain=person.id==='mara'
  const keys=captain?['jobs','gear','skills']:['profile']
  if(party){
   keys.push('summons')
   if(!nav.early)keys.push('gems')
  }
  if(!keys.includes(tab)){tab=keys[0];slot=''}
  const u=new URL(location.href)
  u.hash=tab
  history.replaceState(history.state,'',u)
  q('.hero-name').textContent=person.fullName
  q('.hero-role').textContent=captain?'Captain · '+city.job(campaign.profile.job).name:person.role+' · '+(party?'Battle party':'Reserve')
  tabs.replaceChildren()
  tabs.hidden=keys.length<2
  for(const key of keys){
   const b=document.createElement('button')
   b.dataset.tab=key
   b.setAttribute('aria-pressed',key===tab)
   b.innerHTML=icon(symbols[key])+titles[key]
   b.onclick=()=>{clearPreview();tab=key;slot='';draw();q('[data-tab="'+key+'"]').focus({preventScroll:true})}
   tabs.append(b)
  }
  q('.step-back').hidden=!slot
  q('.step-back').textContent='‹  '+titles[tab]
  q('.panel-title').textContent=slot?selectionTitle(tab,slot):titles[tab]
  message.textContent=''
  list.replaceChildren()
  if(slot)choices();else hub()
  if(tab==='skills')row('Specialisations','Skill tree',campaign.profile.jp[campaign.profile.job]+' JP available',icon('skill'),tree)
  list.scrollTop=0
  q('.party-action').textContent=party?'Edit formation':'Add to party'
  q('.party-action').onclick=()=>formation(party)
 }
 q('.step-back').onclick=back
 q('.close-panel').onclick=()=>{clearPreview();close()}
 return {back,clearPreview,show(h,active,initial){
  if(person!==h||initial){clearPreview();tab=initial||'';slot=''}
  person=h;party=active;draw()
 }}
}
