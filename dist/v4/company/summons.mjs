// Summon ownership follows a recruit, never a numbered gem socket.
// No assignment preserves the original book's default casting rules.
const allies=['mara','archer','mage','guard','healer','smith','scout','torch','marshal']
const orders=['vesna','harvest','deluge','veyrahour','summon','bastion','harbour','river']
export function callers(raw){
 return Object.fromEntries(orders.filter(k=>allies.includes(raw?.[k])).map(k=>[k,raw[k]]))
}
export function assignCalls(p,units,earned){
 if(!p.callers)return
 const captain=units[0]
 for(const id of earned){
  const ally=units.find(u=>u.recruit&&u.recruit===p.callers[id])
  if(!ally||!captain.uses[id])continue
  // A signature also supplied by the loadout must never be duplicated.
  if(id==='vesna'&&(p.job==='founder'||p.active==='vesna'))continue
  ally.uses={...ally.uses,[id]:captain.uses[id]}
  delete captain.uses[id]
 }
}
