import {vigil} from './vigil.mjs';
import {chronicle} from './chronicle.mjs';
import {saltglass} from './saltglass.mjs';
export const looks=[
 {id:'gilded',name:'Gilded',note:'The board as it is today.'},
 {id:'vigil',name:'Vigil',note:'Night. Every light on the board is a flame.',make:vigil},
 {id:'chronicle',name:'Chronicle',note:'A tinted engraving, stood on the diary’s cover.',make:chronicle},
 {id:'saltglass',name:'Saltglass',note:'Carved salt and gold leaf on a block of cast glass.',make:saltglass}
];
const known=id=>looks.some(l=>l.id===id)&&id;
export const opening=()=>known(location.hash.slice(1))||known(new URLSearchParams(location.search).get('look'))||'saltglass';
