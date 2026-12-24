import {navigation} from './routes.mjs'
import {openCampaign} from '../../varda/save.mjs'
import {summons} from '../../varda/gear.mjs'
import {readProfile,saveProfile} from '../../v2/acts/profile.mjs'
import {openBook} from '../../lantern/book.mjs'
import {byId} from '../../lantern/story.mjs'

export function company(params,memory){
 const nav=navigation(params)
 if(nav.early){
  let current=readProfile(memory)
  return {nav,get profile(){return current},save(next){
   if(!saveProfile(next,current,memory))return false
   current=readProfile(memory)
   return true
  }}
 }
 const city=openCampaign('?v=3',memory)
 if(!nav.late)return {nav,get profile(){return city.profile},save:next=>city.save(next)}
 const training=city.profile
 const camp=openBook(2,{training,inherited:summons(training),memory})
 return {nav,camp,act:byId(nav.battle)?.act||4,get profile(){
  const p=camp.profile
  return {...p.training,silver:p.silver,gems:p.gems,roster:p.travellers,party:p.fielded}
 }}
}
