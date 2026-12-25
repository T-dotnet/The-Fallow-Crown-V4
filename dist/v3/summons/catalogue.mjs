// A read-only folio. No profile, deployment, inventory or save adapter.
import {heroicCalls,heroicSet} from '../heroic/rewards.mjs';
import {editionName,illustratedRoot,isV4} from '../routes.mjs';
import {echoes,previous} from '../../lantern/honours.mjs';
import {byId} from '../../lantern/story.mjs';

const early={
 bell:['I','The Drowned Bell'],thresh:['II','The Gilded Thresher'],
 glass:['III','The Winter Garden'],lastkey:['III','The Last Key']
};

// Short marginalia for the illuminated portraits.
const leaves={
 vesna:['Break the three seals and defeat the Bell.',
  'Even through a wall of bronze, Mara knows her mother’s voice. With every word Vesna speaks, the bell strikes.'],
 harvest:['Defeat the Thresher at the granary.',
  'A single turn of the wheel once fed a valley. Now the gilded teeth turn at Mara’s call.'],
 deluge:['Clear the glasshouses in the Winter Garden.',
  'Rain gathers on the porcelain leaves of the royal fountain. Under its crown, every cup fills at once.'],
 veyrahour:['Defeat Veyra in The Last Key.',
  'For one beat, the hands of the palace clock obey Veyra. Far below, the tide keeps its own time.'],
 summon:['Defeat the phoenix at Lantern Gate.',
  'Tovin saw the firebird burn to ash when he was a boy. She stayed dead just long enough for an egg to crack.'],
 bastion:['Break both shields and reduce Dask to 88 HP.',
  'The shields that held the bridge have turned. Tonight their bronze faces look out over the company.'],
 harbour:['Pursue Dask and reduce him to 39 HP.',
  'Thirty sacks in a row, the dry ones on top. Tovin knows just how much a boat can carry.'],
 river:['Release both keystones and make Dask yield.',
  'Below the granary, the women from the winter scales take hammers to the foundations. The river finds its bed.'],
 kamen:['Defeat Kamen in the Heroic quarry.',
  'At dusk the miners leave a light in the deepest gallery. When the king closes his fist, a thousand lamps shine through his fingers.'],
 iney:['Defeat Iney on the Heroic Rimeway.',
  'Every spring the hart sheds his cathedral. The children gather the smallest spires and keep them in cups until the ice melts.'],
 volnya:['Defeat Volnya at the Heroic Stormlift.',
  'On the first night of thunder the keeper strikes the hoist bell once. A blue flame runs along the cable to answer him.'],
 hunger:['Defeat the Gilded Hunger in the Heroic Crown Dam.',
  'Oran Dask swallowed a single grain. A field of gold grew from his shoulders, and all along the dam the millstones turned in their sleep.']
};

export const catalogue=Object.freeze([...[...echoes,...heroicCalls].map(item=>{
 const {id,order}=item,prior=previous.includes(item),chapter=byId(id);
 const [act,source]=early[id]??[chapter.act===4?'IV':'V',chapter.title];
 const [unlock,story]=leaves[order];
 return Object.freeze({...item,act,source,unlock,story,ap:prior?2:3,focus:prior?3:2,kind:item.heroic?'Heroic summon':'Company summon'});
}),Object.freeze({
 id:'guard',order:'oath',label:'Ferryman’s Oath',act:'I',source:'Tovin Reed',kind:'Companion art',
 unlock:'Hire Tovin at the tavern and bring him into battle.',
 story:'Tovin cut his shield from the hull of his first boat. On the back you can still read her name.',
 effect:'Ward Tovin or an ally within 3 tiles against the next hit.',ap:2,focus:1,
 note:'Costs 2 Focus in Acts I–III and 1 Focus in Acts IV–V.'
})]);

export function indexOfOrder(hash){
 const order=hash.replace(/^#/,'').toLowerCase();
 return Math.max(0,catalogue.findIndex(item=>item.order===order));
}

export function returnLink(search){
 const query=new URLSearchParams(search);
 if(query.get('back')==='diary'){
  const suffix=query.get('edition')==='complete'?'?edition=complete':'';
  return {href:illustratedRoot()+'diary/'+suffix,label:'Diary'};
 }
 if(query.get('back')==='relics'){
  const battle=byId(query.get('from')||query.get('battle'))?.id||'quarry';
  const id=heroicSet(query.get('reward'))?.id;
  const panel=query.get('panel')==='heroic'?'&panel=heroic'+(id?'&reward='+id:''):'';
  return {href:illustratedRoot()+'lantern/?v=3&screen=relics&battle='+battle+panel,label:'Relics'};
 }
 return {href:illustratedRoot()+'menu/',label:isV4()?editionName()+' menu':'V3 menu'};
}

export function returnInHistory(url,referrer,length){
 if(url.searchParams.get('back')!=='relics'||!referrer||length<2)return false;
 try{
  const origin=new URL(referrer);
  return origin.origin===url.origin&&origin.pathname===illustratedRoot()+'lantern/';
 }catch{return false}
}
