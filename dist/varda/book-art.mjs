// Copperplate landmarks. Each seal is legible in silhouette on the map,
// with a second, larger impression beside the entry in Mara's field book.
const die={
 feast:`<path d="M6 12h36L37 5H11ZM8 14v4a4 4 0 0 0 8 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0v-4M11 24v16m26 0V24M8 41h32"/>
 <path fill="currentColor" stroke="none" d="M15 26l6 4 3-7 3 7 6-4-3 10H18ZM16 7h4l-1 5h-5zm12 0h4l2 5h-5z"/>`,
 witness:`<path d="M5 9q10-2 19 4 9-6 19-4v27q-10-2-19 4-9-6-19-4Zm19 5v25M10 16l9 2m-9 4 9 2m-9 4 9 2m19-2-9 2"/>
 <path fill="currentColor" stroke="none" d="M34 13l1.5 4 4 1-4 1.5L34 24l-2-4.5-4-1.5 4-1z"/>`,
 dye:`<path d="M5 12h38M10 13v24q5 4 11 0V13M27 13v17q5 4 11 0V13M10 30h11M27 23h11M15 7v5m17-5v5"/>
 <path fill="currentColor" stroke="none" d="M15 17l3 5-3 5-3-5zm18 16q7 10 0 10t0-10"/>`,
 cistern:`<path d="M5 35V16Q24-3 43 16v19M9 32V21q6-13 12 0v11m6 0V21q6-13 12 0v11M7 37q5-6 11 0t11 0q5-6 12 0M12 43q4-5 9-1t9 0l5-1"/>
 <path d="M24 14v10" stroke-width="4"/>`,
 glass:`<path d="M5 40V23q1-7 9-7L24 5l10 11q8 0 9 7v17ZM5 25h38M14 18v22m20-22v22M24 6v18M15 17h18M19 40v-6q5-11 10 0v6"/>
 <path fill="currentColor" stroke="none" d="M39 4l1.5 4.5L45 10l-4.5 1.5L39 16l-1.5-4.5L33 10l4.5-1.5Z"/>`,
 hospice:`<path d="M6 40h36M9 39V17L24 6l15 11v22M7 21l17-12 17 12"/>
 <path fill="currentColor" stroke="none" d="M21 18h6v6h6v6h-6v6h-6v-6h-6v-6h6z"/>`,
 lastkey:`<path d="M24 4q7 0 6 7 8-2 8 5t-8 6q-6 6-12 0-8 1-8-6t8-5q-1-7 6-7Z"/>
 <path d="M24 25v18m0-12h11v3m-11 5h9" stroke-width="4"/>
 <path fill="currentColor" stroke="none" d="M24 10l4 6-4 5-4-5z"/>`,
 courier:`<path d="M7 14h34v24H7zM8 15l16 14 16-14M8 37l11-12m21 12L29 25M13 9h22"/>
 <path d="M24 24l5 4-5 6-5-6Z" fill="currentColor" stroke="none"/>`,
 salvage:`<path d="M7 35h34Q36 31 36 22T24 8 12 22 7 35ZM17 40q7 6 14 0M24 8V4M13 29h22M17 23q0-5 3-8"/>`,
 toll:`<path d="M7 13h34M24 6v35M15 41h18M10 14 4 28h12ZM38 14l-6 14h12Z"/>
 <path d="M3 28q7 13 14 0M31 28q7 13 14 0M19 13l5-8 5 8-5 6Z" fill="currentColor" stroke="none"/>`
};
export const engraving=id=>'<svg class="vb-die" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+die[id]+'</svg>';
export const roman=['I','II','III','IV','V','VI','VII'];

// Percentages on the 1672 × 941 illuminated city. The map and its pins
// resize as one image. The last two coordinates frame the enlarged detail.
export const places={
 feast:  {label:'Goldsmiths',point:[16,79],detail:'1% 95%'},
 witness:{label:'Council',point:[16,39],detail:'2% 33%'},
 dye:    {label:'Dyers',point:[52,78],detail:'53% 94%'},
 cistern:{label:'Cisterns',point:[48,49],detail:'47% 48%'},
 glass:  {label:'Glasshouses',point:[41,21],detail:'37% 9%'},
 hospice:{label:'Hospital',point:[82,55],detail:'94% 58%'},
 lastkey:{label:'The Last Key',point:[78,23],detail:'68% 18%'},
 courier:{label:'Dovecotes',point:[22,17],detail:'15% 4%'},
 salvage:{label:'Shipyard',point:[34,78],detail:'27% 100%'},
 toll:   {label:'Customs',point:[63,30],detail:'68% 16%'}
};
export function itinerary(list){
 const [start,...rest]=list.map(c=>places[c.id].point);
 let [x,y]=start,d='M'+x+' '+y;
 for(const [a,b] of rest){
  const mid=(x+a)/2;
  d+=' C'+mid+' '+y+' '+mid+' '+b+' '+a+' '+b;
  x=a;y=b;
 }
 return '<svg class="vb-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
  '<path d="'+d+'" stroke="#2c1209" stroke-width="5"/><path d="'+d+'" stroke="#ffd683" stroke-width="2"/></svg>';
}

export const city='/varda/varda.webp';
export const captain='/screens/last-key.jpg';
export function scenery(id,closing=false){
 if(closing&&id==='lastkey')return ['/screens/seventh-tooth.jpg','71% 20%'];
 if(id==='lastkey')return [captain,places[id].detail];
 if(id==='witness')return ['/shrine/art/ledger.webp','74% 38%'];
 if(id==='cistern'&&closing)return ['/shrine/art/flood.webp','30% 43%'];
 return [city,places[id].detail];
}
