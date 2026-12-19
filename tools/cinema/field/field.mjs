const $=q=>document.querySelector(q);
const plates=[
 ["v2-watch","Battle commands","Your turn at Glassfen","Mara starts with three action points. Move onto the causeway for one, then commit the rest to Guard before the Warden strikes."],
 ["v2-watch-phone","Portrait","Glassfen on a phone","The portrait opens Mara’s field sheet. Each of the five orders shows what it costs, even on a narrow screen."],
 ["v2-arts","Landscape","Choose an Art","Frost and Storm both cost two action points and two Focus. Bash leaves Mara’s Focus intact."],
 ["mara-close","Mara","No Farther","Mara at the shrine, twelve seconds into the opening scene. Compare the light under her jaw, where her cheek meets the red scarf.","mara-original"],
 ["north-scale","Act II map","The North Road","The Winter Scales stand just outside Loafbridge. As you win the northern battles, more of the road emerges from the clouds."],
 ["north-select","Chapters","The Price of Bread","Choose a chapter to see the district and its objective, or switch to the painted map to follow the road.","north-original"],
 ["north-battle","The Scales","The Winter Scales","Keep the grain stores intact for four rounds. The enemy comes up from the lower terraces."],
 ["north-detail","Stonework","Winter stone","The same patch of the battlefield at F6, with the camera held in place. Look at the joints between the stones and the edges of the stairs.","north-before"],
 ["varda-atlas","Act III map","A Queen for an Hour","Varda opens at Goldsmiths’ Square. The rest of the city comes into view as the party follows the river."],
 ["varda-bread","Act III opening","A loaf for the sitter","Mara meets Sima in Goldsmiths’ Square. They have just enough time to strike a bargain before the crowd turns."],
 ["varda-feast","The square","The Feast of Rain","Lift the gate chains at B4 and L4 before the seventh round ends."],
 ["varda-council","The council","Eighteen Answers","Keep a hero at the lectern while Sera reads out the names of the tenants on Candle Row."],
 ["indigo","Dye works","Indigo Tide","Close three vats before the colour reaches the drinking water. A well-aimed Frost can stop a spill from across the canal.","indigo-before"],
 ["varda-wells","Cisterns","The Covered Wells","Either valve sends water racing along the fifth row. Lead the patrol into its path before you turn the wheel."],
 ["varda-glass","Glasshouses","The Winter Garden","Turn the mirrors to catch a patrol in the beam. Steam blocks the light and ice makes it stronger."],
 ["varda-hospice","Hospital","The White Sheet","Unfurl a sheet at two ward windows to guide the rescue boats into the hospital."],
 ["veyra","Captain Veyra","The rider on the bridge","A frame from the opening of The Last Key. The captain’s riders command both lanes of Granary Bridge."],
 ["varda-key","The Last Key","Granary Bridge","Block Veyra’s charges with both winches, then escort the patients to the chapel. Stay close or they will stop to wait for you."],
 ["varda-courier","Dovecotes","The Last Delivery","Pass the packet from one hero to another before the old roofs give way."],
 ["varda-salvage","Shipyard","The Salvage Bell","There is only time to hoist two loads. The bell, the ship’s papers and the oak chest lie on different parts of the sinking wharf."],
 ["varda-toll","Customs","The Penny Gate","Defeat the toll captain, then climb to the brass mechanism to open the gate."],
 ['v2-4k','V2 in 4K','The gilded sluices','Compare the same frame with the fine surface detail switched on and off. Look at the statue, stonework and gold edging at full size.','v2-4k-base'],
 ['v1-4k','V1 in 4K','The timber crossing','Follow the plank grain, the seams in the paving stones and Mara’s shield. Both frames use the same camera and lighting.','v1-4k-base'],
 ['v2-market','Reedmarket','A stop at the river','Cross the bridge to buy supplies, or step inside the Dry Boot to hire a companion.'],
 ['v2-dry-boot','Recruitment','The Dry Boot','Two companions can march beside Mara. Recruit a new ally, then choose who stays behind in reserve.'],
 ['v2-fitting','Jobs & gear','Fitting the Crown Warden','Turn Mara in the fitting room to inspect her armour. Changing her job unlocks different ways to fight.'],
 ['v1-chapter','V1 chapters','The Eastern Shrine','Open a chapter, replay its first scene or pick one of the optional tavern contracts.'],
 ['v1-auto','Auto battle','At your command','V1 · Let the party play on its own. Stop after the current action to take over. Auto leaves the contents of your bag alone.'],
 ['v2-menu','Title','The Fallow Crown','Begin at Glassfen or return to the last battle you played.'],
 ['v2-acts','Chapters','The Flood Ledger','Choose a chapter, read its opening scene or venture north to the winter roads of Act II.'],
 ['v2-glassfen','Glassfen V2','The watch at Glassfen','Mara, Ivo and Sela can take the causeway below the Warden or climb to the rune that holds back the flood.'],
 ['v2-phone','V2 on mobile','The eastern shrine','On a narrow screen the camera pulls back to show the rune, the crossing and the beacon.'],
 ['v2-sheet','Mara V2','Orders and Arts','Check the range and Focus cost of each Art. The forecast shows what happens to Mara if you end the turn.'],
 ['v2-warden','Warden V2','Read the enemy','Select the Fen Warden to see his next attack, its reach and how much damage his shield can stop.'],
 ['v2-run','On the move','Across the planks','Mara breaks into a run past Ivo and Sela on her way to the flooded crossing.'],
 ['v2-ember','V2 Ember','Fire over water','Ivo casts Ember in Glassfen and the Sunken Choir. Watch the arrow break into a column of flame.'],
 ['v2-bell','Act I boss','The Drowned Bell','Break the seals before the Bell can bring the shrine down on the company.'],
 ['v2-orchard','Act II','The Black Orchard','At the orchard, hunt the Seal Keeper before you claim the mark.'],
 ['v2-thresher','Act II boss','The Gilded Thresher','The machine guards its heart. Break its working parts one at a time.'],
 ['v2-choir','The Choir','The Sunken Choir','Plan your route to both bells before the tide overtakes the lower court.'],
 ['v1-sheet','Mara V1','The Crown Warden','Mara’s gear, abilities and job rank appear beside a forecast for the end of the turn.'],
 ['jade-route','Route','Across the causeway','A fine teal border traces the ground Mara can reach. The gold line shows her route on the V1 causeway.'],
 ['ivo','Ivo','The next order','Mara has acted. Control passes to Ivo, who can move first or shoot from where he stands.'],
 ['ember','Ember','Fire on the planks','A spark gathers in the palm, arcs over the water and spreads across the causeway. Four frames from one cast.'],
 ['water-hd','HD detail','Beneath the falls','Look for the etched lines on the shield, the relief on the stone and the grain running along each plank.','water-before'],
 ['gilded-lightning','Lightning','Mara and the Warden','Lightning will take the Fen Warden from 14 to 7 HP. If Mara stays on the causeway, an arrow and venom will cost her 4 HP.','lightning'],
 ['gilded-orders','Orders','The eastern shrine','Mara has two orders. The amber beacon stands across the water, beyond the Fen Warden.','orders'],
 ['thorn-front','Thornback','Face to face','The Thornback lowers its armoured brow before a charge. Its tusks are bound in gold, its snout pierced with a brass ring.','thorn-original-front'],
 ['thorn-face','Brow','Before the charge','Twin amber eyes sit beneath an engraved crest. Look closely at the gap between each brow plate and the dark coat.','thorn-original-face'],
 ['thorn-side','Armour','The ridge sentinel','A pair of tiny icons of Queen Vesna sit inside the Thornback’s layered blue armour.','thorn-original-side'],
 ['crossing','Crossing','The causeway','Mara crosses the oak planks below the shrine. Rope lashings bind the two rails to the posts.'],
 ['carillon','Belfry','The belfry','Rain has left green seams between the copper plates above the bell.'],
 ['sluices','Sluices','The sluices','Water spills through the gold-trimmed stone terraces north of the crossing.'],
 ['queen','Mosaic','The weeping Queen','Gold tesserae catch the light above the old shrine.'],
 ['ledger-hd','Valley','The Flood Ledger','The road from Glassfen to Reedmarket.'],
];
let active,original=false;
const shot=$('#shot');
function paint(){
 const [id,,title,description,old]=plates[active];
 const image=(original?old:id)+'.jpg?v=50';
 document.title=title+' · The Fallow Crown';
 const detail=old?.endsWith('-base');
 $('#story').textContent=description;$('#title').textContent=title+(original?(detail?' · Base texture':' · Earlier version'):'');
 $('#compare').hidden=!old;$('#compare').textContent=detail?(original?'Show surface detail':'Hide surface detail'):original?'See update':'See original';
 $('#size').textContent='Loading…';
 shot.onerror=()=>{$('#size').textContent='Could not load image'};
 shot.onload=()=>{$('#size').textContent=shot.naturalWidth+' × '+shot.naturalHeight};
 shot.src=image;shot.alt=title;$('#zoom').href=$('#full').href=image;
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
}
function choose(){active=Math.max(0,plates.findIndex(([id])=>location.hash==='#'+id));original=false;paint()}
for(const [id,title] of plates){
 const b=document.createElement('button');b.textContent=title;
 b.onclick=()=>{if(location.hash==='#'+id)choose();else location.hash=id};$('nav').append(b);
}
$('#compare').onclick=()=>{original=!original;paint()};
addEventListener('keydown',e=>{if(e.metaKey||e.altKey||e.shiftKey||e.ctrlKey)return;
 const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(step){e.preventDefault();location.hash=plates[(active+step+plates.length)%plates.length][0]}
});
addEventListener('hashchange',choose);choose();
