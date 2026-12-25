// The dungeon as the chapter list shows it: fifteen floors that can each be
// opened alone, in halls that keep their names. A full run builds its own.
import {dungeonBoard} from './generator.mjs';
import {bosses,lastFloor,themes,themeOf} from './bestiary.mjs';
import {listed,heldFloor,openRun,active} from './run.mjs';
import {dungeonPath,trials,unlocked} from '../trials/record.mjs';

const halls={crypt:'/dungeon/halls/crypt.webp',foundry:'/dungeon/halls/foundry.webp',court:'/dungeon/halls/court.webp',
 othrak:'/dungeon/halls/othrak.webp',cindermane:'/dungeon/halls/cindermane.webp',hollow:'/dungeon/halls/hollow.webp'};
const kinds={rout:'Battle',sigils:'Sigil puzzle',braziers:'Brazier puzzle',plates:'Plate puzzle',vault:'Locked vault'};
export const requirement='Locked. Win The Crown Dam, the last battle of Act V, to open the dungeon.';
export const list=Array.from({length:lastFloor},(_,i)=>{
 const floor=i+1,{chapter,dungeon}=dungeonBoard(listed,floor),lord=bosses[floor],theme=themeOf(floor);
 return {id:'floor-'+floor,floor,dungeon:true,title:chapter.title,goal:chapter.goal,location:theme.name,boss:!!lord,opening:[],
  kind:lord?floor===lastFloor?'Mega boss':'Boss':kinds[dungeon.task],
  mapArt:halls[lord?lord.id:theme.id],crop:'object-position:50% 38%',position:'50% 38%',
  print:'/dungeon/portraits/'+(lord?'floor-'+floor:dungeon.foes[0].body)+'.webp'};
});
export const book={label:'Dungeon',title:'Under the River',summary:themes.map(t=>t.name).join(', ')+'.',list};
export function shelf(){
 const {run}=openRun(),held=heldFloor()?.floor;
 return {open:unlocked(),won:trials().floors.map(n=>'floor-'+n),pending:c=>c.floor===held,
  run:active(run)?'Resume run · Floor '+(run.floor+Number(run.stage==='boon')):'Full run',
  launch:c=>dungeonPath()+'?floor='+c.floor,all:dungeonPath()};
}
