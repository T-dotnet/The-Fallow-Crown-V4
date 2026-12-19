// The bell queen's final command was to answer when anyone called for help.
// Damage uses the encounter's own resolver. Freeze the initial target list so
// the last seal breaking cannot spill damage into a newly exposed heart.
export function vesnaArt(s,e,damage){
 const sealed=s.boss&&s.foes.some(u=>u.id!=='heart'&&u.hp);
 const enemies=s.foes.filter(u=>u.hp&&(!sealed||u.id!=='heart'));
 const allies=s.allies.filter(u=>u.hp);
 const party=[s,...allies];
 const strength=s.boss?4:5;
 const heal=[];
 for(const a of party){
  const n=Math.min(5,a.max-a.hp);
  if(n>0){
   a.hp+=n;
   heal.push({id:a.id||'mara',amount:n,at:a.at});
   if(a===s)e.heal=(e.heal||0)+n;
  }
 }
 s.ward=true;
 e.restored=heal;
 for(const f of enemies)damage(s,e,f.id,strength);
 e.tiles=[...new Set([...party.map(a=>a.at),...e.damage.map(d=>d.at)])];
 const total=e.damage.reduce((n,d)=>n+d.amount,0);
 const parts=[];
 if(total)parts.push(total+' damage across '+e.damage.length+(e.damage.length===1?' target':' targets'));
 if(e.heal)parts.push('Mara +'+e.heal+' HP');
 const healed=heal.filter(a=>a.id!=='mara').map(a=>allies.find(u=>u.id===a.id).name.split(' ')[0]+' +'+a.amount);
 e.text=[...parts,...healed,'Ward'].join(' · ');
}
