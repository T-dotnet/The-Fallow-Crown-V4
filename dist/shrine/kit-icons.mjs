// The same enamels and cuts as the hand models. At tray size there is
// only room for a raised lip, a warm return and a single light-facing bevel.
export function kitIcons({f,s,g,ring,gem,star,petals,pair,ink,light,ruby,jade}){
 const bronze='var(--sigil-bronze,#a75a29)',lapis='var(--sigil-lapis,#23456c)';
 const red='var(--sigil-madder,#a32620)',sea='var(--sigil-sea,#106875)';
 const glint=d=>f(d,light),shade=d=>f(d,bronze,.83);
 const field=(d,c,w=1.8)=>f(d,c)+s(d,w);
 const disc=(x,y,r,c,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="currentColor" stroke-width="'+w+'"/>';
 const stone=(x,y,w,h,c=ruby)=>gem(x,y,w,h)+gem(x,y,w*.72,h*.74,c===jade?sea:red)+gem(x,y-.45,w*.48,h*.51,c);
 // Stamp four rim stones in two cuts. Inventory rows repeat these at
 // small sizes, so whole quarters of each patterned rim share one path.
 const studs=c=>f('M16 .4 18.7 3 16 5.6 13.3 3ZM16 26.4 18.7 29 16 31.6 13.3 29ZM.4 16 3 13.3 5.6 16 3 18.7ZM26.4 16 29 13.3 31.6 16 29 18.7Z')+
  f('M16 1.5 17.5 3 16 4.5 14.5 3ZM16 27.5 17.5 29 16 30.5 14.5 29ZM1.5 16 3 14.5 4.5 16 3 17.5ZM27.5 16 29 14.5 30.5 16 29 17.5Z',c);

 // Crown Warden. The eye slit and the flared cheek pieces part under
 // the three points of the crown. The wings remain clear of the visor.
 const warden=pair(f('M.7 6 9 10V16Q2 13 .7 6ZM1.5 14 9 18V23Q3 21 1.5 14Z')+
  glint('M.7 6 9 10 8 12ZM1.5 14 9 18 7 19Z'))+
  f('M7 4 13 8 16 .7 19 8 25 4 24 15V24L16 31.4 8 24V15Z')+
  shade('M16 1 19 8 16 13ZM24 8V24L16 31 21 21Z')+
  glint('M7 4 13 8 10 11ZM13 8 16 1V10ZM8 16 11 20 10 24Z')+
  f('M9 12 16 15 23 12V23L16 29 9 23Z',lapis)+
  pair(f('M9 14 15 17V20L9 17Z',ink)+f('M10 19 14 22V26L10 22Z'))+
  f('M14.7 15H17.3L16 29Z',light)+stone(16,10,4,5);
 // Vesper Cantor. One lit string runs from the Vesper star to the foot.
 const cantor=pair(f('M12 11C-1 5 6 23 16 22V26C3 26-6 4 8 4L12 2 10 6Z')+
  glint('M10 6C-1 4 .6 17 10 22Q-5 6 12 2Z')+
  f('M11 7 12 11 7 9Z',jade))+
  s('M7 12H25M6 30H26',2.4)+s('M12 13V22M20 13V22',1.65,jade)+
  s('M16 10V23',1.8,light)+f('M10 24H22L24 28H8Z')+
  shade('M10 25H22L23 27H9Z')+stone(16,24,4.4,5,jade)+star(16,6,4.7,5.7,light);
 // Ash Duelist. Opposing swept sabres, bound by a coal.
 const duelist=pair(f('M1 2Q10 11 22 17L18 22Q1 12 1 2ZM18 19 21 16 31 27 27 31Z')+
  glint('M1 2 13 13Q6 12 1 2ZM21 17 29 27 26 26Z')+
  f('M15 25 24 15 27 18 18 27Z')+shade('M17 25 25 17 27 18 18 27Z'))+
  f('M16 0Q23 6 21 11L25 9Q25 19 16 23Q7 19 7 8L11 11Q11 6 16 0Z',ink)+
  f('M16 1Q22 7 19 14L23 11Q22 18 16 21Q9 18 9 11L13 14Q11 8 16 1Z',red)+
  f('M16 1Q21 8 16 17L13 14Q12 7 16 1Z',ruby)+star(16,14,4,6,light);
 // The oracle's iris stays round even where lightning splits the eyelids.
 const oracle=pair(f('M11 1H16L12 6H15L11 10 3 12 8 7H5ZM7 21 14 24 8 31 9 27H4Z')+
  glint('M11 1H16L8 7ZM7 21 12 24 6 25Z'))+
  f('M.5 16Q16 .5 31.5 16Q16 31.5 .5 16Z')+
  shade('M1 16Q16 26 31 16Q16 31 1 16Z')+
  f('M4 16Q16 5 28 16Q16 27 4 16Z',ink)+disc(16,16,5.6,sea,1.4)+
  gem(16,16,4,6,jade)+gem(16,16,1.8,4,lapis)+star(13.5,13,2.5,3.3,light);
 // Icon Saint. A disk of hammered metal sits behind the folded veil.
 const saint=disc(16,12.9,11.5,bronze,1.9)+
  glint('M6 14Q6 3 17 3L15 9Z')+pair(gem(3.3,10,2.5,1.6)+gem(3.5,17,2.7,1.5))+
  field('M3 28 7 20 8 13Q9 7 16 5Q23 7 24 13L25 20 29 28Q16 32 3 28Z',lapis)+
  pair(f('M6 27 10 17 14 22 10 27Z',red)+glint('M7 27 12 20 12 22Z'))+
  glint('M11.5 13 16 9 20.5 13Q20 19 16 21Q12 19 11.5 13Z')+
  shade('M16 9 20.5 13Q20 19 16 21L18 15Z')+
  s('M12.6 14 14.7 15M19.4 14 17.3 15',1.35,ink)+star(16,25,5.3,5.9,jade)+gem(16,5,1.6,2.5,ruby);
 // Bellfounder. A flared bronze bell with a hot seam and a free clapper.
 const founder=ring(16,4.5,3.1,2.2)+disc(16,25.8,3.9,red)+
  pair(s('M3 10Q-.2 16 4 21',1.9,jade))+
  f('M3 25 7 18 8 12Q9 6 16 6Q23 6 24 12L25 18 29 25Z')+
  shade('M15 6Q22 6 24 12L25 18 28 24H18Q21 13 15 6Z')+
  glint('M7 19 9 12Q10 8 14 8L11 18ZM4 23H27L3 25Z')+
  s('M8 18Q16 20 24 18M6 21H26',1.35,ink)+stone(16,14,4.2,5.6);

 // Dawnblade, Ash sabre and Gilt sceptre.
 const sword=f('M16 .5 20 7 19 19H13L12 7Z')+
  glint('M16 1V18L13 7Z')+f('M16 2 19 7 18 18H16Z',lapis)+
  f('M7 16 15 18 25 16 26 21 19 20 18 27H14L13 20 6 21Z')+
  glint('M7 16 15 18 7 19ZM25 16 25 18 17 18Z')+
  shade('M6 21 16 18 26 21 18 20 17 27H15L14 20Z')+
  s('M14 24 18 23M14 26 18 25',1.2,ink)+stone(16,19,4.2,4.6)+gem(16,28.4,3.6,3)+
  star(7,9,4.1,5.5,light)+star(24,5.5,3,3.8);
 const sabre=f('M1 1Q9 13 23 15L18 22Q3 16 1 1Z')+
  glint('M1 1Q6 15 19 20L18 22Q3 16 1 1Z')+
  f('M5 9Q11 15 21 16L19 19Q11 17 5 9Z',red)+
  s('M14 22Q18 34 27 27',2.25)+
  f('M13 21 16 21 21 15 21 12 26 15 22 20 30 26 26 30 19 23 16 26Z')+
  shade('M19 23 21 21 28 27 26 30Z')+glint('M21 15 26 15 17 20Z')+
  stone(20,20,3.9,4.3)+gem(27,27,3.6,4,light);
 const sceptre=f('M13.8 12H18.2L17.5 29H14.5Z')+
  shade('M16 13H18V27H16Z')+disc(16,9.3,7,lapis,2.2)+
  pair(f('M2 5Q8 11 10 11Q10 15 15 16V19Q4 18 2 5Z')+
   glint('M2 5 10 11 7 12Z'))+
  stone(16,9,4.3,6,jade)+s('M11 18H21M13 21H19',2)+gem(16,2.4,2.1,2.3,light)+stone(16,27.5,3.8,4);
 // A feathered procession kite, and a crescent set into silver glass.
 const kite=f('M16 .6Q24 3 28 8L25 21 16 31.6 7 21 4 8Q8 3 16 .6Z')+
  shade('M16 1Q24 3 28 8L25 21 16 31V25L23 19 26 9Z')+
  glint('M4 8 16 1 7 10 8 19Z')+
  f('M16 4Q22 6 25 9L22.5 20 16 27.5 9.5 20 7 9Q10 6 16 4Z',lapis)+
  pair(f('M8 9 15 13V19L10 16ZM10 18 15 21V24Z')+
   glint('M8 9 15 13 13 14Z'))+stone(16,12,4.7,7)+gem(16,21,1.6,4.5,light);
 const mirror=disc(16,16,13,lapis,2.5)+
  f('M5 15A11 11 0 0 1 23 7L10 25Q5 21 5 15Z',sea)+
  glint('M21 7C8 5 4 23 17 25Q23 26 26 19C15 25 10 13 21 7Z')+
  star(21,14,5.5,6.6,jade)+studs(sea);
 const armor=f('M1 12 5 4 11 2Q16 9 21 2L27 4 31 12 25 16 23 22 26 27 16 31 6 27 9 22 7 16Z')+
  pair(f('M3 11 6 5 10 4 8 13Z',red)+glint('M3 11 6 5 10 4 6 8Z'))+
  f('M9 13 11 6 16 10 21 6 23 13 16 20Z',lapis)+
  shade('M16 20 24 14 22 21 25 27 16 30Z')+
  s('M8 17 16 23 24 17M9 23 16 26.5 23 23',1.6,ink)+
  glint('M9 14 16 20 10 17Z')+stone(16,13.5,3.9,5.4,jade);

 // Blue glass above a broken halo. The little flared bell hangs below
 // Vesperbrand's hilt. The second relic keeps its crossed seals.
 const vesper=ring(16,13,10.2,2)+
  pair(f('M4 5 10 7 9 11ZM2 17 9 16 10 19Z')+gem(6,13,2,3,jade))+
  f('M16 .5 21 8 19 20 23 18 25 22 18 22 17.5 26 21 30H11L14.5 26 14 22 7 22 9 18 13 20 11 8Z')+
  f('M16 4 19 9 16 20 13 9Z',sea)+f('M16 4V19L13 9Z',jade)+
  glint('M11 8 16 .5 13 9ZM9 18 14 20 8 20ZM12 29 15 26V29Z')+
  shade('M17.5 26 21 30H16Z')+stone(16,20.5,4.2,4,jade);
 const reliquary=disc(16,16,13,lapis,2.4)+ring(16,16,9.6,1.2,jade)+
  studs(red)+
  pair(s('M4 10 27 22',2.2))+
  stone(16,16,8.3,11.6)+glint('M11.5 15 16 8V14L13 17Z')+
  shade('M16 27 24 16 21 17Z');

 // The two mill shields carry the same wheat ear. One has straight
 // brass stays, the other the toothed edge of the thresher wheel.
 const wheat=pair(f('M10 10Q15 11 15.5 16Q10 15 10 10ZM10 16Q15 17 15.5 22Q10 21 10 16Z'))+
  gem(16,10,2.2,5,light)+s('M16 14V24',1.5,light);
 const pavise=f('M4 6 16 1 28 6V25L16 31 4 25Z')+
  shade('M16 1 28 6V25L16 31V27L24 23V7Z')+
  glint('M4 6 16 1V3L6 7V24L4 25Z')+
  f('M7 7 16 4 25 7V24L16 28 7 24Z',red)+
  pair(s('M8 8V23',1.5))+wheat+stone(16,24,3.2,3.6);
 const hook=f('M1 14Q8-2 22 3C32 7 30 20 21 25L15 19C30 7 15 5 1 14Z')+
  glint('M1 14Q8-2 22 3Q12 1 1 14Z')+
  f('M8 9Q20-1 26 10Q29 17 20 22L18 20Q31 5 8 9Z',sea)+
  s('M15 5Q25 4 25 13',1.45,jade)+
  s('M17 21 8 29',4.3)+s('M14 25 10 28',1.3,red)+
  gem(8,28,3,3,light)+stone(19,20,4.1,5.3);
 // The orchard crest has hooked thorns and a red apple with a cut leaf.
 const briar=petals(4,f('M9 8 12 4 16 .5 17 4 22 8 15 10ZM16.7 5.4 21.7 4.7 27 5 25.2 8.2 25.9 14.6 19.5 11.1Z')+
  shade('M16 .5 17 4 22 8 16 7ZM27 5 25.2 8.2 25.9 14.6 22.4 9.6Z'))+
  disc(16,16,10.5,lapis,1.7)+
  f('M16 13C7 7 6 24 14 24L16 23 18 24C26 24 25 7 16 13Z',red)+
  f('M16 13Q10 9 9.5 16Q9 21 14 22L18 21Q14 18 16 13Z',ruby)+
  f('M14 13Q14 9 10 9Q15 8 16 11Q17 6 23 7Q22 12 16 13Z',jade)+star(13,16,3.2,4,light);
 // A red iron maul between a pair of turned brass striking shoes.
 const mallet=g('translate(-1 3) scale(.95) rotate(36 16 16)',
  f('M13.7 14H18.3V29H13.7Z')+shade('M16 16H18V29H16Z')+
  s('M14 22 18 21M14 25 18 24',1.35,ink)+
  f('M2 4 7 4 8 6H24L25 4H30V18H25L24 16H8L7 18H2Z')+
  shade('M2 14 7 15H25L30 13V18H25L24 16H8L7 18H2Z')+
  glint('M2 4H7L4 15H2ZM8 6H24V8H8ZM25 4H30L25 7Z')+
  f('M8 8H24V14H8Z',lapis)+disc(16,11,6,red,1.6)+star(16,11,5.9,5.6,light)+
  gem(16,11,1.8,2.3,ruby)+gem(16,28.5,3.7,2.5));
 const chime=field('M16 1.8C33 2 33 30 16 30.2C-1 30-1 2 16 1.8Z',lapis,2.2)+
  ring(16,8.5,2.7,1.6)+
  f('M7 22 10 17 11 12Q16 6 21 12L22 17 25 22Z')+
  shade('M17 10Q21 10 22 17L25 22H16Z')+
  glint('M10 18 12 12 14 11 12 18ZM7 22 9 20H23Z')+gem(16,24,2.1,2.9)+
  s('M17 7 14 15 19 16 13 25',3.25,ink)+s('M17 7 14 15 19 16 13 25',1.64,jade);
 const sickle=f('M6 10Q11-2 23 3L27 3 26 6 31 9 29 11 31 16 28 17 27 22 20 20 19 18Q30 4 6 10Z')+
  f('M10 7Q22 1 27 11Q29 17 23 22L19 19Q30 4 10 7Z',red)+
  f('M18 5Q26 6 27 12L23 19Q29 8 18 5Z',ruby)+
  glint('M6 10Q18 5 21 12Q17 7 6 10ZM25 14 24 20 17 24Z')+
  s('M20 20 10 29',4.4)+s('M16 24 11 28',1.4,red)+
  disc(20,21,4.7,red)+star(20,21,4.5,4.5,light)+star(12,14.5,5,5.7,light);
 const sheaf=petals(4,f('M14.5 6V1H17.5V6ZM19.7 6.6 22.2 2.3 24.8 3.8 22.3 8.1ZM23.9 9.7 28.2 7.2 29.7 9.8 25.4 12.3Z'))+
  disc(16,16,12.9,red,2.5)+ring(16,16,9.65,1.2)+wheat+
  s('M9 20 16 23 23 20',1.8)+stone(16,22,2.9,3.2);
 const comb=field('M16 1.6 29 9V23L16 30.4 3 23V9Z',bronze,2.4)+
  f('M5 11 16 4 27 11V22L16 28 5 22Z',ink)+
  pair(glint('M15 16Q9 6 6 13Q5 17 12 17Q5 20 11 23Q15 23 15 16Z')+
   s('M15 12 12 8',1.5))+f('M12 14 16 10 20 14 19 22 16 26 13 22Z')+
  s('M13 16H19M13 20H19',1.9,ink)+gem(16,12,1.8,2.4,ruby);
 const lance=s('M3 29 22 10',3.7)+s('M4 28 17 15',1.25,lapis)+
  f('M31 1 25 14 17 15 18 7Z')+glint('M31 1 18 7 17 15Z')+
  f('M27 5 24 12 19 13Z',lapis)+
  f('M15 14Q23 18 31 16L26 21 30 25Q21 25 14 18Z',red)+
  f('M15 14Q22 19 31 16Q28 21 22 20Z',ruby)+
  s('M29 25Q21 25 14 18',1.5)+stone(16,16,3.7,4.4,jade)+gem(3.5,28.5,2.5,2.5,light);
 const nightstar=f('M14 17H18V29H14Z')+shade('M16 19H18V28H16Z')+
  pair(f('M1 10Q9 19 16 17V23Q4 22 1 10Z')+glint('M1 10 11 18 6 18Z'))+
  disc(16,11.4,9.1,lapis,1.85)+
  f('M6 11 13 9 11 5 15 7 16 .5 18 7 22 5 20 9 26 11 20 13 22 18 18 16 16 23 14 16 9 18 12 13Z',light)+
  stone(16,11,4.2,5.7,jade)+stone(16,27.7,3.5,3.8);

 // One illuminated leaf of the book of Arts. The rolled edge and wax
 // seal distinguish a learnable skill from opening the entire book.
 const skill=f('M4 2H25Q30 2 30 9H26V20H22V28H3Q1 28 1 22H6V9H4Q0 7 4 2Z')+
  f('M8 5H25L23 8V22H8Z',light)+
  f('M9 6H22V21H9Z',lapis)+star(13,11,4.1,5.1,light)+
  s('M17 10H20M17 13H20M11 17H18M4 25H16',1.5)+
  shade('M3 5H6V9Q2 9 3 5ZM26 4Q29 5 29 8H24ZM1 22H18L16 24H4L5 28H3Z')+
  f('M19 21 25 19 29 30 24 28 20 31Z',red)+
  disc(22,20,6,red,1.8)+star(22,20,4.8,5.4,light);
 const trait=pair(f('M1 13Q13 14 15 30Q2 29 1 13ZM5 3Q13 5 12 14Q4 13 5 3Z')+
  f('M3 16Q10 17 14 28Q6 27 3 16ZM7 6 11 12Q6 11 7 6Z',sea)+
  f('M3 16 14 28Q6 27 3 16ZM7 6 11 12 8 10Z',jade))+
  star(16,11,6.5,10.4,light)+gem(16,11.5,2.4,4.6,bronze)+gem(16,11,1.25,2.3,ruby);
 const equip=pair(f('M1 3H9L18 15 14 22 2 11Z')+
  f('M4 5H8L15 15 12 16 4 10Z',red)+
  f('M4 5 8 6 14 15 12 14Z',ruby))+
  f('M16 13 23 22 25 27 16 31 7 27 9 22Z')+
  shade('M7 27 16 24 25 27 16 31Z')+disc(16,20,8,lapis)+
  pair(gem(8,20,1.8,2.1,light))+stone(16,20,5.3,7)+glint('M13.8 19 16 16V19Z');
 // The two Bellfounder traits share the drop on the clapper.
 const aftertone=pair(s('M7 5Q-2 16 7 27',2.6)+
  s('M11 9Q5 16 11 23',1.85,jade)+glint('M2 16Q2 9 7 4L6 8Z'))+
  f('M16 .6 19 12 25 16 19 20 16 31.4 13 20 7 16 13 12Z')+
  glint('M16 1V16L9 16 14 13Z')+shade('M16 30V16H23L18 20Z')+
  stone(16,16,4.4,7.4);
 const watchlight=f('M16 1Q22 5 29 5V14Q29 24 16 31Q3 24 3 14V5Q10 5 16 1Z')+
  shade('M29 6V14Q29 24 16 31V26Q24 23 26 10Z')+
  glint('M3 5Q9 5 16 1L12 6 5 8V17Z')+
  f('M16 4 26 8V15Q26 22 16 28Q6 22 6 15V8Z',lapis)+
  f('M16 24Q5 20 11 13L13 16Q12 10 17 7Q17 12 21 13L22 10Q26 21 16 24Z',ruby)+
  glint('M16 23Q12 22 13 18L15 19 17 13Q22 21 16 23Z');
 // The straight spear and arrow have different heads, and only the
 // arrow carries flight feathers. The caravan lance has twin pennants.
 const spear=s('M3 29 21 11',4.3)+
  s('M6 26 17 15',1.4,red)+f('M30.8 1.2 27 15 19 18 14 13 17 5Z')+
  glint('M30.8 1.2 16.5 15 14 13 17 5Z')+
  f('M28 4 25 13 18 16Z',lapis)+
  f('M10 11Q14 13 18 18L22 21 20 23 9 13Z')+
  shade('M11 14 15 14 21 22Z')+stone(16,16,3.7,4.2,jade)+gem(4,28,2.8,3.2,light);
 const arrow=f('M2 23 10 15 11 21 17 22 9 30 2 30Z')+
  f('M4 24 9 19 9 23 14 23 9 28H4Z',sea)+glint('M2 23 10 15 9 19 4 25Z')+
  s('M4 28 24 8',2.9)+s('M3 29 9 23',1.3,jade)+
  f('M13 6 30.8 1.2 26 19 22 10Z')+glint('M13 6 30.8 1.2 22 10Z')+
  shade('M22 10 30 2 26 19Z')+gem(20,12,3.4,3.4)+gem(20,12,1.8,1.8,ruby);
 const boot=f('M3 3H21L19 15 24 19Q31 20 31 26H18L12 24V29H5L6 17Z')+
  f('M6 6H18L16 16 22 21 27 21 29 24H19L12 21 8 23V16Z',red)+
  f('M7 7H15L11 19 8 22 9 17Z',ruby)+
  f('M3 3H22L20 9H4ZM13 18 18 15 22 19 17 24 12 22ZM16 26H31V28H17Z')+
  shade('M4 7H21L20 9H4ZM6 24 12 22V26H6ZM17 27H31L17 29Z')+
  glint('M3 3H22L18 5H4ZM26 19 29 21 30 24H22Z')+
  s('M16 18 18 20M14 20 16 22',1.15,ink)+stone(12,9,4.6,5.3,jade);

 return {warden,cantor,duelist,oracle,saint,founder,
  'job-warden':warden,'job-cantor':cantor,'job-duelist':duelist,
  'job-storm':oracle,'job-saint':saint,'job-founder':founder,
  sword,sabre,sceptre,kite,mirror,armor,vesper,reliquary,
  pavise,hook,briar,mallet,chime,sickle,harvest:sickle,sheaf,comb,lance,nightstar,
  skill,trait,equip,aftertone,watchlight,spear,arrow,boot};
}
