// Glassfen retains its original patrol, rune, timber spans and beacon.
import * as board from './board.mjs';
import {crossingRules} from '../acts/crossing.mjs';
export const {turns,start,targets,options,wet,path,apply,preview,hint,objective,danger,spiritForecast}=crossingRules(board);
