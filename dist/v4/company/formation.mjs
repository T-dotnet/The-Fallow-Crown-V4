import {changeTraveller} from '../../lantern/companions.mjs'
import {exchange} from '../../varda/gear.mjs'
import {heroes} from '../../v2/show/rehearsal.mjs'

export const figureFor=code=>heroes.find(h=>h.recruit===code)?.id||'mara'
export const memberFor=id=>heroes.find(h=>h.id===id)?.recruit||'mara'
export function formation(campaign){
 const {camp}=campaign
 const saved=()=>campaign.profile.party.map(figureFor)
 let party=saved()
 const hired=id=>campaign.profile.roster.includes(memberFor(id))
 return {
  get party(){return party},
  get changed(){return party.join()!==saved().join()},
  hired,
  reset(){party=saved()},
  seat(id,i){
   if(!hired(id)||i<0||i>1||i>party.length)return
   if(!party.includes(id))party[i]=id
   else if(i!==party.indexOf(id)&&party.length===2)party.reverse()
  },
  bench(id){party=party.filter(k=>k!==id)},
  save(){
   const ids=party.map(memberFor)
   if(!party.every(hired)||new Set(ids).size!==ids.length||party.length>2)return false
   return camp?camp.write({...camp.profile,fielded:ids}):campaign.save({...campaign.profile,party:ids})
  },
  hire(id){
   const key=memberFor(id)
   if(campaign.nav.early&&['marshal','torch'].includes(id))return false
   if(camp){
    const p=camp.profile,tx=changeTraveller(p,'hire',key)
    return tx.ok&&camp.write({...tx.next,fielded:p.fielded})
   }
   const p=campaign.profile,tx=exchange(p,'hire',key)
   return tx.next!==p&&campaign.save({...tx.next,party:p.party})
  }
 }
}
