import {isV4} from '../v3/routes.mjs';

// Dialogue uses given names, while the original river battles call the
// archer and mage by their personal IDs. Later acts use recruitment IDs.
const portraits=new Map([
 ['Mara','mara'],['Ivo','archer'],['Sela','mage'],['Ana','healer'],
 ['Tovin','guard'],['Zora','scout'],['Borin','smith'],['Lida','torch'],['Marko','marshal'],
 ['ivo','archer'],['sela','mage']
]);
const recruits=new Set(portraits.values());

// Patrols reuse the same unit IDs for very different opponents. Match the
// cast by name instead, leaving an unlisted foe or machine part its own seal.
const families={
 'glassfen-mire':['Fen Warden'],
 'glassfen-extra':['Ridge Sentry'],
 'glassfen-thorn':['Thornback','Ivory Boar','Cinderback','Iron Tusk','Fen Boar'],
 pike:['The Choir Knight','Toll Captain','Jetty Guard','Salt Bailiff','Kiln Marshal','Sluice Captain',
  'Levy Pike','Reaping Guard','Seal Keeper','Lock Spear','Palace Guard','Bell Guard','Hive Keeper',
  'Chalk Lancer','Watch Captain','Gate Sergeant','Court Bailiff','Vat Keeper','Well Captain',
  'Garden Captain','Ward Captain','Bridge Pikeman','Roofguard','Dock Captain','Captain','Gatekeeper'],
 bow:['West Cantor','East Cantor','Alder Scout','Signal Archer','Vault Keeper','Glaze Archer',
  'Wall Archer','Torch Bearer','Royal Clerk','Indigo Bowman','Penny Archer'],
 frostbow:['Rime Bowman','Wick Archer','Gall Archer','Glass Bowman','Cinder Archer','Quill Archer',
  'Toll Archer','Smoke Archer','Brine Scout','Dusk Archer','Sluice Archer'],
 mason:['Millwright','Mason foreman','Wharf bailiff','Chalk mason','Harpooner'],
 hound:['Briar Hound','Ferry Hound','Gilt Hound','Night Hound','Pageant Hound','Registry Hound',
  'Dyer’s Hound','Winter Hound','Watch Hound','Letter Hound','Customs Hound'],
 ram:['Granary Ram','Caravan Ram','Water Ram','Shipyard Ram'],
 wolf:['Rime Wolf','Ash wolf','Hoarfrost wolf'],
 stag:['Stubble Hart'],
 ox:['Mill Ox','Geode aurochs'],
 bear:['Honey Bear'],
 ibex:['Ridge Ibex'],
 crane:['Glacier crane'],
 eel:['Water eel','Voltaic eel'],
 coil:['Copper coil'],
 lens:['Kiln glass','Lens of salt'],
 kite:['Wind kite','Knight of kites'],
 phoenix:['The Phoenix'],
 veyra:['Veyra'],
 dask:['Oran Dask','Dask'],
 sera:['Sera'],
 queen:['Vesna'],
 anka:['Anka','Anka Kova']
};
const cast=new Map();
for(const [file,names] of Object.entries(families)){
 for(const name of names)cast.set(name,file);
}
export function enemyFamily(name){return cast.get(name)||''}
function diary(name){
 const file=enemyFamily(name);
 return file?'/v4/art/diary/'+file+'.webp':'';
}
export function paintedPortrait(id){
 if(!isV4())return '';
 const key=portraits.get(id)||id;
 return recruits.has(key)?'/v4/art/'+key+'.webp':diary(id);
}

// Only paintings of the cast have individual square detail plates. A
// character in the gallery can also be represented by a scene or a model.
const closeups=new Set([...recruits,...Object.keys(families).map(id=>'diary/'+id)]
 .map(id=>'/v4/art/'+id+'.webp'));
export function portraitDetail(src,tier='hd'){
 return closeups.has(src)?src.replace('/art/','/art/'+tier+'/'):src;
}
export function recruitmentCard(id){
 return portraitDetail(paintedPortrait(id),'cards');
}
export function unitPortrait(unit){
 if(unit.side==='hero'||unit.side==='captive')return paintedPortrait(unit.recruit||unit.id);
 // Everything met in the dungeon has its own picture.
 if(unit.body)return '/dungeon/portraits/'+unit.body+'.webp';
 return unit.side==='enemy'&&isV4()?diary(unit.name):'';
}
export {unitPortrait as heroPortrait};
