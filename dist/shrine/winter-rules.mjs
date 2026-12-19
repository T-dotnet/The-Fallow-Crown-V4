// The Price of Bread. The three rig IDs are stable across the campaign.
// Orders belong to the encounter, never to the save. A restored patrol
// receives the same capabilities and inspect text as a fresh deployment.
import {createRules} from './rules.mjs';
import {winterBoard} from './winter-boards.mjs';
import {sky} from './weather.mjs';

const companies={
 scales:[
  ['Levy Pike',17,'Marches on E7. Get within reach to draw the pike away. Bash the raider off the store.',{store:'E7',effect:'shove'}],
  ['Rime Bowman',12,'Frost arrows freeze nearby water and deal extra damage on ice. Steam blocks the shot.',{range:4,effect:'sleet'}],
  ['Granary Ram',16,'Rushes K7 in three-tile strides. A clean hit knocks the defender back.',{store:'K7',effect:'shove'}]
 ],
 furrow:[
  ['Reaping Guard',17,'Sweeps with a hooked blade. Keep companions away from the other squares beside him.',{effect:'sweep',sight:7}],
  ['Wick Archer',11,'A burning arrow sets dry ground alight. Steam or rain smothers the flame.',{effect:'flame',range:4}],
  ['Stubble Hart',15,'Bounds four tiles through the field. Turn the straw into a firebreak with Ember.',{pace:4,sight:7}]
 ],
 orchard:[
  ['Seal Keeper',19,'Carries the key to the seal press. Wades through the marsh and steals 2 HP on a clean hit.',{swim:true,effect:'drain',sight:9}],
  ['Gall Archer',12,'Seeks wounded companions. Each arrow poisons the target for two turns.',{hunt:true,range:4,effect:'venom'}],
  ['Fen Boar',17,'Charges through black water. Catch it in the current with Lightning.',{swim:true,sight:8}]
 ],
 weir:[
  ['Lock Spear',16,'Can wade through the millrace and push a defender off the ice. Parry stops the thrust.',{swim:true,effect:'shove'}],
  ['Glass Bowman',13,'Frost arrows hit harder on ice. They freeze water around the target for a turn.',{effect:'sleet',range:4}],
  ['Rime Wolf',18,'Runs on water and leaves a path of ice. Follow its tracks across the weir.',{swim:true,trail:true,sight:9}]
 ],
 mill:[
  ['Millwright',19,'Sweeps the tiles at his side. Lure him into a jet of boiling water or keep out of reach.',{effect:'sweep',swim:true}],
  ['Cinder Archer',12,'Fires burning arrows down from the mill. Water and steam stop the ground catching fire.',{effect:'flame',range:4}],
  ['Mill Ox',19,'A long charge knocks a fighter back. Brace with Parry before the spray arrives.',{effect:'shove'}]
 ],
 letter:[
  ['Palace Guard',20,'Advances three tiles. Lands a heavy thrust after running at least two.',{pace:3,effect:'lance'}],
  ['Quill Archer',13,'Fires from the balcony. A barbed arrow pierces its target and strikes the square behind.',{effect:'pierce',range:5,pace:0}],
  ['Gilt Hound',18,'Hunts the wounded. Recovers 2 HP when it sinks its teeth into a defender.',{hunt:true,effect:'drain'}]
 ],
 rope:[
  ['Bell Guard',19,'Guards the high path and shoves defenders back. Take the lower span to avoid him.',{sight:6,effect:'shove'}],
  ['Toll Archer',16,'Guards the pay record. Shoots up to 7 tiles downhill. Fog, steam and shelter break the shot.',{range:6,pace:0,effect:'shaft',sight:8}],
  ['Ridge Ibex',18,'Bounds up to four tiles. Charges from above deal extra damage.',{pace:4,sight:8,effect:'drop'}]
 ],
 honey:[
  ['Hive Keeper',15,'A sting on the spear poisons for two turns. Parry or bring a balm.',{effect:'venom',sight:7}],
  ['Smoke Archer',11,'A smoke arrow deals heavy damage, then leaves cover. Use it to slip past the patrol.',{effect:'smoke',range:4}],
  ['Honey Bear',20,'Advances slowly but steals 2 HP on a clean hit. Ember burns it for 5 each turn.',{pace:2,effect:'drain',sight:6}]
 ],
 saltroad:[
  ['Chalk Lancer',17,'Covers three tiles. A running thrust deals 3 more damage. Stand close or parry.',{pace:3,effect:'lance'}],
  ['Brine Scout',13,'Shoots through a defender to the next square. Keep the company out of a line.',{effect:'pierce',range:4}],
  ['Caravan Ram',17,'A charge can knock Mara out of escort range. Guard the side of the road.',{effect:'shove'}]
 ],
 gorge:[
  ['Watch Captain',20,'Patrols in fog and sweeps everyone beside him. Spread out or stop him with Parry.',{night:true,effect:'sweep'}],
  ['Dusk Archer',13,'Sees through fog. Venom lasts two turns. Shelter or steam still hides you.',{night:true,range:4,effect:'venom'}],
  ['Night Hound',18,'Sees through fog and gains a fourth step in the dark. Hunts wounded fighters.',{night:true,rush:true,hunt:true}]
 ]
};
const shotNames={sleet:'Frost arrow',flame:'Fire arrow',smoke:'Smoke arrow',pierce:'Barbed arrow',shaft:'Toll bow',venom:'Venom arrow'};
const standing=s=>s.foes.filter(f=>f.hp>0);
const patrolTiles=s=>standing(s).map(f=>f.at);
const bodies=s=>[s,...s.allies,...s.foes].filter(u=>u.hp>0);
const unit=target=>target.id??'mara';

function patrol(board){
 const {cell,near,elevation}=board,orders={};
 const enemies=companies[board.id].map(([name,hp,tactic,order],i)=>{
  const id=['mire','extra','thorn'][i];
  orders[id]=order;
  return {id,name,hp,at:board.spawns[id],tactic};
 });
 // The slide always follows a real stair or an open edge. A wall, the lip
 // of a cliff or a second fighter braces the target against a knockback.
 function behind(from,to){
  const a=cell(from),b=cell(to);
  const x=b.col-a.col,z=b.row-a.row;
  const next=near(to,Math.abs(x)>=Math.abs(z)?Math.sign(x):0,Math.abs(z)>=Math.abs(x)?Math.sign(z):0);
  return b.links.includes(next)?next:null;
 }
 function freeze(s,id){
  delete s.steam[id];delete s.fire[id];
  s.ice[id]=s.turn+2;
 }
 return {
  enemies,orders,
  attack(s,f,target,steps){
   const {effect}=orders[f.id];
   if(f.id==='extra'){
    const amount=effect==='venom'||effect==='flame'?3:effect==='shaft'||effect==='smoke'?5:
     effect==='sleet'&&s.ice[target.at]?7:4;
    return {amount,title:shotNames[effect],venom:effect==='venom'};
   }
   if(effect==='lance'&&steps>=2)return {amount:9,title:'Running thrust'};
   if(effect==='drop'&&elevation(f.at,target.at)>0)return {amount:11,title:'Downhill charge'};
   if(effect==='venom')return {amount:4,title:'Stinging thrust',venom:true};
  },
  advance(s,e){
   if(!orders[e.actor].trail)return;
   for(const at of e.path)if(cell(at).kind==='~'||cell(at).kind==='='&&sky(s).storm)freeze(s,at);
  },
  // These effects resolve only on a clean hit. A ward, counter, dodge or
  // parry prevents the whole attack, including a sweep or a burning shaft.
  hit(s,e,target,{damage,wet}){
   const source=s.foes.find(f=>f.id===e.actor);
   const id=e.to,mode=orders[e.actor].effect;
   if(mode==='shove'){
    const to=behind(e.from,id);
    if(!to||bodies(s).some(u=>u.at===to))return;
    e.push={id:unit(target),from:id,to};target.at=to;e.tiles.push(to);
    return 'Pushed to '+to;
   }
   if(mode==='drain'){
    const heal=Math.min(2,source.max-source.hp);
    if(!heal)return;
    source.hp+=heal;e.heal=heal;e.healedId=source.id;
    return source.name+' +'+heal+' HP';
   }
   if(mode==='pierce'||mode==='sweep'){
    const area=mode==='sweep'?cell(e.from).links:[behind(e.from,id)];
    for(const a of [s,...s.allies]){
     if(!a.hp||a===target||!area.includes(a.at)||a===s&&(s.ward||s.guard))continue;
     e.tiles.push(a.at);damage(s,e,unit(a),3);
    }
   }
   if(mode==='flame'&&!sky(s).storm&&!wet(s,id)&&!s.steam[id]){
    if(s.ice[id]){
     delete s.ice[id];s.steam[id]=s.turn+2;return 'Ice melted';
    }
    s.fire[id]=s.turn+2;return 'Fire at '+id;
   }
   if(mode==='smoke'&&!s.ice[id]){
    delete s.fire[id];s.steam[id]=s.turn+2;return 'Smoke cover';
   }
   if(mode==='sleet'){
    for(const tile of [id,...cell(id).links])if(wet(s,tile)){
     freeze(s,tile);if(tile!==id)e.tiles.push(tile);
    }
   }
  }
 };
}

const unique=(raw,allowed)=>Array.isArray(raw)?[...new Set(raw.filter(v=>allowed.includes(v)))]:[];
const count=(n,max,fallback=0)=>Number.isInteger(n)&&n>=0&&n<=max?n:fallback;
const alert=(tiles,name,note)=>tiles.length?{tiles,name,note}:null;

function scales({goals}){
 const last=5;
 const ending=s=>!s.stock?'loss':s.turn>last||!standing(s).length?'win':null;
 const threatened=s=>goals.filter(id=>standing(s).some(f=>f.at===id));
 return {
  pursuit:true,
  init(s){s.stock=3},
  restore(s,raw){s.stock=count(raw.stock,3,3)},
  objective:s=>'Guard '+goals.join(' + ')+' · '+s.stock+(s.stock===1?' sack':' sacks')+' · '+Math.min(last,s.turn-1)+'/'+last+' turns',
  objectiveTiles:()=>goals,actionLabel:()=>'',
  outcome:ending,
  after(s,e){
   if(standing(s).length)return;
   s.result='win';e.text+=' · The stores are safe';
  },
  round(s){
   const lost=threatened(s);
   s.stock=Math.max(0,s.stock-lost.length);
   s.result=ending(s);
   const text=!s.stock?'The last sack is cut open':s.result?'The crowd is through. The grain is safe.':
    lost.length?'Grain lost at '+lost.join(' and ')+' · '+s.stock+' left':'Stores held · '+(last+1-s.turn)+(s.turn===last?' turn left':' turns left');
   return {title:'Winter stores',tiles:lost,text};
  },
  threat(s,resolve){
   const next=resolve();
   if(!next.hp||next.stock===s.stock)return null;
   return alert(threatened(next),'Grain at risk','One sack will be lost at each occupied store. Intercept or bash the raider away.');
  },
  warning:(s,next)=>next.stock<s.stock&&next.stock?'Grain −'+(s.stock-next.stock):'',
  lossWarning:s=>!s.stock?'Last sack lost':'',
  endNote:(s,next)=>next.hp&&next.result==='win'?'The stores will hold':''
 };
}

function furrow({goal,goals}){
 const wheels=goals.slice(1);
 const rows=[['E9','D9','L9','M9'],['F8','G8','J8','K8'],['E7','F7','K7','L7'],['E6','H6','I6','L6'],['E5','H5','I5','L5']];
 function fireline(s,turn){
  if(s.wheel||sky({...s,turn}).weather!=='Clear')return [];
  return rows[(turn-1)%rows.length].filter(id=>!s.ice[id]&&!s.steam[id]);
 }
 function ignite(s){
  const tiles=fireline(s,s.turn);
  for(const id of tiles)s.fire[id]=s.turn+2;
  return tiles;
 }
 return {
  init(s){s.wheel='';ignite(s)},
  restore(s,raw){s.wheel=wheels.includes(raw.wheel)?raw.wheel:''},
  objective:s=>s.wheel?'Inspect the sixth harvest at '+goal:'Turn either wheel · '+wheels.join(' or '),
  objectiveTiles:s=>s.wheel?[goal]:wheels,
  actionLabel:s=>s.wheel?'Inspect crop':'Turn wheel',
  canSignal:s=>s.wheel?s.at===goal:wheels.includes(s.at),
  signal(s){
   if(s.wheel){s.result='win';return 'Six crops on fallow land'}
   s.wheel=s.at;
   for(const id of Object.keys(s.fire)){delete s.fire[id];s.steam[id]=s.turn+2}
   return 'Water fills the furrows · inspect '+goal;
  },
  outcome:(s,raw)=>s.wheel&&s.at===goal&&s.acted&&raw.result==='win'?'win':null,
  threat(s,resolve){
   if(s.wheel)return null;
   const next=resolve();
   return next.result?null:alert(fireline(next,next.turn),'Fire next turn','The wind carries fire here next turn. Open either wheel to stop it.');
  },
  round(s){
   const tiles=ignite(s);
   if(tiles.length)return {title:'Stubble fire',tiles,text:'Turn a wheel or quench the wheat with Frost'};
  }
 };
}

// A seal press and a pay chest both need a key. The keeper wades out to
// intercept the company. The toll archer stays high above the two spans.
function keyholder({goal},id,object,label){
 const guard=s=>s.foes.find(f=>f.id===id);
 return {
  objective:s=>guard(s).hp?'Defeat the '+guard(s).name:'Take the '+object+' at '+goal,
  objectiveTiles:s=>[guard(s).hp?guard(s).at:goal],
  actionLabel:()=>label,
  canSignal:s=>!guard(s).hp&&s.at===goal,
  signal(s){s.result='win';return 'The '+object+' is safe'},
  outcome:(s,raw)=>!guard(s).hp&&s.at===goal&&s.acted&&raw.result==='win'?'win':null,
  after(s,e){if(e.defeated.includes(id))e.text+=' · Key recovered. Reach '+goal}
 };
}

function weir({goal,cell}){
 // Gusts expose a different lane every other watch. Spell ice laid by the
 // party keeps its full duration even after a natural floe drifts away.
 const lanes=[['E6','F6','G6','H6','I6','J6'],['G4','H4','I4'],['E7','F7','G7','H7','I7','J7','K7']];
 const lane=turn=>lanes[Math.floor((turn-1)/2)%lanes.length];
 function blow(s){
  const tiles=lane(s.turn);
  for(const id of tiles){
   delete s.steam[id];delete s.fire[id];
   s.ice[id]=Math.max(s.ice[id]??0,s.turn+(s.turn%2?2:1));
  }
  return tiles;
 }
 return {
  init:blow,renewIce:true,
  objective:()=> 'Cross the ice · close the sluice at '+goal,
  objectiveTiles:()=>[goal],actionLabel:()=>'Close sluice',
  canSignal:s=>s.at===goal,
  signal(s){s.result='win';return 'The old channel runs dry'},
  outcome:(s,raw)=>s.at===goal&&s.acted&&raw.result==='win'?'win':null,
  threat(s,resolve){
   if(!Object.values(s.ice).includes(s.turn+1))return null;
   // The wolf can renew a floe during its move. Only warn for tiles
   // actually returning to open water after the whole patrol resolves.
   const next=resolve(),flood=sky(next).storm;
   const tiles=Object.keys(s.ice).filter(id=>!next.ice[id]&&(cell(id).kind==='~'||flood));
   return alert(tiles,'Thaw next turn','The marked ice will break. Use Frost to renew it or make for the bank.');
  },
  round(s){
   if(s.turn%2===0)return;
   const tiles=blow(s);
   return {title:'North wind',tiles,text:'Ice from '+tiles[0]+' to '+tiles.at(-1)+' for two turns'};
  }
 };
}

function mill({goal}){
 const jets=[['J5','K5','L5','J6','K6','L6'],['G4','H4','I4','G5','H5','I5','G6','H6','I6'],['D5','E5','F5','D6','E6','F6']];
 const spray=s=>s.braked?[]:jets[(s.turn-1)%jets.length].filter(id=>!s.ice[id]);
 const ending=s=>s.braked&&!standing(s).length?'win':null;
 return {
  pursuit:true,
  init(s){s.braked=false},
  restore(s,raw){s.braked=raw.braked===true},
  objective:s=>s.braked?'Defeat the patrol · '+standing(s).length+' left':'Stop the mill at '+goal+' · rout the patrol',
  objectiveTiles:s=>s.braked?patrolTiles(s):[goal],actionLabel:s=>s.braked?'':'Pull brake',
  canSignal:s=>!s.braked&&s.at===goal,
  signal(s){
   s.braked=true;s.result=ending(s);
   return s.result?'Mill stopped · the pass is open':'Mill stopped · finish the patrol';
  },
  outcome:ending,
  after(s,e){if(ending(s)){s.result='win';e.text+=' · The pass is open'}},
  threat:s=>alert(spray(s),'Boiling spray','The mill scalds everyone on marked tiles for 4 HP after the patrol moves. Ice blocks the spray.'),
  hazard(s,{event,damage,damageText,emit}){
   const tiles=spray(s);
   if(!tiles.length)return;
   const e=event('weather','mara',s.at,s.at);
   e.weather='Boiling spray';e.tiles=tiles;
   for(const u of bodies(s))if(tiles.includes(u.at))damage(s,e,unit(u),4);
   e.text=damageText(e)||'The jets miss the company';
   emit(e);
  }
 };
}

function letter({goals,cell}){
 const left=s=>goals.filter(id=>!s.papers.includes(id));
 return {
  pursuit:true,
  init(s){s.papers=[]},
  restore(s,raw){s.papers=unique(raw.papers,goals)},
  objective:s=>s.papers.length?'Take the remaining papers at '+left(s).join(''):'Collect both dispatches · '+goals.join(' + '),
  objectiveTiles:left,actionLabel:()=>'Take papers',
  canSignal:s=>left(s).includes(s.at),
  signal(s){
   s.papers.push(s.at);
   if(s.papers.length===2){s.result='win';return 'Both papers bear the same date'}
   return cell(s.at).name+' secured · cross to '+left(s)[0];
  },
  outcome:s=>s.papers.length===2?'win':null
 };
}

function honey({goals}){
 const bell=9;
 const left=s=>goals.filter(id=>!s.hives.includes(id));
 return {
  init(s){s.hives=[]},
  restore(s,raw){s.hives=unique(raw.hives,goals).slice(0,2)},
  objective:s=>'Rescue any two hives · '+s.hives.length+'/2 · '+(s.turn===bell-1?'Last turn':'before turn '+bell),
  objectiveTiles:left,actionLabel:()=>'Save hive',
  canSignal:s=>s.turn<bell&&left(s).includes(s.at),
  signal(s){
   s.hives.push(s.at);
   if(s.hives.length===2){s.result='win';return 'Two queens safe in their winter boxes'}
   return 'Hive saved · rescue one more before turn '+bell;
  },
  outcome:s=>s.turn>=bell?'loss':s.hives.length===2?'win':null,
  round(s){
   if(s.turn<bell)return;
   s.result='loss';return {title:'Hard frost',text:'The bees have gone quiet.'};
  },
  endNote:s=>s.turn===bell-1?'Last chance to save a hive':'',
  lossWarning:s=>s.hp?'The hives will freeze':''
 };
}

function saltroad({convoy,goal,goals,dist}){
 const stops=[...goals.slice(1),goal],finish=convoy.length-1;
 const passed=i=>stops.filter(id=>convoy.indexOf(id)<=i).length;
 const blocking=(s,id)=>standing(s).some(f=>f.at===id);
 const nearby=s=>dist(s.at,convoy[s.wagon])<=3;
 const ending=s=>s.wagon===finish?'win':null;
 return {
  pursuit:true,
  init(s){s.wagon=0;s.halts=0},
  restore(s,raw){s.wagon=count(raw.wagon,finish);s.halts=passed(s.wagon)},
  objective:s=>'Stay within 3 of cart at '+convoy[s.wagon]+' · '+s.halts+'/3 stops',
  objectiveTiles:s=>[convoy[s.wagon],...stops.slice(s.halts,s.halts+1)],
  actionLabel:()=>'',
  outcome:ending,
  round(s){
   const first=s.wagon,close=nearby(s);
   if(close&&!blocking(s,convoy[first])){
    while(s.wagon<Math.min(first+2,finish)&&!blocking(s,convoy[s.wagon+1]))s.wagon++;
   }
   s.halts=passed(s.wagon);s.result=ending(s);
   const here=convoy[s.wagon];
   return {title:'White Caravan',tiles:convoy.slice(first,s.wagon+1),
    text:s.result?'The last cart is through':!close?'Stay within 3 tiles of '+here:
     s.wagon===first?'Road blocked · clear the patrol':'Wagon at '+here+' · next stop '+stops[s.halts]};
  },
  threat(s,resolve){
   const next=resolve();
   if(next.result||!nearby({...next,wagon:s.wagon}))return null;
   return alert(convoy.slice(s.wagon,s.wagon+3).filter(id=>blocking(next,id)),'Road blocked','Clear the patrol so the caravan can move.');
  },
  endNote:(s,next)=>next.hp?(s.wagon!==next.wagon?'Wagon to '+convoy[next.wagon]:nearby(s)?'Road blocked':'Too far from the wagon'):'',
  warning:(s,next)=>next.hp&&!next.result&&s.wagon===next.wagon?'Wagon will wait':''
 };
}

function gorge({goals}){
 const left=s=>goals.filter(id=>!s.lit.includes(id));
 return {
  pursuit:true,
  init(s){s.lit=[];s.until=0},
  restore(s,raw){
   s.lit=unique(raw.lit,goals);
   if(s.lit.length&&Number.isInteger(raw.until)&&raw.until>s.turn&&raw.until<=s.turn+6)s.until=raw.until;
   else s.lit=[];
  },
  objective:s=>s.lit.length?'Light '+left(s).join('')+' by turn '+(s.until-1):'Light '+goals.join(' + ')+' within 5 turns of each other',
  objectiveTiles:left,actionLabel:()=>'Light signal',
  canSignal:s=>left(s).includes(s.at),
  signal(s){
   s.lit.push(s.at);
   if(s.lit.length===2){s.result='win';return 'Both fires answer across the gorge'}
   s.until=s.turn+6;
   return 'Light '+left(s)[0]+' by turn '+(s.until-1);
  },
  outcome:s=>s.lit.length===2?'win':null,
  round(s){
   if(!s.until||s.turn<s.until)return;
   const tiles=s.lit;s.lit=[];s.until=0;
   return {title:'Cold ashes',tiles,text:'The first signal has gone out · relight either fire'};
  },
  warning:(s,next)=>s.lit.length&&!next.lit.length?'First fire will go out':''
 };
}

const scenarios={scales,furrow,orchard:b=>keyholder(b,'mire','palace seal','Take seal'),
 weir,mill,letter,rope:b=>keyholder(b,'extra','pay record','Take record'),honey,saltroad,gorge};
const victories={
 scales:'The grain stores are safe',furrow:'The sixth crop is confirmed',orchard:'Royal seal recovered',
 weir:'North sluice closed',mill:'The mill has fallen silent',letter:'Both dispatches recovered',
 rope:'Pay record secured',honey:'Two hives rescued',saltroad:'The caravan is through',gorge:'Both signals are burning'
};
const cache=new Map();
export function winterRules(id){
 if(!cache.has(id)){
  const board=winterBoard(id);
  const mission={...patrol(board),...scenarios[id](board)};
  const api=createRules(board,mission);
  api.objective=s=>s.result==='win'?victories[id]:mission.objective(s);
  api.objectiveTiles=s=>s.result?[]:mission.objectiveTiles(s);
  api.threat=s=>s.result?null:mission.threat?.(s,()=>api.issue(s,'end').state)??null;
  cache.set(id,Object.freeze(api));
 }
 return cache.get(id);
}
