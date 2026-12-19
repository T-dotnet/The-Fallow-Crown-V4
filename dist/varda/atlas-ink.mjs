import {plazaGold} from './plaza-gold.mjs';

const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const marked=(points,id)=>points.map(([x,y,k=1,r=0])=>
 `<use href="#va-${id}" transform="translate(${x} ${y}) rotate(${r}) scale(${k})"/>`).join('');

// Registration matches the common survey, including the little eastern
// arcade which lies beyond the edge of the Goldsmiths' Square inset.
function portico(){
 return `<defs>
  <pattern id="va-tile" width="7" height="4" patternUnits="userSpaceOnUse" patternTransform="skewX(21)">
   <path d="M0 0H7V4H0Z" fill="#a22d18"/>
   <path d="M.5 0V4M3.9 0V4M0 3.7H7" fill="none" stroke="#631812" stroke-width=".83"/>
   <path d="M1 3.3V.4H3.6M4.6 3.5V.5H6.8" stroke="#feae61" fill="none" stroke-width=".92"/>
  </pattern>
  <linearGradient id="va-pier">
   <stop stop-color="#ae6e36"/><stop offset=".29" stop-color="#f6d783"/><stop offset=".48" stop-color="#ffefc9"/>
   <stop offset=".75" stop-color="#dfac76"/><stop offset="1" stop-color="#824427"/>
  </linearGradient>
  <g id="va-column">
   <rect x="-2.5" y="0" width="5" height="38" fill="url(#va-pier)" stroke="#773412" stroke-width=".68"/>
   <path d="M-4-1H4L3 1L2 3H-2L-3 1ZM-3 35H3V37H4V39H-4V37H-3Z" stroke="#804619" fill="#fac66a" stroke-width=".56"/>
   <path d="M-2-1L0 2 2-1M-3 37H3" stroke="#fff2b4" stroke-width=".78" fill="none"/>
  </g>
  <g id="va-tree" stroke-linecap="round">
   <path d="M0 1Q-10-7-6-30L-7-44Q-4-54-4-68L0-85Q5-76 4-68L7-39L6-25Q10-10 0 1" fill="#071b13" opacity=".7"/>
   <path d="M-1-81L-4-59L-2-63L-5-42L-3-48L-6-36L-4-37L-6-21L-4-25L-4-7L-2-16L-1-10L0-59Z" fill="#51672b" opacity=".49"/>
   <path d="M-2-70L-1-76M-4-53L-3-56M-4-45L-2-51M-6-34L-4-39M-5-27L-2-36M-5-15L-4-18M1-22L2-27" fill="none" stroke="#c4ad40" stroke-dasharray="1.2 .75" stroke-width=".54"/>
   ${repeat(6,j=>{
    const color=['#708535','#d1b040','#0b130d','#061e16','#04100d','#4d5d21'][j];
    const needles=repeat(19,i=>{
     const x=(j-3)*1.83*Math.sin(.23+i*.14)+Math.sin(i*11+j);
     const y=-4-i*4.05+Math.cos(j+2*i);
     return 'M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+(i%2?.8:-.7)+' -'+(2+(i+j)%4);
    });
    return `<path d="${needles}" stroke="${color}" stroke-width=".65" stroke-dasharray="1.65 .7"/>`;
   })}
  </g>
 </defs>
 <g stroke-linejoin="round" opacity=".68">
  <path d="M587 665L637 644L681 655L654 669Z M646 688L691 662L747 669L693 700Z" fill="url(#va-tile)" stroke="#9d3319" stroke-width="1.3"/>
  <path d="M587 664L654 669L681 655M645 688L692 701L746 670" stroke="#ffe5a2" fill="none" stroke-width="1.9"/>
  <path d="M646 688L692 701L742 670L739 689Q727 679 710 704Q699 718 699 744L696 765L689 769L691 745C691 700 660 689 658 718L655 767L645 766Z" fill="#e5bf92" stroke="#9e6431" stroke-width="1"/>
  <g stroke="#9b5524" fill="none">
   <path d="M650 733C646 671 695 692 694 743M695 738Q698 690 740 679" stroke-width="2.85"/>
   <path d="M650 733C646 671 695 692 694 743M695 738Q698 690 740 679" stroke="#ffd86a" stroke-dasharray="2 .69" stroke-width="1.65"/>
   <path d="M647 690L693 705L740 676M647 694L693 709L740 680" stroke="#fff3ca" stroke-width="1.38"/>
   <path d="M648 693L692 707L740 678" stroke-width="1.6" stroke-dasharray="1.2 1.8"/>
  </g>
  ${marked([[651,727,1.14],[694,738,.92],[629,705,.65]],'column')}
  ${marked([[598,754,.91,-2],[610,783,1.56],[621,777,.96,3],[633,783,1.3],[640,784,.83]],'tree')}
  <path d="M640 631V650M635 639H645M687 648V666M681 655H693" fill="none" stroke="#fecd53" stroke-width="1.4"/>
 </g>`;
}

const devices=`<defs>
 <linearGradient id="va-leaf" x2=".35" y2="1">
  <stop stop-color="#fff5ae"/><stop offset=".32" stop-color="#e4a743"/><stop offset=".64" stop-color="#ffdd7e"/><stop offset="1" stop-color="#eda546"/>
 </linearGradient>
 <g id="va-stone" stroke-linejoin="round">
  <path d="M0-8L3-3L8 0L3 3L0 8L-3 3L-8 0L-3-3Z" fill="url(#va-leaf)" stroke="#631e13" stroke-width=".9"/>
  <circle r="4" stroke="#8b361c" stroke-width=".8" fill="#113537"/>
  <path d="M0-3L2 0L0 3L-2 0Z" fill="#fff5bc"/>
 </g>
 <g id="va-wave" stroke-linecap="round" fill="none">
  <path d="M-39-1Q-12-4-4-2M7 0Q19-3 38-2M-34 6Q-24 4-10 6M-6 6Q5 8 13 5M17 5L29 3M-18 8Q0 13 16 9" stroke="#f9bd54" stroke-width=".82"/>
  <path d="M-27 1L-17 0M-7 2L0 1M13 2L21 1M-17 4L-9 4M-5 9L1 9" stroke="#ffe5a2" stroke-width="1.08"/>
 </g>
 <g id="va-fall" fill="none" stroke-linecap="round">
  <path d="M-8 1Q-8 29-12 38M-4 0Q-1 15-7 32M0 2Q1 24-3 37M5 2Q8 26 6 31M9 4Q13 29 12 35" stroke="#c5eaf0" stroke-width=".97"/>
  <path d="M-5 5L-6 15M2 9L3 20M7 5L8 15M-10 27L-11 34M2 26L0 33M-23 40Q-15 43-5 42M-3 43L11 43M12 40Q21 42 27 38" stroke="#fff8db" stroke-width="1.1"/>
 </g>
 <path id="va-lance" d="M0-8L1-1L6 0 1 1 0 8-1 1-6 0-1-1Z" fill="#fff2a3"/>
 <g id="va-rose" stroke-linecap="round" fill="none">
  <circle r="33" stroke="#fff3a4" stroke-width="1.2"/>
  <circle r="39" stroke="#a9501d" stroke-width="2.6" stroke-dasharray="1 3.084"/>
  ${repeat(36,i=>`<path d="M0 44L1.25 51L0 ${i%3?68:88}L-1.25 51Z" transform="rotate(${10*i})" fill="#fff6aa"/>`)}
 </g>
</defs>`;

const gilt={
 witness:()=>marked([[304,188,1.1,-3],[335,193,1.4,-4]],'fall')+
  marked([[260,264],[181,372,.8],[337,373,.8],[267,152],[235,425,.7],[292,425,.7]],'lance'),
 cistern:()=>marked([[708,590,1.09,5],[805,590,1.33,-1],[885,593,1.08,-6]],'fall')+
  marked([[766,486],[792,507,1.2],[821,475],[691,649,.86],[784,663],[915,648,.72]],'wave')+
  '<path d="M620 465C629 544 901 574 959 468M627 441C675 383 928 391 960 456" stroke="#fff4b5" stroke-width="1.5" fill="none" stroke-dasharray="1.3 3.7"/>',
 glass:()=>marked([[548,44,1]],'rose')+
  marked([[590,135,.7],[679,85,1.25],[787,128],[859,158,.6],[569,234,.75],[733,181,.7],[723,280,.8]],'lance')+
  '<path d="M624 142Q665 70 735 139M620 170Q673 176 727 166M651 220Q727 131 819 217M727 180L727 287M659 219Q672 239 819 215" stroke="#fff4c7" stroke-width="1.18" fill="none" stroke-dasharray="4 2"/>',
 dye:()=>marked([[913,865,1.25,-5],[998,862,1.3,-8]],'fall')+
  marked([[964,924,.8],[1061,895,1.2],[873,920,.95]],'wave')+
  '<path d="M768 801Q808 778 854 799Q817 813 768 801M858 801Q903 785 938 805Q895 823 858 801M839 781Q875 767 895 778" fill="none" stroke="#aeceff" stroke-width="1.15" stroke-dasharray="5 3"/>',
 hospice:()=>marked([[1235,660,1.18,4],[1349,676,1.3,3],[1424,687,1.2,-1]],'fall')+
  marked([[1199,726,.82],[1267,807,.87],[1409,748,1.1],[1481,788],[1431,906,1.6],[1377,927,.95]],'wave')+
  marked([[1314,397,.9],[1313,455,.75],[1356,495,.94],[1278,734],[1434,806]],'lance'),
 lastkey:()=>marked([[1202,383,.8],[1298,427,1.2],[1377,399,.95],[1447,348,.7]],'wave')+
  marked([[1014,113],[1061,99,.95],[1289,146,.9],[1407,177,.75],[1531,18,1.3],[1501,87],[1562,87],[1412,338,.8]],'lance')+
  '<path d="M1139 247Q1268 224 1457 154M1138 264Q1279 233 1458 160" stroke="#ffef9a" stroke-width="1.45" stroke-dasharray="5.3 1.25" fill="none"/>'
};

// Vector inlays stay registered with the painted detail plates at every
// camera scale. Only draw district marks for known stops and roads.
export function districtGold(visible){
 const first=visible.includes('feast')||visible.includes('town');
 const market=first?`<svg x="0" y="522" width="646" height="419" viewBox="0 0 1557 1010" preserveAspectRatio="none">${plazaGold()}</svg>`:'';
 const gate=visible.includes('town')&&!visible.includes('dye')?portico():'';
 return devices+market+gate+'<g opacity=".76">'+visible.map(id=>gilt[id]?.()||'').join('')+'</g>';
}

// Scattered gilded stars on the dark manuscript ground. Leave the city
// itself clear, including small windows opened by a campaign bookmark.
const stars=[
 [46,101,.68],[169,87,1],[220,94,.48],[331,131,.7],[464,25,.9],[624,82,.48],[933,28,.93],[1287,91,.86],[1512,54,.71],
 [53,271,.47],[136,248,.64],[267,202,.9],[364,224,.48],[527,255,1],[801,202,.61],[1045,170,.67],[1378,191,.51],[1589,251,.8],
 [94,359,.68],[186,464,.93],[243,434,.51],[348,353,.45],[484,434,.73],[754,384,.49],[873,376,.91],[1056,396,.6],[1378,407,.7],[1591,446,.56],
 [389,554,.47],[521,540,.68],[771,579,.6],[810,542,.49],[883,590,.88],[1121,577,.8],[1316,526,.59],[1546,557,.73],
 [798,702,1],[820,716,.36],[748,775,.52],[919,716,.65],[1084,744,.55],[1256,672,.91],[1472,692,.7],[1579,767,.54],
 [684,865,.66],[844,872,.82],[1120,827,.72],[1360,847,.62],[1504,893,.89],[1614,820,.55]
];
export function nightGold(covered){
 const visible=stars.filter(([x,y])=>covered(x,y));
 if(!visible.length)return '';
 return `<defs>
  <g id="va-night" fill="#ffe5a8" stroke-linecap="round">
   <path d="M0-12L1.1-1.4L9 0L1 1.3L0 12L-1 1.3L-9 0L-1.1-1.4Z"/>
   <path d="M-5-5L5 5M-5 5L5-5" fill="none" stroke="#e4b362" stroke-width=".78"/>
   <circle r="6.8" fill="none" stroke="#ecbd6d" stroke-dasharray=".3 3.26" stroke-width="1.1"/>
   <circle r="1.64" fill="#fff3bc"/>
  </g>
 </defs><g opacity=".81">${marked(visible,'night')}</g>`;
}

// Acanthus and garnets on the outer edge of the 1672 × 941 city. This
// shares the sky sheet so it stays above the fog, below all touch targets.
export function borderGold(){
 return `<defs>
  <linearGradient id="va-brass" x2=".5" y2="1" spreadMethod="reflect">
   <stop stop-color="#b45618"/><stop offset=".22" stop-color="#ffd471"/>
   <stop offset=".55" stop-color="#ad4a12"/><stop offset=".82" stop-color="#ffde80"/><stop offset="1" stop-color="#a25022"/>
  </linearGradient>
  <pattern id="va-vine" patternUnits="userSpaceOnUse" width="104" height="32">
   <rect width="104" height="32" fill="#10213d"/>
   <path d="M-1 17Q25-8 52 17T105 17" fill="none" stroke="#ae5d1c" stroke-width="4"/>
   <path d="M-1 16Q25-9 52 16T105 16" fill="none" stroke="#ffe082" stroke-width="1.8"/>
   <g id="va-bud">
    <path d="M1 16Q11 10 14 8L10 13Q19 9 32 11Q21 14 16 21L16 18Q7 19 1 16M21 24Q19 17 35 12L30 17Q40 12 50 16Q41 16 36 22L37 19Q28 20 21 24Z" fill="url(#va-brass)" stroke="#ffcc64" stroke-width=".72"/>
    <path d="M6 16Q14 17 23 13M23 23Q27 17 41 16" fill="none" stroke="#ffe69b" stroke-width="1.2"/>
    <path d="M10 22Q16 22 20 29Q15 30 10 22" fill="#bf411e" stroke="#f9b84b"/>
    <circle cx="8" cy="22" r="2" fill="#fce392"/>
   </g>
   <use href="#va-bud" transform="translate(52 32) scale(1 -1)"/>
  </pattern>
  <g id="va-clasp">
   <circle r="26" stroke="#552516" stroke-width="4" fill="#162539"/>
   <circle r="24" stroke="url(#va-brass)" stroke-width="3.5" fill="none"/>
   <circle r="21" stroke="#fff1b5" stroke-dasharray="1 3.12" stroke-width="1.8" fill="none"/>
   ${repeat(8,i=>`<path transform="rotate(${i*45})" d="M0-5Q-10-11 0-20Q10-11 0-5L0-15Z" stroke="#ffcd69" fill="url(#va-brass)"/>`)}
   <circle r="7.7" fill="#a62c1c" stroke="#ffd476" stroke-width="2"/>
   <circle cx="-2.6" cy="-3" r="2" fill="#fff4b2"/>
  </g>
 </defs>
 <g data-varda-border="">
  <rect width="1672" height="32" fill="url(#va-vine)"/>
  <rect width="1672" height="32" fill="url(#va-vine)" transform="translate(1672 941) rotate(180)"/>
  <rect width="941" height="32" fill="url(#va-vine)" transform="translate(1672 0) rotate(90)"/>
  <rect width="941" height="32" fill="url(#va-vine)" transform="translate(0 941) rotate(-90)"/>
  <g fill="none" stroke="url(#va-brass)" stroke-width="5">
   <rect x="3" y="3" width="1666" height="935"/>
   <rect x="31" y="31" width="1610" height="879" stroke="#522112" stroke-width="9"/>
   <rect x="31" y="31" width="1610" height="879"/>
   <rect x="5" y="5" width="1662" height="931" stroke="#ffda84" stroke-width="1.4"/>
   <rect x="30" y="30" width="1612" height="881" stroke="#ffe091" stroke-width="1.4" stroke-dasharray="4 2"/>
  </g>
  ${marked([[28,28],[1644,28],[1644,913],[28,913],[836,17,.62],[836,924,.62],[17,470,.62],[1655,470,.62]],'clasp')}
 </g>`;
}

// The gold edge, red bole, tesserae and waystones follow one Bezier path.
// Only the small moving glint is drawn into the animation canvas.
export function roadGold({from,to,path,samples}){
 const n=Math.max(1,Math.floor(samples.length/30));
 const marks=Array.from({length:n},(_,i)=>{
  const [x,y]=samples[Math.floor((i+1)*samples.length/(n+1))];
  return [x.toFixed(2),y.toFixed(2),.78];
 });
 const ref='va-'+from+'-'+to;
 return `<g data-road="${from}-${to}" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <defs><path id="${ref}" d="${path}"/></defs>
  <use href="#${ref}" stroke="#431c14" stroke-opacity=".77" stroke-width="5.7"/>
  <use href="#${ref}" stroke="url(#va-leaf)" stroke-width="4.4"/>
  <use href="#${ref}" stroke="#9c4b1a" stroke-width="2.48"/>
  <use href="#${ref}" stroke="#fff4ac" stroke-width="1.76" stroke-dasharray="3.4 1.55"/>
  ${marked(marks,'stone')}
 </g>`;
}
