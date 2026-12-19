import {distance} from './foreshore-orders-grid.mjs';

export const unit=(s,id)=>s.units.find(u=>u.id===id);
export const present=u=>u.hp>0&&!u.safe;
export const foe=u=>present(u)&&u.side==='enemy'&&!u.yielded;
export const firstName=u=>u.side==='hero'?u.name.split(' ')[0]:u.name;
const missing=(s,ids)=>ids.filter(id=>!s.done.includes(id));
const rescued=s=>s.units.filter(u=>u.safe).length;

export function start(board){
 const battle=board.charge?'bridge':board.frost?'quarry':'granary';
 const units=[];
 function add(id,name,side,hp,at=board.spawn[id]){
  units.push({id,name,side,at,hp,max:hp,moved:false,acted:false,guard:false});
 }
 add('mara','Mara','hero',30);
 add('archer','Ivo Ash','hero',19);
 add('mage','Sela Rill','hero',17);
 add('mire','Pikeman','enemy',11);
 add('extra','Toll archer','enemy',9);
 if(battle==='bridge'){
  add('boss','Veyra','enemy',23);
  board.evacuees.forEach((at,i)=>add('patient'+(i+1),'Patient '+(i+1),'civilian',9,at));
 }
 if(battle==='granary')add('boss','Dask','enemy',27);
 return {battle,units,turn:1,limit:battle==='granary'?8:7,active:'mara',done:[],
  result:'',bearer:'',mark:'',undo:null};
}

export function goal(board,s){
 if(s.result)return s.outcome;
 const open=missing(s,board.controls),time=' · '+s.turn+'/'+s.limit;
 if(s.battle==='bridge'){
  const task=open.length?'Turn '+open.join(' and '):'Escort both patients';
  return task+' · '+rescued(s)+'/2 at '+board.exit+time;
 }
 if(s.battle==='quarry'){
  const task=s.bearer?firstName(unit(s,s.bearer))+' must ring at '+open[0]:'Splice at '+open[0]+', then ring at '+open[1];
  return task+' · Stroke '+s.turn+'/7';
 }
 const loads=missing(s,board.supplies);
 if(loads.length)return 'Load seed at '+loads.join(' and ')+' · '+(3-open.length)+'/3 locks'+time;
 if(!unit(s,'boss').yielded)return 'Disarm Dask at '+board.spawn.boss+' · Locks '+open.join(' ')+time;
 return 'Open '+open.join(' · ')+time;
}

// The team can work the first two locks while the boats are loading. Dask
// carries the last key. The player chooses which lock to leave until last.
export function fixtures(board,s,u){
 const open=missing(s,board.controls);
 if(s.battle==='bridge')return {label:'Turn key',tiles:open,
  note:'Each key blocks one lane of the charge.'};
 if(s.battle==='quarry'){
  if(!s.bearer)return {label:'Splice',tiles:[open[0]],note:'Carry the wire back to '+open[1]+' with the same hero.'};
  const bearer=firstName(unit(s,s.bearer));
  return {label:'Ring',tiles:[open[0]],note:'Signal Petar to strike the shield.',
   reason:u.id===s.bearer?'':bearer+' carries the wire to '+open[0]+'.'};
 }
 const loads=missing(s,board.supplies);
 const locked=open.length===1&&(loads.length||!unit(s,'boss').yielded);
 const tiles=locked?loads:[...loads,...open];
 const nearLoad=loads.some(at=>distance(at,u.at)<=1);
 const label=nearLoad?'Load seed':loads.length&&!tiles.some(at=>distance(at,u.at)<=1)?'Use':'Open lock';
 const atLast=locked&&distance(open[0],u.at)<=1;
 return {label,tiles,note:nearLoad?'Send the ferry away with seed corn.':'Each lock drains part of the low road.',
  reason:atLast?(loads.length?'Load both seed ferries first.':'Disarm Dask to take the last key.'):''};
}

export function complete(board,s){
 if(s.battle==='bridge')return s.done.length===2&&rescued(s)===2?'Both patients reach the chapel. Veyra yields.':'';
 if(s.battle==='quarry')return s.done.length===2?'Petar strikes the shield. The wheel stops.':'';
 return s.done.length===5?'The seed is safe. The river takes its bed.':'';
}

export function defeat(s){
 if(!unit(s,'mara').hp)return 'Mara fell defending the crossing.';
 if(s.bearer&&!unit(s,s.bearer).hp)return 'The wire bearer fell before the answer.';
 if(s.units.some(u=>u.side==='civilian'&&!u.hp))return 'A patient fell on the hospital road.';
 return '';
}
export const deadline={
 bridge:'The hospital road is under water.',
 quarry:'The seventh tooth falls. The ward is silent.',
 granary:'The river overtops the granary dam.'
};

export function warning(board,s){
 const boss=unit(s,'boss');
 const quiet=note=>({name:'All clear',tiles:[],note,damage:0});
 if(s.result)return quiet(s.outcome);
 if(boss?.yielded)return quiet(boss.name+' has yielded.');
 const attack=(name,tiles,damage,note)=>({
  name,tiles:[...tiles],damage:damage-(boss?.pinned?4:0),note:boss?.pinned?'Pinned · '+note:note
 });
 if(s.battle==='bridge'){
  // The left and right winches catch the corresponding pair of reins.
  const tiles=board.charge.filter(id=>!s.done.includes(board.controls[id[0]==='H'?0:1]));
  if(!tiles.length)return quiet('The chains hold Veyra. Protect the patients.');
  return attack('Royal charge',tiles,10,'Turn a key to close a lane.');
 }
 if(s.battle==='quarry'){
  if(s.turn%2===0)return attack('Ice shock',board.frost,10,'Leave the ice or guard.');
  return attack('Stone palm',board.swing,9,'Clear the two marked crossings.');
 }
 if(s.turn%2===0){
  // The order is sealed before the player moves. Dask cannot retarget it.
  const tiles=board.cells.filter(c=>distance(c.id,s.mark)<=1).map(c=>c.id);
  return attack('Sealed order',tiles,11,'Move clear of '+s.mark+' and its neighbours.');
 }
 const tiles=board.flooded.filter(id=>{
  const lock=board.controls[id[0]>='K'?0:id[0]>='H'?1:2];
  return !s.done.includes(lock);
 });
 return attack('Wheat surge',tiles,9,'Open a lock to drain its reach.');
}
