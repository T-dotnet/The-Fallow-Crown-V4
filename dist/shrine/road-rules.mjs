// The roads use Glassfen's legal orders and event frames. Each mission owns
// only its patrol, objectives, and changes at the end of a round.
import {createRules} from './rules.mjs';
import {roadBoard} from './road-board.mjs';

const patrols={
 ford:[['Toll Captain',15],['Alder Scout',9],['Briar Hound',14]],
 ferry:[['Jetty Guard',12],['Signal Archer',8],['Ferry Hound',13]],
 archive:[['Salt Bailiff',13],['Vault Keeper',9],['Ivory Boar',14]],
 kiln:[['Kiln Marshal',15],['Glaze Archer',9],['Cinderback',16]],
 gate:[['Sluice Captain',16],['Wall Archer',10],['Iron Tusk',18]]
};

function patrol(board){
 const tactics=[
  board.id==='ford'?'Crosses the shallows with a spear. Cast lightning while he is in the water.':
   'Advances two tiles with a spear. Can wade on a flooded crossing. Parry stops the thrust.',
  'Fires venom arrows. Higher ground extends her range. Steam blocks the shot.',
  'Charges up to three tiles. Avoids water and takes five damage from fire.'
 ];
 return patrols[board.id].map(([name,hp],i)=>{
  const id=['mire','extra','thorn'][i];
  return {id,name,hp,at:board.spawns[id],tactic:tactics[i]};
 });
}

const standing=s=>s.foes.filter(f=>f.hp>0);
function ford(){
 return {
  // The patrol presses the attack even across the river. Fog and shelter
  // still break visual contact. Only the captain wades into the shallows.
  pursuit:true,wade:true,
  objective:s=>'Defeat the Crown patrol · '+standing(s).length+' remaining',
  objectiveTiles:s=>standing(s).map(f=>f.at),
  actionLabel:()=>'',
  outcome:s=>standing(s).length?null:'win',
  after(s,e){
   if(standing(s).length)return;
   s.result='win';e.text+=' · Sealed orders recovered';
  }
 };
}

function ferry({goal}){
 const bell=9;
 return {
  objective:s=>'Light the lantern at '+goal+' before turn '+bell+(s.turn===bell-1?' · Last turn':''),
  objectiveTiles:()=>[goal],
  actionLabel:()=>'Light lantern',
  canSignal:s=>s.at===goal&&s.turn<bell,
  signal(s){s.result='win';return 'Third lantern lit · the boats are coming'},
  outcome:(s,saved)=>s.turn>=bell?'loss':saved.result==='win'&&s.at===goal&&s.acted?'win':null,
  round(s){
   if(s.turn<bell)return;
   s.result='loss';
   return {title:'Ninth bell',text:'The jetty is underwater. The boats cannot reach the shore.'};
  },
  endNote(s,next){
   if(s.turn!==bell-1||!next.hp)return '';
   if(s.acted)return 'No action left to light the lantern';
   if(s.at===goal)return 'Light the lantern before ending the turn';
   if(s.moved)return 'The lantern at '+goal+' is out of reach';
   return 'Reach '+goal+' and light the lantern this turn';
  },
  lossWarning:s=>s.hp?'The ninth bell ends the rescue':''
 };
}

function archive({home,goal}){
 return {
  init(s){s.ledger=false},
  restore(s,saved){s.ledger=saved.ledger===true},
  objective:s=>s.ledger?'Return the ledger to the entrance at '+home:'Take the flood ledger from '+goal,
  objectiveTiles:s=>[s.ledger?home:goal],
  actionLabel:s=>s.ledger?'':'Take ledger',
  canSignal:s=>!s.ledger&&s.at===goal,
  signal(s){s.ledger=true;return 'Ledger secured · return to '+home},
  outcome:s=>s.ledger&&s.at===home?'win':null,
  after(s,e){
   if(!s.ledger||s.at!==home)return;
   s.result='win';e.text='The ledger is safe with Sera';
  }
 };
}

function kiln({goals}){
 // Each live seal feeds a lower vent and a vent on the high walk. Frost
 // smothers a vent, rain quenches both sides, and breaking a seal cuts its fuel.
 const vents=[['C5','E3'],['I5','G3']];
 const remaining=s=>goals.filter(id=>!s.seals.includes(id));
 function flare(s,row){
  const lit=[];
  for(const [i,seal] of goals.entries()){
   const at=vents[i][row];
   if(s.seals.includes(seal)||s.ice[at]||s.steam[at])continue;
   s.fire[at]=s.turn+2;lit.push(at);
  }
  return lit;
 }
 return {
  init(s){s.seals=[];flare(s,0)},
  restore(s,saved){
   s.seals=Array.isArray(saved.seals)?[...new Set(saved.seals.filter(id=>goals.includes(id)))]:[];
  },
  objective:s=>s.seals.length===2?'Both seals broken':s.seals.length?'Break the last fire seal at '+remaining(s)[0]:'Break the fire seals at '+goals.join(' and '),
  objectiveTiles:remaining,
  actionLabel:()=>'Break seal',
  canSignal:s=>remaining(s).includes(s.at),
  signal(s){
   s.seals.push(s.at);
   for(const at of vents[goals.indexOf(s.at)])if(s.fire[at]){
    delete s.fire[at];s.steam[at]=s.turn+1;
   }
   if(s.seals.length===2){s.result='win';return 'Both fire seals broken'}
   return 'Seal broken · reach '+remaining(s)[0];
  },
  outcome:s=>s.seals.length===2?'win':null,
  round(s,sky){
   if(sky.weather!=='Clear'||sky.remaining%2===0)return;
   const lit=flare(s,sky.remaining===3?1:0);
   if(lit.length)return {title:'Kiln flare',text:'Fire on '+lit.join(' and ')+' · quench with Frost',tiles:lit};
  }
 };
}

function gate({goal}){
 return {
  pursuit:true,
  init(s){s.held=0},
  restore(s,saved){s.held=s.at===goal&&[1,2].includes(saved.held)?saved.held:0},
  objective:s=>'End two turns in a row on '+goal+' · '+s.held+'/2',
  objectiveTiles:()=>[goal],
  actionLabel:()=>'',
  outcome:s=>s.held===2?'win':null,
  after(s,e){
   if(!s.held||s.at===goal)return;
   s.held=0;e.text+=' · The wheel unwinds';
  },
  round(s){
   if(s.at!==goal)return;
   s.held++;
   if(s.held===2)s.result='win';
   return {title:'High sluice',text:s.held===2?'Wheel released · the steps are clear':'One turn of the wheel · hold '+goal+' once more'};
  },
  endNote:(s,next)=>next.hp&&s.at===goal?(s.held?'Release the sluice':'Hold the wheel · 1/2'):''
 };
}

const scenarios={ford,ferry,archive,kiln,gate};
const cache=new Map();
export function roadRules(id){
 if(!cache.has(id)){
  const board=roadBoard(id);
  const mission={...scenarios[id](board),enemies:patrol(board)};
  cache.set(id,Object.freeze(createRules(board,mission)));
 }
 return cache.get(id);
}
