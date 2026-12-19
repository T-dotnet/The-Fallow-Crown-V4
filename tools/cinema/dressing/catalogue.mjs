// Build the public, V2 job comparison from the same schools as the fitting room.
// Only named gallery entries are exported. Never bundle the campaign catalogue.
import {jobs as outfits} from './portraits.mjs';
import {jobs,writ} from '../../../dist/varda/gear.mjs';
import {perkText,signatureCost,skillText} from '../../../dist/v2/acts/kit.mjs';
export function catalogue(){
 const publicJobs=jobs.filter(j=>!j.secret);
 if(publicJobs.length!==outfits.length)throw Error('Check the Wardrobe against the public schools.');
 return Object.fromEntries(outfits.map(({id,name,detail})=>{
  const j=publicJobs.find(j=>j.id===id);
  const sig=j?.skills.find(s=>s.type==='active');
  if(!j||name!==j.name||detail!==sig?.name)throw Error('Update the Wardrobe portrait for '+id);
  const gate=j===publicJobs[0]?'Starting job':j.requirement;
  return [id,{
   gate:j.id==='regent'?gate+' in Act III':gate,bonus:perkText(id)||j.perk,
   focus:sig.id===writ.id?writ.cost:signatureCost(sig.id),uses:sig.uses,
   skills:j.skills.map(s=>({name:s.name,info:skillText(s.id)||s.description,jp:s.cost}))
  }];
 }));
}
export const renderCatalogue=()=>`export default ${JSON.stringify(catalogue())};\n`;
