// Engraved borders use the same gilt stops at every resolution. Shapes
// belong to the HUD only and never intercept a tile or a portrait tap.
const plate=(cls,view,art,stretch=false)=>'<svg class="'+cls+'" viewBox="'+view+'"'+
  (stretch?' preserveAspectRatio="none"':'')+' aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+art+'</svg>';
const repeat=(n,render)=>Array.from({length:n},(_,i)=>render(i)).join('');
const leaf='url(#bh-leaf)';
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
 <g id="bh-sprig" fill="${leaf}">
 <path d="M0 0Q15 -4 23 -16Q17 -4 8 -1Q30 -4 46 2Q58 7 73 4Q59 9 44 4Q28 -2 0 2Z"/>
 <path d="M5 -1C14 -6 5 -11 16 -14C12 -11 18 -6 5 -1M15 -2C25 -7 18 -17 29 -20C24 -14 30 -9 15 -2M22 0C27 -1 30 -13 40 -10C35 -9 35 -3 22 0M27 0C37 1 32 9 43 12C38 6 46 1 27 0M18 1C25 5 19 9 31 12C26 9 32 4 18 1M9 0C16 1 11 8 19 9C16 6 18 4 9 0"/>
 <path d="M39 -1C50 -5 54 4 62 2Q56 5 48 2Q44 -1 39 -1M38 -2Q46 -12 52 -6Q48 -8 46 -5Q44 -2 38 -2"/>
 </g></defs>`);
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
 <path d="M0 62H54M0 34H5M49 34H54" stroke="#ffdc84" stroke-width="1.5"/>`,true);
export const divider=plate('bh-rail-star','0 0 30 66',`<path d="M15 5V61" stroke="${leaf}"/><use href="#bh-star" fill="${leaf}" transform="translate(15 33)"/>`);
export const gildedSun=plate('bh-sun','0 0 54 54',`
 <circle cx="27" cy="27" r="25" stroke="${leaf}" stroke-width="1.5" fill="#12171e"/>
 <g fill="${leaf}">${repeat(16,i=>'<path transform="rotate('+i*22.5+' 27 27)" d="'+(i%2?'M27 5 29 15 25 15Z':'M27 2 31 16 23 16Z')+'"/>')}
 <circle cx="27" cy="27" r="11.5"/></g>
 <g fill="none" stroke="#513217" stroke-width="1.3" stroke-linecap="round">
 <path d="M18 24Q22 21 25.5 24L25 30 27 31M29 24Q33 21 36 24M20 26Q22 28 24 26M30 26Q32 28 34 26M24 33Q27 34 30 33"/></g>`);
const topEdge='M0 8H377C421 8 412 21 474 21H726C788 21 779 8 823 8H1200';
export const brocade=plate('bh-brocade','0 0 1200 200',`
 <path d="${topEdge}V200H0Z" fill="url(#bh-damask)"/>
 <path d="${topEdge}" fill="none" stroke="${leaf}" stroke-width="1.5"/>
 <path d="M383 8Q427 8 452 33Q471 50 482 30M817 8Q773 8 748 33Q729 50 718 30M0 186H289Q305 186 318 190H882Q895 186 911 186H1200" fill="none" stroke="${leaf}" stroke-width="1"/>
 <use href="#bh-sprig" transform="translate(245 179) scale(1.38)"/><use href="#bh-sprig" transform="translate(955 179) scale(-1.38 1.38)"/>
 <use href="#bh-sprig" transform="translate(449 31) scale(.95) rotate(23)"/>
 <use href="#bh-sprig" transform="translate(751 31) scale(-.95 .95) rotate(23)"/>
 <g fill="${leaf}"><use href="#bh-star" transform="translate(600 165)"/><use href="#bh-star" transform="translate(350 162) scale(.8)"/><use href="#bh-star" transform="translate(850 162) scale(.8)"/></g>`,true);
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
