// Volnya on Stormlift. The encounter service owns the clock and the board.
// The same unmounted, stateless rig is available to films and summons.
import {PI,clamp,sin,mix,smooth} from '../../shrine/forge.mjs';
import {makeVolnya} from './volnya-model.mjs';
import {lights,pulse} from './volnya-light.mjs';
export {makeVolnya};

const actor=(s,id)=>s?.units?.find(u=>u.id===id);
const hit=(e,id)=>e?.hits?.find(h=>h.id===id);
const lethal=h=>h?.dead||h?.hp===0;
const recoil=(h,t)=>h?.damage>0?pulse(.404,.509,.576,.871,t):0;

// Make space for a fighter on the step beside a live coil. Reserve the
// route before the first stride and let it go as the last boot clears it.
function clearance(s,e,t,tiles){
 const travel=e?.kind==='move';
 if(s.units.some(u=>u.hp&&u.side==='hero'&&(!travel||u.id!==e.actor)&&tiles.includes(u.at)))return 1;
 if(!travel)return 0;
 const from=tiles.includes(e.from),to=tiles.includes(e.to);
 if(!from&&!to&&!e.path?.some(id=>tiles.includes(id)))return 0;
 return (from?1:smooth(0,.177,t))*(to?1:1-smooth(.824,1,t));
}

function part(board,s,e,t,id,index){
 const u=actor(s,id),h=hit(e,id),dead=u?.hp===0,relay=board.relays[index+1];
 const breaking=!dead&&(lethal(h)||actor(e?.frame,id)?.hp===0);
 const down=dead?1:breaking?smooth(.454,.961,t):0;
 const arc=e?.kind==='sweep'&&e.actor===id;
 const ground=s.bells?.includes(relay)?1:e?.kind==='charge'&&e.to===relay?smooth(.294,.736,t):0;
 return {broken:down,breaking,ground,hit:recoil(h,t),tile:board.spawn[id],
  charge:arc?pulse(.063,.336,.409,.698,t)*(1-.544*ground):0};
}

export function makeLord(art,board){
 const rig=makeVolnya(art),{root,anchor}=rig;
 const air=lights(art,board,anchor);
 const home=board.point(board.spawn.boss);
 root.position.set(...home);
 let disposed=false;
 function update(s,e,t=0,time=0,reduce=false,view){
  if(disposed)return;
  const intro=e?.kind==='entrance'&&t<1,breach=e?.kind==='breach',death=e?.kind==='win';
  const expose=breach&&e.heroic==='expose',rage=breach&&e.heroic==='enrage';
  const tempest=e?.kind==='decree'&&e.actor==='boss',arc=e?.kind==='sweep';
  const clock=reduce?0:time,live=reduce?0:1;
  const a=actor(s,'boss'),h=hit(e,'boss');
  const west=part(board,s,e,t,'left',0),east=part(board,s,e,t,'right',1);
  // Preserve continuity from the lethal hit into the following win clip.
  // An old completed journal may be opened without either clip.
  const sink=death?mix(.193,1,smooth(.038,.889,t)):s.result==='win'?1:
   a?.hp===0 ? .193 : lethal(h) ? .193*smooth(.536,.993,t) : 0;
  const fall=reduce?Number(sink>.587):sink;
  const ground=expose?smooth(.241,.698,t):s.phase?1:0;
  const phase=expose?ground:rage?1+smooth(.144,.532,t):s.phase??0;
  const shake=live*(recoil(h,t)+.341*(west.hit+east.hit));
  const lunge=tempest?pulse(.346,.482,.607,.879,t):0;
  const release=tempest?pulse(.214,.432,.566,.834,t):
   intro?pulse(.112,.206,.298,.487,t):breach?pulse(.183,.317,.454,.728,t):0;
  const charge=tempest?pulse(.036,.303,.344,.521,t):
   intro?pulse(.013,.113,.154,.231,t):breach?pulse(.017,.197,.279,.53,t):0;
  const side=arc?e.actor==='left'?-1:1:0;
  let aim=0;
  if((tempest||arc)&&board.point(e.to)){
   const yaw=board.aim(board.spawn.boss,e.to);
   aim=clamp(yaw,-.832,.832)*pulse(.033,.272,.593,.957,t)*(arc?.476:1);
  }
  if(intro)aim=-.473*(1-smooth(.002,.287,t))+.139*pulse(.273,.417,.499,.793,t);
  const unfold=intro?.074+.926*smooth(.007,.231,t):1;
  const spread=live?clamp(unfold-.408*charge-.189*ground-.174*side*side+.194*lunge):1;
  const stride=reduce?Number(t>=.5):t;
  rig.pose({time:clock,reduce,spread,charge:live*charge,ground,lunge:live*lunge,yaw:live*aim,phase,fall,
   westStep:clearance(s,e,stride,['C3','C4']),eastStep:clearance(s,e,stride,['K3','K4']),
   dais:clearance(s,e,stride,board.dais||['F4','G4','H4']),
   bank:live*(side*.173*pulse(.092,.303,.431,.877,t)+(intro?.083*sin(PI*t*2):0)),
   cry:live*clamp(release+.472*shake+.21*(west.charge+east.charge)),
   hit:clamp(shake),left:west.broken,right:east.broken,west:live*west.charge,east:live*east.charge,
   leftGround:west.ground,rightGround:east.ground,leftHit:live*west.hit,rightHit:live*east.hit});
  air.update({e,t,time:clock,view,phase,reduce,fall,parts:[west,east],charge});
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  rig.dispose();air.dispose();
 }
 return {root,anchor,update,dispose};
}
