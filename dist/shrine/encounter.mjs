import {bell} from './board.mjs';
import * as glassfen from './rules.mjs';
const selected=bell?await import('./boss-rules.mjs'):glassfen;
export const {start,restore,configure,weather,targets,preview,issue,risk,wet,foeAt,cover,describe,reach}=selected;
export const threat=selected.threat||(()=>null);
export const sealed=selected.sealed||(()=>false);
