// Everything that lives under the river. None of these creatures, bosses or
// attacks appear above ground.
export const themes=[
 {id:'crypt',name:'The Drowned Crypt',element:'ice',fronts:'CRCCRC',hazard:'Falling masonry',
  adjectives:['Weeping','Silted','Sunken','Unlit','Patient','Salt','Listening'],
  nouns:['Ossuary','Stair','Cistern','Nave','Vestry','Tombs','Landing']},
 {id:'foundry',name:'The Ember Foundry',element:'fire',fronts:'CHCCHC',hazard:'Furnace vents',
  adjectives:['Roaring','Slag','Red','Cracked','Tireless','Soot','Molten'],
  nouns:['Crucible','Gantry','Bellows','Casting Floor','Forge','Coal Hall','Chimney']},
 {id:'court',name:'The Hollow Court',element:'storm',fronts:'CTCNC',hazard:'Falling stars',
  adjectives:['Crownless','Mirrored','Silent','Starless','Gilded','Empty','Forgotten'],
  nouns:['Gallery','Throne Walk','Antechamber','Observatory','Tribunal','Treasury','Colonnade']}
];
export const themeOf=floor=>themes[Math.min(2,Math.floor((floor-1)/5))];
export const bossFloors=[5,10,15],lastFloor=15;

// body picks the figure, technique its footprint and its brushwork.
// hunts: goes for the weakest hero. close: counts as a blow at arm's length.
const foe=(depth,name,body,technique,element,max,power,range,move,tactic,traits={})=>
 ({depth,name,body,technique,element,max,power,range,move,tactic,...traits});
export const creatures=[
 foe(0,'Bone Ploughman','ploughman','Furrow','earth',22,8,2,3,'The plough cuts a lane past its target. Step sideways out of the line.',{close:true}),
 foe(0,'Candle Hound','candleHound','Waxfire','fire',17,7,1,5,'It hunts whoever is weakest and leaves the square burning. Move off the fire.',{hunts:true,close:true}),
 foe(0,'Tear Glass','tearGlass','Weeping ray','ice',17,7,5,2,'Its light falls down a whole column. One step left or right is safe.'),
 foe(0,'Grave Heron','graveHeron','Cold rain','ice',18,6,5,3,'Hail lands on the diagonals of its target. Stand directly beside the marked square.'),
 foe(0,'Rope Penitent','ropePenitent','Noose','earth',21,7,3,3,'The rope drags you toward the dark. Guard to hold your ground.',{pulls:true,close:true}),
 foe(0,'Drowned Bell','drownedBell','Toll','storm',18,6,2,3,'It strikes every square within 2 of itself. Back away before it rings.'),

 foe(1,'Anvil Beetle','anvilBeetle','Anvil run','fire',28,9,4,4,'It charges its target and shakes every square around it. Leave the lane and the landing.',{close:true}),
 foe(1,'Bellows Golem','bellowsGolem','Slag pour','fire',30,8,3,2,'Molten slag stays on the floor for two rounds. Frost will put it out.'),
 foe(1,'Crucible Eye','crucibleEye','Ember ring','fire',22,8,6,2,'Sparks land on its target and in a ring 2 squares out. The squares beside the target are safe.'),
 foe(1,'Wire Dancer','wireDancer','Pirouette','storm',22,8,3,4,'She spins along her own row and column. Stand on a diagonal from her.'),
 foe(1,'Tithe Taker','titheTaker','Tithe','earth',25,8,2,4,'It heals by the damage it deals. Guard and it goes hungry.',{close:true}),
 foe(1,'Soot Wraith','sootWraith','Black flue','storm',22,8,5,4,'Soot falls on its target and a knight’s move away from it. Stay right beside the marked square.'),

 foe(2,'Crownless Knight','crownlessKnight','Reaping line','storm',32,10,4,3,'His sweep takes a whole row, wall to wall. Move forward or back.'),
 foe(2,'Winter Rook','winterRook','White road','ice',34,10,4,4,'It slides through its target to the far wall. Get off the line. Fire cracks its stone.',{close:true}),
 foe(2,'Choir of Teeth','choirOfTeeth','Last hymn','earth',26,9,1,5,'It hunts the weakest hero, bites every square around them and heals. Shelter the wounded.',{hunts:true,close:true}),
 foe(2,'Star Reader','starReader','Constellation','storm',26,10,7,2,'Falling stars land on alternate squares. Read the pattern and step between them.'),
 foe(2,'Hollow Usher','hollowUsher','Grave song','earth',26,9,3,3,'He mends and wards the other creatures. Stop him first.'),
 foe(2,'Glass Leviathan','glassLeviathan','Undertow','ice',30,9,3,4,'The wave runs 2 squares along the row and column of its target. Step to a diagonal.')
];

// One in each fight, more often the deeper you go.
export const affixes=[
 {id:'ironbound',name:'Ironbound',note:'Half again as much health.'},
 {id:'frenzied',name:'Frenzied',note:'Moves farther and hits harder.'},
 {id:'warded',name:'Warded',note:'A ward blocks the first hit and returns on every even round.'},
 {id:'thirsting',name:'Thirsting',note:'Heals by the damage it deals.'},
 {id:'volatile',name:'Volatile',note:'Bursts into flame when it falls. Finish it from range.'}
];

export const bosses={
 5:{id:'othrak',name:'Othrak, the Tomb Warden',rig:'quarry',body:'othrak',element:'earth',hp:190,power:18,limit:22,
  part:'grave hand',partHP:46,partPower:14,blow:'Gravefall',attack:'Burial',tone:'6fe0c0',
  objective:'Break both grave hands, then strike Othrak.',
  tip:'Open graves raise the dead every third round. Seal a grave to stop it and crack the hand above it. Once both hands are broken, stand on the high step to reach him.'},
 10:{id:'cindermane',name:'Cindermane, the Furnace Lion',rig:'rimeway',body:'cindermane',element:'fire',hp:250,power:20,limit:24,
  part:'burning paw',partHP:52,partPower:15,blow:'Firebrand',attack:'Wildfire',tone:'ffb347',
  objective:'Quench the mane at all three cold fonts, then strike Cindermane.',
  tip:'His mane burns until all three fonts are opened. Each font puts out nearby fires and heals the party. Breaking a paw ends its attacks. At half health both paws catch fire again.'},
 15:{id:'hollow',name:'The Hollow King',rig:'stormlift',element:'storm',hp:170,power:20,limit:38,
  part:'storm coil',partHP:50,partPower:16,blow:'Chain of office',attack:'Royal tempest',tone:'e7c6ff',
  objective:'Defeat all three forms of the Hollow King.',
  tip:'He wears three shapes, each with its own health. Ground the pillars in the order carved on the wall. Break both scythes of the second shape and stay away from its bite. The third shape can be struck at once.',
  forms:[
   {name:'The Storm Shroud',rig:'stormlift',body:'shroud',hp:170,power:20,element:'storm',attack:'Royal tempest'},
   {name:'The Crawling Throne',rig:'daybreak',body:'throne',hp:210,power:21,element:'earth',attack:'Devour',part:'reaping scythe',partHP:54,partPower:17,blow:'Reaping arc'},
   {name:'The King Unbound',rig:'daybreak',body:'king',hp:260,power:22,element:'fire',attack:'Last decree',part:'royal hand',partHP:44,partPower:17,blow:'Royal verdict'}
  ]}
};
export const courtiers=[
 foe(0,'Risen Sexton','sexton','Last spadeful','earth',16,7,2,3,'He strikes 3 squares side by side. Seal the graves to keep the others down.',{close:true}),
 foe(0,'Crawling Hand','crawlingHand','Grasp','ice',14,7,1,5,'It climbed out of an open grave and hunts the weakest hero.',{hunts:true,close:true}),
 foe(2,'Royal Guard','royalGuard','Sun halberd','storm',24,9,4,3,'The last guard of the Hollow King. His halberd falls down 5 squares of one column.'),
 foe(2,'Royal Herald','royalHerald','Fanfare','earth',22,8,3,4,'The last herald of the Hollow King. The horns blast a widening cone and heal it.')
];

export const boons=[
 {id:'marrow',name:'Marrow Bread',mark:'health',text:'Every hero gains 5 maximum HP.'},
 {id:'whetstone',name:'Black Whetstone',mark:'strike',text:'Every hero gains 1 power on basic attacks.'},
 {id:'cistern',name:'Cup of Still Water',mark:'magic',text:'Every hero begins each battle with full Focus.'},
 {id:'flask',name:'Two Sealed Flasks',mark:'tonic',text:'Add 2 Tonics to the bag.'},
 {id:'psalm',name:'Warding Psalm',mark:'guard',text:'Every hero begins each battle warded against one hit.'},
 {id:'boots',name:'Ferryman’s Boots',mark:'boot',text:'Every hero gains 1 Move.'},
 {id:'ember',name:'Banked Ember',mark:'sun',text:'Recover 10% more HP after every victory.'},
 {id:'echo',name:'Returning Echo',mark:'summon',text:'All used summons are ready again.'},
 {id:'lamp',name:'Second Lamp',mark:'lantern',text:'Gain one more chance to retry a lost battle.'},
 {id:'rest',name:'Rest by the Fire',mark:'home',text:'Restore 60% HP to every hero now.'}
];
export const boon=id=>boons.find(b=>b.id===id);
export const stacks={marrow:4,whetstone:3,cistern:1,psalm:1,boots:2,ember:2};
