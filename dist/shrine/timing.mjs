import {rite} from './callings.mjs';
export {cadence} from './frame-cadence.mjs';

// A single expensive frame (typically a new spell shader) shouldn't jump
// straight past the release. Keep a small, bounded catch-up window. A
// consistently slow device must still finish the event on wall-clock time.
export function sampleAction(clip,now){
 const duration=1000*clip.seconds;
 if(clip.start==null)clip.start=now;
 const elapsed=Math.max(0,now-clip.start);
 const delta=Math.max(0,elapsed-(clip.sampled??0));
 clip.sampled=elapsed;
 const prior=clip.progress*duration;
 const remainingLag=clip.lag??0;
 const lag=delta>55?Math.min(64,remainingLag+delta-50):Math.max(0,remainingLag-delta*.16);
 clip.lag=lag;
 clip.progress=Math.min(1,Math.max(prior,elapsed-lag)/duration);
 return clip.progress;
}

// Battle timing is independent of travel. Stretch the whole performance
// so the blow, reaction, camera and audio still share a contact frame.
const slower=new Set(['strike','bash','lightning','frost','ember','charge','spear','arrow',
 'parry','counter','dodge','defeat','lunge','sunburst','tempest','guard','lantern','rally',
 'beacon','renew','slam','incense','toll','judgment']);
export function battleSeconds(e,seconds,{fast,reduce}){
 if(reduce)return .255;
 return seconds*(slower.has(rite(e.kind)?.motion||e.kind)?1.2:1)/(fast?2:1);
}
