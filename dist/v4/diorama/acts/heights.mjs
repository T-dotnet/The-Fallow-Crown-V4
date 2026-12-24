// Acts IV and V: the high works above the valley, then the crown of the dam.
const walls=['timber','walnut'];
const soot=[.54,.44,.34],wet=[.46,.52,.46];
const tarn=(o={})=>({deep:'1d5058',shoal:'7f8c74',sky:'8fa8b4',haze:'c8a890',clear:.32,bed:.10,caustic:.045,foam:.48,chop:.032,...o});
const bank=(seed,o={})=>({seed,rise:.20,high:.28,back:.36,flank:.30,cover:.66,stones:230,...o});
const gems=['8e5cc0','a87ad6','6c43a0','c8a4ea'],jade=['2f9a72','56b88e','1f7558','8ad4b0'];
export const heights={
 // Sunstone Quarry: cut faces the colour of bread, malachite and amethyst.
 quarry:{
  layers:['wall=cliff','top=sandstone','cover=ochre','shore=pebbles',...walls],
  light:{sun:[3.85,2.78,1.66],sky:[.54,.58,.86],ground:[.31,.24,.16],lamp:[2.9,1.30,.34],exposure:.93},
  wall:{scale:.62,colour:'b79a76',relief:1.3},top:{scale:.50,colour:'ccaa7a',second:'b8926a',share:.30,hue:.04,vary:['ecdcc6','fff0d8'],relief:1.05},
  cover:{scale:.70,colour:'c4a074',bias:-.02,clear:.88},shore:{scale:.78,colour:'8e7c62'},hue:.16,rough:.80,seep:soot,tide:wet,
  ground:bank(307,{high:.36,back:.44,tone:'a08a68'}),rocks:['a68c68','8f7858','bca07a','7a6850'],water:tarn({shoal:'94936c',haze:'dcae88'}),
  plants:{
   Malachite:{kind:'crystals',count:500,most:26,space:.5,size:.30,colours:jade,level:[-.18,9],thin:.40,away:.26,room:.18,inset:.32},
   Amethyst:{kind:'crystals',count:500,most:22,space:.5,size:.26,colours:gems,level:[-.18,9],thin:.42,patch:9,away:.26,room:.18,inset:.32},
   'Quarry spoil':{kind:'rubble',count:400,most:70,space:.24,colours:['c0a27a','a88a64','d2b68c'],level:[-.14,9],away:.24,room:.16,inset:.3,thin:.32},
   'Dry grass':{kind:'grass',count:700,size:.15,tones:['a08a4a','b89e5a','7f7a40'],level:[.05,9],thin:.46}
  },
  weeds:{rate:.30,size:.10,tones:['a08a4a','b89e5a','7f7a40']},leaves:{density:160,size:.05},lamps:8,lampPower:.66
 },
 // The Rimeway: blue ice, twin falls and gilded floats.
 rimeway:{
  layers:['wall=cliff','top=flags','cover=snow','shore=snow',...walls],
  light:{sun:[2.85,2.70,2.58],sky:[.58,.84,1.18],ground:[.24,.30,.38],lamp:[3.0,1.45,.42],exposure:.90},
  wall:{scale:.62,colour:'a0b0c0',relief:1.25},top:{scale:.52,colour:'c0cad0',second:'a6bcc8',share:.24,hue:.10,vary:['d6e4f0','fbf8f2'],relief:.9},
  cover:{scale:.72,colour:'eef3f8',bias:.09,clear:.78},shore:{scale:.42,colour:'dce8f0'},hue:.20,rough:.52,seep:[.70,.80,.86],tide:[.50,.66,.74],
  ground:bank(311,{rise:.22,high:.36,back:.42,cover:.96,stones:170,tone:'dbe6ee'}),rocks:['93a4b4','a8b8c6','7d8ea0'],
  water:tarn({deep:'14587a',shoal:'8cc4d2',sky:'a6cce0',haze:'c0cee0',foam:.70,caustic:.06,froth:'f2f8fa'}),
  plants:{
   'Blue ice':{kind:'crystals',count:900,most:60,space:.34,size:.34,colours:['bfe0ec','9cccdf','e2f2f6','86bcd4'],level:[-.2,9],thin:.36,away:.26,room:.16,inset:.30},
   'River ice':{kind:'floes',count:1200,most:180,space:.23,size:.25,level:[-.4,-.06],away:.20,room:.10,inset:.22,thin:.40,patch:23,float:true},
   'Snow banks':{kind:'mounds',count:900,most:130,space:.16,size:.24,level:[-.08,9],away:.24,room:.10,inset:.22,thin:.30},
   'Snow firs':{kind:'fir',count:900,most:14,space:.42,size:.95,level:[-.02,9],away:.50,room:.24,inset:.34,thin:.30}
  },
  weeds:{kind:'icicles',rate:.34,size:.10},leaves:{density:200,size:.05,open:.10,shade:.85,gain:1.4},lamps:8,lampPower:.74
 },
 // Stormlift: planks over black water between copper towers.
 stormlift:{
  layers:['wall=slate','top=timber','cover=moss','shore=pebbles',...walls],
  light:{sun:[2.75,2.40,2.05],sky:[.44,.58,.86],ground:[.20,.20,.22],lamp:[3.5,1.65,.46],exposure:1.22},
  wall:{scale:.60,colour:'8a94a0',relief:1.2},top:{scale:.62,colour:'bd9468',second:'a67c54',share:.34,hue:.06,turn:0,vary:['f0e2d2','fff0de'],relief:1.2},
  cover:{scale:.95,colour:'4c5a52',bias:-.12,clear:.9},shore:{scale:.78,colour:'565c68'},hue:.20,rough:.62,seep:[.46,.46,.52],tide:[.42,.50,.56],
  ground:bank(313,{rise:.18,high:.24,back:.34,stones:300,tone:'6a6c66'}),rocks:['5a6272','4c5464','6c7484'],
  water:tarn({deep:'123e5c',shoal:'5e7a80',sky:'6c92b4',haze:'7c80a4',clear:.36,foam:.66,chop:.052,glint:2.4}),
  plants:{
   'Storm glass':{kind:'crystals',count:500,most:26,space:.5,size:.28,colours:gems,level:[-.2,9],thin:.42,away:.26,room:.18,inset:.32},
   'Bent sedge':{kind:'grass',count:800,size:.17,tones:['5c6a52','74805a','465440'],level:[.03,9],thin:.42},
   'River reeds':{kind:'reeds',count:420,size:.50,tones:['5c6a52','74805a','465440'],level:[-.2,.08],thin:.50},
   Driftwood:{kind:'drift',count:60,most:20,space:.4,level:[-.2,.2],away:.4,room:.3,inset:.5,thin:.3}
  },
  weeds:{rate:.18,size:.08,tones:['5c6a52','74805a']},leaves:{density:160,size:.05},lamps:9,lampPower:.92
 },
 // The Broken Kiln: warm clay terraces around the great stacks.
 kiln:{
  layers:['wall=brick','top=ochre','cover=ash','shore=mud',...walls],
  light:{sun:[3.70,2.60,1.60],sky:[.52,.54,.80],ground:[.30,.21,.15],lamp:[3.3,1.30,.28],exposure:.95},
  wall:{scale:.72,colour:'b08266',relief:1.2},top:{scale:.50,colour:'c8a078',second:'b4865f',share:.32,hue:.04,vary:['eadacc','fff0dc'],relief:1.0},
  cover:{scale:.85,colour:'94806c',bias:-.10,clear:.88},shore:{scale:.66,colour:'6e5a46'},hue:.18,rough:.78,seep:[.48,.36,.28],tide:[.52,.44,.34],
  ground:bank(317,{high:.30,tone:'7c6650'}),rocks:['8c705a','735c4c','a2846a'],water:tarn({deep:'2a4c4e',shoal:'8c8260',haze:'dca47c'}),
  plants:{
   'Broken pots':{kind:'shards',count:420,colours:['a8553a','c47a4e','d8b48a','2f8a7a','7a3c2c'],level:[-.04,9],thin:.40},
   'Spilled bricks':{kind:'bricks',count:400,most:50,space:.3,level:[-.1,9],away:.25,room:.18,inset:.3,thin:.34},
   Coals:{kind:'embers',count:140,level:[.0,9],thin:.52,patch:6},
   'Dry grass':{kind:'grass',count:900,size:.16,tones:['a08648','8a7a40','bfa25c'],level:[.03,9],thin:.42,patch:14}
  },
  weeds:{rate:.32,size:.10,tones:['a08648','8a7a40','bfa25c']},leaves:{density:160,size:.05},lamps:9,lampPower:.78
 },
 // The Last Ferry: a landing among reeds with the great ship behind.
 mooring:{
  layers:['wall=ashlar','top=paving','cover=moss','shore=mud',...walls],
  light:{sun:[3.15,2.42,1.84],sky:[.52,.58,.86],ground:[.24,.20,.18],lamp:[3.2,1.48,.40],exposure:1.00},
  wall:{scale:.62,colour:'a59a8e',relief:1.15},top:{scale:.52,colour:'c4b8a8',second:'b08a66',share:.38,hue:.05,vary:['e2dce0','fff0de'],relief:.95},
  cover:{scale:.95,colour:'5c6c3c',bias:-.16,clear:.93},shore:{scale:.66,colour:'625845'},hue:.16,rough:.58,seep:soot,tide:wet,
  ground:bank(331,{rise:.14,high:.10,back:.20,flank:.26,keep:1}),rocks:['746c60','615c54','887e6c'],water:tarn({deep:'1c4460',shoal:'71846e',sky:'8a9cc0',haze:'c89c88'}),
  plants:{
   'River reeds':{kind:'reeds',count:900,size:.62,tones:['6b7a42','838e4e','566636'],level:[-.22,.10],thin:.46},
   Cattails:{kind:'cattail',count:420,size:.62,level:[-.2,.06],thin:.50,patch:9},
   'Lily pads':{kind:'lilies',count:220,level:[-.4,-.08],away:.18,thin:.46,patch:20,float:true},
   'Bank grass':{kind:'grass',count:700,size:.16,level:[.03,9],thin:.40}
  },
  weeds:{rate:.38,size:.11},leaves:{density:180,size:.05},lamps:9,lampPower:.80
 },
 // Granary Bridge: the last account, pale stone in a grey-gold gale.
 rampart:{
  layers:['wall=ashlar','top=paving','cover=moss','shore=pebbles',...walls],
  light:{sun:[3.20,2.52,1.84],sky:[.50,.60,.84],ground:[.24,.21,.18],lamp:[3.0,1.38,.36],exposure:.98},
  wall:{scale:.62,colour:'aaa196',relief:1.2},top:{scale:.52,colour:'cac2b4',second:'b48c62',share:.18,hue:.08,vary:['e2e0e2','fff2e0'],relief:.95},
  cover:{scale:.95,colour:'646c3e',bias:-.25,clear:.96},shore:{scale:.78,colour:'7a7060'},hue:.18,rough:.62,seep:soot,tide:wet,
  ground:bank(337,{rise:.09,high:.10,back:.28,stones:260}),rocks:['7e766a','6a655d','928876'],water:tarn({deep:'1b4a5a',shoal:'748674',foam:.72,chop:.046}),
  plants:{
   'Fallen masonry':{kind:'rubble',count:500,most:90,space:.24,colours:['b0a590','948a7a','c8bca2'],level:[-.24,.4],away:.24,room:.16,inset:.30,thin:.28},
   'Spilled grain':{kind:'wheat',count:240,size:.34,level:[.02,9],thin:.46,away:.2,patch:7},
   'Dry grass':{kind:'grass',count:900,size:.15,tones:['8f8848','a89a58','727638'],level:[.03,9],thin:.42},
   Driftwood:{kind:'drift',count:40,most:14,space:.4,level:[-.2,.1],away:.4,room:.3,inset:.5,thin:.3}
  },
  weeds:{rate:.34,size:.10,tones:['8f8848','a89a58','727638']},leaves:{density:160,size:.05},lamps:9,lampPower:.74
 },
 // The Seed Vault: moon-blue stone, rose windows and grain in the river.
 seedvault:{
  layers:['wall=limestone','top=travertine','cover=moss','shore=mud',...walls],
  light:{sun:[2.75,2.42,2.10],sky:[.48,.62,.94],ground:[.20,.21,.24],lamp:[3.2,1.48,.40],exposure:1.04},
  wall:{scale:.55,colour:'a4a4a4',relief:1.1},top:{scale:.42,colour:'c8cac8',second:'a8a294',share:.22,hue:.10,vary:['d8e2ec','fff6e8'],relief:.8},
  cover:{scale:.95,colour:'5a6c44',bias:-.25,clear:.96},shore:{scale:.66,colour:'5f5a50'},hue:.20,rough:.48,seep:soot,tide:wet,
  ground:bank(347,{rise:.13,high:.12,back:.22,flank:.24,keep:1}),rocks:['74746f','63645f','88867c'],water:tarn({deep:'17486a',shoal:'6c8c90',sky:'84a4cc',haze:'b8a08c',caustic:.06}),
  plants:{
   'Drowned wheat':{kind:'wheat',count:520,size:.40,level:[-.16,9],thin:.44,away:.2,patch:7},
   Seedlings:{kind:'grass',count:900,size:.12,tones:['6f9a4c','8ab45c','54803e'],level:[-.02,9],thin:.40},
   'Fallen masonry':{kind:'rubble',count:300,most:46,space:.28,colours:['a8a498','8e8c84','bcb8a8'],level:[-.24,.3],away:.24,room:.16,inset:.30,thin:.32},
   'Lily pads':{kind:'lilies',count:130,level:[-.4,-.08],away:.2,thin:.50,patch:20,float:true}
  },
  weeds:{rate:.40,size:.09,tones:['6f9a4c','8ab45c','54803e']},leaves:{density:160,size:.05},lamps:9,lampPower:.82
 },
 // The Crown Dam: sunrise on the last terraces and the river let go.
 daybreak:{
  layers:['wall=ashlar','top=sandstone','cover=ochre','shore=pebbles',...walls],
  light:{sun:[4.10,2.66,1.46],sky:[.60,.54,.72],ground:[.33,.22,.15],lamp:[2.9,1.32,.34],exposure:.95},
  wall:{scale:.62,colour:'b09a82',relief:1.2},top:{scale:.50,colour:'d6a270',second:'c48a5e',share:.30,hue:.04,vary:['eedccc','fff0dc'],relief:1.0},
  cover:{scale:.70,colour:'b98e62',bias:-.10,clear:.92},shore:{scale:.78,colour:'87765f'},hue:.16,rough:.68,seep:soot,tide:wet,
  ground:bank(349,{rise:.15,high:.18,back:.34,flank:.30}),rocks:['8c7c66','776a58','a08e74'],water:tarn({deep:'1f5664',shoal:'94957a',sky:'a8b0c4',haze:'ecb088',foam:.74,chop:.044}),
  plants:{
   'New grass':{kind:'grass',count:1300,size:.16,tones:['7f9a48','98ac58','647f3a','b0b060'],level:[.03,9],thin:.36},
   'First flowers':{kind:'blossom',count:280,size:.17,colours:['f3ece0','e8a878','f0cc58','d88a94'],level:[.04,9],thin:.42,patch:5},
   'Standing wheat':{kind:'wheat',count:300,size:.38,level:[.04,9],thin:.46,away:.2,patch:7},
   Cattails:{kind:'cattail',count:320,size:.58,level:[-.16,.06],thin:.50,patch:9}
  },
  weeds:{rate:.42,size:.10,tones:['7f9a48','98ac58','647f3a']},leaves:{density:180,size:.05},lamps:9,lampPower:.66
 }
};
