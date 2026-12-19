// Each entry is a real entry point. Varda uses the shared V2 stage for both
// rulesets. The Sunken Choir is a standalone V2 demo, not a campaign save.
import {chapters as lantern,contracts} from '../../dist/lantern/story.mjs';
import {winterChapters} from '../../dist/shrine/winter-index.mjs';
import {roadIds} from '../../dist/shrine/road-board.mjs';
import {ids} from '../../dist/varda/maps.mjs';
import {campaignIds} from '../../dist/v2/acts/boards.mjs';

export function battleRoutes(filter=[]){
 const all=[];
 function register(edition,id,route){
  all.push({key:edition+':'+id,id,edition,route});
 }
 register(2,'choir','/v2/');
 for(const id of ['glassfen',...roadIds,'bell',...winterChapters]){
  register(1,id,'/glassfen-3d.html?battle='+id);
  if(id!=='glassfen'&&!campaignIds.includes(id))throw Error(id+' missing in V2');
  register(2,id,id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+id);
 }
 for(const id of ids)for(const v of [1,2])register(v,id,'/varda/?v='+v+'&screen=battle&battle='+id);
 for(const {id} of lantern)for(const v of [1,2])register(v,id,'/lantern/?v='+v+'&screen=battle&battle='+id);
 if(!filter.length)return all;
 register(3,'glassfen','/v3/glassfen/');
 for(const {id} of contracts)for(const v of [1,2])all.push({key:v+':village-'+id,edition:v,id,route:'/lantern/?v='+v+'&screen=battle&battle='+id});
 return filter.map(key=>{
  const item=all.find(x=>x.key===key);
  if(!item)throw Error('Unknown encounter '+key);
  return item;
 });
}
