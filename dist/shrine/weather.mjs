// The map and saved turn completely determine the forecast. Replaying a
// command, loading a save and inspecting an enemy all see the same sky.
function cycle(lengths,opening=false,rain='Flooded crossing'){
 const names=['Clear','Storm','Fog'];
 return lengths.flatMap((length,index)=>Array.from({length},(_,i)=>{
  const weather=names[index],next=names[(index+1)%3],remaining=length-i;
  const phase=[opening?'Dusk':'Dawn','Night','Late night'][index];
  const effect=['Full sight',rain,'Reduced sight'][index];
  const text=effect+' · '+next.toLowerCase()+' in '+remaining+(remaining===1?' turn':' turns');
  return Object.freeze({phase,weather,text,next,remaining,storm:index===1,fog:index===2});
 }));
}
const opening=cycle([3,3,3],true);
const glassfen=cycle([3,3,3]),basilica=cycle([2,3,2]);
// A ferry crossing begins under fog and the sluice opens during a flood.
// Rotate the same forecasts that power the sight, spell and flood rules.
function rotate(list,first){
 const i=list.findIndex(phase=>phase.weather===first);
 return [...list.slice(i),...list.slice(0,i)];
}
const roads={
 ford:cycle([2,3,2]),ferry:rotate(cycle([3,3,2]),'Fog'),
 archive:cycle([2,1,4]),kiln:cycle([5,1,2],false,'Fires doused'),
 gate:rotate(cycle([3,2,1]),'Storm'),
 // Winter patrols keep different watches. The conditions stay in the
 // shared forecast so the director, movement and saved turns agree.
 scales:cycle([2,2,2],false,'Meltwater over the bridges'),
 furrow:cycle([5,2,1],false,'Wheat fires doused'),
 orchard:rotate(cycle([3,2,3],false,'Marsh paths flooded'),'Fog'),
 weir:rotate(cycle([3,3,1],false,'Sluice bridges submerged'),'Storm'),
 mill:cycle([3,2,2],false,'Mill bridges flooded'),
 letter:cycle([4,1,2],false,'Star pools overflowing'),
 rope:rotate(cycle([4,2,2],false,'Low crossings flooded'),'Fog'),
 honey:cycle([3,1,2],false,'Spring paths flooded'),
 saltroad:cycle([2,3,1],false,'Brine over the fords'),
 gorge:rotate(cycle([2,1,4],false,'Ravine flooded'),'Fog')
};
export function sky(s){
 const turn=Math.max(1,Math.trunc(s.turn)||1);
 if(Object.hasOwn(roads,s.road)){
  const forecast=roads[s.road];
  return forecast[(turn-1)%forecast.length];
 }
 if(turn<=opening.length)return opening[turn-1];
 const timeline=s.boss?basilica:glassfen;
 return timeline[(turn-opening.length-1)%timeline.length];
}
