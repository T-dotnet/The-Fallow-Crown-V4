// Every seal has a different outline. Keep the fine cuts inside a bold
// silhouette so that the distinctive part survives the small battle tray.
// The same dies are used for gilding and glass in the older shrine seals.
export function callingIcons(old,{f,s,g,ring,gem,star,petals,pair,ink,light,ruby,jade}){
 const sea='#197d83',scarlet='#b72823',lapis='#203f68';
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const stone=(x,y,w,h,c)=>gem(x,y,w,h)+gem(x,y,w*.59,h*.67,c);
 const disc=(x,y,r,c)=>dot(x,y,r,c)+ring(x,y,r,1.6);
 const enamel=(path,c,w=1.65)=>f(path,c)+s(path,w);
 const scaled=(x,y,k,mark)=>g('translate('+x+' '+y+') scale('+k+')',mark);
 const ice=petals(6,s('M16 4V16M12.4 6.7 16 10 19.6 6.7',2.1,jade))+
  gem(16,16,4.8,5,light)+gem(16,16,2.2,2.9,sea);
 const reed=f('M12 30Q10 17 2 14Q2 24 12 30ZM13 29Q13 18 22 12Q21 22 13 29Z',jade)+
  s('M12 28 7 20M13 28 18 19',1.2,sea);

 // Fen Ranger. A living rush sits inside the recurved bow.
 const ranger=s('M10 3 5 16 10 29',1.4,light)+
  f('M8 1Q14 5 19 5Q26 6 26 16Q26 26 19 27Q14 27 8 31L11 25Q22 25 22 16Q22 7 11 7Z')+
  s('M16 6Q23 7 24 13M16 26Q23 25 24 19',1,ink)+
  s('M11 8 13 27',1.8)+s('M10 6 11 12',3.9)+s('M10 6 11 11',1.6,ruby)+
  reed+s('M3 16H25',3.4,ink)+s('M3 16H27',1.5,light)+
  f('M31 16 23 12 24 16 23 20Z')+gem(25.7,16,2,1.55,scarlet);

 // Censer Keeper. Three chains, a pierced lid and a pendant coal.
 const censer=pair(s('M15 4 6 19',1.55)+
  f('M5 15Q-2 11 6 6Q9 4 6 1Q13 4 6 9Q3 11 5 15Z',jade))+
  ring(16,3.7,2.45,1.65)+s('M16 6V13',1.65)+
  enamel('M7 19Q9 12 16 10Q23 12 25 19L21 25H11Z',lapis)+
  s('M6 19H26M10 24H22',2)+pair(gem(11,16,1.16,1.6,light)+gem(6,20,1.84,2.83,ruby))+
  stone(16,15,3,4.5,ruby)+stone(16,27,3.1,4,jade)+
  s('M12 21.5H20',1.3,jade);

 // Rime Scribe. The quill's icy vane crosses a rolled manuscript.
 const scribe=enamel('M5 6H20L17 24Q17 29 12 29H4Q7 27 6 23Z',lapis)+
  f('M3 4H21L19 9H3Q.3 6.5 3 4ZM8 24H20Q23 28 19 30H4Q8 28 8 24Z')+
  s('M5 6H16M10 27H19',1.3,ink)+scaled(3,9,.46,ice)+
  s('M14 23 27 5',3.8,ink)+
  enamel('M15 20Q15 6 28.6 3.6L28 10 24 13H28Q25 19 15 20Z',sea)+
  s('M13 23 25 8',1.9,light)+gem(25,24,1.8,3.1,jade);

 // Field Mender. The bright serpent winds round a flowering staff.
 const mender=pair(enamel('M14 15Q12 5 2 6Q2 14 14 15Z',sea)+
  s('M13 15 6 9',1.45,jade))+
  f('M14 8H18L17 28 16 31 15 28Z')+stone(16,6,4.6,5,ruby)+
  s('M21 26C21 21 10 24 10 19S23 18 23 13',4.7,ink)+
  s('M21 26C21 21 10 24 10 19S23 18 23 13',2.8,light)+
  f('M18 13 22 10 26 11 24 15H20Z',ruby)+dot(22.8,12.3,.93,ink)+
  pair(gem(5.2,21,1.75,3.6,jade));

 // Sun Lancer. The banner streams away from the sun and steel.
 const lancer=disc(16,13,8.6,scarlet)+
  pair(f('M7 9 4 4 10 7ZM5 12 1 9 4 15ZM5 16 1 18 7 19ZM10 4 12 1 13 4Z'))+
  f('M14.4 14H17.6V28H14.4Z')+
  enamel('M16 1 21 12 16 17 11 12Z',ink)+
  f('M16 3 16 14 12.9 11.8Z',light)+s('M11 16H21',2.1)+
  enamel('M15 17Q9 22 3 20L5 24 2 28Q11 28 15 22Z',sea,1.35)+
  s('M5 25Q10 25 13 21',1.22,jade)+stone(16,27.8,2.4,3.6,ruby);

 // Quay Corsair. The pennant crosses an anchor like a knife.
 const corsair=ring(16,5.8,4.2,2.4)+gem(16,5.7,1.53,1.86,jade)+
  f('M14 9H18L18.5 24Q24 23 25 18L21 19 29 12 31 22 28.2 20Q25 27 16 31Q7 27 3.8 20L1 22 3 12 11 19 7 18Q8 23 13.5 24Z')+
  s('M16 15V27',1.2,ink)+
  enamel('M5 9Q13 14 23 7L28 6 26 10 29 12Q25 11 21 14Q11 20 5 9Z',scarlet,1.3)+
  s('M11 13Q18 14 24 9',1.24,ruby)+stone(16,25,3,3.7,sea);

 // Stone Mason. A square-headed hammer under the open arch.
 const mason=enamel('M2 25V14A14 13 0 0 1 30 14V25H25V14A9 8.4 0 0 0 7 14V25Z',lapis)+
  pair(s('M2 16H7M2 21H7M5 6 9 10',1.25))+
  stone(16,4.6,3.4,4.2,ruby)+
  g('rotate(34 16 20)',s('M16 17V31',3.3)+
   enamel('M8 12H22L25 17 22 19H8Z',sea)+s('M11 12V19M19 12V19',1.6,light))+
  s('M3 29H7M20 29H29',2.15);

 // Veil Dancer. Cut-out eyes in red silk above a sweep of turquoise.
 const dancer=pair(f('M1 8Q6 4 12 8L16 12V21Q10 24 5 18Z')+
  f('M4 9Q11 8 15 14V19Q8 21 4 9Z',scarlet)+
  f('M6 11Q12 11 13.3 16Q8 16 6 11Z',ink)+
  s('M5 8Q10 7 14 12',1.21,light)+gem(5,21,1.6,2.4,ruby))+
  stone(16,6.2,3.9,5.4,jade)+
  enamel('M8 17Q18 26 30 17C25 29 15 21 13 31Q7 26 8 17Z',sea,1.4)+
  s('M11 22Q13 24 20 23M12 26 16 24',1.25,jade);

 // Star Witness. Tilted equator, vertical meridian and a blazing pole.
 const stargazer=disc(16,14,10.7,lapis)+
  s('M16 3Q4 14 16 25Q28 14 16 3Z',1.43,jade)+
  g('rotate(-28 16 14)',s('M3 12C-6 22 38 21 29 12',2.05))+
  star(16,13,6.7,8.9,light)+gem(16,13,2.15,3,ruby)+
  f('M14 24H18L19 27 25 29 26 31H6L7 29 13 27Z')+
  gem(5,4,1.5,2.8,jade)+gem(27,23,1.4,2.5,jade);

 const regent=pair(f('M2 10Q8 14 10 19Q3 18 2 10ZM3 20 10 22 7 26Z'))+
  enamel('M8 7H24Q24 13 18 17Q24 21 24 28H8Q8 21 14 17Q8 13 8 7Z',ink)+
  f('M11 11H21L16 17ZM10 26 16 20 22 26Z',jade)+
  s('M16 16V22',1.28,light)+f('M5 2 12 5 16 1 20 5 27 2 24 9H8ZM6 27H26L28 30H4Z')+
  gem(16,6,2.72,3,ruby)+s('M10 29H22',1.15,ink);

 const secret=pair(f('M8 18 3 30 9 28 12 31 16 20Z',scarlet)+
  s('M7 26 10 20',1.27,ruby))+
  enamel('M16 1 20 4 25 4 26 9 30 13 27 17 26 22 20 23 16 27 12 23 6 22 5 17 2 13 6 9 7 4 12 4Z',lapis)+
  ring(16,14,9.1,1.27)+
  f('M8 11Q12 8 16 12Q20 8 24 11L20 17 16 16 12 17Z',light)+
  pair(f('M11 12 15 14 13 15Z',ink))+gem(16,20,1.85,2.32,ruby);

 // The signatures carry a piece of their seal into the target preview.
 const reedshot=s('M2 15 12 9M17 26 24 19',1.7,jade)+
  s('M4 26 24 8',2.9)+s('M4 26 24 8',1,light)+
  enamel('M17 7 28.7 3.3 25 15 23 9Z',sea)+
  f('M3 28 4 20 11 14 9 22 17 21 10 27Z')+
  f('M3 28 9 22 16 22 10 27Z',ruby)+star(24.6,7.6,2.4,3.3,light);
 const pyre=scaled(2.1,-.4,.87,old.ember)+
  pair(f('M14 29Q7 20 1 20Q2 26 14 29ZM4 12 6 18 1 16Z',ruby))+
  f('M1 27 24 20 30 22 8 30Z')+
  s('M4 21 27 28',4.3,ink)+s('M4 21 27 28',2.2,light)+
  gem(16,24.4,2.1,3.7,ruby);
 const whiteout=petals(4,f('M16 1 19 6 16 9 13 6Z')+gem(16,5,1.2,2,lapis))+
  disc(16,16,8.6,lapis)+ice+
  pair(f('M2 10Q3 3 12 3L8 6 12 7Z',light)+gem(5,23,1.6,2.4,ruby));
 const poultice=pair(enamel('M15 22Q5 21 2 11Q12 12 15 22Z',sea)+
  s('M7 16 12 20',1.28,jade))+star(16,10,7.2,9.3,light)+gem(16,10,2.36,3.9,ruby)+
  enamel('M4 19 16 16 28 19 25 27 16 30 7 27Z',scarlet)+
  f('M14 19H18V21.5H21V25H18V28H14V25H11V21.5H14Z',light);
 const sunpike=scaled(8.7,.12,.727,old.sunburst)+dot(21,11.4,4.7,scarlet)+
  s('M3.4 28.6 22 10',6,ink)+s('M3.4 28.6 21 11',3.2)+
  enamel('M24 8 20 18 14 18 14 12Z',scarlet)+s('M14 18 21 11',1.31,light)+
  f('M6 24 2 19 4 9 7 16 11 20Z',ruby)+gem(4,28,2.7,2.7,light);
 const ransom=enamel('M13 3Q18 6 25 3L22 10C33 20 31 28 18 29C5 29 4 20 16 10Z',sea)+
  s('M14 10H24',2.35)+disc(19.1,20.2,6,ink)+gem(19.1,20.2,3.3,4.6,light)+
  s('M3 3Q2 14 11 19L7 28',4.1,ink)+f('M3 2Q4 12 14 16L10 21Q.2 15 3 2Z')+
  s('M4 16 13 22M9 20 5 28',2.38)+gem(5,27.6,2.34,3.02,ruby);
 const masonward=enamel('M5 4H10V9H13V3H19V9H22V4H27V14L24 17 27 27 16 31 5 27 8 17 5 14Z',lapis)+
  s('M6 13H26M8 17H24',1.37)+
  f('M11 27V22A5 5 0 0 1 21 22V27L16 29Z')+
  gem(16,23.3,2.9,4.3,ruby)+star(16,22.7,2.4,3.7,light)+
  pair(gem(2.6,17.8,1.8,4.3,jade));
 const nightreel=petals(2,enamel('M4 22C-3 11 9-1 21 4L24 1 27 11 18 10 20 7C11 4 3 13 4 22Z',sea,1.28)+
  gem(7,12,1.94,3,ruby))+
  f('M17 8Q11 15 22 18Q15 25 10 17Q8 10 17 8Z',light)+star(20,13,3.6,5,ruby);
 const polestar=petals(4,f('M11.7 12 2 2 14.2 9Z',jade))+
  f('M16 .5 20 11.7 31.5 16 20 20.3 16 31.5 12 20.3 .5 16 12 11.7Z')+
  petals(4,f('M16 4 16 16 12.9 12.9Z',lapis))+
  disc(16,16,5.2,scarlet)+star(16,16,5.3,6.44,light);

 // Keen Eye. The marsh hawk's long brow ends at its hooked beak.
 const keeneye=f('M1 3 14 6Q22 3 26 10Q33 13 29 24Q27 18 22 18L17 21 9 30 10 23 2 26 7 18 1 17 7 13Z')+
  f('M6 8 24 11Q19 22 10 15ZM5 23 10 17 14 19ZM12 24 15 20 18 20Z',ink)+
  dot(16.7,13,3.4,jade)+dot(17.4,12.6,1.85,ink)+dot(16.2,11.7,.92,light)+
  f('M1 3 21 8 24 11 8 8ZM25 11Q31 13 29 20L27 15 23 14Z',light)+
  s('M24 13 21 17 25 16.3',1.55,scarlet);

 // Three flights fan out from a single draw. Keep air between the shafts at 16px.
 const skirmish=pair(s('M5 12 11 26',2.45)+
  f('M1 7 10.5 12 6 13.5 3 18Z')+f('M1 7 6 13.5 3 18Z',light)+
  f('M5 21 10 23 13 30 7 27Z',jade))+
  s('M16 9V29',2.7)+f('M16 1 22 12 16 10 10 12Z')+
  f('M16 1V10L10 12Z',light)+gem(16,8,1.7,3,scarlet)+
  f('M13 20 16 23 19 20V28L16 31 13 28Z',ruby)+s('M16 24V29',1.4,light);

 // A single sweet plume above three coals, then the teeth of the ice.
 const incense=f('M12 17C2 12 8 6 17 7Q24 7 19 1C34 7 18 12 13 10Q6 10 12 17Z',jade)+
  f('M16 15C22 15 19 10 28 10Q24 11 24 15L19 18Z',light)+
  gem(5,6,1.8,3.1,ruby)+gem(16,14.8,3.6,4.4,ruby)+
  pair(gem(8.5,17,3.4,2.8,scarlet))+
  f('M13 25H19L21 28 25 29V31H7V29L11 28Z')+
  enamel('M2 18H30L26 24 16 27 6 24Z',scarlet,2.1)+
  s('M6 19H26',1.6,light)+pair(gem(10,22.3,1.45,1.75))+gem(16,22.7,2.4,3,light);
 const rimebite=pair(enamel('M2 7 12 9 6 23Z',sea)+f('M3 9 7 11 6 21Z',light))+
  enamel('M9 9 16 5 23 9 16 30Z',lapis)+
  f('M10 10 16 14V28Z',light)+f('M16 14 22 10 16 28Z',jade)+
  f('M1 2 9 5 16 1 23 5 31 2 30 10 23 8 16 13 9 8 2 10Z')+
  pair(f('M4 5 10 6 5 8Z',sea))+gem(16,7,4,4.5,sea)+gem(16,6,2,2.5,jade);
 // Snow Blind. A band of snow crosses a lapis hood above icicle hems.
 const snowblind=enamel('M16 1.5Q27 6 27 17L30 27 22 25 16 30 10 25 2 27 5 17Q5 6 16 1.5Z',lapis,2)+
  f('M16 7 23 15 21 23 16 28 11 23 9 15Z',ink)+
  pair(f('M9 15 10 24 6 26Z',jade))+
  f('M2 15 30 10 27 17 22 18 20 25 18 19 13 20 11 24 10 20 5 21Z',jade)+
  f('M1 15 31 10 27 14 4 19Z',light)+
  gem(16,23,2.2,3,light)+star(16,8,6,5,light);
 const vigilance=pair(f('M1 6 6 10Q5 21 15 25L16 31Q7 28 3 20L9 23 2 16 6 18 1 13Z')+
  f('M1 6 6 10 6 16Z',light))+
  enamel('M16 23Q8 17 8 12Q9 6 16 11Q23 6 24 12Q24 17 16 23Z',scarlet,1.85)+
  f('M10 13Q11 9 16 13L12 17Z',ruby)+star(16,5,6.8,5,light)+gem(16,15,2.3,3.4,light);

 // Points meet at arm's length. Three shields overlap beneath the pikes.
 const pointblank=pair(f('M1 14H6L3 8 15 16 3 24 6 18H1Z')+
  f('M4 9 14 16H8Z',light)+f('M8 16H13L6 21Z',scarlet)+
  f('M4 2 12 6 13 10ZM4 30 12 26 13 22Z',ruby))+
  star(16,16,5.5,15,light)+gem(16,16,2.4,4,ruby);
 const phalanx=pair(f('M6 3 10 10 7.7 12V26H4.3V12L2 10Z')+
  f('M6 5V11L3.5 9.5Z',light)+
  enamel('M2 14 7 12 13 14V22L7 27 2 23Z',sea,1.9)+gem(6,18.8,2,3,jade))+
  f('M16 .4 20 6 17.7 7.5V15H14.3V7.5L12 6Z')+
  s('M9 14 16 11 23 14V25L16 30 9 25Z',3.8,ink)+
  enamel('M9 14 16 11 23 14V25L16 30 9 25Z',scarlet,1.95)+
  stone(16,20,4.9,6,ink)+gem(16,19.4,1.8,3,light);

 // Coins spill through a cut seam. The salt drop rests in a cockle shell.
 const cutpurse=f('M3 3 11 5 18 2 15 9Q21 15 21 20L5 25Q-2 20 7 9Z')+
  f('M8 11H14L18 20 5 23Q2 18 8 11Z',scarlet)+
  s('M5 9H17',4.4,ink)+s('M5 9H17',2.1,jade)+
  s('M6 24 23 10',5.5,ink)+f('M4 25 18 8 24 14Z',light)+
  f('M4 25 21 11 24 14Z',sea)+s('M18 7 25 14M22 10 29 3',2.9)+
  stone(28.2,3.9,3.2,3.4,ruby)+disc(15,27,3.45,scarlet)+disc(25.6,22.5,4.1,ink)+gem(25.6,22.5,2.2,3);
 const brine=enamel('M16 30 3 20Q-1 13 6 12Q4 6 11 7L16 12 21 7Q28 6 26 12Q33 13 29 20Z',sea,1.85)+
  pair(s('M5 14 15 27 9 10M4 20 12 24',1.48)+f('M5 15 8 20 3 17Z',jade))+
  enamel('M16 1Q26 13 21 18Q16 24 11 18Q6 13 16 1Z',lapis)+
  f('M16 5Q8 15 15 18Q12 14 16 5Z',light)+f('M16 18 20 12Q22 17 16 18Z',jade)+
  stone(16,26.8,3.7,4.3,ruby);

 // The trowel strikes the brick course. A light burns between the towers.
 const mortar=f('M2 20H16V25H2ZM18 20H25V25H18ZM6 27H14V31H6ZM16 27H30V31H16Z')+
  f('M4 22H14V24H4ZM18 28H28V30H18Z',scarlet)+
  s('M16 14 25 5',2.5)+s('M22 9 28 3.6',6.2)+s('M23 8 27 4.5',3,scarlet)+
  enamel('M6 17 14 5 22 14Z',sea,1.9)+f('M6 17 14 5 15 11Z',light)+
  star(6,16.6,5.5,6.8,light)+f('M1 5 7 9 6 12ZM8 1 11 2 10 7Z',ruby);
 const highwall=pair(enamel('M2 6H5V10H8V6H11V14L9 16V28H2Z',lapis,1.8)+
  s('M2 15H9M2 21H7',1.45)+gem(5.5,18,1.48,2,jade))+
  f('M1 26H31V30H1ZM7 16H25V28H7Z')+
  f('M11 28V23A5 5 0 0 1 21 23V28Z',ink)+s('M8 18H24',1.3,scarlet)+
  f('M16 16Q9 13 13 7L14 10Q18 6 16 1Q26 11 16 16Z',ruby)+
  f('M16 16Q13 13 18 9Q20 13 16 16Z',light)+pair(gem(11,4,1.26,2.6));

 // Ribbons trail from the dancer's raised heel.
 const veilstep=f('M3 2Q11 6 20 1L17 14 21 19 14 25 8 19Z')+
  f('M6 5 16 7 15 14 10 17Z',lapis)+s('M7 6 16 13M9 15 17 5',1.96,jade)+
  f('M13 19C8 11 2 16 1 25Q5 18 12 23L16 18Z',ruby)+
  enamel('M9 16Q17 22 22 23Q28 25 30 18Q32 31 21 30L8 22Z',scarlet,1.9)+
  f('M12 21 24 27Q19 28 12 21Z',light)+stone(11,18,3.3,4,sea)+star(24,14,5.4,6.3,light);

 // Overlapping sun and moon. A bolt travels along the brass polar axle.
 const conjunction=f('M1 6 8 8 10 1 14 7 19 4 17 27 12 25 8 31 7 24 1 26 4 20 0 16 4 12Z')+
  disc(11,16,8.75,scarlet)+disc(21,16,8.75,lapis)+
  f('M21 9Q32 16 21 23Q27 16 21 9Z',jade)+
  f('M16 9Q25 16 16 23Q7 16 16 9Z',ink)+
  star(16,16,8.5,11.5,light)+gem(16,16,1.85,3.1,ruby);
 const axis=g('rotate(34 16 16)',
  s('M16 3V29',3.7)+ring(16,16,10.2,1.5,jade)+
  enamel('M2 16C2 9 30 9 30 16S2 23 2 16Z',lapis,2.15)+
  stone(16,4.5,3.4,4.5,ruby)+stone(16,27.5,3.4,4.5,ruby))+
  s('M18 5 9 17H16L13 27 24 14H17Z',3.4,ink)+
  f('M18 5 9 17H16L13 27 24 14H17Z',light)+gem(5,7,2,3.5,jade);

 const jobs={ranger,censer,scribe,mender,lancer,corsair,mason,dancer,stargazer,regent,secret};
 const named=Object.fromEntries(Object.entries(jobs).map(([id,mark])=>['job-'+id,mark]));
 const skills={reedshot,pyre,whiteout,poultice,sunpike,ransom,masonward,nightreel,polestar};
 const traits={
  keeneye,skirmish,
  incense,coalheart:enamel('M16 29Q2 17 2 11Q4 0 16 7Q28 0 30 11Q30 17 16 29Z',scarlet)+scaled(7,6,.56,old.ember),
  rimebite,snowblind,
  fervour:f('M16 29Q2 17 2 11Q4 0 16 7Q28 0 30 11Q30 17 16 29Z')+
   f('M16 7 20 17 16 15 12 17Z',scarlet)+s('M16 12V23M11 18H21',2.22,ink),
  vigilance,pointblank,phalanx,cutpurse,brine,mortar,highwall,
  veilstep,crescent:f('M25 3A14 14 0 1 0 28 25Q5 26 25 3Z')+star(22,14,7,8,jade),
  conjunction,axis
 };
 return {...jobs,...named,...skills,...traits};
}
