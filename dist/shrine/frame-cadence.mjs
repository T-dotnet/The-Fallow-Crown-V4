// Measure from scheduled frames, not the last display callback. At 60 Hz
// a pair of 16.66 ms frames can otherwise miss a 30 Hz cutoff. A long
// pause or rate change starts a fresh schedule without a burst of draws.
export function cadence(){
 let due=null,rate;
 return (now,force=false,hz=60)=>{
  const interval=1000/hz;
  if(force||due===null||rate!==hz||now-due>=interval){
   rate=hz;due=now+interval;
   return true;
  }
  if(now+.5<due)return false;
  due+=interval;
  return true;
 };
}
