// Pick a command, never a target. All availability comes from the current
// encounter after resolving terrain, casualties and the objective.
export function nextOrder(state,actions,last=''){
 if(state.result)return '';
 const allies=state.allies||[];
 const actor=allies.find(a=>last==='move-'+a.id||last==='art-'+a.id);
 const command=a=>a.hp>0&&['move-'+a.id,'art-'+a.id].find(k=>actions[k]);
 const mara=['beacon','strike','move','jump'].find(k=>actions[k])||'';
 const ready=mara||Object.keys(actions).some(k=>actions[k]&&!k.startsWith('use-')&&!k.startsWith('move-')&&!k.startsWith('art-'));
 if(!actor&&ready)return mara;
 if(actor&&command(actor))return command(actor);
 // Continue along the row of portraits. A free item doesn't keep Mara
 // active. The player can still use the bag or end the turn manually.
 const start=actor?allies.indexOf(actor)+1:0;
 for(const a of allies.slice(start))if(command(a))return command(a);
 if(ready)return mara;
 for(const a of allies.slice(0,start))if(command(a))return command(a);
 return '';
}
export function quickAttack(state,mode,tile,targets){
 const ally=state.allies?.find(a=>mode==='move-'+a.id);
 const key=ally?'art-'+ally.id:'strike';
 if(mode.startsWith('art-')||!targets(state,key)[tile])return '';
 return key;
}
