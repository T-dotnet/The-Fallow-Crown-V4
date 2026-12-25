import {keyOrder} from '../v2/controls.mjs';

// One continuous camera move, in the same world coordinates as the court.
// The first composition takes its height from a real figure on the ridge.
// Offsets include the drop to the foreground and room for the skyline.
const openings={
 //          actor       x      y     z     yaw   pitch  narrow  wide  height
 quarry:    ['extra',   .91, 1.56, 1.35,  -.38,  .276,  7.52,  11.84, 7.87],
 rimeway:   ['extra', -1.48, 1.62, 1.28,  -.46,  .286,  7.37,  12.35, 7.12],
 stormlift: ['thorn',  1.12, 1.51,  .95,  -.41,  .243,  7.82,  12.46, 7.88],
 kiln:      ['mire',  -1.16,  .87, -.22,   .44,  .274,  7.42,  11.91, 7.52],
 mooring:   ['extra',  -.49,  .86, 1.55,   .39,  .314,  8.16,  12.45, 7.44],
 firebird:  ['boss',    .08, 3.47,  .26,   .31,  .214, 11.82,  15.62, 9.16],
 rampart:   ['boss',   -.12, 2.08,  .51,  -.48,  .243,  7.15,  10.77, 6.97],
 seedvault: ['boss',  -1.29, 2.04, 1.05,   .44,  .304,  8.66,  13.95, 8.95],
 daybreak:  ['boss',    .17, 3.04,  .51,  -.34,  .232,  8.88,  13.46, 9.94]
};
export const approachDuration=2.86;
const heroicOpenings={
 quarry:['boss',0,3.04,.45,.32,.231,8.2,13.8,8.9],
 rimeway:['boss',0,4.14,.15,-.28,.217,9.44,15.46,10.32],
 stormlift:['boss',0,2.05,.2,-.37,.22,7.8,13.3,7.2],
 daybreak:['boss',0,3.54,.47,.316,.231,11.87,16.33,10.92]
};
const mix=(from,to,t)=>from+(to-from)*t;
function ease(a,b,t){
 const k=Math.min(1,Math.max(0,(t-a)/(b-a)));
 return k*k*(3-2*k);
}
export function shouldApproach({capture,held,reduce,cinema}){
 // The first paint already checkpoints the formation, including an empty
 // order list. A visit to the village or a reload must not replay the shot.
 return !capture&&!held&&!reduce&&cinema!==false;
}

// Keep the real HUD in layout so the last pose already fits its rails.
// Consume the skip before the first finger can become a pick on the court.
export function stageApproach(root,canvas,ui,skip){
 const events=new AbortController(),hud=root.querySelector('#hud');
 const options={capture:true,signal:events.signal,passive:false};
 const label=canvas.getAttribute('aria-label');
 root.classList.add('approaching');
 hud.inert=true;
 canvas.setAttribute('aria-label','Opening view of the battlefield. Tap or press Space to skip.');
 function interrupt(e){
  if(e.defaultPrevented||e.target.closest?.('#persistence'))return;
  if(e.type==='keydown'){
   if(e.repeat||!keyOrder(e,ui)&&!keyOrder(e,{busy:true}))return;
  }else if(e.type==='wheel'&&(e.ctrlKey||e.metaKey))return;
  if(e.cancelable)e.preventDefault();
  e.stopImmediatePropagation();
  if(e.type==='pointerdown')try{canvas.setPointerCapture(e.pointerId)}catch{}
  skip();
 }
 root.addEventListener('pointerdown',interrupt,options);
 root.addEventListener('wheel',interrupt,options);
 canvas.addEventListener('click',interrupt,options);
 canvas.ownerDocument.defaultView.addEventListener('keydown',interrupt,options);
 return natural=>{
  events.abort();
  hud.inert=false;
  root.classList.remove('approaching');
  if(natural)root.classList.add('arrived');
  canvas.setAttribute('aria-label',label);
 };
}

export function approachView(board,state,home,ratio,progress){
 const set=board.rig??board.id;
 const plan=(board.heroic&&heroicOpenings[set])||openings[board.dungeon?'kiln':set];
 if(!plan||progress>=1)return home;
 const t=Math.max(0,progress);
 const [actor,x,y,z,yaw,pitch,narrow,wide,height]=plan;
 const at=board.point(state.units.find(u=>u.id===actor)?.at||board.spawn[actor]);
 const party=state.units.filter(u=>u.side==='hero').map(u=>board.point(u.at));
 const target=[at[0]+x,at[1]+y,at[2]+z];
 const centre=target.map((_,i)=>party.reduce((sum,p)=>sum+p[i],0)/party.length);
 // Let the audience see the approach behind the party. The leading edge
 // of the board stays below their feet, including on a wide phone.
 // On a phone the phoenix and the party share the portrait composition.
 // Leave the crest above the aisle as the focus descends to the company.
 const crest=board.id==='firebird'||board.heroic?1-ease(.82,1.17,ratio):0;
 // Keep Dask in the upper frame on the way down the steps to the heroes.
 const rise=actor==='boss'&&board.id!=='firebird'?ease(.86,1.51,ratio):0;
 const hart=board.heroic&&set==='rimeway',wolf=board.heroic&&set==='daybreak';
 const near=[centre[0]*.91,centre[1]+1.26+crest*2.36+rise*.76,centre[2]-.82];
 if(board.heroic){
  // Hold the crown in frame as the party comes into view on a wide
  // display. A low dive to the boots would lose the boss mid-entrance.
  if(hart||wolf)near[1]=5.04;
  else near[1]+=ease(.96,1.58,ratio)*(set==='stormlift'?1.67:2.47);
  near[2]-=1.38;
 }
 const travel=ease(.046,.724,t),settle=ease(.564,1,t);
 const look=target.map((start,i)=>mix(mix(start,near[i],travel),home.look[i],settle));
 if(hart)look[1]+=.54*ease(.11,.34,t)*(1-ease(.5,.8,t));
 if(wolf)look[1]+=.835*ease(.064,.373,t)*(1-ease(.504,.817,t));
 const aspect=ease(.52,1.52,ratio);
 const opening=Math.max(mix(narrow,wide,aspect),height*ratio);
 // Leave room for the lifted tines as Iney rears, including square
 // screens in the gap between the portrait and landscape framing.
 const company=hart?Math.max(9.83,14.07*ratio):wolf?Math.max(13.71,15.23*ratio):
  Math.max(mix(7.36,10.87,aspect),(6.26+crest*8.98+rise*(board.heroic?6.48:2.7))*ratio);
 // Blend magnification logarithmically so the pullback doesn't accelerate
 // on short screens, where the rails leave less of the court exposed.
 const width=mix(Math.log(opening),Math.log(company),ease(.05,.695,t));
 const span=Math.exp(mix(width,Math.log(home.span),ease(.451,1,t)));
 // The film covers Dask's change. Start the battle on the emerging
 // black mane, so skipping the film never opens on an empty terrace.
 return {look,span,...(board.heroic?{entrance:wolf?mix(.24,1,t):t}:{}),
  yaw:mix(mix(yaw,-yaw*.58,ease(-.07,.807,t)),home.yaw,ease(.602,1,t)),
  pitch:mix(mix(pitch,.425,ease(.06,.746,t)),home.pitch,ease(.537,1,t))};
}
