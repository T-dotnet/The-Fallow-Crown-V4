// A campaign save can travel between stages. Each page has one immutable
// coordinate system, shared by the picker, renderer and combat director.
import * as fen from './glassfen-board.mjs';
import * as nave from './basilica-board.mjs';
import {roadIds,roadBoard} from './road-board.mjs';
const selected=typeof location!=='undefined'&&new URLSearchParams(location.search).get('battle');
export const bell=selected==='bell';
export const road=roadIds.includes(selected)?roadBoard(selected):null;
export const mapId=bell?'bell':road?.id||'glassfen';
const board=bell?nave:road||fen;
export const {field,cell,point,near,aim,dist,coords,home,plan,positions}=board;
export const goal=bell?nave.seats.heart:board.goal;
export const types=bell?nave.names:board.types;
export const {oldIds,stairs,stair,causeway}=road||fen;
export const elevation=(a,b)=>cell(a).level-cell(b).level;
