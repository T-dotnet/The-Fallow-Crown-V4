// Repoussé emblems for the shop door, the artisan's patterns and Mara's bag.
// The key, cabochon and sun clasp repeat the fittings on the actual models.
const leaf='url(#bh-leaf)';
const burst=(cx,cy,n,r)=>
 '<g transform="translate('+cx+' '+cy+')" fill="'+leaf+'">'+Array.from({length:n},(_,i)=>
 '<path transform="rotate('+i*360/n+')" d="M-2 -'+r+'l2 -6 2 6 -2 4Z"/>').join('')+'</g>';
const turquoise=['#0c5554','#28bcb0'];
const stone=(x,y,r,[base,facet]=['#891e1a','#e74120'])=>'<g transform="translate('+x+' '+y+') scale('+r/9+')">'+
 '<circle r="9" fill="'+base+'" stroke="'+leaf+'" stroke-width="3"/><path d="M-5-3L0-7 6-1 1 4-6 2Z" fill="'+facet+'"/>'+
 '<path fill="#fff0ac" d="M-4-2L0-6 2-3-3 0Z"/></g>';
const hide=`
 <path d="M-37-31L-24-44Q0-24 24-44L37-31Q13-7 30 14L41 27L26 41L11 31L0 45L-11 31L-26 41L-41 27L-30 14Q-13-7-37-31Z"
  fill="#964021" stroke="${leaf}" stroke-width="3"/>
 <path d="M-33-31L-24-40Q-1-24 24-40L33-31L16-18L21-18L14-6L18-9L17 4L23 23L10 17L1 36L-8 14L-24 26L-15 5L-21 9L-16-11L-22-10L-17-16Z" fill="#d77c35"/>
 <path d="M-25-33L-10-26L-16-26L-8-13L-15-17ZM0-28L9-29L2-23L-6-26ZM24-33L16-17L10-11L12-22ZM-12 3L-16 17L-7 8ZM5 9L-1 27L-4 11Z" fill="#ffd080"/>
 <path d="M-33 24L-28 32L-19 27M28-36L30-31L24-26M13 26L23 33L30 29" fill="none" stroke="#ffdb87" stroke-dasharray="3 2" stroke-width="2"/>`;
export const workshopMark=hide+`
 <g transform="rotate(38)" fill="${leaf}" stroke-linejoin="round" stroke="#4a2214" stroke-width="2">
 <path d="M-6-28H6L8 43L0 49L-8 43Z"/><path d="M-3-12H3V39L0 43L-3 39Z" fill="#77351f" stroke="none"/>
 <path d="M-30-42H-14V-37H10Q26-36 35-16L15-21L3-14H-14V-11H-30Z"/>
 <path d="M-26-38H-18V-16H-26ZM-14-32H12L24-24L11-26L1-20H-14Z" fill="#294454" stroke="none"/>
 <path d="M-26-38H-18V-35L-25-21ZM-12-32H3L-4-26L-12-24Z" fill="#daf6f6" stroke="none"/>
 </g>
 <g fill="#fff2b6"><use href="#bh-star" x="-22" y="-6"/><use href="#bh-star" x="34" y="6"/></g>`;
const horn=`
 <path d="M19 41L-7 27Q15 19 6 4Q-5-9-16 4Q-25 20-7 22C-36 27-46-3-34-23C-14-58 34-39 41-7Q46 18 19 41Z"
  fill="#c68646" stroke="${leaf}" stroke-width="3"/>
 <path d="M-8 19Q-26 24-32 6C-41-40 19-52 34-12L28-4Q18-24 0-20Q-27-15-19 9Z" fill="#fff1bb"/>
 <path d="M-29 7L-20-4L-21 2ZM-35-4L-21-12L-23-9ZM-30-19L-11-20L-17-17ZM-19-30L-1-24L-7-22ZM-4-35L10-25L4-25ZM13-33L20-21L13-24Z" fill="#965329"/>
 <path d="M16-9L31-22L38-9L17 2ZM19 7L41 1L38 15L14 19Z" fill="#ffde95"/>
 <path d="M-8 27L6 17L28 30L19 42Z" fill="${leaf}"/><path d="M0 27L7 22L22 31L18 36Z" fill="#7a311d"/>`;
const mantle=`
 <path fill="#843d23" stroke="${leaf}" stroke-width="3" d="M-38-12Q-26-44-5-37Q23-34 40-9L47 19L32 10L37 26L24 20L26 38L12 29L8 43L-4 30L-17 42L-18 24L-30 34L-27 18L-44 26Z"/>
 <path fill="#d98941" d="M-40 17L-34-15L-20-31L-17-12L-12-22L-5-5L3-37L25-23L17-12L27-16L39-5L42 11L23 0L30 15L12 7L20 22L8 19L6 31L-14 19L-14 28L-19 17L-24 21L-23 6Z"/>
 <path fill="#ffce81" d="M-32-16L-17-30L-28-8L-29-14L-38 2ZM-12-31L-4-36L-8-10ZM0-24L7-36L20-22L10-25L22-13L12-18L10-14ZM18-6L26-9L35 1ZM-1 12L10 21L3 22Z"/>
 <path fill="#351e20" d="M-30-16Q-16 4 30-27L32-20Q-19 9-32-9Z"/>
 <path fill="#fff3c7" d="M-31-8L-24-5L-28 5ZM-5-4L1-6L0 7ZM5-8L11-10L11 1ZM16-13L22-16L22-5ZM25-17L31-20L31-9Z"/>
 ${burst(-15,-5,10,12)}${stone(-15,-5,10,turquoise)}`;
const key=`
 <path fill="${leaf}" d="M-4-6H4V8H14V14H10V18H14V24H-4Z"/>
 <circle cy="-12" r="13" fill="${leaf}"/>${stone(0,-12,8)}`;
const shield=`
 <path fill="#132d45" stroke="${leaf}" stroke-width="5" d="M-36-31Q-13-33 0-44Q13-33 36-31L32 6Q28 26 0 45Q-28 26-32 6Z"/>
 <path fill="#34617a" d="M-29-25Q-12-28 0-36V35Q-22 20-24 6Z"/>
 <path fill="none" stroke="#dbb66c" stroke-dasharray="3 4" stroke-width="2" d="M-28-24L-24 4Q-24 19 0 36Q24 19 24 4L28-24"/>
 ${key}`;
const buckler=`
 <circle r="45" fill="${leaf}" stroke="#f7cb80" stroke-width="2"/>
 <circle r="37" fill="#7b321e" stroke="#42251d" stroke-width="2"/>
 <g fill="none" stroke="#ffebac" stroke-width="2.1">
 ${Array.from({length:16},(_,i)=>'<path transform="rotate('+i*22.5+')" d="M-6-36L1-30L8-36"/>').join('')}</g>
 <circle r="28" fill="#102939" stroke="${leaf}" stroke-width="3"/>
 <path d="M0-26A26 26 0 0 0 0 26Z" fill="#275070"/>
 <g transform="scale(.88)">${key}</g>`;
const hilt=tones=>`
 <path fill="${leaf}" stroke="#462322" d="M-5 12H5L6 43L0 49L-6 43Z"/>
 <path fill="#713223" d="M-3 20H3V39H-3Z"/><path d="M-4 27L4 24M-4 33L4 30M-4 39L4 36" stroke="#ffc465" stroke-width="2"/>
 <path fill="${leaf}" stroke="#4c2a1e" d="M-21 6L-4 10L19 6L23 12V19H17V15L5 19H-5L-17 15V20H-24V12Z"/>
 ${stone(0,14,7,tones)}`;
const blade=`<g transform="rotate(37) scale(1.12)">
 <path d="M-8 13L-7-34L0-48L7-34L8 13Z" fill="#e3fcf7" stroke="#55828b"/>
 <path d="M0-47L7-34L8 12H0Z" fill="#80a8c4"/>
 <path d="M-3 9L0-35L3 9Z" fill="#135684"/>${hilt()}</g>`;
const fang=`<g transform="rotate(25) scale(1.08)">
 <path d="M-7 14Q-15-28 15-49Q3-24 9 12Z" fill="#fff2bd" stroke="${leaf}" stroke-width="3"/>
 <path d="M-3 9Q-10-15 8-36Q0-19 4-10L0-14Q-4-5 5-2L-1-3L3 10Z" fill="#16857d"/>${hilt(turquoise)}</g>`;
const icons={hide,horn,blade,shield,fenhide:mantle,ringguard:buckler,hornblade:fang,watchblade:blade,watchshield:shield};
export function inlay(id){
 return '<svg class="mn-inlay" viewBox="-53 -53 106 106" aria-hidden="true" focusable="false" stroke-linejoin="round">'+icons[id]+'</svg>';
}
