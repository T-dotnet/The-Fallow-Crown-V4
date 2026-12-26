import {lastLeaf} from './epilogue-lines.mjs';
import {voiceClip} from './voices/index.mjs';
import {playScene,scenePainting} from './cutscene.mjs';
import {saveData} from '../shrine/arrival-frame.mjs';
import {campaignArt} from '../shrine/campaign-art.mjs';

export {lastLeaf};
export const epilogueTitle='One More Line';
const place=i=>i<3?'That winter':i<8?'The hearing':i<11?'The new gatekeepers':i<14?'In spring':'Reedmarket · Years later';
export function epiloguePlan(){
 const shots=[{index:0,start:0,duration:2.9,place:place(0)}];
 let duration=shots[0].duration;
 for(const [i,[speaker,line]] of lastLeaf.entries()){
  const clip=voiceClip('daybreak','epilogue',i),index=i+1;
  const breath=index===lastLeaf.length?4.7:place(index)!==place(index+1)?.95:index===12?.93:.29;
  const span=Math.max(2.42,line.length/18,clip.duration+breath);
  shots.push({index,start:duration,duration:span,speaker,line,clip,place:place(index)});
  duration+=span;
 }
 return {id:'daybreak',filmId:'daybreak-epilogue',title:epilogueTitle,ending:true,fadeOut:1.75,
  chapter:{act:5,title:'Epilogue'},shots,duration};
}

// Targets in the painted set. Width and height are both minimums, so the
// blade, the line on the door and the flower survive portrait framing.
const frames=[
 [0,1.49,-.41,3.55,2.52,-.23,.32],
 [-.31,1.32,.17,.81,.76,.44,.38],
 [.72,1.48,.15,.65,.82,-.36,.17],
 [.15,1.61,-.37,.96,1.27,-.28,.081],
 [-.76,1.61,-.39,.96,1.34,.19,.16],
 [.05,1.24,.15,.85,.77,-.32,.89],
 [1.06,1.59,-.34,.84,1.09,-.34,.122],
 [.11,1.53,-.34,1.14,1.27,-.23,.275],
 [0,1.59,-.24,2.18,2.06,-.27,.19],
 [.98,1.66,-.19,.9,.95,.27,.15],
 [-.27,1.2,.65,.97,.94,-.17,1.14],
 [-.76,1.6,-.36,.88,1.21,.23,.093],
 [.16,1.62,-.36,.75,1.01,-.21,.106],
 [-.29,1.51,-.39,1.72,1.64,.01,.17],
 [-.19,1.41,.03,2.42,2.04,-.37,.35],
 [-.28,1.215,.713,.52,.52,.11,1.02],
 [.135,1.216,.601,.56,.47,-.27,.79],
 [-.284,1.78,-.295,.84,1.02,.52,.14],
 [.19,1.61,-.47,.72,1.04,-.26,.13],
 [-.115,1.65,-.48,1.31,1.27,.051,.23],
 [.178,1.81,-.553,.719,.58,.164,.238],
 [-.28,1.215,.713,.49,.5,-.05,1.179]
];
export function epilogueView(b,plan,shot,p,aspect,reduce=false){
 const index=shot.index;
 const signing=index===7&&p>=.51;
 const [x,y,z,w,h,pan,tilt]=signing?[.134,1.26,.084,.631,.639,.325,1.11]:frames[index];
 if(index===7)p=signing?(p-.51)/.49:p/.51;
 const u=reduce?.5:p*p*(3-2*p),drift=u-.5;
 const span=Math.max(w,h*aspect)*(1+drift*(index===21?.7:index===8?.21:-.16));
 const inset=index===0?.025:aspect>1.92?.166:.113;
 return {look:[x,y-inset*span/aspect,z],span,yaw:pan+drift*(index%2?.131:-.117),pitch:tilt-drift*.044};
}
export function epiloguePainting(shot,view=globalThis){
 if(saveData(view))return scenePainting('daybreak',view);
 const i=shot.index;
 const key=i<3?'orchard':i<8?'witness':i<14?'cistern':'reedmarket';
 // The hosted paintings live alongside the other Act III plates at Cinema.
 // Keep relative file resolution for offline viewers and production checks.
 const href=campaignArt(key,import.meta.url);
 return {backgroundImage:'url("'+href+'")',
  backgroundSize:'cover',backgroundPosition:'50% 43%'};
}
export function epilogue({root,prefs={},sound=prefs.sound??true,reduce=prefs.reduce,...ctx}={}){
 const plan=epiloguePlan();
 const stage=async(canvas,step)=>(await import('./epilogue-stage.mjs')).makeEpilogue(canvas,step,plan);
 return playScene(root,{...ctx,prefs,id:'daybreak',ending:true,sound,reduce},
  {plan,view:epilogueView,painting:epiloguePainting,stage,requiresWebGL:true});
}
