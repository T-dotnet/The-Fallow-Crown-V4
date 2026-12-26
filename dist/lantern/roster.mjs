import {normalize} from './gems-core.mjs';
import {limits,byId} from './story.mjs';
import {fieldKit} from './economy.mjs';
import {prepare} from './callings.mjs';
import {bySeat,companion} from './companions.mjs';
import {lordParts,lordTrial} from '../v3/heroic/rules.mjs';

// The position of each workshop enemy, role and motion rig use the same key.
export const residents={
 kiln:[
  ['mire','Mason foreman',23,8,2,3,'Hammer','His hammer can catch two people in a line. Approach from different sides.'],
  ['extra','Kiln glass',17,7,5,2,'Prism','The lens draws a beam across the kiln floor. Storm cracks its casing.'],
  ['thorn','Ash wolf',18,6,1,5,'Bite','The wolf hunts the wounded. Keep a healer near the apprentices.']
 ],
 mooring:[
  ['mire','Wharf bailiff',24,8,2,3,'Hook','His hook can pull you away from a cart. Guard to hold your ground.'],
  ['extra','Wind kite',17,7,5,3,'Sky lance','Its forked lance also strikes beside its target. Leave a gap between the carts.'],
  ['thorn','Water eel',19,7,2,4,'Arc','An arc can jump between nearby heroes. Earth blunts the storm.']
 ],
 quarry:[
  ['mire','Chalk mason',25,9,2,3,'Hammer','A hammer strike runs through a second square. Move off the fault before it lands.'],
  ['extra','Lens of salt',19,7,6,0,'Prism','A suspended crystal refracts a beam down the terraces. Attack with storm to shatter it.'],
  ['thorn','Geode aurochs',33,11,4,4,'Gore','Lowers its horns and charges a marked lane. Step aside or brace with Guard.']
 ],
 rimeway:[
  ['mire','Harpooner',23,8,4,3,'Hook','Drags unguarded fighters a step towards its spear.'],
  ['extra','Glacier crane',18,8,6,3,'Hail','Sends a fan of ice across an entire bank. A fire gem cracks its frozen plumage.'],
  ['thorn','Hoarfrost wolf',26,10,2,5,'Bite','Jumps for the most badly wounded hero. Do not leave an injured ally alone.']
 ],
 stormlift:[
  ['mire','Copper coil',21,8,6,0,'Discharge','Fires through the cable walks. Stay off the copper when the current runs.'],
  ['extra','Knight of kites',28,10,3,3,'Sky lance','A forked lance strikes the flanks of its target. Earth counters storm.'],
  ['thorn','Voltaic eel',24,8,5,4,'Arc','Strikes a second hero if the two stand close together.']
 ]
};
export const nests=['sun','crescent','star'],arms=['left','right'];
export const birdParts=['boss',...arms];
export const squad=s=>s.units.filter(u=>u.side==='hero'&&u.hp>0&&!u.swallowed);
export const unit=(s,id)=>s.units.find(u=>u.id===id);
export const standing=(s,at)=>s.units.find(u=>u.hp>0&&!u.swallowed&&u.at===at&&!(s.airborne&&birdParts.includes(u.id)));
export const final=id=>Object.hasOwn(limits,id);
import {cast as dungeonCast,limitOf} from '../dungeon/rules.mjs';
import {bonuses} from '../v4/company/traits.mjs';
export function encounter(board,profile={}){
 const {gems={},cleared=[],pursuit={}}=profile;
 const id=board.id,late=!board.heroic&&final(id),bird=id==='firebird';
 const fits=normalize(gems,cleared),units=[];
 function add([key,name,max,power,range,move,weapon,tactic],affinity,extra={}){
  const hero=!affinity,site=board.spawn[extra.seat||key];
  const u={id:key,name,at:site,hp:max,max,power,range,move,technique:weapon,weapon,tactic,affinity,side:hero?'hero':'enemy',
   ap:hero?3:0,maxAP:hero?3:0,focus:hero?3:0,maxFocus:hero?4:0,guard:false,acted:false,moved:false,
   face:hero?Math.PI:board.aim(site,board.home),...extra};
  units.push(u);return u;
 }
 const rescued=late&&id==='daybreak'?Math.max(0,Math.min(2,pursuit.rescued|0)):0;
 const seats=['mara','ivo','sela'];
 const party=seats.map(seat=>bySeat(profile,seat));
 if(board.spawn.guest){
  // A corner for each hero. Honour the campaign lineup, then fill any gaps
  // with guests just for this field, keeping the three existing gem seats.
  seats.push('guest');
  const reserves=['archer','mage','guard'].map(companion).filter(u=>!party.includes(u));
  for(let i=1;i<seats.length;i++)party[i]??=reserves.shift();
 }
 for(const [i,seat] of seats.entries()){
  const hero=party[i];
  if(!hero)continue;
  const {id,name,fullName,hp,power,range,move,technique,description,recruit,role}=hero;
  const member=recruit?{seat,kind:id,recruit,role}:{};
  const u=add([id,recruit?name:fullName,hp+rescued*3,power,range,move,technique,description],null,{...fits[seat],...member});
  if(board.spawn.guest)u.face=board.aim(u.at,board.goal);
  if(id==='mara')prepare(u,profile.training);
 }
 bonuses(profile.training,units);
 if(board.dungeon)dungeonCast(board,add,profile);
 else if(board.heroic)lordParts(board,add);
 else if(bird){
  add(['boss','The Phoenix',84,14,16,0,'Sunfall','Leaves the perch to dive. An intact egg can revive the phoenix.'], 'fire');
  for(const side of arms)add([side,(side==='left'?'West':'East')+' wing',19,9,14,0,'Cinder wind',
   'Gusts push heroes up to two tiles and ignite their path. Break this wing to stop its gust.'],'fire');
  for(const [i,key] of nests.entries()){
   const hatch=[3,4,2][i];
   add([key,['Sun egg','Crescent egg','Star egg'][i],10,0,0,0,'Incubate',
    'Destroy the egg before it hatches. A living egg can kindle a new heart.'],'fire',{hatch,egg:true});
  }
 }else if(late){
  const vault=id==='seedvault',last=id==='daybreak';
  const current=last?39:vault?88:132,affinity=last?'storm':vault?'ice':'earth';
  const body=add(['boss','Oran Dask',132,last?15:11,20,0,last?'The Crown':vault?'Floodgate':'Judgment',
   last?'Open both keystones, then bring Dask to his knees. He must answer for the quarry.':
    vault?'Drive him back to the high dam. Each ferry you rescue adds 3 HP to every hero at dawn.':
    'Both shields must fall. Break the supports to weaken his machinery on the next battlefield.'],affinity);
  body.hp=current;
  for(const [i,key] of arms.entries()){
   const hp=last?23:vault?18:19;
   const part=add([key,(i?'East ':'West ')+(last?'arm':vault?'hoist':'shield'),hp,last?11:8,14,0,
    last?'Reaper':vault?'Winch':'Bastion',
    'Break this side to cancel its attacks. A broken part starts the next encounter at half strength.'],affinity);
   if(id!=='rampart'&&pursuit.broken?.includes(key))part.hp=Math.ceil(hp*.5);
  }
 }else for(const data of residents[id])add(data,byId(id).element);
 return {id,units,round:1,active:'mara',result:null,boss:board.boss,airborne:false,phase:0,eggsUsed:0,
  tide:0,fire:{},ice:{},steam:{},bells:[],broken:[],frozen:[],charged:[],intents:[],timeline:[],undo:null,
  ...fieldKit(units,profile),call:late&&(cleared.includes('firebird')||pursuit.phoenix===true),rescued,evacuated:0,
  ...(id==='kiln'?{buried:[]}:{}),
  ...(board.heroic?{heroic:true}:{}),
  limit:board.dungeon?limitOf(board):board.heroic?lordTrial(id).limit:({kiln:6,mooring:6,quarry:9,rimeway:10,stormlift:9,firebird:14,rampart:8,seedvault:8,daybreak:10})[id]};
}
