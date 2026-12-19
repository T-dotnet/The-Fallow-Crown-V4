// The atlas can show every title and brief before a battle is unlocked.
// Each reveal belongs to a scene, with the last exchange reserved for a win.
const says=(speaker,line)=>({speaker,line});

export const acts=[
  {
    id:1,title:'The Flood Ledger',
    epigraph:'The dead queen gave an order this morning.',
    summary:'Six years after the flood, Mara Venn comes home from exile. Someone has put out the beacon at Glassfen.'
  },
  {
    id:2,title:'The Price of Bread',
    epigraph:'A loaf on every sill. A nail in every door.',
    summary:'The river carries the company north to the granaries. At the winter scales, two families arrive to claim the same field.'
  },
  {
    id:3,title:'A Queen for an Hour',
    epigraph:'When the bells agree, the gates obey.',
    summary:'The capital opens its doors for the Feast of Rain. In the goldsmiths’ quarter, a girl sits for the portrait of a queen.'
  },
  {
    id:4,title:'The Uncounted Ward',
    epigraph:'What did you call this place before we drew the map?',
    summary:'Under the white cliffs, a whole street lights its windows at noon. Its people have waited six years for a hearing.'
  },
  {
    id:5,title:'The Fallow Crown',
    epigraph:'Leave a little ground for the river.',
    summary:'Snowmelt reaches the valley in a single night. From the palace steps, Mara can see the lights of every house downstream.'
  }
];

export const chapters=[
  {
    id:'glassfen',title:'Glassfen',location:'The eastern shrine',
    brief:'Cross the flooded shrine and light the amber beacon at K6.',
    opening:[
      says('Fen Warden','By order of the Queen, the east light stays dark.'),
      says('Mara','My mother has been dead six years.'),
      says('Fen Warden','I know. I heard her give the order this morning.')
    ],
    closing:[
      says('Tovin','We saw your light from Reedmarket. Welcome home, Mara.'),
      says('Mara','Who brought the order to put it out?'),
      says('Tovin','A Crown patrol. You can catch them at Alder Ford.')
    ]
  },
  {
    id:'ford',title:'Alder Ford',location:'The toll shallows',
    brief:'Defeat the Crown patrol and recover the sealed orders.',
    opening:[
      says('Captain','Keep the packet dry. Burn it if Venn gets close.'),
      says('Mara','That’s my seal on the cord.'),
      says('Captain','Then you know what happens when we lift the gates.')
    ],
    closing:[
      says('Mara','My spillway. My signature. Who moved the flood line?'),
      says('Sera','Someone with a very steady hand. Three villages are inside it.'),
      says('Mara','Get word to the ferries. The ledger can wait.')
    ]
  },
  {
    id:'ferry',title:'Three Lanterns',location:'The low ferry',
    brief:'Light the third lantern before turn 9 to call the rescue boats.',
    opening:[
      says('Tovin','Two lights on the bank. We need the third to see the channel.'),
      says('Mara','How long can you hold the boats here?'),
      says('Tovin','At the ninth bell the jetty goes under. Sooner would be lovely.')
    ],
    closing:[
      says('Tovin','All aboard. One girl made me bring her front door.'),
      says('Mara','The whole door?'),
      says('Tovin','It’s got her brother’s height cut into it.')
    ]
  },
  {
    id:'archive',title:'The Salt Archive',location:'The tide vaults',
    brief:'Take the flood ledger from the plinth and return to the entrance.',
    opening:[
      says('Sera','They burned the ferry records while we were out.'),
      says('Mara','You said there was a second book.'),
      says('Sera','On the salt plinth. Bring it back here. I’ll dry the pages.')
    ],
    closing:[
      says('Sera','Candle Row. Eighteen houses paying rent.'),
      says('Mara','I lived there. Why did the Crown list it as fallow ground?'),
      says('Sera','Look at the blue glaze on the seal. Only one kiln fires that blue.')
    ]
  },
  {
    id:'kiln',title:'The Kiln Steps',location:'The enamel works',
    brief:'Climb the terraces and break both fire seals.',
    opening:[
      says('Potter','We bake the last words spoken over the clay into every seal.'),
      says('Mara','Can you get them out again?'),
      says('Potter','Break both seals. Mind your hands.')
    ],
    closing:[
      says('First seal','Strike the houses from the count.'),
      says('Second seal','Keep collecting the rent.'),
      says('Mara','Oran Dask. My old tutor. I gave him a key to Lantern Gate.')
    ]
  },
  {
    id:'gate',title:'Lantern Gate',location:'The high sluice',
    brief:'Hold the high sluice for two consecutive rounds.',
    opening:[
      says('Gatekeeper','The basilica steps are under twelve feet of water.'),
      says('Mara','Two turns of the high wheel will drain them.'),
      says('Gatekeeper','Mind the recoil. Let go once and it winds right back.')
    ],
    closing:[
      says('The bell','Take your thumb out of your fist, Mara.'),
      says('Mara','What did you say?'),
      says('The bell','You’ll break it if you fall.')
    ]
  },
  {
    id:'bell',title:'The Drowned Bell',location:'The royal basilica',
    brief:'Break the Stone Fist, Censer and Bell Halo. Strike the Exposed Heart.',
    opening:[
      says('Mara','Mother. Can you open your hand?'),
      says('Vesna','He’s put me in the bell, love. Every time I speak, it strikes.'),
      says('Vesna','Break the three seals. When the heart opens, be quick.')
    ],
    closing:[
      says('Vesna','Dask drew the line. I gave him Candle Row.'),
      says('Mara','But you tried to stop him.'),
      says('Vesna','The second time, love.')
    ]
  }
];

export const town={
  name:'Reedmarket',tavern:'The Dry Boot',market:'Ferry Exchange',
  description:'Trade on the floating decks of the Ferry Exchange. Follow the smell of onion bread to The Dry Boot to hire a crew.'
};

// Keep these IDs independent of names. A contact can appear in the story
// before the player hires them to fight in the field.
export const companions=[
  {
    id:'archer',name:'Ivo Ash',title:'Ranger',
    bio:'A toll archer who used to pin eviction notices to doors from the far bank. He keeps a list of the addresses.',
    oath:'Show me the windows with people behind them. I’ll mind my aim.'
  },
  {
    id:'guard',name:'Tovin Reed',title:'Ferryman',
    bio:'Reedmarket’s ferryman cut his shield from the hull of his first boat. You can still read her name on the back.',
    oath:'I count heads at both banks. Everyone who leaves with me comes home.'
  },
  {
    id:'healer',name:'Ana Vale',title:'Field Surgeon',
    bio:'The surgeon who stitched Mara’s cheek charged her one copper. The bill is six years overdue.',
    oath:'I’ll patch up anyone who puts a weapon down. Even the one who did this to you.'
  },
  {
    id:'mage',name:'Sela Rill',title:'Tidecaller',
    bio:'Sela learned to call frost by keeping a fish stall cold. These days she can hear a flood through the soles of her boots.',
    oath:'If I tell you to get out of the water, lift both feet.'
  }
];
