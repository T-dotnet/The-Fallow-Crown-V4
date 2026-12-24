// The second act: a harvest caught by the first snow. Six of these crossings
// lie under it; the field, the mill and the two roads still hold the autumn.
const walls=['timber','walnut'];
const cold=(o={})=>({sun:[3.05,2.70,2.32],sky:[.56,.74,1.06],ground:[.24,.28,.36],lamp:[3.0,1.42,.40],exposure:.90,...o});
const snow={scale:.72,colour:'eef2f6',bias:.12,clear:.72},drifted={scale:.42,colour:'e2eaf0'};
const icy=(o={})=>({deep:'1c4a66',shoal:'8fb2bd',sky:'a9c4dc',haze:'d3dde6',clear:.32,bed:.10,caustic:.035,foam:.50,fall:.26,chop:.026,froth:'f2f6f8',...o});
const chill=[.70,.78,.84],wet=[.50,.62,.68];
// Many places are tried; only so many trees take, none too near another.
const firs=(most=22,size=1.05)=>({kind:'fir',count:1400,most,space:.40,size,level:[-.02,9],away:.50,room:.24,inset:.34,thin:.30});
const winterland=(o={})=>({
 'Snow firs':firs(),
 'Snow banks':{kind:'mounds',count:900,most:150,space:.16,size:.24,level:[-.08,9],away:.24,room:.10,inset:.22,thin:.30},
 'River ice':{kind:'floes',count:900,most:130,space:.24,size:.24,level:[-.4,-.06],away:.20,room:.10,inset:.22,thin:.44,patch:23,float:true},
 'Frosted grass':{kind:'frost',count:620,size:.17,level:[.03,9],thin:.42},
 ...o
});
export const harvest={
 // The House of Scales: noon on clean snow, blue domes and gold.
 scales:{
  layers:['wall=limestone','top=travertine','cover=snow','shore=snow',...walls],
  light:cold(),wall:{scale:.55,colour:'a9afb8',relief:1.15},top:{scale:.42,colour:'c3c6c8',vary:['dbe4ee','fff6ea'],relief:.8},
  cover:snow,shore:drifted,hue:.20,rough:.66,seep:chill,tide:wet,
  ground:{seed:71,rise:.24,high:.40,back:.46,flank:.32,cover:.96,stones:170,tone:'dbe4ec'},rocks:['98a2ae','8792a0','aab2ba','78838f'],
  water:icy(),plants:winterland(),weeds:{kind:'frost',rate:.30,size:.10},leaves:{density:200,size:.05,open:.10,shade:.85,gain:1.4},lamps:8,lampPower:.72
 },
 // The Last Furrow: stubble, sheaves and low gold light.
 furrow:{
  layers:['wall=ochre','top=straw','cover=straw','shore=mud',...walls],
  light:{sun:[3.55,2.62,1.72],sky:[.54,.58,.76],ground:[.29,.22,.15],lamp:[2.8,1.25,.32],exposure:.90},
  wall:{scale:.60,colour:'a98a66',relief:1.2},top:{scale:.62,colour:'b89a72',vary:['e2ccb4','fff0dc'],relief:1.15},
  cover:{scale:.80,colour:'c79a58',bias:.02,clear:.70},shore:{scale:.66,colour:'70583e'},hue:.04,rough:.86,
  ground:{seed:79,rise:.26,high:.34,back:.46,flank:.34,cover:.86,stones:150,tone:'8a6d42'},rocks:['8f7a5c','7b684f','a08a68'],
  water:{deep:'2a5450',shoal:'8f7f4c',sky:'a8b8b8',haze:'e0b46c',clear:.30,bed:.12,caustic:.045,foam:.50,chop:.034},
  plants:{
   'Standing wheat':{kind:'wheat',count:950,size:.42,level:[.04,9],thin:.40,away:.18},
   Stubble:{kind:'grass',count:1300,size:.11,tones:['c79a48','a87c34','d9b464','8f6c30'],level:[.03,9],thin:.32},
   Sheaves:{kind:'sheaf',count:700,most:30,space:.42,size:.46,level:[-.02,9],away:.40,room:.20,inset:.34,thin:.30},
   Pumpkins:{kind:'pumpkin',count:300,most:34,space:.3,level:[.0,9],away:.24,room:.14,thin:.40},
   Cattails:{kind:'cattail',count:320,size:.56,level:[-.16,.05],thin:.50,patch:9}
  },
  weeds:{rate:.60,size:.12,tones:['c39a4a','a07a34','d8b868']},leaves:{density:180,size:.05},lamps:7,lampPower:.60
 },
 // The Red Orchard: late blossom over terracotta and the first flakes.
 orchard:{
  layers:['wall=limestone','top=travertine','cover=snow','shore=pebbles',...walls],
  light:cold({sun:[3.40,2.66,2.06],sky:[.56,.64,.90],exposure:.94}),wall:{scale:.55,colour:'a8a4a2',relief:1.15},top:{scale:.42,colour:'c9c4be',second:'a8644a',share:.30,hue:.10,vary:['e4e2e4','fff2e2'],relief:.85},
  cover:{...snow,bias:.03},shore:{scale:.76,colour:'8d8a88'},hue:.18,rough:.68,seep:[.68,.60,.52],tide:[.50,.54,.50],
  ground:{seed:83,rise:.24,high:.34,back:.44,flank:.33,cover:.80,stones:220,tone:'a8a29e'},rocks:['8f8b8a','7c7a7c','a29a94'],
  water:icy({deep:'254f60',shoal:'9a9c92',haze:'dcc0b4'}),
  plants:{
   'Fallen petals':{kind:'petals',count:520,level:[-.02,9],away:.16,thin:.36,patch:4},
   Windfalls:{kind:'fruit',count:150,level:[.04,9],away:.2,thin:.42,patch:4},
   'Orchard grass':{kind:'grass',count:760,size:.15,tones:['7d7a44','96854a','6a6d3c','a8925a'],level:[.04,9],thin:.40},
   'Snow banks':{kind:'mounds',count:260,size:.20,level:[.03,9],away:.3,inset:.24,thin:.42},
   'River ice':{kind:'floes',count:70,size:.20,level:[-.4,-.09],away:.24,inset:.24,thin:.52,patch:23,float:true}
  },
  weeds:{rate:.42,size:.10,tones:['7d7a44','96854a','6a6d3c']},leaves:{density:430,size:.072,narrow:.46,droop:.4,gain:1.8,shade:.8},lamps:8,lampPower:.72
 },
 // The Frozen Weir: blue shade under the falls, everything rimed.
 weir:{
  layers:['wall=cliff','top=flags','cover=snow','shore=snow',...walls],
  light:cold({sun:[2.85,2.72,2.60],sky:[.58,.82,1.16],exposure:.90}),wall:{scale:.62,colour:'98a3b2',relief:1.25},top:{scale:.52,colour:'b9c1c8',vary:['d6e2ee','fbf7f0'],relief:.9},
  cover:{...snow,bias:.13},shore:{...drifted,colour:'d8e4ee'},hue:.18,rough:.60,seep:chill,tide:wet,
  ground:{seed:89,rise:.26,high:.46,back:.46,flank:.34,cover:.96,stones:240,tone:'dbe4ec'},rocks:['8c98a8','7a8798','a0abb8','6c7889'],
  water:icy({deep:'17506e',shoal:'8fbccb',foam:.74,chop:.034}),
  plants:winterland({'River ice':{kind:'floes',count:1200,most:190,space:.22,size:.25,level:[-.4,-.06],away:.20,room:.10,inset:.22,thin:.40,patch:23,float:true},'Frozen spray':{kind:'icicles',count:340,size:.17,level:[-.14,.4],thin:.46,patch:3,away:.18}}),
  weeds:{kind:'icicles',rate:.34,size:.10},leaves:{density:200,size:.05,open:.10,shade:.85,gain:1.4},lamps:7,lampPower:.72
 },
 // The Stone Mills: warm sandstone, a dusting on the sails.
 mill:{
  layers:['wall=ochre','top=sandstone','cover=snow','shore=pebbles',...walls],
  light:cold({sun:[3.55,2.70,1.86],sky:[.54,.64,.88],ground:[.28,.23,.18],exposure:.93}),wall:{scale:.60,colour:'a99782',relief:1.2},top:{scale:.50,colour:'c0a383',vary:['e6d8cc','fff2de'],relief:.95},
  cover:{...snow,bias:-.02,clear:.85},shore:{scale:.78,colour:'8b7c6a'},hue:.16,rough:.76,seep:[.66,.54,.42],tide:[.46,.50,.44],
  ground:{seed:97,rise:.24,high:.36,back:.45,flank:.32,cover:.78,stones:260,tone:'a39682'},rocks:['8c7f6e','776d60','9c8d78'],
  water:icy({deep:'24556a',shoal:'99957e',haze:'dcc4a0',foam:.74,chop:.038}),
  plants:{
   'Mill rye':{kind:'wheat',count:420,size:.38,level:[.05,9],thin:.46,away:.2,patch:7},
   'Dry grass':{kind:'grass',count:1000,size:.16,tones:['a18a4e','8a7a44','b8a066','757040'],level:[.04,9],thin:.38},
   Sheaves:{kind:'sheaf',count:500,most:14,space:.42,size:.40,level:[.0,9],away:.40,room:.20,inset:.34,thin:.36},
   'Snow banks':{kind:'mounds',count:260,size:.22,level:[.03,9],away:.3,inset:.24,thin:.42},
   Cattails:{kind:'cattail',count:260,size:.56,level:[-.16,.05],thin:.50,patch:9}
  },
  weeds:{rate:.44,size:.11,tones:['a18a4e','8a7a44','b8a066']},leaves:{density:200,size:.05,open:.10,shade:.85,gain:1.4},lamps:8,lampPower:.70
 },
 // The Queen's Letter: a clipped garden kept green against the season.
 letter:{
  layers:['wall=limestone','top=travertine','cover=moss','shore=pebbles',...walls],
  light:{sun:[3.55,2.86,2.02],sky:[.52,.66,.88],ground:[.24,.24,.19],lamp:[2.8,1.35,.38],exposure:.94},wall:{scale:.55,colour:'b5ab98',relief:1.05},top:{scale:.40,colour:'dcd6c8',second:'b8966a',share:.34,hue:.10,vary:['eeeae2','fff4e0'],relief:.7},
  cover:{scale:.95,colour:'5c7a42',bias:-.21,clear:.95},shore:{scale:.78,colour:'958b78'},hue:.16,rough:.50,tide:[.50,.54,.46],
  ground:{seed:101,rise:.24,high:.26,back:.42,flank:.32,cover:.92,stones:120,tone:'9a917e'},rocks:['8f8776','a59c88','7b7566'],
  water:{deep:'1d5c62',shoal:'86a088',sky:'a6c4cc',haze:'dcc99c',clear:.28,bed:.11,caustic:.06,foam:.42,chop:.026},
  plants:{
   'Clipped box':{kind:'clip',count:700,most:44,space:.44,size:.20,level:[.0,9],away:.34,room:.16,inset:.32,thin:.26},
   Lawn:{kind:'grass',count:1500,size:.10,tones:['5f8a44','74994e','4c763c','8aa858'],level:[.04,9],thin:.26},
   Roses:{kind:'blossom',count:230,size:.20,colours:['f1e6da','c8414a','e9b0a8','f3d27a'],level:[.05,9],thin:.42,patch:5},
   'Lily pads':{kind:'lilies',count:150,level:[-.4,-.09],away:.2,thin:.48,patch:20,float:true}
  },
  weeds:{kind:'blossom',rate:.24,size:.09,colours:['f1e6da','e9b0a8','f3d27a']},leaves:{density:330,size:.050,open:.10,shade:.95,gain:1.7,beds:true},lamps:8,lampPower:.62
 },
 // The Bell Rope: thin air, blue cold and two lit towers.
 rope:{
  layers:['wall=slate','top=flags','cover=snow','shore=snow',...walls],
  light:cold({sun:[2.70,2.44,2.32],sky:[.54,.72,1.12],lamp:[3.3,1.50,.40],exposure:.96}),wall:{scale:.60,colour:'929cae',relief:1.25},top:{scale:.52,colour:'b6bdc6',vary:['d4deec','fbf4ec'],relief:.9},
  cover:{...snow,bias:.13},shore:drifted,hue:.18,rough:.64,seep:chill,tide:wet,
  ground:{seed:107,rise:.26,high:.44,back:.46,flank:.36,cover:.96,stones:220,tone:'dbe4ec'},rocks:['7f8a9c','6d788a','929dac'],
  water:icy({deep:'1a4264',shoal:'86a6b8',sky:'9db6d8'}),
  plants:winterland({'Snow firs':firs(30,1.0)}),weeds:{kind:'icicles',rate:.26,size:.09},leaves:{density:200,size:.05,open:.10,shade:.85,gain:1.4},lamps:9,lampPower:.85
 },
 // The Thresher: brass and grain under a hard white sky.
 thresh:{
  layers:['wall=limestone','top=travertine','cover=snow','shore=snow',...walls],
  light:cold({sun:[3.25,2.66,2.04],sky:[.52,.66,.94],exposure:.94}),wall:{scale:.55,colour:'a5a6aa',relief:1.15},top:{scale:.42,colour:'c4bfb6',vary:['dcdfe4','fff2de'],relief:.85},
  cover:{...snow,bias:.0,clear:.88},shore:drifted,hue:.26,rough:.60,seep:[.68,.66,.62],tide:wet,
  ground:{seed:109,rise:.18,high:.22,back:.34,flank:.28,cover:.94,stones:180,keep:1,tone:'dbe4ec'},rocks:['8e939c','7d828c','a2a4a8'],
  water:icy({haze:'dccdb0'}),
  plants:winterland({'Snow firs':firs(14,.9),'Spilled straw':{kind:'grass',count:420,size:.10,tones:['d2a850','b98c3a','e2c070'],level:[.0,9],thin:.42,patch:7},Sheaves:{kind:'sheaf',count:500,most:14,space:.42,size:.36,level:[-.02,9],away:.40,room:.2,inset:.34,thin:.34}}),
  weeds:{rate:.34,size:.09,tones:['d2a850','b98c3a','e2c070']},leaves:{density:200,size:.05,open:.10,shade:.85,gain:1.4},lamps:9,lampPower:.72
 },
 // The Honey Orchard: hives, amber stone and clover.
 honey:{
  layers:['wall=limestone','top=paving','cover=moss','shore=pebbles',...walls],
  light:{sun:[3.40,2.70,1.92],sky:[.52,.60,.80],ground:[.30,.23,.14],lamp:[2.9,1.32,.34],exposure:.93},wall:{scale:.55,colour:'ab9f90',relief:1.1},top:{scale:.52,colour:'d8cdb6',second:'b2946c',share:.46,hue:.06,vary:['f0e8d8','fff0d6'],relief:.8},
  cover:{scale:.95,colour:'5f7a3e',bias:-.27,clear:.95},shore:{scale:.78,colour:'8d7f66'},hue:.12,rough:.56,tide:[.44,.50,.36],
  ground:{seed:113,rise:.24,high:.32,back:.44,flank:.33,cover:.86,stones:190,tone:'8f8468'},rocks:['8d8270','a0937c','776e60'],
  water:{deep:'275c56',shoal:'9a9660',sky:'aebfb8',haze:'e2bd78',clear:.28,bed:.12,caustic:.055,foam:.46,chop:.030},
  plants:{
   'Meadow grass':{kind:'grass',count:1300,size:.17,tones:['7f8c44','98a04e','6a7a3a','b0a458'],level:[.04,9],thin:.36},
   Clover:{kind:'blossom',count:360,size:.17,colours:['f3eee0','e8a0a8','f0c44a','d97a86'],level:[.05,9],thin:.40,patch:5},
   'Fallen petals':{kind:'petals',count:260,level:[-.02,9],away:.16,thin:.42,patch:4},
   'Lily pads':{kind:'lilies',count:110,level:[-.4,-.09],away:.2,thin:.50,patch:20,float:true}
  },
  weeds:{rate:.46,size:.12},leaves:{density:430,size:.072,narrow:.46,droop:.4,gain:2.1,shade:1.05,flush:'f0a09a'},lamps:9,lampPower:.72
 },
 // The Salt Road: a caravan halt on white cliffs and hot sand.
 saltroad:{
  layers:['wall=salt','top=sandstone','cover=sandstone','shore=salt',...walls],
  light:{sun:[4.00,2.96,1.86],sky:[.52,.66,.90],ground:[.33,.26,.17],lamp:[2.8,1.25,.34],exposure:.90},wall:{scale:.55,colour:'b9b4a8',relief:1.2},top:{scale:.50,colour:'cba878',hue:.03,vary:['ecdcc4','fff0dc'],relief:.95},
  cover:{scale:.70,colour:'dcbc82',bias:.0,clear:.85},shore:{scale:.60,colour:'c8bda2'},hue:.14,rough:.80,seep:[.74,.62,.46],tide:[.62,.64,.56],
  ground:{seed:127,rise:.24,high:.34,back:.44,flank:.34,cover:.72,stones:240,tone:'c4b492'},rocks:['b8ae9a','a39a88','c8bea8','8f8878'],
  water:{deep:'1f7078',shoal:'b8c09c',sky:'a8ccd0',haze:'e8cf9c',clear:.24,bed:.16,caustic:.07,foam:.42,fall:.32,chop:.026,froth:'f4f2e8'},
  plants:{
   'Salt crystals':{kind:'crystals',count:150,size:.28,level:[-.2,9],thin:.50,away:.22,inset:.3},
   'Salt pans':{kind:'saltpans',count:220,level:[-.30,.02],away:.2,thin:.44,patch:11,float:true},
   'Dry scrub':{kind:'grass',count:620,size:.17,tones:['a8925a','8f7f4c','c0aa6e','7a7446'],level:[.04,9],thin:.46},
   Thistles:{kind:'thistle',count:70,size:.24,level:[.06,9],away:.3,thin:.46}
  },
  weeds:{rate:.30,size:.11,tones:['a8925a','8f7f4c','c0aa6e']},leaves:{density:200,size:.05,open:.10,shade:.85,gain:1.4},lamps:8,lampPower:.62
 },
 // The Frost Gorge: evening, when the snow goes blue and windows light.
 gorge:{
  layers:['wall=cliff','top=flags','cover=snow','shore=snow',...walls],
  light:cold({sun:[2.05,2.05,2.50],sky:[.48,.66,1.08],ground:[.19,.23,.34],lamp:[3.5,1.62,.42],exposure:1.10}),wall:{scale:.62,colour:'8b95ab',relief:1.3},top:{scale:.52,colour:'aeb8c8',vary:['cfdcee','f6f2f0'],relief:.9},
  cover:{...snow,bias:.12},shore:drifted,hue:.18,rough:.60,seep:chill,tide:wet,
  ground:{seed:131,rise:.26,high:.42,back:.46,flank:.35,cover:.96,stones:220,tone:'dbe4ec'},rocks:['74809a','66718a','8a95aa'],
  water:icy({deep:'183a60',shoal:'7d9cb6',sky:'8aa4d0',haze:'a8b6d4'}),
  plants:winterland({'Snow firs':firs(30,1.05)}),weeds:{kind:'icicles',rate:.28,size:.09},leaves:{density:200,size:.05,open:.10,shade:.85,gain:1.4},lamps:9,lampPower:.95
 }
};
