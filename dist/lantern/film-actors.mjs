import {Forge,group,shift,gold,gilt,brass,ivory,WOOD,METAL,CLOTH,TAU,sin,cos,smooth,clamp} from '../shrine/forge.mjs';
import {impact} from './film-score.mjs';

// The same blue binding goes from the dam to the witness table. Its last
// spread has the open margin that will become the first page of the roll.
export function account(art,parent,point){
 const base=group(parent,point),book=group(base),m=new Forge();
 book.name='The grain account';
 m.box([0,-.013,0],[.483,.027,.338],'172952',CLOTH);
 for(const side of [-1,1]){
  const x=side*.116;
  m.box([x,.011,0],[.226,.022,.315],'dba955',WOOD);
  m.box([x,.026,0],[.223,.01,.312],ivory,CLOTH);
  m.box([side*.172,.033,0],[.002,.002,.274],'a43818',CLOTH);
  for(let i=0;i<11;i++){
   const z=-.121+.023*i;
   m.box([x,.033,z],[.18,.001,.0017],'ab8141',CLOTH);
   if(side===1&&i>4)continue;
   for(let j=0;j<4;j++)m.tube(Array.from({length:10},(_,k)=>
    [x-.089+j*.043+k*.0037,.034,z-.005-.003*sin(k*7.4+i*j)]),.0014,'393136',CLOTH,3);
  }
  for(const z of [-.156,.156])m.box([side*.227,.002,z],[.03,.012,.021],gilt,METAL);
 }
 m.box([-.013,.038,.113],[.012,.003,.164],'a11e20',CLOTH);
 m.bake(book,art.paint);
 return book;
}

// Suspend the ferryman’s actual shield in front of the bronze tube. The
// stone hammer uses the same solved arm as the quarry, facing the rim.
function answerAtGate({world,actors,pair}){
 const {art}=world,root=group(art.actors,[.419,1.437,3.951]);
 const tube=new Forge(),links=new Forge(),hinge=group(root,[0,.657,0]);
 const wheel=art.stage.getObjectByName('Lantern Gate · hollow bronze wheel');
 const guard=actors.Tovin.guard,shield=guard.clone();
 hinge.add(shield);shield.name='Little Hen · answering bell';
 shield.position.set(0,-.657,0);shield.rotation.set(0,0,0);shield.scale.setScalar(1.27);
 const sections=[[0,-.076,.465],[0,-.141,.435],[0,-.183,.426],[0,-.374,.223],[0,-.75,.189],[0,-1.34,.174]];
 for(let j=0;j<sections.length;j++){
  const [y,z,r]=sections[j];
  if(j){
   const [h,d,a]=sections[j-1];
   const band=(y,z,r)=>Array.from({length:32},(_,i)=>[r*cos(i*TAU/32),y+r*sin(i*TAU/32),z]);
   tube.join(band(h,d,a),band(y,z,r),j%2?'8d481f':'c47d34',METAL);
  }
  tube.ring([0,y,z],r-.019,r+.019,j%2?brass:gilt,METAL,32,'xy');
 }
 for(const s of [-1,1]){
  tube.box([s*.387,-.283,-.278],[.052,1.348,.089],'612e14',WOOD);
  tube.box([s*.387,-.387,-.278],[.069,.061,.118],gold,METAL);
 }
 tube.rod([0,.421,-.175],[0,.679,.004],.031,.02,brass,METAL,8);
 tube.bake(root,art.paint).name='Masons’ voice pipe';
 for(let i=0;i<4;i++)links.tube(Array.from({length:15},(_,j)=>{
  const t=TAU*j/14;
  return [.019*cos(t),-.03-.052*i+.037*sin(t),.012*(i%2)*cos(t)];
 }),.005,gilt,METAL,5);
 links.bake(hinge,art.paint);
 return (shot,p,t,reduce)=>{
  root.visible=shot.index>=5;guard.visible=!root.visible;shield.visible=true;
  const age=(shot.index===6?p-impact:shot.index>6?1:-1)*shot.duration;
  const stroke=clamp(.462+age/1.94);
  if(shot.index===6&&!reduce){
   pair.mallet.rotation.z=0;
   pair.tick(t,false,true,stroke);
  }
  hinge.rotation.z=reduce||age<0?0:.204*sin(age*12)*Math.exp(-2.01*age);
  if(wheel&&!reduce)wheel.rotation.z+=.059*sin(Math.min(age,0)*2.1);
 };
}

export function directScene(stage){
 const {world,actors,plan}=stage;
 const dam=plan.id==='daybreak'&&plan.ending;
 const gate=plan.id==='firebird'&&plan.ending?answerAtGate(stage):null;
 const crown=world.cast.crown?.root,head=crown?.getObjectByName('Oran Dask · the man behind the seal')?.parent;
 const roll=crown?.getObjectByName('Hospital rolls');
 const wheel=crown?.getObjectByName('Winding lever'),keys=crown?.getObjectByName('Granary keys');
 const book=dam?account(world.art,world.art.actors,[-4.59,2.632,-.114]):null;
 if(book){
  const desk=new Forge();
  desk.box([0,-.057,0],[.758,.075,.43],'703618',WOOD);
  for(const x of [-.29,.29])for(const z of [-.15,.15]){
   desk.box([x,-.514,z],[.037,.89,.037],'593224',WOOD);
   desk.box([x,-.118,z],[.066,.049,.067],brass,METAL);
  }
  desk.bake(book.parent,world.art.paint);
 }
 return (shot,p,t,reduce)=>{
  const {speaker,index}=shot,beat=reduce?0:sin(Math.PI*p);
  gate?.(shot,p,t,reduce);
  if(head){
   const speak=speaker==='Dask'?beat:0;
   head.rotation.x+=speak*(.086*sin(t*4.52)-.076)-(plan.ending?.231:0);
   head.rotation.y+=speak*.109*sin(t*1.94);
   if(roll&&!plan.ending){
    const read=index===1?reduce?1:smooth(.09,.49,p):index===2?reduce?0:1-smooth(.06,.68,p):0;
    roll.parent.parent.rotation.x-=.388*read;
    roll.parent.rotation.x+=.165*read;
    head.rotation.x+=.156*read;
   }
   if(wheel&&!plan.ending&&index===2){
    // At "Leave the grain" the ferryman sees the wheel lifted clear.
    const lift=reduce?1:smooth(.06,.41,p)*(1-smooth(.76,1,p));
    wheel.parent.parent.rotation.x-=.514*lift;
    wheel.parent.rotation.z-=.368*lift;
    head.rotation.y-=.162*lift;
   }
   if(keys&&!plan.ending&&index===6){
    const ask=beat*beat;
    keys.parent.parent.rotation.x-=.62*ask;
    keys.parent.rotation.y+=.212*ask;
    keys.rotation.z+=.284*ask*sin(8*t);
    head.rotation.x+=.159*ask;
   }
  }
  if(book){
   book.parent.visible=index>=7;
   const turn=index===8?reduce?1:smooth(.18,.84,p):index>8?1:0;
   book.rotation.y=.21+Math.PI*turn;
   book.position.y=.127*sin(Math.PI*turn);
   book.rotation.z=.116*sin(Math.PI*turn);
   const reading=index>=7&&index<=9;
   actors.Sera.neck.rotation.x+=reading?.337:.043;
   actors.Mara.neck.rotation.x+=reading?.259:0;
   actors.Mara.arms[0].shoulder.rotation.x-=index===8?beat*.59:0;
  }
  // Where a director acts the lines, the hands are already busy.
  if(stage.acted)return;
  const gripping=!plan.ending&&(plan.id==='quarry'||plan.id==='daybreak');
  if(speaker==='Mara'&&!gripping)actors.Mara.arms[1].shoulder.rotation.x-=beat*(plan.ending?.24:.42);
  if(speaker==='Sera'&&actors.Sera)actors.Sera.arms[0].shoulder.rotation.x-=.31*beat;
  if(speaker==='Tovin'&&plan.id==='seedvault'&&!plan.ending){
   const point=smooth(.01,.34,p)*(1-smooth(.61,.97,p))*(reduce?0:1);
   const side=index===1?-1:1;
   actors.Tovin.neck.rotation.y+=.492*point*side;
   actors.Tovin.torso.rotation.y+=.291*point*side;
   actors.Tovin.arms[1].shoulder.rotation.x-=.823*point;
  }
  if(speaker==='Ivo'&&actors.Ivo)actors.Ivo.neck.rotation.x+=.123*beat;
 };
}
