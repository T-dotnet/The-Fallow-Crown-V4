// Named, hand-traced terrain anchors on the painted battlefield. Edges are deliberate paths.
const raw=[
 ['a',236,355,44,21,1,'meadow','b c d'],
 ['b',309,333,44,23,1,'meadow','d e'],
 ['c',269,398,48,24,1,'meadow','d f'],
 ['d',371,370,51,26,1,'meadow','e f g'],
 ['e',425,310,44,22,1,'dry meadow','g h i'],
 ['f',390,429,47,23,1,'meadow','g'],
 ['g',497,361,48,24,1,'meadow','h x1'],
 ['h',537,305,45,22,1,'bank','j'],
 ['i',393,249,36,18,1,'wood edge','h k'],
 ['k',312,198,34,17,2,'lower terrace','l m'],
 ['l',245,202,34,17,2,'lower terrace','n'],
 ['m',267,153,33,16,2,'lower terrace','n'],
 ['n',208,132,33,16,3,'upper terrace','o'],
 ['o',154,104,35,16,3,'upper terrace',''],
 ['j',578,293,27,14,0,'ford','p'],
 ['p',631,285,25,13,0,'stepping stones','q'],
 ['q',680,275,24,12,0,'stepping stones','r'],
 ['r',725,266,24,12,0,'stepping stones','s'],
 ['s',775,256,25,13,0,'stepping stones','t'],
 ['t',823,245,36,17,1,'far bank','u v'],
 ['u',873,209,37,18,1,'woodland path','v w x2'],
 ['v',925,241,35,17,1,'far bank','w'],
 ['w',910,170,34,16,2,'upper path','aa'],
 ['x1',678,340,26,14,0,'deep water','x2'],
 ['x2',746,311,26,14,0,'deep water',''],
 ['aa',196,405,43,20,2,'lookout trail','ab ac',1],
 ['ab',267,404,47,23,2,'meadow','ad ae',1],
 ['ac',169,332,42,21,2,'wood edge','ae af',1],
 ['ad',327,439,47,22,2,'meadow','ag',1],
 ['ae',339,362,46,24,2,'dry meadow','ad af ah',1],
 ['af',340,303,40,21,2,'meadow','ah ai',1],
 ['ag',412,430,49,25,2,'meadow','ah aj',1],
 ['ah',428,360,47,22,2,'meadow','ai aj ak',1],
 ['ai',315,231,41,19,2,'wood edge','ak al',1],
 ['aj',522,422,45,21,2,'meadow','ak am',1],
 ['ak',511,354,45,22,2,'stone approach','al am',1],
 ['al',555,280,36,19,2,'stone approach','an',1],
 ['am',610,312,41,20,2,'lower ruins','an ao',1],
 ['an',569,232,39,18,3,'stair terrace','ao ap',1],
 ['ao',625,171,36,18,3,'lookout ledge','ap as al',1],
 ['ap',693,143,38,19,3,'upper ruins','aq as',1],
 ['aq',769,121,35,17,3,'upper ruins','ar at',1],
 ['ar',839,126,34,16,3,'watchtower','at',1],
 ['as',778,176,35,17,3,'lookout ledge','at',1],
 ['at',886,161,35,17,3,'upper ruins','',1],
];
export const cells=new Map(raw.map(([id,x,y,w,h,z,name,links,zone=0])=>[id,{id,x,y,w,h,z,name,zone,neighbors:links?links.split(' '):[]}]));
for(const t of cells.values())for(const n of [...t.neighbors]){const linked=cells.get(n);if(!linked.neighbors.includes(t.id))linked.neighbors.push(t.id);}
export const zones=[{name:'Alder Ford',art:'river.webp'},{name:'Crown Lookout',art:'lookout.webp'}];
export const reset=()=>({round:1,at:'b',hp:38,max:38,foes:[{id:'levy',name:'Crown levy',hp:13,max:13,at:'h',sprite:'guard'},{id:'sill',name:'Sill archer',hp:10,max:10,at:'t',sprite:'bow'},{id:'watch',name:'Lookout captain',hp:15,max:15,at:'ar',sprite:'guard'}],moved:false,acted:false,result:null,fire:{},ice:{},ash:{},magic:{ember:2,frost:1,lightning:1,boulder:1}});
const effect=(t,u)=>Math.max(-2,Math.min(2,cells.get(t).z-cells.get(u).z));
export const enemyAt=(s,id)=>s.foes.find(e=>e.hp>0&&e.at===id);
const terrain=id=>cells.get(id).name;
const edge=(a,b)=>cells.get(a).neighbors.includes(b);
const open=(s,id)=>terrain(id)!=='deep water'||!!s.ice[id];
const dry=id=>terrain(id)==='dry meadow'||terrain(id)==='meadow';
const wood=id=>terrain(id)==='wood edge'||terrain(id)==='woodland path';
const water=id=>['deep water','ford','stepping stones'].includes(terrain(id));
const getReach=(s,start,steps,blocked,through=false)=>{
 const paths=new Map([[start,[start]]]),q=[start];
 for(let i=0;i<q.length;i++){const f=q[i],p=paths.get(f);if(p.length-1>=steps)continue;
  for(const n of cells.get(f).neighbors)if(!paths.has(n)&&(through||(open(s,n)&&!(f==='ao'&&n==='al')&&!(f==='al'&&n==='ao')))&&!blocked(n)){paths.set(n,[...p,n]);q.push(n);}
 }
 paths.delete(start);return paths;
};
const route=(s,source,target,through=false)=>source===target?0:(getReach(s,source,60,()=>false,through).get(target)?.length??100)-1;
export const walkable=s=>s.result||s.moved||s.acted?new Map():getReach(s,s.at,3,id=>!!enemyAt(s,id));
export const mayStrike=(s,id)=>!s.result&&!s.acted&&!!enemyAt(s,id)&&edge(s.at,id);
export function move(s,id){const path=walkable(s).get(id);if(!path)return null;s.at=id;s.moved=true;return path;}
function assess(s){if(!s.hp)s.result='loss';else if(!s.foes.some(f=>f.hp>0))s.result='win';}
export function strike(s,id){
 if(!mayStrike(s,id))return null;
 const enemy=enemyAt(s,id),damage=8+effect(s.at,id)*2;s.acted=true;enemy.hp=Math.max(0,enemy.hp-damage);assess(s);return {enemy,damage};
}
const launches={l:['k','i','e'],an:['al','ak','aj']};
const distance=(s,id)=>route(s,s.at,id,true);
function shoveDestination(s,id){
 const a=cells.get(s.at),b=cells.get(id);
 if(a.zone!==b.zone)return null;
 const dx=b.x-a.x,dy=b.y-a.y;
 const forward=b.neighbors.filter(k=>k!==s.at&&cells.get(k).zone===b.zone).map(k=>{
  const q=cells.get(k),u=q.x-b.x,v=q.y-b.y;
  return [k,(u*dx+v*dy)/(Math.hypot(u,v)*Math.hypot(dx,dy)||1)];
 }).sort((a,b)=>b[1]-a[1])[0];
 if(!forward||forward[1]<.27)return ['lookout ledge','upper terrace','bank'].includes(b.name)?'fall':null;
 const dest=forward[0];
 return enemyAt(s,dest)||cells.get(dest).z>b.z?null:open(s,dest)?dest:'fall';
}
function landing(s,id){
 const a=cells.get(s.at),b=cells.get(id);
 if(a.zone!==b.zone||a.z<=b.z||distance(s,id)>3)return null;
 return b.neighbors.find(k=>cells.get(k).z===b.z&&open(s,k)&&!enemyAt(s,k)&&k!==s.at&&distance(s,k)<=3)??null;
}
export function canCast(s,kind,id){
 if(!cells.has(id)||s.result||s.acted||cells.get(s.at).zone!==cells.get(id).zone)return false;
 const d=distance(s,id);
 if(kind==='leap')return !!enemyAt(s,id)&&!!landing(s,id);
 if(kind==='shove')return mayStrike(s,id)&&!!shoveDestination(s,id);
 if(!s.magic[kind]||d>4)return false;
 if(kind==='ember')return dry(id)&&!s.fire[id]&&!s.ash[id];
 if(kind==='lightning')return wood(id)&&!s.fire[id]&&!s.ash[id];
 if(kind==='frost')return water(id)&&!s.ice[id];
 if(kind==='boulder')return !!launches[id];
 return false;
}
export function cast(s,kind,id){
 if(!canCast(s,kind,id))return null;
 const v=enemyAt(s,id);s.acted=true;if(s.magic[kind])s.magic[kind]--;
 const report={kind,at:id,targets:[],message:''};
 const harm=(u,n)=>{if(!u)return;const damage=Math.min(u.hp,n);u.hp-=damage;report.targets.push({id:u.id,at:u.at,damage});};
 if(kind==='ember'||kind==='lightning'){
  s.fire[id]=kind==='lightning'?3:2; if(kind==='lightning')harm(v,6);
  report.message=kind==='lightning'?'Lightning sets the woods alight.':'Dry grass is burning.';
 }else if(kind==='frost'){
  for(const t of [id,...cells.get(id).neighbors])if(water(t))s.ice[t]=3;
  report.message='The ford freezes for three turns.';
 }else if(kind==='boulder'){
  const path=launches[id];report.path=[id,...path];for(const tile of path)harm(enemyAt(s,tile),11);
  report.message='The boulder crashes down the slope.';
 }else if(kind==='shove'){
  const dest=shoveDestination(s,id);
  if(dest==='fall'){harm(v,v.hp);report.message='The patrol member falls from the edge.';}
  else{v.at=dest;report.push={id:v.id,path:[id,dest]};harm(v,cells.get(dest).z<cells.get(id).z?8:2);report.message='Mara shoves the patrol member back.';}
 }else{
  const dest=landing(s,id);report.jump=[s.at,dest];s.at=dest;s.moved=true;harm(v,13);report.message='Leap Strike lands for bonus damage.';
 }
 assess(s);return report;
}
export function next(s){
 if(s.result)return [];
 let logs=[];
 for(const e of s.foes.filter(v=>v.hp>0)){
  // Protect the upper lookout until Mara crosses onto that sector.
  if(e.id==='watch'&&cells.get(s.at).zone===0)continue;
  const adjacent=()=>edge(e.at,s.at),canShoot=()=>e.sprite==='bow'&&cells.get(e.at).zone===cells.get(s.at).zone&&route(s,e.at,s.at,true)<=2;
  if(!adjacent()&&!canShoot()){
   const p=[...getReach(s,e.at,2,id=>id===s.at||!!enemyAt(s,id))].sort((a,b)=>route(s,a[0],s.at)-route(s,b[0],s.at))[0];
   if(p){e.at=p[0];logs.push({id:e.id,path:p[1]});}
  }
  if(adjacent()||canShoot()){
   const damage=Math.max(1,(e.sprite==='bow'?3:4)+effect(e.at,s.at)-(wood(s.at)&&!s.ash[s.at]&&e.sprite==='bow'?2:0));
   s.hp=Math.max(0,s.hp-damage);logs.push({id:e.id,hit:true,damage,archer:e.sprite==='bow',from:e.at,to:s.at});if(!s.hp)break;
  }
 }
 const newFire={};for(const id of Object.keys(s.fire)){
  const v=enemyAt(s,id);if(v){v.hp=Math.max(0,v.hp-4);logs.push({id:v.id,fire:true,damage:4});}
  if(s.at===id){s.hp=Math.max(0,s.hp-4);logs.push({id:'mara',fire:true,damage:4});}
  if(s.fire[id]>1){s.fire[id]--;for(const n of cells.get(id).neighbors)if(dry(n)&&!s.ash[n]&&!s.fire[n])newFire[n]=2;}
  else{delete s.fire[id];s.ash[id]=true;}
 }
 Object.assign(s.fire,newFire);
 for(const id of Object.keys(s.ice))if(s.ice[id]>1)s.ice[id]--;else if(s.at!==id&&!enemyAt(s,id))delete s.ice[id];
 s.round++;s.moved=s.acted=false;assess(s);return logs;
}
