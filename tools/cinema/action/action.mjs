const $=s=>document.querySelector(s);
const groups=[
 [
  ['strike','Strike','V1 · Manual · Glassfen','Mara meets the Fen Warden blade to shield on the timber crossing.',
   'Mara swings her sword at a red-plumed guard on the bridge. A tusked beast waits above the stairs.'],
  ['lightning','Lightning','V1 · Manual · Glassfen','A bolt catches the Warden at the far end of the bridge.',
   'Blue lightning forks over the Warden, lighting the water between Mara and the shrine.'],
  ['frost','Frost','V2 · Auto · Glassfen','Mara casts Frost at the edge of the planks. Cold light spills onto the water.',
   'Mara crouches by a blue flare beneath the Warden. Gold arches rise above the crossing.']
 ],
 [
  ['sunder','Sunder','V2 · Manual · The Feast of Rain','Mara brings her shield up against a guard at the foot of the market stairs.',
   'A flash of gold lights the guard’s shield as Mara steps off a narrow bridge.'],
  ['steal','Steal','V2 · Manual · The Feast of Rain','Ivo slips in beside Mara and reaches for the guard’s belt.',
   'Ivo, dressed in green and gold, leans towards the guard as Mara holds the crossing.'],
  ['lastkey','Ember','V2 · Auto · The Last Key','On Granary Bridge, Mara casts Ember towards a raised shield in the rain.',
   'Mara and Ivo face a shield glowing red below a gold-domed chapel. Water pours over the bridge.']
 ],
 [
  ['mara','Mara Venn','V1 · Glassfen · Opening scene','Gold pins hold Mara’s hair in place. Her scarlet scarf flies out behind her.',
   'A three-quarter view of Mara in blue and gold armour, with her red scarf trailing left.','three-quarter'],
  ['front','The Crown Warden','V1 · Lantern Gate · Opening scene','The gold rays on Mara’s shield echo the trim on her shoulder plates.',
   'Mara faces forward in a red scarf, holding a blue shield with a golden sun.'],
  ['context','At sword’s reach','V1 · In-engine strike · Detail camera','This angle brings the fight on the planks closer than normal player zoom allows.',
   'Side view of Mara striking towards the Fen Warden on the planks, with water behind them.'],
  ['glove','The sword hand','V1 · In-engine strike · Detail camera','Beyond normal player zoom, gold studs catch the light on Mara’s sword hand.',
   'Close view of Mara’s brown glove around the sword hilt, with a turquoise stone in the guard.']
 ],
 [
  ['atlas','A Queen for an Hour','Act III · Varda','The river leads from Goldsmiths’ Square to Candle Arcade. The rest of Varda is still hidden.',
   'A painted map with striped awnings and a red sail. Only the market and nearby arcade are uncovered.'],
  ['town','Candle Arcade','Act III · Varda','Hire companions at the Rain Barrel or craft gear at the Gilt Hide.',
   'A waterfront arcade with four gilded signs for the shop, tavern, forge and vestry.','candle-arcade'],
  ['canopy','The Feast of Rain','Act III · Varda','Two guilds raise their banners. Mara has seven rounds to open both gates before the square floods.',
   'A crowned portrait between red and turquoise bell towers above the flooded square.','canopy.webp'],
  ['hour','The Last Key','Act III · Varda','The two winches on the bridge turn the gilded clock above Veyra.',
   'A giant winged clock above the palace bridge as waves break around the piers.','hour.webp']
 ],
 [
  ['phoenix','The Phoenix','Act IV · Model study','At Lantern Gate, the phoenix opens its wings over three nests. Look for the sun, the crescent and the star.',
   'A vast scarlet and gold bird with turquoise eyes on its flight feathers spreads its wings above three glowing eggs.'],
  ['crest','The crest','Act IV · Model study','Gold pins run from the brow to the red tips of the crest. A thin halo rises behind the crown.',
   'Close view of the hooked gold beak, amber eye, swept feathers and delicate halo.'],
  ['face','Eyes of amber','Act IV · Model study','The gold line above each eye sweeps back into the cheek feathers. Three turquoise stones catch the light at the base of the crest.',
   'The phoenix faces the camera, its amber pupils framed in gold, red and indigo plumage.'],
  ['cry','The warning','Act IV · Model study','The bill opens and the crest lifts as the phoenix calls to its brood.',
   'Side view of the hooked gold beak opening as the phoenix cries out.'],
  ['glide','On the wing','Act IV · Model study','High above the gate, the phoenix banks before choosing its line of attack.',
   'The phoenix in a banking turn over dark water.'],
  ['dive','The dive','Act IV · Model study','The talons swing forward in the last instant before the bird reaches the steps.',
   'The phoenix extends its golden claws as it drops onto the upper terrace.']
 ]
];
const tabs=[...document.querySelectorAll('.groups a')];
const plates=groups.flatMap((items,group)=>items.map(([id,title,mode,text,alt,file=id])=>
 ({id,title,mode,text,alt,group,src:file.endsWith('.webp')?file:file+(group<2?'.webp':'.jpg')})));
const shot=$('#shot'),wide=matchMedia('(min-width:760px) and (min-height:570px)');
let current,links=[];
const ref=item=>'#'+item.id;
const step=(list,item,change)=>list[(list.indexOf(item)+change+list.length)%list.length];
function mark(link,on){
 if(on)link.setAttribute('aria-current','page');
 else link.removeAttribute('aria-current');
}
function wings(){
 for(const [i,link] of [...document.querySelectorAll('.wing')].entries()){
  if(!wide.matches||current.group>=2){
   link.replaceChildren();link.removeAttribute('href');continue;
  }
  const item=step(links,current,i?1:-1);
  const img=new Image();
  img.alt='';img.src=item.src;
  const label=document.createElement('span');label.textContent=item.title;
  link.href=ref(item);link.replaceChildren(img,label);
 }
}
function show(){
 const item=plates.find(p=>ref(p)===location.hash)||plates[0];
 if(location.hash!==ref(item))history.replaceState(null,'',ref(item));
 if(current===item)return;
 const newGroup=current?.group!==item.group;
 current=item;
 document.title=item.title+' · In the action · The Fallow Crown';
 document.body.dataset.layout=item.group<2?'phone':item.group===2?'model':'city';
 $('#mode').textContent=item.mode;
 $('#title').textContent=item.title;
 $('#story').textContent=item.text;
 $('#zoom').href=$('#full').href=item.src;
 $('#zoom').title='View full size in a new tab';
 shot.alt=item.alt;
 shot.src=item.src;
 for(const [selector,n] of [['#prev',-1],['#next',1]]){
  const p=step(plates,item,n);
  $(selector).href=ref(p);
  $(selector).title=(n<0?'Previous · ':'Next · ')+p.title;
 }
 if(newGroup){
  links=plates.filter(p=>p.group===item.group);
  tabs.forEach((tab,i)=>mark(tab,i===item.group));
  $('#series').replaceChildren(...links.map(p=>{
   const link=document.createElement('a');
   link.href=ref(p);link.title=p.title;
   link.textContent=({mara:'Mara',front:'Front',context:'Strike',glove:'Glove',atlas:'Map',town:'Arcade',canopy:'Feast',hour:'Clock',glide:'Flight',face:'Face',cry:'Cry',crest:'Crest',dive:'Dive',phoenix:'Nest'})[p.id]||p.title;
   return link;
  }));
 }
 [...$('#series').children].forEach(link=>mark(link,link.hash===ref(item)));
 wings();
}
window.addEventListener('hashchange',show);
wide.addEventListener('change',wings);
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();location.hash=$(e.key==='ArrowLeft'?'#prev':'#next').hash;
});
show();
