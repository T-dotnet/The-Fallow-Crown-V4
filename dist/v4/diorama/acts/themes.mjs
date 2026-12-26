// How each crossing of the campaign is dressed. Colours are the ones the
// ground should be painted; everything else is an amount.
import {stone,setting} from './stone.mjs';
import {harvest} from './harvest.mjs';
import {capital} from './capital.mjs';
import {heights} from './heights.mjs';
import {depths} from './depths.mjs';
const walls=['timber','walnut'];
export const themes={
 // Alder Ford: low gold sun after rain, wet leaves on old river stone.
 ford:{
  layers:['wall=cliff','top=paving','cover=leaves','shore=pebbles',...walls],
  light:{sun:[3.75,2.78,1.72],sky:[.56,.66,.86],ground:[.27,.22,.15],lamp:[2.6,1.2,.32],exposure:.94},
  wall:{scale:.62,colour:'a3927a',relief:1.1},top:{scale:.52,colour:'b9ae98',vary:['d9d6d0','fff4e2'],relief:.9},
  cover:{scale:1.05,colour:'a5683a',bias:.0,clear:.85},shore:{scale:.80,colour:'8c7a60'},hue:.18,rough:.70,
  ground:{seed:3,rise:.24,high:.34,back:.42,flank:.30,cover:.78,stones:330},
  rocks:['7a7468','6d6a62','8a7d68','5f5b54'],
  water:{deep:'1f5c52',shoal:'8f8c58',sky:'a9c0cf',haze:'d9c08c',clear:.30,bed:.13,caustic:.05,foam:.62,chop:.040},
  plants:{
   'Autumn grass':{kind:'grass',count:1500,size:.17,tones:['8b8442','a08c40','6f7336','b09a4c','7a6a30'],level:[.05,9],thin:.36},
   Cattails:{kind:'cattail',count:520,size:.62,level:[-.16,.06],thin:.50,patch:9},
   Bracken:{kind:'fern',count:150,size:.27,level:[.12,9],away:.35},
   'Lily pads':{kind:'lilies',count:130,level:[-.4,-.09],away:.2,thin:.50,patch:20,float:true},
   Fungi:{kind:'mushrooms',count:90,level:[.12,9],thin:.5,patch:4},
   Driftwood:{kind:'drift',count:16,level:[-.08,.08],away:.6,room:.45,inset:.6,thin:.3}
  },
  weeds:{rate:.62,size:.13,tones:['7d8440','6a7336','9b8c44']},
  leaves:{density:420,size:.080,narrow:.36,droop:.6,gain:1.35},lamps:7,lampPower:.62
 },
 // Three Lanterns: moonlight on a wide black river, warm lamps on wet planks.
 ferry:{
  layers:['wall=rubble','top=paving','cover=moss','shore=mud',...walls],
  light:{sun:[1.45,1.80,2.45],sky:[.30,.40,.66],ground:[.12,.13,.18],lamp:[3.3,1.55,.42],exposure:1.30},
  wall:{scale:.55,colour:'8b909c'},top:{scale:.52,colour:'a4a9b4',vary:['d5dbea','fffaf0']},
  cover:{scale:.95,colour:'5c6b3c',bias:.02,clear:.85},shore:{scale:.66,colour:'5d5648'},hue:.14,rough:.62,
  ground:{seed:11,rise:.11,high:.06,back:.20,flank:.22,cover:.62,stones:150,keep:1},
  rocks:['5c626e','6b6f78','4e545f'],
  water:{deep:'1a3652',shoal:'4f6468',sky:'5b779f',haze:'4d5f86',clear:.42,bed:.055,caustic:.02,foam:.40,chop:.045,glint:2.6,exposure:1.05},
  plants:{
   'River reeds':{kind:'reeds',count:900,size:.68,tones:['5b6a3c','6d7a48','4a5a34','7f8450'],level:[-.19,.10],thin:.47},
   Cattails:{kind:'cattail',count:420,size:.66,level:[-.19,.06],thin:.50,patch:9},
   'Lily pads':{kind:'lilies',count:210,level:[-.4,-.08],away:.18,thin:.46,patch:20,float:true},
   'Bank grass':{kind:'grass',count:700,size:.16,level:[.03,9],thin:.40},
   Driftwood:{kind:'drift',count:14,level:[-.19,.06],away:.5,room:.45,inset:.6,thin:.3}
  },
  weeds:{rate:.40,size:.11},leaves:{density:150,size:.05},lamps:9,lampPower:.95
 },
 // The Salt Archive: high thin light on a drowned salt mine.
 archive:{
  layers:['wall=salt','top=travertine','cover=snow','shore=snow',...walls],
  light:{sun:[3.15,2.92,2.62],sky:[.62,.80,1.02],ground:[.26,.29,.33],lamp:[2.5,1.35,.48],exposure:.88},
  wall:{scale:.55,colour:'aebac0',relief:1.15},top:{scale:.42,colour:'c9cdcb',vary:['dfe8ee','fff8ec'],relief:.7},
  cover:{scale:.75,colour:'eef1ef',bias:.07,clear:.75},shore:{scale:.60,colour:'c3ccce'},hue:.30,rough:.52,seep:[.72,.80,.80],tide:[.52,.66,.66],
  ground:{seed:23,rise:.24,high:.42,back:.46,flank:.32,cover:.95,stones:220,tone:'c4cdd0'},
  rocks:['b4c0c4','9fb0b8','c9d0cf','8ea2ad'],
  water:{deep:'1f7f96',shoal:'a9d3cd',sky:'b4d2e2',haze:'dfe6e2',clear:.24,bed:.20,caustic:.07,foam:.45,fall:.36,chop:.026,froth:'f2f6f4'},
  plants:{
   'Salt crystals':{kind:'crystals',count:260,size:.36,level:[-.20,9],thin:.47,away:.22,inset:.3},
   'Small crystals':{kind:'crystals',count:420,size:.13,level:[-.2,.3],thin:.40,patch:3},
   'Salt pans':{kind:'saltpans',count:260,level:[-.30,.02],away:.2,thin:.44,patch:11,float:true},
   'Fallen masonry':{kind:'rubble',count:46,colours:['b9c3c6','a3b2b9','d0d2cc'],level:[-.08,.4],away:.35,room:.3,inset:.4}
  },
  weeds:{kind:'crystals',rate:.26,size:.085},leaves:{density:120,size:.05},lamps:7,lampPower:.60
 },
 // The Kiln Steps: fired brick, spilled glaze and slag along the water.
 kiln:{
  layers:['wall=brick','top=ochre','cover=ash','shore=ash',...walls],
  light:{sun:[3.45,2.42,1.52],sky:[.52,.47,.62],ground:[.29,.17,.11],lamp:[3.2,1.12,.22],exposure:.98},
  wall:{scale:.72,colour:'a86248',relief:1.25},top:{scale:.50,colour:'c4a183',vary:['e0bfae','f8ead8'],relief:.9},
  cover:{scale:.85,colour:'8d7a6e',bias:-.02,clear:.8},shore:{scale:.62,colour:'6f5548'},hue:.16,seep:[.45,.32,.28],tide:[.50,.36,.30],
  ground:{seed:37,rise:.22,high:.36,back:.46,flank:.34,cover:.55,stones:260,heat:1,tone:'6e5447'},
  rocks:['7a5a4c','5e4a44','8f6650','4b4044'],
  water:{deep:'54283a',shoal:'a06a48',sky:'8f7aa0',haze:'d8a070',clear:.40,bed:.06,caustic:.03,foam:.40,heat:.55,froth:'d9b8a0',chop:.032},
  plants:{
   'Broken glaze':{kind:'shards',count:420,level:[.0,9],thin:.40},
   'Spilled bricks':{kind:'bricks',count:110,level:[-.06,9],away:.25,room:.22,inset:.3},
   Coals:{kind:'embers',count:260,level:[.0,9],thin:.48,patch:6},
   'Scorched grass':{kind:'grass',count:620,size:.14,tones:['8a6a3a','a4803e','6e4e2c','b58c48'],level:[.05,9],thin:.50,patch:14}
  },
  weeds:{rate:.24,size:.09,tones:['8a6f3c','a4803e','6f6a34']},leaves:{density:120,size:.05},lamps:9,lampPower:.80
 },
 // Lantern Gate: the high sluice at dusk, wet weathered ashlar.
 gate:{
  layers:['wall=ashlar','top=paving','cover=moss','shore=pebbles',...walls],
  light:{sun:[3.45,2.35,1.55],sky:[.50,.52,.80],ground:[.23,.18,.18],lamp:[2.9,1.32,.36],exposure:1.0},
  wall:{scale:.62,colour:'a7988c',relief:1.2},top:{scale:.52,colour:'b8aca4',vary:['d8d2dc','fff0e0']},
  cover:{scale:.95,colour:'616b38',bias:.01,clear:.85},shore:{scale:.78,colour:'7b6f66'},hue:.16,rough:.68,
  ground:{seed:51,rise:.24,high:.38,back:.44,flank:.31,cover:.74,stones:300},
  rocks:['736c6c','625e63','857a72','55525a'],
  water:{deep:'1f5668',shoal:'7f866c',sky:'8d9cc4',haze:'d6ab8c',clear:.32,bed:.13,caustic:.04,foam:.80,chop:.046},
  plants:{
   Sedge:{kind:'grass',count:1300,size:.18,tones:['66713a','7d7f42','565f36','93874a'],level:[.05,9],thin:.38},
   Heather:{kind:'heather',count:260,size:.17,level:[.10,9],thin:.46,patch:7,away:.25},
   Thistles:{kind:'thistle',count:110,size:.26,level:[.10,9],away:.3,thin:.45},
   Cattails:{kind:'cattail',count:360,size:.58,level:[-.16,.06],thin:.50,patch:9},
   Ferns:{kind:'fern',count:110,size:.26,level:[.12,9],away:.35}
  },
  weeds:{rate:.55,size:.12},leaves:{density:160,size:.055},lamps:9,lampPower:.75
 },
 // The Drowned Bell: a flooded crossing under a broken rose window.
 bell:{
  layers:['wall=limestone','top=travertine','cover=moss','shore=mud',...walls],
  light:{sun:[3.35,2.66,1.86],sky:[.50,.62,.74],ground:[.22,.21,.19],lamp:[3.0,1.42,.42],exposure:1.10},
  wall:{scale:.55,colour:'b3a58f',relief:1.1},top:{scale:.40,colour:'d3c3a6',vary:['dcd8cc','fff0d8'],relief:.75},
  cover:{scale:.95,colour:'55694a',bias:.01,clear:.85},shore:{scale:.66,colour:'5f5a4e'},hue:.12,rough:.48,tide:[.36,.48,.40],
  ground:{seed:67,rise:.10,high:.10,back:.16,flank:.16,cover:.55,stones:190,keep:1},
  rocks:['7e776c','6a685f','90866f'],
  water:{deep:'165868',shoal:'6f9484',sky:'6f9cb0',haze:'c0ab8c',clear:.30,bed:.055,caustic:.06,foam:.42,fall:.40,chop:.030},
  plants:{
   'Fallen masonry':{kind:'rubble',count:90,colours:['a89a84','8f8674','c0ae90'],level:[-.24,.3],away:.25,room:.26,inset:.35,thin:.3},
   Weed:{kind:'kelp',count:420,size:.24,level:[-.24,.06],thin:.46},
   'Lily pads':{kind:'lilies',count:160,level:[-.4,-.08],away:.2,thin:.48,patch:20,float:true},
   'Broken glass':{kind:'shards',count:160,colours:['2a66a0','b5322c','e0a840','2a8a78','6a3f90'],level:[-.06,.4],thin:.42}
  },
  weeds:{rate:.30,size:.09,tones:['55693c','6d7a45','465a38']},leaves:{density:140,size:.05},lamps:8,lampPower:.70
 },
 ...harvest
};
// The Sunken Choir: a drowned loft at sunset, with a rowan turning red.
export const nave={
  layers:['wall=limestone','top=travertine','cover=moss','shore=mud',...walls],
  light:{sun:[3.55,2.62,1.66],sky:[.50,.62,.74],ground:[.22,.21,.19],lamp:[3.1,1.42,.40],exposure:1.10},
  wall:{scale:.55,colour:'c4a274',relief:1.1},top:{scale:.40,colour:'e6bb8e',vary:['ead4ba','ffdeb4'],relief:.75},
  cover:{scale:.95,colour:'5c6a48',bias:-.17,clear:.92},shore:{scale:.66,colour:'5a6458'},hue:.12,rough:.48,tide:[.36,.48,.40],
  ground:{seed:83,rise:.10,high:.10,back:.16,flank:.16,cover:.55,stones:190,keep:1},
  rocks:['7e776c','6a685f','90866f'],
  water:{deep:'0c5a6a',shoal:'4c9a90',sky:'4f93a8',haze:'9fb09c',clear:.24,bed:.055,caustic:.06,foam:.42,fall:.26,chop:.030},
  plants:{
   'Fallen masonry':{kind:'rubble',count:90,colours:['a89a84','8f8674','c0ae90'],level:[-.24,.3],away:.25,room:.26,inset:.35,thin:.3},
   Weed:{kind:'kelp',count:420,size:.24,level:[-.24,.06],thin:.46},
   'Lily pads':{kind:'lilies',count:160,level:[-.4,-.08],away:.2,thin:.48,patch:20,float:true},
   'Broken glass':{kind:'shards',count:160,colours:['2a66a0','b5322c','e0a840','2a8a78','6a3f90'],level:[-.06,.4],thin:.42}
  },
  weeds:{rate:.22,size:.09,tones:['55693c','6d7a45','465a38']},leaves:{density:560,size:.075,open:.4,shade:.9,flush:'d8452a'},lamps:8,lampPower:.70
};
export const id=new URLSearchParams(globalThis.location?.search).get('battle');
// Acts I and IV both have a kiln, so each region keeps its own list.
const region=globalThis.document?.documentElement?.dataset?.region;
const dressed=region==='varda'?capital:region==='lantern'?heights:region==='choir'?{choir:nave}:themes;
// A dungeon floor is known by its depth. Its run decides which one is open.
async function dungeonStudio(){
 const {board}=await import('../../../v2/edition.mjs');
 const {studio}=await import('../dungeon/studio.mjs');
 return studio(board,depths[board.dungeon.theme]||themes.gate);
}
// The painter calls studio?.prepare(). A false sentinel still receives that call.
const studio=region==='dungeon'?await dungeonStudio():undefined;
export const theme=studio?.theme||dressed[id]||Object.values(dressed)[0];
export const plan={look:3,layers:theme.layers,rock:stone(theme)+(studio?.stone||''),setting:setting(theme),studio};
