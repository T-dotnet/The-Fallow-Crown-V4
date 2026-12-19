// A campaign save can travel between stages. Each page has one immutable
// coordinate system, shared by the picker, renderer and combat director.
import * as fen from './glassfen-board.mjs';
import * as nave from './basilica-board.mjs';
export const bell=typeof location!=='undefined'&&new URLSearchParams(location.search).get('battle')==='bell';
const board=bell?nave:fen;
export const {field,cell,point,near,aim,dist,coords,home,plan,positions}=board;
export const goal=bell?nave.seats.heart:fen.goal;
export const types=bell?nave.names:fen.types;
export const {oldIds,stairs,stair,causeway}=fen;
export const elevation=(a,b)=>cell(a).level-cell(b).level;
