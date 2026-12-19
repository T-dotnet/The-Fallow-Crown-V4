// The camera travels on the surveyed board. Every blocking mark is a
// walkable step, so shots stay aligned with the stairs and spillways.
import {campaignArt} from '../shrine/campaign-art.mjs';
import {takes} from './film-timing.mjs';

const actors={
 Mara:'mara',Ivo:'archer',Tovin:'guard',Ana:'healer',Sela:'mage',Marko:'marshal',
 Lida:'torch',Sera:'scribe',Sima:'baker',Councillor:'council',Surveyor:'surveyor',Veyra:'veyra'
};
// Two separate arrangements leave space for the people arriving after a
// victory. At the hospice the royal messenger has to walk into the group.
const scenes={
 feast:{
  titles:['The Price of a Portrait','Both Pieces Had a Heel'],
  before:{mara:['F6',1.06],baker:['H6',-.96],scribe:['G5',.25]},
  after:{mara:['G6',-.79],baker:['F6',.92],scribe:['I6',-.79]},
  mark:'B4',counter:'L4',cue:'weather',verbs:['nod scar reach warn','reach turn watch nod'],
  inserts:[{3:'L4'}, {1:'B4'}]
 },
 witness:{
  titles:['Six Names to a Page','Eighteen Answers'],
  before:{mara:['C9',.35],scribe:['D9',-.77],archer:['B9',.84]},
  after:{mara:['F4',.74],scribe:['E4',.87],council:['H4',-.73],marshal:['I4',-.86]},
  mark:'G4',counter:'G2',cue:'toll',verbs:['watch nod reach','warn nod lower turn'],inserts:[{},{0:'G4'}]
 },
 dye:{
  titles:['The River Runs Backwards','The White Thread'],
  before:{mara:['C8',.38],guard:['D8',-.86],mage:['B6',.74]},
  after:{mara:['H5',-.86],mage:['G5',.75]},
  mark:'C3',counter:'G6',cue:'wade',verbs:['turn warn watch','reach nod watch lower'],
  inserts:[{1:'G6'},{2:'C3'}]
 },
 cistern:{
  titles:['The Seventh Tooth','The Answering Bell'],
  before:{mara:['F8',.84],marshal:['H8',-.96]},
  after:{mara:['H8',-.88],marshal:['G8',.89]},
  mark:'G3',counter:'L5',cue:'toll',verbs:['turn warn watch lower','watch turn lower'],inserts:[{1:'B5'},{0:'G3'}]
 },
 glass:{
  titles:['The Gardener’s Signal','Five. Four.'],
  before:{mara:['G9',1.05],mage:['H9',-.92]},
  after:{mara:['G8',.94],mage:['I8',-1.02]},
  mark:'C4',counter:'H2',cue:'frost',verbs:['warn turn watch','turn watch warn lower'],inserts:[{1:'H2'},{0:'H2',2:'L5'}]
 },
 hospice:{
  titles:['A Boat for Every Window','The Crown for an Hour'],
  before:{mara:['K9',-.29],torch:['J9',1.17],healer:['L9',-1.07]},
  after:{mara:['I9',-.66],healer:['H9',.99],council:['K9',-1.23]},
  mark:'G2',counter:'M3',cue:'lantern',verbs:['turn lower reach','nod turn watch warn reach'],
  inserts:[{0:'M3'}, {3:'G2'}]
 },
 lastkey:{
  titles:['The Captain of the Bridge','The Second Survey'],
  before:{mara:['H9',.54],marshal:['F9',.84],veyra:['I4',-.19]},
  after:{mara:['H8',.26],veyra:['G6',.59],surveyor:['J8',-.94],scribe:['F8',.93],torch:['L8',-.99],mage:['I7',.47]},
  mark:'I4',counter:'D6',cue:'hoof',
  verbs:['warn watch turn warn reach','lower turn reach watch nod warn reach lower turn watch'],
  inserts:[{3:'D6'},{5:'M7',8:'B3'}]
 },
 courier:{
  titles:['Return to Sender','A Space for Air'],
  before:{torch:['B7',.93],mara:['C7',-.95]},after:{torch:['J4',.88],mara:['K4',-.69]},
  mark:'B3',counter:'K3',cue:'move',verbs:['warn watch turn','turn reach lower'],inserts:[{2:'K3'},{}]
 },
 salvage:{
  titles:['Under the Keel','The Shipwrights’ Share'],
  before:{marshal:['F8',.94],mara:['G8',-1.12]},after:{marshal:['K7',-.89],mara:['J7',.75]},
  mark:'B6',counter:'K5',cue:'plank',verbs:['turn watch warn','lower turn nod'],inserts:[{0:'B6'},{2:'E2'}]
 },
 toll:{
  titles:['A Penny a Head','Little Hen'],
  before:{guard:['C6',-.89],mara:['B6',.67],scribe:['A6',.96]},after:{guard:['K6',-.97],mara:['I6',.72],scribe:['J6',.85]},
  mark:'K4',counter:'F5',cue:'guard',verbs:['watch warn turn','watch nod turn lower'],inserts:[{1:'K4'},{}]
 }
};
const posters={courier:'witness',salvage:'feast',toll:'lastkey'};
// The camera descends to a moving person. The actor turns towards the
// listener as the last heel comes down, before the first spoken word.
const entrances={
 feast:[['baker','J6',-1.57],['scribe','K6',-1.57]],
 witness:[['scribe','D7',0],['council','H3',0]],
 dye:[['guard','D7',0],['mara','I5',-1.57]],
 cistern:[['marshal','J8',-1.57],['mara','J8',-1.57]],
 glass:[['mara','G7',0],['mage','J8',-1.57]],
 hospice:[['healer','L8',0],['council','M9',-1.57]],
 lastkey:[null,['surveyor','J6',0]],
 courier:[['mara','D7',-1.57],['torch','I4',1.57]],
 salvage:[['mara','I8',-1.57],['marshal','K6',0]],
 toll:[['guard','D6',-1.57],['scribe','J5',0]]
};
// Ground-relative sight lines, including the captain's saddle. On wide
// phones keep a strip of air above the plume and the archivist's feather.
const sight={mara:1.257,archer:1.23,guard:1.293,healer:1.144,mage:1.185,
 torch:1.207,marshal:1.233,veyra:2.305,scribe:1.187,baker:1.049,surveyor:1.208,council:1.257};
// The operator stands on the named square, often several metres from
// its working mechanism. Frame the mechanism itself on a cutaway.
function cutaway(shot,battle,tile){
 const look=(name,a,b)=>{
  shot.landmark=name;
  shot.from=[name,...a];shot.to=[name,...b];
 };
 if(battle==='feast'){
  const side=tile==='L4'?-1:1;
  look('Arch · '+tile,[2.438,6.31,.401*side,.296],[2.274,4.47,.787*side,.14]);
 }
 if(battle==='cistern'&&tile==='B5')look('Seven spokes · B5',[.264,7.36,.489,.355],[.13,4.82,.108,.155]);
 if(battle==='glass'&&tile==='H2')look('Arch · H2',[3.776,8.4,.659,.427],[3.324,5.12,.173,.181]);
 if(battle==='hospice'){
  const angle=tile==='M3'?-.96:0;
  look('Rescue sheet · '+tile,[-.106,6.78,angle+.407,.273],[-.492,3.94,angle-.091,.111]);
 }
 if(battle==='lastkey'){
  if(tile==='D6')look('Cable drum D6',[.143,6.23,.566,.512],[.078,3.27,.195,.274]);
  if(tile==='M7'){
   shot.event='signal';
   look('Chapel of the living sovereign',[1.973,7.45,-.492,.315],[2.749,3.69,-.766,.128]);
  }
  if(tile==='B3')look('Chapel of the first rain',[1.521,5.92,.302,.24],[1.912,9.34,.729,.16]);
 }
 if(battle==='courier')look('Dovecote · '+tile,[4.53,6.56,-.367,.31],[3.976,3.97,-.13,.175]);
 if(battle==='salvage'&&tile==='E2')look('Half-built keel',[3.411,6.13,.386,.392],[3.869,10.95,-.236,.27]);
 if(battle==='toll')look('Customs balance',[-.394,7.45,.511,.339],[-.163,4.59,.072,.153]);
}
const close=(who,gesture,cast,index)=>{
 const yaw=cast[who][1],left=yaw>0?1:-1;
 const rider=who==='veyra';
 const eyes=sight[who];
 const wide=['warn','reach','turn'].includes(gesture);
 const span=rider?3.55:wide?2.52:1.96;
 const reversed=index%3===1;
 const follows=left===1&&gesture==='turn',search=left===1&&gesture==='watch';
 const near=[who,eyes-.033,span*.89,yaw-left*(follows?-.04:search?.22:.395),rider?.041:.072,-.091*left];
 const far=[who,eyes-(rider?.334:.157),span*1.31,yaw-left*(follows?.098:search?.451:.707),rider?.12:.161,-.129*left];
 return {from:reversed?near:far,to:reversed?far:near,act:{[who]:gesture},fit:rider?.551:.493};
};

export function reel(chapter,phase='in'){
 const {id:battle}=chapter,data=scenes[battle],out=phase==='out',part=Number(out);
 const id='varda-'+battle+'-'+phase,cast=out?data.after:data.before;
 const lines=out?chapter.closing:chapter.opening,actions=data.verbs[part].split(' ');
 const mark=out?data.counter:data.mark;
 const shots=[{duration:battle==='lastkey'?3.68:2.74,cue:out?'lantern':data.cue,fit:.76}];
 const entrance=entrances[battle][part];
 if(entrance){
  const [actor,tile,direction]=entrance,[stop,yaw]=cast[actor],side=Math.sign(yaw);
  const across=direction!==0,arch=['witness','cistern','glass','courier'].includes(battle);
  Object.assign(shots[0],{
   cast:{[actor]:[tile,direction]},act:{[actor]:['walk',stop,yaw]},
   from:arch?[mark,.88,13.06,.46*side,.535]:
    [actor,.63,out?9.34:11.74,(across?.725:-.542)*side,out?.361:.53],
   to:[actor,.791,out?4.85:5.27,(across?.28:.132)*side,.229,-.13*side]
  });
 }else{
  shots[0].from=['veyra',1.29,12.42,.46,.367];
  shots[0].to=['veyra',1.47,5.89,-.49,.136];
  shots[0].act={veyra:'watch'};
 }
 lines.forEach((caption,i)=>{
  const who=actors[caption.speaker],gesture=actions[i],object=data.inserts[part][i];
  const shot=close(who,gesture,cast,i);
  // Let a voice continue over the object they're talking about.
  if(object){
   const direction=(i+part)%2===0?-1:1;
   shot.from=[object,.44,4.91,.64*direction,.46];
   shot.to=[object,.49,2.95,.097*direction,.223];
   if(out&&object===({witness:'G4',dye:'C3',glass:'H2'})[battle])shot.operate=object;
   if(battle==='witness'&&out){
    shot.from=[object,.576,3.89,-.48,.697];
    shot.to=[object,.538,1.75,-.131,.936];
   }
   cutaway(shot,battle,object);
   if(battle==='glass'&&out&&i===0)shot.cue='break';
   if(battle==='cistern'&&!out)shot.cue='toll';
  }
  if(battle==='lastkey'){
   if(!out&&i===0){
    shot.from=['veyra',1.973,5.03,-.64,.125];
    shot.to=['veyra',2.294,2.94,-.289,.044];
    shot.cue='guard';
   }
   if(out&&i===0)shot.cue='plank';
   if(out&&i>0)shot.act.veyra='yielded';
   if(out&&i===7)shot.cue='judgment';
   if(out&&i===9)Object.assign(shot,{event:'release',cue:'lantern',
    from:['quarry',0,3.2,-.24,.16],to:['quarry',.7,16.8,-.34,.25],fit:.8});
  }
  const duration=takes[id]?.[i]??Math.max(2.21,caption.line.length*.076+1.56);
  shots.push({...shot,caption,duration});
 });
 let ms=0;
 for(const [index,shot] of shots.entries()){
  shot.start=ms/1000;ms+=Math.round(shot.duration*1000);shot.end=ms/1000;shot.index=index;
 }
 return {id,act:3,battle,phase,cast,shots,title:data.titles[part],place:chapter.location,
  poster:campaignArt(posters[battle]||battle),position:'50% 45%',location:chapter.location,duration:ms/1000};
}
