import {reward,restoreProfile} from './jobs.mjs';

// A reload or a manual slot may remember the last move. Validate the move
// against the current rules and the complete purse before restoring Undo.
// A later trade, job change or order must never be unwound with it.
function same(a,b){
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
}
export function reversal(undo,vm,{restore,configure,issue}){
 const {key,to}=undo||{};
 if(!undo?.s||!undo.profile||typeof to!=='string'||typeof key!=='string'||! /^(move(-[a-z]+)?|jump)$/.test(key)||vm.s.result)return null;
 const profile=restoreProfile(undo.profile);
 const s=configure(restore(undo.s),profile);
 const result=issue(s,key,to);
 if(!result||!same(result.state,vm.s)||!same(result.events.reduce(reward,profile),vm.profile))return null;
 const heads={...vm.heads};
 for(const id of Object.keys(heads))if(Number.isFinite(undo.heads?.[id]))heads[id]=undo.heads[id];
 return {s,heads,profile,key,to};
}
