// The third act: Varda, a gilded city standing in its own flood. The banks
// are silt and fallen masonry; the colour is all in the terraces.
const walls=['timber','walnut'];
// Rain-washed stone wears the river up to the old tide line.
const wet=[.44,.52,.48],soot=[.52,.44,.36];
const canal=(o={})=>({deep:'1a4a5c',shoal:'6f8a80',sky:'8aa6b8',haze:'d6a486',clear:.34,bed:.075,caustic:.04,foam:.46,chop:.032,...o});
const silt=(seed,o={})=>({seed,rise:.10,high:.10,back:.18,flank:.20,cover:.58,stones:170,keep:1,...o});
const quay=(o={})=>({
 'Fallen masonry':{kind:'rubble',count:300,most:60,space:.26,colours:['a5947e','8c8070','bfae94'],level:[-.24,.3],away:.24,room:.16,inset:.32,thin:.30},
 'Canal weed':{kind:'kelp',count:460,size:.24,level:[-.26,.06],thin:.44},
 'Lily pads':{kind:'lilies',count:150,level:[-.4,-.08],away:.2,thin:.50,patch:20,float:true},
 Driftwood:{kind:'drift',count:14,level:[-.2,.06],away:.5,room:.4,inset:.6,thin:.3},
 ...o
});
const mossy={rate:.26,size:.09,tones:['6d7a45','85803f','566a3a']};
export const capital={
 // The Feast of Rain: lamplight, wet marble and painted booths.
 feast:{
  layers:['wall=ashlar','top=travertine','cover=moss','shore=mud',...walls],
  light:{sun:[3.35,2.42,1.64],sky:[.50,.58,.80],ground:[.25,.20,.17],lamp:[3.1,1.42,.38],exposure:1.00},
  wall:{scale:.62,colour:'b8aa9a',relief:1.1},top:{scale:.42,colour:'d0c8bc',second:'b98a62',share:.34,hue:.08,vary:['e6e2e0','fff2e0'],relief:.8},
  cover:{scale:.95,colour:'5f6d3c',bias:-.21,clear:.94},shore:{scale:.66,colour:'655c4c'},hue:.16,rough:.46,seep:soot,tide:wet,
  ground:silt(211),rocks:['82796c','6d675e','948873'],water:canal(),plants:quay(),weeds:mossy,leaves:{density:160,size:.05},lamps:9,lampPower:.80
 },
 // Eighteen Answers: warm council stone in a dry hour.
 witness:{
  layers:['wall=ashlar','top=sandstone','cover=ochre','shore=pebbles',...walls],
  light:{sun:[3.70,2.72,1.78],sky:[.52,.60,.80],ground:[.29,.23,.16],lamp:[2.8,1.32,.36],exposure:.94},
  wall:{scale:.62,colour:'b0997c',relief:1.15},top:{scale:.50,colour:'d2ac78',second:'dcc298',share:.30,hue:.03,vary:['ecdcc8','fff0da'],relief:.95},
  cover:{scale:.70,colour:'b8925e',bias:-.10,clear:.92},shore:{scale:.78,colour:'84765f'},hue:.12,rough:.66,seep:soot,tide:wet,
  ground:silt(223,{back:.24}),rocks:['8a7b64','766a58','9c8c72'],water:canal({deep:'1f5263',shoal:'8f9478',haze:'e0b48c'}),plants:quay(),weeds:mossy,leaves:{density:160,size:.05},lamps:9,lampPower:.66
 },
 // Indigo Tide: three dyes loose in the canal and cloth on every wall.
 dye:{
  layers:['wall=brick','top=travertine','cover=moss','shore=mud',...walls],
  light:{sun:[3.05,2.34,1.80],sky:[.54,.54,.90],ground:[.22,.18,.22],lamp:[3.1,1.42,.38],exposure:1.02},
  wall:{scale:.72,colour:'a0745c',relief:1.2},top:{scale:.42,colour:'cac2bc',second:'b08a68',share:.34,hue:.06,vary:['e2dcec','fff0e0'],relief:.85},
  cover:{scale:.95,colour:'4d5a62',bias:-.12,clear:.9},shore:{scale:.66,colour:'5c5266'},hue:.30,rough:.52,seep:[.44,.36,.52],tide:[.44,.40,.62],
  ground:silt(227,{tone:'5e5468'}),rocks:['6e6478','5c566a','7e7280'],
  water:canal({deep:'1a3358',shoal:'647088',sky:'7484ac',haze:'bc909c',clear:.40,bed:.05,froth:'c8cade'}),
  plants:quay({'Dyed rags':{kind:'petals',count:260,colours:['5a3fae','b5322c','d9a02c','3a62b8'],level:[-.14,.4],away:.2,thin:.46,patch:4}}),weeds:mossy,leaves:{density:160,size:.05},lamps:9,lampPower:.82
 },
 // The Covered Wells: cool vaults, green water, a few lamps.
 cistern:{
  layers:['wall=limestone','top=flags','cover=moss','shore=mud',...walls],
  light:{sun:[1.75,1.98,2.10],sky:[.36,.50,.66],ground:[.14,.18,.19],lamp:[3.6,1.72,.48],exposure:1.22},
  wall:{scale:.55,colour:'94a09e',relief:1.2},top:{scale:.52,colour:'b2bab4',second:'92a09c',share:.30,hue:.08,vary:['d8e8e4','fff6e8'],relief:.95},
  cover:{scale:.95,colour:'47705a',bias:-.02,clear:.88},shore:{scale:.66,colour:'4c5a52'},hue:.12,rough:.44,seep:[.42,.52,.44],tide:[.34,.52,.44],
  ground:silt(229),rocks:['5f6e6a','53605e','74827c'],water:canal({deep:'0d4a50',shoal:'4f8a7c',sky:'5c8c94',haze:'5a8a88',clear:.26,caustic:.09,glint:2.2}),
  plants:quay({'Water mint':{kind:'reeds',count:420,size:.40,tones:['3f7a56','5a9468','2f6248'],level:[-.22,.08],thin:.48}}),weeds:{...mossy,tones:['3f7a56','5a9468','2f6248'],rate:.36},leaves:{density:160,size:.05},lamps:9,lampPower:.98
 },
 // The Winter Garden: frost on glass, snow swept to the edges.
 glass:{
  layers:['wall=limestone','top=travertine','cover=snow','shore=snow',...walls],
  light:{sun:[3.05,2.74,2.40],sky:[.56,.76,1.04],ground:[.24,.28,.34],lamp:[2.9,1.40,.42],exposure:.92},
  wall:{scale:.55,colour:'a6aeb4',relief:1.1},top:{scale:.42,colour:'cdd2d2',second:'a9c0c2',share:.24,hue:.08,vary:['dce8ee','fff8ec'],relief:.8},
  cover:{scale:.72,colour:'eef2f6',bias:.06,clear:.80},shore:{scale:.42,colour:'dfe8ee'},hue:.20,rough:.50,seep:[.70,.78,.80],tide:[.50,.64,.68],
  ground:silt(233,{rise:.16,high:.18,back:.30,flank:.28,cover:.94,tone:'dbe4ec'}),rocks:['93a0aa','a6b2ba','7f8c98'],
  water:canal({deep:'1f5a72',shoal:'95bcc4',sky:'b0cbdc',haze:'c8d4da',caustic:.05,froth:'f2f6f8'}),
  plants:{
   'Snow banks':{kind:'mounds',count:700,most:90,space:.18,size:.22,level:[-.08,9],away:.24,room:.10,inset:.22,thin:.32},
   'Canal ice':{kind:'floes',count:1100,most:170,space:.24,size:.26,level:[-.4,-.06],away:.20,room:.10,inset:.22,thin:.42,patch:23,float:true},
   'Winter roses':{kind:'blossom',count:150,size:.16,colours:['f3ecec','e0a0a8','c8d8ea'],level:[-.02,9],thin:.44,patch:5},
   'Ice shards':{kind:'icicles',count:200,size:.15,level:[-.2,.3],thin:.48,patch:3,away:.18}
  },
  weeds:{kind:'icicles',rate:.22,size:.08},leaves:{density:200,size:.05,open:.10,shade:.85,gain:1.4},lamps:8,lampPower:.66
 },
 // The White Sheet: honey timber, white linen and rising water.
 hospice:{
  layers:['wall=plaster','top=ochre','cover=ochre','shore=mud',...walls],
  light:{sun:[3.25,2.46,1.72],sky:[.52,.60,.80],ground:[.25,.20,.16],lamp:[3.1,1.45,.40],exposure:.98},
  wall:{scale:.55,colour:'b7a188',relief:1.05},top:{scale:.50,colour:'c69a6c',second:'d6c4ac',share:.22,hue:.05,vary:['e6d8c8','fff0de'],relief:.95},
  cover:{scale:.70,colour:'b08a5c',bias:-.10,clear:.92},shore:{scale:.66,colour:'665a48'},hue:.18,rough:.66,seep:soot,tide:wet,
  ground:silt(239),rocks:['82765f','6f6554','968870'],water:canal({deep:'1b4a5e',shoal:'74897a',foam:.52}),
  plants:quay({'Healing herbs':{kind:'blossom',count:200,size:.17,colours:['f2ece0','c8a4d4','f0d070'],level:[-.06,9],thin:.44,patch:5}}),weeds:mossy,leaves:{density:160,size:.05},lamps:9,lampPower:.78
 },
 // The Last Key: a storm-blue night over the granary bridge.
 lastkey:{
  layers:['wall=ashlar','top=travertine','cover=moss','shore=mud',...walls],
  light:{sun:[2.55,2.22,2.02],sky:[.46,.56,.88],ground:[.19,.18,.20],lamp:[3.4,1.58,.42],exposure:1.08},
  wall:{scale:.62,colour:'b0a08a',relief:1.15},top:{scale:.42,colour:'c8c4bc',second:'aea894',share:.20,hue:.14,vary:['dce2ea','fff4e4'],relief:.8},
  cover:{scale:.95,colour:'56643e',bias:-.28,clear:.97},shore:{scale:.66,colour:'575248'},hue:.24,rough:.46,seep:soot,tide:wet,
  ground:silt(241),rocks:['746e64','625f58','867e70'],water:canal({deep:'143a5c',shoal:'5c7684',sky:'6c88b4',haze:'a08a94',foam:.60,chop:.042}),
  plants:quay(),weeds:mossy,leaves:{density:160,size:.05},lamps:9,lampPower:.90
 },
 // The Last Delivery: evening on the clay roofs.
 courier:{
  layers:['wall=plaster','top=brick','cover=moss','shore=mud',...walls],
  light:{sun:[3.70,2.48,1.50],sky:[.54,.58,.80],ground:[.29,.20,.15],lamp:[2.9,1.32,.34],exposure:.98},
  wall:{scale:.55,colour:'b89c84',relief:1.05},top:{scale:.80,colour:'b0684a',second:'9a5840',share:.36,hue:.04,vary:['f0d8c8','ffe8d4'],relief:1.15},
  cover:{scale:.95,colour:'6c7040',bias:-.12,clear:.9},shore:{scale:.66,colour:'665646'},hue:.18,rough:.74,seep:soot,tide:wet,
  ground:silt(251),rocks:['84725e','6e6252','988468'],water:canal({deep:'1d4e56',shoal:'84876c',haze:'e8a884'}),
  plants:quay({Heather:{kind:'heather',count:140,size:.15,level:[-.02,9],thin:.46,patch:7,away:.22}}),weeds:{kind:'heather',rate:.20,size:.08},leaves:{density:180,size:.05},lamps:9,lampPower:.72
 },
 // The Salvage Bell: tarred oak, rope and a grey working light.
 salvage:{
  layers:['wall=ashlar','top=timber','cover=moss','shore=pebbles',...walls],
  light:{sun:[2.75,2.34,1.92],sky:[.48,.60,.80],ground:[.20,.19,.17],lamp:[3.3,1.50,.38],exposure:1.08},
  wall:{scale:.62,colour:'9c8e7e',relief:1.15},top:{scale:.62,colour:'94745a',second:'80644e',share:.36,hue:.06,turn:0,vary:['e4d6cc','ffeedd'],relief:1.2},
  cover:{scale:.95,colour:'51603c',bias:-.10,clear:.9},shore:{scale:.78,colour:'6c675a'},hue:.16,rough:.72,seep:soot,tide:wet,
  ground:silt(257,{rise:.14,back:.26,stones:260}),rocks:['6c675e','5a5852','7e786a'],water:canal({deep:'1a4650',shoal:'647c70',foam:.62,chop:.042,haze:'a89c8c'}),
  plants:quay({Driftwood:{kind:'drift',count:90,most:34,space:.3,level:[-.24,.2],away:.3,room:.26,inset:.5,thin:.2}}),weeds:mossy,leaves:{density:160,size:.05},lamps:9,lampPower:.82
 },
 // The Penny Gate: coin-yellow customs stone beside a brown canal.
 toll:{
  layers:['wall=ashlar','top=sandstone','cover=ochre','shore=mud',...walls],
  light:{sun:[3.60,2.60,1.62],sky:[.50,.56,.76],ground:[.28,.22,.15],lamp:[3.0,1.38,.36],exposure:.96},
  wall:{scale:.62,colour:'ae9a84',relief:1.15},top:{scale:.50,colour:'cfa566',second:'dac9ac',share:.34,hue:.04,vary:['eadac6','fff0da'],relief:.95},
  cover:{scale:.70,colour:'b98f54',bias:-.08,clear:.92},shore:{scale:.66,colour:'6c5e46'},hue:.18,rough:.68,seep:soot,tide:wet,
  ground:silt(263),rocks:['887a62','746954','9a8a6e'],water:canal({deep:'234e4c',shoal:'8f8a62',sky:'98a89c',haze:'dcae78'}),
  plants:quay({'Split reeds':{kind:'reeds',count:560,size:.52,tones:['8a8444','a39a52','6f7038'],level:[-.22,.08],thin:.48}}),weeds:mossy,leaves:{density:160,size:.05},lamps:9,lampPower:.74
 }
};
