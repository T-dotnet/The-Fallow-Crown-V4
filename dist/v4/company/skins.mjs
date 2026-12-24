// A visual preference, independent of the book or deployed battle.
const store='fallow.v4.company.livery'
export const palettes=[
 ['Original','d5ac65'],['Cinnabar','bb3224'],['Lapis','244baf'],
 ['Malachite','197a5c'],['Porphyry','863c76'],['Ivory','efe2c7']
]
const originals=new WeakMap()
function read(){
 try{
  const data=JSON.parse(localStorage.getItem(store))
  if(data&&typeof data==='object'&&!Array.isArray(data))return data
 }catch{}
 return {}
}
export function colour(id){
 const n=read()[id]
 return Number.isInteger(n)&&palettes[n]?n:0
}
export function saveColour(id,n){
 try{localStorage.setItem(store,JSON.stringify({...read(),[id]:n}));return true}
 catch{return false}
}
export function tint(actor,n=colour(actor.recruit||actor.id)){
 if(!actor?.root||(!n&&!originals.has(actor)))return
 if(!originals.has(actor))originals.set(actor,new WeakMap())
 const saved=originals.get(actor)
 const rgb=palettes[n][1].match(/../g).map(hex=>parseInt(hex,16)/255)
 actor.root.traverse(mesh=>{
  if(!mesh.isMesh)return
  const {surface,pigment}=mesh.geometry.attributes
  if(!surface||!pigment)return
  if(!saved.has(pigment))saved.set(pigment,pigment.array.slice())
  const src=saved.get(pigment),dst=pigment.array
  for(let i=0;i<surface.count;i++){
   const tag=surface.getX(i)&127
   if(tag!==4&&tag!==14)continue
   const k=i*3,value=Math.max(src[k],src[k+1],src[k+2])
   for(let j=0;j<3;j++)dst[k+j]=n?rgb[j]*(.14+.91*value)+.08*src[k+j]:src[k+j]
  }
  pigment.needsUpdate=true
 })
}
