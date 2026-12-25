import {byId} from '../../lantern/story.mjs';
import {sites} from '../../siege/board.mjs';

// Measure the waterline around each district, including the moving
// parts at its edges. The camera also needs the highest points of the
// silhouettes on an orbit, especially the antlers and the phoenix's wings.
function tray(name,halfX,back,front,peaks){
 return {name,centre:[0,(front-back)/2],size:[halfX,(front+back)/2],chamfer:1.2,peaks};
}
const pair=(x,y,z)=>[[-x,y,z],[x,y,z]];

const districts={
 rimeway:tray('The Rimeway',8.07,7.87,6.04,[
  [0,6.76,-6.31],...pair(6.39,4.57,-6.6),...pair(3.53,4.42,-6.68)
 ]),
 stormlift:tray('Stormlift',6.86,8.13,6.27,[
  ...pair(4.85,7.34,-6.59),[0,6.85,-6.69],...pair(4.2,2.06,4.91)
 ]),
 firebird:tray('Lantern Gate',8.96,8.24,6.31,[
  [0,9.73,-4.56],[0,9.48,-2.63],...pair(6.14,8.51,-5.31),...pair(7.04,8.57,-3.14),
  [1.58,7.62,-6.53],...pair(7.56,4.27,-.93)
 ]),
 kiln:tray('The Broken Kiln',7.52,9.31,6.51,[
  [0,7.9,-7.24],...pair(4.97,6.01,-6.14),...pair(6.15,4.06,-3.61)
 ]),
 mooring:tray('The Last Ferry',7.27,8.42,6.35,[
  [-.65,6.61,-7.09],...pair(4.81,4.07,-6.61)
 ]),
 rampart:tray('Granary Bridge',7.59,9.62,7.62,[
  ...pair(4.36,6.11,-7.96),...pair(5.89,4.18,-5.21),[0,4.39,-4.28],[-5.12,4.42,2.16]
 ]),
 seedvault:tray('The Seed Vault',9.18,7.94,6.18,[
  ...pair(5.53,7.31,-5.91),...pair(7.2,6.73,-6.1),...pair(7.93,6.03,-3.84),
  [0,6.71,-5.84]
 ]),
 daybreak:tray('The Crown Dam',9.18,8.28,6.59,[
  [0,9.44,-6.64],...pair(3.46,8.56,-6.62),...pair(6.73,7.29,-6.25)
 ])
};
const heroic={
 quarry:tray('Kamen · The Cairn King',8.97,8.37,6.65,[
  [0,10.47,-5.94],...pair(1.59,9.77,-5.89),...pair(4.46,7.14,-6.89),
  ...pair(6.11,4.46,-4.21),[-7.65,4.69,.18],[-.14,9.49,-3.67],[.16,8.68,-2.73]
 ]),
 rimeway:tray('Iney · The Winter Hart',8.74,9.66,7.14,[
  ...pair(1.86,11.08,-2.44),...pair(4.07,10.51,-1.87),...pair(5.48,8.29,-7.61)
 ]),
 stormlift:tray('Volnya · The Storm Coil',8.99,7.43,6.27,[
  ...pair(7,7.59,-5.87),...pair(7,7.59,-3.85),[0,7.93,-6.29],...pair(5.2,7.82,-3.44)
 ]),
 daybreak:tray('The Gilded Hunger',10.47,8.73,6.32,[
  [0,10.54,-5.45],[-.3,10.4,-4.64],...pair(2.15,9.52,-5.88),
  ...pair(9.67,7.01,-5.06),...pair(9.4,7.01,-3.61)
 ])
};

// Every hall under the river fits the same tray. The bosses bring their own
// height, taken from the giant whose frame they wear.
const under={
 hall:[[0,5.6,-7.4],...pair(5.6,5.9,-8.3),...pair(7,3.2,-4.9)],
 court:[[0,7.8,-7.6],...pair(5.9,4.9,-7),...pair(7,3.2,-4.9)]
};
// The roof is cut away over the nave. The great gable and its domes remain.
const basilica=[[0,11,-7.6],...pair(5,7.9,-7.6),...pair(7.2,4.9,-4.9)];
// A stronghold brings its own tray. Harrow Keep's is more than twice as wide.
// The table takes the pigment of the chapter whose number it carries.
const stronghold=({title,size,peaks,scale,chamfer,table=1})=>({act:table,...tray(title,...size,peaks),...(chamfer?{chamfer}:{}),...(scale?{scale}:{})});
export function heightsProfile({id,heroic:challenge,dungeon,rig}){
 if(dungeon?.siege)return {id,theme:dungeon.place,...stronghold(sites[dungeon.place])};
 if(dungeon?.nave)return {id:dungeon.nave.id,act:5,theme:dungeon.nave.id,...tray(dungeon.nave.name,9.2,9.5,6.5,basilica)};
 if(dungeon){
  const peaks=dungeon.floor===15?[...heroic.stormlift.peaks,...heroic.daybreak.peaks,[0,10.2,-7.6]]:
   challenge?heroic[rig].peaks:under[dungeon.theme==='court'?'court':'hall'];
  return {id,act:5,theme:dungeon.theme,heroic:challenge,...tray(dungeon.trial?.name||'Under the river',9.2,9.3,6.5,peaks)};
 }
 return {id,act:byId(id).act,heroic:challenge,...(challenge?heroic:districts)[id]};
}
