// The routes are staged on the playable islands. Numbered lines come from
// each chapter. World points pick out the small details between tile centres.
// The broad ensemble shots keep more of their width on portrait screens.

// The travelling icon on the Warden's shield is a copy of the shrine mosaic.
const vesna=[2.6,3.35,-3.95];
const glassfen={
 title:'No Farther',
 cast:{mara:['A6',1.57],mire:['I6',-1.54]},
 shots:[
  {duration:4.9,line:['Boatman','No farther, Mara. Feel for the planks with the pole.'],
   from:['mara',.43,3.76,.36,.175,-.18],to:[[-.794,1.31,1.65],0,11.081,-.38,.233],
   act:{mara:['walk','B6']},cue:'wade',fit:.852},
  {duration:4.45,line:0,from:['mire',.87,3.52,-.91,.145,.16],to:['mire',1.19,1.88,-1.293,.052,.09],act:{mire:'warn'},cue:'guard'},
  {duration:3.58,line:1,from:['mara',1.06,2.38,.78,.073,-.147],to:['mara',1.226,1.21,1.194,.045,-.084],act:{mara:'watch'}},
  {duration:2.61,from:[vesna,-.21,5.86,-.59,.07],to:[vesna,.081,2.88,-.405,.018],cue:'weather'},
  {duration:4.88,line:2,from:['mire',.943,1.14,-2.047,.07,.174],to:['mire',1.243,1.31,-1.633,.019,.016],act:{mire:'nod'},fit:.679}
 ]
};

// Hold beneath the canopy long enough to recognise the cut of the seal.
const packet=[3.746,2.324,-2.779];
const ford={
 title:'Blue on the Cord',
 cast:{mara:['B6',1.93],mire:['H4',-1.19],extra:['C3',2.45],thorn:['H6',-1.53]},
 shots:[
  {duration:3.46,from:[[-1.18,1.1,-1.99],0,3.06,-.419,.152],to:[[.108,1.964,-1.298],0,11.05,-.221,.217],cue:'wade'},
  {duration:4.4,line:0,from:['mire',1.23,1.66,-1.177,.104,.041],to:['mire',.989,3.14,-.951,.035,.083],act:{mire:'warn'}},
  {duration:2.56,from:[packet,-.045,1.87,-.123,.266],to:[packet,.005,.814,.192,.486],cue:'plank',clip:.286,fit:.739},
  {duration:3.42,line:1,from:['mara',1.142,1.92,1.58,.197,-.081],to:['mara',1.184,1.37,1.141,.088,-.13],act:{mara:'lower'}},
  {duration:4.66,line:2,from:['mire',1.042,2.71,-.641,.051,.172],to:['mire',1.216,1.54,-1.042,.019,.08],act:{mire:'nod'}},
  {duration:2.84,from:[[-.79,1.25,1.21],0,9.465,.096,.221],to:[[0,.96,1.211],0,11.73,.383,.526],act:{extra:'draw',mara:'guard'},cue:'guard',fit:.866}
 ]
};

const redSister=[-2.462,.91,-4.091],thirdLight=[-4.741,2.627,-2.952];
const ferry={
 title:'Before the Ninth Bell',
 cast:{mara:['J7',-1.65],guard:['H7',1.25]},
 shots:[
  {duration:3.2,from:[redSister,.393,4.14,.28,.089],to:[redSister,.592,8.762,-.093,.204],cue:'wade',fit:.714},
  {duration:5.27,line:0,from:[[3,.981,3],.204,4.61,.086,.102],to:['guard',1.27,2.21,1.211,.148,-.1],act:{guard:'watch'},clip:2.66,fit:.83},
  {duration:4.16,line:['Tovin','There’s a wall under that water. The light marks the gap.'],
   from:[thirdLight,-.52,6.854,.53,.311,-.163],to:[thirdLight,-.049,2.88,.113,.087],cue:'plank'},
  {duration:3.84,line:1,from:['mara',1.18,1.471,-1.113,.049,.067],to:['mara',1.062,2.498,-.638,.14,.132],act:{mara:'turn'}},
  {duration:5.53,line:2,from:['guard',1.244,2.369,.947,.178,-.083],to:['guard',1.318,1.317,1.256,.079,-.027],act:{guard:'nod'},cue:'toll'}
 ]
};

// Only the shelf at the waterline has the little pile of rescued books.
const drownedShelf=[4.335,1.315,-2.681],ledger=[0,2.973,-2.925];
const archive={
 title:'Salt and Ink',
 cast:{mara:['F8',.673],mire:['H3',-.38],extra:['E2',.181]},
 shots:[
  {duration:3.72,from:[[0,2.84,-3.608],.22,5.57,.097,.097],to:[[0,2.092,-2.416],0,12.76,.325,.31],cue:'frost'},
  {duration:4.29,line:0,from:[drownedShelf,.253,3.542,-.661,.164],to:[drownedShelf,-.049,1.89,-.292,.083],clip:.508},
  {duration:3.71,line:1,from:['mara',.943,3.02,-.26,.115,-.137],to:['mara',1.208,1.391,.286,.043,-.063],act:{mara:'nod'}},
  {duration:5.29,line:2,from:[ledger,-.32,3.763,.573,.203],to:[ledger,.028,1.457,-.047,.762],cue:'lantern',fit:.708},
  {duration:3.18,from:['mara',.923,3.761,.796,.224,-.181],to:[[0,1.216,1.989],0,8.682,.209,.442],
   cast:{mara:['F8',3.08]},act:{mara:'watch'},cue:'wade'}
 ]
};

// Two answers from the same workshop. Keep both tablets the same size
// through the cut so the viewer can see that the stands face one another.
const firebox=[0,2.576,-2.681],westSeal=[-3.843,3.203,-2.817],eastSeal=[3.843,3.203,-2.817];
const kiln={
 title:'What the Clay Keeps',
 cast:{mara:['F8',-.897],mire:['C4',.51],thorn:['H5',-.537]},
 shots:[
  {duration:3.42,from:[firebox,-.062,2.16,.306,.057],to:[firebox,.842,7.497,-.153,.069],cue:'burn'},
  {duration:5.28,line:0,from:[westSeal,-.174,3.88,.737,.2,.13],to:[westSeal,.017,1.816,.293,.051,.026],cue:'ember'},
  {duration:3.32,line:1,from:['mara',1.082,2.227,.061,.142,.139],to:['mara',1.18,1.358,-.449,.081,.072],act:{mara:'reach'}},
  {duration:2.31,line:['Potter','Once.'],from:[westSeal,.017,1.816,.293,.051,.026],to:[westSeal,.008,1.398,.184,.063]},
  {duration:3.83,line:2,from:[eastSeal,.008,1.398,-.184,.063],to:[eastSeal,-.099,2.99,-.616,.163,-.086],cue:'burn'},
  {duration:3.39,from:[[0,3.244,-2.558],0,10.719,.038,.09],to:[[0,1.659,.117],0,13.678,-.295,.529],
   cast:{mara:['F8',3.09]},act:{mara:'guard'},cue:'guard',fit:.828}
 ]
};

const highWheel=[0,2.911,-3.778],handle=[0,2.212,-1.68];
const gate={
 title:'Two Turns',
 cast:{mara:['B7',2.352],mire:['E3',-.604],extra:['D1',-.224]},
 shots:[
  {duration:3.26,from:[[-4.318,.34,-.911],0,3.092,-.251,.182],to:[[-4.318,1.538,-2.392],0,5.483,.291,.105],cue:'wade'},
  {duration:4.67,line:0,from:[[-2.132,1.721,-1.433],0,9.288,.53,.288],to:[highWheel,.078,8.993,.09,.157],fit:.681},
  {duration:4.16,line:1,from:['mara',1.2,1.396,1.988,.044,-.061],to:['mara',1.016,2.77,1.477,.116,-.148],act:{mara:'watch'}},
  {duration:2.59,from:[highWheel,0,1.823,.463,.104],to:[highWheel,0,5.761,.052,.045],cue:'plank'},
  {duration:4.61,line:2,from:[handle,.088,2.936,.058,.094],to:[handle,-.035,1.357,-.405,.376],hide:['mire']},
  {duration:2.78,from:['mara',.747,2.149,1.774,.242,-.061],to:['mara',1.187,1.579,1.984,.105,-.054],act:{mara:'guard'},cue:'guard'}
 ]
};

// Each family gets a pan. Only on Sera's account do we pull far enough
// back to see both claims hanging from the same beam.
const fallowPan=[-1.026,2.52,-5.711],harvestPan=[1.026,2.658,-5.711],balance=[0,2.952,-5.74];
const scales={
 title:'The Weight of a Loaf',
 cast:{mara:['H8',-.731],healer:['G8',1.056],mire:['E3',.137]},
 shots:[
  {duration:4.16,line:['First claimant','They pay us in grain to leave that field bare.'],
   from:[fallowPan,.053,1.22,.281,.626],to:[fallowPan,.14,2.005,-.222,.263],cue:'plank',fit:.674},
  {duration:3.23,line:['Second claimant','Our straw’s still on the ground.'],
   from:[harvestPan,.14,2.005,.222,.263],to:[harvestPan,.053,1.36,-.208,.538],fit:.674},
  {duration:4.12,line:0,from:['mara',1.056,2.774,.239,.138,.169],to:['mara',1.184,1.43,-.244,.063,.071],act:{mara:'lower'}},
  {duration:7.52,line:1,from:[balance,-.028,3.825,-.502,.302],to:[balance,.056,8.243,.17,.126],fit:.674},
  {duration:2.24,from:['mire',.403,2.601,.945,.216,.14],to:['mire',1.073,2.634,.488,.067,.067],act:{mire:'guard'},cue:'guard'},
  {duration:4.92,line:2,from:['healer',1.081,1.971,.273,.096,-.131],to:['healer',1.128,1.318,.811,.082,-.034],act:{healer:'warn'}},
  {duration:5.78,line:3,from:['mara',1.219,1.561,2.317,.036,-.104],to:['mara',.857,3.852,1.845,.132,-.208],
   cast:{mara:['H8',2.656],healer:['G8',-2.861]},act:{mara:'guard',healer:'watch'},cue:'guard',fit:.691}
 ]
};

const furrow={
 title:'Six Feet of Water',
 cast:{mara:['H10',2.711],archer:['I10',-2.623],mire:['F4',1.573],extra:['J3',.161]},
 shots:[
  {duration:3.54,from:[[-.383,2.479,-5.661],0,4.21,.331,.164],to:[[1.518,2.081,-4.723],0,11.925,.044,.329],cue:'weather'},
  {duration:4.97,line:0,from:[[-7.084,1.277,-3.213],0,4.97,.335,.194],to:[[-5.008,1.089,-1.207],0,9.491,-.186,.451]},
  {duration:4.33,line:1,from:['mara',1.184,1.44,2.318,.063,-.082],to:['mara',.912,2.755,1.911,.267,-.145],act:{mara:'lower'},clip:1.75},
  {duration:2.57,from:['mire',.177,1.913,.153,.279,-.089],to:['mire',.913,3.196,-.174,.176,-.165],act:{mire:['walk','G4'],extra:'draw'},cue:'enemy-move'},
  {duration:3.64,line:2,from:['archer',1.051,2.622,-1.576,.13,.138],to:['archer',1.145,1.477,-2.066,.077,.068],act:{archer:'draw'},hide:['mara'],cue:'guard'}
 ]
};

// Two persimmons lie within reach on the step in front of the press.
const persimmons=[4,2.063,-4.292],press=[3.715,2.932,-5.956];
const orchard={
 title:'Winter Fruit',
 cast:{mara:['B8',-2.944],archer:['B7',.215],mire:['K4',-1.102]},
 shots:[
  {duration:3.52,from:[[-5.318,2.856,-3.413],0,2.454,.057,.044],to:[[-4.703,2.73,-4.164],0,8.277,.382,.161]},
  {duration:3.53,line:0,from:['archer',1.042,2.708,-.849,.077,-.181],to:['archer',1.158,1.352,-.434,.064,-.096],act:{archer:'watch'},clip:1.75,fit:.623},
  {duration:2.38,from:[persimmons,.035,1.274,.444,.297],to:[persimmons,-.015,1.064,-.043,.467],cue:'plank'},
  {duration:5.84,line:1,from:['mara',1.004,2.998,-2.011,.133,.16],to:['mara',1.221,1.316,-2.433,.048,.077],act:{mara:'lower'},clip:1.75},
  {duration:3.26,from:[press,-.032,1.901,.126,.253],to:[press,.351,5.977,-.233,.137],cue:'guard'}
 ]
};

const cascade=[-.898,2.107,-5.466],mooring=[5.5,1.749,-4.76];
const weir={
 title:'The Mooring Ring',
 cast:{mara:['C8',2.057]},
 shots:[
  {duration:3.65,from:[cascade,1.732,7.923,-.315,.096],to:[cascade,-.491,6.401,.039,.249],cue:'frost'},
  {duration:3.62,line:0,from:['mara',1.009,3.177,1.092,.106,-.152],to:['mara',1.206,1.61,1.584,.037,-.065],act:{mara:'reach'}},
  {duration:2.55,from:[mooring,.024,1.492,-.485,.262],to:[mooring,.014,.842,-.118,.077],cue:'plank'},
  {duration:3.85,line:1,from:[mooring,.114,3.566,.013,.191],to:[[5.531,1.868,-5.797],0,7.728,.439,.172]},
  {duration:4.19,line:2,from:['mara',1.211,1.193,1.718,.052,-.057],to:['mara',1.129,1.946,1.271,.121,-.111],act:{mara:'lower'}},
  {duration:3.23,from:['F8',.146,3.213,.023,.616],to:[[-.426,.752,.483],0,12.227,-.149,.54],cue:'wade'}
 ]
};

// 'dispatch' is a socket on the rotating gear. Follow the paper through
// the arc, even on a seek or if the player has switched off motion.
const millGear=[0,1.761,-5.258];
const mill={
 title:'Waste Paper',
 cast:{mara:['N7',-2.203]},
 shots:[
  {duration:3.57,from:[[-3.974,4.389,-5.554],0,4.168,.557,.135],to:[[-1.331,3.339,-5.473],0,12.997,.155,.237],cue:'weather'},
  {duration:6.93,line:0,from:[[-2.612,1.553,-5.033],0,2.214,-.348,.128],to:[[-1.689,1.928,-5.251],0,6.263,.043,.202],cue:'plank'},
  {duration:2.31,from:[millGear,.073,4.871,.376,.17],to:[millGear,.066,3.061,.144,.082],clip:.803},
  {duration:4.51,line:1,from:['mara',1.146,1.441,-1.891,.105,.061],to:['mara',.995,2.856,-1.318,.062,.157],act:{mara:'warn'},cue:'guard'},
  {duration:3.37,from:[millGear,0,3.431,-.186,.096],to:['dispatch',.008,1.047,.082,.043],cue:'plank'}
 ]
};

// Repeat the cut from the pigeonholes on the two coloured packets. The
// rent book and order are identical down to the little flour print.
const orders=[-5.338,1.546,-3.286],rents=[5.338,1.546,-3.286];
const letter={
 title:'By Date, by Street',
 cast:{mara:['H10',.791],mire:['H5',.19]},
 shots:[
  {duration:3.56,from:[[0,3.431,-6.216],0,6.531,.142,.094],to:[[0,2.116,-4.418],0,16.909,0,.273],cue:'lantern'},
  {duration:6.14,line:0,from:[[-5.223,2.098,-5.418],0,4.633,-.23,.107],to:[[-6.055,1.985,-5.337],0,1.988,.065,.028]},
  {duration:2.48,from:[[6.055,1.985,-5.337],0,1.988,-.065,.028],to:[[5.223,2.098,-5.418],0,4.633,.23,.107],cue:'plank'},
  {duration:4.92,line:1,from:['mara',.974,2.911,-.043,.125,-.141],to:['mara',1.219,1.286,.355,.069,-.064],act:{mara:'lower'}},
  {duration:2.52,from:[orders,-.066,1.999,-.232,.373],to:[orders,.016,.927,.011,.811],cue:'plank'},
  {duration:2.66,from:[rents,.016,.927,.011,.811],to:[rents,-.035,1.991,.269,.453]}
 ]
};

// The last bell swings in silence. The sound of the arrow belongs to
// Ivo's account after the fight at the granary.
const bellPost=[3.746,4.77,-6.474];
const rope={
 title:'Counting the Bells',
 cast:{mara:['C10',-1.57],archer:['B10',1.629],extra:['L3',-.998]},
 shots:[
  {duration:3.89,from:[[.316,3.172,-6.449],0,11.948,-.166,.149],to:[[1.596,2.883,-4.345],0,8.163,.23,.231],cue:'toll'},
  {duration:4.62,line:0,from:['archer',.955,2.698,.561,.124,-.183],to:['archer',1.171,1.463,1.159,.061,-.074],act:{archer:'nod'},clip:1.75},
  {duration:3.71,line:1,from:['mara',1.124,1.939,-.728,.153,.121],to:['mara',1.216,1.309,-1.18,.047,.061],act:{mara:'watch'},clip:1.75},
  {duration:2.88,from:[[-6,1.489,3.5],0,3.728,.187,.134],to:[[-6,1.357,2.872],0,4.82,.611,.311],act:{archer:['walk','B9'],mara:'turn'},cue:'move'},
  {duration:3.91,line:2,from:['archer',1.128,1.743,3.819,.117,.094],to:['archer',1.183,1.262,3.427,.059,.046],act:{archer:'lower'}},
  {duration:3.41,from:[bellPost,.082,3.927,.135,.101],to:[bellPost,.054,2.116,-.124,.044]}
 ]
};

export const roadFilms={glassfen,ford,ferry,archive,kiln,gate,scales,furrow,orchard,weir,mill,letter,rope};
