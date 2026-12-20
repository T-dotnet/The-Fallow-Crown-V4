// Thirty-two-unit seals. The broad metal face always follows the button's
// colour. Chiselled edges use a wash over that face, keeping muted states
// readable on both dark enamel and the diary's light parchment.
export function travelIcons({f,s,g,ring,gem,star,ink,light,ruby,jade}){
 const bronze=d=>f(d,'var(--sigil-bronze,#98501f)',.42);
 const catchlight=d=>f(d,light,.93);

 // Three points of the Fallow Crown and the cabochon of the guild.
 const crown=f('M1 7 10 14 16 1 22 14 31 7 26 25Q16 23 6 25Z')+
  bronze('M16 2 22 14 19 18ZM30 9 26 23 21 22ZM2 9 11 18 7 21Z')+
  catchlight('M4 11 9 15 10 18ZM11 16 16 2 14 13ZM21 17 28 11 24 17Z')+
  f('M5 16Q11 21 16 17Q21 21 27 16L26 21Q16 19 6 21ZM16 7 21 15 16 22 11 15Z',ink)+
  gem(16,15,3,5,ruby)+catchlight('M13 15 16 10V14Z')+
  f('M6 26Q16 24 26 26L25 30Q16 28 7 30Z')+
  catchlight('M6 26Q16 24 26 26L25 27Q16 26 7 28Z');
 const home=f('M1 15 16 1 31 15 28 17 26 15V29H6V15L4 17Z')+
  bronze('M16 1 31 15 28 17 16 6ZM16 9 26 17V29H16Z')+
  catchlight('M1 15 16 1 13 7 4 16ZM6 27H26V29H6Z')+
  f('M5 16 16 6 27 16V19L16 10 5 19ZM12 29V22Q12 19 16 17Q20 19 20 22V29ZM8 20H10V24H8ZM22 20H24V24H22Z',ink)+
  gem(16,13.5,2,2,ruby);
 const jobs=f('M1 5 10 8 12 14 6 12Q2 10 1 5ZM2 13 11 16 14 25Q9 24 6 20L9 20Q4 18 2 13ZM31 5 22 8 20 14 26 12Q30 10 31 5ZM30 13 21 16 18 25Q23 24 26 20H23Q28 18 30 13ZM16 1 24 15 16 31 8 15Z')+
  bronze('M9 15H23L16 31ZM3 8 11 11 12 14ZM29 8 21 11 20 14Z')+
  catchlight('M8 15 16 1 14 11ZM1 5 10 8 11 10 3 7ZM31 5 22 8 21 10 29 7Z')+
  gem(16,15,5.8,10,ink)+gem(16,15,4,7,ruby)+catchlight('M12 15 16 8V15Z');
 const jp=ring(16,16,12,4)+s('M4 14A12 12 0 0 1 15 4',2,light)+
  f('M7 11 13 15 16 7 19 15 25 11 22 21H10ZM11 22H21V24H11Z')+
  bronze('M16 8 19 15 22 20H16ZM8 12 13 15 11 20Z')+
  gem(16,17,2,3,ruby)+star(25,6,5,5.2,light);
 const coin=f('M7 18Q7 12 18 12Q30 12 30 18V24Q30 29 18 29Q7 29 7 24ZM2 8Q2 3 14 3Q26 3 26 8V16Q26 21 14 21Q2 21 2 16Z')+
  bronze('M15 13Q21 13 26 9V16Q26 20 15 21ZM18 24Q26 24 30 20V24Q30 29 18 29Z')+
  s('M3 9Q14 16 25 9M4 16Q14 24 26 16V12M9 23Q20 27 29 21',1.9,ink)+
  catchlight('M3 8Q6 2 20 5Q10 5 3 8ZM7 13 11 14V17L7 16ZM12 26H16V28H12Z')+
  gem(14,8,4,1.6,ink);
 const trade=f('M2 9 14 5 16 1 18 5 30 9 29 11 18 9V24L24 27V29H8V27L14 24V9L3 11ZM1 18H13C12 26 2 26 1 18ZM19 18H31C30 26 20 26 19 18Z')+
  s('M2 18 7 10 12 18M20 18 25 10 30 18',1.7)+
  bronze('M16 10 18 9V24L24 27H16ZM3 21H11Q7 27 3 21ZM21 21H29Q25 27 21 21Z')+
  gem(16,7,3.3,4,ink)+gem(16,7,2.1,2.7,ruby)+catchlight('M1 18H13L12 20H2ZM19 18H31L30 20H20Z');
 const hire=f('M12 3C2 3 4 17 12 18C20 17 22 3 12 3ZM1 28Q1 20 8 18L12 22 16 18Q23 20 23 28Z')+
  bronze('M12 3Q20 5 12 18L9 14 13 10ZM13 22 16 18Q23 20 23 28H13Z')+
  f('M6 11Q7 5 12 5Q16 5 17 10L12 7 9 10Z',ink)+
  catchlight('M7 7Q9 4 14 4L11 5ZM2 25Q4 20 8 20L7 22Z')+
  f('M23 7H27V11H31V15H27V19H23V15H19V11H23Z',jade)+gem(12,25,2,3,ruby);
 const store=f('M2 11 6 3H26L30 11V14Q30 17 27 17V29H5V17Q2 17 2 14ZM2 27H30V30H2Z')+
  bronze('M2 11H30V14Q30 18 25 17L26 27H20V13H2Z')+
  f('M8 16H24V27H8ZM4 10 6 6H26L28 10Z',ink)+
  f('M2 11H30V14Q27 19 23 14Q20 19 16 14Q12 19 9 14Q5 19 2 14Z')+
  f('M9 11H16V14Q12 19 9 14ZM23 11H30V14Q27 19 23 14Z',ruby)+
  catchlight('M6 3H26L25 5H5ZM9 24H23V26H9Z')+gem(16,21,3,3,jade);

 // The diagonal route, split plume and ribbon remain distinct at 1em.
 const map=f('M2 7 11 2 21 6 30 2V25L21 30 11 26 2 30Z')+
  bronze('M11 2 21 6V30L11 26Z')+
  catchlight('M2 7 11 2V5L3 9ZM21 6 30 2 29 5 21 9Z')+
  s('M6 24Q5 17 12 18T22 12',2.6,ink)+
  f('M22 19Q11 8 22 6Q33 8 22 19Z',ink)+gem(22,11,2.7,3,ruby);
 const book=f('M4 7Q4 3 9 3H27V24H25V28H28V30H8Q4 30 4 26Z')+
  bronze('M5 6 9 3V23L4 26ZM12 3H27V24H12Z')+
  f('M11 6H25V22H11ZM6 26Q6 23 9 23H26V28H9Q6 28 6 26Z',ink)+
  catchlight('M6 6 9 4V21L6 23ZM8 25H25V27H8Z')+
  star(18,14,6,8)+gem(18,14,2,3,jade)+f('M18 23H23V31L20 29 18 31Z',ruby);
 const quill=f('M6 23Q5 7 30 1L28 9 22 12 27 12Q23 21 10 23L4 30 2 28Z')+
  bronze('M26 6 20 14 25 13Q21 20 10 23Z')+
  catchlight('M7 17Q10 7 26 3L19 7Q13 8 7 17Z')+
  s('M7 25Q13 15 24 8M11 19 12 12M12 19 18 18',1.9,ink)+
  f('M5 28Q19 25 30 28Q20 27 5 30Z')+gem(5,27,2,2.7,jade);
 const inspect=f('M1 16Q16-6 31 16Q16 38 1 16Z')+
  bronze('M1 16Q16 29 31 16Q16 38 1 16Z')+
  f('M5 16Q16 2 27 16Q16 30 5 16Z',ink)+
  ring(16,16,4.7,3.4,jade)+catchlight('M3 12Q13 0 24 8Q14 5 3 12Z')+gem(14,13,2,2.4,light);

 // The arrows point into and out of the same brass archive chest.
 const chest=f('M2 18H7V21H25V18H30V29H2Z')+
  bronze('M2 22 5 25H27L30 22V29H2Z')+
  catchlight('M3 21H11V23H3ZM21 21H29V23H21Z')+
  f('M13 22H19V26L16 28 13 26Z',ink);
 const save=chest+f('M13 2H19V11H25L16 20 7 11H13Z')+
  bronze('M16 2H19V11H25L16 20Z')+catchlight('M13 2H16L13 11ZM7 11H13L16 18Z')+
  gem(16,25,1.6,2,ruby);
 const load=chest+f('M16 1 26 11H19V19H13V11H6Z')+
  bronze('M16 1 26 11H19V19H16Z')+catchlight('M6 11 16 1 13 9ZM13 11H15V19H13Z')+
  gem(16,25,1.6,2,jade);

 // Cut glass and brass catches on the playback controls.
 const play=f('M6 3 8 2 30 16 8 30 6 29Z')+
  bronze('M6 29 11 21 30 16 8 30Z')+
  catchlight('M6 3 8 2 30 16 10 9Z')+
  f('M10 9 22 16 10 23Z',ink)+f('M12 12 19 16 12 20Z');
 const pause=f('M5 5 8 3H13V27L10 29H5ZM19 5 22 3H27V27L24 29H19Z')+
  bronze('M10 7 13 3V27L10 29ZM24 7 27 3V27L24 29Z')+
  catchlight('M5 5 8 3H13L10 7H7L5 13ZM19 5 22 3H27L24 7H21L19 13Z');
 const replay=f('M10 6Q20-1 28 9C36 22 21 36 9 28Q2 24 3 15L7 17C7 26 18 29 24 22C30 13 21 4 13 9L17 13 3 14 5 1Z')+
  bronze('M3 14 11 9 17 13ZM7 22Q15 33 27 22Q16 36 7 22Z')+
  catchlight('M11 6Q22-2 29 11Q21 2 13 8ZM5 1 7 4 3 13Z')+
  f('M13 13 21 17 13 22Z',jade);
 const video=f('M2 7H19L22 10V12L30 7V25L22 20V22L19 25H2Z')+
  bronze('M2 22H19L22 19V22L19 25H2ZM22 16 30 12V25L22 20Z')+
  f('M5 10H18L19 11V21L18 22H5Z',ink)+
  catchlight('M2 7H19L18 9H4ZM22 12 30 7V10L22 14Z')+
  f('M9 11 17 16 9 21Z');
 const horn=f('M2 11H8L17 3V29L8 21H2Z')+
  bronze('M2 18H9L17 21V29L8 21H2Z')+
  f('M8 13 14 9V23L8 19Z',ink,.6)+
  catchlight('M2 11H8V14H3ZM8 11 17 3V6L11 11Z');
 const sound=horn+s('M21 11Q26 16 21 21M25 6Q34 16 25 26',2.7);
 const silence='M21 12 29 20M21 20 29 12';
 const muted=horn+s(silence,4.7,ink)+s(silence,2.9)+s(silence,2.7,ruby,.6);
 const options=f('M13 1H19L20 5 22 6 25 4 29 8 27 11 28 13 31 14V18L28 19 27 21 29 24 25 28 22 26 20 27 19 31H13L12 27 10 26 7 28 3 24 5 21 4 19 1 18V14L4 13 5 11 3 8 7 4 10 6 12 5Z')+
  bronze('M5 21Q16 30 27 21L29 24 25 28 22 26 20 27 19 31H13L12 27 10 26 7 28 3 24Z')+
  f('M8 16A8 8 0 1 0 24 16A8 8 0 1 0 8 16Z',ink)+
  catchlight('M3 8 7 4 10 6 7 6 5 10ZM13 1H19L17 4H13ZM7 15Q7 6 17 6Q10 8 7 15Z')+
  gem(16,16,5,6,jade)+catchlight('M11 16 16 10V15Z');

 // Keep back, undo and reset separate: one direction, one bent shaft,
 // or two orbiting arrows. No border is needed around any of these.
 const left=f('M1 16 14 4 13 13H24L30 9 28 16 30 23 24 19H13L14 28Z')+
  bronze('M1 16H28L30 23 24 19H13L14 28Z')+
  catchlight('M1 16 14 4 10 12ZM14 13H24L22 15H14Z')+
  gem(9,16,2.7,2.7,ink);
 const right=g('translate(32 0) scale(-1 1)',left);
 const undo=f('M1 13 14 2V9C26 8 32 16 29 29Q26 16 14 17V24Z')+
  bronze('M1 13H14Q26 11 29 29Q26 16 14 17V24Z')+
  catchlight('M1 13 14 2 10 9ZM14 9Q24 8 28 16Q22 10 14 11Z');
 const reset=f('M3 15Q5 1 20 4L23 6 26 2 30 14 17 13 20 9Q11 4 6 15ZM29 17Q27 31 12 28L9 26 6 30 2 18 15 19 12 23Q21 28 26 17Z')+
  bronze('M17 13 25 8 30 14ZM2 18 10 24 6 30Z')+
  catchlight('M3 15Q5 1 20 4Q8 5 3 15ZM2 18 15 19 13 21Z')+gem(16,16,2.5,3.6,jade);
 const confirm=f('M1 15 6 11 12 18 26 4 31 8 12 29Z')+
  bronze('M1 15 12 23 31 8 12 29Z')+
  catchlight('M12 18 26 4 28 6 12 21ZM1 15 6 11 8 13Z');
 const close=f('M3 6 6 3 16 12 26 3 29 6 20 16 29 26 26 29 16 20 6 29 3 26 12 16Z')+
  bronze('M3 26 12 16 14 18 6 26 6 29ZM16 20 20 16 29 26 26 28Z')+
  catchlight('M3 6 6 3 16 12 26 3 28 5 16 16Z')+gem(16,16,2.8,2.8,ink);
 const lock=s('M9 14V10C9 0 23 0 23 10V14',3.5)+
  f('M5 12H27V26L16 31 5 26Z')+
  bronze('M5 25 16 27 27 23V26L16 31 5 26Z')+
  f('M12 19A4 4 0 1 1 18 22L19 26H13L14 22Q12 21 12 19Z',ink)+
  catchlight('M5 12H27L24 14H8L5 18ZM8 10Q8 2 16 1Q10 4 10 10Z');
 const info=ring(16,16,13,2.6)+
  s('M4 13A12 12 0 0 1 14 4',1.7,light)+
  f('M11 14H18V22L21 23V25H11V23L14 22V16L11 16Z')+
  gem(16,9,3,3.5,jade);

 const lens=ring(13,13,10,3.5)+
  f('M19 22 22 19 30 26 29 30 26 30Z')+
  bronze('M20 22 29 29 26 30ZM16 23Q22 21 24 13Q24 22 16 24Z')+
  s('M5 12Q6 5 14 4',1.9,light);
 const zoomIn=lens+f('M7 11.5H11.5V7H14.5V11.5H19V14.5H14.5V19H11.5V14.5H7Z');
 const zoomOut=lens+f('M7 11.5H19V14.5H7Z');
 const focus=s('M3 10V3H10M22 3H29V10M29 22V29H22M10 29H3V22',2.7)+
  f('M16 6C8 6 11 17 16 17C21 17 24 6 16 6ZM6 24Q7 18 12 17L16 20 20 17Q25 18 26 24L16 27Z')+
  bronze('M16 6Q24 7 16 17ZM16 20 20 17Q25 18 26 24L16 27Z')+
  gem(16,23,2.3,3,jade);
 const targets=ring(16,16,10.5,2.4)+s('M16 2V10M16 22V30M2 16H10M22 16H30',2.7)+
  gem(16,16,5.5,6,ink)+gem(16,16,4,4.5,ruby)+catchlight('M12 16 16 11.5V16Z');

 // The orbit passes behind a raised tile. Keep its direction in the SVG
 // so the small phone tray and the desktop controls agree without CSS.
 const platform=f('M5 17 16 11 27 17V21L16 28 5 21Z')+
  bronze('M16 23 27 17V21L16 28Z')+catchlight('M5 17 16 11 27 17 16 14Z')+
  gem(16,17,7.3,4.2,ink)+gem(16,17,4.7,2.5,jade);
 const orbit=f('M1 10 11 1 11 5C24 2 33 9 30 16L26 14C26 10 20 7 11 9L11 13Z')+
  bronze('M1 10 11 8V13ZM26 14Q28 8 19 7 30 7 30 16Z')+
  catchlight('M1 10 10 2 9 5ZM11 5.2Q19 3 25 6Q18 5 11 6.8Z');
 const rotateLeft=platform+orbit,rotateRight=platform+g('translate(32 0) scale(-1 1)',orbit);
 const span=f('M2.2 2.2H13L9.4 5.8H8.3L12.6 10.1 10.1 12.6 5.8 8.3V9.4L2.2 13Z')+
  catchlight('M2.2 2.2H13L9.4 4H4V9.4L2.2 13Z');
 const overview=[0,90,180,270].map(a=>g('rotate('+a+' 16 16)',span)).join('')+
  gem(16,16,6.2,5.4)+gem(16,16,3.3,3,jade);
 // A row of large diamonds stays legible without thin grid lines.
 const tiles=Array.from({length:9},(_,i)=>{
  const u=i%3,v=Math.floor(i/3),x=16+(u-v)*5.25,y=4.7+(u+v)*5.15;
  return gem(x,y,4.75,4.32,i===4?jade:undefined)+
   (i===4?catchlight('M11.3 15 16 10.7 14.5 15Z'):bronze('M'+x+' '+y+'l4.75 0-4.75 4.32-4.75-4.32Z'));
 }).join('')+f('M1.5 17 16 26.3 30.5 17V20.4L16 30.5 1.5 20.4Z')+
  bronze('M16 26.3 30.5 17V20.4L16 30.5Z');

 return {'rotate-left':rotateLeft,'rotate-right':rotateRight,overview,tiles,crown,home,jobs,jp,coin,trade,hire,store,map,book,quill,inspect,save,load,
  play,pause,replay,video,sound,muted,mute:muted,options,left,right,undo,reset,confirm,
  close,cancel:close,lock,info,in:zoomIn,out:zoomOut,focus,targets};
}
