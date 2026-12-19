// The legal 18-encounter route shared by the save regression and the
// Playwright replay. No browser, profile injection or extra unlocks.
import {readFileSync} from 'node:fs';
import {winterStory,winterContracts,isWinter} from '../../dist/shrine/winter-index.mjs';
import {winterRoutes} from '../winter-routes.mjs';

export const south=JSON.parse(readFileSync(new URL('./road-playthroughs.json',import.meta.url),'utf8'));
export const southParty=['archer','mage'],north=['smith','scout'];
export const ids=[...Object.keys(south),...winterStory.slice(0,-1),...winterContracts,'thresh'];
export const routes={...south};
for(const [id,route] of Object.entries(winterRoutes)){
 const orders=id==='scales'?route.solo.replace('lightning.K3','vesna'):
  id==='furrow'?route.company.replace('lightning.H5','vesna'):route.company;
 const action=orders.includes('vesna')?'vesna':orders.split(' ').find(k=>k.startsWith('art-scout.'));
 routes[id]={solo:route.solo,party:orders,action,progress:.54};
}
// The Drowned Bell's power comes back in the last fight. The smith and
// scout break opposite locks, then leave the line of the exposed Drive.
routes.thresh={action:'vesna',progress:.55,party:[
 'move.H9 lightning.H8 move-smith.E9 move-scout.L8 end',
 'move.G8 lightning.H8 move-smith.D7 move-scout.L6 art-scout.L5 end',
 'move.D8 move-smith.D6 art-smith.D5 art-scout.L5 vesna end',
 'art-smith.D5 art-scout.L5 move-smith.E4 move-scout.J3 move.D5 lantern end',
 'move.E3 move-smith.G3 move-scout.I2 art-scout.H2 lightning.H2 end',
 'lightning.H2 art-smith.H3 art-scout.H3 move.G2 end',
 'art-smith.H3 move-smith.F3 art-scout.H3 move-scout.J3 move.I3 strike.H3 end',
 'strike.H3'
].join(' '),solo:[
 'move.H9 lightning.H8 end move.G8 lightning.H8 end',
 'move.D8 ember.D5 end move.D6 strike.D5 end',
 'move.F5 lightning.F6 end move.G5 lightning.H5 end',
 'move.I4 ember.K5 end move.I2 strike.H2 end',
 'strike.H2 move.H2 end move.I3 strike.H3 end',
 'strike.H3 move.H2 end strike.H3 move.G3 end',
 'strike.H3 move.I2 end move.I3 strike.H3'
].join(' ')};
export const team=id=>id==='glassfen'||id==='scales'?[]:isWinter(id)?north:southParty;
export const trophies=won=>['bell','thresh'].filter(id=>won.includes(id));
