import {icon} from '../../shrine/icons.mjs'
import {supplies} from '../../shrine/provisions.mjs'
import {supplyText} from '../../v2/acts/kit.mjs'
import {calls,summons,labels,available,workshopGear,job} from '../../varda/gear.mjs'
import {goods,inventory as stock,crew,hire} from '../../lantern/economy.mjs'
import {echoes} from '../../lantern/honours.mjs'
import {inventory,normalize,fit,heroes as places,sockets} from '../../lantern/gems-core.mjs'
import {gemArt} from '../../lantern/gems-art.mjs'
import {heroes} from '../../v2/show/rehearsal.mjs'
import {memberFor} from './formation.mjs'
import {jewelArt} from './folios.mjs'

const hero=id=>id&&heroes.find(h=>h.id===id||h.recruit===id)
const socketName=key=>key==='armor'?'Armour':'Weapon'
const rule='<div class="division"></div>'
const button=(key,id,title,detail,mark,on)=>`<button data-${key}="${id}" aria-pressed="${on}">
 ${mark}<span><small>${detail}</small><b>${title}</b></span></button>`

export function equipment(campaign,pick,ask,message){
 const {camp,nav,act}=campaign
 const person=hero(pick)
 let group='',focus='',current='',notice=''
 return function render(section,key){
  if(current!==key){group='';focus='';notice='';current=key}
  const p=campaign.profile,book=camp?.profile||p
  const personal=key==='gems'||key==='summons'
  const back=section.querySelector('.back')
  const company=nav.menu(pick)
  const vestry=personal&&new URLSearchParams(location.search).get('source')==='vestry'
  back.href=vestry?nav.room:key==='supports'?company+'&edit=1':company
  back.textContent=vestry?'← Royal Vestry':key==='supports'?'← Formation':'← Company'
  const title={gems:'Gems',summons:'Summons',bag:'Company bag',supports:'Camp supports'}[key]
  section.querySelector('.book-title').innerHTML='<h2>'+title+'</h2>'
  section.querySelector('header .row').innerHTML=personal?'<b>'+person.fullName+'</b>':'<b>'+p.silver+' silver</b>'
  const main=section.querySelector('main')
  let tabs=[],list=[],note='',intro='',heading='',action='',apply,confirm
  function write(next){
   if(!(camp?camp.write(next):campaign.save(next)))return message('Could not save. Reload to check the current company.')
   notice='Saved'
   render(section,key)
  }
  if(personal){
   ;({group,focus,tabs,list,note,intro,heading,action,apply,confirm}=personalOptions(campaign,pick,key,group,focus,write))
  }else if(key==='bag'){
   const items=camp?[{title:'Tonic',detail:'× '+(2+stock(book).goods.flask),text:'Restore up to 16 HP.',mark:icon('tonic')},
    ...goods.filter(g=>g.id!=='flask'&&stock(book).goods[g.id]).map(g=>({title:g.name,detail:'Owned',text:g.description,mark:icon(g.mark)}))]:
    supplies.map(g=>({title:g.name,detail:'× '+p.bag[g.id],text:supplyText(g.id),label:'Buy '+g.cost+' · Sell '+g.sell+' silver',mark:icon(g.id)}))
   const materials=Object.entries(labels).map(([id,title])=>({title,detail:'× '+(p.materials?.[id]||0),text:'Use this material at the equipment workshop in Varda.',mark:icon('hammer')}))
   const gear=workshopGear.filter(g=>available(p,g.id)).map(g=>({title:g.name,detail:p[g.slot]===g.id?'Equipped':'Owned',text:g.description||g.perk||'Equip in the Royal Vestry.',mark:icon(g.slot==='weapon'?'sword':'armor')}))
   tabs=[{id:'items',title:'Supplies',detail:'Field kit',mark:icon('bag'),items}]
   if(!nav.early)tabs.push({id:'materials',title:'Materials',detail:'Workshop',mark:icon('hammer'),items:materials},{id:'gear',title:'Equipment',detail:'Stolen & crafted',mark:icon('armor'),items:gear})
   group=group||'items'
   const tab=tabs.find(t=>t.id===group)
   heading=tab.title
   list=tab.items.map((item,i)=>({...item,id:String(i)}))
   note='The company shares one inventory.'
   intro=camp?'Supplies refresh before battle.':'Use one supply per round without spending AP.'
  }else{
   group=group||'0'
   tabs=[0,1].map(i=>{
    const c=crew.find(u=>u.id===book.party[i])
    return {id:String(i),title:c?.name||'Open',detail:'Support '+(i+1),mark:icon(c?.mark||'hire')}
   })
   heading='Specialists'
   intro='Choose a support place, then select a specialist.'
   note='Changes apply to the next battle.'
   list=crew.map(c=>({...c,title:c.name,mark:icon(c.mark),text:c.description,label:c.role,
    detail:book.party.includes(c.id)?'Support '+(1+book.party.indexOf(c.id)):book.roster.includes(c.id)?'Reserve':c.act===act?c.price+' silver':'Act '+c.act}))
   const c=list.find(x=>x.id===focus)||list.find(x=>x.id===book.party[+group])||list[0]
   focus=c.id
   const pos=book.party.indexOf(c.id)
   if(!book.roster.includes(c.id)){
    action='Recruit · '+c.price+' silver'
    const tx=hire(book,c.id,act)
    if(tx.ok){
     confirm='Hire '+c.name+' for '+c.price+' silver?'
     apply=()=>write({...tx.next,party:book.party})
    }else c.label=tx.reason
   }else{
    action=pos===+group?'To reserve':pos>=0?'Swap places':'Assign'
    if(pos===+group||+group<=book.party.length&&(pos<0||book.party.length===2))apply=()=>{
     const party=[...book.party]
     if(pos===+group)party.splice(pos,1)
     else if(pos>=0)party.reverse()
     else party[+group]=c.id
     write({...book,party})
    }
   }
  }
  const item=list.find(c=>c.id===focus)||list[0]
  const identity=personal?person.fullName:key==='bag'?'Contents':'Support places'
  main.innerHTML=`<div class="loadout"><small>${personal?(pick==='mara'?job(p.job).name:person.role):key==='bag'?'Inventory':'Camp'}</small><h2>${identity}</h2>${rule}
   ${tabs.map(c=>button('group',c.id,c.title,c.detail,c.mark,c.id===group)).join('')}<p class="note">${intro}</p></div>
   <div class="library"><small>${list.length} ${key==='gems'?'stones':'entries'}</small><h2>${heading}</h2>${rule}
   <div class="choices">${list.map(c=>button('option',c.id,c.title,c.detail,c.mark,c.id===item.id)).join('')||'<p>Nothing here yet.</p>'}</div></div>
   ${item?`<aside class="setup-detail"><div class="center">${item.large||item.mark}<small>${item.detail}</small><h2>${item.title}</h2></div>${rule}
   <p>${item.text}</p><p>${item.label||''}</p><div class="bottom"><p role="status">${notice}</p>
   ${action?'<button class="cta" data-apply '+(apply?'':'disabled')+'>'+action+'</button>':''}</div></aside>`:''}`
  section.querySelector('footer').textContent=note
  main.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   notice=''
   if(b.dataset.group){group=b.dataset.group;focus=''}
   if(b.dataset.option)focus=b.dataset.option
   if('apply'in b.dataset&&apply)return confirm?ask(action,confirm,action,apply):apply()
   render(section,key)
  }
  const selected=main.querySelector('.choices [aria-pressed=true]')
  const choices=main.querySelector('.choices')
  if(selected&&choices.scrollHeight>choices.clientHeight)choices.scrollTop=selected.offsetTop-choices.firstElementChild.offsetTop-choices.clientHeight/3
 }
}

// The full folio and the diorama share socket ownership and caster rules.
export function personalOptions(campaign,pick,key,group,focus,write){
  const {camp,nav}=campaign,p=campaign.profile,book=camp?.profile||p
  const member=memberFor(pick),person=hero(pick)
  const seat=places[['mara',...p.party].indexOf(member)]
  let tabs=[],list=[],note='',intro='',heading='',action='',apply,confirm
  if(key==='gems'){
   const bag=inventory(book.cleared),gear=normalize(book.gems,book.cleared)
   group=group||'weapon'
   const worn=gear[seat][group]
   const art=(id,n)=>id?.endsWith('1')?jewelArt(id,n):id?'<span class="stone-icon">'+gemArt(id)+'</span>':icon('magic')
   tabs=sockets.map(id=>{
    const gem=bag.find(g=>g.id===gear[seat][id])
    return {id,gem:gem?.id,title:gem?.name||'Empty',detail:socketName(id),mark:art(gem?.id,52)}
   })
   heading='Gem case'
   intro='Gems stay with the party place when companions change.'
   note=group==='weapon'?'Matching attacks deal 50% more damage.':'Matching attacks deal half damage.'
   list=bag.map(g=>{
    const owner=places.find(h=>sockets.some(k=>gear[h][k]===g.id))
    const slot=owner&&sockets.find(k=>gear[owner][k]===g.id)
    const name=owner&&(hero(['mara',...p.party][places.indexOf(owner)])?.name||'Open place')
    const fine=p.workbench?.fine?.includes(g.id)
    const label=owner?name+' · '+socketName(slot):'Available'
    return {id:g.id,title:g.name+(fine?' II':''),detail:g.element+' · '+label,mark:art(g.id,54),large:art(g.id,118),
     owner,label,text:group==='weapon'?'Strikes gain the '+g.element+' element.'+(fine?' Gain 1 power.':''):'Halve incoming '+g.element+' damage.'+(fine?' Gain 3 HP.':'')}
   })
   focus=focus||worn||list[0].id
   const item=list.find(g=>g.id===focus)
   action=worn===focus?'Remove':item.owner?'Move gem':'Fit gem'
   apply=()=>write({...book,gems:fit(book.gems,seat,group,worn===focus?null:focus,book.cleared)})
   if(item.owner&&focus!==worn)confirm='Move '+item.title+' from '+item.label+' to '+person.name+' · '+socketName(group)+'?'
  }else if(key==='summons'){
   const allowed=camp?echoes.filter(c=>book.prior.includes(c.order)||book.cleared.includes(c.id)).map(c=>c.order):summons(p)
   const catalogue=camp?echoes:calls.slice(0,nav.early?2:4).map((c,i)=>({...echoes[i],label:c.label,effect:c.description}))
   const links=book.callers||{}
   const all=catalogue.map(c=>{
    const tied=!camp&&c.order==='vesna'&&(p.job==='founder'||p.active==='vesna')
    const caster=tied?'mara':links[c.order]||(camp?'':'mara')
    const known=allowed.includes(c.order)
    return {id:c.order,title:c.label,mark:icon(c.mark),text:c.effect,known,tied,caster,
     detail:!known?'Locked':tied?'Job skill':caster?'Caster · '+hero(caster)?.name:'Shared'}
   })
   const assigned=all.filter(c=>c.known&&c.caster===member)
   tabs=[{id:'all',title:'All summons',detail:allowed.length+' earned',mark:icon('crown')},
    {id:'assigned',title:'Assigned',detail:assigned.length+' for '+person.name,mark:icon('skill')}]
   group=group||'all'
   list=group==='all'?all:assigned
   heading=group==='all'?'Summons':'Assigned to '+person.name
   intro=camp?'Share calls across the party or reserve a call for one hero.':'Mara takes over if the assigned caster leaves the party.'
   note='Each summon can be used once per battle.'
   const c=list.find(x=>x.id===focus)||list.find(x=>x.known)||list[0]
   if(c){
    focus=c.id
    const own=c.caster===member
    action=!c.known?'Locked':c.tied?'Job skill':own?(camp?'Share':pick==='mara'?'Assigned':'Return to Mara'):'Assign to '+person.name
    if(c.known&&!c.tied&&(!own||camp||pick!=='mara'))apply=()=>{
     const callers={...links}
     if(own||!camp&&pick==='mara')delete callers[c.id]
     else callers[c.id]=member
     write({...book,callers})
    }
   }
  }
  return {group,focus,tabs,list,note,intro,heading,action,apply,confirm}
}
