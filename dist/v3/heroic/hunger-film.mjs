// The millers' account is a conversation at arm's length. Dolly from the
// last kernel to the span of the weir, then come all the way back. Keep the
// camera table independent of the renderer for illustrated playback.
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function curve(a,b,p){
 const k=Math.min(1,Math.max(0,(p-a)/(b-a)));
 return k*k*(3-2*k);
}
const stills={grain:.563,swallow:.807,transform:.69,fall:.91,release:.884,two:.84};
export function hungerView(b,plan,shot,progress,ratio,reduce=false){
 const {frame,index}=shot,{ending}=plan;
 const p=reduce?stills[frame]??.51:progress,t=curve(0,1,p);
 const [x,y,z]=b.point(b.spawn.boss);
 const at=(dx,dy,dz)=>[x+dx,y+dy,z+dz];
 const wolf=ending||index>6;
 // The lord and the wheels read these same two channels. Always supply
 // their resting values too, so seeking backwards restores the human.
 const cues={film:frame==='boss'?'claim':frame,filmProgress:p};
 if(ending){
  if(index>=2)cues.release=frame==='release'?p:1;
 }else if(!wolf)cues.entrance=frame==='transform'?p:0;
 function aim(centre,w,h,yaw,pitch,lift=.106,track){
  const span=Math.max(w,h*ratio),offset=-span/ratio*lift;
  const look=[centre[0],centre[1]+offset,centre[2]];
  return {look,yaw,pitch,span,...cues,...(track?{track,offset}:{})};
 }
 if(frame==='establish'){
  return aim(at(.28,1.08,-.06),21.28-3.04*t,15.46-4.18*t,-.427+.375*t,.47-.241*t,.016);
 }
 if(frame==='wide'&&!wolf){
  // Hold Dask high on the steps across Mara's shoulder.
  return aim(at(-.41,1.31,1.34),6.12-2.95*t,6.51-2.41*t,-.831+.52*t,.295-.174*t,.083);
 }
 if(frame==='mara'){
  const pos=b.point(ending?'F4':'F6');
  // On the landing her interlocutor is an arm's length behind the
  // camera axis. Shoot across his sleeve, clear of the red mantle.
  return aim([pos[0],pos[1]+1.204,pos[2]],.94-.24*t,1.16-.37*t,ending?1.208+.179*t:2.073+.25*t,
   ending?.265-.046*t:.097-.061*t,.119,'mara');
 }
 if(frame==='dask'){
  const final=ending&&index>6;
  return aim(at(-.07,1.988,.211),.683-.197*t,.982-.226*t,(ending?-.084:.222)-.334*t,
   .146+(ending?.118:0)-.063*t,final?.083:.097,'dask');
 }
 if(frame==='grain'){
  if(ending)return aim(at(-.11,1.594,.419),.658-.176*t,.61-.184*t,-.163+.22*t,.674+.198*t,.13,'palm');
  return aim(at(.082,1.821,.445),.547-.239*t,.558-.227*t,-.76+.467*t,.29-.163*t,.126,'grain');
 }
 if(frame==='swallow'){
  // Pause in profile at the last word. Leave room between the glove
  // and his lips for the kernel to cross the light.
  const close=curve(.27,.783,p);
  return aim(at(-.03,1.98,.253),.749-.395*close,.87-.435*close,-.612-.493*curve(.014,.751,p),
   .154-.057*t,.118,'mouth');
 }
 if(frame==='transform'){
  const rise=curve(.008,.58,p),unfold=curve(.162,.684,p),shock=curve(.695,.749,p)-curve(.749,.826,p);
  const look=at(0,1.683+2.01*rise+.34*unfold-.11*shock,.07+.267*rise);
  return aim(look,1.484+4.016*rise+8.14*unfold,1.745+6.04*rise+4.15*unfold,
   -.783+.983*t,.163+.184*rise-.155*unfold,.104-.057*rise);
 }
 if(frame==='boss')return aim(at(0,3.713,1.07),4.216-1.159*t,4.545-1.264*t,
  .54-.497*t,.177-.134*t,.125,'head');
 if(frame==='west')return aim(at(-5.79+1.423*t,1.183,-.31),6.38+.99*t,8.417+.3*t,
  -.397+.218*t,.285-.062*t,.059);
 if(frame==='aftermath')return aim(at(0,3.23,.73),14.236-4.512*t,12.068-2.384*t,
  -.318-.21*t,.357-.142*t,.04);
 if(frame==='fall')return aim(at(0,3.25-2.072*t,1.08),8.06-3.72*t,8.31-3.774*t,
  -.53+.337*t,.193+.213*t,.099,'head');
 if(frame==='release'){
  const fade=curve(.23,.951,p);
  return aim(at(-.067,1.73,.54),8.67-6.965*fade,7.893-5.683*fade,
   .409-.715*t,.364-.236*t,.071+.026*fade,'freed');
 }
 if(frame==='two')return aim(at(-.423,1.428,.417),2.651-1.025*t,2.649-.519*t,
  .469+.25*t,.345-.123*t,.132,'pair');
 if(ending){
  // The paired figures become small between the two wheels again.
  const retreat=curve(.051,.971,p);
  // On a phone finish at the outside of the wheels. The extra stretch
  // of river beyond the towers makes the last two figures disappear.
  const width=mix(17.92,21.83,curve(.48,.92,ratio));
  return aim(blend(at(-.381,1.165,.31),at(0,1.48,.61),retreat),mix(3.37,width,retreat),4.18+11.23*retreat,
   .826-.936*t,.216+.178*t,.094-.052*t);
 }
 return aim(at(.08,3.689+.217*t,.161),14.174+6.136*t,12.304+1.147*t,
  .385-.413*t,.356-.124*t,.045);
}
