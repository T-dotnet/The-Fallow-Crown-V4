// The portable demo has only one entry. Resolve its board synchronously,
// using exactly the modules selected by V2's page router for Glassfen V3.
import * as survey from '../../v2/glassfen/board.mjs';
import * as resolver from '../../v2/glassfen/rules.mjs';
import {initiative} from '../../v2/acts/initiative.mjs';

export const board=survey,rules=initiative(resolver);
export const {cell,cells,point,aim,bells,bridges}=board;
export const {options,targets,danger,path,hint,objective,preview,wet}=rules;
export const iconEdition=true,journey=false,glassfen=true,campaign=false,varda=false,lantern=false;
export const chapters=[],chapter=undefined,mapId='glassfen',titleOfBattle='Glassfen';
export const contextActions=['beacon','channel','repair'];
export const focusHeight=id=>id==='knight'?2.04:id==='thorn'?1.31:id==='mire'?1.86:1.55;
