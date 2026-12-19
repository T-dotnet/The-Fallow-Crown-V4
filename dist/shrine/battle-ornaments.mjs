// The folio and the battle HUD share the same engraved gold leaf.
const plate=(cls,view,art,stretch=false)=>'<svg class="'+cls+'" viewBox="'+view+'"'+
  (stretch?' preserveAspectRatio="none"':'')+' aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+art+'</svg>';
const repeat=(n,render)=>Array.from({length:n},(_,i)=>render(i)).join('');
const leaf='url(#bh-leaf)';
// A climbing reed with a curled tip, gold veins and a pair of red berries.
// Both the woven field and the brighter edge embroidery use this drawing.
const reed=`<g id="bh-reed">
 <path fill="none" stroke="currentColor" stroke-width="1.3" d="M0 0C14 1 15-13 31-12S53 5 66-1 75-18 66-19 54-10 60-8Q65-6 66-12M22-11Q29-18 41-18Q51-18 54-25M39-9Q54-3 70-24"/>
 <path fill="currentColor" d="M3 0C14-3 6-14 20-18Q16-16 15-12L19-14Q14-3 3 0M19-7C31-13 33-5 42-4Q33 2 26-4L31-3Q25-7 19-7M25-13Q28-25 44-24Q41-23 37-20L42-21Q36-19 32-17ZM49-9C46-13 41-15 36-14Q40-17 44-16L42-18Q49-17 49-9M51-10Q53-22 67-25Q64-22 60-20L64-21Q59-16 51-10M74-7Q81-20 97-16Q90-14 87-12L91-12Q84-8 74-7M75-5Q86-10 103-4Q98-4 94-3L100-1Q82-1 75-5"/>
 <path fill="none" stroke="#462011" stroke-width=".8" d="M9-4 14-11M27-14 36-21M25-7 36-4M54-13 61-21M80-10 89-14"/>
 <circle cx="54" cy="-25" r="2.2" fill="#c13d25" stroke="currentColor"/>
 <circle cx="65" cy="-11" r="1.8" fill="currentColor"/><circle cx="20" cy="-18" r="1.35" fill="currentColor"/>
</g>`;
// The two outside corners of the open chapter plate mirror one engraving.
export const chapterCorners=plate('chapter-corner','0 0 143 100',`
 <defs>${reed}</defs>
 <g id="chapter-edge" color="#f4c575">
  <use href="#bh-reed" transform="translate(13 4) scale(1.2 -.92)"/>
  <use href="#bh-reed" transform="translate(4 13) rotate(90) scale(.82 .76)"/>
  <path d="M0 0Q7 3 14 1Q14 8 21 10Q12 12 10 21Q8 14 1 14Q3 7 0 0Z" fill="#7a2a17" stroke="#ffd682"/>
  <path d="M2 2Q9 3 13 12Q3 9 2 2M13 13Q21 13 23 23Q13 21 13 13Z" fill="#ffe9a1"/>
 </g>`)+plate('chapter-corner reflected','0 0 143 100','<use href="#chapter-edge"/>');
const weave=`<pattern id="bh-weave" patternUnits="userSpaceOnUse" width="124" height="82">
 <g color="#f4bf66" opacity=".54">
  <use href="#bh-reed" transform="translate(62 41) scale(.61 1.32)"/>
  <use href="#bh-reed" transform="translate(62 41) scale(-.61 1.32)"/>
  <use href="#bh-reed" transform="translate(62 41) scale(-.61 -1.32)"/>
  <use href="#bh-reed" transform="translate(62 41) scale(.61 -1.32)"/>
 </g>
 <g fill="none" stroke="#edbc60" stroke-width=".8"><path d="M0 41C25 41 49 18 62 0Q99 41 124 41Q99 41 62 82C49 64 25 41 0 41Z"/>
  <path d="M62 27Q71 27 69 34Q83 41 69 48Q71 55 62 55Q53 55 55 48Q41 41 55 34Q53 27 62 27Z"/>
 </g>
 <use href="#bh-star" fill="#f3cd77" transform="translate(62 41) scale(.7)"/>
</pattern>`;
export const metal=plate('bh-metals','0 0 1 1',`<defs>
 <linearGradient id="bh-leaf" x1="0" y1="0" x2="1" y2="1">
 <stop stop-color="#976022"/><stop offset=".18" stop-color="#ffe499"/><stop offset=".4" stop-color="#ce8a35"/>
 <stop offset=".62" stop-color="#ffecab"/><stop offset=".8" stop-color="#b87525"/><stop offset="1" stop-color="#f8ce75"/></linearGradient>
 <linearGradient id="bh-flag"><stop stop-color="#44121d"/><stop offset=".4" stop-color="#8f1b1b"/><stop offset=".6" stop-color="#58161d"/><stop offset="1" stop-color="#340d16"/></linearGradient>
 <linearGradient id="bh-damask"><stop stop-color="#801f1a"/><stop offset=".22" stop-color="#431822"/><stop offset=".41" stop-color="#131a27"/>
 <stop offset=".5" stop-color="#0b1b27"/><stop offset=".62" stop-color="#121a27"/><stop offset=".81" stop-color="#4f171c"/><stop offset="1" stop-color="#86291a"/></linearGradient>
 <radialGradient id="bh-green" cx=".49" cy=".35" r=".65">
 <stop stop-color="#16564d"/><stop offset=".5" stop-color="#073b38"/><stop offset="1" stop-color="#081d28"/></radialGradient>
 <path id="bh-star" d="M0 -12 1.2 -2.6 6.5 -6.5 2.6 -1.2 12 0 2.6 1.2 6.5 6.5 1.2 2.6 0 12 -1.2 2.6 -6.5 6.5 -2.6 1.2 -12 0 -2.6 -1.2 -6.5 -6.5 -1.2 -2.6Z"/>
 ${reed}${weave}</defs>`);
export const pennant=plate('bh-pennant','0 0 70 132',`
 <path d="M4 -2H66V93Q50 94 44 110L20 129L21 110L4 103Z" fill="url(#bh-flag)" stroke="${leaf}" stroke-width="1.8"/>
 <path d="M8 0V101L25 108L23 122L41 108Q47 94 62 90V0M21 110Q29 107 34 100L44 110" fill="none" stroke="#cf8736" stroke-width=".8"/>
 <g fill="${leaf}" stroke-linejoin="round"><path d="M34 14 29 24 20 18 24 30H46L50 18 41 24 36 14Z"/>
 <path d="M24 32H46V34H24ZM33 16V9H37V16ZM30 11H40V13H30Z"/>
 <path d="M33 42H37V54L50 55V58L38 59 37 92 35 103 33 92 32 59 20 58V55L33 54Z"/>
 <circle cx="35" cy="40" r="3"/><path id="bh-laurel" d="M31 87Q17 83 16 67Q19 81 31 85ZM26 83Q17 84 15 78Q20 78 26 83M28 82Q21 77 25 72Q24 78 28 82M21 79Q20 71 23 67Q23 77 21 79M17 76Q10 72 12 65Q17 71 17 76Z"/>
 <use href="#bh-laurel" transform="translate(70 0) scale(-1 1)"/></g>
 <path d="M26 27H44M35 58V92" stroke="#6b351c" fill="none" stroke-width="1"/>
 <g fill="#fff1bc"><use href="#bh-star" transform="translate(35 56) scale(.47)"/></g>`);
const cap='M2 62V33Q2 19 14 13Q23 8 27 2Q31 8 40 13Q52 19 52 33V62Z';
export const arch=plate('bh-arch','0 0 54 64',`
 <path d="${cap}" fill="none" stroke="#4a250f" stroke-width="4"/>
 <path d="${cap}" fill="none" stroke="${leaf}" stroke-width="2.6"/>
 <path d="M4 61V33Q4 20 16 14Q23 10 27 5Q31 10 38 14Q50 20 50 33V61" stroke="#ffe59e" stroke-width=".68" fill="none"/>
 <path d="M0 62H54M0 34H5M49 34H54" stroke="#ffdc84" stroke-width="1.5"/>
 <path d="M2 27 5 33 2 39-1 33ZM52 27 55 33 52 39 49 33Z" fill="${leaf}"/>
 <path d="M2 30 3.5 33 2 36 .5 33ZM52 30 53.5 33 52 36 50.5 33Z" fill="#9d2817"/>`,true);
export const divider=plate('bh-rail-star','0 0 30 66',`
 <path d="M15 6V60" stroke="${leaf}"/>
 <g fill="${leaf}">
  <path id="bh-plume" d="M15 2 17 10 15 16 13 10ZM14 19Q5 17 5 10Q12 12 14 19M16 19Q18 12 25 10Q25 17 16 19M14 24Q6 23 3 18Q12 18 14 24M16 24Q18 18 27 18Q24 23 16 24"/>
  <use href="#bh-plume" transform="translate(0 66) scale(1 -1)"/>
  <use href="#bh-star" transform="translate(15 33)"/>
  <path d="M15 29 17.2 33 15 37 12.8 33Z" fill="#861d19"/>
 </g>`);
export const gildedSun=plate('bh-sun','0 0 54 54',`
 <circle cx="27" cy="27" r="25" stroke="${leaf}" stroke-width="1.5" fill="#12171e"/>
 <g fill="${leaf}">${repeat(16,i=>'<path transform="rotate('+i*22.5+' 27 27)" d="'+(i%2?'M27 5 29 15 25 15Z':'M27 2 31 16 23 16Z')+'"/>')}
 <circle cx="27" cy="27" r="11.5"/></g>
 <g fill="none" stroke="#513217" stroke-width="1.3" stroke-linecap="round">
 <path d="M18 24Q22 21 25.5 24L25 30 27 31M29 24Q33 21 36 24M20 26Q22 28 24 26M30 26Q32 28 34 26M24 33Q27 34 30 33"/></g>`);
const topEdge='M0 8H377C421 8 412 21 474 21H726C788 21 779 8 823 8H1200';
export const brocade=plate('bh-brocade','0 0 1200 200',`
 <path d="${topEdge}V200H0Z" fill="url(#bh-damask)"/>
 <path d="${topEdge}V200H0Z" fill="url(#bh-weave)" class="bh-weave" opacity=".11"/>
 <path d="${topEdge}" fill="none" stroke="${leaf}" stroke-width="2"/>
 <path d="${topEdge}" transform="translate(0 4)" fill="none" stroke="#ecd186" stroke-width=".85" opacity=".59"/>
 <path d="M0 191H1200M0 196H1200" fill="none" stroke="${leaf}" stroke-width="1.1"/>
 <g class="bh-sprays" color="#e8b358">
  <use href="#bh-reed" transform="translate(385 12) scale(-1.04 -.86)"/>
  <use href="#bh-reed" transform="translate(813 12) scale(1.04 -.86)"/>
  <use href="#bh-reed" transform="translate(815 12) scale(-.78 -.54) rotate(-13)"/>
  <use href="#bh-reed" transform="translate(383 12) scale(.78 -.54) rotate(-13)"/>
  <use href="#bh-reed" transform="translate(1197 191) scale(-1.58 1.48)"/>
  <use href="#bh-reed" transform="translate(1197 13) scale(-1.58 -1.48)"/>
  <use href="#bh-reed" transform="translate(343 191) scale(-.74 .67)"/>
  <use href="#bh-reed" transform="translate(347 191) scale(.74 .67)"/>
 </g>`,true);
// The same small jewel caps the selected order and the character arches.
export const orderFrame=plate('bh-order-frame','0 0 144 86',`
 <path d="M1 17 15 3H59L72 1 85 3H129L143 17V69L129 83H85L72 85 59 83H15L1 69Z" fill="url(#bh-green)" stroke="${leaf}" stroke-width="1.45"/>
 <path d="M5 19 18 7H126L139 19V67L126 79H18L5 67Z" fill="none" stroke="#ffe6a1" stroke-width=".75" opacity=".63"/>
 <g fill="${leaf}"><path d="M72 0 79 5 72 10 65 5ZM72 76 79 81 72 86 65 81Z"/>
  <path id="bh-bud" d="M3 44Q6 30 15 28Q13 37 7 40Q16 34 21 40Q16 48 9 44Q15 48 14 56Q6 54 3 44Z"/>
  <use href="#bh-bud" transform="translate(144 0) scale(-1 1)"/>
 </g>
 <path d="M72 2 75 5 72 8 69 5ZM72 78 75 81 72 84 69 81Z" fill="#95271c"/>`,true);
const seal='M110 3Q115 14 131 21Q149 29 151 52Q174 53 187 76Q195 92 217 102Q195 112 187 128Q174 151 151 152Q149 175 131 183Q115 190 110 201Q105 190 89 183Q71 175 69 152Q46 151 33 128Q25 112 3 102Q25 92 33 76Q46 53 69 52Q71 29 89 21Q105 14 110 3Z';
export const judgment=plate('bh-judgment','0 0 220 204',`
 <g fill="none" stroke="currentColor">
 <path id="bh-spark" d="M78 53 61 47 59 39 48 41 45 37 30 42 21 49 15 48 6 57M59 39 56 32 59 27 56 20M48 41 48 47 51 49 53 58M37 139 22 150 25 155 18 163 16 172 9 177M22 150 16 147 12 151 1 148M47 140 48 156 44 159 51 171 48 184" stroke-width="1.1"/>
 <use href="#bh-spark" transform="translate(220 0) scale(-1 1)"/></g>
 <path d="${seal}" fill="url(#bh-green)" stroke="#482115" stroke-width="4"/>
 <path d="${seal}" fill="none" stroke="${leaf}" stroke-width="2.1"/>
 <path d="${seal}" fill="none" stroke="#ffde8d" stroke-width=".8" transform="translate(4 4) scale(.963)"/>
 <g fill="${leaf}"><use href="#bh-star" transform="translate(110 20) scale(.5)"/><use href="#bh-star" transform="translate(110 176)"/>
 <use href="#bh-star" transform="translate(32 102) scale(.6)"/><use href="#bh-star" transform="translate(188 102) scale(.6)"/>
 <path d="M10 102 26 100 30 102 26 104ZM210 102 194 100 190 102 194 104Z"/></g>`);
