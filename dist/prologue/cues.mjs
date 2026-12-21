import {chapters,lines} from './story.mjs';

// English performances, rounded up to a hundredth of a second. Let the
// prologue breathe at the bell and on the news from the border.
const takes=[2.55,3.66,2.55,2.70,3.36,2.66,4.21,2.98,3.74,3.83,2.04,1.97,3.66,2.93,1.76,3.68,2.04,3.72,3.44,4.30,2.16,2.98,3.91,4.00,1.78,1.82,2.89,3.23,1.38,2.51,2.89,3.64,3.66,2.87,1.12,3.44,2.38,1.74,1.27];
const beats=[
 [2.4,.9,.84,1.28,1.7],
 [1.1,.8,.97,.72,.9,1.32],
 [.7,.75,.81,1.2,1.05,1.84,2.4],
 [.62,.99,.85,.8,.74,1.22,2.5],
 [1.25,1.86,1.05,1.11,1.63,2.08],
 [1.15,1.32,.96,1.44,1.83,.93,1.3],
 [1.14,.96,.85,1.47,.95,1.34,.86,2.66]
];
export const cues=[];
let at=0;
export const leaves=chapters.map(([id,title,parts],i)=>{
 const start=at;
 at+=beats[i][0];
 for(let j=0;j<parts.length;j++){
  const n=cues.length,voice=takes[n],duration=voice+beats[i][j+1];
  cues.push({...lines[n],index:n,start:+at.toFixed(2),voice,duration:+duration.toFixed(2)});
  at+=duration;
 }
 return {id,title,index:i,start:+start.toFixed(2),end:+at.toFixed(2),duration:+(at-start).toFixed(2)};
});
export const duration=+at.toFixed(2);
export function current(at){
 const leaf=leaves.find(x=>at<x.end)||leaves[leaves.length-1];
 const index=cues.findIndex(c=>at>=c.start&&at<c.start+c.voice+.46);
 return {leaf,cue:cues[index]||null,t:(at-leaf.start)/leaf.duration};
}
