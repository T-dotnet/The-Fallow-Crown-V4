// The race is fed by a head of water inside each side tower. Below the
// brass valves, pressure surges back UP to the claws in four short jets.
// When the crown gate opens the two dry gaps become a permanent spillway.
import {PI,TAU,arc,shift,zero,sin,cos,lerp,clamp,smooth,mix,GLAZE,METAL,GLOW} from '../../shrine/forge.mjs';
import {strut,star,ray,arch} from '../../shrine/road-craft.mjs';
import {both,jewel} from '../../shrine/foreshore-granary-relief.mjs';
import {paintBox,ice,pearl,sea} from '../../v2/effects-paint.mjs';
import {spray,stream,wetRace,froth} from './hunger-land-water.mjs';

const gold='cb8325',leaf='ffdf82',brass='76452d',iron='182332',wine='801521',
 blue='19344f',marine='0f4954',glaze='197774',cyan='69f0e1';

// Small control wheels repeat the bronze fan of the gatehouse. Keep them
// on the outboard edge, clear of the stair, the hero and the UI marker.
function handwheel(ctx,i){
 const {board,base:m,make,updates}=ctx;
 const q=board.wheels[i],s=both[i],p=shift(board.point(q),s*.371,0,.187);
 const top=shift(p,0,.251);
 m.lathe(p,[[0,.121],[.047,.118],[.082,.071],[.201,.056],[.24,.088]],
  j=>[brass,gold,blue,brass][j],METAL,7);
 const hull=make('Turn the mill · '+q,top,g=>{
  g.rod([0,0,-.074],[0,0,.061],.068,.064,marine,GLAZE,9);
  g.ring([0,0,.057],.041,.068,leaf,METAL,9,'xy');
  g.ring([0,0,.035],.132,.169,wine,GLAZE,16,'xy');
  g.ring([0,0,.041],.151,.179,gold,METAL,16,'xy');
  for(let j=0;j<8;j++){
   const a=j*TAU/8,P=d=>ray([0,0,.031],d,a);
   strut(g,P(.039),P(.201),.013,leaf);
   g.rod(P(.181),P(.221),.026,.018,gold,METAL,5);
  }
  g.rod([0,.164,.057],[0,.164,.148],.026,.022,brass,METAL,6);
  jewel(g,[0,.164,.152],.029,.026,leaf);
 });
 const indicator=make('Valve water · '+q,[0,0,.071],g=>{
  g.ring(zero,0,.041,cyan,GLOW,9,'xy');
  g.ring([0,0,-.018],.135,.154,cyan,GLOW,16,'xy');
 },hull);
 hull.rotation.order='YXZ';
 hull.rotation.x=-.363;hull.rotation.y=-s*.32;
 updates.push(()=>{
  const t=ctx.drive.sides[i].engaged;
  hull.rotation.z=-s*t*2.39;
  indicator.visible=t>.842;
 });
}

function mouth(ctx,p,w,h){
 const {base:m,r}=ctx;
 // Dark undercut stone, a gilded arch and three brass portcullis teeth.
 const P=(x,y,z=0)=>shift(p,w*x,h*y,z);
 m.box(P(0,.222),[w*.934,h*.464,.043],iron);
 const inset=Array.from({length:11},(_,i)=>P(cos(i*PI/10)*.416,.41+.438*sin(i*PI/10),.038));
 m.fan(inset,iron,GLAZE);
 arch(m,r,P(0,.396,.061),w*.394,w*.524,0,PI,.156,[marine,blue,glaze],GLAZE,11);
 arch(m,r,P(0,.396,.073),w*.45,w*.478,0,PI,.027,[gold,leaf],METAL,11);
 for(let i=-1;i<=1;i++)strut(m,P(i*.193,.047,.046),P(i*.193,.779,.046),.017,brass);
 for(const d of both)m.box(P(d*.416,.201,.021),[w*.171,h*.43,.108],gold,METAL);
}

function sideRace(ctx,i){
 const {board,root}=ctx;
 const q=board.wheels[i],s=both[i],a=board.point(board.races[i][0]);
 const p=shift(a,0,1.139,-1.462),end=shift(a,0,.009,-.721);
 const pressure=d=>.547+.339*d.sides[i].engaged+.114*d.sides[i].flood;
 mouth(ctx,p,.571,.579);
 stream(ctx,root,'Sluice · '+q,[
  [shift(p,0,.209,.029),end,.421,'178f93',.046,1.358],
  [shift(p,s*.128,.179,.038),shift(end,.184*s,-.022,.119),.204,'238696',.013,1.178]
 ],pressure);
 spray(ctx,root,'Whitewater · '+q,[[end,.633,24,.29]],pressure);
 froth(ctx,root,'Rill · '+q,[[end,.351,.23]],pressure);
 wetRace(ctx,i);
 handwheel(ctx,i);
}

function crownGate(ctx){
 const {board,root,make,updates}=ctx,q=board.goal,p=board.point(q);
 const falls=[],splashes=[],foam=[];
 for(const s of both){
  const n=board.cell(board.near(q,s,2)),at=shift(n.p,0,-.687,.547);
  const lip=shift(at,0,.16,.031),foot=shift(at,.037*s,.014-at[1],.723);
  mouth(ctx,at,.651,.58);
  const gate=make('Crown gate · '+n.id,shift(at,0,.04,.081),g=>{
   g.box([0,.151,0],[.536,.284,.037],wine,GLAZE);
   for(const a of both){
    g.box([a*.22,.156,.014],[.048,.287,.038],gold,METAL);
    g.box([0,.148+a*.124,.014],[.451,.037,.039],gold,METAL);
   }
   jewel(g,[0,.154,.034],.103,.121,leaf);
  });
  updates.push(()=>{
   gate.position.y=at[1]+.044+.297*ctx.drive.crown;
   gate.scale.y=1-.888*ctx.drive.crown;
   gate.visible=ctx.drive.crown<.993;
  });
  falls.push([lip,foot,.527,'2a9397',.041,1.246],
   [shift(lip,s*.161,-.029),shift(foot,.189*s,-.018,.116),.131,'56aab3',.082,1.218]);
  splashes.push([foot,.527,35,.243,s*.511]);
  foam.push([foot,.351,.212]);
 }
 const pressure=d=>d.crown;
 stream(ctx,root,'Water of the crown',falls,pressure);
 spray(ctx,root,'Crown spray',splashes,pressure);
 froth(ctx,root,'Millpond',foam,pressure);
 // Four low catches frame the final release without adding a column to
 // G5. The ring turns open and disappears below the paving.
 const wheel=make('Spillway seal · '+q,shift(p,0,.033),g=>{
  for(let i=0;i<8;i++){
   const a=i*TAU/8;
   g.ring(zero,.339,.381,i%2?leaf:gold,METAL,6,'xz',a,a+.642);
   g.tri(arc(zero,a+.322,.234,.023),arc(zero,a+.13,.351),arc(zero,a+.532,.351),i%2?wine:marine,GLAZE);
  }
 });
 const flow=make('Spillway · '+q,shift(p,0,.033),g=>{
  g.ring(zero,.306,.351,cyan,GLOW,32);
  star(g,[0,.001,0],.238,cyan,8,'xz',GLOW);
 });
 updates.push(t=>{
  const z=ctx.drive.crown;
  wheel.rotation.y=-2.56*z;
  wheel.position.y=p[1]+.033-.061*z;
  wheel.visible=z<.952;
  flow.rotation.y=.264*t;
  flow.visible=z>.536;
 });
}

// The leading edge has a moving bright lip and a curl of spray that
// travels from one landing to the next. All points are in board space.
function wave(f,p,u,r,seed=0){
 if(u<=0||u>=1)return;
 const crest=Math.sin(u*PI),w=.281+.496*u;
 f.ring(shift(p,0,.061),w*r,.027*crest,sea,.822*crest,24);
 f.ring(shift(p,0,.07),(.093+.849*u)*r,.014,pearl,.468*crest,24);
 for(let j=0;j<12;j++){
  const a=seed+j*TAU/12,h=(.244+.258*(j%3))*r;
  const point=v=>arc(p,a+v*.328,(.241+.512*v)*r,.054+4*v*(1-v)*h);
  const start=point(Math.max(0,u-.213)),end=point(u);
  f.line(start,end,.014*r,ice,.118*crest,.729*crest);
  f.gem(end,shift(end,0,.084*r),.024*r,ice,pearl,crest,a);
 }
 f.glow(shift(p,0,.131),r*.649,ice,.324*crest);
}

function jet(f,board,path,t,width){
 const at=path.map(q=>board.point(q));
 const n=at.length-1,span=.396/n;
 for(let j=0;j<n;j++){
  const u=(t-.162-span*j)/(span*2.625);
  if(u<0||u>1)continue;
  const alpha=Math.sin(PI*u);
  const p=at[j],q=at[j+1],height=.245+(q[1]-p[1])*.149;
  for(let d=-1;d<=1;d++){
   const P=v=>{
    const f=lerp(p,q,v),r=d*(.117+.02*sin(v*11));
    const h=(height+.03*(1-d*d))*4*v*(1-v);
    return shift(f,(q[2]-p[2])*r,.134+h,-(q[0]-p[0])*r);
   };
   const front=smooth(0,.401,u),back=smooth(.49,1,u);
   let a=P(back);
   for(let i=1;i<=9;i++){
    const b=P(mix(back,front,i/9));
    f.line(a,b,width*1.98,sea,.308*alpha,.292*alpha,.932,f.ink);
    f.line(a,b,width*.839,d===0?pearl:ice,.828*alpha,.772*alpha,.48);
    a=b;
   }
   f.gleam(a,.091+d*.016,pearl,.79*alpha);
  }
 }
 for(let i=0;i<at.length;i++){
  const p=at[i],u=(t-.097-span*i)/(i===n?.455:.284);
  wave(f,p,u,width*(i===n?28:15),i*.152);
 }
}

function pulses(ctx){
 const {art,board,updates}=ctx,f=paintBox(art);
 f.ink.mesh.name='Spillway · water';f.light.mesh.name='Spillway · spray';
 const center=[board.goal,board.near(board.goal,0,-1),board.spawn.boss];
 updates.push((time,state,view,still,clip)=>{
  const e=clip?.event,t=clip?.progress??0;
  f.begin(view);
  if(!still&&e){
   const d=ctx.drive;
   for(let i=0;i<2;i++)if(d.sides[i].turning)jet(f,board,board.races[i],t,.048);
   if(d.opening)jet(f,board,center,t,.063);
   if(e.kind==='surge'&&Array.isArray(e.tiles)){
    // Read the event, not the current round: the next round can already
    // have been resolved when this animation is being replayed.
    for(const id of e.tiles){
     const p=board.point(id);
     const delay=clamp(.238-.061*p[2]+.025*Math.abs(p[0]),.116,.438);
     wave(f,p,(t-delay)/.526,.723,p[0]+p[2]);
    }
   }
  }
  f.finish();
 });
}
export function races(ctx){
 sideRace(ctx,0);sideRace(ctx,1);crownGate(ctx);pulses(ctx);
}
