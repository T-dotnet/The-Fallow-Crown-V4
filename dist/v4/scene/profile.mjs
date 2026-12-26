// The plinth and camera share the same bevel. It is not a playable tile.
export const centre=[.19,-.86],size=[6.98,5.84],chamfer=1.31;
export const glassfen={id:'glassfen',act:1,name:'Glassfen',centre,size,chamfer,displayHeight};
export function outline(pad=0,y=0,{centre,size,chamfer}=glassfen){
 const x=size[0]+pad,z=size[1]+pad,k=chamfer+.586*pad;
 return [[-x,-z+k],[-x,z-k],[-x+k,z],[x-k,z],[x,z-k],[x,-z+k],[x-k,-z],[-x+k,-z]]
  .map(([a,b])=>[a+centre[0],y,b+centre[1]]);
}

// The malachite seam sits to the west of the last row of tiles. Leave
// water around both it and the two masons behind the lifting shear.
const quarryPeaks=[[-2.69,6.29,-6.65],[.79,7.08,-6.58],[3.36,6.28,-6.2],
 [5.06,6.78,-6.65],[-5.76,5.48,-4.45],[6.28,4.94,-4.03]];
export const quarry={
 id:'quarry',act:4,name:'Sunstone Quarry',centre:[-.18,-.89],size:[8.26,7.27],chamfer:1.32,
 displayHeight(c,s,cv,sv){
  return Math.max(...quarryPeaks.map(([x,y,z])=>y*cv-(x*s+z*c)*sv));
 }
};
export function quarryDisplay(board){
 return board.id==='quarry'&&!board.heroic&&globalThis.document?.documentElement?.dataset?.gallery!=='summons';
}

// The standalone Choir shares the flooded shrine's setting.
const choir={id:'choir',act:1,name:'The Sunken Choir',centre:[0,-.52],size:[9.74,7.06],chamfer:1.32,
 peaks:[[0,5.87,-6.4],[-4.93,4.83,-6.49],[4.93,4.83,-6.49],[7.54,5.89,-2.68],[-7.53,4.87,-1.18]]};

// Select by campaign as well as ID. Acts I and IV both have a kiln, and
// the four Heroic battles use different maps from their standard versions.
export async function profileFor(board,{encounter,gallery}){
 if(gallery)return null;
 if(encounter==='glassfen')return glassfen;
 if(!encounter)return choir;
 if(encounter==='lantern'||encounter==='dungeon'){
  if(board.dungeon?.diorama)return (await import('../../siege/fields/battle.mjs')).tray(board);
  if(quarryDisplay(board))return quarry;
  return (await import('./heights.mjs')).heightsProfile(board);
 }
 const district=encounter==='varda'?
  (await import('./capital.mjs')).capitalProfile(board):
  (await import('./valleys.mjs')).valleyProfile(board);
 // Keep a narrow line of gilding above the highest tide.
 return {...district,lift:Math.max(0,Math.max(...board.seaLevels)-.276)};
}

export function silhouette(profile,c,s,cv,sv){
 if(profile.displayHeight)return profile.displayHeight(c,s,cv,sv);
 let height=-Infinity;
 for(const [x,y,z] of profile.peaks)height=Math.max(height,y*cv-(x*s+z*c)*sv);
 return height;
}

// The high points at either end of the arcade and the back branches can
// clear the central crown in profile. Use the same cutaway as the masonry.
// Outer sprays of the willow with room for the sway of their tips.
const peaks=[[-2.49,5.32,-2.18],[-6.33,5.68,-1.59],[-7.26,4.81,-.49],
 [-6.01,5.65,.21],[-2.54,4.65,1.11]];
const arcade=[[2.666,5.935,-4.102],[-.72,5.12,-5.39],[5.92,5.12,-2.51]];
export function displayHeight(c,s,cv,sv){
 let height=-Infinity;
 const include=([x,y,z])=>{height=Math.max(height,y*cv-(x*s+z*c)*sv)};
 peaks.forEach(include);
 if(.917*c-.399*s>.45)arcade.forEach(include);
 return height;
}
