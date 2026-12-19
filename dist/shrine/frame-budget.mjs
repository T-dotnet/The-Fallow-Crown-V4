// Keep a long frame or an orientation change from deciding image quality on
// its own. Sustained stalls on low-power devices need a quicker response than
// minor dips in frame rate. The budget is reset when the user changes modes.
export function frameBudget(){
 let samples=0,total=0,stalls=0,fast=0;
 function clear(){samples=0;total=0;stalls=0}
 function reset(){clear();fast=0}
 return {reset,sample(ms,quality){
  if(!(ms>0)||!Number.isFinite(ms))return quality;
  samples++;total+=Math.min(180,ms);
  stalls=ms>=112?stalls+1:0;
  if(stalls<6&&samples<42)return quality;
  const average=total/samples;
  if(average>54||stalls>=6){
   reset();return Math.max(.68,quality-.16);
  }
  // Recover gradually once three full windows have been smooth. A single
  // loading hitch or slow scene should not leave every later turn blurred.
  fast=average<37&&quality<1?fast+1:0;
  clear();
  if(fast===3){fast=0;return Math.min(1,Math.round((quality+.16)*100)/100)}
  return quality;
 }};
}
