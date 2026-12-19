// Mara's field notes are written after each victory. The atlas can expose
// the district, the objective and the opening before a first visit.
const dialogue=lines=>lines.map(([speaker,line])=>({speaker,line}));
const chapter=(id,title,location,brief,tip,opening,closing,note,requires='')=>({
 id,title,location,brief,tip,act:3,contract:Boolean(requires),requires,
 opening:dialogue(opening),closing:dialogue(closing),note
});

export const story=[
 chapter('feast','The Feast of Rain','Goldsmiths’ Square',
  'Open both gates before the square floods.',
  'The gilders leave by B4 and the founders by L4. Open both gates by the end of round seven.',[
   ['Sima','He’s painting your portrait. I get a loaf for sitting for the ears.'],
   ['Mara','Mine sticks out on this side.'],
   ['Sima','Sit still, then. We’ll go halves.'],
   ['Sera','Mara. The crowd’s up to the fountain and the guard just chained both gates.']
  ],[
   ['Sima','I’m keeping the heel. It’s the best bit.'],
   ['Sera','See those people climbing the council steps? One for every house on Candle Row.'],
   ['Mara','How did you find them all?'],
   ['Sera','I read the first name in the square. They found me.']
  ],
  'Sima tore the loaf lengthwise. Both pieces had a heel. The painter left a little square of bare wood where my ear should go.'),

 chapter('witness','Eighteen Answers','Council Steps',
  'Hold the lectern for three rounds while Sera reads the rents.',
  'Keep a hero at the ledger on G4. Each round adds six names. If you lose the steps, the count stands.',[
   ['Sera','Six names to a page. Give me time to read three pages.'],
   ['Ivo','When you get to the warning rope, I’d like to read that bit myself.'],
   ['Mara','Stand beside me. My signature’s just under yours.']
  ],[
   ['Sera','Eighteen, Candle Row. Who answers for the apprentices?'],
   ['Mara','I do. I lived there.'],
   ['Councillor','Eighteen houses answered. Oran Dask will surrender his keys.'],
   ['Marko','He’s laid them on the table. His soldiers are still on Granary Bridge.']
  ],
  'The woman from number four answered twice. Once in her own voice, once in a fine imitation of her father calling down the stairs for his boots.'),

 chapter('dye','Indigo Tide','The Indigo Banks',
  'Seal all three vats before the dyes reach the drinking water.',
  'Close C3, G6 and L4 before the fumes spread. Aim Frost directly at a vat to seal it from afar.',[
   ['Tovin','The dye house is halfway up the hill. How’s the blue getting into my boat?'],
   ['Sela','Through the drains. The river’s pushing the wrong way.'],
   ['Mara','The cisterns feed the hospital. Close every vat on this bank.']
  ],[
   ['Sela','Give me that white thread.'],
   ['Mara','Still blue?'],
   ['Sela','Clean. And stiff with frost. Feel it.'],
   ['Mara','That’s meltwater. We need to get below the city.']
  ],
  'Madder, indigo and weld. I used to know the dyers by the colour of their hands. Today they all had the same blue wrists.'),

 chapter('cistern','The Covered Wells','The Cisterns',
  'Turn both valves, then open the great outlet.',
  'B5 and L5 each send a surge along row 5. Foes lose 6 HP and allies gain 1 Focus. Then open G3.',[
   ['Marko','Seven teeth on that wheel. What happens at the seventh?'],
   ['Mara','The spillway opens. Each quarter turn rings a bell. One answering note from the ward below will stop it.'],
   ['Marko','And if they keep quiet?'],
   ['Mara','Then they’ve agreed. I wrote that part.']
  ],[
   ['Mara','I was sixteen. I watched a mill burn while the gatekeeper looked for the boy who rang the answering bell.'],
   ['Marko','Did they find him?'],
   ['Mara','He’d carried his little sister out by the back door. He was halfway home.']
  ],
  'I counted the minutes it took the mill to burn. I could still tell you to the second. I never measured how long it took that boy to get home.'),

 chapter('glass','The Winter Garden','Royal Glasshouses',
  'Turn both mirrors and break the seal on the ice gate.',
  'C4 and L5 reflect 8 damage to the nearest foe, or 12 on ice. Steam blocks light. Break the seal at H2.',[
   ['Sela','Somebody’s been turning the sun on the ice gate.'],
   ['Mara','The gardener. There’s a warning flag under the glass.'],
   ['Sela','He could see the dam from here. Help me with the mirrors.']
  ],[
   ['Sela','There goes the ice dam.'],
   ['Mara','How long to the hospital?'],
   ['Sela','Look at the river steps. Count the ones you can still see.'],
   ['Mara','Five. Four.']
  ],
  'I heard the ice go through the orange trees. For the length of a breath the whole garden smelled of peel.'),

 chapter('hospice','The White Sheet','River Hospital',
  'Raise rescue sheets at two of the three ward windows.',
  'B5 restores 6 HP, G2 grants 2 Focus and M3 wards the party. Signal two boats by the end of round seven.',[
   ['Lida','The boatmen count white sheets. One boat for every window.'],
   ['Ana','I need two boats. We’ve got dresses, table linen and one clean sheet.'],
   ['Mara','Where are your scissors?']
  ],[
   ['Ana','Two boats alongside. I’ve two more patients who can walk if somebody takes an arm.'],
   ['Councillor','The royal bell is broken. Only a living sovereign can set the spillway. The council offers you the crown for one hour.'],
   ['Mara','Where can we put the first surge?'],
   ['Councillor','The empty chalk quarry under the hunting park. The speaking clay is in the chapel.'],
   ['Mara','Start the hour. Ana, send those two with me.']
  ],
  'The crown was still warm from the goldsmith’s hands. He asked if it pinched. I said it did and he bent it across his knee.'),

 chapter('lastkey','The Last Key','Granary Bridge',
  'Turn both winches and escort both patients to the chapel.',
  'Turn D6 and M7 to block both charge lanes. Stay within three tiles of each patient so they walk to B3. You have eight rounds.',[
   ['Veyra','No one crosses the bridge.'],
   ['Mara','The water’s reached the beds.'],
   ['Veyra','My orders are to hold the grain road. Get those two off the stones.'],
   ['Marko','The winches lift the chains. One chain across each lane of her charge.'],
   ['Mara','We only need the road to the chapel. Stay beside the patients.']
  ],[
   ['Veyra','I yield. Take my lance. I’ll need both hands to get him up the chapel steps.'],
   ['Mara','Surveyor. Who lives in the chalk basin?'],
   ['Surveyor','No one, Majesty. Here’s the map.'],
   ['Mara','Ask the palace for a second survey.'],
   ['Sera','They sent a different man with a copy of the same map.'],
   ['Lida','Ana’s on the roof. That’s her sheet. All the red on it is blood.'],
   ['Mara','Bring me the clay.'],
   ['Mara','Open the chalk basin.'],
   ['Sela','Mara. Look under the white cliffs.'],
   ['Mara','A whole street. They’re lighting their windows in broad daylight.']
  ],
  'I put a wet finger on the clay to rub out the words. It blistered. Somewhere under the hill the wheel has started to turn.')
];

// Optional commissions at the Rain Barrel. These never sit between two
// chapters of the main road, even when completed in the middle of the act.
export const contracts=[
 chapter('courier','The Last Delivery','Rooftop Dovecotes',
  'Carry the sealed packet from the west post to the east post.',
  'Take the packet at B3. Pass it up to five squares between heroes to reach K3 before the roof gives way.',[
   ['Lida','The hospital has a packet for the council. Every pigeon they send comes straight back.'],
   ['Mara','Let me see the address.'],
   ['Lida','East dovecote. You can see it from here. Mind the loose tiles.']
  ],[
   ['Lida','They’re reading the names of the injured. That man’s been waiting three days to hear his son’s.'],
   ['Mara','I found out why the pigeons kept coming back.'],
   ['Lida','Oh. You’ve got a little one in your sleeve.']
  ],
  'Lida showed me how to warm a pigeon in your palms. Leave a space the size of a pea for the beak.','feast'),

 chapter('salvage','The Salvage Bell','Flooded Shipyard',
  'Hoist two of the three loads before the shipyard goes under.',
  'You have seven rounds. The bell at B6 and oak chest at K5 are close. The ship’s papers at E2 pay 12 extra silver on victory.',[
   ['Marko','Hear that bell? It’s six feet under. The tide knocks it against the keel.'],
   ['Mara','How many lifts can we get out of the crane?'],
   ['Marko','Two if you’re quick. You choose. I’ll take the strain.']
  ],[
   ['Marko','That’s the last of the rope.'],
   ['Mara','Give the salvage crew my share.'],
   ['Marko','You just did. You’re standing on the deck of their new boat.']
  ],
  'The shipwrights wrote the date inside the keel before they laid the first plank. They’ve left a space for the day she floats.','dye'),

 chapter('toll','The Penny Gate','Canal Customs House',
  'Defeat or disarm the toll captain, then open the canal gate.',
  'Break or steal his shield, then steal his sword to unlock K4. He still fights with 3 less power. Send a hero to the brass mechanism.',[
   ['Sera','A penny a head to leave the ward. Look at the queue.'],
   ['Tovin','I’ve paid for every last one. Now he wants the weight of the boat in copper.'],
   ['Mara','You take the tiller. We’ll get the captain away from that gate.']
  ],[
   ['Sera','I have the toll book. Who paid for this crossing?'],
   ['Tovin','Put down Little Hen.'],
   ['Sera','That’s a shield.'],
   ['Tovin','That’s a ferry. Ask Mara. She used to take the fares.']
  ],
  'I found a penny tucked under the rim of Little Hen. Six years away and Tovin still remembers where I kept the float.','glass')
];
export const chapters=[...story,...contracts];

// A saved contract keeps the terms it had when the party took the job.
export function battleBrief(chapter,s){
 if(s.contracts!==1)return chapter;
 if(chapter.id==='toll')return {
  brief:'Defeat the toll captain and open the canal gate.',
  tip:'The captain holds the gate. Defeat him, then send a hero to the brass mechanism at K4.'
 };
 if(chapter.id==='salvage')return {
  brief:chapter.brief,tip:'You have seven rounds. The bell lies at B6, the ship’s papers at E2 and the oak chest at K5.'
 };
 return chapter;
}
