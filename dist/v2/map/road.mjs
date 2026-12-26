import {isV5} from '../../v5/film/edition.mjs';
import {route as editionURL,campaign3,isV4} from '../../v3/routes.mjs';
// Resolve a painted route from a read-only V2 snapshot. A chapter started
// through Chapter Select may have its own pin beyond the clouds. It never
// grants an intervening victory or advances the illuminated road.
import {acts,chapters as river,town as reedmarket} from '../../shrine/chronicle.mjs';
import {explored} from '../../shrine/cartography.mjs';
import {winterRoute,contracts,exploredWinter,openWinter} from '../../shrine/winter-story.mjs';
import {winterTown,isWinter} from '../../shrine/winter-index.mjs';
import {normalizeCompany,inProgress} from '../acts/profile.mjs';
import {districtCuts,districts} from './districts.mjs';
import {snapshot} from '../menu/records.mjs';

const all=[...river,...winterRoute,...contracts];
const chapter=id=>all.find(c=>c.id===id);
const battle=id=>editionURL(id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+id);
export const roman=['I','II','III','IV','V','VI','VII','VIII'];

export function mapRoad(search='',memory){
 const params=new URLSearchParams(search),saved=snapshot(memory);
 const cleared=saved.victories,profile=normalizeCompany(saved.profile,cleared);
 const won=id=>cleared.includes(id);
 const requested=chapter(params.get('battle'))?.id;
 const returnId=params.get('back')==='battle'?(chapter(params.get('return'))?.id||requested):undefined;
 const from=chapter(params.get('from'))?.id;
 // Keep an out-of-order practice pin visible even after Undo. An explicit
 // trip from the battlefield still returns directly to that field.
 const deployed=id=>!!saved['orders.'+id]||returnId===id;
 // The third edition paints isolated saved places, as in Acts III–V.
 // A chapter URL alone never lifts the fog or changes campaign progress.
 const third=campaign3();
 const visited=id=>deployed(id)||third&&won(id);
 const pending=id=>returnId===id||inProgress(saved['orders.'+id]);
 const campaign=won('bell')?winterRoute:river;
 const frontier=list=>list.find(c=>!won(c.id))?.id||list.at(-1).id;
 const latest=chapter(saved.last)&&deployed(saved.last)?saved.last:all.find(c=>deployed(c.id))?.id;
 const fallback=from&&won(from)?frontier(campaign):latest||frontier(campaign);
 const chapters=params.get('back')==='chapters';
 const backTo=id=>returnId?battle(returnId):editionURL(chapters?'/v2/acts/#'+(chapter(id)?.id||'glassfen'):'/v2/menu/');
 function address(id){
  const query=new URLSearchParams({battle:id});
  if(returnId){
   query.set('back','battle');
   if(returnId!==id)query.set('return',returnId);
  }
  if(chapters)query.set('back','chapters');
  if(params.has('capture'))query.set('capture','1');
  return editionURL('/v2/map/?'+query);
 }
 function select(id){
  const north=isWinter(id),list=north?winterRoute:river;
  const town=north?winterTown:reedmarket;
  const preview=north&&!won('bell');
  const lit=preview?[]:cleared;
  const sites=(north?exploredWinter:explored)(lit);
  const road=list.filter(c=>sites.includes(c.id)||visited(c.id));
  // Use the continuous painted shoreline up to the last adjacent pin.
  // A save beyond a gap still gets only its own window in the clouds.
  let connected=sites.length-1; // sites includes the town, road does not
  if(third&&isV5()){
   while(connected<road.length&&road[connected]===list[connected])connected++;
  }
  const isolated=third?road.slice(connected).map(c=>c.id):[];
  // Contracts belong to Loafbridge. Only their own selected task or
  // unfinished work appears in the location cycle, never a new landmark.
  const notices=north?contracts.filter(c=>deployed(c.id)||c.id===id&&(won(c.id)||openWinter(c.id,cleared))):[];
  const available=[...road,...notices];
  const c=available.find(entry=>entry.id===id)||road.find(entry=>!won(entry.id))||road.at(-1);
  const number=c.contract?contracts.indexOf(c):list.indexOf(c);
  const busy=pending(c.id),done=won(c.id),locked=preview&&!visited(c.id)&&!(c.contract&&done);
  const primary=busy?{label:'Resume',icon:'play',url:battle(c.id)}:
   locked?{label:'Act I map',icon:'left',url:address(frontier(river))}:
   saved.ending===c.id?{label:'Watch ending',icon:'play',url:editionURL('/v2/scene/?battle='+c.id+'&when=out')}:
   {label:done?'Replay':'Enter battle',icon:done?'replay':'strike',url:editionURL('/v2/scene/?battle='+c.id+'&when=in')};
  // Chapters can point beyond the visible road. Keep the origin for Back,
  // Chapters and village trips, without uncovering the unvisited district.
  const hidden=isV4()&&chapters&&requested===id&&c.id!==id?chapter(id):null;
  const caption=hidden?hidden.title+' is hidden on this map. Play ahead from Chapters.':
   locked&&isV4()?'Defeat the Drowned Bell to open this route, or play ahead from Chapters.':
   locked?'Defeat the Drowned Bell to unlock Act II.':c.brief;
  const location=(c.contract?'Contract ':'Battle ')+roman[number]+' · '+c.location;
  const points=available.map(entry=>entry.id);
  const cycle=step=>points[(points.indexOf(c.id)+step+points.length)%points.length];
  const other=north?river:winterRoute;
  const otherId=other.find(entry=>deployed(entry.id))?.id||(!north&&!won('bell')?'scales':frontier(other));
  return {id:c.id,c,north,list,act:acts[north?1:0],town,road,available,lit,preview,
   ...(hidden?{chapterId:hidden.id}:{}),
   ...(third?{isolated,visibleRoad:connected-1,cuts:districtCuts(isolated),bounds:districts}:{}),
   selected:c.contract?'town':c.id,progress:road.filter(entry=>won(entry.id)).length,
   number,location,caption,primary,busy,done,locked,cycle,otherId};
 }
 const initial=select(requested||fallback);
 const i=initial.list.findIndex(c=>c.id===initial.id);
 const arrived=!!from&&won(from)&&!initial.preview&&i>0&&initial.list[i-1].id===from&&
  !won(initial.id)&&initial.list.slice(0,i).every(c=>won(c.id));
 // A move from one painted plate to another has no shared coordinates.
 const departed=arrived?from:'',reveal=arrived?initial.id:'';
 const crossing=from==='bell'&&won('bell')&&initial.id==='scales';
 return {initial,select,back:backTo(initial.chapterId||initial.id),backTo,chapters,address,returnId,won,pending,deployed,visited,cleared,profile,departed,reveal,crossing};
}
