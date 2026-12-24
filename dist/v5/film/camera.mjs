// Authored moves that open on bare stone, by film and shot. The end of the
// move stays as written.
const openings={
 // 'Waste Paper': start high enough to see the sacks and doors over the plinth.
 'mill-in':{1:[[-1.95,2.05,-5.25],0,4.5,-.16,.21]}
};
export function reframe(film,shot){
 const from=openings[film]?.[shot.index];
 return from?{...shot,from}:shot;
}

// A held frame still breathes, and each cut settles into place. Reduced
// motion keeps the authored composition exactly.
export function breathe(view,{time,local,reduce}){
 if(reduce||!view)return view;
 const settle=Math.exp(-Math.max(0,local)/.42);
 const [x,y,z]=view.look,sway=view.span*.0022;
 return {...view,
  look:[x+sway*Math.sin(time*.53+1.1),y+sway*Math.sin(time*.81),z],
  yaw:view.yaw+.0065*Math.sin(time*.39),
  pitch:view.pitch+.0035*Math.sin(time*.57+.8),
  span:view.span*(1+.028*settle)};
}
