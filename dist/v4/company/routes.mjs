import {isV4} from '../../v3/routes.mjs'

// Only the normal V4 fitting rooms can be a source. Preserve the game's
// own battle, village and chapter trail through every company screen.
function local(value,rooms){
 if(!value||!value.startsWith('/v4/'))return null
 const url=new URL(value,'https://game.invalid')
 return rooms.includes(url.pathname.slice(4))?url:null
}
const path=u=>u.pathname+u.search+u.hash
const books=['jobs/','varda/','lantern/']
export function companyLink(room,back=room){
 if(!isV4()||!local(room,books)||/[?&]v=1\b/.test(room))return room
 return '/v4/company/stone.html?'+new URLSearchParams({room,back})
}
export function navigation(params){
 const room=local(params.get('room'),books)||new URL('https://game.invalid/v4/varda/?v=3&screen=jobs')
 const early=room.pathname==='/v4/jobs/',late=room.pathname==='/v4/lantern/'
 if(!early){room.searchParams.set('v','3');room.searchParams.set('screen','jobs')}
 const back=local(params.get('back'),[...books,'map/','acts/','town/'])
 const home=back?path(back):'/v4/varda/?v=3&screen=atlas'
 const origin=back?.searchParams.get('screen')
 const village=back?.pathname==='/v4/town/'||['town','village','market','contracts','tavern'].includes(origin)
 const title=village?'Village':back?.pathname==='/v4/acts/'?'Chapters':back?.pathname==='/v4/jobs/'||back?.searchParams.get('screen')==='jobs'?'Vestry':'Map'
 function menu(id,screen=''){
  const q=new URLSearchParams({room:path(room),back:home,pick:id})
  return '/v4/company/'+(screen?'':'stone.html')+'?'+q+(screen?'#'+screen:'')
 }
 function native(profile,tab,member){
  const url=new URL(room)
  if(early){
   url.hash=''
   url.searchParams.set('tab',tab==='jobs'?'jobs':'gear')
   if(tab!=='jobs')url.searchParams.set('piece',profile[tab==='weapon'?'weapon':'shield'])
   else url.searchParams.delete('piece')
  }else if(tab==='gems'){
   if(late){
    url.hash=''
    url.searchParams.set('screen','gems')
    url.searchParams.set('panel','party')
    url.searchParams.set('companion',member)
   }else{
    url.hash='gems'
    url.searchParams.set('seat',['mara','ivo','sela'][profile.party.indexOf(member)+1])
   }
  }else url.hash=tab==='jobs'?'job-'+profile.job:'gear-'+profile[tab==='weapon'?'weapon':'shield']
  return path(url)
 }
 return {early,late,home,title,menu,native,room:path(room),battle:room.searchParams.get('battle')}
}

// Carry only the referring room and its embedded trail. Returning from
// a full-page skill book must not reopen that same book.
export function folioLink(screen,fragment='',school='',member='mara'){
 const here=location.pathname+location.search+(fragment?'#'+fragment:'')
 const params=new URLSearchParams({room:here,back:here,pick:({archer:'ivo',mage:'sela'})[member]||member,source:'vestry'})
 if(school)params.set('school',school)
 return '/v4/company/?'+params+'#'+screen
}
