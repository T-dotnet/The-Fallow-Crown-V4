import {riverSky} from './river.mjs';
import {temper} from './temper.mjs';
import {workshop} from './workshop.mjs';
import {ford,ferry,archive} from './toll.mjs';
import {kiln,gate,bell} from './heights.mjs';
import {scales,furrow,orchard} from './market.mjs';
import {weir,mill} from './channel.mjs';
import {letter,rope,thresh} from './palace.mjs';
import {honey,saltroad,gorge} from './contracts.mjs';

const encounters={ford,ferry,archive,kiln,gate,bell,scales,furrow,orchard,weir,mill,letter,rope,thresh,honey,saltroad,gorge};
export function buildValley(art,board,court){
 const stage=workshop(art,board,court);
 temper(art,board.id);
 encounters[board.id](stage);
 const horizon=riverSky(art,board);
 return {pieces:stage.pieces,tick(time,view,reduce,state){
  stage.tick(time,view,reduce,state);
  return horizon(view);
 }};
}
