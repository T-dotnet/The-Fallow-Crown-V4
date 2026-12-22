import {icon} from '../../shrine/icons.mjs'
import {job,skill,skillJob,equip} from '../../varda/gear.mjs'
import {finals,setFinal} from './progress.mjs'

const names={active:'Extra signature',trait:'Trait',finalSkill:'Final skill'}
const guide={
 active:'Learn another job’s signature to use it alongside your own.',
 trait:'Learn a trait at the top of the second or third path.',
 finalSkill:'Reach rank 5 and learn a final skill for this job.'
}
let slot='trait',focused='',feedback=''
export function prepareSlot(key,id){
 slot=key;focused=id;feedback=''
}
export function setup(screen,p,save,redraw,other,jobsHref){
 const {j,signature,options}=skillSlots(p)
 const worn=key=>options[key].find(s=>s.id===p[key])
 const mark=s=>icon(s.key?'crown':s.id)
 const list=options[slot],selected=list.find(s=>s.id===focused)||worn(slot)||list[0]
 const current=selected&&selected.id===p[slot]
 const origin=s=>s.key?j.name:skillJob(s.id).name
 const row=(k,name,s)=>`<button data-slot="${k}" aria-pressed="${slot===k}" ${k?'':'disabled'}>
  ${s?mark(s):'<i class="vacant-mark">+</i>'}<span><small>${name}</small><b>${s?.name||'Empty'}</b></span>${k?'›':''}</button>`
 const treeLink=slot==='active'&&!other?
  '<a class="cut" href="'+jobsHref+'">View jobs</a>':
  '<a class="cut" data-school="'+(slot==='active'?other.id:j.id)+'" href="'+(slot==='trait'?'#avenger':'#skills')+'">'+
  (slot==='active'?'Study '+other.name:'Open skill tree')+'</a>'
 const help=slot==='active'&&!other?'Unlock another job to learn its signature.':guide[slot]
 const main=screen.querySelector('main')
 main.innerHTML=`<div class="loadout"><small>Mara Venn · Rank ${screen.dataset.rank}</small>
  <h2>${j.name}</h2><div class="division"></div>
  ${row('','Always active',signature)}
  ${Object.entries(names).map(([k,n])=>row(k,n,worn(k))).join('')}
  <p class="note">Job bonuses apply automatically. Choose one skill for each open slot.</p>
  </div>
  <div class="library${!selected?' empty-library':''}"><small>Learned skills · ${list.length}</small><h2>${names[slot]}</h2><div class="division"></div>
  <div class="choices">${list.map(s=>`<button data-option="${s.id}" aria-pressed="${selected.id===s.id}">${mark(s)}
    <span><b>${s.name}</b><small>${origin(s)}</small></span>${s.id===p[slot]?'<em>Equipped</em>':''}</button>`).join('')||
    `<div class="vacant">${icon(slot==='trait'?'leaf':slot==='active'?'sword':'crown')}<h3>No ${names[slot].toLowerCase()} learned</h3>
    <p>${help}</p>${treeLink}</div>`}</div></div>
  <aside class="setup-detail" ${!selected?'hidden':''}><div class="center">${selected?mark(selected):icon(j.id)}<small>${selected?origin(selected):'Always active'}</small>
  <h2>${selected?.name||signature.name}</h2></div><div class="division"></div>
  <p>${selected?.description||signature.description}</p>
  ${selected?'<small>Replaces</small><p>'+(current?'Already equipped':worn(slot)?.name||'Empty slot')+'</p>':
   '<p>'+signature.name+' comes with this job and takes no slot.</p>'}
  <div class="bottom"><p role="status">${feedback}</p>${selected?'<button class="cta" data-equip>'+(current?'Remove':'Equip')+'</button>':''}</div></aside>`
 main.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  feedback=''
  if(b.dataset.slot){slot=b.dataset.slot;focused=''}
  if(b.dataset.option)focused=b.dataset.option
  if('equip'in b.dataset){
   const key=current?'':selected.id
   const ok=slot==='finalSkill'?save(setFinal(p,key),'setFinal',key):save(equip(p,slot,key),'equip',slot,key)
   if(ok)feedback=selected.name+(current?' removed.':' equipped.')
   focused=selected.id
  }
  redraw()
  if(b.dataset.slot||b.dataset.option)main.querySelector(b.dataset.slot?'[data-slot][aria-pressed=true]':'[data-option][aria-pressed=true]')?.focus({preventScroll:true})
 }
}

export function skillSlots(p){
 const j=job(p.job),signature=j.skills[0]
 const learned=p.learned.map(skill).filter(Boolean)
 const options={
  active:learned.filter(s=>s.type==='active'&&s.id!==signature.id),
  trait:learned.filter(s=>s.type==='trait'),
  finalSkill:finals(p).map(s=>({...s,id:s.key}))
 }
 return {j,signature,options}
}
