// Named, hand-traced terrain anchors on the painted battlefield. Edges are deliberate paths.
const raw=[
 ['a',236,355,44,21,1,'meadow','b c d'],
 ['b',309,333,44,23,1,'meadow','d e'],
 ['c',269,398,48,24,1,'meadow','d f'],
 ['d',371,370,51,26,1,'meadow','e f g'],
 ['e',425,310,44,22,1,'meadow','g h i'],
 ['f',390,429,47,23,1,'meadow','g'],
 ['g',497,361,48,24,1,'meadow','h'],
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
 ['u',873,209,37,18,1,'woodland path','v w'],
 ['v',925,241,35,17,1,'far bank','w'],
 ['w',910,170,34,16,2,'upper path',''],
];
export const cells=new Map(raw.map(([id,x,y,w,h,z,name,links])=>[id,{id,x,y,w,h,z,name,neighbors:links?links.split(' '):[]}]));
for(const t of cells.values())for(const n of [...t.neighbors]){const linked=cells.get(n);if(!linked.neighbors.includes(t.id))linked.neighbors.push(t.id);}
export const reset=()=>({round:1,at:'b',hp:26,foes:[{id:'levy',name:'Crown levy',hp:13,max:13,at:'h',sprite:'guard'},{id:'sill',name:'Sill archer',hp:10,max:10,at:'t',sprite:'bow'}],moved:false,acted:false,result:null});
const effect=(t,u)=>Math.max(-2,Math.min(2,cells.get(t).z-cells.get(u).z));
export const enemyAt=(s,id)=>s.foes.find(e=>e.hp>0&&e.at===id);
const getReach=(start,steps,blocked)=>{
 const paths=new Map([[start,[start]]]),q=[start];
 for(let i=0;i<q.length;i++){const f=q[i],p=paths.get(f);if(p.length-1>=steps)continue;
  for(const n of cells.get(f).neighbors)if(!paths.has(n)&&!blocked(n)){paths.set(n,[...p,n]);q.push(n);}
 }
 paths.delete(start);return paths;
};
export const walkable=s=>s.result||s.moved||s.acted?new Map():getReach(s.at,3,id=>!!enemyAt(s,id));
export const mayStrike=(s,id)=>!s.result&&!s.acted&&!!enemyAt(s,id)&&cells.get(s.at).neighbors.includes(id);
export function move(s,id){const path=walkable(s).get(id);if(!path)return null;s.at=id;s.moved=true;return path;}
export function strike(s,id){
 if(!mayStrike(s,id))return null;
 const enemy=enemyAt(s,id),damage=8+effect(s.at,id)*2;s.acted=true;enemy.hp=Math.max(0,enemy.hp-damage);
 if(!s.foes.some(f=>f.hp>0))s.result='win';return {enemy,damage};
}
const route=(source,target)=>getReach(source,50,()=>false).get(target)?.length??99;
export function next(s){
 if(s.result)return [];
 const logs=[];
 for(const e of s.foes.filter(v=>v.hp>0)){
  const adjacent=()=>cells.get(e.at).neighbors.includes(s.at);
  if(!adjacent()){
   const p=[...getReach(e.at,2,id=>id===s.at||!!enemyAt(s,id))].sort((a,b)=>route(a[0],s.at)-route(b[0],s.at))[0];
   if(p){e.at=p[0];logs.push({id:e.id,path:p[1]});}
  }
  if(adjacent()){const damage=4+effect(e.at,s.at);s.hp=Math.max(0,s.hp-damage);logs.push({id:e.id,hit:true,damage});if(!s.hp){s.result='loss';break;}}
 }
 s.round++;s.moved=s.acted=false;return logs;
}
