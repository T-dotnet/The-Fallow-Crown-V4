// One stage actor for the three boss floors. The Hollow King keeps all of
// his bodies under a single root and shows one at a time.
import {group,shift,sub,smooth} from '../../shrine/forge.mjs';
import {place} from '../../v2/effects-strokes.mjs';
import {reading} from './stage.mjs';
import {othrak} from './othrak.mjs';
import {cindermane} from './cindermane.mjs';
import {shroud} from './shroud.mjs';
import {throne} from './throne.mjs';
import {king} from './king.mjs';
export const lords={othrak,cindermane,shroud,throne,king};

export function makeLord(art,b){
 const {trial}=b.dungeon,origin=b.point(b.spawn.boss),root=group(art.actors);
 root.name=trial.name;root.position.set(...origin);
 const rest={left:sub(b.point(b.spawn.left),origin),right:sub(b.point(b.spawn.right),origin)};
 const forms=(trial.forms||[trial]).map(form=>{const o=lords[form.body](art,rest);root.add(o.root);return o});
 let now=0;
 const turn=i=>{now=i;forms.forEach((o,j)=>o.root.visible=j===i)};
 turn(0);
 const act=(i,s,e,t,time,reduce,view)=>forms[i].pose(time,reading(b,origin,s,e,t,reduce,view));
 function update(s,e,t=1,time=0,reduce=false,view={}){
  const at=Math.min(forms.length,Math.max(1,s.form||1))-1;
  if(e?.heroic!=='form'){turn(at);return act(at,s,e,t,time,reduce,view)}
  // The old shape goes under in the first half. The next one rises after it.
  const next=Math.min(forms.length,e.frame?.form||at+2)-1,old=Math.max(0,next-1);
  if(t<.46){turn(old);act(old,s,{...e,kind:'win',heroic:'win'},t/.46,time,reduce,view)}
  else{turn(next);act(next,e.frame||s,{kind:'entrance',hits:[],tiles:[]},1,time,reduce,{...view,entrance:smooth(0,1,(t-.46)/.54)})}
 }
 // A point the camera, the labels and the spells can hold on to.
 function anchor(id){const [node,offset]=forms[now].anchors[id]||forms[now].anchors.boss;return place(node,offset,shift(origin,0,1))}
 return {root,anchor,update,dispose(){forms.forEach(o=>o.dispose?.());root.removeFromParent()}};
}
