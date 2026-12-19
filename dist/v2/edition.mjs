// Every V2 page chooses one immutable board as it loads. A fight always uses
// the same cells for input, rendered geometry, abilities, and turn forecasts.
export const glassfen=typeof document!=='undefined'&&document.documentElement?.dataset?.encounter==='glassfen';
const [board,orders]=await Promise.all(glassfen?
 [import('./glassfen/board.mjs'),import('./glassfen/rules.mjs')]:
 [import('./board.mjs'),import('./rules.mjs')]);
export const {cell,cells,point,aim,bells,bridges}=board;
export const {options,targets,danger,path,hint,objective,preview,wet}=orders;
export const rules=orders;
export const contextActions=glassfen?['beacon','channel','repair']:['ring','repair'];
export const titleOfBattle=glassfen?'Glassfen':'The Sunken Choir';
export const focusHeight=id=>id==='knight'?2.04:id==='thorn'?1.31:id==='mire'?1.86:1.55;
