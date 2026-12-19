// Film grammar in exact frames. The original 24 fps battle reel contains
// these same named resolver events. If it is available, retain the original
// close-ups, otherwise the capture pass can regenerate them from the game.
const fps=24, width=1280, height=720;
const paths={
  crown:'move.E6 lightning.I6 end move.F6 parry end strike.G6 move.I6 end move.J7 dodge end move.K6 beacon',
  frost:'move.D6 dodge end move.F6 parry end strike.G6 end lightning.G6 end frost.G6 move.I6 end',
  fire:'move.E6 ember.H6 end frost.H6 move.F6 end',
  counter:'move.E6 lightning.I6 end move.F6 counter end move.I6 parry end move.J7 counter end move.K6 beacon',
  cantor:'move.D6 sunburst.D3',
  duelist:'move.F6 lightning.I6 end move.E6 lunge.G6'
};
const shots=[
 // Shot label, ending frame (exclusive), route, event, framing.
 ['clash',41,'crown','parry','close',131],
 ['shrine',120,'crown','move.E6','apse'],
 ['heir',180,'crown','move.E6','mara'],
 ['grid',210,'crown','move.E6','hud'],
 ['preview',270,'crown','move.E6','review'],
 ['footfall',300,'crown','move.E6','live',28],
 ['magic',324,'crown','lightning','submenu'],
 ['mark',360,'crown','lightning','review'],
 ['bolt',414,'crown','lightning','live',77],
 ['venom',456,'crown','arrow.E6','close'],
 ['torch',498,'fire','ember','close',230],
 ['embers',540,'fire','ember','burning'],
 ['rain',600,'frost','weather','tide'],
 ['conduit',648,'frost','lightning.G6','review'],
 ['current',700,'frost','lightning.G6','live'],
 ['freeze',747,'frost','frost.G6','close',272],
 ['bridge',780,'frost','move.I6','track'],
 ['charge',816,'frost','charge','close',319],
 ['sidestep',854,'crown','dodge','close'],
 ['guard',876,'counter','guard.F6','defence'],
 ['riposte',900,'counter','guard.F6','review'],
 ['return',954,'counter','counter.G6','close',355],
 ['warden',1008,'crown','move.E6','wardrobe'],
 ['cantor',1056,'cantor','sunburst','wardrobe'],
 ['sun',1104,'cantor','sunburst','close'],
 ['duelist',1152,'duelist','lunge','wardrobe'],
 ['lunge',1200,'duelist','lunge','close'],
 ['reach',1246,'crown','move.K6','track'],
 ['last',1298,'crown','beacon','review'],
 ['beacon',1354,'crown','beacon','close',409],
 ['spire',1380,'crown','beacon','flame'],
 ['title',1500,null,null,'title']
];
let start=0;
const reel=shots.map(([name,end,route,key,framing,original])=>{
 const cut={name,start,end,n:end-start,route,key,framing,original};
 start=end;return cut;
});
const frameName=n=>String(n).padStart(6,'0')+'.jpg';
module.exports={fps,width,height,paths,reel,frames:start,frameName};
