// The two advances paid at The Crooked Loaf. The market, the party ledger
// and the tactical resolver all read the same rates, reach and endurance.
const rows=entries=>Object.freeze(entries.map(entry=>Object.freeze(entry)));
export const winterCompanions=rows([
 {id:'smith',name:'Borin Flint',title:'Millwright',
  bio:'Borin forged the iron shoes on every mill wheel from here to the weir. Last winter he found a fish trap wedged in one, six miles from the river.',
  oath:'I know that trap. I made the latch for my father.'},
 {id:'scout',name:'Zora Pike',title:'Ice Scout',
  bio:'Zora tests the ice for the flour carts. Each time the safe road shifts she moves a row of little red flags before the carters wake.',
  oath:'When I put a flag down, put your boot where my boot was.'}
]);
const contracts={
 smith:{cost:48,hp:21,range:1,uses:null,ability:'Mill Hammer',art:'Hammer',stride:3,
  description:'Hit an adjacent foe for 7 damage and foes beside it for 3. Unlimited.'},
 scout:{cost:46,hp:16,range:2,uses:null,ability:'Ice Hook',art:'Hook',stride:5,
  description:'Move up to 5 tiles. Strike within 2 tiles for 4 damage. Unlimited.'}
};
export const winterCandidates=rows(winterCompanions.map(c=>({...c,...contracts[c.id]})));
