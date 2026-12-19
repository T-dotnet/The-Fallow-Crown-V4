// Keep Mara’s travel writing. Names, strength, first positions and warnings
// come from the very same surveys used when an encounter starts.
import * as journal from '../../shrine/diary-notes.mjs';
import {campaignIds,campaignBoard} from '../acts/boards.mjs';
import {roadRules} from '../acts/roads.mjs';
import {bossRules} from '../acts/bosses.mjs';
import * as fen from '../glassfen/rules.mjs';

export const places={},enemies={},giants={};
const ground={
 glassfen:'Cross the planks and light the beacon at K6. Cast Frost on a bridge before a cinder arrow hits it.',
 ford:'Defeat the whole patrol. Leave the marked lane open and draw the captain into reach of Mara’s sword.',
 ferry:'Light the lantern at B2 before turn nine. Keep an action in reserve for the flame.',
 archive:'Take the ledger at F2. Escort the bearer back to the entrance at F8.',
 kiln:'Break the seals at C2 and I2. Each cuts off two vents. Frost buys time on the way up.',
 gate:'Hold the wheel at F3 for two consecutive enemy phases. Post a guard before each attack.',
 scales:'Guard E7 and K7 for five rounds or rout the patrol. Each enemy on a store costs one sack.',
 furrow:'Turn either wheel at C5 or N5 to flood the fields and extinguish the fires. Then inspect the crop.',
 orchard:'Defeat the Seal Keeper for the key. Send a second hero ahead to claim the royal seal.',
 weir:'The ice shifts every two turns. Follow the wolf or make your own path to N2 with Frost.',
 mill:'Pull the brake at D2 and rout the patrol. Cast Frost on a vent to block the boiling spray.',
 letter:'Split the party at the foot of the stairs. Any hero can collect either dispatch at C3 or M3.',
 rope:'The Toll Archer holds the key. Once he falls, any hero can collect the pay record.',
 honey:'Save two of the three hives before the ninth turn. Send the fastest hero to the farther hive.',
 saltroad:'Keep a hero within three squares of the cart. Move the other two ahead to clear its path.',
 gorge:'Send one hero to D4 and one to L4. Light the second signal while the first still burns.',
 bell:'The pool conducts Storm through E5 and G5 into the arms. Move allies off connected water first.',
 thresh:'Freeze H5 as the fan winds up to stop it. Save an interrupt for the next sweep.'
};
for(const [id,note] of Object.entries(journal.places))places[id]={...note,tactic:ground[id]};
const advice={
 hammer:'Guard beside this limb to parry the blow and strike back for 5 damage.',
 censer:'Stand on ice to escape the burning sweep. The heat melts the ice into steam.',
 halo:'Use Pin, Bash or Frost during the windup to stop the toll.',
 heart:'The exposed core cannot be interrupted. Move off the mark or shelter in steam.'
};
for(const id of ['glassfen',...campaignIds]){
 const board=id==='glassfen'?null:campaignBoard(id);
 const rules=!board?fen:board.boss?bossRules(board):roadRules(board);
 const s=rules.start(),patrol=s.units.filter(u=>u.side==='enemy');
 if(board?.boss){
  const parts=patrol.map(({id:part,name,hp,at})=>{
   const note=id==='thresh'&&part==='halo'?'Freeze H5 to jam the fan or move clear of the diagonals.':advice[part];
   return {name,hp,tactic:at+' · '+note};
  });
  giants[id]={lore:journal.giants[id].lore,parts,
   tactic:'Destroy all three outer parts to expose the '+(id==='bell'?'Heart':'Drive')+'. Pin, Bash and Frost can interrupt a winding limb.'};
  continue;
 }
 for(const {id:role,name,hp,at,range} of patrol){
  const key=id+'-'+role,warning=s.intents.find(i=>i.actor===role);
  const note=warning?.description||'Keep behind shelter or steam to break the archer’s line of sight.';
  enemies[key]={name,hp,lore:journal.enemies[key].lore,tactic:'Starts at '+at+' · Range '+range+'. '+note};
 }
}
