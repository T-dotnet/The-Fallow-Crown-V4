// Let the first character lead the reveal. The focal points are resolved by
// cinema-stage as the actors walk, so a pose change carries the lens too.
const arrivals={
 'glassfen-in':{
  0:{from:['mara',.931,3.427,.739,.157,-.154],to:['mara',1.167,2.377,1.01,.084,-.123],fit:.617},
  1:{from:['mire',.921,3.931,-.637,.135,.113],to:['mire',1.18,1.671,-1.32,.063,.054],fit:.627},
  2:{from:['mara',1.094,2.521,.958,.104,-.107],to:['mara',1.309,1.317,1.217,.025,-.067],fit:.632},
  3:{from:[[2.6,3.35,-3.95],-.36,5.142,-.557,.103],to:[[2.6,3.35,-3.95],.05,3.121,-.301,.067],fit:.645},
  4:{from:['mire',1.421,2.311,-1.942,.08,.155],to:['mire',1.344,2.064,-1.633,.045,.047],fit:.642}
 },
 'ford-in':{0:{from:['thorn',.67,3.818,-.631,.207,.082],to:['mire',1.021,5.31,-.402,.19,.069],fit:.713}}
};
export function followsActor(film,shot){
 return !!arrivals[film]?.[shot.index];
}
const openings={
 // 'Waste Paper': start high enough to see the sacks and doors over the plinth.
 'mill-in':{1:[[-1.95,2.05,-5.25],0,4.5,-.16,.21]}
};
export function reframe(film,shot){
 if(followsActor(film,shot))return {...shot,...arrivals[film][shot.index]};
 const from=openings[film]?.[shot.index];
 return from?{...shot,from}:shot;
}

// Drift on the camera's own axes. In dialogue, arc gently around the
// subject and come to rest at the authored end frame. Leave object inserts,
// long establishing moves and the reduced-motion composition alone.
export function breathe(view,{time,local,reduce,shot}){
 // Some authored moves (the close-up of Petar's knots) span two lines.
 // Don't start another camera move at the change of speaker.
 if(reduce||!view||view.continuous)return view;
 const settle=Math.exp(-Math.max(0,local)/.42);
 const [x,y,z]=view.look,sway=view.span*.0022;
 const p=shot?Math.min(1,Math.max(0,local/shot.duration)):0;
 const close=Math.min(1,Math.max(0,(4.5-(view.width??view.span))/2.5));
 const arc=(shot?.caption||shot?.speaker)?Math.sin(Math.PI*p)**2*close:0;
 // Choose the side once per shot, including moves that cross yaw zero.
 const side=shot?.from?(shot.from[3]<0?-1:1):(shot?.index%2?-1:1);
 const across=sway*Math.sin(time*.53+1.1)+side*.009*view.span*arc;
 return {...view,
  look:[x+across*Math.cos(view.yaw),y+sway*Math.sin(time*.81),z-across*Math.sin(view.yaw)],
  yaw:view.yaw+.0065*Math.sin(time*.39)+side*.046*arc,
  pitch:view.pitch+.0035*Math.sin(time*.57+.8)-.009*arc,
  span:view.span*(1+.028*settle-.024*arc)};
}
