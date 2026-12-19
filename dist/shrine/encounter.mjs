import {bell,road,goal,thresher,winter} from './board.mjs';
import * as glassfen from './rules.mjs';
const selected=thresher?await import('./thresher-rules.mjs'):
 winter?(await import('./winter-rules.mjs')).winterRules(road.id):
 bell?await import('./boss-rules.mjs'):road?(await import('./road-rules.mjs')).roadRules(road.id):glassfen;
export const {start,restore,configure,weather,targets,preview,issue,risk,wet,foeAt,cover,describe,reach}=selected;
export const threat=selected.threat||(()=>null);
export const sealed=selected.sealed||(()=>false);
export const objective=selected.objective||(()=>null);
export const objectiveTiles=selected.objectiveTiles||(()=>bell?[]:[goal]);
export const actionLabel=selected.actionLabel||(()=>'Light beacon');
