// Pen work for the binding and the brass tabs. No shared SVG IDs, so the
// same stamp can appear on the flyleaf, index and current page together.
import {icon} from './icons.mjs';

const svg=(body,view,cls='')=>'<svg class="di-'+cls+'" viewBox="'+view+'" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
const pair=(body,x)=>body+'<g transform="translate('+x+' 0) scale(-1 1)">'+body+'</g>';
const leaf=(d,fill='currentColor')=>'<path fill="'+fill+'" stroke="none" d="'+d+'"/>';
const line=(d,w=1.5)=>'<path d="'+d+'" stroke-width="'+w+'"/>';
const pearl=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="currentColor" stroke="none"/>';
const star=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+leaf('M0-8Q.9-.9 6 0Q.9.9 0 8Q-.9.9-6 0Q-.9-.9 0-8Z')+'</g>';

const curl=line('M1 15C24 19 42 13 54 7C70-1 75 13 69 16C65 18 62 13 65 11M32 16C48 17 51 24 61 24C73 24 78 15 85 15',1.25)+
 leaf('M25 14Q32 3 48 7Q40 7 37 10T25 14M50 20C56 20 57 16 53 14Q59 13 60 17Q59 22 50 20M29 17C35 24 46 26 49 23Q44 24 42 21T29 17M75 10Q75 3 83 3Q78 5 79 9T81 12Q79 12 75 10')+
 pearl(18,12,1.3)+pearl(73,5,1.35)+pearl(80,21,1.5);
export const flourish=svg(pair(curl,184)+star(92,14,1.22)+line('M85 14Q90 12 92 3Q94 12 99 14Q94 16 92 25Q90 16 85 14',.75),'0 0 184 28','flourish');

const tendril=line('M0 64Q1 28 22 24Q35 21 34 31C33 38 24 35 28 30M1 28C6 3 27 1 43 2L83 2M8 36Q10 19 29 11C40 6 42 19 36 18C32 18 34 14 35 14',1.5)+
 leaf('M5 6C14 8 15 18 20 18Q9 20 5 6M3 9Q13 23 3 33Q6 23 3 9M24 7C34 8 30 3 46 4Q40 10 24 7M10 44C19 33 11 31 25 27Q16 32 19 37T10 44M51 3Q66 17 76 6Q69 11 64 6T51 3');
export const corner=svg(tendril+'<g transform="matrix(0 1 1 0 0 0)">'+tendril+'</g>'+star(24,24,.82)+
 pearl(46,8,2)+pearl(8,46,2)+pearl(17,17,1.5),'0 0 84 84','corner');
export const corners='<div aria-hidden="true" class="di-corners">'+corner.repeat(4)+'</div>';

// Mara’s pen trails into the rule below her name.
export const signature=svg(
 line('M6 38Q0 42 4 35Q20 11 23 8C27 3 23 18 19 34L40 8C44 2 38 20 35 31Q32 44 43 29Q49 21 51 25C47 21 38 39 44 36Q48 35 53 24Q46 40 56 33L63 25L59 36Q67 20 70 25Q71 28 74 25M83 25C80 18 70 32 72 35Q76 40 84 24Q76 40 88 34L93 30',1.75)+
 line('M92 15Q106-1 104 16Q102 24 104 39Q117 14 131 5C155-7 121 18 109 18M124 32C136 26 130 21 125 27Q116 40 130 34L140 25L135 37Q153 16 147 29L144 36Q147 34 154 25L150 36Q170 15 162 30Q156 42 174 31M67 45Q141 38 187 42Q137 39 107 49',1.75)+
 line('M23 15L19 32M39 14L34 31M104 13Q102 25 104 36',2.45),
 '0 0 190 53','signature');

const arrow=line('M3 12H21M14 5L21 12L14 19',1.9)+leaf('M2 12L6 10V14Z');
const symbols={
 prev:'<g transform="translate(24 0) scale(-1 1)">'+arrow+'</g>',
 next:arrow,
 bookmark:line('M5 3H19V21L12 16L5 21Z',1.75)+star(12,9,.63),
 marked:leaf('M4 2H20V22L12 17L4 22Z')+'<g style="color:var(--di-star,#faf0cd)">'+star(12,9,.72)+'</g>',
 search:'<circle cx="10" cy="10" r="6.8" stroke-width="2"/>'+line('M15 15L22 22',2.5),
 index:line('M8 6H21M8 12H21M8 18H21',2)+star(3,6,.35)+star(3,12,.35)+star(3,18,.35),
 arc:line('M6 9L12 15L18 9',1.8),
 light:star(12,12,1.34)+star(5,6,.55)+star(19,17,.4),
 expand:line('M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',1.8),
 return:line('M5 6H15A6 6 0 0 1 15 18H8M10 1L4 6L10 11',1.7)
};
export const glyph=name=>Object.hasOwn(symbols,name)?svg(symbols[name],'0 0 24 24','glyph'):icon(name);

const sea=line('M13 40C20 37 23 43 30 40S39 43 49 39M18 45Q22 43 26 45T35 45T44 45',1.75);
const cypress=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+leaf('M0 0Q-10-2 0-25Q9-2 0 0M-1 0H1V4H-1Z')+'</g>';
const crest={
 play:line('M12 32Q32 8 52 32Q32 56 12 32',2)+'<circle cx="32" cy="32" r="10.6" stroke-width="1.5"/>'+
  leaf('M29 25L39 32L29 39Z')+star(32,14,.63)+star(32,50,.63),
 enemy:line('M17 29Q17 16 32 16Q47 16 47 29L43 44L36 48L36 36L41 31L34 33L32 44L30 33L23 31L28 36V48L21 44Z',2.05)+
  leaf('M19 26L28 27L32 19L36 27L45 26Q40 17 32 18Q23 17 19 26Z')+
  line('M14 30L22 41M50 30L42 41M28 52Q32 53 36 52',1.4),
 crown:line('M14 25L20 41Q32 38 44 41L50 25L40 32L32 17L24 32L14 25ZM20 45Q32 42 44 45M24 49Q32 47 40 49',2.3)+star(32,31,.85)+
  pearl(14,22,2)+pearl(32,14,2)+pearl(50,22,2),
 leaf:sea+cypress(20,35,.76)+cypress(26,35,.57)+cypress(44,34,.5)+
  line('M26 30L36 19L46 32L49 32M21 36Q27 33 37 36Q43 38 51 35M32 23L35 25L38 23',1.8)+star(27,18,.61),
 key:'<g transform="rotate(-45 32 32)">'+line('M21 32H50M42 32V39H45V36H49V40M29 29V35',2.5)+
  '<circle cx="16" cy="32" r="6" stroke-width="2"/>'+line('M21 28C16 20 29 20 24 28M21 36C16 44 29 44 24 36',1.7)+'</g>'+star(40,37,.7),
 amber:line('M32 12L45 22L48 35L32 52L16 35L19 22ZM19 22L32 26L45 22M16 35L27 35L32 52L37 35H48M27 35L32 26L37 35',1.7)+star(32,19,.58),
 shard:line('M24 13H40L48 25L39 33L43 41L28 51L14 31ZM24 13L28 51M40 13L34 28L28 31M14 31L24 28M38 40L28 39',1.9)+star(37,23,.64),
 nib:'<g transform="rotate(35 32 32)">'+line('M24 14H40V22L45 29L32 52L19 29L24 22ZM24 22H40M32 51V34',2)+
  '<circle cx="32" cy="31" r="3" stroke-width="1.7"/>'+line('M27 17H37')+'</g>',
 quill:line('M14 51Q24 35 43 20M20 42Q17 16 51 12C49 25 41 35 32 36L38 30Q29 36 20 42',2.2)+star(18,22,.58)+star(43,42,.83),
 seal:line('M21 30V23C21 9 43 9 43 23V30M19 30H45V45L32 52L19 45Z',2.9)+star(32,39,.82)
};
export function medallion(sign,gilt=false){
 const drawing=crest[sign]||crest.seal;
 const edge='<circle cx="32" cy="32" r="30" stroke-width="1.25"/><circle cx="32" cy="32" r="27.25" stroke-dasharray=".1 4.18" stroke-width="1.3"/>';
 return '<span class="di-coin di-face-'+sign+(gilt?' di-gilt':'')+'">'+svg(edge+drawing,'0 0 64 64','stamp')+'</span>';
}
