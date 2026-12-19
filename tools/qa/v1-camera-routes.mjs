// Both audits drive the same combat resolver routes. Thresher uses the
// solo and recruited scripts from thresher.test.mjs.
import {readFileSync} from 'node:fs';
import {winterRoutes} from '../winter-routes.mjs';
const south=JSON.parse(readFileSync(new URL('./road-playthroughs.json',import.meta.url)));
const solo=[
 'move.H9 lightning.H8 end',
 'move.G8 lightning.H8 end',
 'move.D8 ember.D5 end',
 'move.D6 strike.D5 end',
 'move.F5 lightning.F6 end',
 'move.G5 lightning.H5 end',
 'move.I4 ember.K5 end',
 'move.I2 strike.H2 end',
 'strike.H2 move.H2 end',
 'move.I3 strike.H3 end',
 'strike.H3 move.H2 end',
 'strike.H3 move.G3 end',
 'strike.H3 move.I2 end',
 'move.I3 strike.H3',
];
const party=[
 'move.H9 lightning.H8 move-archer.E9 art-archer.D5 move-mage.K9 end',
 'move.G8 lightning.H8 move-archer.D7 art-archer.D5 move-mage.L7 art-mage.L5 end',
 'move.G7 lightning.H8 move-archer.D4 art-mage.L5 move-mage.L4 end',
 'frost.H6 move.G4 move-archer.F3 art-archer.H2 move-mage.J3 art-mage.H2 end',
 'move.G3 lightning.H2 art-archer.H2 end',
 'strike.H3 art-archer.H3 move-archer.E4 move-mage.J4 move.H2 end',
 'strike.H3 art-archer.H3 move.I3 end',
 'art-archer.H3 strike.H3',
];
export const routes={...south,...winterRoutes,thresh:{solo:solo.join(' '),party:party.join(' ')}};
