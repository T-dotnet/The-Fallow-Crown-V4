import {commander} from '../../lantern/crown-keeper.mjs';
import {group,sin,smooth,mix,lerp,shift} from '../../shrine/forge.mjs';
import {hands,kernel,orient,point,vec} from './hunger-film-hands.mjs';

const pulse=(p,a,b,c,d)=>smooth(a,b,p)*(1-smooth(c,d,p));
const beat=(p,at)=>pulse(p,at-.056,at,at+.008,at+.069);

export function millKeeper(art,place){
 const root=group(art.actors,place);
 const keeper=commander(root,art,2);
 const face=keeper.body.getObjectByName('Oran Dask · the man behind the seal');
 const head=face.parent,torso=head.parent,glove=hands(keeper.body,art.paint);
 const grain=kernel(torso,art.paint);
 const onFace=(y,z)=>vec([0,y,z]).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position).toArray();
 function pose(shot,ending,view,time,heard=null){
  const {frame,index}=shot,p=view.filmProgress;
  const rise=view.entrance??1,release=view.release??0;
  // The change takes hold at the sternum. His boots leave the stone
  // last on the way out and find the exact same mark on the way back.
  const body=ending?smooth(.541,.907,release):1-smooth(.067,.321,rise);
  root.visible=body>.002;
  grain.visible=false;
  if(!root.visible)return;
  root.scale.setScalar(body);
  root.position.set(...shift(place,0,.864*(1-body),-.15*(1-body)));
  const swallow=frame==='swallow',empty=ending&&frame==='grain';
  const gift=ending?(frame==='two'?smooth(.021,.627,p):index>6?1:0):0;
  const flinch=ending?1-smooth(.675,1,release):smooth(.018,.183,rise);
  const shaken=ending?frame==='dask'&&index===3?1-smooth(.044,.873,p):index<3?1:0:0;
  const knock=empty?beat(p,.56)+beat(p,.69):0;
  const notice=ending?empty?pulse(p,0,.238,.793,1):0:
   frame==='grain'?smooth(.014,.593,p):frame==='mara'?1-smooth(.07,.96,p):0;
  const lift=swallow?smooth(.445,.836,p):frame==='transform'?1:0;
  const retreat=swallow?smooth(.868,.998,p):frame==='transform'?1:0;
  const gulp=swallow?smooth(.779,.956,p):frame==='transform'?1:0;
  const speak=shot.speaker==='Dask'?pulse(p,.021,.093,swallow?.726:.883,swallow?.78:.966):0;
  // A recording, where the edition reads one, replaces the invented syllables.
  const syllable=heard??.5+.36*sin(time*20.8)+.14*sin(time*30.7);
  const attack=Math.max(speak*(.081+.363*syllable),swallow?.446*pulse(p,.773,.827,.884,.923):0);
  keeper.pose(time,{attack,side:0,wind:0,fire:0,hit:0,loss:0,breach:0,health:ending?.32:1});
  root.rotation.y=ending?-.514-.327*gift:-.255+.379*lift;
  torso.rotation.x+=.209*shaken+.118*notice+.14*knock-.118*gulp+.173*gift-.226*flinch;
  torso.rotation.y+=.105*lift-.119*gift;
  head.rotation.x=.183+.027*sin(time*2.39)+.046*syllable*speak+.338*notice+.06*knock
   +.201*shaken+.282*gift-.268*lift-.251*gulp-.375*flinch;
  head.rotation.y=-.086+.055*sin(time*1.72)+.383*notice+.124*lift-.126*gift;
  head.rotation.z+=.072*notice-.103*shaken+.054*gift;
  const mouth=point(head,[0,.052,.114]);
  const eyes=point(head,[0,.149,.107]);
  const chest=point(torso,[0,.496,.244]);
  const dask=lerp(mouth,eyes,.574);
  if(ending){
   // The two downward strokes land on the two recorded knocks. Lift
   // the whole wrist between them and leave the other palm empty.
   const show=empty?pulse(p,.017,.319,.824,1):0;
   const displayed=lerp([-.228,.241,.247],[-.021,.535-.012*knock,.413],show);
   const offer=lerp(displayed,[-.216,.223,.521],gift);
   const palm=glove.left(offer,orient(.021,.165-.30*show,.113*show));
   const tap=torso.worldToLocal(vec(palm)).toArray();
   const tip=lerp([.22,.113,.265],shift(tap,0,.139*(1-knock),.001),show);
   const finger=glove.right(tip,orient(.14,.211,.06),true);
   return {dask,mouth,eyes,chest,palm,finger,gift,knock};
  }
  glove.left([-.29,.167,.231],orient(.197,.339,-.709));
  const offer=lerp([.151,.61,.41],[.149,.95,.423],notice);
  // Roll the wrist under the seed. At the lip the last few millimetres
  // belong to the seed alone, so the fingers never clip through his chin.
  const hold=lerp(lerp(offer,onFace(.043,.145),lift),[.241,.549,.372],retreat);
  hold[2]+=.159*sin(Math.PI*lift);
  const grip=glove.right(hold,orient(-.081-.361*lift,.082-.714*lift,-.223*lift));
  if(!swallow||p<.899){
   const slip=swallow?smooth(.835,.899,p):0;
   grain.visible=frame!=='transform';
   grain.position.set(...lerp(hold,onFace(.052,.086),slip));
   grain.rotation.set(-.577*lift-.726*slip,-.343*lift-.281,-.264+.31*lift+.043*sin(time*3.1));
   grain.scale.setScalar(1-.56*slip);
  }
  const seed=point(grain);
  return {dask,mouth,eyes,chest,grip,seed:grain.visible?seed:null,swallowed:gulp};
 }
 return {root,grain,pose,ready:keeper.ready,dispose(){
  keeper.dispose();
  face.material=art.paint;
 }};
}
