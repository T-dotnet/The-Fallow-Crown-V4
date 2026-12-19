import {buildGrid} from './glassfen-grid.mjs';
export const nodes={
 camp:{label:'Camp landing',x:160,y:411,to:['start'],kind:'peat'},
 start:{label:'Fork in the trail',x:236,y:343,to:['camp','plank1','stairs'],kind:'peat'},
 plank1:{label:'Near boardwalk',x:302,y:332,to:['start','plank2'],kind:'plank'},
 plank2:{label:'Low crossing',x:438,y:337,to:['plank1','plank3'],kind:'plank'},
 plank3:{label:'Floodgate posts',x:541,y:310,to:['plank2','plank4'],kind:'plank'},
 plank4:{label:'Far boardwalk',x:664,y:314,to:['plank3','reeds'],kind:'plank'},
 reeds:{label:'Reed bank',x:760,y:318,to:['plank4','steps','beacon'],kind:'reeds'},
 beacon:{label:'Amber beacon',x:879,y:314,to:['reeds'],kind:'goal'},
 stairs:{label:'Cliff stairs',x:202,y:221,to:['start','west'],kind:'ridge'},
 west:{label:'West ridge',x:248,y:167,to:['stairs','crest'],kind:'ridge'},
 crest:{label:'Ridge crest',x:376,y:138,to:['west','lookout'],kind:'ridge'},
 lookout:{label:'Willow lookout',x:516,y:151,to:['crest','ledge'],kind:'ridge'},
 ledge:{label:'High shelf',x:650,y:150,to:['lookout','steps'],kind:'ridge'},
 steps:{label:'Far ridge stairs',x:777,y:214,to:['ledge','reeds'],kind:'ridge'},
};
// The expanded route is opt-in. The original illustrated level continues to
// use its own exact locations and distances.
const edges={west:['hollow'],crest:['hollow','cairn'],lookout:['cairn','crown'],ledge:['crown','alcove'],steps:['alcove']};
export const expandedNodes={
 ...Object.fromEntries(Object.entries(nodes).map(([id,node])=>[id,{...node,to:[...node.to,...(edges[id]??[])]}])),
 hollow:{label:'Willow Hollow',to:['west','crest'],kind:'ridge',cover:'Willow roots'},
 cairn:{label:'Cairn Terrace',to:['crest','lookout'],kind:'ridge',elevation:'Raised terrace'},
 crown:{label:'Crown Lookout',to:['lookout','ledge'],kind:'ridge',elevation:'High lookout',reach:1},
 alcove:{label:'Stone Alcove',to:['ledge','steps'],kind:'ridge',cover:'Rock shelter'}
};
export const gridNodes=buildGrid(expandedNodes);
export const mapFor=s=>s?.grid?gridNodes:s?.map==='canopy'?expandedNodes:nodes;
export const coverAt=(s,id=s.at)=>s.steam?.[id]?'Steam':mapFor(s)[id]?.cover??null;
export const hiddenInCover=s=>Boolean(coverAt(s)&&!s.light);
export const elevationAt=(s,id=s.at)=>mapFor(s)[id]?.elevation??null;
export const enemies={
 mire:{name:'Mireling',id:'mire',sprite:'mireling',hp:11,max:11,tactic:'Spits Venom from up to 2 tiles. Immune to poison.'},
 thorn:{name:'Thornback',id:'thorn',sprite:'thornback',hp:17,max:17,tactic:'Charges up to 2 tiles for 5 damage. Avoids burning reeds.'},
};
export const forecast=s=>s.turn<4?{phase:s.variant==='dawn'?'Dawn':'Dusk',weather:'Clear',text:'Storm in '+(4-s.turn)+' '+(s.turn===3?'turn':'turns')}:s.turn<7?{phase:s.variant==='dawn'?'Day':'Night',weather:'Storm',text:'Low crossing flooded'}:{phase:s.variant==='dawn'?'Day':'Late night',weather:'Fog',text:'Flooding recedes · sightlines shorten'};
export const flood=(s,id)=>forecast(s).weather==='Storm'&&nodes[id]?.kind==='plank';
export function start(variant='dusk',map='original'){
 const foes=[{...enemies.mire,at:'reeds'},{...enemies.thorn,at:'ledge'}];
 if(variant==='dawn')foes.push({...enemies.mire,id:'extra',at:'lookout'});
 return {variant,...(map==='canopy'?{map}:{}),turn:1,at:'camp',hp:35,foes,moved:false,acted:false,charge:{lightning:3,frost:2,ember:2,lantern:2},ice:{},fire:{},poison:0,light:0,result:null};
}
export const foeAt=(s,id)=>s.foes.find(e=>e.hp>0&&e.at===id);
function pathMap(at,max,allowed,map=nodes){
 const q=[at],paths=new Map([[at,[at]]]);
 for(let i=0;i<q.length;i++){
  const p=paths.get(q[i]);if(p.length>max)continue;
  for(const n of map[q[i]].to)if(!paths.has(n)&&allowed(n)){q.push(n);paths.set(n,[...p,n]);}
 }
 return paths;
}
export const range=(a,b,s)=>pathMap(a,40,()=>true,mapFor(s)).get(b)?.length-1;
export function moves(s){
 if(s.moved||s.result)return new Map();
 const p=pathMap(s.at,2,id=>(!flood(s,id)||s.ice[id])&&!foeAt(s,id),mapFor(s));p.delete(s.at);return p;
}
export const wet=(s,id)=>flood(s,id)&&!s.ice[id];
export function jumpTargets(s){
 if(s.moved||s.result||!(wet(s,s.at)||mapFor(s)[s.at].kind==='ridge'))return new Map();
 return new Map([...pathMap(s.at,2,()=>true,mapFor(s))].filter(([id])=>id!==s.at&&!wet(s,id)&&!foeAt(s,id)).map(([id])=>[id,[s.at,id]]));
}
export function stormCheckpoint(){
 const s=start('dusk');
 if(!act(s,'move','plank1'))throw new Error('Storm replay cannot reach the boardwalk');
 end(s);
 if(!act(s,'move','plank2'))throw new Error('Storm replay cannot reach the low crossing');
 end(s);
 return s;
}
export function shockPath(s,id){
 if(!wet(s,id))return [id];return [...pathMap(id,10,n=>wet(s,n),mapFor(s)).keys()];
}
export function available(s,k,id){
 const map=mapFor(s);
 if(!map[id]||s.result||s.acted)return false;
 const d=range(s.at,id,s),w=forecast(s).weather,night=forecast(s).phase.includes('ight');
 if(k==='strike')return d===1&&!!foeAt(s,id);
 if(k==='beacon')return id==='beacon'&&s.at===id;
 if(!s.charge[k])return false;
 if(k==='lightning')return d<=(w==='Fog'||(night&&!s.light)?2:3)+(map[s.at].reach??0)&&(wet(s,id)||!!foeAt(s,id));
 if(k==='frost')return d<=3&&(wet(s,id)||Boolean(s.map==='canopy'&&s.fire[id]));
 if(k==='ember')return d<=3&&!s.fire[id]&&(s.map==='canopy'&&!!s.ice[id]||
   w!=='Storm'&&(map[id].kind==='reeds'||s.map==='canopy'&&map[id].kind==='plank'));
 if(k==='lantern')return id===s.at;
 return false;
}
export function act(s,k,id){
 const map=mapFor(s);
 if(k==='move'||k==='jump'){
  const p=(k==='jump'?jumpTargets(s):moves(s)).get(id);if(!p)return;
  s.at=id;s.moved=true;return {kind:k,path:p,text:k==='jump'?'Mara lands on '+map[id].label.toLowerCase()+'. She can still use a spell.':id==='beacon'?'At the beacon. Light it to complete the mission.':'Moved to '+map[id].label.toLowerCase()+'.'+(hiddenInCover(s)?' In cover. Enemies can only see Mara from adjacent tiles.':'')};
 }
 if(!available(s,k,id))return;
 s.acted=true;if(s.charge[k])s.charge[k]--;
 const a={kind:k,at:id,tiles:[id],hits:[],damage:[],text:''};
 if(k==='strike'){const enemy=foeAt(s,id),damage=Math.min(enemy.hp,8);enemy.hp-=damage;a.hits.push(enemy.id);a.damage.push({id:enemy.id,at:enemy.at,amount:damage});a.text=enemy.hp===0?enemy.name+' is defeated.':'Mara strikes for '+damage+'.';}
 if(k==='lightning'){a.tiles=shockPath(s,id);for(const e of s.foes)if(e.hp>0&&a.tiles.includes(e.at)){const damage=Math.min(e.hp,7);e.hp-=damage;a.hits.push(e.id);a.damage.push({id:e.id,at:e.at,amount:damage});}if(a.tiles.length>1&&a.tiles.includes(s.at))s.hp-=5;const down=s.foes.filter(e=>!e.hp&&a.hits.includes(e.id));a.text=(a.tiles.length>1?'Lightning arcs along the flooded boardwalk.':'Lightning hits the target.')+(down.length?' '+down.map(e=>e.name).join(', ')+(down.length===1?' is':' are')+' defeated.':a.damage.length?' Deals '+a.damage.reduce((n,d)=>n+d.amount,0)+' damage.':'')+(a.tiles.includes(s.at)&&a.tiles.length>1?' Mara takes 5 damage.':'');}
 if((k==='frost'&&s.fire[id])||(k==='ember'&&s.ice[id])){
  delete s.fire[id];delete s.ice[id];(s.steam??={})[id]=s.turn+2;
  a.text=(k==='ember'?'Ice melts. ':'Fire extinguished. ')+'Steam provides cover for two turns unless the lantern is lit.';
  return a;
 }
 if(k==='frost'){a.tiles=[id,...map[id].to.filter(n=>wet(s,n))];for(const n of a.tiles)s.ice[n]=s.turn+2;a.text='A temporary ice route opens for two turns.';}
 if(k==='ember'){s.fire[id]=s.turn+2;a.text=map[id].label+' burns. Thornbacks avoid fire.';}
 if(k==='lantern'){s.light=s.turn+3;a.text='Lantern lit. Longer spell range, but Mirelings can spot you farther away.';}
 if(k==='beacon'){s.result='win';a.text='The beacon is lit. Glassfen’s night crossing is secured.';}
 if(s.hp<=0){s.hp=0;s.result='loss';}
 return a;
}
export function end(s,{frames=false,react=null}={}){
 if(s.result)return [];
 const logs=[],w=forecast(s),map=mapFor(s);
 const emit=event=>{if(frames)event.frame=structuredClone(s);logs.push(event);};
 for(const e of s.foes.filter(f=>f.hp>0)){
  if(s.fire[e.at]){const damage=Math.min(e.hp,e.sprite==='thornback'?5:3);e.hp-=damage;emit({kind:'enemy-burn',id:e.id,at:e.at,damage});if(e.hp<=0)continue;}
  const sees=hiddenInCover(s)?1:w.weather==='Fog'?1:(w.phase.includes('ight')&&!s.light?2:s.light?5:4);
  if(range(e.at,s.at,s)>sees)continue;
  const isMire=e.sprite==='mireling',reach=isMire&&w.weather!=='Fog'?2:1;
  if(range(e.at,s.at,s)>reach){
   const choices=[...pathMap(e.at,isMire?1:2,id=>id!==s.at&&!foeAt(s,id)&&(isMire||(!flood(s,id)&&!s.fire[id])),map).values()];
   const p=choices.sort((a,b)=>range(a.at(-1),s.at,s)-range(b.at(-1),s.at,s))[0];
   if(p.length>1){e.at=p.at(-1);emit({kind:'enemy-move',id:e.id,path:p});}
  }
  if(range(e.at,s.at,s)<=reach){
   const kind=isMire?'spit':'charge',amount=isMire?2:5;
   const response=react?.(s,e,kind,amount);
   if(response)emit({...response,attacker:e.id,origin:response.kind==="parry"?response.to:response.from});
   else{const damage=Math.min(s.hp,amount);s.hp-=damage;if(isMire)s.poison=2;emit({kind,id:e.id,from:e.at,at:e.at,to:s.at,damage});}
   if(s.hp<=0)break;
  }
 }
 if(s.map==='canopy'&&s.fire[s.at]&&s.hp>0){
  const damage=Math.min(3,s.hp);s.hp-=damage;emit({kind:'burn',id:'mara',at:s.at,damage});
 }
 if(s.poison&&s.hp>0){const damage=Math.min(2,s.hp);s.hp-=damage;s.poison--;emit({kind:'poison',to:s.at,damage});}
 s.turn++; s.moved=s.acted=false; if(s.light<=s.turn)s.light=0;
 if(forecast(s).weather==='Storm'){
  if(s.map==='canopy')for(const id of Object.keys(s.fire))(s.steam??={})[id]=s.turn+1;
  s.fire={};
 }
 for(const a of [s.ice,s.fire,s.steam??{}])for(const id of Object.keys(a))if(a[id]<=s.turn)delete a[id];
 if(s.hp<=0){s.hp=0;s.result='loss';}
 return logs;
}
