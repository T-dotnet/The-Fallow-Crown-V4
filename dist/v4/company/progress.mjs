import {job,rank,train,unlocked} from '../../varda/gear.mjs'
import {specs,links,costs,minimum} from './traits.mjs'
export {links,ledger,forge} from './traits.mjs'
const names=[
 ['Oathkeeper','Steady Hands','Shared Grace','Cleansing Touch','Vigil Light','Warmth','Second Breath','Choir of Mercy'],
 ['Avenger','Quick Return','Iron Stance','Blade Echo','King’s Answer','Hold Fast','Last Word','Thunder Guard'],
 ['Ashguard','Kindling','Sun Ward','Coal Walker','Hearthfire','Smoke Veil','Phoenix Vow','Eternal Flame']]
const explain={hp:n=>'Mara starts with '+n+' extra HP.',allies:n=>'Each companion starts with '+n+' extra HP.',ward:()=>'Mara starts with a ward against the first hit.',power:n=>'Mara gains '+n+' attack power.',move:n=>'Mara gains '+n+' Move.',focus:n=>'Mara starts with '+n+' extra Focus.'}
export function tree(p,b){
 const base=job(p.job).skills[b]
 const title=p.job==='warden'?names[b][0]:base.name
 const rows=[]
 for(let i=0;i<8;i++){
  const key=p.job+'.'+b+'.'+i,name=i?names[b][i]:base.name
  const owned=i?p.branches?.includes(key):p.learned.includes(base.id)||!b
  const needed=minimum(i)
  const open=rank(p)>=needed&&(!i||links[i].some(k=>rows[k].owned))
  const [perk,n]=specs[b][i-1]||[]
  const description=i?explain[perk](n):base.description
  rows.push({key,name,description,needed,open,owned,perk,n,cost:i?costs[i]:base.cost})
 }
 return {title,rows}
}
export function learn(p,b,i,school=p.job){
 if(school!==p.job){
  if(!job(school)||!Object.hasOwn(p.jp,school)||!unlocked(p,school))return p
  const view={...p,job:school},next=learn(view,b,i)
  return next===view?p:{...next,job:p.job}
 }
 if(!Number.isInteger(b)||b<0||b>2)return p
 const node=tree(p,b).rows[i]
 if(!node||!node.open)return p
 if(node.owned)return p
 if(!i)return train(p,job(p.job).skills[b].id)
 if(p.jp[p.job]<node.cost)return p
 return {...p,jp:{...p.jp,[p.job]:p.jp[p.job]-node.cost},branches:[...(p.branches||[]),node.key]}
}

export function setFinal(p,key){
 if(key&&!finals(p).some(node=>node.key===key))return p
 return {...p,finalSkill:key}
}
export function finals(p){
 return [0,1,2].flatMap(b=>tree(p,b).rows.slice(6).filter(n=>n.owned))
}
