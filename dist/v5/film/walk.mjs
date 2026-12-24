// A film walk plants its boots on the ground it crosses, as the V4 field
// does. The whole route is rebuilt from its ends, so a seek matches.
export function walkRoute(from,to,facing,arrival,progress){
 const distance=Math.hypot(to[0]-from[0],to[2]-from[2]);
 const steps=Math.max(1,Math.round(distance));
 const points=Array.from({length:steps+1},(_,i)=>from.map((v,j)=>v+(to[j]-v)*i/steps));
 return {travel:steps*progress,footing:{points,facing,arrival}};
}
