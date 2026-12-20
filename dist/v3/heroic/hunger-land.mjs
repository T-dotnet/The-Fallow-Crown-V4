// Crown Dam at daybreak. The last royal grain is the axis of two mills.
// Closed, the paddles scatter the headwater. Opening either bank feeds
// the six squares of its surveyed mill race. Finally the crown lets go.
import {makeLand} from '../../lantern/land.mjs';
import {paving,arcade} from '../../lantern/finale-craft.mjs';
import {banks} from '../../lantern/land-tools.mjs';
import {atmosphere} from '../../lantern/land-air.mjs';
import {TAU,PI,sin,cos,smooth,clamp,blend,GLAZE,METAL} from '../../shrine/forge.mjs';
import {star} from '../../shrine/road-craft.mjs';
import {both,jewel} from '../../shrine/foreshore-granary-relief.mjs';
import {wheels} from './hunger-land-wheels.mjs';
import {city} from './hunger-land-city.mjs';
import {races} from './hunger-land-races.mjs';

const gold='cb8430',leaf='ffdf82',red='9d281e',marine='0f4954',iron='14273b';
const sky={
 act:'The Gilded Hunger',paving,workshop:async()=>({landscape}),kind:'quarry',skyDistance:18.75,
 atmosphere(ctx){
  atmosphere(ctx);
  // The lens can see beyond the water plane over Dask's shoulder. Give
  // the painted horizon its own depth, so the end of the river doesn't
  // emboss a straight line through the sun during the transformation.
  const air=ctx.art.hidden.getObjectByName('Beyond the spillway');
  if(air)air.material.depthWrite=true;
 },
 dusk:.224,mist:.039,horizon:'32495b',sunrise:'ed9754',sky:'4a4765',deep:'132837',shoal:'187779',
 stone:['bc8f68','b7865a','c19265','ad7858','ab8565','b59473'],
 wall:['624438','754233','63443d','865133','954b32','48414a'],
 lacquer:'145260',leaf:'ffdd7b',flame:[0,3.98,-3.76]
};
export const buildLand=(art,board)=>makeLand(art,board,sky);

// Read the film cursor and battle clip directly. No one-shot emitters or
// integrated wheel angles that can be lost when a player skips or seeks.
export function drive(board,s,view={},clip=null,still=false){
 const e=still?null:clip?.event,t=clamp(clip?.progress??1),used=q=>s.bells?.includes(q)?1:0;
 const use=q=>e?.to===q&&(e.kind==='use'||e.order==='use');
 const pulse=(a,b,c)=>smooth(a,b,t)*(1-smooth(b,c,t));
 const sides=board.wheels.map((q,i)=>{
  const turning=use(q),engaged=turning?smooth(.104,.687,t):used(q);
  const flow=turning?smooth(.212,.792,t):engaged;
  const flood=e?.kind==='surge'&&e.tiles?.includes(q)?pulse(.055,.487,.968):0;
  return {engaged,flow,flood,turning};
 });
 const opening=use(board.goal);
 const crown=opening?smooth(.139,.824,t):Math.max(used(board.goal),+(s.phase>0));
 const rage=e?.heroic==='enrage'?smooth(.067,.864,t):+(s.phase===2);
 const freedom=Number.isFinite(view.release)?smooth(.155,.935,view.release):
  e?.kind==='win'?smooth(.124,.956,t):+(s.result==='win'&&!view.film);
 const curse=smooth(.076,.803,view.entrance??(e?.kind==='entrance'?t:1))*(1-freedom);
 return {sides,crown,opening,rage,curse,freedom};
}

function dais({board,base:m,r,k,make}){
 const [,y,z]=board.point(board.spawn.boss);
 // A deep, walk-through barrel supports the wolf on the far side of the
 // playable lintel. Leave G3's own slab free, right up to its bevel.
 const front=z+.445,back=-8.215;
 for(const s of both){
  const x=s*2.087;
  arcade(m,r,[x,.077,front-.081],3.102,y-.379,1.173,0,k.wall,leaf,marine);
  m.box([x,1.116,front-1.534],[3.139,2.489,.856],iron);
  m.box([x,y-.137,z-.053],[3.146,.272,1.009],marine,GLAZE);
  for(const a of both){
   const u=x+1.261*a;
   m.box([u,1.064,front-.238],[.378,2.285,.401],r.pick(k.wall));
   for(const h of [.121,.408,1.77,2.035]){
    m.box([u,h,front-.177],[.49,.083,.46],gold,METAL);
   }
   m.box([u,2.273,front-.159],[.517,.433,.53],red,GLAZE);
   jewel(m,[u,2.291,front+.142],.171,.174,leaf);
  }
  m.box([x,y-.056,front-.083],[3.14,.043,.152],gold,METAL);
  for(let i=0;i<8;i++){
   const a=[x+(i-3.5)*.381,y-.198,front+.007];
   jewel(m,a,.156,.085,i%2?gold:leaf);
  }
 }
 const middle=(back+z-.55)*.5;
 m.box([0,y-1.451,middle],[7.013,2.676,4.501],iron);
 m.box([0,y-.179,middle],[7.339,.311,4.688],red,GLAZE);
 m.box([0,y-.057,middle],[7.353,.117,4.655],gold,METAL);
 // The circular threshing floor extends over the old rear arcade. Inlaid
 // rings of grain echo the paddles and are visible as Dask shrinks back.
 make('The threshing floor',[0,y,middle],g=>{
  g.box([0,-.013,0],[7.326,.054,4.637],marine,GLAZE);
  for(const s of both)for(let j=0;j<12;j++){
   const x=(j-5.5)*.598;
   g.box([x,.015,2.181*s],[.581,.017,.19],j%2?iron:red,GLAZE);
   g.box([x,.027,2.181*s],[.093,.012,.093],gold,METAL,PI/4);
  }
  const q=(a,r,h=.026)=>[r*sin(a)*1.411,h,r*cos(a)];
  for(let j=0;j<36;j++){
   const a=j*TAU/36;
   const band=(l,w,j,h,c,mat)=>{
    const u=a+j,v=a+TAU/36-j;
    g.quad(q(u,l,h),q(u,w,h),q(v,w,h),q(v,l,h),c,mat);
   };
   band(.305,1.537,.006,.02,j%2?'1a3149':'113452',GLAZE);
   band(1.539,1.967,.004,.021,j%2?red:iron,GLAZE);
   for(const d of [.452,1.54,1.94,1.989])band(d,d+.028,0,.029,gold,METAL);
   const p=(u,r)=>q(a+u*TAU/36,r,.03);
   g.quad(p(.108,1.75),p(.5,1.902),p(.891,1.75),p(.5,1.606),j%2?gold:leaf,METAL);
   g.tri(p(.526,.536),p(.227,1.422),p(.521,1.238),j%2?'80512e':gold,METAL);
   g.tri(p(.526,.536),p(.813,1.422),p(.521,1.238),j%2?iron:marine,GLAZE);
  }
  star(g,[0,.037,0],.435,leaf,12,'xz');
 });
}

function landscape(ctx){
 const {art,board,updates}=ctx;
 updates.push((time,state,view,still,clip)=>{
  const d=ctx.drive=drive(board,state,view,clip,still);
  const u=art.u,k=ctx.k;
  const anger=d.rage*d.curse;
  u.night.value=k.dusk+.113*d.curse+.097*anger-.157*d.freedom;
  u.veil.value=k.mist+.014*anger-.007*d.freedom;
  u.beacon.value*=.694+.578*d.curse+.327*anger+.148*d.crown;
  u.horizon.value.set(...blend(blend(k.horizon,'692638',.439*anger),'8b8064',d.freedom*.529));
  u.shoalTint.value.set(...blend(k.shoal,'55bdb2',d.freedom*.726+d.crown*.211));
 });
 dais(ctx);
 banks(ctx);
 wheels(ctx);
 city(ctx);
 races(ctx);
}
