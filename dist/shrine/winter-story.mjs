import {winterStory,winterContracts,winterNames,contractKey,isContract} from './winter-index.mjs';

// The same location, order and outcome are used by the atlas, tactical guide,
// save slots and dialogue. A contract has no place in the main route.
const scene=(id,location,brief,tip,success,opening,closing)=>({
 id,title:winterNames[id],location,brief,tip,success,act:2,contract:isContract(id),
 opening:opening.map(([speaker,line])=>({speaker,line})),
 closing:closing.map(([speaker,line])=>({speaker,line}))
});
export const northernChapters=[
 scene('scales','The north road','Protect the grain stores for five rounds or rout the patrol.',
 'The levy can carry grain off E7 and K7. Stand between a raider and the sacks. Draw the pikes away or push the thieves off the stores before ending your turn.',
 'The bakers open the storehouses to the crowd.',[
 ['Mara','Two families, one field. You both brought a deed?'],
 ['Sera','I watched the ink answer on both of them. One says fallow for three generations. The other says six harvests.'],
 ['Ana','That man’s cut the sack. The soldiers are lowering their pikes.'],
 ['Mara','Keep those doors open. Nobody with a loaf in their hands is an enemy.']
 ],[
 ['Ana','Wait. See that red crown stitched into the seam? I used to unpick it with a needle.'],
 ['Mara','At the hospital?'],
 ['Ana','Three winters running. The palace called it a gift.']
 ]),
 scene('furrow','The flood meadows','Open an irrigation wheel and inspect the sixth crop.',
 'Open C5 or N5 to arrest the fire. Use the terrace stairs and then inspect H2. Do not spend your action before reaching a wheel.',
 'The field marks match the hospital flour.',[
 ['Sera','The old survey has us standing in six feet of floodwater.'],
 ['Mara','Then whose footprints are those between the rows?'],
 ['Ivo','The levy. They’ve brought oil.']
 ],[
 ['Mara','Six cuts on the measuring post. One every year since I left.'],
 ['Ana','My patients ate this. Half the capital did.']
 ]),
 scene('orchard','The persimmon groves','Defeat the keeper and take the royal seal.',
 'Mind the dark pools under the trees. Take the seal at L2 after the keeper falls. Other enemies need not be defeated.',
 'The seal carries the mark of the queen’s household.',[
 ['Ivo','The birds won’t touch that fruit.'],
 ['Mara','Neither will the children. The keeper put the queen’s seal on every gate.']
 ],[
 ['Sera','Candle Row paid its rent to this orchard. The orchard paid the granary.'],
 ['Mara','Show me the river it stands on.']
 ]),
 scene('weir','The old channel','Cross the thinning ice and close the sluice at N2.',
 'The marked ice is about to break. Frost renews a crossing. Keep an escape route to a dry bank and save an action to close the sluice.',
 'The sluice falls silent. The river’s course is visible again.',[
 ['Mara','There. A fishing ring in the wall.'],
 ['Sera','That wall is the granary foundation.'],
 ['Mara','They built it straight across the riverbed.']
 ],[
 ['Tovin','My grandfather tied his boat here. See the groove in the stone?'],
 ['Mara','The water still wants to go home.']
 ]),
 scene('mill','The vermilion rapids','Stop the mill at D2 and rout its guards.',
 'Pull the brake to stop the boiling spray. The patrol moves before the spray strikes. Ice will shield anyone caught in the marked lanes.',
 'The mill stops. A dispatch comes loose from the gears.',[
 ['Sera','All the accounts went through the mill at dusk. They put the waste paper into the flour sacks.'],
 ['Mara','Stop the wheel. I can see a red seal in the teeth.']
 ],[
 ['Sera','A letter from Vesna. She let Dask sow the flood ring in the famine year.'],
 ['Mara','I know her hand. Where is the rest?']
 ]),
 scene('letter','The paymaster’s garden','Recover both dispatches from the court.',
 'Collect the papers at C3 and M3 in either order. The high galleries give archers a longer shot. Steam can screen the exposed crossings.',
 'The order and the eighteen rent payments are together again.',[
 ['Sera','They filed the orders by date and the rents by street. We’ll need both cabinets.'],
 ['Mara','One page for the water. Another for the people in its way.']
 ],[
 ['Sera','Vesna signed on the promise that every family had been moved.'],
 ['Mara','Eighteen rent payments. In the very same dispatch.'],
 ['Sera','Look at the thumbprint of flour where her secretary turned the page.']
 ]),
 scene('rope','The western bell posts','Bring down the toll archer and take the pay record.',
 'Steam cuts the archer’s sight line. The hanging bridges stay above the flood. Reach L2 with an action left after the archer falls.',
 'Ivo folds the last entry into his coat.',[
 ['Ivo','Give me the high bridge. I know where they shoot from.'],
 ['Mara','You’ve been quiet since the garden.'],
 ['Ivo','I’ve been counting the bells.']
 ],[
 ['Sera','Two days after Candle Row, Dask asked for three villages. Your mother went to revoke his key.'],
 ['Mara','And the potters?'],
 ['Sera','A human-sized mould that afternoon. The physician signed her death certificate the next day.']
 ]),
 scene('thresh','The imperial granary','Break the Sickle, Furnace and Fan, then shatter the Drive.',
 'Parry the Sickle or leave its row. Freeze a tile beneath your feet against Chaff Fire. Watch stairs shelter you from the Fan. The Last Measure doubles its rays when the Drive is wounded.',
 'The old channel runs beneath the granary again.',[
 ['Ivo','Mara. There’s an entry you haven’t read.'],
 ['Mara','Hold it for me. The threshing floor is turning.'],
 ['Sera','That machine runs on the old channel. Break the three tools and you can reach the drive.']
 ],[
 ['Ivo','The toll archer who cut the warning rope on Candle Row. That was my pay.'],
 ['Mara','A splinter of the bell went through my cheek.'],
 ['Ivo','I could hit a rope in the dark. I was very proud of that.'],
 ['Mara','I’ll take the watch alone tonight.'],
 ['Ivo','You brought me a pen.'],
 ['Mara','Sign under the entry. Leave room for my name.']
 ]),
 scene('honey','The almond terraces','Save two hives before turn nine.',
 'Reach any two of G2, C5 and M6 and spend an action to secure each hive. You need not clear the orchard.',
 'Two winter colonies reach Loafbridge.',[
 ['Borin','A hive weighs more in winter. Every bee in there is keeping the others warm.'],
 ['Mara','We can carry two. Which ones?'],
 ['Borin','Knock on the side. Take the ones that answer.']
 ],[
 ['Borin','My father paid me in honey for the first latch I made.'],
 ['Mara','Will that cover our bill?'],
 ['Borin','It was a very good latch.']
 ]),
 scene('saltroad','The white steppe','Keep the flour cart moving to the far post.',
 'Stay within three tiles of the cart. It moves two tiles each round until blocked. Clear the next stretch before its third stop.',
 'The cart delivers flour to the waiting bakers.',[
 ['Zora','Those flags are mine. The driver took the short road and left the safe one.'],
 ['Mara','Get him moving. We’ll walk alongside.']
 ],[
 ['Zora','Six bakers waiting at the gate. I thought we’d be late.'],
 ['Mara','They’ve kept the ovens lit.']
 ]),
 scene('gorge','The cypress ravine','Light both signal fires before the first goes dark.',
 'Light one fire at D4 or L4 and cross to the other within five turns. Plan your return route before spending the first match.',
 'Two beacons answer across the ravine.',[
 ['Tovin','When the two fires burn together, the last boat can come in.'],
 ['Mara','How long will one burn on its own?'],
 ['Tovin','Five turns of the watch, if the wind is kind.']
 ],[
 ['Ivo','You can see them from the river. Both of them.'],
 ['Mara','Stay here with me until the boat comes in.']
 ])
];
export const winterRoute=winterStory.map(id=>northernChapters.find(c=>c.id===id));
export const contracts=winterContracts.map(id=>northernChapters.find(c=>c.id===id));
export const northernById=id=>northernChapters.find(c=>c.id===id);
export function openWinter(id,cleared){
 if(isContract(id))return cleared.includes('bell')&&cleared.includes(contractKey[id]);
 const i=winterStory.indexOf(id);
 return i>=0&&cleared.includes('bell')&&winterStory.slice(0,i).every(k=>cleared.includes(k));
}
export function exploredWinter(cleared){
 const seen=['town'];
 for(const id of winterStory){
  seen.push(id);
  if(!cleared.includes(id))break;
 }
 return seen;
}
export const nextWinter=cleared=>winterStory.find(id=>!cleared.includes(id))||'thresh';
