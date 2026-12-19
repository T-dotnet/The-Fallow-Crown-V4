// The Seventh Tooth. Each digit is one walkable landing at a particular
// tier. A stair joins each rise in the quarry benches. The wire
// can come back along the masons' trestle or across the frozen millrace.
const levels=[
 // ABCDEFGHIJKLMNOP
   '           6667 ',
   '          556677',
   '         4455666',
   '     44444444555',
   '    3344 44  444',
   '    333  33  333',
   '   2233  33  322',
   '  22222  33   22',
   ' 122222  22   22',
   ' 1222222222   11',
   '  222222211   11',
   '   22221      1 ',
   '      111111111 ',
];
const cells=[],frost=[],swing=[];
for(const [r,line] of levels.entries())for(const [c,level] of [...line].entries()){
 if(level===' ')continue;
 const id=String.fromCharCode(c+65)+(r+1);
 const ice=c>=9&&c<=10&&r>=3&&r<=9;
 const y=1.02+.368*Number(level)+(ice&&r>=4&&r<=8?.038:0);
 cells.push({id,p:[c-8,y,r-5]});
 if(ice)frost.push(id);
 if((r===3&&c>=5&&c<=12)||(r===6&&c<=10))swing.push(id);
}
export const board={
 view:{look:[-.262,.533,.587],span:26.083,yaw:.528,pitch:.761},
 scenic:{look:[-.029,4.929,-.091],span:27.786,yaw:.738,pitch:.319},
 detail:{look:[-4.427,5.151,-4.857],span:14.73,yaw:.58,pitch:.167},
 cells,controls:['L4','C8'],frost,swing,bossFocus:[-4.427,5.151,-4.857],
 spawn:{mara:'E10',archer:'G11',mage:'D11',mire:'H5',extra:'M3'}
};

import {group,smooth} from './forge.mjs';
import {forge} from './foreshore-quarry-craft.mjs';
import {visage,locks,clampIron} from './foreshore-quarry-visage.mjs';
import {section} from './foreshore-quarry-cut.mjs';
import {instruments} from './foreshore-quarry-call.mjs';
import {district} from './foreshore-quarry-district.mjs';
import {spindrift} from './foreshore-quarry-spindrift.mjs';
import {weather} from './foreshore-quarry-weather.mjs';
import {quarryRoads} from './foreshore-quarry-walk.mjs';
import {arms} from './foreshore-quarry-hands.mjs';
import {wings} from './foreshore-quarry-wings.mjs';
import {winder} from './foreshore-quarry-winder.mjs';
import {quarryPaint} from './foreshore-quarry-light.mjs';

export function build(art){
 const paint=quarryPaint(art);
 const giant=group(art.solids,[-5.431,0,-5.75]);
 giant.name='The Seventh Tooth';giant.rotation.y=.76;
 const statue=group(giant);
 const head=group(statue,[-.593,5.108,1.531]);
 head.rotation.set(-.401,1.293,-.519,'YXZ');
 head.scale.setScalar(1.437);
 forge(head,paint,'The uncounted ward · stone',visage);
 forge(head,paint,'The uncounted ward · locks',locks);
 forge(head,paint,'The uncounted ward · clamp',clampIron);
 const wind=winder(statue,paint),feathers=wings(statue,paint),hands=arms(statue,paint);
 const ward=district(giant,paint),sky=weather(art,paint);
 const call=instruments(art,giant,paint);
 const cut=section(board,giant,statue,ward,call);
 const roads=quarryRoads(art.solids,paint,board);
 const water=spindrift(art,paint,board);
 function tick(time,view=board.view,reduce=false,state={}){
  cut(view);
  const u=art.u;
  if(u){
   if(u.climate)u.climate.value=6;
   u.deepTint?.value.set(.01,.19,.24);
   u.shoalTint?.value.set(.04,.64,.59);
   u.horizon?.value.set(.108,.247,.302);
   if(u.night)u.night.value=0;
   if(u.focus)u.focus.value=.021;
  }
  sky(time,reduce,state);call.tick(time,view,reduce,state);
  feathers(time,reduce,state);hands(time,reduce,state);
  // The wheel stops at the answer, but the river keeps rising.
  const strokes=wind(time,reduce,state);
  const flood=state.action==='win'?smooth(.467,1,state.progress||0):state.result==='win'?1:0;
  water(.024*strokes+.161*flood);
 }
 return {tick,paint,roads,ward,call,statue};
}
