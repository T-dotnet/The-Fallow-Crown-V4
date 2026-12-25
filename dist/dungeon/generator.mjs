// A floor is a pure function of the seed and its number. The save keeps
// those two values, never the map, so a run can be replayed on any device.
import {buildRoadBoard} from '../shrine/road-board.mjs';
import {heroicSurveys} from '../v3/heroic/boards.mjs';
import {themeOf,creatures,affixes,bosses,courtiers,bossFloors,lastFloor} from './bestiary.mjs';

export function dice(seed,...salt){
 let n=2166136261;
 for(const c of [seed>>>0,...salt].join('|'))n=Math.imul(n^c.charCodeAt(0),16777619);
 const next=()=>{
  n=n+0x6d2b79f5|0;
  let t=Math.imul(n^n>>>15,1|n);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296;
 };
 next();
 const r={next,int:(a,b)=>a+Math.floor(next()*(b-a+1)),chance:p=>next()<p,pick:list=>list[Math.floor(next()*list.length)],
  shuffle(list){
   const a=[...list];
   for(let i=a.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
   return a;
  }};
 return r;
}
const W=13,H=11;
const name=(c,r)=>String.fromCharCode(65+c)+(r+1);
const at=q=>[q.charCodeAt(0)-65,Number(q.slice(1))-1];
const around=[[1,0],[-1,0],[0,1],[0,-1]];

export const trials=['rout','sigils','braziers','plates','vault'];
// Four halls lead to each boss. A hall never repeats the last one's task,
// and every stretch has at least one straight fight and two puzzles.
export function taskOf(seed,floor){
 if(bossFloors.includes(floor))return 'boss';
 const stretch=Math.floor((floor-1)/5),r=dice(seed,'tasks',stretch);
 const puzzles=r.shuffle(trials.slice(1)).slice(0,3);
 const order=stretch?r.shuffle(['rout',...puzzles]):['rout',...puzzles];
 return order[(floor-1)%5];
}

const shapes=['terraces','ring','span','cross','stair'];
function outline(shape,r){
 const mask=Array.from({length:H},()=>Array(W).fill(false));
 const fill=(x0,y0,x1,y1,on=true)=>{
  for(let y=Math.max(0,y0);y<=Math.min(H-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(W-1,x1);x++)mask[y][x]=on;
 };
 const cables=[];
 fill(4,8,8,10);
 if(shape==='terraces'){
  fill(1,3,11,8);fill(r.int(2,3),1,r.int(9,10),3);
  fill(r.int(0,1),r.int(4,5),12,6);
 }else if(shape==='ring'){
  fill(1,1,11,8);fill(5,4,7,6,false);
  if(r.chance(.5))fill(6,1,6,2,false);
 }else if(shape==='span'){
  fill(1,7,11,9);fill(1,1,11,4);
  fill(1,5,11,6,false);
  for(const x of r.shuffle([2,4,6,8,10]).slice(0,3))for(const y of [5,6]){mask[y][x]=true;cables.push(name(x,y))}
 }else if(shape==='cross'){
  fill(4,0,8,10);fill(0,3,12,6);fill(2,2,10,7);
 }else{
  fill(4,7,11,9);fill(1,4,8,7);fill(4,1,11,4);
 }
 // Break the rectangles. A corner or a notch gives each hall its own edge.
 for(const [x,y] of [[0,0],[W-1,0],[0,H-1],[W-1,H-1]])mask[y][x]=false;
 for(let i=0;i<7;i++){
  const x=r.int(0,W-1),y=r.int(0,7);
  const n=around.filter(([a,b])=>mask[y+b]?.[x+a]).length;
  if(mask[y][x]&&n<=2&&!cables.includes(name(x,y)))mask[y][x]=false;
  else if(!mask[y][x]&&n>=2&&shape!=='span'&&shape!=='ring')mask[y][x]=true;
 }
 return {mask,cables};
}
function relief({mask,cables},shape,r){
 const low=1,mid=low+r.int(1,2),high=mid+r.int(1,2),level=mask.map(row=>row.map(()=>null));
 let a=shape==='span'?99:r.int(6,8),b=shape==='span'?r.int(2,3):r.int(3,4);
 for(let x=0;x<W;x++){
  if(x&&x%2===0&&shape!=='span'){a=Math.max(6,Math.min(8,a+r.int(-1,1)))}
  if(x&&x%3===0)b=Math.max(shape==='span'?2:3,Math.min(shape==='span'?3:4,b+r.int(-1,1)));
  for(let y=0;y<H;y++)if(mask[y][x])level[y][x]=y>=a?low:y>=b?mid:high;
 }
 if(shape==='span')for(let y=5;y<H;y++)for(let x=0;x<W;x++)if(mask[y][x])level[y][x]=mid;
 // Flooded pits at the foot of the hall and a raised block higher up.
 const patches=r.int(1,2);
 for(let i=0;i<patches;i++){
  const x=r.int(1,W-4),y=r.int(2,7),w=r.int(1,2),h=r.int(1,1);
  const base=level[y]?.[x];
  if(base==null)continue;
  const next=base===low?0:Math.min(8,base+r.int(1,2));
  for(let v=y;v<=y+h;v++)for(let u=x;u<=x+w;u++)
   if(level[v]?.[u]===base&&!cables.includes(name(u,v))&&v<9)level[v][u]=next;
 }
 return level;
}
const open=(level,c,r)=>r>=0&&r<H&&c>=0&&c<W&&level[r][c]!=null;
function regions(level){
 const id=level.map(row=>row.map(()=>-1)),list=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(level[y][x]==null||id[y][x]>=0)continue;
  const n=list.length,cells=[[x,y]],flat=q=>Math.max(1,q);
  id[y][x]=n;
  for(const [a,b] of cells)for(const [dx,dy] of around){
   const u=a+dx,v=b+dy;
   if(open(level,u,v)&&id[v][u]<0&&flat(level[v][u])===flat(level[y][x])){id[v][u]=n;cells.push([u,v])}
  }
  list.push(cells);
 }
 return {id,list};
}
// Join every terrace with a random spanning tree, then a few extra flights
// so there is more than one way round. A flight always faces the camera
// when it can, and two flights never land on the same square.
function flights(level,r,keep=[]){
 const {id,list}=regions(level),parent=list.map((_,i)=>i);
 const root=i=>parent[i]===i?i:root(parent[i]);
 const pairs=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(open(level,x,y))for(const [dx,dy] of around){
  const u=x+dx,v=y+dy;
  if(!open(level,u,v)||id[v][u]===id[y][x])continue;
  const rise=level[v][u]-level[y][x];
  if(rise<1||rise>2)continue;
  pairs.push({lo:name(x,y),hi:name(u,v),a:id[y][x],b:id[v][u],rank:(dy===-1?0:dy===0?1:3)+r.next()*1.4});
 }
 pairs.sort((p,q)=>p.rank-q.rank);
 const stairs=[...keep],busy=new Set(keep.flatMap(s=>s.split(' '))),used=new Map();
 for(const s of keep){
  const [[a,b],[c,d]]=s.split(' ').map(at);
  parent[root(id[b][a])]=root(id[d][c]);
 }
 const put=p=>{stairs.push(p.lo+' '+p.hi);busy.add(p.lo);busy.add(p.hi);used.set(p.a+':'+p.b,(used.get(p.a+':'+p.b)||0)+1)};
 for(const p of pairs)if(root(p.a)!==root(p.b)&&!busy.has(p.lo)&&!busy.has(p.hi)){parent[root(p.a)]=root(p.b);put(p)}
 for(const p of pairs)if(root(p.a)!==root(p.b)){parent[root(p.a)]=root(p.b);put(p)}
 const total=stairs.length;
 for(const p of pairs)if(stairs.length<total+3&&(used.get(p.a+':'+p.b)||0)<2&&!busy.has(p.lo)&&!busy.has(p.hi)){
  const [x,y]=at(p.lo);
  if(stairs.every(s=>{const [u,v]=at(s.split(' ')[0]);return Math.abs(u-x)+Math.abs(v-y)>2}))put(p);
 }
 return stairs;
}
function steps(board,from){
 const d={[from]:0},queue=[from];
 for(const q of queue)for(const p of board.cell(q).links)if(!(p in d)){d[p]=d[q]+1;queue.push(p)}
 return d;
}
export const survey=(def)=>{
 const width=def.levels[0].length,height=def.levels.length,goals=Object.keys(def.sites);
 return buildRoadBoard('dungeon',{...def,goals,goal:goals.at(-1),names:def.sites,object:def.sites[goals.at(-1)]??'Stone',
  centre:[(width-1)/2,(height-1)/2]});
};

function hall(seed,floor,attempt){
 const r=dice(seed,'hall',floor,attempt),shape=r.pick(shapes),task=taskOf(seed,floor);
 const plan=outline(shape,r),level=relief(plan,shape,r);
 const text=()=>level.map(row=>row.map(n=>n==null?' ':n).join(''));
 let stairs=flights(level,r);
 const home=name(6,H-2),draft=survey({home,spawns:{},sites:{[home]:'Landing'},marks:{},levels:text(),stairs});
 // Drop ledges that no staircase reaches, then keep only useful flights.
 const reach=steps(draft,home);
 for(const c of draft.field)if(!(c.id in reach))level[c.row][c.col]=null;
 stairs=stairs.filter(s=>s.split(' ').every(q=>q in reach));
 const floorTiles=draft.field.filter(c=>c.id in reach);
 if(floorTiles.length<56)return null;
 const dry=floorTiles.filter(c=>c.level>0&&!plan.cables.includes(c.id));
 const taken=new Set(),far=(q,list,n)=>list.every(p=>draft.dist(p,q)>=n);
 const landing=dry.filter(c=>c.row>=7&&reach[c.id]<=3).map(c=>c.id);
 const party=r.shuffle(landing.filter(q=>q!==home)).slice(0,2);
 if(party.length<2)return null;
 for(const q of [home,...party])taken.add(q);
 const feet=new Set(stairs.flatMap(s=>s.split(' ')));

 const wanted={rout:1,sigils:floor>5?4:3,braziers:floor>5?4:3,plates:2,vault:1}[task];
 const sites=[];
 for(const gap of [5,4,3])for(const c of r.shuffle(dry)){
  if(sites.length===wanted)break;
  if(taken.has(c.id)||reach[c.id]<5||!far(c.id,sites,gap)||feet.has(c.id))continue;
  if(task==='vault'||task==='rout'){if(c.row>3)continue}
  sites.push(c.id);taken.add(c.id);
 }
 if(sites.length<wanted)return null;
 const count=floor<=2?3:floor<=9?4:floor<=12?4:5;
 const spots=[];
 for(const gap of [3,2])for(const c of r.shuffle(dry)){
  if(spots.length===count)break;
  if(taken.has(c.id)||reach[c.id]<6||!far(c.id,spots,gap))continue;
  spots.push(c.id);taken.add(c.id);
 }
 if(spots.length<count)return null;
 const free=r.shuffle(dry.filter(c=>!taken.has(c.id)&&!feet.has(c.id))).map(c=>c.id);
 const marks={};
 for(const [glyph,n] of [['%',r.int(3,4)],['^',2],['r',r.int(2,4)],['+',1]]){
  const list=free.splice(0,n);
  if(list.length)marks[glyph]=list.join(' ');
 }
 return {task,shape,home,party,spots,sites,marks,levels:text(),stairs,cables:plan.cables.filter(q=>q in reach).join(' ')};
}

const marksOf=['Sun','Moon','Key','Wheat','Bell','Wheel','Hand','Crown'];
// Three kinds of inscription order the sigils by what can be seen on the
// board. The last names them, with just enough clues for one answer.
function inscription(def,r){
 const cells=def.sites.map(q=>({q,col:at(q)[0],row:at(q)[1],level:Number(def.levels[at(q)[1]][at(q)[0]])}));
 const names=r.shuffle(marksOf).slice(0,cells.length);
 cells.forEach((c,i)=>{c.name=names[i]+' sigil';c.short=names[i]});
 const distinct=key=>new Set(cells.map(c=>c[key])).size===cells.length;
 const rules=[];
 if(distinct('level'))rules.push(['level',1,'Climb from the lowest step to the highest.'],['level',-1,'Come down from the highest step to the lowest.']);
 if(distinct('col'))rules.push(['col',1,'Read them as a page, from left to right.'],['col',-1,'Follow the setting sun, from right to left.']);
 if(distinct('row'))rules.push(['row',-1,'Wake the nearest first and the farthest last.']);
 let order,clue;
 if(rules.length&&r.chance(.6)){
  const [key,sign,text]=r.pick(rules);
  order=cells.slice().sort((a,b)=>sign*(a[key]-b[key]));clue=text;
 }else{
  order=r.shuffle(cells);
  const n=order.map(c=>c.short);
  clue=n.length===3?(r.chance(.5)?`The ${n[2]} answers last. The ${n[0]} wakes before the ${n[1]}.`:
    `The ${n[0]} is the first to wake. The ${n[1]} wakes before the ${n[2]}.`):
   `The ${n[3]} answers last. The ${n[1]} wakes after the ${n[0]} but before the ${n[2]}.`;
 }
 return {answer:order.map(c=>c.q),clue,sites:Object.fromEntries(cells.map(c=>[c.q,c.name]))};
}
// Touching a brazier turns over its own flame and its neighbours' in the
// row. Scramble a finished row, so there is always a way back to it.
export const turned=(sites,q)=>{const i=sites.indexOf(q);return sites.filter((_,j)=>Math.abs(i-j)<=1)};
export function solve(sites,lit){
 for(let n=0;n<=sites.length;n++)for(let mask=0;mask<1<<sites.length;mask++){
  const press=sites.filter((_,i)=>mask>>i&1);
  if(press.length!==n)continue;
  const on=new Set(lit);
  for(const q of press)for(const p of turned(sites,q))on.has(p)?on.delete(p):on.add(p);
  if(on.size===sites.length)return press;
 }
 return null;
}
function embers(def,r){
 const sites=def.sites.slice().sort((a,b)=>at(a)[0]-at(b)[0]||at(a)[1]-at(b)[1]);
 let lit;
 do{
  const on=new Set(sites);
  for(const q of r.shuffle(sites).slice(0,r.int(2,sites.length)))for(const p of turned(sites,q))on.has(p)?on.delete(p):on.add(p);
  lit=sites.filter(q=>on.has(q));
 }while(solve(sites,lit).length<2);
 return {order:sites,lit,sites:Object.fromEntries(sites.map((q,i)=>[q,['First','Second','Third','Fourth'][i]+' brazier']))};
}

function patrol(seed,floor,count,task){
 const r=dice(seed,'patrol',floor),tier=Math.floor((floor-1)/5),step=(floor-1)%5;
 const native=r.shuffle(creatures.filter(c=>c.depth===tier));
 // The way down is gradual. Something from the last region follows for a
 // while, and something from the next is already waiting before each boss.
 const guest=step<2&&tier?creatures.filter(c=>c.depth===tier-1):step===3&&tier<2?creatures.filter(c=>c.depth===tier+1):[];
 const list=native.slice(0,count-(guest.length?1:0));
 if(guest.length)list.push(r.pick(guest));
 const elites=step===3||task==='vault'?1+Number(tier===2):r.chance(.25+floor*.03)?1:0;
 const kinds=r.shuffle(affixes);
 const keys=['mire','extra','thorn','shade','relict'];
 return list.map((c,i)=>{
  const affix=i<elites?kinds[i]:null;
  const max=Math.round((c.max+(tier-c.depth)*6)*(1.55+.05*(floor-1))*(affix?.id==='ironbound'?1.5:1));
  const power=c.power+4+2*tier+Math.floor(step/2)+(tier-c.depth)*2+(affix?.id==='frenzied'?2:0);
  return {...c,key:keys[i],max,power,move:c.move+(affix?.id==='frenzied'?1:0),affix:affix?.id||'',
   name:(affix?affix.name+' ':'')+c.name,tactic:(affix?affix.note+' ':'')+c.tactic,...(task==='vault'&&!i?{keeper:true}:{})};
 });
}

const foot=['--111111111--','---1111111---','-----111-----'];
function throne(seed,floor){
 const trial=bosses[floor],src=heroicSurveys[trial.rig],r=dice(seed,'throne',floor);
 // The dais and the two flanks fit the giant. The approach is new each run.
 const top=src.levels.slice(0,6).map(s=>[...s]);
 const spread=r.int(0,2),deep=[
  ['-33333333333-','--333---333--','--111111111--'],
  ['-33333333333-','-3333-1-3333-','--111111111--'],
  ['--333333333--','-333-111-333-','-11111111111-']
 ][spread];
 if(trial.rig==='rimeway')top[5]=[...'--33-333-33--'];
 if(trial.rig!=='rimeway')top[5]=[...'--33--5--33--'];
 const rows=[...top.map(s=>s.join('')),...deep,...foot.slice(1)];
 const level=rows.map(s=>[...s].map(c=>c==='-'?null:Number(c)));
 const lift=trial.rig==='rimeway'?['F5 F4','G5 G4','H5 H4','E4 F4','I4 H4','E4 E3','I4 I3','D3 E3','J3 I3','D2 D1','I2 I1','J2 J1','I2 I3']:
  ['F5 F4','G5 G4','H5 H4'];
 const keep=lift.filter(s=>{
  const [[a,b],[c,d]]=s.split(' ').map(at);
  return level[b][a]!=null&&level[d][c]!=null&&level[d][c]>level[b][a]&&level[d][c]-level[b][a]<=2;
 });
 const stairs=flights(level,r,keep);
 const levels=level.map(row=>row.map(n=>n==null?' ':n).join(''));
 const side=trial.rig==='rimeway'?['E3','I3']:['D4','J4'];
 const spawns={boss:'G3',left:side[0],right:side[1]};
 const home='G10',party=['F10','H10'];
 const draft=survey({home,spawns:{},sites:{[home]:'Landing'},marks:{},levels,stairs}),reach=steps(draft,home);
 const feet=new Set(stairs.flatMap(s=>s.split(' ')));
 const free=draft.field.filter(c=>c.id in reach&&c.level>0&&!feet.has(c.id)&&
  ![...Object.values(spawns),home,...party,'F4','G4','H4'].includes(c.id));
 const spot=(test,used,gap=3)=>{
  for(const g of [gap,2,1])for(const c of r.shuffle(free.filter(test)))if(!used.includes(c.id)&&used.every(q=>draft.dist(q,c.id)>=g))return c.id;
 };
 const names=floor===5?['West grave','East grave']:floor===10?['West font','East font','Low font']:null;
 const picks=[];
 for(let i=0;i<(floor===5?2:3);i++)picks.push(spot(c=>i===2?c.col>=4&&c.col<=8&&c.row>=6:(i?c.col>=8:c.col<=4)&&c.row>=4&&c.row<=7,picks));
 if(picks.some(q=>!q))return null;
 const def={task:'boss',home,party,levels,stairs,cables:'',shape:'throne',sites:picks};
 const guards=[spot(c=>c.row>=4&&c.col<6&&reach[c.id]>=5,picks,2),spot(c=>c.row>=4&&c.col>6&&reach[c.id]>=5,picks,2)];
 if(guards.some(q=>!q))return null;
 const used=[...picks,...guards],rest=r.shuffle(free.filter(c=>!used.includes(c.id))).map(c=>c.id);
 def.marks={'%':rest.splice(0,5).join(' '),'^':rest.splice(0,2).join(' '),'+':rest.splice(0,1).join(' '),r:rest.splice(0,3).join(' ')};
 def.spawns={...spawns,mire:guards[0],extra:guards[1]};
 const puzzle=floor===15?inscription(def,r):null;
 def.names=puzzle?puzzle.sites:Object.fromEntries(picks.map((q,i)=>[q,names[i]]));
 if(puzzle)Object.assign(def,{answer:puzzle.answer,clue:puzzle.clue});
 return def;
}

const freeze=Object.freeze,list=(a=[])=>freeze([...a]);
const kinds={'.':'stone','%':'shelter','^':'lookout','+':'rune','~':'water','=':'bridge',r:'reeds','*':'beacon','!':'beacon'};
const shell=' Until then every creature wears a shell that takes a third off all damage. Solving the lock breaks the shells and strikes them all. After round 10 the shells crumble on their own.';
const goals={
 rout:['Defeat every creature in the hall.','Read the marked squares, then choose who stands on them.'],
 sigils:['Wake the sigils in order, then clear the hall.','A wrong sigil shocks whoever touched it and puts the others back to sleep.'+shell],
 braziers:['Light the whole row, then clear the hall.','Touching a brazier turns over its own flame and its neighbours’ in the row.'+shell],
 plates:['Hold every plate at once, then clear the hall.','Only heroes are heavy enough. If one falls, one fewer plate is needed.'+shell],
 vault:['Defeat the keybearer, then open the door.','The key drops where the keybearer falls. Any hero can use the door.']
};
// Freeze a survey into the tiles that the rules, camera and scenery share.
export function furnish(raw,cables='',title=t=>t.name,span=()=>'Chain bridge'){
 const bridges=list(cables?cables.split(' '):[]),positions=Object.create(null);
 const cells=list(raw.field.map(t=>{
  const kind=bridges.includes(t.id)?'bridge':kinds[t.kind];
  return positions[t.id]=freeze({...t,glyph:t.kind,kind,name:kind==='bridge'?span(t):title(t),p:list([t.x,t.y,t.z]),edges:list(t.edges),links:list(t.links)});
 }));
 return {bridges,positions:freeze(positions),cells};
}
// Lay out a surveyed hall. The basilica upstairs brings its own survey, and a
// place that names it.
export function raise({seed,floor,theme,def,task,trial=null,foes,puzzle,title,goal,tip,nave=null}){
 const big=!!trial,sites=puzzle.sites,controls=list(puzzle.order??Object.keys(sites));
 const spawns=def.spawns??Object.fromEntries(foes.map((f,i)=>[f.key,def.spots[i]]));
 const raw=survey({home:def.home,spawns,levels:def.levels.map(s=>s.replaceAll('-',' ')),marks:Object.fromEntries(Object.entries(def.marks).filter(([,v])=>v)),
  stairs:def.stairs,sites,types:{'.':nave?.floor??(theme.id==='crypt'?'Tomb slab':theme.id==='foundry'?'Iron floor':'Court tile'),'~':'Black water',r:'Rubble'}});
 const {bridges,positions,cells}=furnish(raw,def.cables);
 const cell=q=>positions[q],marked=glyph=>list(cells.filter(c=>c.glyph===glyph).map(c=>c.id));
 const chapter=freeze({id:'dungeon',dungeon:true,act:5,number:floor,element:big?trial.element:theme.element,title,
  subtitle:nave?.name??theme.name,goal,tip:(puzzle.clue?'The wall reads: “'+puzzle.clue+'” ':'')+tip,opening:list()});
 return freeze({...raw,id:'dungeon',revision:1,width:W,height:H,boss:big,contract:false,
  dungeon:freeze({seed,floor,task,theme:theme.id,shape:def.shape,foes:freeze(foes),trial:trial||null,
   clue:puzzle.clue||'',answer:list(puzzle.answer),lit:list(puzzle.lit),keeper:task==='vault'?'mire':'',...(nave?{nave}:{})}),
  chapter,fronts:nave?.fronts??theme.fronts,...(big?{heroic:true,rig:trial.rig,dais:list(['F4','G4','H4'])}:{}),
  party:list(def.party),spawn:freeze({mara:def.home,ivo:def.party[0],sela:def.party[1],...spawns}),spawns:freeze(spawns),
  positions,cells,field:cells,cell,point:q=>cell(q)?.p,types:freeze(raw.types),plan:list(raw.plan),
  stairs:list(raw.stairs.map(list)),bridges,causeway:list(),ramps:list(),goals:controls,goal:controls.at(-1),controls,bells:controls,
  anchors:list(),sluices:list(),workers:list(),crossings:list(),relays:floor===15?controls:list(),conductors:list(),
  nests:list(),lanes:list(),charge:list(),evacuees:list(),lanterns:list(),pools:marked('~'),reeds:marked('r'),rune:marked('+')[0],
  seaLevels:list([.032,.137,.335]),oldIds:freeze({}),vista:nave?.vista??(big?[0,10.48,-4.6]:[0,6.6,-6.3])});
}
const cache=new Map();
export function dungeonBoard(seed,floor){
 floor=Math.max(1,Math.min(lastFloor,floor|0));seed=seed>>>0;
 const key=seed+':'+floor;
 if(cache.has(key))return cache.get(key);
 const theme=themeOf(floor),big=bossFloors.includes(floor),trial=bosses[floor];
 let def=null;
 for(let i=0;i<400&&!def;i++)def=big?throne(seed+i,floor):hall(seed,floor,i);
 if(!def)throw new Error('No hall fits this floor');
 const {task}=def,r=dice(seed,'task',floor);
 const foes=big?courtiers.slice(floor===15?2:0,floor===15?4:2).map((c,i)=>({...c,key:['mire','extra'][i],affix:'',dormant:true,
  max:Math.round(c.max*1.6),power:c.power+4})):patrol(seed,floor,def.spots.length,task);
 let puzzle={};
 if(task==='sigils')puzzle=inscription(def,r);
 else if(task==='braziers')puzzle=embers(def,r);
 else if(big)puzzle={sites:def.names,...(def.answer?{answer:def.answer,clue:def.clue}:{})};
 else puzzle={sites:Object.fromEntries(def.sites.map((q,i)=>[q,task==='plates'?['First','Second'][i]+' plate':task==='vault'?'Barred door':'The way down']))};
 const names=dice(seed,'title',Math.floor((floor-1)/5)),step=(floor-1)%5;
 const title=big?trial.name:'The '+names.shuffle(theme.adjectives)[step]+' '+names.shuffle(theme.nouns)[step];
 const [goal,tip]=big?[trial.objective,trial.tip]:goals[task];
 const board=raise({seed,floor,theme,def,task,trial,foes,puzzle,title,goal,tip});
 if(cache.size>60)cache.clear();
 cache.set(key,board);
 return board;
}
