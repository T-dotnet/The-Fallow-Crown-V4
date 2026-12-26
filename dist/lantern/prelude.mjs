import {playScene} from './cutscene.mjs';
import {acts,byId} from './story.mjs';
import {voiceClip} from './voices/index.mjs';
import {preludes} from './prelude-lines.mjs';

// The visiting actors take the places of the regular party on the apron.
// This is a tableau in the film only. The battle deploys its own formation.
const marks={
 quarry:{Mara:['C11',2.33],Tovin:['B10',1.53],Petar:['D10',-.78],Ivo:['B10',1.53],Sela:['D10',-.78]},
 rampart:{Mara:['F12',-2.33],Sera:['E11',.76],Ivo:['E11',.76],Sela:['G12',-2.91]}
};
// Leave room for a glance at the cord and a silent beat on the wax seals.
const breaths={quarry:[.22,.34,.32,.62,.24,.32,.55,.94],rampart:[.43,.27,.85,.5,.63,.61,1.3]};
export function preludePlan(id,recording=voiceClip){
 if(!Object.hasOwn(preludes,id))throw new RangeError('No act introduction at '+id);
 const chapter=byId(id),act=acts.find(a=>a.act===chapter.act),lines=preludes[id];
 const shots=[{index:0,start:0,duration:id==='quarry'?2.85:3.25}];
 let duration=shots[0].duration;
 for(const [i,[speaker,line]] of lines.entries()){
  const clip=recording(id,'prelude',i);
  const length=Math.max(clip.duration+breaths[id][i],line.length/18,2.42);
  shots.push({index:i+1,start:duration,duration:length,speaker,line,clip});
  duration+=length;
 }
 return {id,filmId:id+'-prelude',ending:false,marks:marks[id],shots,duration,chapter:{...chapter,subtitle:act.name}};
}

const eye={Mara:1.196,Petar:1.21,Tovin:1.138,Sera:1.19,Dask:2.075};
const smooth=t=>t*t*(3-2*t);
export function preludeView(b,plan,shot,p,aspect,reduce=false){
 const {id,marks}=plan,i=shot.index,vertical=aspect<1;
 // The broad view and the voice share a timeline. On reduced motion the
 // cuts remain, but every frame between two cuts has the same composition.
 const cut=id==='quarry'?({1:.42,5:.61,6:.36})[i]:({3:.58,4:.47,7:.41})[i];
 const insert=cut&&p>=cut;
 const t=reduce?.5:smooth(!cut?p:insert?(p-cut)/(1-cut):p/cut);
 function frame(point,width,height,yaw,pitch,arc=.14,travel=-.11,lead=0){
  const span=Math.max(width,height*aspect)*(1+travel*(t-.5));
  yaw+=arc*(t-.5);
  pitch+=.028*(.5-t);
  const inset=i===0?.012:aspect>1.95?.164:vertical?.098:.128;
  const [x,y,z]=point;
  return {look:[x+lead*span*Math.cos(yaw),y-inset*span/aspect,z-lead*span*Math.sin(yaw)],span,yaw,pitch};
 }
 function face(name,yaw,height,lead=0,pitch=.106,arc=.185){
  const [x,y,z]=b.point(name==='Dask'?b.spawn.boss:marks[name][0]);
  const turn=name==='Dask'?0:marks[name][1],ahead=name==='Dask'?.227:.092;
  return frame([x+ahead*Math.sin(turn),y+eye[name],z+ahead*Math.cos(turn)],
   Math.max(.83,height*.694),height,yaw,pitch,arc,-.135,lead);
 }
 if(id==='quarry'){
  // Descend past the windlass to the illuminated kitchen gallery. Petar's
  // first words arrive over its seven windows before the cut to his face.
  if(!i)return frame([.87,4.52-.87*t,-5.42],5.6,5.8,.38,.12,-.236,-.219);
  if(i===1&&!insert)return frame([1.55-.76*t,2.935,-4.94],2.46,1.82,.144,.151,-.068,.037);
  if(i===1)return face('Petar',-.466,1.38,-.105);
  // Keep the reverse angle on the open side of Petar's raised mallet.
  // Looking past his left shoulder hides Mara's face on her first line.
  if(i===2)return face('Mara',2.89,1.195,-.074,.229,.114);
  if(i===3)return face('Tovin',.891,1.47,.12,.079);
  // Follow his glance towards Tovin. The old diagonal through C11 put
  // Mara's head over Petar's mouth during the question about the hinges.
  if(i===4)return face('Petar',-1.177,1.012,-.085,.087,-.142);
  if(i===5&&!insert)return face('Tovin',1.011,1.074,.081,.114,-.196);
  if(i===5||i===6&&!insert){
   // The view holds across the speaker change while the four surviving
   // knots move under Petar's wrist. No jump at the join, even on seek.
   const u=reduce?.5:i===5?.5*t:.5+.5*t;
   const [x,y,z]=b.point(marks.Petar[0]);
   const span=Math.max(.508,.652*aspect)*(1.08-.16*u);
   return {continuous:true,look:[x-.086,y+.774-(aspect>1.95?.16:.106)*span/aspect,z+.266],
    span,yaw:-.404+.175*u,pitch:.184-.076*u};
  }
  if(i===6)return face('Petar',-.476,1.336,-.105,.091,-.164);
  if(i===7)return face('Mara',2.872,1.078,-.084,.178,-.138);
  return face('Petar',-.502,1.085,-.082,.096,.132);
 }
 // Start down among the cutwaters, then make the full distance of the
 // bridge legible before moving from its commander to the hospital rolls.
 if(!i)return frame([1.06-.39*t,1.61+1.24*t,-.53],5.16,5.89,.631,.209,-.243,.248);
 if(i===1)return face('Sera',.32,1.419,.117,.123,-.217);
 if(i===2)return face('Mara',-1.947,1.125,-.101,.157,.173);
 if(i===3&&!insert)return face('Sera',.494,1.058,.085,.053,.126);
 if(i===3)return frame([2.573,.526,-1.034],2.413,2.306,1.189,.464,.257,.143);
 if(i===4&&!insert)return frame([0,2.907,-4.343],3.355,4.286,-.28,.147,.186,-.211);
 if(i===4)return face('Dask',.354,1.922,-.089,.089,-.181);
 if(i===5)return face('Mara',-2.537,1.278,-.091,.161,-.235);
 if(i===6)return face('Dask',-.292,1.63,.087,.069,.148);
 if(!insert)return face('Mara',-2.694,1.033,-.093,.108,-.102);
 return frame([-.43,3.25,-3.928],.824,1.012,-.209,.185,.103,-.142);
}

export function playPrelude(root,options={}){
 const plan=preludePlan(options.id);
 // Keep the sculpting toolkit out of the illustrated fallback path.
 const cast=async stage=>(await import('./prelude-cast.mjs')).directPrelude(stage);
 return playScene(root,{...options,ending:false},{plan,view:preludeView,cast});
}
