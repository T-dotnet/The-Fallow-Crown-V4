// The map and saved turn completely determine the forecast. Replaying a
// command, loading a save and inspecting an enemy all see the same sky.
function cycle(lengths,opening=false){
 const names=['Clear','Storm','Fog'];
 return lengths.flatMap((length,index)=>Array.from({length},(_,i)=>{
  const weather=names[index],next=names[(index+1)%3],remaining=length-i;
  const phase=[opening?'Dusk':'Dawn','Night','Late night'][index];
  const effect=['Full sight','Flooded crossing','Reduced sight'][index];
  const text=effect+' · '+next.toLowerCase()+' in '+remaining+(remaining===1?' turn':' turns');
  return Object.freeze({phase,weather,text,next,remaining,storm:index===1,fog:index===2});
 }));
}
const opening=cycle([3,3,3],true);
const glassfen=cycle([3,3,3]),basilica=cycle([2,3,2]);
export function sky(s){
 const turn=Math.max(1,Math.trunc(s.turn)||1);
 if(turn<=opening.length)return opening[turn-1];
 const timeline=s.boss?basilica:glassfen;
 return timeline[(turn-opening.length-1)%timeline.length];
}
