import {rite} from './callings.mjs';
import {artTargets,performArt,force,incoming,elemental,counterOffer,counterPower} from './job-orders.mjs';
// The Gilded Thresher. A warning locks its target AND geometry when the axle
// advances. In particular a hit that takes the drive below half power never
// turns this round's four rays into eight after somebody has already moved.
import {cell,field,home,seats,dist,font} from './thresher-board.mjs';
import {configure} from './rules.mjs';
import {createProfile,artIds as arts,knowsArt,battleArt,mend,aegis} from './jobs.mjs';
import {allyAt,allyName,battleParty,hurtAlly,partyRisk,readyParty,restoreParty} from './battle-party.mjs';
import {sky} from './weather.mjs';
import {vesnaArt,harvestArt} from './vesna-art.mjs';

export {configure};
const tools=['hammer','censer','halo'];
const machinery={
 hammer:['Sickle',25,'Reaps the entire marked row. Parry, counter or move to the next row.'],
 censer:['Furnace',23,'Fires down every third column. Frost on your tile will take the heat.'],
 halo:['Fan',21,'Cuts both diagonals. Stand on a watch stair or freeze the intake at H5.'],
 heart:['Sealed Drive',34,'Break the sickle, furnace and fan first. The old channel carries Lightning to the machinery.']
};
const attacks={
 hammer:['slam','Reaping Hook',12,'Row','Leave the row, parry or counter.'],
 censer:['incense','Chaff Fire',9,'Fire lanes','Step between the lanes or stand on ice.'],
 halo:['toll','Winnowing Wind',10,'Diagonals','Leave the diagonals or freeze the intake at H5.'],
 heart:['judgment','Last Measure',15,'Crosscut','Leave the cross or hide in steam with your lantern out.']
};
const spells=['lightning','ember','frost','lantern'];
const guards=['dodge','counter','parry'];
const valid=id=>typeof id==='string'&&cell(id)?.id===id;
const part=(s,id)=>s.foes.find(f=>f.id===id);
const trait=(s,id)=>s.loadout.trait===id;
const role=(s,id)=>s.loadout.job===id;
const power=s=>s.loadout.weapon==='sceptre'?2:0;
const cap=(n,lo,hi,base=lo)=>Number.isInteger(n)?Math.min(hi,Math.max(lo,n)):base;
export const sealed=s=>s.foes.some(f=>f.id!=='heart'&&f.hp>0);
export const foeAt=(s,id)=>s.foes.find(f=>f.hp>0&&f.at===id);
const vulnerable=(s,f)=>!!f?.hp&&(f.id!=='heart'||!sealed(s));
const exposed=s=>s.foes.filter(f=>vulnerable(s,f));
const nameOf=id=>id==='mara'?'Mara':id==='heart'?'Drive':machinery[id]?.[0]??allyName(id);
const fireSafe=s=>trait(s,'fireproof')||aegis(s,'burn')>=3;
const height=(a,b)=>cell(a).level-cell(b).level;
const stairs=(a,b)=>cell(a).links.includes(b);
export const wet=(s,id)=>!s.ice[id]&&(cell(id)?.kind==='~'||sky(s).storm&&cell(id)?.kind==='=');
export const cover=(s,id=s.at)=>s.steam[id]?'Steam':null;
export const objectiveTiles=s=>s.result?[]:exposed(s).map(f=>f.at);
export function objective(s){
 if(s.result)return s.result==='win'?'The old channel is quiet.':'Mara has fallen.';
 if(!sealed(s))return 'Destroy the Exposed Drive at '+seats.heart+'.';
 return 'Break the machinery · '+exposed(s).map(f=>f.name+' '+f.at).join(' · ');
}

export function start(profile=createProfile()){
 const foes=Object.entries(machinery).map(([id,[name,hp,tactic]])=>({id,name,at:seats[id],hp,max:hp,tactic}));
 return configure({version:2,boss:true,thresher:true,at:home,hp:35,max:35,turn:1,foes,
  charge:{lightning:3,frost:2,ember:2,lantern:2},guard:null,ward:false,light:0,poison:0,
  fire:{},steam:{},ice:{},rune:false,moved:false,acted:false,result:null,
  intent:{part:'hammer',at:home,rays:false},staggered:false},profile);
}

function windup(s,previous){
 if(!sealed(s)){
  const drive=part(s,'heart');
  return {part:'heart',at:s.at,rays:drive.hp*2<=drive.max};
 }
 const index=tools.indexOf(previous);
 for(let i=1;i<=tools.length;i++){
  const id=tools[(index+i)%tools.length];
  if(part(s,id).hp>0)return {part:id,at:s.at,rays:false};
 }
}
function uncover(s){
 if(sealed(s))return;
 const drive=part(s,'heart');
 drive.name='Exposed Drive';
 drive.tactic='Leave the cross or hide in steam. At half strength the next stroke cuts the diagonals too.';
}
export function restore(raw){
 if(typeof raw==='string'){try{raw=JSON.parse(raw)}catch{return start()}}
 const saved=raw?.s??raw;
 if(saved?.thresher!==true||saved.boss!==true||!valid(saved.at)||!Array.isArray(saved.foes)||
    !Number.isInteger(saved.turn)||!Number.isInteger(saved.hp))return start();
 const s=start();
 s.turn=cap(saved.turn,1,1e8);s.hp=cap(saved.hp,0,s.max);s.at=saved.at;
 for(const f of s.foes){
  const found=saved.foes.find(g=>g?.id===f.id);
  if(!found)return start();
  f.hp=cap(found.hp,0,f.max,f.max);
 }
 if(sealed(s))part(s,'heart').hp=part(s,'heart').max;
 uncover(s);
 if(foeAt(s,s.at))s.at=home;
 restoreParty(s,saved,cell,field);
 for(const key of ['rune','reserve','moved','acted','ward','staggered'])s[key]=saved[key]===true;
 s.guard=s.acted&&guards.includes(saved.guard)?saved.guard:null;
 s.light=saved.light>s.turn?cap(saved.light,0,s.turn+5):0;
 s.poison=cap(saved.poison,0,2);
 for(const key of spells){
  const n=s.charge[key],extra=Number(key==='lightning'&&s.rune)+Number(key!=='lantern'&&s.reserve)+
   (['lightning','frost'].includes(key)?s.saltsUsed:0);
  s.charge[key]=cap(saved.charge?.[key],0,n+extra,n);
 }
 for(const key of arts)s.charge[key]=cap(saved.charge?.[key],0,battleArt(key).uses,battleArt(key).uses);
 for(const key of ['ice','steam','fire'])for(const [id,end] of Object.entries(saved[key]??{})){
  if(valid(id)&&Number.isInteger(end)&&end>s.turn&&!s.ice[id]&&!s.steam[id])s[key][id]=Math.min(end,s.turn+2);
 }
 // A part broken earlier this turn still owns the cancelled warning. Never
 // give another part a free attack just because the campaign was reloaded.
 const announced=saved.intent?.part;
 const known=tools.includes(announced)||(announced==='heart'&&!sealed(s));
 s.intent=known?{part:announced,at:valid(saved.intent?.at)?saved.intent.at:s.at,
  rays:announced==='heart'&&saved.intent.rays===true}:windup(s);
 s.result=!s.hp?'loss':!part(s,'heart').hp?'win':null;
 return configure(s,saved.loadout??{},true);
}
export function weather(s){
 const forecast=sky(s),left=tools.filter(id=>part(s,id).hp).length;
 const progress=left?left+(left===1?' lock left':' locks left'):'Drive exposed';
 return {...forecast,text:progress+' · '+forecast.next.toLowerCase()+' in '+forecast.remaining};
}
export function threat(s){
 if(s.result||s.staggered)return null;
 const {part:id,at,rays}=s.intent;
 if(!vulnerable(s,part(s,id))||id==='halo'&&s.ice.H5)return null;
 const [kind,name,damage,pattern,note]=attacks[id],a=cell(at);
 const tiles=field.filter(t=>{
  const dx=Math.abs(t.col-a.col),dz=Math.abs(t.row-a.row);
  if(kind==='slam')return dz===0;
  if(kind==='incense')return dx%3===0;
  if(kind==='toll')return dx===dz&&t.kind!=='^';
  return dx===0||dz===0||rays&&dx===dz;
 }).map(t=>t.id);
 return {kind,part:id,tiles,at,name,damage,pattern:rays?'Eight rays':pattern,
  note:rays?'Step off all eight rays, dodge or hide in steam.':note};
}
export function reach(s,key='lightning'){
 if(key.startsWith('move-'))return s.allies.find(a=>a.id===key.slice(5))?.stride??3;
 if(key.startsWith('art-'))return s.allies.find(a=>a.id===key.slice(4))?.range??0;
 if(key==='move')return role(s,'duelist')?4:3;
 if(key==='jump'||key==='lunge')return 2;
 if(key==='strike'||key==='bash')return 1;
 if(key==='tempest')return 24;
 if(key==='sunburst')return 4;
 if(rite(key))return rite(key).range;
 if(!spells.includes(key)||key==='lantern')return 0;
 const t=cell(s.at);
 return (key==='lightning'?5:4)+Number(role(s,'cantor'))+Number(t.level>=3)+
  Number(t.kind==='^')+(s.light?1:sky(s).weather!=='Clear'?-1:0);
}
export function describe(s,id=s.at){
 if(!valid(id))return '';
 const t=cell(id),f=foeAt(s,id);
 if(f&&!vulnerable(s,f))return 'Sealed · break the sickle, furnace and fan';
 if(s.ice[id])return id==='H5'?'Intake frozen · fan stopped':'Ice · blocks Chaff Fire';
 if(s.fire[id])return !f&&!allyAt(s,id)&&fireSafe(s)?'Fire · Mara is protected':'Fire · 3 HP per turn';
 if(cover(s,id))return s.light?'Steam · exposed':'Steam · hides from Last Measure';
 if(id==='H5')return 'Freeze the intake to stop the fan';
 if(wet(s,id))return 'Water · conducts Lightning through the old channel';
 if(t.kind==='+'&&!s.rune)return 'Spring · +8 HP and +1 Lightning';
 if(t.kind==='^')return 'Watch stair · +2 range · safe from wind';
 if(t.kind==='r')return 'Sheaves · spread fire';
 if(!f&&Object.values(seats).includes(id))return 'Broken machinery · '+(t.level>=3?'+1 range':'clear to cross');
 if(f)return f.name+' · '+f.hp+' HP';
 return t.level>=3?t.name+' · +1 range':t.name;
}

function paths(from,budget,passable){
 const q=[from],seen={[from]:[from]};
 for(let i=0;i<q.length;i++){
  const a=q[i],path=seen[a];if(path.length>budget)continue;
  for(const id of cell(a).links)if(!Object.hasOwn(seen,id)&&passable(id)){
   seen[id]=path.concat(id);q.push(id);
  }
 }
 return seen;
}
const canLand=(s,id)=>!wet(s,id)&&!foeAt(s,id)&&!allyAt(s,id);
const flammable=(s,id)=>!wet(s,id)&&(['r','='].includes(cell(id).kind)||vulnerable(s,foeAt(s,id)));
const frozenLane=(s,id,w=threat(s))=>w?.kind==='incense'&&w.tiles.includes(id)&&!s.ice[id]&&!foeAt(s,id);
export function targets(s,key){
 const out={};
 if(s.result||typeof key!=='string')return out;
 if(key.includes('-'))return party.targets(s,key)??out;
 if(key==='end'){out[s.at]=[s.at];return out}
 if(key==='move'||key==='jump'){
  if(s.moved)return out;
  if(key==='move')return party.walk(s,s.at,reach(s,key));
  if(!wet(s,s.at)&&cell(s.at).level<3&&!trait(s,'vault'))return out;
  for(const {id} of field){
   const d=dist(s.at,id),drop=height(s.at,id);
   if(d>0&&d<=2&&drop>=-1&&drop<=3&&canLand(s,id))out[id]=[s.at,id];
  }
  return out;
 }
 if(s.acted)return out;
 if(guards.includes(key))out[s.at]=[s.at];
 const foes=exposed(s);
 if(key==='strike'||key==='bash')for(const f of foes){
  if(stairs(s.at,f.at))out[f.at]=[f.at];
 }
 if(arts.includes(key)){
  if(!s.charge[key]||!knowsArt(s.loadout,key))return out;
  if(rite(key))return artTargets(s,key,foes,dist);
  if(['rally','sanctuary','tempest','vesna','harvest'].includes(key))out[s.at]=[s.at];
  if(key==='sunburst')for(const f of foes)if(dist(s.at,f.at)<=4)out[f.at]=[f.at];
  if(key==='lunge')for(const f of foes){
   if(dist(s.at,f.at)!==2)continue;
   const landing=cell(s.at).links.find(id=>canLand(s,id)&&stairs(id,f.at));
   if(landing)out[f.at]=[s.at,landing];
  }
 }
 if(!spells.includes(key)||!s.charge[key])return out;
 if(key==='lantern'){if(!s.light)out[s.at]=[s.at];return out}
 const range=reach(s,key),warning=threat(s);
 for(const {id} of field){
  if(dist(s.at,id)>range)continue;
  if(key==='lightning'&&(vulnerable(s,foeAt(s,id))||wet(s,id)))out[id]=[id];
  if(key==='frost'&&(wet(s,id)||s.fire[id]||frozenLane(s,id,warning)||id==='H5'&&!s.ice[id]&&part(s,'halo').hp))out[id]=[id];
  if(key==='ember'&&(s.ice[id]||!s.fire[id]&&flammable(s,id)))out[id]=[id];
 }
 return out;
}

const event=(kind,actor,from,to)=>({kind,actor,from,to,hits:[],damage:[],defeated:[],tiles:[to],text:''});
const party=battleParty({cell,field,dist,paths,wet,foeAt,canHit:vulnerable,damage,event});
function heal(s,e,n){
 const amount=Math.max(0,Math.min(n,s.max-s.hp));
 s.hp+=amount;e.heal=(e.heal||0)+amount;
}
function damage(s,e,id,n){
 if(hurtAlly(s,e,id,n))return;
 const unit=id==='mara'?s:part(s,id);
 if(!unit?.hp||id!=='mara'&&!vulnerable(s,unit))return;
 if(id!=='mara')n+=force(s,e,unit,dist);
 if(id==='mara'){
  const source=e.kind==='counter'?e.attack:e.kind;
  n=incoming(s,e,source,n);
  n-=aegis(s,source);if(n<=0)return;
  if(source==='burn'&&trait(s,'fireproof')||source==='lightning'&&trait(s,'grounded'))return;
  if(['slam','toll','incense','judgment'].includes(source)){
   if(role(s,'warden'))n--;
   if(s.loadout.shield===(source==='slam'?'kite':'mirror'))n-=2;
  }
 }
 const amount=Math.min(n,unit.hp);
 if(amount<=0)return;
 unit.hp-=amount;
 e.hits.push(id);e.damage.push({id,amount,at:unit.at});
 if(unit.hp)return;
 e.defeated.push(id);
 if(id==='mara'){s.result='loss';return}
 if(trait(s,'mercy')&&s.hp){
  const before=s.hp;
  heal(s,e,4);
  e.rites=(e.rites||0)+s.hp-before;
 }
 if(id==='heart')s.result='win';
 uncover(s);
}
function report(e){
 return e.damage.map(({id,amount})=>nameOf(id)+(e.defeated.includes(id)?(machinery[id]?' broken':' defeated'):' −'+amount+' HP')).join(' · ');
}
function spring(s,e){
 if(s.rune||s.at!==font)return;
 const before=s.hp;
 s.rune=true;heal(s,e,8);s.charge.lightning++;
 e.text='Mill spring · '+(s.hp>before?'+'+(s.hp-before)+' HP · ':'')+'+1 lightning';
}
function cast(s,e){
 const id=e.to,key=e.kind,foes=exposed(s);
 s.charge[key]--;
 if(key==='lantern'){
  const n=trait(s,'longlight')?5:3;s.light=s.turn+n;
  e.text='Lantern · longer range, no steam cover for '+n+' turns';return;
 }
 if(key==='lightning'){
  const water=wet(s,id);
  if(water){
   const area=Object.keys(paths(id,Infinity,to=>wet(s,to)));
   // The two outer straps remain live all year. Only a flooded sluice
   // touches the upper bearings. Ice anywhere in a path breaks the circuit.
   for(const [inlet,arm] of [['F6','hammer'],['J6','censer'],['H5','halo'],['H4','heart']]){
    if(area.includes(inlet)&&vulnerable(s,part(s,arm)))area.push(seats[arm]);
   }
   e.tiles=area;
  }
  for(const f of foes)if(e.tiles.includes(f.at)){
   const n=water?(f.id==='heart'?9:5):7;
   damage(s,e,f.id,n+power(s)+(role(s,'storm')?3:0));
  }
  if(water)for(const a of s.allies)if(a.hp&&wet(s,a.at)&&e.tiles.includes(a.at))damage(s,e,a.id,5);
  if(water&&e.tiles.includes(s.at)&&!s.result)damage(s,e,'mara',5);
  e.text=report(e)||'No exposed part on this current';return;
 }
 if(key==='frost'&&s.fire[id]||key==='ember'&&s.ice[id]){
  delete s.fire[id];delete s.ice[id];s.steam[id]=s.turn+2;
  e.text='Steam · hides from Last Measure for 2 turns';return;
 }
 if(key==='frost'){
  if(wet(s,id))e.tiles=Object.keys(paths(id,trait(s,'deepfreeze')?3:2,to=>wet(s,to)));
  else e.tiles=[id,...cell(id).links.filter(at=>frozenLane(s,at)&&!s.fire[at])];
  for(const at of e.tiles){delete s.steam[at];s.ice[at]=s.turn+2}
  const hit=elemental(s,e,foes,damage,report);
  e.text='Ice · '+e.tiles.length+(e.tiles.length===1?' tile':' tiles')+
   (e.tiles.includes('H5')&&part(s,'halo').hp?' · fan stopped':' · blocks Chaff Fire')+hit;return;
 }
 e.tiles=[id,...cell(id).links.filter(at=>flammable(s,at)&&!s.ice[at])];
 for(const at of e.tiles){delete s.steam[at];s.fire[at]=s.turn+2}
 for(const f of foes)if(e.tiles.includes(f.at))damage(s,e,f.id,4+power(s));
 e.text=[report(e),'Burns for 3 per turn'].filter(Boolean).join(' · ');
}
function useArt(s,e,path){
 const key=e.kind;
 s.charge[key]--;
 if(key==='vesna')return vesnaArt(s,e,damage);
 if(key==='harvest')return harvestArt(s,e,damage);
 if(rite(key))return performArt(s,e,{foes:exposed(s),cell,dist,wet,damage,report,power});
 if(key==='rally'||key==='sanctuary'){
  heal(s,e,key==='rally'?8:12);
  if(key==='sanctuary')s.ward=true;else s.poison=0;
  e.text=(e.heal?'+'+e.heal+' HP · ':'')+(key==='rally'?'Cure venom':'Block the next attack');
 }else if(key==='lunge'){
  const f=foeAt(s,e.to);
  e.landing=path[1];e.path=path;e.tiles=[e.landing,e.to];s.at=e.landing;
  damage(s,e,f.id,10);spring(s,e);
  e.text=['Rush to '+e.landing,report(e),e.text].filter(Boolean).join(' · ');
 }else{
  // Lock the vulnerable set before applying a multi-hit spell, so one cast
  // cannot both open the last seal and pass through it.
  const foes=exposed(s);
  e.tiles=key==='tempest'?foes.map(f=>f.at):[e.to,...cell(e.to).links.filter(at=>at!==seats.heart||!sealed(s))];
  for(const f of foes)if(e.tiles.includes(f.at)){
   damage(s,e,f.id,(key==='tempest'?(wet(s,f.at)?10:6):f.at===e.to?6:4)+power(s));
  }
  e.text=report(e);
 }
}
function playerAction(s,key,id,path){
 const e=event(key,'mara',s.at,id);
 if(key==='move'||key==='jump'){
  e.path=path;e.tiles=path;s.moved=true;s.at=id;
  e.text=describe(s,id);spring(s,e);return e;
 }
 s.acted=true;
 const warning=threat(s);
 if(guards.includes(key)){
  s.guard=key;e.kind='guard';e.guard=key;
  e.text=key==='counter'?'Counter the sickle for '+counterOffer(s,dist):
   key==='parry'?'Block the sickle':'Evade one attack and sidestep';
 }else if(arts.includes(key))useArt(s,e,path);
 else if(spells.includes(key))cast(s,e);
 else{
  const foe=foeAt(s,id),above=height(s.at,id)>0,bash=key==='bash';
  const n=bash?5:8+2*Number(['sabre','vesper'].includes(s.loadout.weapon));
  damage(s,e,foe.id,n+2*Number(above));
  if(bash&&tools.includes(foe.id)&&warning?.part===foe.id&&foe.hp)s.staggered=true;
  e.text=(above?'Downhill · ':'')+report(e)+mend(s,e);
 }
 if(warning&&s.staggered)e.text+=' · '+warning.name+' stopped';
 return e;
}
function sidestep(s,w){
 const options=cell(s.at).links.filter(id=>canLand(s,id)&&!s.fire[id]);
 const score=id=>Number(w.tiles.includes(id))*10+dist(id,seats.heart);
 return options.sort((a,b)=>score(a)-score(b))[0]??s.at;
}
function special(s,w){
 const f=part(s,w.part),tile=s.at;
 const e=event(w.kind,w.part,f.at,w.at);
 e.tiles=w.tiles;e.part=w.part;e.mark=w.at;
 const hit=w.tiles.includes(tile);
 const protectedByIce=w.kind==='incense'&&!!s.ice[tile];
 const hidden=w.kind==='judgment'&&cover(s)&&!s.light;
 // Resolve all threatened positions before melting ice. Mara's own ward,
 // sidestep or counter does not shelter companions on other marked cells.
 const affected=s.allies.filter(a=>a.hp&&w.tiles.includes(a.at)&&
  !(w.kind==='incense'&&s.ice[a.at])&&!(w.kind==='judgment'&&cover(s,a.at)&&!s.light));
 const finish=action=>{
  if(affected.length){
   const offset=action.damage.length;
   for(const a of affected)damage(s,action,a.id,w.damage);
   const hits=report({...action,damage:action.damage.slice(offset)});
   action.text=(action===e&&!hit?w.name:action.text)+' · '+hits;
  }
  return action;
 };
 if(w.kind==='incense'){
  for(const id of w.tiles){
   if(s.ice[id]){
    delete s.ice[id];s.steam[id]=s.turn+2;
   }else if((cell(id).col===cell(w.at).col||cell(id).kind==='r')&&!wet(s,id)&&!foeAt(s,id)&&!s.steam[id]){
    s.fire[id]=s.turn+2;
   }
  }
 }
 if(!hit||protectedByIce||hidden){
  e.text=w.name+(hit?(protectedByIce?' · ice absorbs the flames':' · hidden by steam'):' · evaded');
  return finish(e);
 }
 const defend=s.ward?'parry':s.guard;
 if(defend&&(s.ward||defend==='dodge'||w.kind==='slam')){
  const reaction=event(defend,'mara',tile,f.at);
  reaction.attacker=f.id;reaction.origin=f.at;reaction.attack=w.kind;reaction.part=f.id;
  reaction.tiles=w.tiles;reaction.mark=w.at;
  if(s.ward){
   s.ward=false;reaction.warded=true;reaction.text='Ward · attack blocked';return finish(reaction);
  }
  s.guard=null;
  if(defend==='dodge'){
   reaction.to=sidestep(s,w);
   if(reaction.to!==tile)reaction.path=[tile,reaction.to];
   s.at=reaction.to;reaction.text='Evaded '+w.name;spring(s,reaction);
  }else if(defend==='counter'){
   damage(s,reaction,f.id,counterPower(s));
   damage(s,reaction,'mara',w.damage);reaction.text=report(reaction);
  }else{
   if(trait(s,'riposte'))damage(s,reaction,f.id,4);
   reaction.text='Parried '+w.name+(reaction.damage.length?' · '+report(reaction):'');
  }
  return finish(reaction);
 }
 damage(s,e,'mara',w.damage);e.text=w.name+' · '+(report(e)||'Blocked');
 return finish(e);
}
function endRound(s,emit){
 // A burning part can fall before its attack. New chaff fires start
 // ticking next round, so the player always gets a chance to move.
 const burns=exposed(s).filter(f=>s.fire[f.at]);
 burns.push(...s.allies.filter(a=>a.hp&&s.fire[a.at]));
 if(s.fire[s.at]&&!fireSafe(s))burns.push({id:'mara',at:s.at});
 for(const f of burns){
  const e=event('burn',f.id,f.at,f.at);damage(s,e,f.id,3);e.text='Fire · '+report(e);emit(e);
  if(s.result)return;
 }
 if(s.poison){
  const e=event('poison','mara',s.at,s.at);s.poison--;damage(s,e,'mara',2);e.text=report(e);emit(e);
  if(s.result)return;
 }
 const warning=threat(s);
 if(warning)emit(special(s,warning));
 if(s.result)return;
 if(role(s,'saint')&&s.hp<s.max){
  const e=event('renew','mara',s.at,s.at);heal(s,e,2);e.text='Icon Saint · +'+e.heal+' HP';emit(e);
 }
 const old=weather(s).weather;
 s.turn++;s.guard=null;s.acted=false;s.moved=false;s.staggered=false;
 readyParty(s);
 if(s.light<=s.turn)s.light=0;
 for(const map of [s.steam,s.ice,s.fire])for(const id of Object.keys(map))if(map[id]<=s.turn)delete map[id];
 for(const id of Object.keys(s.fire))if(wet(s,id)){
  delete s.fire[id];s.steam[id]=s.turn+1;
 }
 s.intent=windup(s,s.intent.part);
 if(old!==weather(s).weather){
  const e=event('weather','mara',s.at,s.at);
  e.weather=weather(s).weather;e.text=weather(s).text;emit(e);
 }
}
export function issue(s,key,id=s.at){
 if(!valid(id))return null;
 const choices=targets(s,key);
 if(!Object.hasOwn(choices,id))return null;
 const state=structuredClone(s),events=[];
 const emit=e=>{
  // A recruit or a burning tool can interrupt a windup just as Mara can.
  // Counterattacks resolve during the blow, too late to cancel its impact.
  if(e.rites)e.text+=' · Last Rites +'+e.rites+' HP';
  if(!state.result&&e.defeated.some(id=>tools.includes(id))){
   const source=state.intent.part;
   if(!e.attack&&!state.staggered&&!(source==='halo'&&state.ice.H5)&&e.defeated.includes(source))e.text+=' · '+attacks[source][1]+' stopped';
   if(!sealed(state))e.text+=' · Drive exposed';
  }
  e.frame=structuredClone(state);events.push(e);
 };
 if(key==='end')endRound(state,emit);
 else if(key.includes('-'))emit(party.act(state,key,id,choices[id]));
 else emit(playerAction(state,key,id,choices[id]));
 if(state.result==='win'){
  const e=event('ruin','heart',seats.heart,seats.heart);
  e.part='heart';e.tiles=Object.values(seats);e.text='The axle splits · the Thresher stops';emit(e);
 }
 return {state,events};
}
const loss=events=>events.reduce((sum,e)=>sum+e.damage.reduce((a,d)=>a+(d.id==='mara'?d.amount:0),0),0);
export const risk=s=>s.result?0:loss(issue(s,'end').events);
const titles={strike:'Strike',bash:'Shield bash',lantern:'Lantern',lightning:'Lightning',ember:'Ember',frost:'Frost',parry:'Parry',counter:'Counter',dodge:'Dodge',end:'End turn'};
export function preview(s,key,id=s.at){
 const order=issue(s,key,id);if(!order)return null;
 const e=order.events[0],victim=foeAt(s,id);
 const enemyTurn=key==='end'?order:order.state.result?null:issue(order.state,'end');
 const final=enemyTurn?.state??order.state;
 const lethal=final.result==='loss';
 const immediate=key==='end'?0:loss(order.events),incoming=loss(enemyTurn?.events??[]);
 const warnings=[];
 if(immediate)warnings.push('Mara −'+immediate+' HP');
 if(incoming)warnings.push('Incoming −'+incoming+' HP');
 if(lethal)warnings.push('Lethal');
 const allyRisk=partyRisk(s,key==='end'?order.events:[...order.events,...(enemyTurn?.events??[])],warnings);
 let note=e?.text??'';
 let tiles=e?.tiles??[];
 if(key==='move')note=wet(s,id)?'Wade · conductive water':(e.path.length-1)+(e.path.length===2?' step':' steps')+' · '+note;
 if(guards.includes(key)){
  const reaction=enemyTurn?.events.find(ev=>ev.kind===key);
  note=reaction?key==='dodge'&&reaction.path?'Evade · sidestep to '+reaction.to:reaction.text:note+' · no trigger here';
 }
 if(key==='end'){
  const warning=threat(s);
  const fired=warning&&order.events.find(ev=>ev.kind===warning.kind||ev.attack===warning.kind);
  const interrupted=order.events.find(ev=>ev.defeated.includes(warning?.part)||ev.frame.result);
  note=fired?warning.name:interrupted?.text??(s.intent.part==='halo'&&s.ice.H5&&part(s,'halo').hp?'Frozen intake · fan stopped':'Attack stopped');
  tiles=fired?fired.tiles:[];
 }
 const title=key.includes('-')?party.title(s,key,id):key==='move'||key==='jump'?cell(id).name+' '+id:victim?victim.name:titles[key]||battleArt(key)?.name;
 return {title,note,warning:warnings.join(' · '),risk:immediate+incoming,allyRisk,
  lethal,remainingHp:final.hp,path:key==='end'?[]:e.path??[],tiles};
}
