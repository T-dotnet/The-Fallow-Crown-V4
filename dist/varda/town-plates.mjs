import {workshopMark} from './town-inlay.mjs';

// The shop signs are painted on both sides of the same pierced brass frame.
// Their emblems double as the large illustrations in the shop and job book.
const gold='url(#bh-leaf)';
const tips=Array.from({length:32},(_,i)=>'<path transform="rotate('+i*11.25+')" d="M-2-65L0-69L2-65L0-61Z"/>').join('');
const field=`
 <circle r="79" fill="#351617" stroke="${gold}" stroke-width="2"/>
 <circle r="75" fill="${gold}"/>
 <circle r="72" fill="url(#bh-green)" stroke="#784426"/>
 <circle r="69" fill="url(#bh-weave)" opacity=".3"/>
 <g fill="${gold}">${tips}</g>
 <circle r="59" stroke="${gold}" fill="#111e27" stroke-width="2"/>
 <circle r="56" stroke="#845633" fill="#28181e"/>
 <path d="M-39-39L0 0L-4-56L10-56L0 0L33-45L45-34L0 0L56-7L56 8L0 0L41 38L31 46L0 0L6 55H-6L0 0L-38 41L-49 29L0 0L-55 8V-7L0 0L-47-30Z" fill="#903835" opacity=".38"/>`;
const pennons=[-1,1].map(side=>`<g transform="scale(${side} 1)" fill="${gold}">
 <path d="M42 61Q72 56 84 24Q81 56 42 61M69 49Q76 34 92 36Q89 44 80 43L85 42Q74 42 69 49M79 39Q75 21 91 17Q84 23 85 31ZM74 21Q71 10 84 2L81 10L88 5Q86 17 74 21Z"/>
 <path d="M52 60Q65 47 82 52Q70 64 61 58L69 56Z"/>
 <path d="M5 72Q35 66 49 58L43 65Q19 77 5 72M38 67Q45 55 62 60L57 62L63 65Z"/>
 <circle cx="49" cy="65" r="4" fill="#b62e22" stroke="${gold}"/>
</g>`).join('');
const bottle=`
 <g transform="rotate(11 -9 9)" stroke-linejoin="round">
 <path d="M-10-35L-13-49H14L11-35Z" fill="#95582c" stroke="${gold}" stroke-width="3"/>
 <path d="M-8-46H7L-1-43L-8-42Z" fill="#ffd57e"/>
 <path d="M-14-27V-17C-48 0-39 34-20 43H20C39 34 48 0 14-17V-31Z" fill="#276778" stroke="${gold}" stroke-width="3"/>
 <path d="M-29 4Q-7-3 7 2Q23 7 31 3Q39 26 20 40H-20Q-37 24-29 4Z" fill="#b63319"/>
 <path d="M-26 6Q-17-1 4 2L26 7L-1 8ZM-29 12L-23 24L-6 35L-16 35Q-31 24-29 12Z" fill="#ffb437"/>
 <path d="M-7-25V-13Q-26-3-28 2L-14 0L-2-13L-3-25ZM23-5L30 1L26-8L16-15Z" fill="#abfafa"/>
 <path d="M-18-37H18V-28H-18ZM-25 37H23L21 45H-21Z" fill="${gold}"/>
 <path d="M-12-28Q0-18 12-28L0-4Z" fill="${gold}"/>
 <circle cy="16" r="16" fill="#69141f" stroke="${gold}" stroke-width="2"/>
 <path d="M-4 5H4V12H11V20H4V27H-4V20H-11V12H-4Z" fill="${gold}"/>
 </g>
 <path d="M-38-34L-35-25L-26-21L-35-19L-38-10L-40-19L-49-21L-40-25ZM39-24L40-17L47-15L40-13L39-6L37-13L31-15L37-17Z" fill="#ffe586"/>`;
const barrel=`
 <path d="M-30-33Q-41-1-30 31Q0 48 30 31Q41-1 30-33Z" fill="#914023" stroke="${gold}" stroke-width="2"/>
 <path d="M-26-28Q-35-6-29 26L-18 32Q-22-4-15-28ZM-8 36L2 38L7-27H-8Z" fill="#d5732a"/>
 <path d="M11-27Q12 6 9 35L23 31Q30 5 24-26Z" fill="#511c1b"/>
 <path d="M-35-12Q-2 2 35-12V-21Q0-9-35-21ZM-35 25Q1 38 35 24V15Q0 27-35 15Z" fill="${gold}"/>
 <ellipse cy="-33" rx="30" ry="9" fill="#59251e" stroke="${gold}" stroke-width="4"/>
 <path d="M-24-32Q-2-41 23-32Q1-23-24-32Z" fill="#53cfc9"/>
 <circle cy="8" r="11" fill="#135655" stroke="${gold}" stroke-width="3"/>
 <path d="M-8 1L-1 5V24Q-8 31-13 21V17L-17 19L-20 14L-8 11Z" fill="${gold}"/>
 <path d="M-10 16Q-9 23-5 22" stroke="#6b2818" stroke-width="2" fill="none"/>
 <path d="M-12-43L-6-54L-1-43L-6-39ZM15-46L18-52L22-46L19-42ZM-14 28Q-1 43-15 43Q-25 43-14 28Z" fill="#9cfff0"/>`;
const crown=`
 <g transform="translate(-1 5)">
 <path d="M-37-15L-29-10Q-15-37 0-37Q17-36 31-11L38-16L26 21H-25Z" fill="#a41a23" stroke="#e5a354" stroke-width="2"/>
 <path d="M-20-10Q-18-30 0-34L-10-20L-6-1Z" fill="#f65b32"/>
 <path d="M-4-51H4V-45H11V-39H4V-31H-4V-39H-11V-45H-4Z" fill="${gold}"/>
 <path d="M-43-23L-30-17L-23-5L-16-20L-9-9L0-32L9-9L16-20L23-5L30-17L43-23L30 15Q0 7-30 15Z" fill="${gold}"/>
 <path d="M-31 11Q0 2 31 11L28 25Q0 17-28 25Z" fill="#931b1d" stroke="${gold}" stroke-width="3"/>
 <g fill="#e7ffeb"><circle cx="-21" cy="16" r="3"/><circle cx="21" cy="16" r="3"/><circle cy="13" r="4"/></g>
 <path d="M0-18L8-5L0 5L-8-5ZM-30-10L-20-1L-23 6L-30 2ZM30-10L20-1L23 6L30 2Z" fill="#156969"/>
 <path d="M0-16L-1-6L-5-5ZM-22-1L-25 1L-28-6ZM26-5L27 0L22 2ZM-29 26L-20 32L-26 37L-32 32ZM29 26L20 32L26 37L32 32Z" fill="#fff2bc"/>
 </g>`;
const pictures={market:bottle,tavern:barrel,jobs:crown,workshop:workshopMark};
export function seal(id){
 return '<svg aria-hidden="true" viewBox="-94 -82 188 165" class="shop-seal">'+field+pennons+pictures[id]+'</svg>';
}
export function chain(){
 const links=Array.from({length:14},(_,i)=>'<rect x="-4" y="'+(i*14)+'" width="8" height="18" rx="4" fill="none" stroke="'+gold+'" stroke-width="2.6"/><path d="M0 '+(i*14-3)+'v11" stroke="'+gold+'" stroke-width="3"/>').join('');
 return '<svg aria-hidden="true" class="chains" viewBox="0 0 140 216"><g transform="translate(46 0) rotate(7)">'+links+'</g><g transform="translate(94 0) rotate(-7)">'+links+'</g></svg>';
}
