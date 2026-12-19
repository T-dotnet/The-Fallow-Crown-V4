// A quote uses a private, restored copy. Only the town commits the result.
import {labels,recipes,restoreCompany} from './gear.mjs';
export {labels,recipes};

export function craft(profile,id){
 const reject=reason=>({ok:false,reason,next:profile});
 const recipe=recipes.find(r=>r.id===id);
 if(!recipe)return reject('Choose a pattern.');
 const next=restoreCompany(profile,profile?.varda);
 if(next.crafted.includes(id))return reject(recipe.name+' is already in your gear.');
 const needs=Object.entries(recipe.needs);
 const missing=needs.filter(([key,n])=>next.materials[key]<n)
  .map(([key,n])=>labels[key]+' × '+(n-next.materials[key]));
 if(next.silver<recipe.cost)missing.push((recipe.cost-next.silver)+' silver');
 if(missing.length)return reject('Still needed · '+missing.join(' · '));
 for(const [key,n] of needs)next.materials[key]-=n;
 next.silver-=recipe.cost;
 next.crafted.push(id);
 // Recipes using a captured item always replace it in the same slot.
 next[recipe.slot]=id;
 return {ok:true,reason:'',next};
}
