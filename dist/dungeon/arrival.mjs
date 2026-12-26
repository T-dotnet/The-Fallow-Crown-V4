import {painting,step} from '../shrine/arrival-frame.mjs';
import {unlocked} from '../trials/record.mjs';
import {active,hall,openRun,singleFloor} from './run.mjs';

// The numbered floors are open to everyone. Only the continuing descent
// needs an unlocked, active run. A landing with a gift stays on the stairs.
export function destination(q,run){
 const capture=q.has('capture'),siege=q.has('siege')||q.has('diorama'),choosing=q.has('sieges');
 const single=capture||siege||choosing?0:singleFloor(q.get('floor'));
 const battle=capture||siege||single||q.get('screen')==='battle'&&unlocked()&&active(run)&&run.stage!=='boon';
 return {capture,siege,choosing,single,battle};
}

// Keep the subject above the inscription on wide displays and inside the
// narrow centre strip on phones. The board supplies the canonical place
// (including the old bare ?siege bookmark) and the generated floor title.
const floors=[
 [53,35],[83,43],[66,25],[69,38],[65,26],
 [74,35],[72,28],[62,15],[65,33],[69,14],
 [72,18],[64,18],[67,22],[67,22],[62,16]
];
const sieges={gate:[67,34],abbey:[89,27],falls:[64,30],keep:[65,33],
 swamp:[66,35],forest:[64,33],desert:[65,34],ship:[66,36],bloom:[74,39]};
export function begin(load,q){
 const {choosing,battle}=destination(q,openRun().run);
 let title='Dungeon Mode',over='The Fallow Crown',name='stairs',focus=[72,35],castle=false;
 if(choosing){
  title='Castle Siege';name='sieges';focus=[78,25];castle=true;
 }else if(battle){
  const {chapter,dungeon}=hall(q);
  title=chapter.title;
  castle=!!(dungeon.siege||dungeon.diorama);
  name=castle?dungeon.place||dungeon.diorama:'floor-'+dungeon.floor;
  focus=castle?sieges[name]:floors[dungeon.floor-1];
  over=castle?chapter.subtitle:'Floor '+dungeon.floor+' <b>✦</b> '+chapter.subtitle;
 }
 const [x,y]=focus;
 delete load.dataset.curtain;
 load.querySelector('small').innerHTML=over;
 load.querySelector('h1').textContent=title;
 step(load,'entry');
 const dir=castle?'../siege/arrivals/':'./arrivals/';
 painting(load,{image:new URL(dir+name+'.webp',import.meta.url).href,crop:x+'% '+y+'%'});
}
