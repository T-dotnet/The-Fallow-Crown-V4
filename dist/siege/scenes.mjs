// The scenery around the three smaller strongholds. Tall pieces stand behind
// the last row or beside the board, so none of them covers a square.
import {Mesh,PlaneGeometry,ShaderMaterial} from '../shrine/vendor/three.module.min.js';
import {Forge,group,TAU,zero,arc,shift,smooth,sin,STONE,METAL,GLAZE,GLOW,WOOD,CLOTH,gilt} from '../shrine/forge.mjs';
import {pennon,chain,crag,strut,star,rush,lily,lantern,arch,stamp} from '../shrine/road-craft.mjs';
import {pour} from '../shrine/winter-stream.mjs';
import {hive} from '../shrine/winter-groves.mjs';
import {cask} from '../shrine/loafbridge-stalls.mjs';
import {hull,sack} from '../v3/finale/craft.mjs';
import {gable,onion} from '../v3/settlements/goldsmith.mjs';
import {bell as cast} from '../v3/capital/goldsmith.mjs';
import {firepot} from '../lantern/land-tools.mjs';
import {buttress,stone} from './cliffs.mjs';
import {wood,grove} from './trees.mjs';
import {race} from '../shrine/road-ford.mjs';
import {raceChapel} from '../v3/valleys/toll.mjs';
import {bastion,shatyor,drum,cathedral,parish,cupola,cross,brick,trim,lime,oak,red} from './land.mjs';

// Planks for every bridge tile. They lie across the way that people walk.
function planks({board:b,base:m,r,k},across,wood=oak){
 for(const id of b.bridges){
  const p=b.point(id);
  for(let i=-2;i<=2;i++)m.box(shift(p,across?i*.2:0,-.05,across?0:i*.2),across?[.17,.09,.94]:[.94,.09,.17],r.pick(wood),GLAZE);
  for(const s of [-1,1])across?strut(m,shift(p,-.5,-.1,s*.42),shift(p,.5,-.1,s*.42),.05,oak[2],WOOD):strut(m,shift(p,s*.45,-.02,-.5),shift(p,s*.45,-.02,.5),.045,k.metal);
 }
}
// Sets a landmark of an older battle down on this board. It was drawn round its
// own origin, so the whole of it moves in one group.
function borrow(ctx,name,at,size,build){
 const {art,updates}=ctx,hall=group(ctx.root,at),base=new Forge(),swing=[];hall.scale.setScalar(size);hall.name=name;
 const put=(m,p=zero)=>m.bake(hall,art.paint,p);
 build({...ctx,base,small:false,
  prop:(p,k,draw)=>{const m=new Forge();draw(m);return put(m)},
  piece:(title,p,yaw,draw)=>{const m=new Forge(),parts=[];draw(m,(t,q,make,pose)=>{const n=new Forge();make(n);const o=n.bake(null,art.paint,q);parts.push(o);if(pose)swing.push([o,pose]);return o});const o=put(m,p);o.rotation.y=yaw;o.name=title;for(const c of parts)o.add(c);return o}});
 if(base.pos.length)put(base);
 updates.push((t,s,v,still)=>{for(const [o,pose] of swing)pose(o,still?0:t,still,s)});
 return hall;
}
// A river boat at rest on the moat. It rides the water a little.
function boat(ctx,p,yaw,paint,length=1.9){
 const o=ctx.landmark('River boat',p,m=>stamp(m,zero,yaw,1,f=>{hull(f,length,.62,paint);lantern(f,[length*.36,.33,0],.6);sack(f,[-length*.2,.3,0],.42,'b7a98a')}));
 ctx.updates.push((t,s,v,still)=>{o.position.y=p[1]+(still?0:.018*sin(t*1.3+p[0]))});
}
export function gate(ctx){
 const {make,landmark,board:b,base:m,r,updates,k}=ctx;
 planks(ctx,false);
 const y=b.point('G10')[1];
 for(const s of [-1,1]){
  bastion(ctx,'Gate bastion '+s,[s*1.92,3.42],.78,3.5);
  bastion(ctx,'Wall bastion '+s,[s*6.75,3.25],.95,3.5);
  chain(m,[s*1.02,y,3.95],[s*1.2,2.75,3.1],.07);
  // Brick towers under green tent roofs hold the rear corners.
  landmark('Rear tower '+s,[s*5.2,-.12,-7.5],m=>drum(m,r,1.02,5.2));
  landmark('Rear tower roof '+s,[s*5.2,5.1,-7.5],m=>shatyor(m,.94,.85));
  const p=b.point(s<0?'F1':'I1');
  landmark('Hall banner '+s,shift(p,s*.36,0,-.36),m=>pennon(m,r,zero,1.5,0,red));
  m.box([s*1.5,2.5,-3.96],[.44,1.3,.03],red,CLOTH);star(m,[s*1.5,2.75,-3.93],.14,gilt,8);
 }
 landmark('Gate church',[0,-.12,-7.45],m=>parish(m,.95,5,'2d4f8e'));
 // The raft carries the ladder that leans on the wall.
 const q=b.point('D10');
 for(const x of [-.4,.4])for(const z of [-.4,.4])m.box(shift(q,x,-.62,z),[.11,1.1,.11],r.pick(oak),WOOD);
 for(const z of [-.38,0,.38])m.rod(shift(q,-.62,-1.14,z),shift(q,.62,-1.14,z),.13,.13,oak[2],WOOD,8);
 strut(m,shift(q,-.4,-1.05,.42),shift(q,.4,-.15,.42),.045,oak[1],WOOD);
 for(const id of ['F7','I7'])firepot(m,shift(b.point(id),0,0,-.36),.5);
 // The company's stores wait on the bank. Two boats lie in the moat.
 make('Siege stores',[-6.3,-.02,5.1],m=>{
  buttress(m,r,[0,0],.72,1,.3);
  for(const [x,z,k] of [[-.25,-.4,.75],[.24,-.52,.62],[-.02,-.02,.5]])cask(m,r,[x,.3,z],k);
  for(const [x,z] of [[.3,.12],[-.3,.36],[.12,.5]])sack(m,[x,.3,z],.55,'b7a98a');
  pennon(m,r,[-.42,.3,.02],1.5,.3,red);
 });
 // The great willow leans over the moat. Alders colour the yard behind the hall.
 make('Willow bank',zero,m=>{for(const [x,z,w,d,h] of [[7.15,5.35,.95,.9,.32],[6.5,5.95,.5,.5,.14],[7.75,4.6,.5,.6,.2]])buttress(m,r,[x,z],w,d,h);for(const [x,z] of [[6.35,5.4],[7.6,6.05],[8.05,5.2]])rush(m,r,[x,-.02,z],.5,12,true)});
 for(const s of [-1,1])buttress(m,r,[s*2.55,-7.45],.8,.7,.5);
 grove(ctx,[{kind:'willow',at:[7.1,.42,5.3],yaw:2.7,size:.72},{kind:'alder',at:[-2.55,.45,-7.45],size:1.15,yaw:.6,rich:true},{kind:'alder',at:[2.55,.45,-7.45],size:1.25,yaw:2.1,rich:true},{kind:'alder',at:[-7.75,.35,4.5],size:.62,yaw:1.4,rich:true}]);
 buttress(m,r,[-7.75,4.5],.6,.7,.35);
 boat(ctx,[4.1,-.02,6.55],.12,red,1.7);boat(ctx,[-7.7,-.02,.4],1.5,'2d4f8e',1.6);
}

export function abbey(ctx){
 const {make,landmark,board:b,base:m,r,updates}=ctx,{works}=b.dungeon;
 landmark('Abbey church',[0,-.12,-8.35],m=>cathedral(m));
 landmark('Refectory dome',[-4.7,-.12,-7.3],m=>parish(m,.7,4.6,'2f7a5b'));
 // A bell wall stands behind the belfry, as in the old northern towns. Each
 // arch holds its bells, and nothing hangs over the two squares in front.
 const p=b.point(works.bell),[mx,my]=shift(p,.5,0,0),bz=p[2]-.68;
 make('Bell wall',[mx,0,bz],m=>{
  m.box([0,my*.5-.06,0],[2.2,my+.12,.34],lime[1],STONE);
  for(const x of [-1,0,1]){m.box([x,my+.72,0],[.2,1.5,.34],lime[2],STONE);m.box([x,my+.12,.04],[.28,.16,.4],trim[1],STONE);m.box([x,my+1.32,.04],[.27,.1,.4],gilt,METAL)}
  for(const x of [-.5,.5]){arch(m,r,[x,my+1.4,0],.39,.56,0,Math.PI,.34,trim,STONE,11);gable(m,[x,my+1.98,.17],1.02,.62,lime[1])}
  m.box([0,my+1.97,0],[2.3,.1,.44],trim[1],STONE);
  for(const x of [-.5,.5])m.rod([x-.42,my+1.5,0],[x+.42,my+1.5,0],.045,.045,oak[1],WOOD,7);
  m.lathe([0,my+2.3,0],[[0,.2],[.3,.17],[.36,.22]],trim[1],STONE,12);onion(m,[0,my+2.66,0],.25,false);
  for(const [x,y,k] of [[.32,1.48,.3],[.68,1.48,.3],[.5,1.0,.36]])cast(m,[x,my+y,.02],k,'b98a3c');
 });
 const bell=make('Great bell',[p[0],my+1.5,bz+.02],m=>cast(m,zero,.66,'8a5a2c'));
 updates.push((t,s,v,still,clip)=>{
  const e=clip?.event,q=clip?.progress??1,mine=e?.order==='use'&&e.to===works.bell;
  bell.rotation.x=mine?.62*sin(q*TAU*3)*(1-smooth(.55,1,q)):still?0:.02*sin(t*.9);
 });
 // Whitewashed piers mark the holy gates. An icon and a lamp hang on each.
 for(const s of [-1,1]){
  make('Gate icon '+s,[s*2.02,0,4.16],m=>{
   m.box([0,.95,0],[.66,2.1,.34],lime[1],STONE);m.box([0,2.02,0],[.82,.12,.48],trim[1],STONE);
   m.box([0,1.25,.19],[.44,.62,.05],gilt,METAL);m.box([0,1.25,.22],[.34,.5,.03],'8d1d24',GLAZE);
   m.rod([0,1.34,.235],[0,1.34,.25],.12,.12,gilt,METAL,16);m.oval([0,1.33,.26],[.055,.075,.02],'c79a6b',GLAZE,10,7);
   m.lathe([0,1.02,.24],[[0,.14],[.14,.12],[.24,.05]],'27477f',GLAZE,10);
   m.oval([0,.78,.26],[.06,.05,.06],'ffb84a',GLOW,8,6);
   cupola(m,[0,2.08,0],.2,.2,gilt,METAL);
  });
 }
 // The brothers keep bees beside their graveyard.
 make('Abbey meadow',[-7.15,.05,.4],m=>{
  m.box([0,0,0],[1.2,.24,5.4],'566149',GLAZE);
  for(const [x,z,k] of [[.12,-1.9,.62],[-.2,-1.2,.54],[.18,-.55,.58]]){m.box([x,.2,z],[.5*k*1.6,.16,.5*k*1.6],oak[1],WOOD);hive(m,[x,.28,z],k,k>.6)}
  for(const [x,z,h] of [[-.2,.5,.8],[.22,1.15,.66],[-.12,1.8,.85],[.25,2.35,.62]]){crag(m,r,[x,.16,z],.4,.3,.12,'737a82',true);cross(m,[x,.16,z],h)}
  rush(m,r,[-.4,.12,2.2],.4,12,true);rush(m,r,[.42,.12,-2.4],.36,12,true);
 });
 boat(ctx,[7.1,-.02,3.95],1.25,'2f7a5b',1.6);
 make('Abbey pines',[7,.05,-.4],m=>{m.box([0,0,0],[1.1,.24,5.2],'566149',GLAZE);for(const [z,h] of [[-2,2.7],[-.3,2.2],[1.5,2.5]])wood(m,r,[0,.1,z],h,3)});
 // The willow of the first battle grows by the holy gate, with alders across from it.
 make('Orchard banks',zero,m=>{
  for(const [x,z,w,d,h] of [[-6.35,5.2,.95,.95,.34],[-7.1,4.4,.55,.6,.2],[6.35,5.1,.85,.9,.32],[7.05,-5.9,.8,.9,.4],[-7.2,-4.9,.75,.8,.4]])buttress(m,r,[x,z],w,d,h);
  for(const [x,z] of [[-7.15,5.6],[-5.5,5.95],[7.15,5.7],[5.6,5.9]])rush(m,r,[x,-.02,z],.5,12,true);
 });
 grove(ctx,[{kind:'willow',at:[-6.35,.44,5.15],yaw:0,size:.74},{kind:'alder',at:[6.35,.3,5.1],size:.95,yaw:2.2,rich:true},{kind:'alder',at:[7.05,.38,-5.9],size:1.25,yaw:.4,rich:true},{kind:'alder',at:[-7.2,.38,-4.9],size:.85,yaw:1.8,hue:'olive',rich:true}]);
 for(const id of ['F9','H9'])firepot(m,shift(b.point(id),0,0,.36),.45);
}

// ---- The river. Two pools lie between three falls. The falls are the painted
// water of the winter road. The pools take their ripples from the same grain.
const still=`
varying vec2 c;
void main(){c=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const ripple=`
uniform sampler2D grain;
uniform float clock,pulse,reach;
varying vec2 c;
void main(){
 float down=(1.-c.y)*reach,t=clock*(.34+pulse);
 vec3 a=texture2D(grain,vec2(c.x*.52,down*.19-t*.21)).rgb;
 vec3 b=texture2D(grain,vec2(c.x*1.3+a.x*.09,down*.47-t*.47)).rgb;
 float edge=min(c.x,1.-c.x)*3.;
 // Foam boils under the fall above, gathers on the banks and slides to the lip.
 float boil=1.-smoothstep(.1,1.15,down+(a.y-.5)*1.1);
 float bank=1.-smoothstep(.03,.2,edge+(b.x-.5)*.2);
 float lip=smoothstep(reach-.42,reach,down+(b.y-.5)*.4);
 float line=smoothstep(.56,.68,b.y*.62+a.x*.42);
 float white=clamp(boil*(.45+b.x)+bank*.6+lip*.5+line*.5+pulse*.55*b.y,0.,1.);
 vec3 deep=mix(vec3(.035,.17,.22),vec3(.10,.40,.45),smoothstep(.3,.7,a.y));
 gl_FragColor=vec4(mix(deep,vec3(.84,.94,.95),white),1.);
}`;
const pools=[[5.18,-4.75,-.9],[2.1,-.75,2.12]];
function river(ctx){
 const {art,root,updates}=ctx,clock={value:0},pulse={value:0};
 const beds=pools.map(([y,from,to])=>{
  const length=to-from,geom=new PlaneGeometry(3.08,length,1,1).rotateX(-Math.PI/2);
  const water=new Mesh(geom,new ShaderMaterial({vertexShader:still,fragmentShader:ripple,uniforms:{grain:art.u.grain,clock,pulse,reach:{value:length}}}));
  water.position.set(0,y,(from+to)/2);water.name='River pool';root.add(water);art.hidden.add(water);
  return water;
 });
 const flow={...ctx,animate:fn=>updates.push((t,s,v,still)=>fn(t,v,still,s))},deep='5a9dab',pale='8cc4cc';
 pour(flow,root,[
  [[-.25,7.86,-4.84],2.66,2.3,.42,deep],[[1.12,7.8,-4.84],1.2,.95,.24,pale],[[1.1,6.55,-4.62],1.36,.78,.3,deep],[[-1.36,7.74,-4.84],2.54,.2,.3,pale],
  [[-.42,5.2,-.92],3.08,2.1,.5,deep],[[1.02,5.2,-.92],1.5,1,.3,pale],[[1.04,3.66,-.58],1.54,.86,.34,deep],[[-1.4,5.16,-.92],3.04,.16,.4,pale],
  [[.2,2.12,2.12],2.12,2.1,.46,deep],[[-1.2,2.1,2.12],.98,.48,.24,pale],[[-1.16,1.1,2.4],1.08,.62,.26,deep]
 ]);
 // On a surge a second, wider sheet comes over all three edges.
 const surge=pour(flow,root,[[[0,8.0,-4.78],2.7,3,.8,pale],[[0,5.6,-.86],3.4,3.05,.9,pale],[[0,2.6,2.18],2.6,3.05,.85,pale]]);
 updates.push((t,s,v,still,clip)=>{
  const q=clip?.progress??1,k=clip?.event?.name==='River surge'?sin(smooth(.05,.95,q)*Math.PI):0;
  clock.value=t;pulse.value=k;surge.visible=k>.12;
  // The flood stands above the planks for a moment.
  beds.forEach((o,i)=>{o.position.y=pools[i][0]+.52*k+(still?0:.012*sin(t*1.7+i))});
 });
 // Mist hangs where the water lands.
 for(const [y,z] of [[5.25,-4.3],[2.2,-.3],[.1,2.75]])for(const x of [-1,0,1])ctx.vents.push([x,y,z],[x*.8,y+.1,z+.25]);
}
export function falls(ctx){
 const {make,landmark,base:m,r,board:b}=ctx;
 planks(ctx,true,['8a6444','96704e','7e5a3c']);
 // A trestle bridge stands clear of each fall. Its posts and rails are painted,
 // so it reads as a way across and not as steps in the water.
 for(const row of [5,8]){
  const y=b.point('F'+row)[1],z=b.point('F'+row)[2];
  for(const e of [-.43,.43]){
   m.box([0,y-.15,z+e],[3.1,.16,.13],oak[0],WOOD);
   m.box([0,y+.34,z+e],[3.02,.06,.07],red,GLAZE);
   for(const x of [-1.5,-.75,0,.75,1.5]){
    const end=Math.abs(x)>1;
    m.box([x,y+(end?.2:.14),z+e],[end?.13:.08,end?.62:.42,end?.13:.08],end?oak[1]:red,end?WOOD:GLAZE);
    if(end)m.box([x,y+.54,z+e],[.18,.06,.18],gilt,METAL);
   }
  }
  for(const x of [-1.5,1.5])lantern(m,[x,y+.56,z-.43],.5,true,'8a6a3c');
 }
 // Dark, wet rock stands behind the falls, with one shelf in each.
 for(const [z,y,h] of [[-3,5.06,5.2],[.55,1.98,2.1]])m.box([0,y-h/2,z],[3.02,h,z<0?3.9:2.9],'3f4d58',GLAZE);
 for(const [z,top,foot] of [[-5.06,7.75,5],[-1.12,5.05,1.9],[1.8,1.98,-.12]])for(let i=0;i<7;i++){
  const x=-1.4+i*.467;crag(m,r,[x,top-r(.02,.16),z+r(-.04,.05)],.66,.44,top-foot,r.pick(['3f4d58','4a5963','36444f']));
 }
 for(const [x,y,z] of [[1.1,6.5,-4.66],[1.04,3.62,-.66],[-1.16,1.04,2.3]])crag(m,r,[x,y,z],1.05,.6,.55,'53626a',true);
 river(ctx);
 boat(ctx,[-1*2.1,-.02,6.45],.12,red,1.6);
 // Boulders split the stream. Lilies and rushes keep to the quiet edges.
 for(const [x,y,z,w] of [[-1.25,5.16,-3.5,.3],[1.3,5.16,-2.5,.27],[.35,5.14,-1.08,.17],[-1.28,2.08,.2,.3],[1.28,2.08,.75,.26],[-.3,2.06,1.95,.16],[-1.15,-.02,3.4,.36],[1.2,-.02,3.8,.33],[.35,-.03,3.3,.2],[-.35,-.03,4.1,.2]])stone(m,r,[x,y,z],w);
 for(const [x,y,z] of [[-1.05,5.2,-2.6],[-.8,5.2,-2.35],[1.1,2.12,.2],[.85,2.12,-.02]])lily(m,r,[x,y,z],r(.09,.15));
 for(const [x,y,z] of [[-1.38,5.16,-2.9],[1.38,5.16,-3.1],[1.38,2.08,.35],[-1.38,2.08,.8],[-1.45,0,3.9],[1.5,0,3.3]])rush(m,r,[x,y,z],.42,12,true);
 // Spurs of rock climb both sides. Their spruces turn white near the source.
 const steps=[[-5.7,8.1],[-4.4,7],[-3,5.6],[-1.6,4.7],[-.2,3.3],[1.2,2.5],[2.6,1.7],[3.9,.95],[5,.45]];
 const trees=[];
 for(const s of [-1,1]){
  make('Cliff '+s,zero,m=>{for(const [z,h] of steps){
   buttress(m,r,[s*(6.36+r(-.05,.05)),z],.82,.88,h);
   buttress(m,r,[s*(7.15+r(-.08,.08)),z+r(-.2,.3)],.62,.72,h*r(.5,.72));
   for(let i=0;i<2;i++)stone(m,r,[s*(7.4+r(-.1,.2)),0,z+r(-.5,.5)],r(.16,.3));
  }});
  steps.forEach(([z,h],i)=>{
   if(i===1||i===4)landmark('Spruces '+s+' '+i,[s*6.5,h-.03,z],m=>wood(m,r,zero,r(1.5,1.9),3,0));
   else if(i<7)trees.push({kind:'alder',at:[s*(6.5+r(-.1,.1)),h-.06,z],size:r(.6,.78),yaw:r(0,TAU),hue:[,'olive'][i%2],rich:i%2===0});
  });
  // A wooded crest closes the valley behind the source.
  for(const [x,z,h,k] of [[5.35,-7.55,8.6,2.4]])landmark('Source wood '+s+' '+x,[s*x,h-.03,z],m=>wood(m,r,zero,k,3,0));
  trees.push({kind:'alder',at:[s*3.75,8.65,-7.5],size:.95,yaw:s,rich:true},{kind:'alder',at:[s*5.9,8.05,-6.6],size:.8,yaw:s*2,hue:s<0?'copper':'olive'});
  landmark('Source crest '+s,zero,m=>{for(const [x,z,h] of [[3,-7.4,8.7],[4.2,-7.7,9.5],[5.3,-7.3,8.6]]){buttress(m,r,[s*x,z],.92,.7,h);stone(m,r,[s*(x+.55),h-.05,z+.3],.2)}});
  make('Source bank '+s,zero,m=>{for(const x of [1.7,2.9,4.1,5.2])buttress(m,r,[s*x,-6.55],.78,.62,7.95)});
 }
 // The great willow holds the shore, and its boughs hang over the lowest pool.
 trees.push({kind:'willow',at:[6.55,.62,4.75],yaw:2.9,size:.78},{kind:'alder',at:[-6.6,.6,4.4],size:.8,yaw:1,rich:true});
 grove(ctx,trees);
 // Alder Ford's stone race carries the spring to the lip, under its chapel.
 make('Source rock',zero,m=>{for(const x of [-1.6,0,1.6])buttress(m,r,[x,-6.95],1.15,.8,7.98)});
 borrow(ctx,'Spring race',[.72,8.0,-3.95],.8,c=>{race(c,false);raceChapel(c)});
 for(const id of ['F1','H1'])firepot(m,shift(b.point(id),0,0,-.36),.5);
}
