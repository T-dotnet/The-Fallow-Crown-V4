// Act I crossings, Act II winter roads and tavern contracts. Each board owns
// its own rules object so forecasts on one road cannot change another patrol.
import {crossingRules} from './crossing.mjs';

const patrols={
 ford:['Toll Captain','Alder Scout','Briar Hound','spear','venom','charge'],
 ferry:['Jetty Guard','Signal Archer','Ferry Hound','spear','flame','charge'],
 archive:['Salt Bailiff','Vault Keeper','Ivory Boar','spear','venom','charge'],
 kiln:['Kiln Marshal','Glaze Archer','Cinderback','sweep','flame','charge'],
 gate:['Sluice Captain','Wall Archer','Iron Tusk','spear','shaft','shove'],
 scales:['Levy Pike','Rime Bowman','Granary Ram','shove','sleet','shove'],
 furrow:['Reaping Guard','Wick Archer','Stubble Hart','sweep','flame','charge'],
 orchard:['Seal Keeper','Gall Archer','Fen Boar','drain','venom','charge'],
 weir:['Lock Spear','Glass Bowman','Rime Wolf','shove','sleet','trail'],
 mill:['Millwright','Cinder Archer','Mill Ox','sweep','flame','shove'],
 letter:['Palace Guard','Quill Archer','Gilt Hound','lance','pierce','drain'],
 rope:['Bell Guard','Toll Archer','Ridge Ibex','shove','shaft','drop'],
 honey:['Hive Keeper','Smoke Archer','Honey Bear','venom','smoke','drain'],
 saltroad:['Chalk Lancer','Brine Scout','Caravan Ram','lance','pierce','shove'],
 gorge:['Watch Captain','Dusk Archer','Night Hound','sweep','venom','charge']
};
const victories={
 ford:'Sealed orders recovered',ferry:'The boats are coming',archive:'The ledger is safe with Sera',
 kiln:'Both fire seals broken',gate:'The high sluice opens',scales:'The winter stores are safe',
 furrow:'Six crops on fallow land',orchard:'Royal seal recovered',weir:'North sluice closed',
 mill:'The mill has fallen silent',letter:'Both dispatches recovered',rope:'Pay record secured',
 honey:'Two hives rescued',saltroad:'The caravan is through',gorge:'Both signals are burning'
};
const labels={
 ferry:'Light lantern',archive:'Take ledger',kiln:'Break seal',orchard:'Take seal',
 weir:'Close sluice',mill:'Pull brake',letter:'Take papers',rope:'Take record',
 honey:'Save hive',gorge:'Light signal'
};
const foes=s=>s.units.filter(u=>u.side==='enemy'&&u.hp);
const team=s=>s.units.filter(u=>u.side==='hero'&&u.hp);
const occupant=(s,p)=>s.units.find(u=>u.hp&&u.at===p);
const unit=(s,id)=>s.units.find(u=>u.id===id);
function freeze(s,tiles,rounds=2){
 for(const p of tiles){
  delete s.steam[p];delete s.fire[p];s.ice[p]=Math.max(s.ice[p]||0,rounds);
 }
}

function company({id,winter,near,cell,bridges,dist,goals}){
 const [captain,archer,beast,pike,shot,rush]=patrols[id];
 const pace=pike==='lance'?3:2;
 const stride=['furrow','gorge','rope'].includes(id)?4:id==='honey'?2:3;
 const patrol={
  mire:{name:captain,hp:winter?30:26,power:winter?10:9,range:pace+1,move:pace,effect:pike},
  extra:{name:archer,hp:id==='rope'?23:winter?18:15,power:shot==='shaft'?8:6,range:id==='rope'?8:7,move:0,effect:shot},
  thorn:{name:beast,hp:id==='honey'?32:winter?26:22,power:winter?10:9,range:stride,move:stride,
   effect:rush,swim:id==='orchard'||id==='weir',trail:rush==='trail'}
 };
 if(id==='scales'){patrol.mire.store=goals[0];patrol.thorn.store=goals[1]}
 const behind=(from,to)=>{
  const a=cell(from),b=cell(to),x=b.col-a.col,z=b.row-a.row;
  const p=Math.abs(x)>=Math.abs(z)?near(to,Math.sign(x),0):near(to,0,Math.sign(z));
  return b.links.includes(p)?p:null;
 };
 const shots={
  shaft:['Toll bow','Shelter and steam block the shot.'],
  flame:['Cinder arrow','Burns dry ground or breaks a span. Frost turns the arrow to steam.'],
  smoke:['Smoke arrow','Leaves steam cover at the centre of the shot.'],
  pierce:['Barbed arrow','The arrow strikes the square behind its target as well.'],
  sleet:['Frost arrow','Deals 3 more on ice and freezes exposed water.'],
  venom:['Venom volley','Unguarded hits drain 1 Focus. Shelter and steam block the shot.']
 };
 function plan(s,f,tell,approach){
  const {effect,power,at}=f;
  if(f.id==='extra'){
   const inReach=p=>dist(at,p)<=f.range+Number(cell(at).y>cell(p).y+.2);
   const nearest=team(s).filter(u=>inReach(u.at)).sort((a,b)=>
    (id==='orchard'?a.hp-b.hp:0)||dist(at,a.at)-dist(at,b.at)||a.hp-b.hp)[0];
   const plank=effect==='flame'&&bridges.find(p=>!s.broken.includes(p)&&inReach(p));
   const to=(s.round%2&&plank)||nearest?.at||plank;
   if(!to)return;
   const [label,note]=shots[effect],beyond=behind(at,to);
   const tiles=effect==='pierce'?[to,...(beyond?[beyond]:[])]:[to,...cell(to).edges];
   tell(effect==='flame'?'fire':'volley',label,to,tiles,power,note);
   return;
  }
  const lane=approach(),to=lane.at(-1)||at;
  const close=cell(at).links.filter(p=>!s.broken.includes(p));
  const area=lane.length?[...lane]:close;
  if(!area.length)return;
  if(effect==='sweep'){
   const landing=lane.at(-2)||at;
   for(const p of cell(landing).links)if(!area.includes(p))area.push(p);
  }
  const brute=f.id==='thorn';
  const bonus=effect==='lance'&&lane.length>=3||effect==='drop'&&cell(at).y>cell(to).y+.2;
  const technique={
   lance:'Running thrust',shove:'Driving blow',sweep:'Hook sweep',drain:'Blood tithe',
   drop:'Downhill charge',venom:'Stinging thrust',trail:'Winter rush'
  }[effect]||(brute?'Charge':'Spear thrust');
  const note={
   shove:'Knocks unguarded heroes back one open square.',drain:'Steals up to 2 HP per unguarded hit.',
   sweep:'Sweeps the tiles around the end of the lane.',trail:'Leaves ice in its wake.',
   venom:'Drains 1 Focus on an unguarded hit.'
  }[effect]||'Leave the lane, interrupt the warning or Guard to parry up close.';
  tell(brute?'slam':'cleave',technique,to,area,power+(bonus?3:0),note,!!lane.length);
  // A sweep's side tiles are damage zones, never extra movement steps.
  if(effect==='sweep')s.intents.at(-1).reach=lane.length;
 }
 function onHit(s,e,f,u,{restore,shift}){
  if(f.effect==='drain'&&f.hp<f.max)restore(e,f,2,0);
  if(f.effect==='venom'&&f.id!=='extra'&&u.focus){u.focus--;e.hits.at(-1).focus=-1}
  if(f.effect==='shove'&&u.hp){
   const to=behind(e.from,u.at);
   if(to&&to!==u.at&&!occupant(s,to)&&!s.broken.includes(to))shift(to);
  }
 }
 function onAttack(s,e,f,wet){
  if(f.effect==='sleet')freeze(s,e.tiles.filter(p=>wet(s,p)&&!s.broken.includes(p)));
  if(f.effect==='smoke'&&!s.ice[e.to]){
   delete s.fire[e.to];s.steam[e.to]=2;
  }
 }
 return {patrol,plan,onAttack,onHit,freeze};
}

const vents=[['C5','E3'],['I5','G3']];
const firelines=[['E9','D9','L9','M9'],['F8','G8','J8','K8'],['E7','F7','K7','L7'],['E6','H6','I6','L6'],['E5','H5','I5','L5']];
const floes=[['E6','F6','G6','H6','I6','J6'],['G4','H4','I4'],['E7','F7','G7','H7','I7','J7','K7']];
const jets=[['J5','K5','L5','J6','K6','L6'],['G4','H4','I4','G5','H5','I5','G6','H6','I6'],['D5','E5','F5','D6','E6','F6']];

function scenario({id,home,goal,goals,convoy,dist,cell}){
 const key=id==='orchard'?'mire':id==='rope'?'extra':null;
 const deadline=id==='honey'||id==='ferry';
 const stops=[...goals.slice(1),goal];
 const remaining=s=>goals.filter(p=>!s.bells.includes(p));
 const carrier=s=>unit(s,s.carrier);
 const hasMark=s=>s.bells.length>0;
 const wheel=s=>occupant(s,goal)?.side==='hero';
 const alive=s=>foes(s).map(u=>u.at);
 function init(s){
  if(id==='gate')s.held=0;
  if(id==='scales')s.stock=3;
  if(id==='saltroad')s.wagon=0;
  if(id==='archive')s.carrier='';
  if(id==='gorge')s.until=0;
  weather(s);
 }
 function objectiveTiles(s){
  if(key&&unit(s,key).hp)return [unit(s,key).at];
  switch(id){
   case 'ford':return alive(s);
   case 'archive':return [carrier(s)?.hp?home:carrier(s)?.at||goal];
   case 'mill':return hasMark(s)?alive(s):[goal];
   case 'furrow':return hasMark(s)?[goal]:goals.slice(1);
   case 'saltroad':return [convoy[s.wagon],stops.find(p=>convoy.indexOf(p)>s.wagon)].filter(Boolean);
   default:return remaining(s);
  }
 }
 function objective(s){
  if(s.result==='win')return victories[id];
  if(s.result==='loss')return !team(s).length?'The company fell':id==='scales'?'The grain is lost':
   id==='honey'?'The hives froze':'The ninth bell has rung';
  if(key&&unit(s,key).hp)return 'Defeat the '+unit(s,key).name+' for the key';
  const tiles=objectiveTiles(s),last=s.round===8?'Last turn':'Before turn 9';
  switch(id){
   case 'ford':return 'Defeat the patrol · '+tiles.length+' left';
   case 'ferry':return 'Light the lantern at '+goal+' · '+last;
   case 'archive':return carrier(s)?.hp?'Return '+carrier(s).name+' to '+home:'Take the ledger at '+tiles[0];
   case 'kiln':return 'Break fire seals · '+tiles.join(' + ');
   case 'gate':return 'Hold '+goal+' for 2 turns · '+s.held+'/2';
   case 'scales':return 'Guard '+goals.join(' + ')+' · '+s.stock+(s.stock===1?' sack':' sacks')+' · '+(s.round-1)+'/5';
   case 'furrow':return hasMark(s)?'Inspect the crop at '+goal:'Turn a wheel · '+tiles.join(' or ');
   case 'orchard':return 'Take the royal seal at '+goal;
   case 'weir':return 'Close the sluice at '+goal;
   case 'mill':return hasMark(s)?'Rout the patrol · '+tiles.length+' left':'Pull the brake at '+goal+' and rout the patrol';
   case 'letter':return 'Collect dispatches · '+tiles.join(' + ');
   case 'rope':return 'Take the pay record at '+goal;
   case 'honey':return 'Save two hives · '+s.bells.length+'/2 · '+last;
   case 'saltroad':return 'Stay within 3 of cart '+tiles[0]+' · Next '+tiles[1];
   case 'gorge':return 'Light '+tiles.join(' + ')+(s.until?' by turn '+(s.until-1):' within 5 turns');
  }
 }
 function actionLabel(s){
  if(key&&unit(s,key).hp||id==='mill'&&hasMark(s)||id==='archive'&&carrier(s)?.hp)return '';
  if(id==='furrow')return hasMark(s)?'Inspect crop':'Turn wheel';
  return labels[id]||'';
 }
 function canSignal(s,u){
  return !!actionLabel(s)&&objectiveTiles(s).includes(u.at);
 }
 function signal(s,u){
  const title=actionLabel(s);
  if(id==='archive'){s.carrier=u.id;s.bells=[u.at]}
  else s.bells.push(u.at);
  if(id==='gorge'&&!s.until)s.until=s.round+6;
  const quench=id==='kiln'?vents[goals.indexOf(u.at)]:id==='furrow'?Object.keys(s.fire):[];
  for(const p of quench)if(s.fire[p]){delete s.fire[p];s.steam[p]=2}
  return title+' · '+u.at;
 }
 function result(s){
  if(deadline&&s.round>=9)return 'loss';
  let won;
  switch(id){
   case 'ford':won=!foes(s).length;break;
   case 'archive':won=carrier(s)?.hp&&carrier(s).at===home;break;
   case 'gate':if(!wheel(s))s.held=0;won=s.held===2;break;
   case 'scales':if(!s.stock)return 'loss';won=s.round>5||!foes(s).length;break;
   case 'mill':won=hasMark(s)&&!foes(s).length;break;
   case 'saltroad':won=s.wagon===convoy.length-1;break;
   case 'kiln':case 'letter':case 'gorge':case 'honey':case 'furrow':won=s.bells.length===2;break;
   default:won=hasMark(s);
  }
  if(won)s.beacon=true;
  return won?'win':null;
 }
 function hazards(s){
  if(id!=='mill'||hasMark(s))return [];
  const tiles=jets[(s.round-1)%jets.length].filter(p=>!s.ice[p]);
  return tiles.length?[{tiles,label:'Boiling spray',power:4}]:[];
 }
 function weather(s){
  if(id==='weir'&&s.round%2)freeze(s,floes[((s.round-1)/2)%3]);
  if(s.tide===2)return;
  const fire=id==='kiln'?vents.flatMap((pair,i)=>s.bells.includes(goals[i])?[]:[pair[(s.round-1)%2]]):
   id==='furrow'&&!hasMark(s)?firelines[(s.round-1)%5]:[];
  for(const p of fire)if(cell(p)&&!s.ice[p]&&!s.steam[p])s.fire[p]=2;
 }
 function round(s){
  weather(s);
  if(id==='gate'&&wheel(s)){s.held++;return 'Wheel held '+s.held+'/2'}
  if(id==='scales'){
   const lost=goals.filter(p=>occupant(s,p)?.side==='enemy').length;
   s.stock=Math.max(0,s.stock-lost);
   return lost?'Grain −'+lost:'Stores safe';
  }
  if(id==='gorge'&&s.until&&s.round>=s.until){
   s.bells=[];s.until=0;return 'Signal expired';
  }
  if(id==='saltroad'){
   const start=s.wagon,blocked=i=>occupant(s,convoy[i])?.side==='enemy';
   if(!team(s).some(u=>dist(u.at,convoy[start])<=3))return 'Cart waits at '+convoy[start];
   while(!blocked(s.wagon)&&s.wagon<Math.min(start+2,convoy.length-1)&&!blocked(s.wagon+1))s.wagon++;
   return start===s.wagon?'Road blocked':'Cart to '+convoy[s.wagon];
  }
 }
 function hint(s,u,targets,zones){
  if(targets(s,'beacon').length)return actionLabel(s)+' here at '+u.at+'.';
  if(team(s).every(a=>a.moved&&a.acted))return 'Review the marked attacks, then end the turn.';
  if(deadline&&s.round===8)return 'Last chance. Reach the marker with an action left.';
  if(id==='scales')return 'Each enemy on a store costs one sack. Survive five rounds or rout the patrol.';
  if(id==='saltroad')return 'Clear the road to '+objectiveTiles(s)[1]+'. Keep one hero near the cart.';
  if(id==='gate')return 'Guard the wheel at '+goal+' through two enemy phases in a row.';
  if(id==='mill'&&!hasMark(s))return 'Boiling spray deals 4 damage. Cast Frost on a vent to block it.';
  if(!u.moved&&zones[u.at])return 'Leave the marked lane, interrupt the attack or Guard.';
  if(targets(s,'channel').length)return 'Read the rune to regain Focus and keep the water low.';
  if(targets(s,'repair').length)return 'Repair the broken span from this bank.';
  if(key&&unit(s,key).hp)return 'The '+unit(s,key).name+' has the key. Use Pin to stop the next attack.';
  const mark=objectiveTiles(s)[0];
  switch(id){
   case 'ferry':return 'Keep an action to light the lantern on '+goal+'. Frost protects the planks.';
   case 'archive':return carrier(s)?.hp?'Escort '+carrier(s).name+' back to the entrance at '+home+'.':
    'Take the ledger at '+mark+'. The same hero must carry it home.';
   case 'kiln':return 'Each broken seal cuts off two fire vents. Frost buys time.';
   case 'furrow':return hasMark(s)?'Inspect the crop at '+goal+' with any hero.':'Either wheel floods the fields and puts out the fires.';
   case 'weir':return 'The ice shifts every two turns. Follow the wolf or make your own path with Frost.';
   case 'letter':return 'Split the party. Any hero can recover either dispatch.';
   case 'honey':return 'Reach two of the three hives before the frost.';
   case 'gorge':return 'Send a hero to each fire. The first burns for five more turns.';
   case 'orchard':case 'rope':return 'Key recovered. Bring any hero to '+goal+' with an action left.';
   default:return 'Pin or Bash to cancel an attack. Flank the shield to break through.';
  }
 }
 return {init,objective,objectiveTiles,actionLabel,canSignal,signal,result,round,hazards,hint};
}

export function roadRules(board){
 if(!Object.hasOwn(patrols,board.id))throw new RangeError('Unknown V2 road '+board.id);
 return crossingRules(board,{...scenario(board),...company(board)});
}
