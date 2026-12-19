// Shared companion and supply rules. No rendering, inventory writes or map
// globals. The caller supplies links and damage rules for its own encounter.
import {winterBoard,winterIds} from './winter-boards.mjs';
import {winterCandidates} from './winter-company.mjs';

const roster={
 ...Object.fromEntries(winterCandidates.map(({id,name,hp,range,uses,art,description,stride})=>
  [id,{name,max:hp,range,charges:uses,art,tactic:description,stride}])),
 archer:{name:'Ivo Ash',max:16,range:5,charges:null,art:'Arrow',
  tactic:'Shoot a foe within 5 tiles for 5 damage.'},
 guard:{name:'Tovin Reed',max:22,range:3,charges:2,art:'Ward',
  tactic:'Protect Mara from the next attack within 3 tiles.'},
 healer:{name:'Ana Vale',max:15,range:3,charges:3,art:'Mend',
  tactic:'Restore 6 HP to a wounded companion or Mara within 3 tiles.'},
 mage:{name:'Sela Rill',max:14,range:4,charges:3,art:'Frost',
  tactic:'Hit a foe for 4 damage or freeze connected water within 4 tiles.'}
};
const items={tonic:'Tonic',salt:'Salt',balm:'Balm'};
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const bag=raw=>Object.fromEntries(Object.keys(items).map(key=>[key,count(raw?.[key])]));
const hero=s=>({id:'mara',at:s.at,name:'Mara',hp:s.hp,max:s.max});
// Start on the dry approach, never on a crossing, rune or objective. The
// gate is a one-tile lane, so the second recruit stands just behind the first.
const formations={
 ford:['B5','C6'],ferry:['J6','I7'],archive:['E8','G8'],
 kiln:['E8','G8'],gate:['C7','C8']
};
const friendly=s=>[hero(s),...s.allies.filter(a=>a.hp>0)];
export const allyAt=(s,id)=>s.allies?.find(a=>a.hp>0&&a.at===id);
export const allyName=id=>roster[id]?.name;
const fresh=(id,at)=>({id,at,...roster[id],hp:roster[id].max,moved:false,acted:false,poison:0});
export const preparing=s=>s.turn===1&&!s.moved&&!s.acted&&!s.result&&!s.usedItem&&
 !s.allies?.some(a=>a.moved||a.acted||a.hp!==a.max||a.charges!==roster[a.id]?.charges);

export function deploy(s,profile){
 const ready=preparing(s);
 let allies=s.allies??[];
 if(ready&&Array.isArray(profile?.party)){
  const ids=[...new Set(profile.party.filter(id=>typeof id==='string'&&Object.hasOwn(roster,id)))].slice(0,2);
  const spawns=s.thresher?['G10','I10']:s.boss?['E7','G7']:
   winterIds.includes(s.road)?winterBoard(s.road).party:formations[s.road]??['A6','B7'];
  allies=ids.map((id,i)=>fresh(id,spawns[i]));
 }
 return {...s,allies,bag:bag(ready&&profile?.bag?profile.bag:s.bag),
  usedItem:!!s.usedItem,saltsUsed:count(s.saltsUsed)};
}

export function restoreParty(s,saved,cell,field){
 s.allies=[];s.bag=bag(saved.bag);s.usedItem=saved.usedItem===true;s.saltsUsed=count(saved.saltsUsed);
 const occupied=new Set([s.at,...s.foes.filter(f=>f.hp>0).map(f=>f.at)]);
 const rows=Array.isArray(saved.allies)?saved.allies:[];
 for(const row of rows){
  const id=row?.id;
  if(typeof id!=='string'||!Object.hasOwn(roster,id)||s.allies.some(a=>a.id===id))continue;
  if(typeof row.at!=='string'||cell(row.at)?.id!==row.at)continue;
  const a=fresh(id,row.at);
  a.hp=Math.min(a.max,count(row.hp));
  if(a.hp&&occupied.has(a.at)){
   const tile=field.find(t=>!occupied.has(t.id)&&!['~','='].includes(t.kind));
   if(!tile)continue;
   a.at=tile.id;
  }
  if(a.hp)occupied.add(a.at);
  if(a.charges!==null)a.charges=Math.min(a.charges,count(row.charges));
  a.moved=row.moved===true;a.acted=row.acted===true;
  a.poison=Math.min(2,count(row.poison));
  s.allies.push(a);
  if(s.allies.length===2)break;
 }
}

export function readyParty(s){
 s.usedItem=false;
 for(const a of s.allies){a.moved=false;a.acted=false}
}
export function hurtAlly(s,e,id,amount){
 const a=s.allies.find(unit=>unit.id===id);
 if(!a)return false;
 const n=Math.min(a.hp,amount);
 if(n>0){
  a.hp-=n;
  e.hits.push(id);e.damage.push({id,at:a.at,amount:n});
  if(!a.hp)e.defeated.push(id);
 }
 return true;
}
export function partyRisk(s,events,warnings){
 const threatened=[];
 for(const a of s.allies){
  if(!a.hp)continue;
  let amount=0,lethal=false;
  for(const e of events){
   for(const hit of e.damage)if(hit.id===a.id)amount+=hit.amount;
   lethal ||= e.defeated.includes(a.id);
  }
  if(!amount)continue;
  threatened.push({id:a.id,name:a.name,amount,lethal});
  warnings.push(a.name.split(' ')[0]+(lethal?' falls':' −'+amount+' HP'));
 }
 return threatened;
}

function consume(s,id,event){
 const e=event('renew','mara',s.at,s.at);
 e.item=id;s.bag[id]--;s.usedItem=true;
 if(id==='salt'){
  s.saltsUsed++;s.charge.lightning++;s.charge.frost++;
  e.text='Salt · +1 Lightning and +1 Frost';
 }else{
  const balm=id==='balm',n=Math.min(s.max-s.hp,balm?6:10);
  if(balm)s.poison=0;
  e.heal=n;e.healedId='mara';s.hp+=n;
  e.text=items[id]+' · +'+n+' HP'+(balm?' · venom cured':'');
 }
 return e;
}

export function battleParty({cell,field,dist,paths,wet,foeAt,canHit,damage,event}){
 function walk(s,from,steps){
  // Pass through a friendly on a narrow bridge, but never end on them.
  const moves=paths(from,steps,id=>!wet(s,id)&&!foeAt(s,id));
  if(wet(s,from))for(const id of cell(from).links){
   if(wet(s,id)&&!foeAt(s,id))moves[id]=[from,id];
  }
  delete moves[s.at];
  for(const a of s.allies)if(a.hp)delete moves[a.at];
  return moves;
 }
 function targets(s,key){
  const [action,id,extra]=key.split('-');
  if(extra!==undefined)return null;
  if(action==='use'&&Object.hasOwn(items,id)){
   const effective=id==='salt'||s.hp<s.max||id==='balm'&&s.poison;
   return !s.usedItem&&s.bag[id]&&effective?{[s.at]:[s.at]}:{};
  }
  if(!['move','art'].includes(action)||!Object.hasOwn(roster,id))return null;
  const a=s.allies.find(unit=>unit.id===id&&unit.hp>0);
  if(!a)return {};
  if(action==='move')return a.moved?{}:walk(s,a.at,a.stride??3);
  const out={};
  if(a.acted||a.charges===0)return out;
  const mark=at=>{if(dist(a.at,at)<=a.range)out[at]=[at]};
  if(id==='guard'){
   if(!s.ward)mark(s.at);
  }else if(id==='healer'){
   for(const unit of friendly(s))if(unit.hp<unit.max)mark(unit.at);
  }else{
   for(const f of s.foes)if(canHit(s,f))mark(f.at);
   if(id==='mage')for(const t of field)if(wet(s,t.id))mark(t.id);
  }
  return out;
 }
 function act(s,key,to,path){
  const [action,id]=key.split('-');
  if(action==='use')return consume(s,id,event);
  const a=s.allies.find(unit=>unit.id===id);
  const kind=action==='move'?'move':{archer:'arrow',guard:'sanctuary',healer:'rally',mage:'frost',smith:'strike',scout:'spear'}[id];
  const e=event(kind,id,a.at,to);
  if(action==='move'){
   e.tiles=e.path=path;a.moved=true;a.at=to;e.text=a.name+' · '+to;
   return e;
  }
  a.acted=true;
  if(a.charges!==null)a.charges--;
  if(id==='guard'){
   s.ward=true;e.text='Mara · next attack blocked';
  }else if(id==='healer'){
   const target=to===s.at?s:allyAt(s,to);
   e.heal=Math.min(6,target.max-target.hp);target.hp+=e.heal;
   e.healedId=target===s?'mara':target.id;
   e.text=(target.name??'Mara')+' · +'+e.heal+' HP';
  }else if(id==='mage'&&!foeAt(s,to)){
   e.tiles=Object.keys(paths(to,2,at=>wet(s,at)));
   for(const at of e.tiles){delete s.steam[at];s.ice[at]=s.turn+2}
   e.text='Frost · '+e.tiles.length+(e.tiles.length===1?' tile':' tiles')+' for 2 turns';
  }else{
   const f=foeAt(s,to);
   // Pick secondary targets before the blow. Destroying the final seal
   // of a machine must never carry the same blow through to its heart.
   const neighbours=id==='smith'?s.foes.filter(unit=>canHit(s,unit)&&dist(to,unit.at)===1):[];
   damage(s,e,f.id,id==='archer'?5:id==='smith'?7:4);
   for(const unit of neighbours){
    e.tiles.push(unit.at);
    damage(s,e,unit.id,3);
   }
   e.text=e.damage.map(hit=>s.foes.find(u=>u.id===hit.id).name+
    (e.defeated.includes(hit.id)?' defeated':' −'+hit.amount+' HP')).join(' · ');
  }
  return e;
 }
 function title(s,key,id){
  const [action,actor]=key.split('-');
  if(action==='use')return items[actor];
  if(action==='move')return cell(id).name+' '+id;
  return foeAt(s,id)?.name??roster[actor]?.art;
 }
 return {walk,targets,act,title};
}
