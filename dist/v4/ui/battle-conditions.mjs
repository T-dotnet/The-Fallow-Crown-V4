import {battleBrief} from '../../varda/story.mjs';
import {limits} from '../../lantern/story.mjs';
import {endurance} from '../../trials/hard.mjs';
import {lord} from '../../v3/heroic/legend.mjs';

const orders=(victory,rule)=>({victory,rule});

// Heroic boards share a chapter ID with the story battle, but each lord
// has a different way to break the protection around the final target.
function heroic(id){
 const victory='Defeat '+lord(id).name+'.';
 switch(id){
  case 'quarry':return orders(victory,
   'Fracture all three faults and break both gauntlets to expose Kamen.');
  case 'rimeway':return orders(victory,
   'Open both sluices, thaw both springs and break both antlers to expose Iney.');
  case 'stormlift':return orders(victory,
   'Charge the lower relay, ground or break both coils, then use the hoist.');
  case 'daybreak':return orders('Defeat the wolf to free Dask.',
   'Turn both mill wheels and break both scythe claws, then open the spillway.');
 }
}

// The HUD tracks the next step. The introduction describes the whole win,
// including later steps and any choices that can end the battle early.
export function conditions({mapId,chapter,board,state={}}){
 if(board?.heroic)return heroic(mapId);
 const brief=chapter?.brief||chapter?.goal;
 switch(mapId){
  case 'choir':return orders('Ring both bells and defeat the Choir Knight.',
   'Ring the bells at D4 and J4 from an adjacent tile. The second stuns the Knight.');
  case 'glassfen':return orders(brief||'Cross the flooded shrine and light the amber beacon at K6.',
   state.timeline?'Any hero can light it for 1 AP. You can slip past the patrol.':
    'Any hero can light it. Stand on K6 with an action left.');
  case 'ford':return orders('Defeat all three patrol members to recover the sealed orders.',
   'Shelter and steam block the Alder Scout’s venom arrows.');
  // These two roads check the ninth bell directly, without a state.limit.
  case 'ferry':return {victory:'Light the third lantern at B2.',limit:8,
   rule:'The Signal Archer can burn the bridge. Frost protects the planks.'};
  case 'archive':return orders('Take the ledger at F2 and bring it back to F8.',
   'If the carrier falls, send another hero to pick up the ledger where it dropped.');
  case 'kiln':
   // The Broken Kiln is an Act IV contract. The Kiln Steps is in Act I.
   if(chapter?.act===4||board?.contract)return orders(brief,
    'Rockfalls cut off C6 after round 2, K5 after round 3 and C2 after round 4.');
   return orders('Break both fire seals at C2 and I2.',
    'Each broken seal shuts off two fire vents.');
  case 'gate':return orders('Hold the wheel at F3 for two consecutive rounds.',
   'Leaving the wheel resets the count. Guard to resist the Iron Tusk’s shove.');
  case 'bell':return orders('Break the Stone Fist, Censer and Bell Halo, then destroy the Heart.',
   'The Heart’s beam cannot be interrupted. Step out of its path or hide in steam.');

  case 'scales':return orders(brief,
   'Each enemy on E7 or K7 takes one sack per round. Keep at least one sack safe.');
  case 'furrow':return orders('Turn either wheel, then inspect the crop at H2.',
   'Turning the wheel at C5 or N5 puts out the fires.');
  case 'orchard':return orders('Defeat the Seal Keeper, then take the royal seal at L2.',
   'Any hero can claim the seal. You can leave the other guards standing.');
  case 'weir':return orders(brief,
   'The ice shifts every two rounds. Use Frost to make a crossing.');
  case 'mill':return orders(brief,
   'Pull the brake to stop the boiling spray. Ice protects a tile from the spray.');
  case 'letter':return orders('Collect the dispatches at C3 and M3.',
   'Two heroes can split up and collect one dispatch each.');
  case 'rope':return orders('Defeat the Toll Archer, then take the pay record at L2.',
   'Any hero can take the record once the archer drops the key.');
  case 'thresh':return orders(brief,
   'Freeze the intake at H5 to interrupt the Fan.');
  case 'honey':return {victory:'Save any two of the three hives.',limit:8,
   rule:'The hives are at C5, G2 and M6. The rest freeze when time runs out.'};
  case 'saltroad':return orders('Escort the flour cart to the far post at O4.',
   'End each round within 3 tiles of the cart. Enemies on the road block its path.');
  case 'gorge':return orders('Light both signal fires at D4 and L4.',
   'Once you light the first fire, you have five more rounds before it goes out.');

  case 'feast':return orders(brief,
   'Stand on or beside each gate at B4 and L4 to open it.');
  case 'witness':return orders('End three rounds with a hero at the lectern on G4.',
   'Sera reads six names each round you hold G4. If you leave, the count pauses.');
  case 'dye':return orders('Seal the vats at C3, G6 and L4.',
   'Aim Frost directly at a vat to seal it from a distance. The fumes shift each round.');
  case 'cistern':return orders(brief,
   'Each valve floods row 5, damaging enemies and restoring Focus to allies.');
  case 'glass':return orders(brief,
   'Mirrors strike the nearest visible enemy. Steam blocks the beam.');
  case 'hospice':return orders(brief,
   'B5 heals the party, G2 restores Focus and M3 shields everyone.');
  case 'lastkey':return orders(brief,
   'Keep a hero within 3 tiles of each patient to guide them. If either falls, you lose.');
  case 'courier':return orders('Take the packet at B3 and deliver it to K3.',
   'The carrier can pass the packet to another hero within 5 tiles.');
  case 'salvage':return orders(brief,state.contracts===1?
   'Choose between the bell at B6, the papers at E2 and the chest at K5.':
   'Saving the ship’s papers at E2 earns 12 extra silver on victory.');
  case 'toll':return orders(battleBrief(chapter,state).brief,state.contracts===1?
   'Once the captain falls, any hero can open the gate at K4.':
   'To disarm the captain, break or steal his shield and then steal his sword.');

  case 'quarry':return orders(brief,
   'Each fracture sends a shock along the terrace. Shelter behind a buttress.');
  case 'rimeway':return orders('Open both sluices and rescue both cutters.',
   'Each sluice freezes its crossing and lets you reach the cutter on that bank.');
  case 'stormlift':return orders(brief,
   'Lightning strikes the copper spans. Guard or move off the marked tiles.');
  case 'firebird':return orders(brief,
   'Each intact egg can revive the phoenix. Strike the nests while the bird circles.');
  case 'mooring':return orders(brief,
   'Load the first cart by the end of round 3 and both by the end of round 5.');
  case 'rampart':return orders('Break both shields, then reduce Dask to '+endurance(state,limits[mapId])+' HP.',
   'Destroy the shields at E3 and G3 to weaken the hoists in the next battle.');
  case 'seedvault':return orders('Reduce Dask to '+endurance(state,limits[mapId])+' HP.',
   'Each ferry you save before Dask retreats gives every hero 3 extra HP at the dam.');
  case 'daybreak':return orders('Free both keystones, then reduce Dask to '+endurance(state,limits[mapId])+' HP.',
   'Release the keystones at D5 and L5. Breaking an arm stops its attacks.');
 }
}

const roman=['','I','II','III','IV','V','VI','VII','VIII'];
// Contracts count separately on the chapter maps. A Heroic rematch keeps
// the story number. The Choir and late village requests each stand alone.
export function briefing({mapId,chapter,chapters,titleOfBattle,board},state){
 if(board?.dungeon){
  const {floor,trial,siege,diorama,nave}=board.dungeon,alone=siege||diorama;
  if(nave)return {act:nave.label,number:nave.name,title:chapter.title,heroic:'',victory:chapter.goal,rule:chapter.tip,limit:state.limit};
  return {act:alone?chapter.subtitle:'Floor '+floor+' of 15',number:alone?'One battle':floor===15?'Mega boss':trial?'Boss':chapter.subtitle,title:chapter.title,heroic:'',
   victory:chapter.goal,rule:chapter.tip,limit:state.limit};
 }
 const act=chapter?.act??1,contract=!!chapter?.contract;
 const route=chapters.filter(c=>(c.act??1)===act&&!!c.contract===contract);
 const number=chapter?.number||route.findIndex(c=>c.id===mapId)+1||1;
 const kind=contract?'Contract':mapId==='choir'?'Bonus battle':'Battle';
 const giant=board.heroic&&lord(mapId);
 const {victory,rule,limit}=conditions({mapId,chapter,board,state});
 return {act:'Act '+roman[act],number:kind+' '+roman[number],
  title:giant?giant.name:titleOfBattle,heroic:giant?titleOfBattle:'',
  victory,rule,limit:state.limit||limit};
}
