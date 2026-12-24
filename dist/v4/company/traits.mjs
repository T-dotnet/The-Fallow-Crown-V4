import {callers} from './summons.mjs'
export const links=[[],[0],[0],[1],[1,2],[2],[3,4],[4,5]]
export const specs=[
 [['hp',2],['allies',2],['focus',1],['ward',1],['allies',3],['hp',6],['allies',5]],
 [['power',1],['hp',2],['move',1],['focus',1],['hp',3],['power',2],['ward',1]],
 [['hp',2],['focus',1],['move',1],['allies',2],['hp',3],['ward',1],['allies',4]]]
const runes=['earth1','ice1','storm1','fire1']
export function ledger(raw={}){
 const limit=(n,d)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,9999):d
 return {shards:limit(raw?.shards,4),spares:runes.map((_,i)=>limit(raw?.spares?.[i],[1,1,0,2][i])),fine:runes.filter(v=>Array.isArray(raw?.fine)&&raw.fine.includes(v))}
}
export function forge(p,mode,i){
 const book=ledger(p.workbench),id=runes[i]
 if(!id)return p
 if(mode==='merge'&&book.spares[i]>=2&&!book.fine.includes(id)){
  book.spares[i]-=2;book.fine.push(id)
 }else if(mode==='shatter'&&book.spares[i]>0){
  book.spares[i]--;book.shards+=2
 }else if(mode==='create'&&book.shards>=4){
  book.spares[i]++;book.shards-=4
 }else return p
 return {...p,workbench:book}
}

export const costs=[0,12,16,18,20,18,28,28]
export const minimum=i=>i>5?5:i>2?3:1

// A formation only carries purchases backed by the saved XP and a path
// from the job's own signature or a learned trait.
export function restorePaths(p,raw,jobs,rank){
 if(raw?.callers)p.callers=callers(raw.callers)
 if(!Array.isArray(raw?.branches))return p
 const selected=new Set(raw.branches),learned=new Set()
 for(const job of jobs){
  const key=job.id
  let credit=p.xp[key]-p.jp[key]
  for(const skill of job.skills)if(p.learned.includes(skill.id))credit-=skill.cost
  for(const [b,base] of job.skills.entries()){
   if(b&&!p.learned.includes(base.id))continue
   const prefix=key+'.'+b+'.'
   for(let i=1;i<links.length;i++){
    if(!selected.has(prefix+i)||credit<costs[i]||rank(p,key)<minimum(i))continue
    if(!links[i].some(k=>!k||learned.has(prefix+k)))continue
    learned.add(prefix+i)
    credit-=costs[i]
   }
  }
 }
 p.branches=[...learned]
 if(learned.has(raw.finalSkill)&&/[.][67]$/.test(raw.finalSkill))p.finalSkill=raw.finalSkill
 return p
}

export function bonuses(p,units){
 if(!p)return
 const mara=units[0]
 for(const id of p.branches||[]){
  const [job,b,i]=id.split('.')
  if(job!==p.job||i>5&&id!==p.finalSkill)continue
  const [perk,n]=specs[b][i-1]
  if(perk==='allies'||perk==='hp'){
   for(const u of perk==='hp'?[mara]:units.slice(1)){u.max+=n;u.hp+=n}
  }else if(perk==='ward')mara.ward=true
  else if(perk==='focus'){mara.maxFocus+=n;mara.focus+=n}
  else mara[perk]+=n
 }
 if(!p.workbench)return
 const {fine}=ledger(p.workbench)
 for(const u of units){
  const stones=u.stones||u
  if(fine.includes(stones.weapon))u.power++
  if(fine.includes(stones.armor)){u.max+=3;u.hp+=3}
 }
}
