const $=q=>document.querySelector(q);
const plates=[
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
 const image=(original?old:id)+'.jpg';
 document.title=title+' · The Fallow Crown';
 $('#story').textContent=description;$('#title').textContent=title+(original?' · Earlier version':'');
 $('#compare').hidden=!old;$('#compare').textContent=original?'See update':'See original';
 $('#size').textContent='';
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
