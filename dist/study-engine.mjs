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
 ['ar',839,126,34,16,3,'watchtower','at ga',1],
 ['as',778,176,35,17,3,'lookout ledge','at',1],
 ['at',886,161,35,17,3,'upper ruins','',1],
 ['ga',115,397,38,20,1,'gate trail','gb gc',2],
 ['gb',200,381,42,21,1,'meadow','gd ge',2],
 ['gc',136,316,39,20,1,'wood edge','ge gf',2],
 ['gd',301,389,43,22,1,'dry meadow','gg',2],
 ['ge',276,338,44,22,1,'meadow','gd gf gh',2],
 ['gf',220,284,40,20,1,'wood edge','gh gi',2],
 ['gg',399,389,46,23,1,'meadow','gh gj',2],
 ['gh',386,352,46,23,1,'meadow','gi gj gk',2],
 ['gi',353,291,43,20,1,'meadow','gk gl',2],
 ['gj',483,407,45,23,1,'river path','gk gu',2],
 ['gk',479,350,43,22,1,'dry meadow','gl gm',2],
 ['gl',453,286,42,20,1,'stone approach','gm go',2],
 ['gm',563,345,40,20,1,'ledger plinth','gn go',2],
 ['gn',920,166,36,18,3,'lantern signal','gt gv',2],
 ['go',548,186,39,19,2,'stair terrace','gp gq',2],
 ['gp',625,150,39,19,2,'lower gate','gq gr',2],
 ['gq',476,115,39,19,3,'ruined ledge','gs gr',2],
 ['gr',695,126,42,19,2,'ruined ledge','gs gt',2],
 ['gs',625,122,37,18,3,'upper gate','gt gv',2],
 ['gt',887,207,38,19,2,'upper grass','gv',2],
 ['gu',738,426,30,13,0,'ford','',2],
 ['gv',877,152,38,18,3,'sluice crown','',2],
];
export const cells=new Map(raw.map(([id,x,y,w,h,z,name,links,zone=0])=>[id,{id,x,y,w,h,z,name,zone,neighbors:links?links.split(' '):[]}]));
for(const t of cells.values())for(const n of [...t.neighbors]){const linked=cells.get(n);if(!linked.neighbors.includes(t.id))linked.neighbors.push(t.id);}
export const zones=[{name:'Alder Ford',art:'river.webp'},{name:'Crown Lookout',art:'lookout.webp'},{name:'Lantern Gate',art:'gate.webp'}];
export const jobs={
 Warden:{hp:38,move:3,range:1,power:8,skill:'leap',desc:'Leap from a higher terrace and land next to the target.'},
 Sentinel:{hp:45,move:3,range:1,power:9,skill:'brace',desc:'Brace to halve all hits until the next round.'},
 Ranger:{hp:30,move:4,range:3,power:6,skill:'pin',desc:'Shoot from three tiles away or pin an enemy in place.'},
 Pyromancer:{hp:29,move:3,range:2,power:7,skill:'lightning',desc:'Carry extra Ember and Lightning charges to control trees and grass.'},
 Tidecaller:{hp:33,move:3,range:2,power:6,skill:'mend',desc:'Freeze extra crossings or heal a nearby ally.'},
 Duelist:{hp:34,move:4,range:1,power:10,skill:'lunge',desc:'Lunge across two tiles or use Rend to punish enemy movement.'}
};
export const kits={
 none:{name:'Field kit',desc:'No combat modifier.'},
 mail:{name:'Padded mail',desc:'+5 maximum health.',hp:5},
 blade:{name:'Pilgrim’s blade',desc:'+2 strike damage.',power:2},
 boots:{name:'Ferryman’s boots',desc:'+1 move and +1 Frost.',move:1},
 seal:{name:'Keeper’s seal',desc:'+1 Lightning and +3 health.',hp:3}
};
const unit=(id,name,at,job,kit='none',sprite=id)=>{
 const j=jobs[job],k=kits[kit]??kits.none,hp=j.hp+(k.hp??0);
 return {id,name,at,job,kit,hp,max:hp,power:j.power+(k.power??0),range:j.range,move:j.move+(k.move??0),sprite,moved:false,acted:false,brace:false};
};
const enemy=(id,name,at,hp,sprite,range=sprite==='bow'?2:1)=>({id,name,at,hp,max:hp,sprite,range,pin:0});
export const ally=s=>s.party.find(u=>u.id===s.active&&u.hp>0)??s.party.find(u=>u.hp>0)??s.party[0];
export const enemyAt=(s,id)=>s.foes.find(e=>e.hp>0&&e.at===id);
export const friendAt=(s,id)=>s.party.find(u=>u.hp>0&&u.at===id);
export function select(s,id){if(!s.party.some(v=>v.id===id&&v.hp>0))return false;s.active=id;return true;}
export function reset(config={}){
 const m=config.mission??'ford', job=jobs[config.job]?config.job:'Warden',kit=kits[config.kit]?config.kit:'none';
 const party=m==='ford'?[unit('mara','Mara Venn','b',job,kit),unit('ivo','Ivo Ash','c','Ranger','none','ranger'),unit('sela','Sela Rill','a','Tidecaller','none','mender')]:[unit('mara','Mara Venn','ga',job,kit),unit('ivo','Ivo Ash','gb','Ranger','none','ranger'),unit('sela','Sela Rill','gc','Tidecaller','none','mender')];
 const foes=m==='ford'?[enemy('levy','Crown levy','h',13,'guard'),enemy('sill','Sill archer','t',10,'bow'),enemy('watch','Lookout captain','ar',15,'guard'),enemy('ridge','Ridge marksman','aq',11,'bow'),enemy('gatelevy','Gate guard','go',14,'guard'),enemy('gateshot','Gate archer','gs',12,'bow'),enemy('marshal','Crown marshal','gv',20,'guard')]:[enemy('block','Gate guard','gk',15,'guard'),enemy('tower','Watch archer','gq',13,'bow'),enemy('marshal','Crown marshal','gs',20,'guard')];
 for(const e of foes)face(e,cells.get(e.at).zone===cells.get(party[0].at).zone?party[0].at:cells.get(e.at).neighbors[0]);
 return {round:1,mission:m,active:'mara',party,foes,result:null,fire:{},ice:{},ash:{},venom:{},claim:false,magic:{venom:2,ember:job==='Pyromancer'?4:2,frost:job==='Tidecaller'||kit==='boots'?2:1,lightning:job==='Pyromancer'||kit==='seal'?2:1,boulder:2,mend:4},spent:{}};
}
const effect=(t,u)=>Math.max(-2,Math.min(2,cells.get(t).z-cells.get(u).z));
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
const route=(s,source,target,through=false)=>source===target?0:(getReach(s,source,65,()=>false,through).get(target)?.length??100)-1;
export const walkable=s=>{const a=ally(s);return s.result||a.moved||a.acted?new Map():getReach(s,a.at,a.move,id=>!!enemyAt(s,id)||!!friendAt(s,id));};
export const mayStrike=(s,id)=>{const a=ally(s);return !s.result&&!a.acted&&!!enemyAt(s,id)&&cells.get(a.at).zone===cells.get(id).zone&&route(s,a.at,id,true)<=a.range;};
function face(u,to,from=u.at){
 const a=cells.get(from),b=cells.get(to);if(!a||!b||from===to)return;
 u.facing={x:b.x-a.x,y:b.y-a.y-(b.z-a.z)*-9};
}
export function isBackAttack(s,id){
 const a=ally(s),e=enemyAt(s,id);
 if(!e?.facing||!edge(a.at,id)||cells.get(a.at).zone!==cells.get(id).zone)return false;
 const p=cells.get(a.at),q=cells.get(id),x=p.x-q.x,y=p.y-q.y+(p.z-q.z)*9,f=e.facing;
 return (x*f.x+y*f.y)/(Math.hypot(x,y)*Math.hypot(f.x,f.y)||1)<-.55;
}
function relocate(s,u,path){
 const dest=path.at(-1);face(u,dest,path.at(-2));u.at=dest;
 if(path.slice(1).some(id=>s.venom[id]))u.poison=2;
 const damage=u.bleed?Math.min(u.hp,Math.min(6,(path.length-1)*2)):0;
 u.hp-=damage;return damage;
}
export function move(s,id){const a=ally(s),path=walkable(s).get(id);if(!path)return null;relocate(s,a,path);a.moved=true;assess(s);return path;}
function assess(s){if(!s.party.some(v=>v.hp>0))s.result='loss';else if(s.mission==='ford'&&!s.foes.some(f=>f.hp>0))s.result='win';}
export function strike(s,id){
 if(!mayStrike(s,id))return null;
 const a=ally(s),e=enemyAt(s,id),back=isBackAttack(s,id),damage=Math.max(1,a.power+effect(a.at,id)*2-(a.range>1&&wood(id)&&!s.ash[id]?2:0)+(back?4:0));face(a,id);a.acted=true;e.hp=Math.max(0,e.hp-damage);face(e,a.at);assess(s);return {enemy:e,damage,back,shooter:a.range>1&&!back};
}
const launches={l:['k','i','e'],an:['al','ak','aj'],gq:['go','gl','gh']};
export const boulderRoute=id=>launches[id]?[id,...launches[id]]:[];
const distance=(s,id)=>route(s,ally(s).at,id,true);
function shoveDestination(s,id){
 const a=cells.get(ally(s).at),b=cells.get(id);
 if(a.zone!==b.zone)return null;
 const dx=b.x-a.x,dy=b.y-a.y;
 const forward=b.neighbors.filter(k=>k!==a.id&&cells.get(k).zone===b.zone).map(k=>{
  const q=cells.get(k),u=q.x-b.x,v=q.y-b.y;
  return [k,(u*dx+v*dy)/(Math.hypot(u,v)*Math.hypot(dx,dy)||1)];
 }).sort((a,b)=>b[1]-a[1])[0];
 if(!forward||forward[1]<.27)return ['lookout ledge','upper terrace','bank','ruined ledge'].includes(b.name)?'fall':null;
 const dest=forward[0];
 return enemyAt(s,dest)||friendAt(s,dest)||cells.get(dest).z>b.z?null:open(s,dest)?dest:'fall';
}
function landing(s,id,down=true){
 const a=cells.get(ally(s).at),b=cells.get(id);
 if(a.zone!==b.zone||(down&&a.z<=b.z)||distance(s,id)>(down?3:2))return null;
 return b.neighbors.find(k=>cells.get(k).z===b.z&&open(s,k)&&!enemyAt(s,k)&&!friendAt(s,k)&&k!==a.id&&distance(s,k)<=3)??null;
}
export function canCast(s,kind,id){
 if(!cells.has(id))return false;const a=ally(s);
 if(s.result||a.acted||cells.get(a.at).zone!==cells.get(id).zone)return false;
 const d=distance(s,id);
 if(kind==='claim')return (s.mission==='archive'&&id===(s.claim?'ga':'gm')&&a.at===id)||(s.mission==='ferry'&&id==='gn'&&a.at===id);
 if(kind==='leap'||kind==='lunge')return a.job===(kind==='leap'?'Warden':'Duelist')&&!!enemyAt(s,id)&&!!landing(s,id,kind==='leap');
 if(kind==='shove')return edge(a.at,id)&&!!enemyAt(s,id)&&!!shoveDestination(s,id);
 if(kind==='brace')return a.job==='Sentinel'&&a.at===id;
 if(kind==='rend')return a.job==='Duelist'&&edge(a.at,id)&&!!enemyAt(s,id);
 if(kind==='venom')return !!s.magic.venom&&d<=3&&!(terrain(id)==='deep water'&&!s.ice[id])&&!s.venom[id];
 if(kind==='pin')return a.job==='Ranger'&&mayStrike(s,id);
 if(kind==='mend')return a.job==='Tidecaller'&&s.magic.mend>0&&d<=2&&friendAt(s,id)?.hp<friendAt(s,id)?.max;
 if(!s.magic[kind]||d>4)return false;
 if(kind==='ember')return dry(id)&&!s.fire[id]&&!s.ash[id];
 if(kind==='lightning')return wood(id)&&!s.fire[id]&&!s.ash[id];
 if(kind==='frost')return water(id)&&!s.ice[id];
 if(kind==='boulder')return !!launches[id]&&!s.spent[id];
 return false;
}
export function cast(s,kind,id){
 if(!canCast(s,kind,id))return null;
 const a=ally(s),v=enemyAt(s,id);a.acted=true;if(s.magic[kind])s.magic[kind]--;
 const report={kind,at:id,from:a.at,targets:[],message:''};
 face(a,id);
 const harm=(u,n)=>{if(!u)return;const damage=Math.min(u.hp,n);u.hp-=damage;report.targets.push({id:u.id,at:u.at,damage});};
 if(kind==='venom'){
  s.venom[id]=2;const u=v??friendAt(s,id);
  if(u)u.poison=2;
  report.marked=u?.id;report.message='Venom coats the tile. Poison deals 3 HP per round, even after leaving it.';
 }else if(kind==='rend'){
  const back=isBackAttack(s,id);v.bleed=2;harm(v,5+(back?4:0));face(v,a.at);
  report.back=back;report.message=(back?'Back attack. ':'')+'Rend: '+v.name+' loses 2 HP per tile moved (up to 6).';
 }else if(kind==='ember'||kind==='lightning'){
  s.fire[id]=kind==='lightning'?3:2;if(kind==='lightning')harm(v??friendAt(s,id),6);
  report.message=kind==='lightning'?'Lightning sets the woods alight.':'Dry grass is burning.';
 }else if(kind==='frost'){
  for(const t of [id,...cells.get(id).neighbors])if(water(t))s.ice[t]=3;
  report.message='The crossing freezes for three rounds.';
 }else if(kind==='boulder'){
  const path=launches[id];s.spent[id]=true;report.path=boulderRoute(id);for(const tile of path)harm(enemyAt(s,tile)??friendAt(s,tile),11);
  report.message='The boulder is pulled loose and rolls downhill.';
 }else if(kind==='shove'){
  const dest=shoveDestination(s,id);
  if(dest==='fall'){harm(v,v.hp);report.message='The patrol member falls from the edge.';}
  else{v.at=dest;report.push={id:v.id,path:[id,dest]};harm(v,cells.get(dest).z<cells.get(id).z?8:2);report.message='The target is pushed back.';}
 }else if(kind==='leap'||kind==='lunge'){
  const dest=landing(s,id,kind==='leap');report.jump=[a.at,dest];a.at=dest;if(s.venom[dest])a.poison=2;face(a,id);a.moved=true;harm(v,a.power+(kind==='leap'?5:1));report.message=kind==='leap'?'Leap Strike lands for bonus damage.':'The Duelist closes the gap.';
 }else if(kind==='mend'){
  const u=friendAt(s,id),heal=Math.min(10,u.max-u.hp);u.hp+=heal;report.message=u.name+' recovers '+heal+' HP.';
 }else if(kind==='brace'){
  a.brace=true;report.message='Brace halves incoming damage until the next round.';
 }else if(kind==='pin'){
  v.pin=1;harm(v,5);report.message='The marked enemy cannot move next round.';
 }else if(kind==='claim'){
  if(s.mission==='archive'&&!s.claim){s.claim=true;report.message='Ledger recovered. Return to the gate trail.';}
  else{s.result='win';report.message=s.mission==='archive'?'The company slips away with the ledger.':'The lantern goes up. The evacuation has begun.';}
 }
 assess(s);return report;
}
export function next(s){
 if(s.result)return [];
 const logs=[];
 for(const e of s.foes.filter(v=>v.hp>0)){
  const party=s.party.filter(v=>v.hp>0);
  if(!party.length)break;
  const present=party.filter(v=>cells.get(v.at).zone===cells.get(e.at).zone);
  if(!present.length)continue;
  const targetAt=()=>[...present].filter(v=>v.hp>0&&route(s,e.at,v.at,true)<=e.range).sort((a,b)=>a.hp-b.hp)[0];
  if(!targetAt()&&!e.pin){
   const nearest=t=>Math.min(...present.map(v=>route(s,t,v.at)));
   const p=[...getReach(s,e.at,2,id=>!!friendAt(s,id)||!!enemyAt(s,id))].sort((x,y)=>nearest(x[0])-nearest(y[0]))[0];
   if(p&&nearest(p[0])<nearest(e.at)){const bleed=relocate(s,e,p[1]);logs.push({id:e.id,path:p[1],bleed});if(!e.hp)continue;}
  }
  if(e.pin)e.pin--;
  const t=targetAt();if(t){
   let damage=Math.max(1,(e.range>1?3:4)+effect(e.at,t.at)-(wood(t.at)&&!s.ash[t.at]&&e.range>1?2:0));
   face(e,t.at);
   if(t.brace)damage=Math.ceil(damage/2);
   t.hp=Math.max(0,t.hp-damage);logs.push({id:e.id,hit:true,damage,archer:e.range>1,from:e.at,to:t.at,target:t.id});
  }
 }
 const newFire={};
 for(const id of Object.keys(s.fire)){
  const v=enemyAt(s,id)??friendAt(s,id);if(v){v.hp=Math.max(0,v.hp-4);logs.push({id:v.id,fire:true,damage:4});}
  if(s.fire[id]>1){s.fire[id]--;for(const n of cells.get(id).neighbors)if(dry(n)&&!s.ash[n]&&!s.fire[n])newFire[n]=2;}
  else{delete s.fire[id];s.ash[id]=true;}
 }
 Object.assign(s.fire,newFire);
 for(const u of [...s.party,...s.foes]){
  if(!u.hp)continue;
  if(s.venom[u.at])u.poison=2;
  if(u.poison){const damage=Math.min(u.hp,3);u.hp-=damage;u.poison--;logs.push({id:u.id,poison:true,damage});}
  if(u.bleed)u.bleed--;
 }
 for(const id of Object.keys(s.venom))if(--s.venom[id]<=0)delete s.venom[id];
 for(const id of Object.keys(s.ice))if(s.ice[id]>1)s.ice[id]--;else if(!friendAt(s,id)&&!enemyAt(s,id))delete s.ice[id];
 for(const a of s.party){a.moved=a.acted=a.brace=false;}
 s.round++;if(s.mission==='ferry'&&s.round>8)s.result='loss';
 assess(s);return logs;
}
