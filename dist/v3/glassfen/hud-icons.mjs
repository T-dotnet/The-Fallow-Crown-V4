import {miniature,miniatureTile} from '../../shrine/icons.mjs';
// A small book of enamels. Inline paths avoid bitmap scaling and cross-page
// gradient references on Glassfen’s <base href="/v2/">.
const gilt='#f6cc77',light='#fff3c3',bronze='#ad6734',jade='#81e9da',red='#be4639',ink='#101e34';
const path=(d,f=gilt,s='none',w=1.2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const rule=(d,s=gilt,w=1.35)=>path(d,'none',s,w);
const orb=(x,y,r,f,s='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'"/>';
const spin=(leaf,n,x=24,y=24)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+i*360/n+' '+x+' '+y+')">'+leaf+'</g>').join('');
const reflect=(leaf,x=48)=>leaf+'<g transform="translate('+x+' 0) scale(-1 1)">'+leaf+'</g>';
const svg=(shape,size='48 48',name='emblem',id='')=>'<svg aria-hidden="true" focusable="false" class="g3-'+name+'" viewBox="0 0 '+size+'" fill="none" stroke-linejoin="round" stroke-linecap="round"'+miniatureTile(id)+'>'+shape+'</svg>';
const glint=(x,y,r=4,f=light)=>'<g transform="translate('+x+' '+y+') scale('+r/4+')">'+path('M0-5Q.3-.5 4 0Q.3.3 0 5Q-.3.3-4 0Q-.3-.5 0-5',f)+'</g>';
const arrow=rule('M8 40L37 11',light,2.7)+path('M44 4L28 9L36 12L39 20Z',gilt)+path('M5 42L5 32L13 24L14 34L23 35L16 42Z',jade)+rule('M4 44L17 31',gilt);
const marks={
 pin:orb(22,24,16,ink,gilt)+orb(22,24,11,'#8e342c',gilt)+orb(22,24,6,ink,light)+arrow,
 channel:rule('M5 32Q10 28 16 32T28 32T42 32M5 39Q10 35 16 39T28 39T42 39',jade,2)+path('M24 4Q9 26 24 27Q39 26 24 4',ink,gilt)+glint(24,19),
 auto:path('M9 10L26 24L9 38ZM24 10L41 24L24 38L31 24Z',gilt),
 camera:rule('M5 17V7H16M32 7H43V17M5 31V41H16M32 41H43V31',gilt,2.6)+path('M5 24Q24 3 43 24Q24 45 5 24Z',ink,light,2)+orb(24,24,8,'#277074',gilt)+glint(24,24),
 details:orb(20,20,13,ink,gilt)+rule('M29 30L41 42',gilt,5)+glint(20,20,8),
 forecast:path('M24 5L45 40H3Z',ink,gilt,2)+path('M21 17L27 17L25 30H23Z',light)+orb(24,34,2,light),
};
const inlays={};
for(const id of ['move','strike','guard','arts','end','bash','rally','ember','frost','storm',
 'lantern','bag','tonic','salt','balm','beacon','close','undo'])inlays[id]=miniature(id,'g3-emblem');
for(const [id,key] of Object.entries({list:'tiles',menu:'options',wave:'tide',repair:'mallet'}))
 inlays[id]=miniature(key,'g3-emblem');
for(const [id,shape] of Object.entries(marks))inlays[id]=svg(shape,'48 48','emblem',id);
export function enamel(id){return inlays[id]||inlays.arts}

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
