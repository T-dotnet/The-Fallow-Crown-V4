// The same chased sun used in the two workshops, set with a different
// painted enamel for each doorway. No external image or filter pass.
import {setting,gemArt} from './gems-art.mjs';
import {icon} from '../shrine/icons.mjs';

const draw=d=>'<svg viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const gold='#f9cf7a',cream='#fff0b2',ruby='#a1342b',teal='#1b6871',night='#132338';
const enamel=(d,f,s=gold,w=4)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const line=(d,s=gold,w=3)=>enamel(d,'none',s,w);
const dot=(x,y,r,f,s='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="2"/>';
const jewel=(x,y,w,h,f=cream)=>enamel('M'+x+' '+(y-h)+'l'+w+' '+h+' -'+w+' '+h+' -'+w+' -'+h+'Z',f,'none');
const mirror=left=>left+'<g transform="translate(100 0) scale(-1 1)">'+left+'</g>';
const mug=enamel('M58 36Q82 24 89 38T77 73H60',night)+line('M66 44Q86 33 79 51T65 64',cream,4)+
 enamel('M15 31H67L72 80Q46 91 10 80Z',ruby)+line('M16 44H67M14 75Q53 78 70 75',cream)+
 line('M25 34L23 77M58 35L60 78',gold,4)+jewel(42,60,11,13)+jewel(42,60,5,9,teal)+
 enamel('M15 31Q7 20 22 18Q25 5 41 14Q50 3 59 15Q77 13 68 29H59Q54 48 49 31Z',cream,'#d79242',2)+
 line('M18 25Q27 17 36 24M49 20Q58 17 61 22','#df9a40');
const scales=line('M50 12V84M30 86H70M35 81H65',gold,6)+
 mirror(line('M7 32Q15 23 27 29L50 31',cream,5)+line('M23 30L6 61H40L23 30',gold,3)+
 enamel('M4 60H42Q40 76 23 76T4 60Z',teal)+dot(23,65,4,cream))+
 jewel(50,25,14,22)+jewel(50,26,8,14,ruby)+dot(50,24,3,cream);
const writ=enamel('M7 20Q12 10 24 16H78Q88 19 82 29L70 83H9Q24 79 19 69L29 25H7Z',cream)+
 line('M35 36H65M32 45H56M28 55H51M25 65H47','#85502e',4)+
 enamel('M48 71L56 56V37L68 47L64 33Q72 16 94 6L90 31L79 34L86 38Q73 54 57 56Z',teal)+
 line('M46 72Q57 60 84 21',cream,3)+enamel('M58 75L54 96L67 89L79 96L77 74Z',ruby)+dot(67,72,13,ruby,gold)+jewel(67,72,5,9);
const casket=enamel('M12 41Q14 22 30 22H70Q87 22 88 41V80H12Z',teal)+
 line('M12 45H88M13 52H87M20 85H80',cream,4)+mirror(line('M28 23L25 80',gold,6)+dot(21,60,2.5,cream)+dot(34,69,2,cream))+
 jewel(50,50,19,27,gold)+jewel(50,50,13,20,ruby)+jewel(50,50,7,12)+jewel(50,12,6,10);
const lamps=enamel('M34 33Q32 0 50 5Q68 6 65 33Z',night)+enamel('M9 33L50 17L91 33L78 42L71 79H29L22 42Z',teal)+
 line('M17 36H83M30 79H71M24 87H76',gold,6)+enamel('M40 69Q33 58 49 41Q52 57 60 49Q73 71 53 73Z',ruby)+jewel(50,62,5,11);
const silver=dot(50,50,45,'#78909a','#fbf0c3')+dot(50,50,38,'#2c455c','#d1e8dd')+mirror(line('M16 52Q17 74 44 82M18 38L34 50L38 39L48 48','#dbe5dd',5))+
 line('M28 64H72M30 59H71','#c8d8d5',5)+jewel(50,35,10,20,cream);
const vial=enamel('M34 9H66L62 34Q92 58 76 80Q62 96 36 91Q9 80 19 54Q21 45 38 34Z',night)+
 enamel('M23 60Q36 47 52 58T78 55Q81 89 49 87Q22 86 23 60',ruby)+line('M31 19H69M37 29H63',cream,5)+jewel(48,68,9,14);
const glove=enamel('M22 76L6 48Q4 34 15 40L29 52L25 20Q27 11 36 17L41 41L42 9Q47 1 53 8L55 41L61 13Q70 7 72 17L68 47L81 26Q90 18 93 29L79 60L71 82L72 94L26 94Z',ruby)+
 line('M24 78H72M28 86H71',cream,5)+jewel(51,57,14,17)+jewel(51,57,7,10,teal);
const lens=line('M44 58L14 88',gold,15)+dot(60,39,34,'#91623f',cream)+dot(60,39,27,teal,cream)+
 line('M41 35Q45 20 63 20','#adffe5',6)+jewel(68,46,7,16,cream);
const boot=enamel('M26 13H71L58 53L71 67L87 72Q95 81 88 87L54 88L37 80L35 87H18L16 66L27 54Z',ruby)+
 line('M26 18H70M27 26H68M27 55L59 57M22 72L54 82H87',cream,5)+jewel(37,51,8,10);
const art={inn:draw(mug),shop:draw(scales),requests:draw(writ),gems:gemArt('fire1'),relics:draw(casket),lamp:draw(lamps),
 flask:draw(vial),grip:draw(glove),lens:draw(lens),boots:draw(boot)};
export const penny=draw(silver);
export function seal(place,mark){
 return '<i class="vh-seal" aria-hidden="true">'+setting+(art[place]||icon(mark||'lantern'))+'</i>';
}
