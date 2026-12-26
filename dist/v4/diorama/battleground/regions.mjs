// A battlefield is identified by its tray as well as its name. In particular,
// the gate and the kiln each appear in two different parts of the campaign.
const regions={
 fen:    {stone:'718383',edge:'aec2ac',cover:'597438',cloth:'1d7376',bloom:'ffbaa1',shore:'lagoon'},
 ford:   {stone:'94705b',edge:'e1b984',cover:'b16127',cloth:'a2341e',bloom:'ef8c22',shore:'river'},
 sea:    {stone:'65768b',edge:'d7bd89',cover:'546850',cloth:'206573',bloom:'e7bd83',shore:'river'},
 salt:   {stone:'8da7ba',edge:'d9f5ed',cover:'dcecf8',cloth:'2470a3',bloom:'92daf7',shore:'salt'},
 snow:   {stone:'72859d',edge:'dae4ec',cover:'e4edf1',cloth:'99352c',bloom:'add9f8',shore:'frost'},
 harvest:{stone:'97704a',edge:'e6ca89',cover:'a48042',cloth:'912f20',bloom:'f0bf63',shore:'river'},
 city:   {stone:'977060',edge:'e7b57d',cover:'557552',cloth:'af2927',bloom:'ef7056',shore:'canal'},
 fire:   {stone:'593e46',edge:'b97046',cover:'5a4643',cloth:'a42b17',bloom:'ff6f21',shore:'slag'},
 ore:    {stone:'986747',edge:'dfad64',cover:'ab8956',cloth:'6f3f82',bloom:'5de8c2',shore:'seam'},
 storm:  {stone:'665c7e',edge:'b4a2da',cover:'626472',cloth:'753792',bloom:'be91ff',shore:'seam'},
 crown:  {stone:'856953',edge:'efc16f',cover:'798040',cloth:'932737',bloom:'ffb548',shore:'canal'},
 crypt:  {stone:'475e63',edge:'9caca8',cover:'386454',cloth:'246b73',bloom:'77e8cc',shore:'vigil'},
 court:  {stone:'645679',edge:'b597c2',cover:'6e577b',cloth:'774994',bloom:'e4abfe',shore:'vigil'},
 keep:   {stone:'776761',edge:'c8ae81',cover:'657243',cloth:'992e20',bloom:'ffd46a',shore:'fort'},
 woods:  {stone:'657553',edge:'d4be80',cover:'518139',cloth:'306e4c',bloom:'ed985a',shore:'grove'},
 desert: {stone:'a16c3f',edge:'edc277',cover:'bf914c',cloth:'197a82',bloom:'f5a653',shore:'ruins'},
 ship:   {stone:'455779',edge:'83b9c3',cover:'37686d',cloth:'3e6990',bloom:'8ff4db',shore:'wreck'}
};
const outposts={swamp:'fen',forest:'woods',bloom:'woods',desert:'desert',ship:'ship',crypt:'crypt',foundry:'fire',
 court:'court',keep:'keep',gate:'keep',abbey:'city',falls:'fen'};
const places={glassfen:'fen',ford:'ford',archive:'salt',kiln:'fire',ferry:'sea',gate:'sea',bell:'sea',
 choir:'sea',furrow:'harvest',letter:'harvest',honey:'harvest',saltroad:'salt',
 firebird:'fire',quarry:'ore',rimeway:'snow',stormlift:'storm'};
const province=['','sea','snow','city','ore','crown'];
// The shrine and caldera have their own stage. Outdoor maps share dungeon
// rules but use green turf, salt-stained planks or wind-cut sandstone.
const local={
 glassfen:['limestone','paving','moss','pebbles'],firebird:['basalt','slabs','ash','basalt'],
 bloom:['limestone','paving','moss','leaves'],forest:['cliff','paving','turf','leaves'],swamp:['rubble','slate','moss','mud'],
 desert:['sandstone','ochre','straw','sandstone'],ship:['slate','timber','bark','pebbles'],
 keep:['ashlar','cobble','turf','pebbles'],gate:['brick','flags','turf','mud'],
 abbey:['limestone','travertine','moss','pebbles'],falls:['cliff','paving','moss','pebbles']
};
export function region(profile){
 const {theme,id,act}=profile;
 const key=(theme?outposts[theme]:places[id])||province[act]||'sea';
 return regions[key];
}
export function materials(profile,theme){
 const own=local[profile.theme||(!theme&&profile.id)];
 const roles=['wall','top','cover','shore'];
 const surfaces=own?roles.map((role,i)=>role+'='+own[i]):theme.layers.filter(s=>s.includes('='));
 return {
  layers:[...surfaces,'timber'],
  outdoor:['swamp','forest','desert','ship','bloom'].includes(profile.theme)?profile.theme:null,
  scale:roles.map(role=>theme?.[role]?.scale??(role==='top'?.48:.71)),
  relief:[theme?.wall.relief??1.1,theme?.top.relief??.91],
  palette:region(profile)
 };
}
