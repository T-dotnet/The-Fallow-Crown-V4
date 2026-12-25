import {diorama} from '../v5/reactions.mjs';
import {hardOn} from '../trials/record.mjs';
// The sky is part of the encounter, not the clock. A restored order book and
// an aim preview always see the same conditions as the eventual cast.
const skies={C:'clear',R:'rain',T:'storm',N:'snow',H:'heat'};
const fronts={
 glassfen:'CRTCHC',ford:'RRCTCC',ferry:'CRTTRC',archive:'CNRCC',kiln:'HHCRC',gate:'CCTRRH',bell:'RRTCTC',
 scales:'NCCRN',furrow:'CCNNC',orchard:'NRCNN',weir:'CRTRN',mill:'NCCHC',letter:'CCRNC',rope:'NNTCN',
 honey:'HCCHN',saltroad:'HCRCN',gorge:'NCRTN',thresh:'CRNTCN',
 feast:'RRTCRC',witness:'CCHRC',dye:'RTCHCR',cistern:'CCNRC',glass:'NNCHC',hospice:'RCTCR',
 lastkey:'RTCRTC',courier:'CCNRC',salvage:'RTCRC',toll:'CCTRR',
 quarry:'CCHRC',rimeway:'NNCNR',stormlift:'TRCTC',firebird:'HHCRCH',
 rampart:'CRTRCC',seedvault:'NCCNH',daybreak:'RTCHCC',mooring:'RRTCC'
};
const descriptions={
 clear:'Wet foes freeze under ice and take +2 lightning. Fire deals 2 less to them.',
 rain:'Rain makes everyone wet. Ice freezes, lightning hits for +2 and fire spells cannot be cast.',
 storm:'A downpour soaks everyone. Ice freezes, lightning hits for +4 and fire spells cannot be cast.',
 heat:'Fire gains +2 against dry targets. Ice deals 1 less damage.',
 snow:'Snow adds 2 damage to ice. Fire deals 1 less damage. Wet foes still freeze.'
};
const types={
 fire:'fire',ember:'fire',pyre:'fire',
 ice:'ice',frost:'ice',whiteout:'ice',hook:'ice',
 storm:'storm',lightning:'storm',thunder:'storm',tempest:'storm',polestar:'storm',pin:'storm'
};
export const elementOf=order=>Object.hasOwn(types,order)?types[order]:'';
export const raining=sky=>sky==='rain'||sky==='storm';

export function weatherEdition(){
 const {edition,campaign,gallery}=globalThis.document?.documentElement?.dataset||{};
 return gallery!=='summons'&&(edition==='v3'||campaign==='true');
}
const active=s=>s?.weatherVersion===1;
const signed=n=>n>0?'+'+n:'−'+Math.abs(n);
// A manual slot can travel between V2 and V3. Choose the rules only
// when deploying a new party, never when replaying an existing journal.
// Only the formation carries this tag, not the jobs or shopping profile.
// Hard Mode travels the same way: chosen at deployment, then held.
export function battleWeather(formation,recorded){
 if(!formation)return formation;
 const {hard,reactions,...result}=underSky(formation,recorded);
 // Old orders must replay under their original combat rules.
 if(recorded===undefined?diorama():recorded?.reactions===1)result.reactions=1;
 return (recorded===undefined?hardOn():recorded?.hard===true)?{...result,hard:true}:result;
}
function underSky(formation,recorded){
 const enabled=recorded===undefined?weatherEdition():recorded?.weatherVersion===1;
 if(enabled){
  const result={...formation,weatherVersion:1};
  // An existing journal must keep its original neutral-only dice.
  if(recorded===undefined||recorded?.spiritVersion===1)result.spiritVersion=1;
  else delete result.spiritVersion;
  return result;
 }
 if(weatherEdition())return {...formation,weatherVersion:0};
 return formation;
}
const pattern=(s,b)=>b?.fronts||fronts[b?.id||s?.id||(typeof b==='string'?b:'glassfen')]||fronts.glassfen;
export function registerWeather(s,board,profile){
 if(profile?.reactions===1)s.reactions=1;
 if(profile?.weatherVersion===1||(profile?.weatherVersion==null&&weatherEdition())){
  s.weatherVersion=1;
  if(profile?.spiritVersion===1||profile?.weatherVersion==null)s.spiritVersion=1;
 }
 else if(weatherEdition())s.weatherVersion=0; // Pre-weather save, including its replay.
 return s;
}
export function weather(s,board){
 if(!active(s))return '';
 if(Object.hasOwn(descriptions,s?.sky))return s.sky;
 const series=pattern(s,board);
 return skies[series[Math.max(0,(s?.round||1)-1)%series.length]];
}
export function outlook(s,board){
 const now=weather(s,board);
 if(!now)return {now:'',next:'',inRounds:0,description:''};
 const series=pattern(s,board);
 const index=Math.max(0,(s?.round||1)-1);
 let inRounds=1;
 while(inRounds<series.length&&skies[series[(index+inRounds)%series.length]]===now)inRounds++;
 const next=skies[series[(index+inRounds)%series.length]];
 return {now,next,inRounds,description:descriptions[now],nextDescription:descriptions[next]};
}
function immersed(s,u,wet){
 return u?.at!=null&&!!wet?.(s,u.at);
}
export function soaked(s,board,unit,wet){
 const sky=weather(s,board);
 return !!sky&&!!unit&&(raining(sky)||immersed(s,unit,wet)||(unit.wetUntil||0)>=(s?.round||1));
}
// Call when a unit moves and before advancing the round. The next round
// remembers a crossing even if the tide recedes before the target acts.
export function trackWet(s,board,wet){
 const sky=weather(s,board);
 if(!sky)return;
 for(const u of s.units){
  if(!u.hp)continue;
  if(raining(sky)||immersed(s,u,wet))u.wetUntil=(s.round||1)+1;
  else if(u.wetUntil<(s.round||1))delete u.wetUntil;
 }
}
const neutral=Object.freeze({blocked:false,bonus:0,freeze:false,note:''});
export function elemental(s,board,order,unit,wet){
 const kind=elementOf(order),sky=weather(s,board);
 if(!sky||!kind)return neutral;
 const damp=soaked(s,board,unit,wet);
 if(kind==='fire'){
  if(raining(sky))return {blocked:true,bonus:0,freeze:false,note:sky==='storm'?'Storm puts out fire':'Rain puts out fire'};
  if(damp)return {blocked:false,bonus:-2,freeze:false,note:'Wet · −2 fire'};
  const burn=!!s?.fire?.[unit?.at],hot=sky==='heat';
  const bonus=(burn?2:0)+(hot?2:sky==='snow'?-1:0);
  return {blocked:false,bonus,freeze:false,note:bonus?(burn?'Flames':hot?'Heat':'Snow')+' · '+signed(bonus)+' fire':''};
 }
 if(kind==='ice'){
  const sheet=!!s?.ice?.[unit?.at];
  const bonus=order==='hook'?0:(sheet?2:0)+(sky==='snow'?2:sky==='heat'?-1:0);
  const hits=bonus?signed(bonus)+' ice':'';
  return {blocked:false,bonus,freeze:damp,note:[damp?'Wet · Freeze':sheet?'Ice':bonus?sky==='snow'?'Snow':'Heat':'',hits].filter(Boolean).join(' · ')};
 }
 const bonus=sky==='storm'?4:damp||sky==='rain'?2:0;
 return {blocked:false,bonus,freeze:false,note:bonus?(sky==='storm'?'Storm':'Wet')+' · +'+bonus+' lightning':''};
}
