// A small book of enamels. Inline paths avoid bitmap scaling and cross-page
// gradient references on Glassfen’s <base href="/v2/">.
const gilt='#f6cc77',light='#fff3c3',bronze='#ad6734',jade='#81e9da',red='#be4639',ink='#101e34';
const path=(d,f=gilt,s='none',w=1.2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const rule=(d,s=gilt,w=1.35)=>path(d,'none',s,w);
const orb=(x,y,r,f,s='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'"/>';
const spin=(leaf,n,x=24,y=24)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+i*360/n+' '+x+' '+y+')">'+leaf+'</g>').join('');
const reflect=(leaf,x=48)=>leaf+'<g transform="translate('+x+' 0) scale(-1 1)">'+leaf+'</g>';
const svg=(shape,size='48 48',name='emblem')=>'<svg aria-hidden="true" focusable="false" class="g3-'+name+'" viewBox="0 0 '+size+'" fill="none" stroke-linejoin="round" stroke-linecap="round">'+shape+'</svg>';
const glint=(x,y,r=4,f=light)=>'<g transform="translate('+x+' '+y+') scale('+r/4+')">'+path('M0-5Q.3-.5 4 0Q.3.3 0 5Q-.3.3-4 0Q-.3-.5 0-5',f)+'</g>';
const tongue=path('M23 4Q33 11 30 21Q35 19 35 14C49 38 19 46 13 30Q9 23 20 14Q18 21 22 21Q28 15 23 4Z',red,gilt)+path('M26 15Q29 21 24 26Q22 29 23 31Q27 31 31 25Q33 35 24 36Q12 32 19 23Q21 27 22 25Z',gilt)+path('M26 28L25 35Q21 33 26 28',light);
const shield=path('M5 12L24 4L43 12C41 29 34 38 24 44C13 37 7 28 5 12Z',bronze,light)+path('M8 13L24 7L40 13Q38 31 24 41Q10 31 8 13Z',ink,gilt)+path('M11 15L24 10V37Q13 28 11 15', '#215c6a')+rule('M37 15L24 10V37Q35 28 37 15',gilt,.9);
const blade=path('M17 28L37 6L45 3L41 12L20 31Z','#90babf',light)+path('M17 28L37 6L45 3L18 30',light)+rule('M13 17Q16 30 31 35M18 30L9 39',bronze,5)+rule('M13 17Q16 29 31 35M18 30L9 39',gilt,2.7)+orb(9,39,4,red,gilt)+orb(19,29,3,'#197477',light);
const feather=path('M21 24Q8 22 4 7Q8 9 16 10Q27 12 25 20Q17 14 11 13Q18 17 21 24',light)+path('M20 25Q11 28 6 18L15 21L11 17Q17 18 20 25',gilt)+path('M19 27Q15 32 8 27Q13 27 14 25',gilt);
const bottle=(shade,inside)=>path('M17 6H31L29 18Q41 25 37 36L31 42H17L11 36Q7 25 19 18Z',ink,gilt)+path('M14 27Q21 22 28 26L34 25Q39 34 30 39H18Q11 34 14 27',shade)+rule('M17 12H31M19 16H29',light,2.4)+inside;
const arrow=rule('M8 40L37 11',light,2.7)+path('M44 4L28 9L36 12L39 20Z',gilt)+path('M5 42L5 32L13 24L14 34L23 35L16 42Z',jade)+rule('M4 44L17 31',gilt);
const marks={
 move:path('M25 7L37 11L29 27L40 33Q44 33 44 37L39 40L22 37L15 36L16 28Z','#265c67',gilt)+rule('M22 20L31 24M24 16L32 20M21 26L29 29M17 33L38 37L43 36',gilt,1.7)+feather+orb(23,25,3.2,'#c34831',light)+glint(37,9),
 strike:rule('M6 28Q9 7 29 6M29 42L42 29M25 39L37 27',gilt,1.5)+blade+glint(32,15),
 guard:shield+path('M24 9L27 20L36 22L27 24L24 36L21 24L12 22L21 20Z',gilt)+orb(24,22,3,red,light),
 bash:path('M3 13L9 16L11 7L17 13L24 3L31 13L37 7L39 16L45 13L41 25L7 25Z',red,light)+path('M9 19L24 12L39 19L36 35L24 43L12 35Z',ink,gilt)+orb(24,27,10,bronze,light)+path('M24 14L29 22L37 27L29 32L24 40L19 32L11 27L19 22Z',gilt)+orb(24,27,4,red,light),
 rally:rule('M12 6L10 43M8 42H13',light,2.8)+path('M13 9Q21 5 30 10Q35 13 44 9L36 20L42 30Q36 33 28 29Q21 25 12 29Z',red,gilt)+path('M13 12Q24 7 30 13Q37 15 40 12L34 17L28 15L23 13L13 16',bronze)+path('M23 11L26 17L32 19L26 21L23 27L20 21L14 19L20 17Z',light)+orb(12,6,3,gilt)+glint(31,37),
 pin:orb(22,24,16,ink,gilt)+orb(22,24,11,'#8e342c',gilt)+orb(22,24,6,ink,light)+arrow,
 ember:tongue+glint(10,15,3)+glint(39,32,3)+rule('M15 40Q24 43 34 40'),
 frost:spin(path('M24 2L27 11L24 18L21 11Z',jade,light,.8)+rule('M24 24V10M18 13L24 17L30 13',light,1.5),6)+orb(24,24,6,'#137682',light)+glint(24,24),
 storm:path('M16 29Q1 29 6 18Q9 14 12 15Q15 4 24 6Q31 7 33 13Q43 12 43 21Q42 28 34 28Z','#315986',jade)+rule('M11 19Q17 15 20 22M23 16Q26 10 31 14M8 36L12 31M36 39L41 32',light)+path('M26 15L14 33L23 31L18 46L35 24L26 26L31 15Z',gilt,light),
 lantern:rule('M20 10Q16 2 24 2Q32 2 28 10M17 38H31M14 42H34',gilt,2)+path('M7 15L24 7L41 15L36 18L33 36H15L12 18Z',ink,gilt)+rule('M10 16H38M16 34H32',gilt,2)+'<g transform="translate(7 11) scale(.7 .62)">'+tongue+'</g>'+glint(38,26),
 arts:spin(path('M24 3Q31 12 24 21Q17 12 24 3', '#19767e',gilt)+path('M24 5V20Q20 11 24 5',jade)+glint(34,7,2.3),6)+path('M24 11L27 20L37 24L27 28L24 37L21 28L11 24L21 20Z',light)+orb(24,24,4,red,gilt),
 bag:path('M13 16Q10 10 10 6L19 10L24 5L29 10L38 6Q38 12 33 16Q48 35 36 41Q25 45 12 41Q0 35 13 16Z','#99422e',gilt)+path('M13 21Q17 19 20 20Q12 33 18 40Q6 34 13 21M27 20Q36 28 31 39Q41 37 34 23',bronze)+rule('M12 16Q23 18 35 16M14 13Q24 15 34 13M31 16Q43 19 40 27',light,1.7)+path('M24 20L31 30L24 40L17 30Z',ink,gilt)+glint(24,30,5),
 tonic:bottle(red,glint(23,31,6)),
 salt:bottle('#295f8a',path('M25 19L18 32H24L22 40L31 28H25L30 19Z',jade)),
 balm:bottle('#187467',path('M28 20Q15 22 21 32Q22 27 27 25Q21 32 22 37Q24 32 28 29Q30 26 28 20',light)),
 beacon:'<g transform="translate(6 -2) scale(.75 .74)">'+tongue+'</g>'+path('M9 25H39L32 32L34 41H14L16 32Z',ink,gilt)+rule('M12 28H36M16 32H32M10 43H38M21 32L20 40M27 32L28 40',light,1.8)+glint(9,15)+glint(39,11),
 channel:rule('M5 32Q10 28 16 32T28 32T42 32M5 39Q10 35 16 39T28 39T42 39',jade,2)+path('M24 4Q9 26 24 27Q39 26 24 4',ink,gilt)+glint(24,19),
 repair:rule('M7 42L31 17',gilt,5)+path('M16 10L25 3L45 23L36 31Z',ink,light)+rule('M21 8L39 27M29 12L25 16',gilt,2.3),
 end:path('M10 6L26 24L10 42L16 24Z',light)+path('M21 6L39 24L21 42L29 24Z',gilt)+glint(12,24),
 auto:path('M9 10L26 24L9 38ZM24 10L41 24L24 38L31 24Z',gilt),
 camera:rule('M5 17V7H16M32 7H43V17M5 31V41H16M32 41H43V31',gilt,2.6)+path('M5 24Q24 3 43 24Q24 45 5 24Z',ink,light,2)+orb(24,24,8,'#277074',gilt)+glint(24,24),
 details:orb(20,20,13,ink,gilt)+rule('M29 30L41 42',gilt,5)+glint(20,20,8),
 list:path('M7 40L17 24Q17 11 43 5Q43 25 26 27L29 23L18 29Z',gilt)+rule('M16 31L36 13',ink,1.6)+rule('M12 41H40M24 35H40',light,2.6),
 forecast:path('M24 5L45 40H3Z',ink,gilt,2)+path('M21 17L27 17L25 30H23Z',light)+orb(24,34,2,light),
 menu:rule('M7 13H41M7 24H41M7 35H41',gilt,2.5)+path('M24 8L30 13L24 18L18 13ZM14 19L20 24L14 29L8 24ZM32 30L38 35L32 40L26 35Z',light),
 wave:rule('M3 28Q10 16 20 24T44 20M4 36Q10 26 20 33T44 29M10 16Q20 9 30 16T44 12',jade,3),
 close:rule('M12 12L36 36M12 36L36 12',light,3),
 undo:rule('M9 20Q28 6 38 22Q42 35 29 38H17M17 8L7 21L21 25',light,3),
};
export function enamel(id){return svg(marks[id]||marks.arts)}
// Alternating gold and orpiment facets read as hammered leaf at 40px.
export const compass=svg(
 orb(40,40,31,ink,gilt)+orb(40,40,28,'none',bronze)+spin(orb(40,11.5,1.15,light),32,40,40)+
 spin(path('M40 1L46 20L40 17L34 20Z',gilt)+path('M40 1V17L46 20Z',bronze)+
 path('M15 15L31 21L25 25L21 31Z',light)+path('M15 15L25 25L21 31Z',bronze),4,40,40)+
 orb(40,40,24,'#101f37',gilt)+orb(40,40,21.6,'none','#675637')+orb(40,10,2.4,jade,ink),
 '80 80','compass');
export const illumination=svg(
 orb(60,60,50.4,'none',bronze)+orb(60,60,48,'none',light)+orb(60,60,44,'none',gilt)+
 spin(orb(60,14,1.2,gilt),52,60,60)+
 spin(path('M60 1L67 11L60 18L53 11Z',ink,gilt)+path('M60 4L64 11L60 15L56 11Z',gilt)+
 path('M60 5L64 11L60 14Z',bronze)+
 reflect(path('M54 9Q41 1 28 16Q37 9 48 11Q34 10 28 20Q41 12 54 11',gilt)+
 path('M39 10Q38 5 30 7Q31 11 39 10M44 9Q39 4 44 3Q49 6 44 9',light)+orb(28,17,1.7,jade),120),4,60,60),
 '120 120','illumination');
export const arabesque=svg(rule('M0 11H112',bronze,.85)+
 reflect(path('M55 11Q41 10 33 2Q40 10 41 10Q30 8 23 3Q27 10 43 11Q25 11 19 17Q26 15 36 13Q31 16 31 20Q43 11 55 11',gilt)+
 orb(14,11,1.75,light),112)+path('M56 2L65 11L56 20L47 11Z',ink,gilt)+glint(56,11,5,jade),'112 22','arabesque');
