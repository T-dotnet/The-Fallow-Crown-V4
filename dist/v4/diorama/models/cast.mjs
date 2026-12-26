// The name is the key used by the game to identify a coat and its paint.
const frost=['Lock Spear','Glass Bowman','Rime Wolf'];
const groups=[
 ['Wolves',[
  ['frost','Hoarfrost wolf','rimeway','thorn','late',1.07,.78,.59,2.14],
  ['ash','Ash wolf','kiln','thorn','late',1.07,.78,.59,2.14],
  ['weir','Rime Wolf','weir','thorn','early',1.095,.79,.58,2.16]
 ]],
 ['Hounds',[
  ['briar','Briar Hound','ford','thorn','early',1.325,.73,.63,2.085],
  ['ferry','Ferry Hound','ferry','thorn','early',1.178,.73,.63,2.025],
  ['candle','Candle Hound','crypt','candleHound','crypt',1.62,.782,.632,2.13],
  ['gilt','Gilt Hound','letter','thorn','early',1.155,.691,.542,1.99],
  ['night','Night Hound','gorge','thorn','early',1.155,.691,.542,1.99]
 ]],
 ['Boars',[
  ['thorn','Thornback','glassfen','thorn','early',1.335,.658,.533,1.91],
  ['tusk','Iron Tusk','gate','thorn','early',1.184,.656,.533,2],
  ['ivory','Ivory Boar','archive','thorn','early',1.465,.667,.533,2.05],
  ['cinder','Cinderback','kiln','thorn','early',1.184,.65,.53,1.95],
  ['fen','Fen Boar','orchard','thorn','early',1.053,.68,.541,1.87]
 ]],
 ['Winter roads and quarry',[
  ['bear','Honey Bear','honey','thorn','early',1.07,.71,.482,1.92],
  ['hart','Stubble Hart','furrow','thorn','early',1.765,.92,.52,1.96],
  ['ram','Granary Ram','scales','thorn','early',1.17,.77,.51,1.92],
  ['ibex','Ridge Ibex','rope','thorn','early',1.47,.863,.51,1.98],
  ['ox','Mill Ox','mill','thorn','early',1.18,.752,.518,1.95],
  ['aurochs','Geode aurochs','quarry','thorn','late',1.45,.743,.48,1.92]
 ]],
 ['Dungeon and siege',[
  ['kennel','Kennel Hound','keep','candleHound','keep',1.56,.699,.668,2.145],
  ['bell','Drowned Bell','crypt','drownedBell','crypt',1.67,.812,.575,2.065],
  ['beetle','Anvil Beetle','foundry','anvilBeetle','foundry',1.02,.535,.473,2.144],
  ['rook','Winter Rook','court','winterRook','court',2.06,.816,.31,2.078]
 ]],
 ['River watch',[
  ['warden','Fen Warden','glassfen','mire','early',2.225,1.245,.086,1.92],
  ['sentry','Ridge Sentry','glassfen','extra','early',1.56,1.162,.063,1.95],
  ['mason','Chalk mason','quarry','mire','late',1.788,1.24,.083,1.99],
  ['harpoon','Harpooner','rimeway','mire','late',2,1.245,.06,2],
  ['kite','Knight of kites','stormlift','extra','late',2.005,1.239,.055,2.1],
  ['crane','Glacier crane','rimeway','extra','late',1.76,1.488,.339,1.96]
 ]]
];
export const roster=groups.flatMap(([group,list])=>list.map(([key,name,road,id,set,h,eye,reach,diameter])=>
 ({key,name,road,id,set,h,eye,reach,diameter,group})));
export const patrols={
 glassfen:['Fen Warden','Ridge Sentry','Thornback'],ford:['Toll Captain','Alder Scout','Briar Hound'],ferry:['Jetty Guard','Signal Archer','Ferry Hound'],
 archive:['Salt Bailiff','Vault Keeper','Ivory Boar'],kiln:['Kiln Marshal','Glaze Archer','Cinderback'],gate:['Sluice Captain','Wall Archer','Iron Tusk'],
 scales:['Levy Pike','Rime Bowman','Granary Ram'],furrow:['Reaping Guard','Wick Archer','Stubble Hart'],orchard:['Seal Keeper','Gall Archer','Fen Boar'],
 weir:frost,mill:['Millwright','Cinder Archer','Mill Ox'],letter:['Palace Guard','Quill Archer','Gilt Hound'],
 rope:['Bell Guard','Toll Archer','Ridge Ibex'],honey:['Hive Keeper','Smoke Archer','Honey Bear'],gorge:['Watch Captain','Dusk Archer','Night Hound']
};
// Alternate views in the compact, non-WebGL edition.
export const viewCount=key=>['thorn','frost','weir','briar'].includes(key)?8:1;
// Open the river watch from the shield side so the bow and eyes are clear.
export const openingAngle=key=>key==='warden'||key==='sentry'?.602:-.655;
