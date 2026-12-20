// Inlaid on the same 32-unit ground as the job seals. Keep the outer rim
// in the wearer's metal so armed, disabled and paper colours still read.
export function elementIcons({f,s,g,ring,gem,star,petals,pair,ink,light,ruby,jade}){
 const bronze='#a85324',wine='#841d2a',scarlet='#d13922',lapis='#183361',
  blue='#3077b2',ice='#c3f6ff',sea='#11747b',violet='#7769dd';
 const enamel=(path,colour,width=1.9)=>f(path,colour)+s(path,width);
 const scaled=(x,y,k,art)=>g('translate('+x+' '+y+') scale('+k+')',art);

 // The two faces of each ray meet at the raised ridge of the gilding.
 const rays=petals(4,f('M16 .6 18.6 7.7 16 9.4 13.4 7.7ZM26.1 5.9 24 12 20 8Z')+
  f('M16 .6 18.6 7.7 16 9.4ZM26.1 5.9 24 12 22 10Z',bronze,.64));
 const sun=rays+ring(16,16,7.7,2.4)+
  f('M16 9A7 7 0 1 1 15.99 9Z',ruby)+
  f('M10 19Q18 23 22.8 14A7 7 0 0 1 10 19Z',scarlet)+
  star(16,15.7,6.6,7.3,light)+gem(12,11.8,1.3,1.7,light);
 const sunburst=petals(4,f('M16 .5 20.5 11.5 29 3 23 16H16Z')+
  f('M16 .5 20.5 11.5 16 15ZM29 3 23 16 21.5 12Z',bronze,.66))+
  f('M16 5 19 12.7 27 16 19 19.3 16 27 13 19.3 5 16 13 12.7Z',scarlet)+
  star(16,16,10.2,12,light)+gem(16,16,3,4,ruby)+gem(16,15.5,1.3,2.4,light);
 const heat=f('M16 .6 18.4 6H13.6ZM2 5 9.7 8.1 6.2 11.4ZM30 5 25.8 11.4 22.3 8.1ZM.8 16 5.8 13.6V18ZM31.2 16 26.2 18V13.6Z')+
  enamel('M7.4 18A8.8 8.8 0 1 1 24.6 18Z',scarlet,2.2)+
  f('M9 17Q10 9 18.9 9.9Q14 11 15 17Z',ruby)+star(13.1,13.7,2.9,3.8,light)+
  f('M2 23Q8 19 16 21.9T30 21Q27 27 16 24.7T2 23ZM5 29Q11 25 16 27T27 27Q24 31.6 16 30T5 29Z');

 // One curled bank of cloud. The rain runs in three slanting drops,
 // whereas the stroke of lightning opens the whole underbelly.
 const cloud=(shade,lit)=>enamel('M7.2 17.5C.3 17.3 .2 7 8 7.7C11.4 .1 22.2 .9 23.2 8.8C31.7 6.9 32 17.5 25.4 17.5Z',shade,2.2)+
  f('M3 14Q8 16 11.4 12.8Q16.7 17.2 24.2 14.4L28 15.5Q26.8 16.6 25.4 16.6H7Q4.5 16.5 3 14Z',ink,.46)+
  f('M9 18.5 25.6 17.3 29.7 15.8 26.8 18.3Z',bronze,.64)+
  f('M4.6 13.8Q3.4 9.3 9.6 9.7C11.7 1 23.2 5 19.4 10.4C19.9 5.4 12.8 5.9 12.5 12Q7 10.1 4.6 13.8Z',lit)+
  s('M16 13.9Q21 15.9 22 11.1M24.7 13.5Q26.1 11.8 27.4 13.6',1.4,lit)+
  f('M10.1 6.9Q14 1 20 5.1Q14.6 3.8 10.1 6.9Z',light);
 const shower=cloud(blue,ice);
 const rain=shower+f('M11.9 19.6 10 26 6 28 5.8 24ZM20.1 19.6 17.3 29 12.7 31.3 13.1 26ZM27.8 19.6 25.8 26 22 28 21.8 24Z')+
  f('M11.9 19.6 6 28 5.8 24ZM20.1 19.6 12.7 31.3 13.1 26ZM27.8 19.6 22 28 21.8 24Z',jade);
 const weather=scaled(9.2,.1,.67,sun)+scaled(-.5,11,.99,shower);
 const storm=cloud(lapis,'#9cb8ff')+
  s('M6.5 21.5 4 26M26.1 21.5 23.6 26',2.3,ice)+
  s('M15.2 11.7H22L16.9 18.9H22L10.6 30.6 13.6 22H8.2Z',2.4,lapis)+
  f('M15.2 11.7H22L16.9 18.9H22L10.6 30.6 13.6 22H8.2Z')+
  f('M15.2 11.7H20L10.1 21H8.9ZM20.1 19.5 11 30 14.4 21.1Z',light);
 const snow=petals(6,f('M16 .6 17.6 3.4 17.3 7.1 20.5 4.9 20 8.2 17.3 10.5 17.3 15H14.7V10.5L12 8.2 11.5 4.9 14.7 7.1 14.4 3.4Z')+
  f('M16 .6V13L14.7 10.5 12 8.2 11.5 4.9 14.7 7.1 14.4 3.4Z',ice))+
  gem(16,16,5.5,5.7,lapis)+gem(16,16,4.1,4.5,jade)+gem(16,16,2,3.5,light);
 const wet=enamel('M16 1.9C14.9 8.6 5.8 13.5 5.8 20A10.2 10.2 0 0 0 26.2 20C26.2 13.5 17.1 8.6 16 1.9Z',blue,2.2)+
  f('M16 5Q18 12.6 24 17.7L19.1 25.8 15.9 27.2 18.6 17.7Z',lapis,.75)+
  f('M16 6Q12.8 18 10 22Q6.3 17.8 16 6ZM8.2 21Q16 29.4 24.2 20.9Q17 34.9 8.2 21Z',jade)+
  star(12.7,17.6,4.4,6.6,ice);
 const tide=enamel('M2 22C8 24 7 2 22 4Q30.5 5 30.2 14Q26 9 21.3 13Q17.4 17.5 26 20L30 19Q24 27 15 23T2 22Z',sea,1.9)+
  f('M4 22C11 19 11.6 1.9 24.7 6.1C13.1 6 18 20 4 22ZM18.1 9.7Q26 4.2 29 12Q22 8.4 19.7 14Q16.8 19 25.9 21Q12 22 18.1 9.7Z',ice)+
  f('M2.1 28.4Q8 24.4 16 26.7T30 25.3Q27 31.5 16 29.6T2.1 28.4Z',jade)+gem(6,9,1.9,3.2);
 // Wisps cross the face of the moon. Leave dark slots through the mist
 // so it cannot be mistaken for heat haze in a monochrome command tray.
 const fog=f('M18 1.7Q10 12 24 14H8Q8 4 18 1.7Z')+
  f('M18 1.7Q10 12 24 14H14Q9 6.2 18 1.7Z',ice)+
  f('M1 13Q6 10 19 12L28 13 24 15H5ZM1 23.9 11.4 23Q19 20 31 24L27 26H5Z')+
  f('M3 19Q8 15 16 17H21L18 20H7ZM20 20 23 17H31L28 20ZM8 28H23L20 30H12Z',jade)+
  star(24.5,6.6,4.1,5.2,light);
 const wind=f('M2 11H14C22 11 19 1 15 7C15 1 24 .8 23 8Q22 14 14.1 14H7Z'+
  'M1 16H23C29 16 29 10 24 12Q29 6 31 12Q32 19 23 19H5Z'+
  'M3 21H16C27 21 21 34 16.1 28.4Q14.9 27 15.8 25.1C16.5 28.8 22 25 16 24H8Z')+
  f('M1 16H23Q28 15.6 27.5 13Q29 17.5 23 17.5H3ZM2 11H14Q20 11 19 7.3Q21 12 13 12.5H4Z',jade)+
  star(8.1,6,3.5,4.6,light);

 const ember=f('M16 30C2 28 1 18 6.3 10Q6.6 15 10.2 16C7 8 17 7 14.2.8Q23.6 4 21.4 13Q25 11.6 25.1 7C30.6 15 31 26 16 30Z')+
  f('M16 28Q3.9 25.4 6.5 15.8L11 19C8.8 11 17.7 10 16.7 4Q22 10.8 18.8 16Q24 14.7 25.6 12.4Q30 23 16 28Z',scarlet)+
  f('M16.2 28Q8.3 24 9.1 20L13.9 22Q12 16 17.4 11Q16.7 17.9 21.1 20.3L23.8 17Q25 26 16.2 28Z',ruby)+
  f('M16 28Q9.7 25 17.6 17.6Q17.7 21 20.1 22.1Q21.8 25.7 16 28Z',light)+
  f('M6.4 10.4Q1 22.3 12.2 28.2Q3 24 6.4 10.4Z',bronze)+gem(6,5.4,1.7,2.9,ruby)+gem(25.7,3.4,1.1,2);
 const frost=enamel('M16 1.4 22 10 28.9 7.7 26 21 16 29.9 6 21 3.1 7.7 10 10Z',blue)+
  f('M16 3V27L11 11ZM4.6 9.9 10 12 13.2 24.4 7 20ZM27.6 10.1 24 18 19 24.4 22 12Z',jade)+
  f('M16 3 19.9 10.6 16 14.6ZM10 12 13.2 24.4 11.1 12.8ZM24.9 20 19 24.4 27.6 10.1Z',lapis)+
  f('M16 3 16 14.6 11.6 11ZM4.6 9.9 8.4 14.1 7 20ZM22 12 27.6 10.1 21 16.6Z',ice)+
  star(16,18.4,6.6,9,light)+gem(4,25,1.6,2.5)+gem(27.5,24.3,1.3,2.3);
 // Match the six steel blades and the inset jade of the Rimeglass shield.
 const rime=petals(6,f('M16 .6 21.6 7.5 20.4 12.1 16 16 11.6 12.1 10.4 7.5Z')+
  f('M16 3 19.7 8 18.4 13 16 16 12 8Z',ice)+
  f('M16 3 19.7 8 18.4 13 16 16Z',blue))+
  gem(16,16,6.7,7.3,lapis)+gem(16,16,4.9,5.5,jade)+f('M16 10.5 16 17 11.1 16Z',light);
 const bolt=f('M16.4 1.3H27.3L17.7 12.6H26.8L8.2 31 12.6 19.4H5.2Z')+
  f('M16.4 1.3H23L10.2 16.3 5.2 19.4ZM23.4 14.6 8.2 31 16 16.3Z',light)+
  f('M27.3 1.3 17.7 12.6 13 15ZM5.2 19.4 10.2 16.3H16L12.6 19.4ZM26.8 12.6 8.2 31 23 14.6Z',bronze,.83);
 const lightning=bolt+f('M3.8 12.8Q3 5 12.5 3.2L9.3 6.5 10.8 6.5ZM28.6 18.8Q29.4 26 19.7 28.3L23 25 21.2 25Z',violet)+
  star(5.8,7.4,3.7,5,light)+star(26.4,24,3.7,5,ice);
 const tempest=petals(3,f('M3 12Q10-3 23 4L27 9 19 8 20 11 13 7 15 5Q9.4 5 3 12Z')+
  f('M3 12Q11 3 15 5L13 7 20 11Q12 8.9 8.6 14L8 10Z',violet)+
  f('M7 7Q16 .8 22 5L26 8Q17.5 3 7 7Z',ice))+
  scaled(7.5,6.5,.55,bolt);

 const health=enamel('M16 29.4Q2 18.1 2 11C2 3 11.5 1.3 16 7.9C20.5 1.3 30 3 30 11Q30 18.1 16 29.4Z',scarlet,2.2)+
  f('M16 27 6 16 16 20 27.9 10.5 25.6 17Z',wine)+
  f('M4 10Q7 1.1 15.4 10.5L10 18 5.3 14ZM17.2 10Q22.3 2 27 9.5L21 8.3Z',ruby)+
  f('M5.4 12.8Q4.9 6.4 11.5 6.9Q7.9 8 5.4 12.8Z',light)+star(16.7,15.7,7.1,8.8,light);
 const leaf=enamel('M6.4 24C4.3 7 17.2 11 28.7 2.4C28 15 23.8 25.1 6.4 24Z',sea,2.1)+
  f('M8 21Q9.6 12 25.3 7Q14.7 18 8 21Z',jade)+
  s('M3 29Q10 20 23.6 9M12 18 13.9 12.9M16 15.8 22.7 15.4',1.9)+
  s('M4.6 27.6 16 16',.94,light)+gem(22,25.9,2.8,4.3)+gem(22,26,1.5,2.6,ruby);
 const beacon=scaled(4,-.4,.75,ember)+
  f('M1 14 7 16 11 21H21L25 16 31 14 26 24 19 25.4 20 27 25 28.4 26 30H6L7 28.4 12 27 13 25.4 6 24Z')+
  f('M1 14 7.8 22 16 23 24.2 22 31 14 26 24 16 25.2 6 24Z',bronze)+
  s('M6.4 20 11 22.5H21L25.6 20M11.8 28.5H20.2',1.4,light)+gem(16,23.8,3.4,4)+gem(16,23.8,1.9,2.7,ruby);
 const lantern=ring(16,5,3.7,2.2)+enamel('M6 11H26L23 26H9Z',wine,2.4)+
  f('M11.2 11H20.8L19.8 25H12.2Z',ruby)+star(16,18.1,8.6,9.1,light)+
  f('M2.5 12.5 8.6 7.9 16 5 23.4 7.9 29.5 12.5ZM9 24.7H23L27 28.8H5Z')+
  f('M16 5 18.8 10.3 29.5 12.5H16ZM10.2 26H21.8L24.1 28H7.9Z',bronze,.7)+
  s('M9 9.6 15.7 6.6M10 26H22',1.3,light)+gem(16,28.9,2.9,2.7)+gem(16,28.9,1.6,1.9,jade);
 const rally=pair(f('M1 9 11 15V20L3 16ZM3 18 11.3 22 14 30 5 24Z')+
  f('M1 9 11 15V17ZM3 18 11.3 22 12 24.6Z',light)+
  f('M3 16 8.5 17 11 20ZM5 24 12 26 14 30Z',bronze,.75))+
  f('M16 .7 26 12.8 19.2 10.6V23L16 28 12.8 23V10.6L6 12.8Z')+
  f('M16 .7 26 12.8 19.2 10.6V23L16 28Z',bronze,.62)+
  gem(16,10,3.8,6.4,ink)+gem(16,10,2.6,4.5,jade)+s('M16 14V23',1.5,light);
 const sanctuary=f('M3 26V14Q3 7 16 1Q29 7 29 14V26L23.4 27V14Q23.4 10 16 6Q8.6 10 8.6 14V27Z')+
  f('M5 15H7V25H5ZM25 15H27V25H25Z',bronze)+
  f('M9 26V15Q9 10.4 16 7Q23 10.4 23 15V26Z',sea)+
  f('M3 27H29L31 30H1ZM2 13H9V15H2ZM23 13H30V15H23Z')+
  gem(16,4.8,3.7,4.3)+gem(16,4.8,2.3,3,ruby)+star(16,18,8.7,10.4,light)+gem(16,18,2.1,3.1,jade);
 return {sun,clear:sun,sunburst,heat,rain,weather,storm,snow,wet,tide,fog,wind,
  ember,frost,rime,lightning,tempest,leaf,beacon,lantern,rally,sanctuary,
  health,heart:health,healthPotion:health};
}
