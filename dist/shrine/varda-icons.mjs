// Varda's keys, cut glass and wax seals repeat details from Mara's hand
// models. Keep the two workshop conversions recognisable beside the spoils.
export function vardaIcons({f,s,g,ring,gem,star,petals,pair,ink,light,ruby,jade}){
 const bronze='var(--sigil-bronze,#a75a29)',lapis='var(--sigil-lapis,#23456c)';
 const red='var(--sigil-madder,#a32620)',sea='var(--sigil-sea,#106875)';
 const glint=d=>f(d,light),shade=d=>f(d,bronze,.83);
 const disc=(x,y,r,c,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="currentColor" stroke-width="'+w+'"/>';

 // The courier's writ is folded into a bronze edge. Its seal and ribbons
 // hang clear of the pommel and the two curled ends of the guard.
 const edict=g('rotate(34 16 16)',
  f('M16-1 22 6 20 8 21 17 23 19 16 23 9 19 11 17 12 8 10 6Z')+
  shade('M16 1 20 6 18 8 19 19 16 21ZM11 6 16 1 16 11Z')+
  glint('M16-1 16 4 11 7 10 6ZM12 8 14 10 13 17 11 18Z')+
  s('M16 7V15M13.8 10H18.2',1.45,ink)+
  f('M14 19H18V30H14Z')+s('M16 24V29',2,red)+gem(16,30.4,3.7,3.3)+
  pair(f('M5 14Q9 20 16 18V22Q5 23 5 14Z')+glint('M5 14 12 19 7 18Z'))+
  f('M17 19Q26 18 29 23L25 23 24 28Q21 23 17 24Z',red)+
  f('M19 20Q25 18 29 23L24 22 24 26Z',ruby)+
  disc(16,20,4.8,red,1.7)+star(16,20,4,4.6,light));

 // An eight-pane rose window with a single drop of blown glass.
 const rainshield=g('translate(2.4 0) scale(.85 1)',
  disc(16,16,14.1,lapis,2.2)+
  petals(4,f('M16 16 11.4 5Q13 2 16 2ZM16 16 20.6 5Q24 4 26 6Z',sea)+
   f('M16 4 19.5 5 16 12ZM24.5 7.5 26.2 10.7 18.8 13.2Z',jade))+
  glint('M3 14Q4 3 16 2L12 4Q5 7 3 14Z'))+
  f('M16 4Q23 13 23 18A7 7 0 1 1 9 18Q9 13 16 4Z')+
  f('M16 8Q21 15 21 18A5 5 0 1 1 11 18Q11 15 16 8Z',lapis)+
  f('M16 9Q16 15 20 19Q16 25 12 19Q11 16 16 9Z',jade)+
  glint('M16 9 13.4 19Q10.5 17 16 9Z')+star(18,19,2.7,3.4,light)+star(7,6,4.3,5.4,light);

 // Veyra's key has three pierced bows and a stepped bit.
 const keylance=g('rotate(45 16 16)',
  f('M14 5H18V34H14Z')+shade('M16 10H18V34H16Z')+
  f('M17 10H27V14H24V13H21V15H25V17.5H21V20H24V19H27V23H17Z')+
  glint('M17 10H27V12H19V21L17 23Z')+s('M12.6 11H19M13 24H19',2.1)+
  ring(16,1,3.35,2.3)+pair(ring(11,6,3.45,2.4))+
  glint('M11.5 1Q11.5-3 16-3.5L14-1ZM6.5 6Q6.5 1 11 1.5L9 3Z')+
  gem(16,6,4,4.1)+gem(16,6,2.45,2.8,red)+gem(16,5.5,1.5,1.6,ruby)+
  gem(16,33,3.3,3.3,light));

 // Both blades retain the warded key teeth and open ring of the Watch.
 const grip=horn=>f('M14 19H18V27H14Z')+shade('M16 20H18V26H16Z')+
  s('M14 24 18 23',1.4,ink)+ring(16,28.5,2.4,2.1)+
  pair(f('M5 14Q9 18 16 18V21H11V23H9V20H7V22H5Z')+
   glint('M5 14Q9 18 16 18L10 19 5 17Z'))+
  disc(16,19.5,3.9,horn?sea:red,1.9)+gem(16,19,2.2,2.45,horn?jade:ruby)+
  glint('M14 19 16 17 15.8 19Z');
 const watchblade=f('M16 .4 20.7 6.6 21.3 19H10.7L11.3 6.6Z')+
  glint('M16 1V18H12L12.5 7Z')+f('M16 1 19.4 7 20 18H16Z',sea)+
  f('M16 4 17.7 8 17.7 18H14.3V8Z',lapis)+
  f('M16 6V17H15Z')+grip(false);
 const hornblade=g('rotate(21 16 16)',
  f('M10 20Q6 1 23-3Q16 4 21 20Z')+
  glint('M11 18Q9 2 22-2Q15 4 17 18Z')+
  shade('M19 3Q17 9 21 18H18Q16 11 19 3Z')+
  f('M18 1Q12 7 16.5 9Q19 11 15.5 13L17 18H13Q11 14 14 11Q9 8 18 1Z',sea)+
  s('M14 7Q14 9 15.6 10Q17 11 14 14',1.3,jade)+grip(true));

 // The same key badge on the Watch shield and its hide-bound buckler.
 const key=f('M14.6 14H17.4V18H21V20.7H17.4V22H20V24.6H14.6Z')+
  disc(16,11.8,4.35,ink,2.5)+gem(16,11.7,2.5,2.8,ruby)+
  glint('M11 12Q11 7 16 7L14 9Z');
 const watchshield=f('M7 2H25L30 7 29 17Q27 25 16 31Q5 25 3 17L2 7Z')+
  shade('M30 7 29 17Q27 25 16 31V27L26 17Z')+
  glint('M2 7 7 2H24L8 4 4 9 3 17Z')+
  f('M8 5H24L27 8 26 17Q24 23 16 28Q8 23 6 17L5 8Z',lapis)+
  f('M8 5H16V27Q8 23 6 17L5 8Z',sea)+
  pair(s('M11 7Q7 10 9 17L11 20',1.45)+gem(6,7.5,2,2.3,ruby))+key;
 const ringguard=disc(16,16,14.1,bronze,2.3)+
  petals(4,s('M13 3.7 16 6 19 3.7M22.6 5.2 23 9 26.8 9.4',1.5,light))+
  disc(16,16,9.15,lapis,1.7)+
  f('M16 8A8 8 0 0 0 16 24Z',sea)+g('translate(3.2 3.2) scale(.8)',key);
 const fenhide=f('M8 2Q16 7 24 2L31 12 28 12 31 25 26 22 26 29 20 26 16 31 12 26 6 29 6 22 1 25 4 12 1 12Z')+
  f('M7 5 16 10 25 5 29 11 26 11 29 22 24 19 25 27 19 23 16 29 12 23 7 27 8 19 3 22 6 11 3 11Z',bronze)+
  f('M9 7Q16 12 23 7L19 19 16 28 12 19Z',red)+
  pair(glint('M8 2 11 6 6 13 7 9 2 12ZM7 16 11 13 8 23Z')+
   f('M10 11 13 15 14 22 11 19 10 24Z'))+
  f('M5 9Q14 15 27 8L25 13Q14 19 5 12Z',ink)+glint('M19 14 22 13 20 19ZM23 12 25 11 24 16Z')+
  f('M12 5 14 9 18 7 17 11 20 13 17 15 18 19 14 17 12 21 10 17 6 19 7 15 3 13 7 11 6 7 10 9Z')+
  disc(12,13,4.1,sea,1.6)+gem(12,13,2.8,3.4,jade)+star(11,12,2,2.5,light);

 // Royal Writ carries the healing cross. The hourglass from the Regent's
 // breast jewel also flies on the attack standard.
 const writ=f('M5 3H27V22H24V27H5Z')+
  glint('M7 6H24V23H7Z')+shade('M7 6H24V9H7ZM21 10H24V23H16Z')+
  pair(f('M2 1H5V8H2ZM2 21H5V28H2Z'))+s('M5 4H27M5 24H27',3.5)+
  s('M5 3.5H26M5 23.5H14',1.3,light)+
  f('M9 10 12 12 15 9 18 12 21 10 20 15H10Z',red)+s('M10 18H16',1.6,bronze)+
  f('M17 23 25 21 29 31 23 29 17 31Z',ruby)+
  disc(22,21,6.6,red,2)+f('M20.5 17H23.5V19.5H26V22.5H23.5V25H20.5V22.5H18V19.5H20.5Z',light);
 const hour=f('M11 10H21V12L17.5 16 21 20V22H11V20L14.5 16 11 12Z')+
  glint('M12 11H20L16 15ZM12 21 16 17 20 21Z');
 const valor=f('M4 6H7V31H4Z')+shade('M6 7H7V30H6Z')+
  f('M6 5Q12 1 19 5Q25 9 31 6L27 14 31 23Q25 26 18 23Q11 20 6 24Z')+
  f('M8 7Q12 4 19 7Q25 11 28 9L24 14 28 21Q24 23 18 21Q12 18 8 21Z',red)+
  f('M8 7Q14 4 19 7Q23 10 28 9L24 14Q22 11 19 11Q13 8 8 12Z',ruby)+
  f('M20 8 25 11 23 14 26 20 20 19Z',ink,.38)+
  g('translate(-1.5 -2)',hour)+
  gem(5.5,5,4.4,4.9)+gem(5.5,5,2.2,3.1,ruby)+s('M3 25H8',2.1);
 const raiment=f('M9 1Q16 6 23 1L24 5 30 8 31 20 25 22 23 19 27 29Q16 33 5 29L9 19 7 22 1 20 2 8 8 5Z')+
  f('M9 5 16 10 23 5 28 9 29 18 26 19 21 12 20 16 24 27Q16 30 8 27L12 16 11 12 6 19 3 18 4 9Z',red)+
  pair(f('M4 9 9 6 8 12 3 18ZM12 19 15 21 11 27 9 27Z',ruby)+
   glint('M9 1Q12 6 16 6V10L8 6Z')+s('M5 8Q8 13 16 13',1.7))+
  f('M15 21H17V29H15Z')+disc(16,15,6.6,lapis,1.85)+
  g('translate(5.6 4.6) scale(.65)',hour);
 return {edict,rainshield,keylance,fenhide,ringguard,hornblade,watchblade,watchshield,writ,valor,raiment};
}
