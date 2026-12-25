// The halls under the river, by region. The land is new on every floor, so a
// theme belongs to the depth and not to one map.
const walls=['timber','walnut'];
const pit=(o={})=>({clear:.30,bed:.10,caustic:.04,foam:.40,chop:.030,...o});
const bank=(seed,o={})=>({seed,rise:.18,high:.20,back:.32,flank:.28,cover:.6,stones:260,keep:.9,...o});
export const depths={
 // The Drowned Crypt: teal lamplight on wet tombs.
 crypt:{
  layers:['wall=limestone','top=slabs','cover=moss','shore=mud',...walls],
  light:{sun:[2.05,2.42,2.36],sky:[.38,.62,.76],ground:[.15,.21,.22],lamp:[1.45,3.05,2.55],exposure:1.16},
  wall:{scale:.55,colour:'7f9490',relief:1.2},top:{scale:.46,colour:'9fb0ac',second:'87a09c',share:.26,hue:.06,vary:['d4e6e4','f2f6ea'],relief:.95},
  cover:{scale:.95,colour:'3f6656',bias:-.06,clear:.9},shore:{scale:.66,colour:'46544f'},hue:.16,rough:.46,seep:[.38,.52,.48],tide:[.34,.50,.46],
  ground:bank(401,{tone:'5a6c68'}),rocks:['5c6e6c','4d5f60','728582'],
  water:pit({deep:'0c4048',shoal:'4c8a80',sky:'4c8494',haze:'5c9088',caustic:.07,froth:'d6f2ea'}),
  plants:{
   'Fallen masonry':{kind:'rubble',count:420,most:80,space:.24,colours:['7c8e8a','66797a','95a5a0'],level:[-.24,.4],away:.24,room:.16,inset:.30,thin:.30},
   'Grave weed':{kind:'kelp',count:420,size:.24,tones:['2f5a48','3f6e52','28483e'],level:[-.24,.06],thin:.44},
   'Pale lilies':{kind:'lilies',count:160,bloom:'d8fff2',level:[-.4,-.08],away:.2,thin:.48,patch:20,float:true},
   'Grave caps':{kind:'mushrooms',count:160,colours:['5fc8b0','a8e8d4','3f8f86'],level:[.02,9],thin:.44,patch:4}
  },
  weeds:{rate:.30,size:.09,tones:['3f6e52','55805e','2f5a48']},leaves:{density:120,size:.05},lamps:9,lampPower:.92
 },
 // The Ember Foundry: fired brick, slag and running iron.
 foundry:{
  layers:['wall=brick','top=basalt','cover=ash','shore=ash',...walls],
  light:{sun:[3.05,1.92,1.12],sky:[.46,.34,.46],ground:[.34,.15,.08],lamp:[3.7,1.16,.18],exposure:1.10},
  wall:{scale:.72,colour:'8a5344',relief:1.3},top:{scale:.50,colour:'8e7a72',second:'9c6650',share:.24,hue:.04,vary:['e6ccc0','fbe8d6'],relief:1.1},
  cover:{scale:.85,colour:'6c5a54',bias:-.08,clear:.88},shore:{scale:.62,colour:'52403a'},hue:.14,rough:.72,seep:[.42,.28,.24],tide:[.46,.30,.24],
  ground:bank(409,{heat:1,cover:.5,tone:'523e38'}),rocks:['5c463e','4a3a38','70503f'],
  water:pit({deep:'4a1810',shoal:'a8502a',sky:'8c5a50',haze:'d07840',heat:.8,froth:'f0c08c',caustic:.02}),
  plants:{
   Coals:{kind:'embers',count:340,level:[.0,9],thin:.42,patch:6},
   'Spilled bricks':{kind:'bricks',count:400,most:60,space:.28,level:[-.1,9],away:.25,room:.18,inset:.3,thin:.32},
   'Cast scrap':{kind:'shards',count:360,colours:['3a3438','5c5254','8a5a3a','b8783c','2c2a30'],level:[-.04,9],thin:.42},
   'Slag heaps':{kind:'rubble',count:300,most:56,space:.26,colours:['4c3c38','6a4a3c','382e30'],level:[-.2,9],away:.24,room:.16,inset:.3,thin:.32}
  },
  weeds:{rate:.10,size:.06,tones:['6a5238','7c5c3a']},leaves:{density:100,size:.05},lamps:9,lampPower:.86
 },
 // The Hollow Court: violet marble, storm glass and old gold.
 court:{
  layers:['wall=ashlar','top=travertine','cover=ash','shore=pebbles',...walls],
  light:{sun:[2.50,2.12,2.62],sky:[.52,.46,.96],ground:[.20,.16,.28],lamp:[2.7,1.80,1.55],exposure:1.12},
  wall:{scale:.62,colour:'857ca0',relief:1.2},top:{scale:.42,colour:'b8aec4',second:'9486ac',share:.32,hue:.05,vary:['e4dcf6','fff2e4'],relief:.8},
  cover:{scale:.80,colour:'6c6288',bias:-.12,clear:.93},shore:{scale:.78,colour:'5c5470'},hue:.16,rough:.44,seep:[.42,.36,.56],tide:[.42,.38,.60],
  ground:bank(419,{high:.16,tone:'645c7c'}),rocks:['625a7a','524a6a','7a7194'],
  water:pit({deep:'1c1850',shoal:'6a62a0',sky:'7a74b8',haze:'9a80b0',foam:.46,glint:2.4,froth:'ece4ff'}),
  plants:{
   'Storm glass':{kind:'crystals',count:600,most:40,space:.42,size:.32,colours:['8e7ce0','b4a4f0','6450b4','d6ccff'],level:[-.2,9],thin:.38,away:.26,room:.18,inset:.32},
   'Broken mirrors':{kind:'shards',count:360,colours:['a7b5ef','cdb6ff','e0c070','5c4fa0'],level:[-.06,9],thin:.40},
   'Fallen masonry':{kind:'rubble',count:340,most:60,space:.26,colours:['8c82a6','746a90','a69cba'],level:[-.24,.4],away:.24,room:.16,inset:.30,thin:.30}
  },
  weeds:{kind:'crystals',rate:.16,size:.07},leaves:{density:120,size:.05},lamps:9,lampPower:.84
 }
};
