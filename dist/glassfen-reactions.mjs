import {mapFor,wet,foeAt} from './glassfen-engine.mjs';
export const defenses=['parry','dodge','counter'];
export function react(s,foe,kind,amount){
 const guard=s.guard;
 if(!defenses.includes(guard))return null;
 const melee=kind==='charge';
 if(!melee&&guard!=='dodge')return null;
 s.guard=null;
 const from=s.at;
 if(guard==='dodge'){
  const dest=mapFor(s)[from].to.find(id=>!wet(s,id)&&!foeAt(s,id));
  if(dest)s.at=dest;
  return {kind:guard,id:'mara',at:from,from,to:s.at,foe:foe.name,damage:0,defended:true,path:dest?[from,dest]:undefined};
 }
 if(guard==='parry')return {kind:guard,id:'mara',at:from,from:foe.at,to:from,foe:foe.name,damage:0,defended:true};
 const retaliation=Math.min(6,foe.hp);foe.hp-=retaliation;
 const damage=Math.min(s.hp,Math.ceil(amount*.45));s.hp-=damage;
 return {kind:'counter',id:'mara',from,at:foe.at,to:foe.at,foe:foe.name,hits:[foe.id],defeated:foe.hp<=0?[foe.id]:[],
  damage,retaliation,defended:true};
}
export function arm(s,mode){
 if(!defenses.includes(mode)||s.result||s.acted)return false;
 s.acted=true;s.guard=mode;return true;
}
