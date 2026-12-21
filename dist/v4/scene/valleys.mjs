import {isWinter,winterNames} from '../../shrine/winter-index.mjs';
import {valleyVista} from '../../v3/valleys/vistas.mjs';

const names={
 ford:'Alder Ford',ferry:'Three Lanterns',archive:'The Salt Archive',
 kiln:'The Kiln Steps',gate:'Lantern Gate',bell:'The Drowned Bell',...winterNames
};

// The play grid is only part of the miniature. Measure the lip from the
// last landing and the actual feet of the surrounding structures. Each row
// gives centre X/Z, half extents and the high points for a rotating view.
// The main finial of each building already has a survey in valleyVista.
const trays={
 ford:[-.73,-.04,7.79,6.04,[[-7.21,4,-1.42],[-6.27,3.97,-3.02],[3.74,5.08,-2.97],[5.38,4.43,-.39]]],
 ferry:[-.14,.19,7.51,5.97,[[-4.73,4.68,-3.04],[-5.94,3.24,1.54],[-2.48,4.14,-4.21],[5.04,4,1.85]]],
 archive:[0,-.19,6.55,5.97,[[-4.81,4.62,-4.09],[4.81,4.62,-4.09]]],
 kiln:[.35,-.19,6.96,6.01,[[-4.76,4.87,-4.94],[-5.06,3.9,-1.77],[5.06,3.9,-1.77]]],
 gate:[.35,-.19,6.91,5.99,[[-3.45,5.04,-4.25],[3.45,5.04,-4.25],[6.31,2.87,1.69]]],
 // Allow room for the bell's halo above the three stone choirs.
 bell:[0,.3,7.96,6.4,[[0,6.63,-3.01],[-3.05,5.28,-4.82],[-5.68,4.7,-3.47],
  [-6.12,4.71,0],[5.99,4.69,-2.87]]],

 scales:[0,-.54,8.94,7.23,[[-4.24,4.53,-5.39],[4.24,4.53,-5.39],[-7.51,2.92,-3.54],[7.51,2.92,-3.54]]],
 furrow:[0,-1,9.47,7.95,[[-5.56,5.08,-7.09],[-2.04,4.94,-7.95],[-8.19,3.63,-3.91],[8.19,3.63,-3.91]]],
 orchard:[.38,-.67,9.68,7.58,[[-6.22,5.03,-4.22],[-5.74,4.43,-7.15],[-7.59,4.64,-5.53],[5.24,4.67,-7.53],
  [8.59,4.31,-6.31],[9.28,3.12,4.03]]],
 weir:[0,-.91,9.36,7.99,[[-2.97,5.05,-6.59],[-5.12,4.88,-5.25],[6.48,4.13,-6.76]]],
 mill:[0,-.83,8.87,7.57,[[-5.34,5.86,-5.29],[-4.24,5.93,-7.13],[4.11,5.23,-5.67],[0,4.89,-6.14]]],
 letter:[0,-.63,9.23,7.53,[[-5.58,5.23,-5.55],[5.58,5.23,-5.55],[6.27,5.44,-3.64],
  [-7.59,4.48,-3.76],[7.59,4.48,-3.76]]],
 rope:[0,-.56,9.16,7.8,[[-3.13,6.53,-6.76],[-3.97,5.74,-7.47],[2.94,6.39,-7.44]]],
 honey:[0,-1.14,9.44,8.14,[[-1.94,5.03,-8.47],[-5.41,4.72,-6.93],[4.39,5.01,-6.76],
  [-8.14,3.62,-4.59],[8.14,3.62,-4.59]]],
 saltroad:[.25,-.87,9.82,7.58,[[-8.5,3.56,-5.36],[6.67,3.87,-5.66],[-2.16,4.12,-6.74],[9.22,3.48,-1.57]]],
 gorge:[0,-.48,9.01,7.77,[[-5.95,5.69,-4.91],[6.22,5.7,-4.91]]],
 // The granary's roof and the automaton's head project separately.
 thresh:[0,-.81,10.67,7.91,[[-3.43,7.57,-6.56],[0,7.53,-7.19],[0,7.42,-5.33],
  [-6.99,6.09,-6.92],[6.99,6.09,-6.92],[-8.81,5.57,-7.52],[8.81,5.57,-7.52],[-9.3,5.1,-4.44],[9.3,5.1,-4.44]]]
};

export function valleyProfile(board){
 const {id}=board;
 const [x,z,halfX,halfZ,peaks]=trays[id];
 return {id,act:isWinter(id)?2:1,name:names[id],centre:[x,z],size:[halfX,halfZ],chamfer:1.2,
  peaks:[valleyVista(id),...peaks].map(p=>p.slice())};
}
