// A second pass over the joint goals, before the shared IK and drapery solve.
// Sample from the order clock, never from the last frame. The trail sampler
// and the on-screen actor can visit these poses in entirely different orders.
import {Euler,Quaternion,Vector3} from '../shrine/vendor/three.module.min.js';
import {smooth} from '../shrine/forge.mjs';
import {companionBase} from '../shrine/motion.mjs';

const angles=new Euler(),rotation=new Quaternion();
function roll(grip,x,y,z){
 if(x||y||z)grip.multiply(rotation.setFromEuler(angles.set(x,y,z,'YXZ')));
}
const arc=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const cloth=(p,angle,loft)=>{
 p.trail=(p.trail||0)+angle;
 p.flex+=loft;
};

// The eyes lead the shoulders. Carry the weight on the rear heel while the
// point is still rising, then let the elbow get ahead of it. The target
// solver has the entire contact window to itself, including steep stairs.
function cut(a,p,t,kind){
 const thrust=kind==='spear',leap=kind==='lunge';
 const load=leap?0:arc(t,.012,.151,.195,.327);
 const drive=leap?0:arc(t,.174,.301,.318,.421);
 const wrist=arc(t,.478,.528,.544,.634);
 const carry=arc(t,.5,.62,.652,.798);
 const check=arc(t,.616,.755,.789,.961);
 const ease=arc(t,.773,.868,.893,1);
 const heft=a.id==='smith'?1.18:thrust?.79:1;
 const coil=load*heft,follow=carry*heft;
 p.x+=.019*coil-.014*follow;
 p.y-=.036*coil+.023*follow+.011*ease;
 p.z+=-.033*coil+.022*drive+.026*follow-.017*check;
 p.lean+=.075*coil-.058*drive+.062*follow-.049*check;
 p.turn+=.118*coil-.092*drive-(thrust?.032:.104)*follow+.085*check;
 p.tilt+=.047*coil-.036*follow+.028*ease;
 p.look+=-.155*coil+.123*drive+.112*follow-.076*check;
 p.pitch+=-.046*coil+.035*drive+.063*follow-.041*ease;
 p.roll+=-.051*coil+.046*check;
 // Pass outside the pinion on the sword arm as the elbow folds.
 p.hand.x+=.023*drive;
 p.hand.y+=-.024*load+.038*drive-.021*wrist+.047*check;
 p.hand.z+=-.024*drive-.029*wrist-.022*check;
 p.left.y+=.019*load+.027*ease;
 p.left.z+=.023*load-.031*follow;
 roll(p.sword,-.108*drive-.119*check+.046*ease,
      .104*load+(thrust?.057:.132)*wrist-.08*follow,.107*coil-.147*check);
 roll(p.shield,.081*load,-.099*follow,.067*check);
 // Cape and scarf keep travelling as the sword comes off the target.
 cloth(p,.083*coil-.134*follow+.053*ease,.067*drive+.129*follow-.031*ease);
}

function block(p,t,kind){
 const bash=kind==='bash',counter=kind==='counter',dodge=kind==='dodge';
 const gather=arc(t,.012,.129,.163,.305);
 const set=arc(t,.158,.281,.321,.411);
 const jolt=arc(t,.478,.523,.54,counter?.593:.642);
 const land=arc(t,counter?.638:.551,.706,.731,.892);
 const recover=arc(t,.716,.834,.858,.991);
 if(kind==='guard'){
  const seat=arc(t,.378,.595,.668,.952);
  p.y-=.035*gather+.016*seat;
  p.turn-=.086*gather-.057*seat;
  p.look+=.123*gather-.044*seat;
  p.pitch+=.064*seat;
  p.left.y+=.039*set+.022*seat;
  p.left.z-=.024*gather-.022*seat;
  roll(p.shield,.11*gather,-.091*seat,-.079*set);
  cloth(p,-.045*set+.052*seat,.064*set);
  return;
 }
 if(dodge){
  // The shared dodge already lifts both boots. Let the shoulder slip out
  // first and the head continue to watch the weapon through the roll.
  p.y-=.032*gather+.027*land;
  p.x+=-.018*gather+.029*set+.016*land;
  p.lean+=.069*gather-.052*recover;
  p.tilt+=.083*gather-.116*set+.064*land;
  p.turn-=.139*set-.082*recover;
  p.look+=.174*set-.083*recover;
  p.pitch-=.083*set-.067*land;
  p.roll+=.074*set-.069*land;
  p.hand.z-=.038*set;
  p.left.y+=.047*set+.032*recover;
  cloth(p,.16*set-.116*land,.13*set+.093*land);
  return;
 }
 p.y-=.023*gather+.034*jolt+.019*land;
 p.z+=-.021*gather+.019*set-(bash?.02:.037)*jolt+.012*land;
 p.lean+=.066*gather+.039*set-.073*jolt+.046*land;
 p.turn+=-.081*gather+.104*set-.091*jolt+.065*recover;
 p.look+=.093*gather-.102*set+.068*jolt-.083*recover;
 p.pitch+=.066*set-.073*jolt+.056*land;
 p.roll-=.062*jolt-.037*recover;
 p.left.y+=.034*gather+.022*set-.019*land;
 p.left.z+=-.027*gather-.042*jolt+.023*land;
 p.hand.x+=.017*gather+.023*land;
 roll(p.shield,.087*gather-.136*jolt,-.067*land,.084*recover);
 roll(p.sword,.053*set,.069*land,-.077*jolt);
 cloth(p,-.061*gather+.129*jolt-.097*land,.069*set+.11*land);
}

// The bow, arrow, nock and drawing hand are one chain. Give the string a
// still interval around release (.345) before drawing the fingers back.
function loose(p,t){
 const lift=arc(t,.012,.127,.148,.272);
 const release=arc(t,.392,.464,.502,.676);
 const lower=arc(t,.531,.676,.712,.913);
 p.y-=.022*lift+.019*lower;
 p.z+=-.026*lift+.017*lower;
 p.turn+=.081*lift-.072*release+.063*lower;
 p.look+=-.127*lift+.086*release-.048*lower;
 p.pitch-=.066*lift-.051*lower;
 p.roll+=.048*lift-.043*release;
 p.left.x-=.042*release;
 p.left.y+=.027*release-.027*lower;
 p.left.z-=.03*release;
 p.hand.y-=.032*lower;
 roll(p.sword,.047*release,.041*lower,-.085*release);
 cloth(p,-.068*lift+.077*release,.038*lift+.053*lower);
}

const rites=new Set(['rally','sanctuary','vesna','lantern','beacon']);
const attacks=new Set(['lightning','tempest','ember','frost','sunburst','harvest']);
function cast(p,t,kind){
 const blessing=rites.has(kind),ice=kind==='frost';
 const sky=kind==='lightning'||kind==='tempest'||kind==='vesna';
 const draw=arc(t,.023,.146,.184,.317);
 const reach=arc(t,.169,.307,.335,.424);
 const recoil=arc(t,.493,.562,.584,.714)*(blessing?.42:1);
 const release=arc(t,.579,.715,.75,.926);
 const lower=arc(t,.712,.839,.862,.995);
 const sweep=ice?-1:1;
 p.y-=.029*draw+.022*recoil+.012*lower;
 p.z-=.023*draw+.031*recoil-.017*release;
 p.lean+=.064*draw-.066*reach-.059*recoil+.045*lower;
 p.turn+=sweep*(.092*draw-.095*release+.052*lower);
 p.look-=sweep*(.122*draw-.081*release+.048*lower);
 p.pitch+=.098*draw-(sky?.137:.062)*reach-.06*recoil+.084*lower;
 p.roll+=sweep*(.063*reach-.046*release);
 // The raised staff already reaches the top of the elbow's travel. Let
 // the chest extend underneath it without pushing the grip into lock.
 p.hand.y+=-.031*draw+(sky?-.017:ice?-.02:.026)*reach-.028*recoil+.031*release;
 p.hand.z-=(sky?.005:.021)*draw+.032*recoil;
 p.left.x-=.036*reach-.023*release;
 p.left.y+=.045*reach-.017*recoil+.031*release;
 roll(p.sword,.074*draw-.094*recoil,.101*sweep*reach,-.081*sweep*release);
 roll(p.shield,-.091*reach,.105*release,-.083*lower);
 cloth(p,sweep*(.065*draw-.109*release+.048*lower),.073*reach+.103*recoil+.049*release);
}

function struck(p,t,e,id){
 const start=e.kind==='counter'&&e.attacker===id?.61:.46;
 if(t<=start)return;
 const u=(t-start)/(1-start);
 const force=(e.kind==='burn'||e.kind==='poison')?.42:e.defeated?.includes(id)?.62:1;
 const shock=arc(u,0,.121,.143,.321)*force;
 const head=arc(u,.073,.218,.241,.447)*force;
 const brace=arc(u,.204,.428,.49,.732)*force;
 const reset=arc(u,.517,.716,.749,.98)*force;
 p.y-=.03*brace;
 p.z-=.026*shock-.012*reset;
 p.lean+=-.062*shock+.069*brace-.032*reset;
 p.turn+=-.102*shock+.079*brace;
 p.tilt+=.042*shock-.043*reset;
 p.pitch+=.079*shock-.09*head+.103*brace;
 p.look+=.116*head-.079*reset;
 p.roll+=.067*head-.044*brace;
 p.hand.y-=.031*brace;
 p.left.z-=.041*shock-.018*reset;
 roll(p.sword,-.086*shock,.082*head,-.078*brace);
 cloth(p,-.094*head+.063*reset,.107*head-.031*reset);
}

// The shared reaction starts fully braced and ends standing. In the party a
// ward can turn a blow without a Guard order, and an actual Guard can last
// through a riposte and several more attacks. Match only the outside of the
// clip to the live stance. Leave arrow release and the blade trace alone.
const posture=['x','y','z','lean','tilt','turn','pitch','look','roll','guarded','rest'];
export function blend(a,p,guard,weight){
 const base=companionBase(a,p.clock,guard);
 for(const k of posture)p[k]+=(base[k]-p[k])*weight;
 p.hand.lerp(base.hand,weight);p.left.lerp(base.left,weight);
 p.sword.slerp(base.sword,weight);p.shield.slerp(base.shield,weight);
}
function bearing(a,p,kind,e,t,options){
 const held=options.bearingGuard??!!options.guard;
 const tide=e.kind==='tide'&&held;
 // In the solo rig a Guard order always belongs to Mara. In a party she
 // can be watching a different hero raise their shield.
 const watching=a.id==='mara'&&!held&&e.kind==='guard'&&!kind;
 if(a.id==='guard'&&p.guarded<.69)p.guarded=.69;
 if(!watching&&!tide&&!(held&&options.riposte)&&kind!=='parry'&&kind!=='counter'&&kind!=='dodge')return;
 if(!a.ally&&options.bearingGuard===undefined)return;
 const weight=watching?1:tide?smooth(.59,1,t):1-smooth(0,kind==='arrow'?.088:.187,t)+smooth(.721,.997,t);
 if(weight)blend(a,p,!tide&&held?'parry':null,weight);
}

// Marko's hook has a short handle. Open the elbow for the near catch,
// then step into a long one, taking the last handspan of the haft.
const pivot=new Vector3(),toward=new Vector3(),aside=new Vector3();
function boathook(a,p,t){
 p.grip=0;
 const drive=arc(t,.216,.428,.49,.767);
 const sweep=arc(t,.157,.257,.257,.418);
 if(!drive&&!sweep)return;
 const scale=a.root.scale.x,head=a.sword.userData.tipY;
 // A fitted shoulder still has its previous pose until IK runs.
 const arm=a.arms[1],shoulder=arm.restShoulder??arm.shoulder.position;
 const span=-arm.elbow.position.y-arm.hand.position.y-.00001;
 const lunge=drive*smooth(1.32,2,p.reach);
 const steep=lunge*smooth(.46,.76,Math.abs(p.rise));
 p.lean+=.206*lunge;p.turn-=.243*lunge+.173*steep;p.look+=.189*lunge+.139*steep;
 p.drive+=.46*lunge;
 rotation.setFromEuler(angles.set(p.lean,p.turn,p.tilt,'YXZ'));
 pivot.copy(shoulder).applyQuaternion(rotation);
 toward.set(.003/scale-p.x,(.89+p.rise)/scale-p.y,p.reach/scale-p.z).sub(pivot);
 // Keep the lower ferrule below the glove. A long catch opens the elbow
 // and shifts the weight forward onto the already advancing boot.
 const reach=head+.215+span;
 const step=Math.max(0,toward.z-Math.sqrt(Math.max(.18,reach*reach-toward.x**2-toward.y**2)))*drive*drive;
 p.z+=step;toward.z-=step;
 const d=Math.max(.01,toward.length());
 toward.applyQuaternion(rotation.invert()).normalize();
 const extension=smooth(head+span-.041,head+span+.065,d);
 const limit=span-.041*(1-extension);
 const length=Math.max(head,d-limit);
 p.grip=-Math.min(.22,length-head)*drive;
 const along=(d*d+limit*limit-length*length)/(2*d);
 aside.set(.93,-.55,.06);
 aside.addScaledVector(toward,-aside.dot(toward)).normalize();
 pivot.copy(shoulder).addScaledVector(toward,along)
  .addScaledVector(aside,Math.sqrt(Math.max(0,limit*limit-along*along)));
 p.hand.lerp(pivot,drive);
 // Carry the crook around the outside of the shoulder before reaching
 // across the body. A straight line through the socket flips the elbow.
 p.hand.lerp(aside.set(.468,.244,.056),sweep);
 p.aim*=smooth(.314,.411,t);
}

// Ferryman's Oath has a physical fulcrum. Ease the raised oar down onto
// the quay, then let the free shoulder and shield carry the blessing.
function oath(p,t){
 const lift=arc(t,.015,.082,.095,.154),set=arc(t,.094,.16,.733,.90);
 const answer=arc(t,.196,.334,.354,.443),settle=arc(t,.496,.63,.696,.885);
 p.hand.y-=.164*lift;
 p.hand.y+=.015*set;
 p.hand.z+=.032*lift;
 roll(p.sword,-.078*set,0,-.28*set);
 p.left.y+=.049*answer-.028*settle;
 p.left.z+=.038*answer+.027*settle;
 roll(p.shield,-.111*answer,-.13*settle,.083*answer);
 p.look+=.137*answer-.087*settle;
 p.pitch+=.104*answer-.064*settle;
 p.roll-=.061*settle;
 cloth(p,.088*lift-.097*settle,.101*set);
}

// Each tool has its own centre of mass and a different free-hand job.
// Keep the live hit (.46) and the bow's nock (.345) clear of flourishes.
function trade(a,p,e,kind,t){
 const gather=arc(t,.014,.134,.163,.277),raise=arc(t,.146,.284,.322,.413);
 const catchUp=arc(t,.51,.61,.647,.762),rest=arc(t,.659,.777,.804,.956);
 if(a.id==='smith'&&kind==='strike'){
  const mill=e.order==='hammer'?1:.5;
  // Sink behind the hammer, roll the shoulder under it, then let the
  // elbow catch the iron before its outer rim can dip into the paving.
  p.y-=.037*mill*gather;
  p.tilt+=mill*(.094*raise-.071*catchUp);
  p.look-=.091*mill*gather;
  p.pitch+=.112*mill*rest;
  p.hand.x+=.028*raise;
  p.hand.y+=.034*mill*raise+.083*arc(t,.515,.606,.668,.758);
  p.left.z+=.043*mill*raise-.036*catchUp;
  roll(p.sword,-.137*mill*raise,-.12*catchUp,.136*rest);
 }else if(a.id==='scout'&&kind==='spear'){
  const swing=arc(t,.177,.267,.267,.394);
  p.hand.lerp(aside.set(.417,.247,.032),.72*swing);
  const pull=e.order==='hook'?1:.43;
  p.turn+=.117*pull*gather-.166*pull*catchUp;
  p.look+=-.123*pull*gather+.145*pull*catchUp;
  p.tilt-=.08*raise-.057*rest;
  p.left.x-=.074*pull*raise;
  p.left.y+=.081*pull*raise-.023*rest;
  p.hand.z-=.057*pull*catchUp;
  // Lift the grip on an uphill catch, clearing the butt of the pole
  // before the ground constraint can deflect its point past the target.
  if(e.order==='hook'&&p.rise>0){
   const incline=arc(t,.235,.426,.481,.676)*smooth(.145,.329,p.rise);
   const far=smooth(1.44,2,p.reach)*incline;
   p.hand.y+=.098*incline+.165*far*smooth(.48,.76,p.rise);
   p.hand.z+=.063*far;
   p.lean-=.08*far;
  }
  roll(p.sword,0,.218*pull*catchUp,-.101*gather);
 }else if(a.recruit==='marshal'&&(kind==='bash'||kind==='spear'||kind==='strike')){
  p.left.x-=.039*raise;
  p.left.y+=.05*gather-.033*catchUp;
  roll(p.shield,-.112*raise,.107*catchUp,.11*gather);
  roll(p.sword,-.119*gather,.193*catchUp,.088*rest);
  if(kind==='spear')boathook(a,p,t);
 }else if(a.id==='guard'&&(kind==='bash'||kind==='strike')){
  // Tovin lets the broad ferry shield lead the shorter oar.
  p.turn+=.064*gather-.072*rest;
  p.look-=.102*gather-.049*rest;
  p.hand.z-=.052*raise;
  p.left.y+=.045*gather+.03*rest;
  roll(p.shield,-.119*raise,-.107*catchUp,.066*rest);
 }else if(a.id==='healer'&&(kind==='rally'||kind==='lantern')){
  const dress=e.order==='dressing';
  if(a.recruit==='torch'){
   // Lida tips the brazier out from the body and shields its flame.
   p.hand.x+=.052*raise+.038*catchUp;
   p.hand.y+=.039*gather-.029*rest;
   p.left.z+=.071*gather+(dress?.045:.022)*raise;
   roll(p.sword,.102*raise,0,-.087*catchUp);
  }else{
   // Ana looks down the line of the bandage, leading with her palm.
   p.pitch+=(dress?.173:.08)*raise+.077*rest;
   p.look-=.084*gather-.092*catchUp;
   p.left.x+=.031*raise;
   p.left.z+=(dress?.078:.036)*raise+.051*catchUp;
   p.left.y+=.042*gather-.035*rest;
   roll(p.shield,-.19*raise,.115*catchUp,.21*raise);
  }
 }else if(a.id==='mage'&&(kind==='frost'||kind==='lightning')){
  const high=kind==='lightning';
  p.roll+=(high?.062:-.071)*raise;
  p.left.y+=(high?.084:-.056)*raise+.036*rest;
  p.left.z+=.062*catchUp;
  roll(p.shield,-.23*gather,.14*raise,.143*rest);
 }else if(a.id==='archer'&&kind==='arrow'){
  // A quick sight down the string. The bow hand holds through release.
  p.look+=.089*gather;
  p.pitch-=.047*gather;
  p.left.x-=.036*catchUp;
  p.hand.z+=.024*catchUp;
 }
}

function relief(p,t,ward){
 const ease=arc(t,.464,.661,.699,.942),nod=arc(t,.595,.749,.764,.984);
 p.y+=.021*ease;
 p.lean-=.071*ease;
 p.pitch+=.127*nod-.053*ease;
 p.roll-=.048*ease;
 p.hand.y-=.027*nod;
 p.left.y+=(ward?.053:-.026)*ease;
 p.left.z+=.028*ease;
 cloth(p,.033*nod,.052*ease);
}

export function perform(a,p,e,t,options={}){
 if(!e||options.reduce||options.dead||a.fitting||(!a.ally&&a.id!=='mara'))return;
 const active=e.actor===a.id;
 const kind=active?e.kind:e.attacker===a.id?e.attack:null;
 if(kind==='strike'||kind==='spear'||kind==='lunge')cut(a,p,t,kind);
 else if(kind==='parry'||kind==='bash'||kind==='dodge'||kind==='counter'||kind==='guard')block(p,t,kind);
 else if(kind==='arrow')loose(p,t);
 else if(a.id==='guard'&&kind==='sanctuary')oath(p,t);
 else if(rites.has(kind)||attacks.has(kind))cast(p,t,kind);
 if(kind&&a.ally)trade(a,p,e,kind,t);
 if(e.hits?.includes(a.id)||e.damage?.some?.(h=>h.id===a.id&&h.amount>0))struck(p,t,e,a.id);
 else if(!active){
  const ward=e.order==='oath'&&e.target===(a.recruit||({archer:'ivo',mage:'sela'}[a.id]||a.id));
  if(ward||options.received?.heal>0||e.order==='dressing'&&options.received)relief(p,t,ward);
 }
 bearing(a,p,kind,e,t,options);
 // Acts IV and V have no tide. A guard that runs out there comes down at
 // the end of the last clip before it does.
 const down=options.lowering?smooth(.72,1,t):0;
 if(down)blend(a,p,null,down);
 if(a.recruit==='torch'||a.recruit==='marshal')a.vardaBearing?.(p,e,t,options);
}
