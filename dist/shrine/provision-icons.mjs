// Field-size echoes of the apothecary's wares. Leave the hammered rims
// and the broad faces of the bread in the colour of the control.
export function provisionIcons({f,s,g,ring,gem,star,petals,pair,ink,light,ruby,jade}){
 const bronze='var(--sigil-bronze,#a75a29)',lapis='var(--sigil-lapis,#23456c)';
 const red='var(--sigil-madder,#a32620)',sea='var(--sigil-sea,#106875)';
 const shine=d=>f(d,light),shade=d=>f(d,bronze,.82);

 // The Crooked Loaf rests on a folded red cloth. Each score curls up
 // to a bright lip along the cut in the crust.
 const loaf=
  f('M3 21 24 13 31 21 26 23 23 29 16 26 11 30 4 26Z')+
  f('M5 23 25 16 29 20 24 22 22 27 16 24 11 28 5 25Z',red)+
  f('M6 24 13 23 11 28ZM17 23 24 20 22 27Z',ruby)+
  f('M1 19Q2 11 10 8Q15 4 21 5Q28 4 31 12Q33 19 20 23Q9 27 2 24Z',ink)+
  f('M1 18Q2 10 9 8Q14 4 20 5Q27 3 30 10Q33 17 21 21Q7 27 1 22Z')+
  shade('M1 18Q6 22 20 17Q29 13 29 8Q35 18 17 22Q3 26 1 22Z')+
  shine('M2 17Q4 8 12 8L8 11ZM11 8Q14 4 20 5L16 7ZM19 6Q26 3 29 10L24 7Z')+
  f('M6 10Q12 10 14 18Q9 16 6 10ZM12 7Q19 7 21 16Q15 13 12 7ZM19 5Q25 5 27 12Q22 11 19 5Z',bronze)+
  shine('M7 12 14 18Q9 17 7 12ZM13 9 21 16Q16 15 13 9ZM20 7 27 12Q23 13 20 7Z')+
  f('M6 11Q11 12 14 18ZM12 8Q18 9 21 16ZM19 6Q25 7 27 12Z',red,.65)+
  shine('M3 21Q11 23 24 17Q12 24 3 21ZM10 25 12 24 11 27Z')+
  star(27,6,3.7,5,light);

 // Amber Tonic. A knot of red silk, a heavy stopper and the same ivory
 // cross as the larger glass bottle in the exchange.
 const tonic=g('rotate(10 16 17)',
  f('M20 6Q26 4 30 10L25 9 27 14Q22 13 19 8Z',ruby)+
  f('M11 1H21L20 6H23V9H21V11C34 17 28 31 21 31H11C4 31-2 17 11 11V9H9V6H12Z')+
  shade('M17 1H21L20 6H16ZM11 4H20V6H12ZM9 8H23V9H9ZM12 29H21Q26 28 28 21Q28 29 21 31H11Z')+
  f('M13 9H19V12C30 17 26 29 20 29H12C6 29 2 17 13 12Z',ink)+
  f('M6.6 19Q10 16 16 18T25.4 17Q27 26 20 29H12Q7 28 6.6 19Z',red)+
  f('M7 18Q12 15 17 17T25 17Q25 24 21 27Q12 30 8 24Z',ruby)+
  f('M22 9Q24 8 27 14ZM12 5H20V6H12Z',red)+
  ring(16,21,6.4,1.7)+f('M10 21A6 6 0 1 0 22 21A6 6 0 1 0 10 21Z',red)+
  shine('M14.5 16H17.5V19.5H21V22.5H17.5V26H14.5V22.5H11V19.5H14.5ZM11 1H17L12 3ZM10 6H21L10 8ZM7 21Q5 16 13 12L10 15ZM8 25Q12 29 19 29Q10 30 8 25Z'))+
  star(6.5,11.5,3.5,4.8,light);

 // Storm Salt. Three halite points above a lapis dish. The bolt breaks
 // the gilded rim to stay legible on the smallest inventory row.
 const salt=
  f('M1 6 10 9 12 13 16 1 21 12 31 7 29 21 20 26 5 21Z')+
  f('M3 9 9 11 13 20 5 19ZM20 18 24 12 29 10 27 20Z',lapis)+
  f('M3 9 9 11 8 15 5 19ZM24 12 29 10 27 17 24 19Z',jade)+
  f('M8 12 16 .5 24 12 21 22H11Z',ink)+
  f('M9.4 12 16 .5 22.6 12 20 21H12Z',jade)+
  f('M16 2 22.6 12 19 21 16 14ZM5 18 8 15 10 19Z',sea)+
  f('M16 9 22.6 12 20 19 16 15ZM9.4 12 16 15 11 17Z',lapis)+
  shine('M16 .5V9L9.4 12ZM3 9 9 11 8 15ZM24 12 29 10 24 15Z')+
  f('M1 16Q16 21 31 16L26 26 22 29H10L6 26Z')+
  f('M5 19Q16 23 27 19L24 25 20 27H12L8 25Z',lapis)+
  f('M14 12H24L19 20H24L11 31.45 13 24H9Z',ink)+
  f('M15 13.5H21L17 21H22L11.5 30 15 23H11Z')+
  shine('M15 13.5H21L14 19ZM17 21H22L11.5 30ZM1 16 12 18 8 19ZM31 16 25 19 23 18Z')+star(25,6,3.9,5.5,light);

 // Willow Balm. Two fresh leaves over a squat green pot and a chased
 // single-leaf seal. A wide opening distinguishes it from the tonic.
 const balm=
  f('M15 16Q5 16 1 6Q11 3 15 12Q16 3 30 1Q27 13 15 16Z')+
  f('M14 14Q7 14 3 7Q11 5 14 14ZM16 14Q18 4 28 2.8Q25 11 16 14Z',sea)+
  f('M3 7Q11 5 14 14ZM16 14Q18 4 28 2.8Z',jade)+
  f('M4 14Q16 10 28 14Q33 20 28 28Q16 33 4 28Q-1 20 4 14Z')+
  f('M5 17Q16 21 27 17Q30 21 26 27Q16 30 6 27Q2 21 5 17Z',sea)+
  f('M5 18 10 20 9 27 6 26ZM23 20 27 18 26 24Z',jade)+
  f('M3 14Q16 9 29 14V17Q16 21 3 17Z')+
  shade('M3 15Q16 18 29 15V17Q16 21 3 17Z')+
  f('M5 14Q16 9 27 14Q16 18 5 14Z',bronze)+
  shine('M7 14Q16 11 25 14Q16 16 7 14ZM7 27 15 29Q9 29 7 27ZM16 13Q22 6 26 5ZM5 8Q11 9 14 14Z')+
  gem(16,23,8,8)+gem(16,23,6,6,lapis)+
  f('M12.5 26.5Q12 20 20 19Q20 26 12.5 26.5Z',jade)+
  shine('M12 27Q13 23 18 21ZM6 19 9 20 6 24Z');

 return {loaf,tonic,salt,balm};
}
