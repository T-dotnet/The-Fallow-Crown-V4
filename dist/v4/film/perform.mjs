// Version 4a cut scenes act their lines: one director for a film's cast,
// keeping time with the recording. The shared players ask only on V4 pages.
// Faces are left as they are painted.
import {createDirector} from './acting.mjs';
import {clipKey} from './lines.mjs';

export {clipKey};
// cast: [{name,actor}] · anchors: speakers without a rig, name to point
export function perform({cast,anchors={},shots,voice}){
 return createDirector({anchors,shots,voice,cast:cast.filter(c=>c.actor)});
}
