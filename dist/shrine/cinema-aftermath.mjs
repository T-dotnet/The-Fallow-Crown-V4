// The Flood Ledger · six answers on the playable islands. One unbroken
// performance per cut. Camera tracks share the clock of the recorded line.
import {takes} from './aftermath-timing.mjs';

function coda(battle,title,cast,shots){
 const id=battle+'-out';
 return [id,{title,cast,shots:shots.map((shot,line)=>({...shot,line,duration:takes[id][line]}))}];
}
const beacon=[5.49,1.41,2],packet=[3.746,2.324,-2.779];
const west=[-3.843,3.203,-2.817],east=[3.843,3.203,-2.817],wheel=[0,2.911,-3.778];

export const aftermathFilms=Object.fromEntries([
 // The light is already burning. Follow the warm edge of it onto Tovin,
 // then leave the two of them below the mosaic on the opposite bank.
 coda('glassfen','Welcome Home',{mara:['I6',.93],guard:['J6',-.87]},[
  {from:[beacon,.18,5.62,.152,.253,.237],to:['guard',1.235,1.87,-.37,.105,.115],
   act:{guard:'nod',mara:'watch'},fit:.8,cue:'beacon'},
  {from:['mara',1.05,2.21,.348,.126,-.118],to:['mara',1.206,1.335,.69,.055,-.074],
   act:{mara:'warn'},fit:.62},
  {from:['guard',1.229,1.88,-.467,.078,.085],to:[[3.52,2.08,1.61],0,7.73,.157,.222],
   act:{guard:'turn',mara:'nod'},fit:.74,cue:'weather'}
 ]),
 // The close insert under the toll canopy is the packet seen on the way in.
 // Open into a two-shot and cut on the blue of Sera's hood.
 coda('ford','A Steady Hand',{mara:['H2',.72],scribe:['I2',-.82]},[
  {from:[packet,.017,1.6,.143,.4,.08],to:['mara',1.047,4.03,.139,.16,-.148],
   act:{mara:'lower',scribe:'nod'},fit:.835,clip:1.467,cue:'plank'},
  {from:['scribe',1.019,2.328,-.254,.161,.127],to:['scribe',1.162,1.41,-.649,.054,.058],
   act:{scribe:'warn'},fit:.62},
  {from:['mara',1.192,1.498,.528,.047,-.09],to:['mara',1.022,3.81,.91,.18,-.143],
   act:{mara:'turn',scribe:'nod'},fit:.68}
 ]),
 // The third light and the rescuers share the frame at the head of the
 // jetty. Hold on Tovin rather than cutting away from the last answer.
 coda('ferry','The Front Door',{mara:['B2',.88],guard:['C2',-.956]},[
  {from:[[-3.719,2.03,-2.56],0,6.88,-.247,.281],to:['guard',1.195,3.048,-.548,.125,.166],
   act:{guard:'watch',mara:'nod'},fit:.828,cue:'wade'},
  {from:['mara',1.119,1.99,.42,.146,-.119],to:['mara',1.196,1.644,.652,.077,-.092],
   act:{mara:'nod'},fit:.639},
  {from:['guard',1.22,1.923,-.471,.101,.129],to:['guard',1.212,1.273,-.766,.069,.054],
   act:{guard:'lower'},fit:.616}
 ]),
 // They have carried the book all the way back to the entrance. Read the
 // eighteen lines, then settle on the three gold points of the glazed seal.
 coda('archive','Eighteen Houses',{scribe:['E8',.886],mara:['G8',-.9]},[
  {from:[[0,1.526,3.82],0,6.27,.072,.244],to:['scribe',1.13,1.865,.546,.117,-.093],
   act:{scribe:'lower',mara:'lower'},fit:.735,cue:'frost'},
  {from:['mara',1.181,1.499,-.704,.119,.069],to:['mara',1.127,2.183,-.323,.102,.122],
   act:{mara:'nod'},fit:.622},
  {from:[[0,.598,4.02],0,1.837,-.296,.796],to:[[.306,.708,4.184],0,.616,.18,1.217],
   act:{mara:'lower',scribe:'lower'},fit:.73,cue:'lantern'}
 ]),
 // The two voices are heard from matching blue tablets, across the fire.
 // Each one is gone when we next see the stand.
 coda('kiln','A Key for My Tutor',{mara:['F3',-.4]},[
  {from:[west,-.18,3.566,.68,.233,.113],to:[west,.003,1.668,.234,.084],
   ring:west,cue:'break',fit:.669},
  {from:[east,.003,1.668,-.234,.084],to:[east,-.08,2.786,-.512,.192,-.074],
   ring:east,cue:'break',fit:.666},
  {from:['mara',.883,4.98,.171,.201,.074],to:['mara',1.158,1.344,-.291,.041,.026],
   act:{mara:'lower'},fit:.627,cue:'burn'}
 ]),
 // A voice from the drained sluice. Mara looks up, then opens the same
 // articulated glove she will offer Vesna in the basilica.
 coda('gate','The Thumb',{mara:['E3',.562]},[
  {from:[wheel,.064,2.667,-.167,.09],to:[[-.473,2.775,-1.81],0,5.72,.214,.189],
   ring:wheel,act:{mara:'watch'},cue:'toll',fit:.72,clip:3.9},
  {from:['mara',1.108,1.91,.047,.101,-.115],to:['mara',1.221,1.35,.391,.027,-.073],
   act:{mara:'watch'},fit:.62},
  {from:['mara',1.022,1.513,.672,.213,-.076],to:['mara',1.065,3.615,.16,.127,-.151],
   act:{mara:'reach'},fit:.64}
 ])
]);
