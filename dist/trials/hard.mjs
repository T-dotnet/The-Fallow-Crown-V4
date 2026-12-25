// Hard Mode changes two things and nothing else: enemies stand longer and
// hit harder. A deployment carries the tag, so a battle in progress keeps
// the difficulty it began with and its orders replay to the same result.
export const toughness=1.75,ferocity=1.5;
export const endurance=(s,n)=>s?.hard?Math.ceil(n*toughness):n;

// Call once, after every enemy has taken the field.
export function toughen(s,profile){
 if(profile?.hard!==true)return s;
 s.hard=true;
 for(const u of s.units)if(u.side==='enemy'){
  u.max=endurance(s,u.max);u.hp=endurance(s,u.hp);
 }
 return s;
}
// Call on fresh warnings only. Weather, floods and falling rock belong to
// the place rather than the patrol, so they keep their usual force.
export function sharpen(s,intents){
 if(s.hard)for(const i of intents)if(i.power>0&&i.actor!=='field')i.power=Math.ceil(i.power*ferocity);
 return intents;
}
