// Oran Dask holds the same three positions on each dais. The ground
// around him changes from a long road to a flooded hall and a curved weir.
import {buildRoadBoard} from '../shrine/road-board.mjs';

const stages={
 rampart:{
  home:'F12',party:['E12','G12'],spawns:{boss:'F3',left:'E3',right:'G3'},
  sites:{E3:'West shield',G3:'East shield'},
  levels:[
   '----555----',
   '--5555555--',
   '-555555555-',
   '-555555555-',
   '--4433344--',
   '---43334---',
   '---43-344--',
   '--4433344--',
   '-4443334---',
   '---43334---',
   '---22222---',
   '--2222222--',
   '---22222---',
   '----222----'
  ],
  marks:{'^':'B3 J3 C9 I7','%':'C5 I5 D8 H9',r:'F4 E6 G8 E11','+':'F9'},
  types:{'.':'Granary road',r:'Spilled wheat'}
 },
 seedvault:{
  home:'H9',party:['G9','I9'],spawns:{boss:'H3',left:'G3',right:'I3'},
  sites:{B6:'West rescue ferry',N6:'East rescue ferry'},
  levels:[
   '-----66666-----',
   '--44466666444--',
   '--44466666444--',
   '--33334443333--',
   '222200333002222',
   '222200111002222',
   '222220111022222',
   '---221111122---',
   '----2111112----',
   '-----11111-----',
   '-------1-------'
  ],
  marks:{'^':'D2 L2','%':'D4 L4 D7 L7',r:'G5 I5 E8 K8','+':'H7'},
  types:{'.':'Grain exchange','~':'Flooded aisle',r:'Wet chaff'},
  ferries:[['A5','B5','A6','B6','A7','B7'],['N5','O5','N6','O6','N7','O7']]
 },
 daybreak:{
  home:'H10',party:['F10','J10'],spawns:{boss:'H3',left:'G3',right:'I3'},
  sites:{D5:'West keystone',L5:'East keystone'},
  levels:[
   '-----77777-----',
   '---777777777---',
   '--77777777777--',
   '-6655566655566-',
   '-5554004004555-',
   '555440030044555',
   '344430030034443',
   '--33321112333--',
   '--33311111333--',
   '---222111222---',
   '----2211122----',
   '-----11111-----'
  ],
  marks:{'^':'B4 N4 B6 N6','%':'D7 L7 F8 J8',r:'E6 K6 E9 K9','+':'H8'},
  types:{'.':'Palace weir','~':'The spillway',r:'Gilt rubble'}
 }
};
export const finalIds=Object.freeze(Object.keys(stages));
const freeze=Object.freeze,list=(a=[])=>freeze([...a]);
const terrain={'.':'stone','%':'shelter','^':'lookout','+':'rune','~':'water',r:'reeds','*':'beacon','!':'beacon'};
const cache=new Map();

export function finalBoard(id){
 if(cache.has(id))return cache.get(id);
 if(!finalIds.includes(id))throw new RangeError('Unknown finale '+id);
 const d=stages[id],levels=d.levels.map(s=>s.replaceAll('-',' '));
 const width=levels[0].length,height=levels.length;
 const goals=list(Object.keys(d.sites)),goal=goals.at(-1),party=list(d.party);
 // Stair pairs go from the lower tread to the upper. Taller retaining
 // walls and deep sluices have an edge for aiming, but no footpath.
 const stairs=[],at=(i,j)=>String.fromCharCode(65+i)+(j+1);
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const h=Number(levels[j][i]);
  if(!h)continue;
  for(const [x,z] of [[i+1,j],[i,j+1]]){
   const v=Number(levels[z]?.[x]);
   if(!v||h===v||Math.abs(h-v)>2)continue;
   const a=at(i,j),b=at(x,z);
   stairs.push(h<v?a+' '+b:b+' '+a);
  }
 }
 const raw=buildRoadBoard(id,{...d,levels,goals,goal,names:d.sites,object:d.sites[goal],stairs,
  centre:[(width-1)/2,(height-1)/2]});
 const positions=Object.create(null),ferries=list(d.ferries?.map(list)),decks=ferries.flat();
 const cells=list(raw.field.map(t=>{
  const glyph=t.kind,kind=terrain[glyph],name=decks.includes(t.id)&&kind==='stone'?'Ferry deck':t.name;
  return positions[t.id]=freeze({...t,kind,name,glyph,p:list([t.x,t.y,t.z]),links:list(t.links),edges:list(t.edges)});
 }));
 freeze(positions);
 const cell=key=>positions[key],marked=glyph=>list(cells.filter(t=>t.glyph===glyph).map(t=>t.id));
 const spawn=freeze({mara:d.home,ivo:party[0],sela:party[1],...d.spawns});
 const map=freeze({...raw,revision:1,width,height,boss:true,contract:false,party,spawn,spawns:freeze(d.spawns),
  positions,cell,point:key=>cell(key)?.p,cells,field:cells,plan:list(raw.plan),types:freeze(raw.types),
  goals,controls:goals,bells:goals,ferries,stairs:list(raw.stairs.map(list)),causeway:list(),bridges:list(),
  charge:list(),lanes:list(),nests:list(),evacuees:list(),lanterns:list(),oldIds:freeze({}),
  pools:marked('~'),reeds:marked('r'),rune:marked('+')[0],seaLevels:list([.032,.137,.335])});
 cache.set(id,map);return map;
}
