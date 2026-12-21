import {isV4} from '../../v3/routes.mjs';

// Read the same projected turn as the forecast text. An enemy can move or
// fall during a handoff, so match its starting square first, then its ID.
export function hpForecast(s,projected,order,tile){
 if(!isV4())return {};
 const moving=order==='move'||order==='jump';
 const changes=[];
 for(const u of s.units){
  if(u.safe||!Number.isFinite(u.hp)||!(u.max>0)||moving&&u.id!==s.active)continue;
  const next=projected.units.find(n=>n.id===u.id);
  if(!next||next.safe||!Number.isFinite(next.hp)||next.hp===u.hp)continue;
  changes.push({u,to:next.hp});
 }
 const chosen=changes.find(({u})=>tile&&u.at===tile&&u.hp>0)
  ||changes.find(({u})=>u.id===s.active)
  ||changes.find(({u})=>u.side!=='enemy');
 if(!chosen)return {};
 const {u,to}=chosen;
 return {impact:{name:u.name||u.id,from:u.hp,to,max:u.max,only:changes.length===1}};
}

const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function impactBar({impact,copy,detail}){
 if(!impact)return '';
 const {name,from,to,max,only}=impact;
 const named=copy?.startsWith(name+' −')||only&&(copy||detail||'').includes(name);
 const label=named?'':escape(name);
 const percent=hp=>Math.max(0,Math.min(100,100*hp/max))+'%';
 return '<span class="v4-impact" data-change="'+(to<from?'loss':'gain')+
  '" style="--v4-from:'+percent(from)+';--v4-to:'+percent(to)+'">'+
  '<span>'+label+'</span><i aria-hidden="true"></i><span>'+from+' → '+to+' HP</span></span>';
}
