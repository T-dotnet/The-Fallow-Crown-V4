// The round starts at one. Mission upkeep runs after the enemy phase and
// advances that clock before it can end the fight. Never charge the player
// for the next turn when no orders were possible on it.
export function roundsPlayed(s){
 const held=s.road==='scales'&&s.foes.some(foe=>foe.hp>0);
 const completed=s.result==='win'&&(s.road==='gate'||s.road==='saltroad'||held);
 const expired=s.result==='loss'&&s.hp>0&&['scales','ferry','honey'].includes(s.road);
 return completed||expired?Math.max(1,s.turn-1):s.turn;
}
