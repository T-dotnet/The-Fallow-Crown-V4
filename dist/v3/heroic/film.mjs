import {byId} from '../../lantern/story.mjs';
import {playScene as player,company} from '../../lantern/cutscene.mjs';
import {exchanges} from './dialogue.mjs';
import {heroicClip} from './voices/index.mjs';
import {lord} from './legend.mjs';
import {hungerView} from './hunger-film.mjs';
import {heroicPainting} from './painting.mjs';

// Marks are in the same world coordinates as the live encounter. Ice is
// seen from Sela's bank, copper from Ivo's. Neither visit changes the party.
const marks={
 quarry:{Mara:['G10',-.33],Petar:['F10',.57],Ivo:['F10',.36],Sela:['H10',-.52]},
 rimeway:{Mara:['G10',.37],Ivo:['F10',.28],Sela:['H10',-.63]},
 stormlift:{Mara:['G10',-.42],Ivo:['F10',.61],Sela:['H10',-.52]},
 daybreak:{Mara:['F6',2.76],Ivo:['F10',2.95],Sela:['H10',-2.95]}
};
export function heroicPlan(id,ending=false){
 const [title,lines]=exchanges[id][ending?'out':'in'];
 const chapter={...byId(id),title:'Heroic · '+lord(id).name.split(',')[0]};
 const shots=[{index:0,start:0,duration:ending?2.45:3.37,frame:ending?'aftermath':'establish'}];
 let duration=shots[0].duration;
 for(const [i,[speaker,line,frame]] of lines.entries()){
  const clip=heroicClip(id,ending,i);
  if(!clip)throw Error('Missing spoken line for '+id+' '+i);
  const length=Math.max(2.79,clip.duration+.3,line.length/17)+(i===lines.length-1?.97:0);
  shots.push({index:i+1,speaker,line,clip,frame,duration:length,start:duration});
  duration+=length;
 }
 return {id,ending,chapter,marks:marks[id],shots,duration,title,filmId:'heroic-'+id+(ending?'-out':'-in'),fadeOut:.7};
}
const clamp=v=>Math.min(1,Math.max(0,v));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const transition=(a,b,t)=>ease((t-a)/(b-a));
const add=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
const scale={
 // Height, depth, width and clearance above each plinth.
 quarry:{top:3.32,z:.43,width:12.45,height:10.12,face:2.86,angle:.39},
 rimeway:{top:4.19,z:.04,width:10.72,height:10.67,face:3.24,angle:-.38},
 stormlift:{top:2.41,z:.25,width:13.12,height:7.22,face:2.54,angle:-.31}
};

export function heroicView(b,plan,shot,p,ratio,reduce=false){
 if(plan.id==='daybreak')return hungerView(b,plan,shot,p,ratio,reduce);
 const t=reduce?.51:ease(p),{id,ending}=plan;
 const base=b.point(b.spawn.boss),k=scale[id],hero=plan.marks;
 const frame=shot.frame;
 const eye=frame==='petar'?'Petar':frame==='ivo'?'Ivo':frame==='sela'?'Sela':frame==='mara'?'Mara':'';
 function at(look,w,h,yaw,pitch,offset=.07,drift=.11){
  const span=Math.max(w,h*ratio)*(1+drift*(.5-t));
  return {look:add(look,0,-span/ratio*offset,0),yaw,pitch,span};
 }
 if(eye){
  const [tile,face]=hero[eye],high={Petar:1.215,Mara:1.221,Sela:1.153,Ivo:1.178}[eye];
  const a=face-Math.sign(face)*(.43-.18*t);
  return at(add(b.point(tile),.06*Math.cos(face),high,0),1.16,1.34,a,.149-.066*t,.123);
 }
 if(frame==='two'){
  return at(add(b.point(hero.Mara[0]),-.48,1.01,0),2.68,2.52,-.24+.32*t,.2-.11*t,.084);
 }
 if(frame==='west'){
  const west=b.point(b.controls[0]);
  return at(add(west,.04,.48,.06),2.63,3.22,.47-.37*t,.53-.21*t,.068,.23);
 }
 if(['boss','left','right','hammer','gift'].includes(frame)){
  const focus=frame==='hammer'?'right':frame==='gift'?'boss':frame;
  const face=focus==='boss';
  const w=face?k.face:id==='stormlift'?3.74:3.48;
  const a=face?k.angle:focus==='left'?.36:-.375;
  const view=at(add(base,0,k.top,k.z),w,w*1.03,a+(.5-t)*.285,.174-.067*t,.1,.132);
  // The actual live joint is sampled after the pose is set, before drawing.
  view.track=face&&id==='quarry'?'head':focus;
  view.offset=(face&&id==='rimeway'?-.08:.018)-view.span/ratio*.098;
  return view;
 }
 if(frame==='fall'||frame==='aftermath'){
  return at(add(base,0,k.top*(frame==='fall'?.68:.84),k.z+.63),k.width*.86,k.height*.94,-k.angle+.27*t,.34-.13*t,.06,.142);
 }
 if(frame==='establish'){
  const place=b.point('G7');
  return at(add(place,.18,k.top*.49+t,0),15.5,12.28,k.angle*1.29-.32*t,.527-.21*t,.018,.32);
 }
 const rise=frame==='reveal',retreat=ending&&frame==='wide';
 const view=at(add(base,0,k.top*(rise?.88+.12*t:1),k.z),k.width,k.height,
  k.angle*(rise?1.38-.81*t:1-.73*t),rise?.333-.155*t:.248+.124*t,.033,retreat?-.38:rise?-.14:.103);
 if(rise)view.entrance=reduce?1:transition(-.065,.85,p);
 return view;
}
export async function makeHeroicStage(canvas,plan,profile,progress){
 const [{board:b,rules},{makeScene},paint]=await Promise.all([
  import('../../v2/edition.mjs'),import('../../lantern/scene.mjs'),import('../../v2/effects-paint.mjs')]);
 if(b.id!==plan.id||!b.heroic)throw Error('Heroic scene requires its own field');
 const s=rules.start({...profile,fielded:['archer','mage'],travellers:['archer','mage']});
 s.intents=[];
 for(const a of s.units.filter(u=>u.side==='hero')){
  const name={mara:'Mara',ivo:'Ivo',sela:'Sela'}[a.id];
  [a.at,a.face]=plan.marks[name];
 }
 const world=await makeScene(canvas,s,progress);
 const {art,cast}=world;
 world.board=b;
 const v4=art.illumination?await import('../../v4/diorama/film.mjs'):null;
 v4?.photographed(art);
 if(b.id==='daybreak'){
  try{
   const directed=await (await import('./hunger-film-stage.mjs')).directHunger(world,s,plan,company);
   v4?.miniatures(art,[cast.units.mara?.root,cast.units.ivo?.root,cast.units.sela?.root]);
   return directed;
  }catch(error){world.dispose();throw error}
 }
 const actors=await company(world,b,plan,async()=>null);
 // The company and their guests. The apparition keeps its own carving.
 v4?.miniatures(art,world.rigs??[]);
 let aspect=16/9;
 const sparkle=paint.paintBox(art);
 const hue=b.id==='rimeway'?paint.ice:b.id==='stormlift'?[.54,.36,1]:paint.gilt;
 const at=b.point(b.spawn.boss);
 // An ending is not another live attack. The broken apparition gives up
 // its regalia, then returns whole as the spirit that answers a future call.
 const broken={...s,units:s.units.map(u=>u.side==='hero'?u:{...u,hp:0}),phase:2,result:'win'};
 const win={actor:'boss',kind:'win',hits:[],tiles:[],from:b.spawn.boss,to:b.home,frame:broken};
 const gift=plan.shots.find(x=>x.frame==='gift')?.index??Infinity;
 function draw({shot,p,time,view,reduce}){
  const restoring=plan.ending&&shot.index>=gift;
  const falling=plan.ending&&shot.index===0;
  const current=plan.ending&&!restoring&&!falling?broken:s;
  const v={...view};
  if(v4&&!reduce&&!plan.ending&&shot.index===0)Object.assign(v,v4.reveal(art,v,aspect,p));
  const rite=restoring&&shot.index===gift;
  if(rite)v.entrance=reduce?1:transition(-.38,.42,p);
  world.draw({state:current,view:v,time,clean:true,reduce,redraw:true,afterPose(){
   if(falling)cast.lord.update(s,win,p,time,reduce,v);
   actors(shot,p,time,reduce,v);
   const target=v.track&&cast.lord.anchor(v.track);
   if(target)v.look=add(target,0,v.offset,0);
   sparkle.begin(v);
   if(restoring&&shot.frame!=='mara'&&shot.frame!=='two'){
    const a=reduce?.63:rite?transition(.03,.54,p):.61;
    for(let i=0;i<32;i++){
     const phase=(i*.61803+time*.091)%1;
     const r=1.36+(i%7)*.365,angle=i*2.39+time*.12;
     const q=add(at,r*Math.cos(angle),.14+phase*6.86,r*Math.sin(angle));
     const z=Math.sin(Math.PI*phase)*a;
     sparkle.gleam(q,.043+(i%3)*.016,i%3?hue:paint.foil,z,angle);
     sparkle.glow(q,.184,hue,z*.66);
    }
    sparkle.medallion(add(at,0,.13,0),2.23,hue,a*.76,time*.064);
   }
   sparkle.finish();
  }});
 }
 const resize=(w,h,...rest)=>{aspect=w/h;return world.resize(w,h,...rest)};
 return {board:b,art,cast,draw,resize,dispose:world.dispose};
}
export function playScene(root,options){
 const plan=heroicPlan(options.id,options.ending);
 return player(root,options,{plan,view:heroicView,requiresWebGL:true,
  painting:(shot,view)=>heroicPainting(plan,shot,view),
  stage:(canvas,progress)=>makeHeroicStage(canvas,plan,options.profile,progress)});
}
