import {campaignBookmarks} from '../../varda/bookmark.mjs';
import {snapshot,describe} from './records.mjs';

export function titleBookmarks(prior=describe(snapshot())){
 const points=campaignBookmarks('2');
 // Older visits to an empty early battlefield could mark it as newer
 // than both later books. Only an actual autosave can own Continue.
 if(!prior&&!points.latest){
  const {varda,lantern}=points;
  points.latest=lantern?.updated>(varda?.updated||0)?lantern:varda?.href?varda:null;
 }
 return points;
}

// Continue, the Company shortcut and bookmarks without a referring act
// all consult the same autosave. Explicit chapter links keep their own act.
export function titleDestinations(){
 const prior=describe(snapshot()),points=titleBookmarks(prior);
 const {varda,lantern,latest}=points;
 // The last victory of Act II leads to Varda before its first autosave.
 const arrival=prior?.complete&&!varda?.href&&!latest;
 const selected=latest?.chapter||(arrival?'feast':prior?.dest.id);
 const route=latest&&latest===lantern?'lantern':arrival||latest?'varda':'jobs';
 const query=new URLSearchParams({battle:selected||'glassfen'});
 if(route!=='jobs'){query.set('v','3');query.set('screen','jobs')}
 return {...points,prior,arrival,selected,company:'/v4/'+route+'/?'+query};
}
