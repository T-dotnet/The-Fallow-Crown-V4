// Shared engraving and type for the two editions. The brass comes from
// the shrine's single set of paint servers, mounted once beside the field.
import {icon} from '../shrine/icons.mjs';
import {arch} from '../shrine/battle-ornaments.mjs';
import {marks,headshot} from './gear.mjs';

export const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const symbols={focus:'targets',arts:'magic',bag:'tonic',pin:'arrow',repair:'mallet',menu:'options',list:'quill',
 'rotate-left':'replay','rotate-right':'replay',details:'inspect',auto:'play','stop-auto':'pause',
 forecast:'enemy',guide:'info',oath:'guard',dressing:'health',hammer:'mallet',channel:'tempest',relay:'quill'};
export const glyph=id=>id==='hour'?hourMark:icon(marks[id]||symbols[id]||id);
const svg=(name,box,art)=>'<svg class="'+name+'" viewBox="'+box+'" aria-hidden="true" focusable="false">'+art+'</svg>';
const leaf='url(#bh-leaf)';
const ticks=Array.from({length:12},(_,i)=>
 '<path transform="rotate('+i*30+')" d="M0 -25 1.4 -23 0 -20 -1.4 -23Z"/>').join('');

// A crowned hourglass within a clock face. Repeat the clock at each end
// of a gilded frieze to connect the command tray to the field standard.
const face=`<g fill="${leaf}">
 <circle r="27" fill="#101e2c" stroke="${leaf}" stroke-width="1.5"/>${ticks}
 <circle r="19.5" fill="#173838" stroke="#d59751" stroke-width="1"/>
 <path d="M-11-14H11V-11H-11ZM-11 11H11V14H-11ZM-9-10H9Q9-4 2 0Q9 4 9 10H-9Q-9 4-2 0Q-9-4-9-10"/>
 <path fill="#52222a" d="M-7-9H7Q7-4 0 0Q7 4 7 9H-7Q-7 4 0 0Q-7-4-7-9"/>
 <path fill="#ffebae" d="M-5-6H5Q4-3 0-1Q-4-3-5-6M-5 8 0 4 5 8ZM0 0 1 2 0 3-1 2Z"/>
</g>`;
export const standard=svg('hour-standard','0 0 72 128',`
 <path d="M3 -5H69V101Q55 101 36 126Q17 101 3 101Z" fill="url(#bh-flag)" stroke="${leaf}" stroke-width="2"/>
 <path d="M7 -3V97Q19 98 36 119Q53 98 65 97V-3" fill="none" stroke="#daa350"/>
 <path d="M11 0H61V94L36 112 11 94Z" fill="url(#bh-weave)" opacity=".22"/>
 <g fill="${leaf}"><path d="M34 5H38V10H42V13H38V17L44 24 53 15 48 31H24L19 15 28 24 34 17V13H30V10H34Z"/>
 <path d="M24 32H48V34H24ZM36 93 40 100 36 111 32 100ZM18 91Q30 91 32 101Q22 101 18 91M54 91Q42 91 40 101Q50 101 54 91"/>
 <path d="M36 20 39 25 36 29 33 25Z" fill="#164647"/></g>
 <g transform="translate(36 63)">${face}</g>`);
const frond=`<g fill="${leaf}"><path d="M0 18H64Q75 18 89 7Q86 15 67 18L89 20Q82 24 71 20L0 19Z"/>
 <path d="M45 17Q34 16 29 9Q41 8 45 17M53 17Q48 8 40 6Q57 4 60 17M65 15Q65 6 75 1Q74 10 65 15M33 20Q27 28 17 27Q21 20 33 20M61 21Q51 30 41 27Q47 19 61 21M71 21Q77 23 80 32Q70 28 71 21"/>
 <path d="M9 18 16 14 23 18 16 22Z" stroke="#e8b566" fill="#8c2424"/>
 <circle cx="49" cy="18" r="2.6" fill="#8be8cc" stroke="#f5ca7a"/></g>`;
export const frieze=svg('hour-frieze','0 0 212 36',frond+
 '<g transform="translate(212 0) scale(-1 1)">'+frond+'</g>'+
 '<g transform="translate(106 18) scale(.63)">'+face+'</g>');

// Heraldic portraits identify each enemy family at timeline size. Their
// names, next attacks and exact weapons appear in the inspection sheet.
const designs={
 mire:'M9 28 11 18 20 14 23 8 26 14 35 18 37 28 24 25 24 40 22 43 20 40 20 25Z M18 29 18 43 10 38 10 30 16 35ZM26 29 28 35 34 30 34 38 26 43Z',
 extra:'M7 36Q8 10 35 12Q13 17 7 36ZM8 38 35 12 34 16 10 39ZM7 18 28 29 30 27 38 35 28 34 27 32 6 21Z',
 thorn:'M6 13 16 20 22 16 28 20 38 13 35 28 30 33 27 41 17 41 14 33 9 28ZM12 24 14 29 19 29 17 26ZM32 24 27 26 25 29 30 29ZM18 35 22 39 26 35Z',
 boss:'M11 42Q20 39 19 28L9 33 5 27 15 15 15 9 24 14Q37 16 38 32Q36 40 35 42ZM16 22 22 19 21 22 17 25ZM25 18Q34 24 30 36L35 33Q34 21 25 18Z',
 neutral:'M18 14H26V23H35V31H26V40H18V31H9V23H18Z'
};
function effigy(u){
 const key=u.side==='neutral'?'neutral':u.id;
 return svg('effigy','0 0 44 48','<circle cx="22" cy="27" r="17" fill="none" stroke="#f8c468" opacity=".48"/>'+
  '<path fill="'+leaf+'" fill-rule="evenodd" d="'+(designs[key]||designs.mire)+'"/>'+
  '<path d="M22 4 25 8 22 12 19 8Z" fill="#f5e1ad"/>');
}
export function portrait(u){
 let art;
 if(u.side==='hero'){
  const id=u.recruit||({ivo:'archer',sela:'mage'}[u.id]||u.id);
  const url=headshot(id)||(u.id==='mara'?'/shrine/art/mara-face.webp':'/shrine/art/ally-'+id+'.jpg');
  art='<img alt="" draggable="false" src="'+esc(url)+'">';
 }else art=effigy(u);
 return '<span class="vault '+u.side+'">'+art+arch+'</span>';
}
export const life=u=>'<i class="life '+u.side+'" style="--hp:'+Math.max(0,Math.min(100,100*u.hp/u.max))+'%" aria-hidden="true"></i>';
export const hourglass=svg('hour-seal','-29 -29 58 58',face);
// Enlarge the brass ampoule inside a command-sized seal.
const hourMark=svg('sigil sigil-hour','-17 -17 34 34',`<g fill="${leaf}">
 <path d="M-13-16H13V-12H-13ZM-13 12H13V16H-13ZM-11-11H11Q11-5 3 0Q11 5 11 11H-11Q-11 5-3 0Q-11-5-11-11"/>
 <path fill="#2c1d27" d="M-8-10H8Q8-5 0 0Q8 5 8 10H-8Q-8 5 0 0Q-8-5-8-10"/>
 <path fill="#ffedb2" d="M-6-7H6Q4-4 0-2Q-4-4-6-7M-6 9 0 5 6 9ZM0 0 1 2 0 4-1 2Z"/>
 <path d="M-15-11H-13V11H-15ZM13-11H15V11H13Z"/>
</g>`);
