// A campaign save can travel between stages. Each page has one immutable
// coordinate system, shared by the picker, renderer and combat director.
import * as fen from './glassfen-board.mjs';
import * as nave from './basilica-board.mjs';
import {roadIds,roadBoard} from './road-board.mjs';
import {isWinter} from './winter-index.mjs';
import {demo} from './edition.mjs';
const selected=!demo&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('battle');
export const thresher=selected==='thresh';
export const winter=isWinter(selected);
export const bell=selected==='bell'||thresher;
export const road=roadIds.includes(selected)?roadBoard(selected):winter&&!bell?(await import('./winter-boards.mjs')).winterBoard(selected):null;
export const mapId=bell?selected:road?.id||'glassfen';
const board=thresher?await import('./thresher-board.mjs'):bell?nave:road||fen;
export const {field,cell,point,near,aim,dist,coords,home,plan,positions}=board;
export const goal=bell?board.seats.heart:board.goal;
export const types=bell?board.names:board.types;
export const {oldIds,stairs,stair,causeway}=road||fen;
export const elevation=(a,b)=>cell(a).level-cell(b).level;
