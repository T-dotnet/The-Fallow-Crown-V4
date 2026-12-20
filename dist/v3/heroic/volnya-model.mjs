// A complete unmounted Volnya. The root is deliberately owned by the caller:
// never overwrite a summoner's scale, a film's bank, or the board's origin.
import {Vector3} from '../../shrine/vendor/three.module.min.js';
import {group,TAU,PI,sin,cos,front,smooth,METAL,ENAMEL,GLOW} from '../../shrine/forge.mjs';
import {piece,cabochon,foil,dial,sides,azure,water,cyan,ice,mist,copper,gold,leaf,ruby} from './volnya-gold.mjs';
import {visage} from './volnya-head.mjs';
import {body} from './volnya-body.mjs';
import {wings} from './volnya-wings.mjs';

const zero=[0,0,0];
function stone(m){
 // A faceted thunderstone, with its own continuous crescent of gold.
 const cage=m.lathe(zero,[[-.327,.016],[-.186,.153],[-.076,.204],[.119,.174],[.263,.08],[.341,.012]],
  (j,i)=>[azure,ice,cyan,mist,ice,water][(i+j)%6],GLOW,7,.21,.076);
 for(let i=0;i<7;i++)m.tube(cage.map(row=>row[i]),[.022,.013,.008,.007,.024,.016],i%2?gold:leaf,METAL,5);
 for(const d of sides){
  const base=[0,d*.308,0];
  m.rod(base,[0,d*.419,0],.083,.011,gold,METAL,8);
  m.oval(base,[.064,.059,.067],leaf,METAL,6,3);
 }
 foil(m,[0,-.213,.181],[0,.136,.217],.082,front,leaf,GLOW);
}
function helix(m){
 dial(m,zero,.473,24,false);
 // Two spillways wrap the charge in opposite directions.
 for(const d of sides){
  const wire=Array.from({length:22},(_,j)=>{
   const a=j*TAU/21;
   return [.408*sin(a),.403*cos(a),d*.136*sin(2*a)];
  });
  m.tube(wire,.018,d===1?gold:copper,METAL,5);
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4,p=[sin(a)*.441,cos(a)*.441,.012];
  cabochon(m,p,front,.035,.043,i%2?ice:ruby,i%2?GLOW:ENAMEL);
 }
}
function heart(root,paint,sign){
 const rig=group(root),west=sign<0;
 rig.name=west?'West coil':'East coil';
 const core=piece(rig,paint,'Thunderstone',stone);
 const hoop=piece(rig,paint,'Lightning cage',helix);
 return {core,rig,move({time:t,beat,fall,left,right,west:a,east:b,leftGround,rightGround,westStep,eastStep},hurt){
  const crack=west?left:right,cast=west?a:b;
  const ground=west?leftGround:rightGround;
  const step=west?westStep:eastStep;
  const wave=beat*sin(2.37*t-.342*(west?11:27));
  rig.visible=crack<.984&&fall<.592;
  rig.position.set((3-.317*step)*sign+.029*wave+.061*sign*cast-.096*sign*hurt,
   .298+.066*wave+.142*cast+.103*hurt-.648*crack*crack,1.012+.186*cast-.156*hurt-.062*crack-.161*step);
  rig.rotation.set(.16+.141*cast-.116*wave,-.128*sign+.226*hurt,.391*sign*hurt);
  const k=1+.101*cast+.188*hurt-.161*ground;
  core.scale.setScalar(k*(1-.98*smooth(0,.633,crack))*(1-.386*ground));
  core.rotation.y=sign*(t*.626+cast*1.584+crack*3.101);
  hoop.rotation.set(.084*wave+.061*beat,.417*beat*cos(t*.616)+sign*crack*1.423,
   sign*(.199*t+1.549*cast+crack*2.186));
  hoop.scale.setScalar(k*(1-.936*smooth(.389,1,crack)));
 }};
}

export function makeVolnya(art,{parent=art.solids}={}){
 const root=group(parent),paint=art.paint;
 root.name='Volnya · The Storm Coil';
 const figure=group(root),snake=body(figure,paint),fans=wings(figure,paint),mask=visage(figure,paint);
 const gears=sides.map(s=>heart(figure,paint,s));
 const p=new Vector3(),sockets={
  boss:[mask.skull,[0,.104,.192]],mouth:[mask.skull,mask.muzzle],
  crown:[mask.skull,[0,1.183,-.06]],left:[gears[0].rig,zero],right:[gears[1].rig,zero],
  west:fans.hands[0].tip,east:fans.hands[1].tip
 };
 let disposed=false;
 function anchor(key){
  const socket=sockets[key];
  return !disposed&&socket?socket[0].localToWorld(p.fromArray(socket[1])).toArray():undefined;
 }
 // Time is in seconds. All action envelopes except yaw (radians) and
 // phase (0 sealed, 1 open, 2 enraged) are absolute, normalised amounts.
 function pose({time=0,spread=1,beat=1,charge=0,cry=0,lunge=0,yaw=0,hit=0,fall=0,phase=0,
  left=0,right=0,west=0,east=0,leftHit=0,rightHit=0,reduce=false,bank=0,ground=0,
  leftGround=0,rightGround=0,westStep=0,eastStep=0,dais=0}={}){
  if(disposed)return;
  if(reduce){time=0;beat=bank=0}
  const state={time,spread,beat,charge,cry,lunge,hit,fall,phase,left,right,west,east,bank,ground,leftGround,rightGround,westStep,eastStep};
  const t=time,look=t%8.347,study=smooth(.832,1.761,look)*(1-smooth(2.222,3.789,look));
  const idle=beat*(1-.814*charge-.734*lunge)*(1-fall);
  const drift=.147*sin(t*1.013)-.191*study;
  const aim=yaw+idle*(.164*sin(t*.762)-.263*study)-.056*hit+.317*fall;
  const rear=charge*(1-.741*lunge);
  const skull=mask.skull;
  skull.position.set(idle*drift+.474*lunge*sin(aim)+.123*hit-.348*fall,
   2.38+idle*.106*sin(t*1.683)+.416*rear-.32*lunge+.083*hit-1.618*fall-.562*ground*(1-fall),
   .05+idle*.094*cos(t*.964)-.324*rear+.381*lunge-.318*hit+.196*fall-.611*ground);
  skull.position.y+=dais*(.089+.374*lunge);
  skull.position.z-=dais*(.168+.42*lunge);
  skull.rotation.set(.044+.046*idle*cos(t*1.513)-.236*rear+.173*lunge-.195*hit+.402*fall,aim,
   idle*.054*sin(.983*t)+.119*hit-.471*fall+bank*.241,'YXZ');
  mask.move(state);
  snake(state,skull.position);
  fans.move(state);
  gears[0].move(state,leftHit);gears[1].move(state,rightHit);
  // Only the free figure moves in the final plunge. Its parent can be
  // attached to the fixed altar or to the travelling bone of a summon.
  const sink=smooth(.612,1,fall);
  figure.position.set(-.262*sink,-1.983*sink,-.697*sink);
  figure.rotation.z=-.367*sink;
  figure.scale.setScalar(1-.872*sink);
  figure.visible=fall<.994;
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  const resources=new Set();
  root.traverse(n=>{if(n.geometry)resources.add(n.geometry)});
  for(const g of resources)g.dispose();
  root.removeFromParent();
 }
 pose();
 return {root,pose,anchor,dispose};
}
