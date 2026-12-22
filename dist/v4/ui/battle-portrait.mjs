// The battle rail uses the same character identities as the Company.
const identities={mara:'mara',ivo:'archer',sela:'mage',tovin:'guard',ana:'healer',borin:'smith',zora:'scout',lida:'torch',marko:'marshal'}
const names={mara:'Mara Venn',archer:'Ivo Ash',mage:'Sela Rill',guard:'Tovin Reed',healer:'Ana Vale',smith:'Borin Flint',scout:'Zora Pike',torch:'Lida Wick',marshal:'Marko Quay'}
export function battlePortrait(unit){
 if(unit.side!=='hero')return ''
 const key=identities[unit.recruit]||identities[unit.id]||unit.recruit||unit.id
 if(key==='mara')return '<span class="battle-bust" aria-hidden="true"><img src="/shrine/art/combat-mara.webp" alt=""></span>'
 if(!Object.values(identities).includes(key))return ''
 const src='/v4/art/battle-portraits/'+key+(['archer','mage','guard'].includes(key)?'.png':'.webp')
 return '<span class="battle-bust" aria-hidden="true"><img src="'+src+'" alt=""></span>'
}
export function battleName(unit){
 const key=identities[unit.recruit]||identities[unit.id]
 return names[key]||unit.name
}
