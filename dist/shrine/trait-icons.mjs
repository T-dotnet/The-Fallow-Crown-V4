// The chapel shows each pair beside its signature art. Give the traits
// their own silhouettes, including in the small equipped-skill slot.
export function traitIcons({f,s,g,ring,gem,star,petals,pair,ink,light,ruby,jade}){
 const bronze='var(--sigil-bronze,#a75a29)',lapis='var(--sigil-lapis,#23456c)';
 const red='var(--sigil-madder,#a32620)',sea='var(--sigil-sea,#106875)';
 const ice='#cbf6ff';
 const bevel=d=>f(d,bronze,.82);
 const shine=d=>f(d,light);
 const rim=(d,c,w=2)=>f(d,c)+s(d,w);

 // Warden. The point clears the buckler in the instant after the parry.
 const riposte=f('M8 20 20.6 5.5 31 1 26.5 11.4 12 24Z')+
  shine('M11 18 21.3 6.2 30 2 13.1 20.1Z')+
  f('M30 2 25.2 10.7 14 21.8 13 20Z',lapis)+
  f('M30 2 24.8 9.6 13.2 20Z',jade)+
  f('M9 12 11 10 22 21 20 23Z')+bevel('M11 12 22 21 20 23Z')+
  rim('M2 14 10 10 18 14 17 23 10 30 3 23Z',red,2.2)+
  f('M4 15 10 12V27L5 22Z',ruby)+
  shine('M1.1 13.4 10 8.8 10 11.2 2.9 14.7Z')+
  star(10,19,6.2,8.6,light)+gem(10,19,1.7,2.8,red)+
  star(6,5.2,3.4,4.7)+star(26,17.7,3.5,4.3,light);

 // Fire gathers at the edge of the mantle, below the jade clasp.
 const fireproof=rim('M3 26Q8 18 8 8L12 3H20L24 8Q24 18 29 26Q16 32 3 26Z',lapis,2.3)+
  f('M12 4H20L16 11ZM10 10 12 25 6 24ZM22 10 27 25 19 24Z',ink)+
  f('M8 7 12 2H20L24 7 16 13Z')+bevel('M16 11 20 2 24 7 16 13Z')+
  shine('M8 7 12 2H20L13 5Z')+
  gem(16,10,4.2,4.5,ink)+gem(16,10,2.8,3.2,jade)+
  f('M6 26Q6 21 10 17L12 22Q12 17 16 14Q16 19 20 21L22 16Q28 23 24 27Q15 30 6 26Z',ruby)+
  f('M10 27Q14 25 15.6 19L18 25 22 22 20 28Z')+
  shine('M13 28 16.5 23 18 28Z')+
  pair(gem(3.5,14,1.8,3.5,ruby));

 // Cantor. Three charges hang in the air over the enamel cup.
 const reservoir=gem(6,8.7,4.5,5.3)+gem(6,8.7,2.8,3.5,ruby)+
  gem(26,8.7,4.5,5.3)+gem(26,8.7,2.8,3.5,jade)+
  star(16,6.7,6,6.5,light)+gem(16,6.7,2.2,3.6,'#9073de')+
  f('M13.5 21H18.5V26L24 28 25 30.5H7L8 28 13.5 26Z')+
  bevel('M16 21H18.5V26L24 28 16 27Z')+
  f('M2 13.5Q16 16.5 30 13.5Q28 25 16 25Q4 25 2 13.5Z')+
  f('M5.5 16.8Q16 19 26.5 16.8Q17 28.6 5.5 16.8Z',sea)+
  f('M5.5 16.8Q10 18 18 17.8L12 21.5Z',jade)+
  shine('M2 13.5Q16 16.5 30 13.5Q16 19 2 13.5ZM8 28H24L13 29.5H7Z')+
  gem(16,20.1,3.7,4.4)+gem(16,20.1,1.9,2.6,ruby);

 const longlight=f('M12 1.3A13.9 13.9 0 0 0 7 24L13 23Q1.8 14.1 12 1.3Z')+
  shine('M12 1.3Q1 5.2 3.5 18Q5 7 12 1.3Z')+
  f('M16 14C5.7 10 17 5 15.1 .4Q24.4 9 16 14Z',ruby)+
  shine('M16 13Q12 10.5 16.7 5.4Q20 10 16 13Z')+
  f('M12 13.2H20V26H12Z')+shine('M12 13.2H17V20L14.6 18V25H12Z')+
  bevel('M17 14 20 13V25H17Z')+
  f('M4 24Q16 26 28 24L24 29H19L16 31.5 13 29H8Z')+
  bevel('M5 25 10 27.4H23L27 25 24 29H8Z')+
  star(25.7,8.5,5.2,6.6,light)+gem(25,19.2,2.3,3.4,jade);

 // Duelist. Three feathers clear the step. Reprisal turns a single
 // sabre back in a red arc, leaving the space inside the cut open.
 const vault=f('M1 25Q3 10 16.7 5.4L13 2 29 2 21.5 15 20 10Q9 12 1 25Z')+
  shine('M1 25Q3 10 16.7 5.4L13 2H29L17 7Q6 12 1 25Z')+
  bevel('M29 2 21.5 15 20 10Z')+
  f('M5 24Q9 14 18 12L15 17ZM9 24 17 19 14 23Z',jade)+
  star(27.5,12.6,3.9,4.5,light)+
  f('M1 26H18V18H31V30H1Z')+
  f('M18 21H31V28H21V26H18Z',lapis)+
  bevel('M1 28H21V30H1Z')+
  shine('M18 18H31L24 20H18Z')+gem(25,24.7,2.5,3,ruby);
 const vengeance=f('M1 13Q13 16 21 6L26 11Q14 23 1 13Z')+
  shine('M1 13Q13 16 21 6L23 8Q14 19 1 13Z')+
  f('M21 9 27.4 1.4 30.6 4.6 24 12Z')+
  gem(28,3.6,3.4,3.4)+gem(28,3.6,1.8,2.1,ruby)+
  f('M17.3 4.6 20.3 2Q22.6 9.2 30.2 11L28 14.3Q20 11.5 17.3 4.6Z')+
  bevel('M17.3 4.6Q23 10 29 12.8L28 14.3Q20 11.5 17.3 4.6Z')+
  gem(23,9.2,2.4,2.9,red)+gem(23,9.2,1.3,1.8,ruby)+
  rim('M29 15C30 24 23 29 11.5 27L12.5 30 2 23 13.5 19 11.5 23Q23.5 25 29 15Z',red,1.8)+
  f('M3 23 13.5 19 11.5 23Q22 25 26 19Q23 26 8 24Z',ruby)+
  star(9.5,6.6,6.2,6.1,light);

 // Oracle. One bolt splits into two at the ground. The three points
 // hanging below the waterline show how far the new frost travels.
 const grounded=f('M15 1H25L16.4 10H23L12.5 21.6 14 14H8Z')+
  shine('M15 1H20L11 12H8.8ZM12.5 21.6 16.2 12H20Z')+
  bevel('M25 1 16.4 10 13 12ZM23 10 12.5 21.6 20 12Z')+
  pair(f('M1 10 8.4 13.4 7.2 15.4 11.3 19 3 16.9 4.2 15Z',jade))+
  f('M1 20.7H31L28 24H4ZM6 25.5H26L22 28.4H10ZM12 30H20L16 31.8Z')+
  bevel('M4 24 1 20.7 10 23H29L28 24ZM10 28.4 6 25.5 16 27H24L22 28.4Z')+
  gem(16,21.5,4.7,4.6,ink)+gem(16,21.5,3.2,3.1,jade);
 const deepfreeze=g('translate(4.8 -.25) scale(.7)',petals(6,
  f('M16 1 18 5 17.5 8 22 5 21 9 18 11 18 16H14V11L11 9 10 5 14.5 8 14 5Z'))+
  gem(16,16,5.8,6,lapis)+gem(16,16,3.7,4.1,ice))+
  f('M3 17H29L24 27 21 21 16 31.6 11 21 8 27Z')+
  f('M4 18H8V25ZM10.5 18H16V30ZM21 18H24V25Z',ice)+
  f('M8 18H13L8 25ZM16 18H22L16 30ZM24 18H28L24 25Z',sea)+
  f('M1 18Q7 13 16 16T31 15L29 19Q23 22 16 19T1 21Z',jade)+
  shine('M1 18Q7 13 16 16T31 15Q24 20 16 17.5T1 18Z');

 // Icon Saint. A white lily sheds a drop. In Last Rites two hands
 // lift the red heart towards a processional cross.
 const purity=pair(f('M1 9Q10 9.3 15.7 19L16 22Q5 21 1 9Z')+
  shine('M1 9Q10 9.3 15.7 19L7.5 14Z')+
  f('M2.6 20Q11 19 15 24Q6 28 2.6 20Z',jade)+
  f('M2.6 20 15 24Q7 28 2.6 20Z',sea))+
  f('M16 .5Q27 11 16 22Q5 11 16 .5Z')+
  shine('M16 .5V22Q5 11 16 .5Z')+
  f('M16 8Q20 13 16 22Q12 13 16 8Z',sea)+
  gem(16,26.2,3.8,5.3)+gem(16,26.2,2.4,3.4,jade)+
  star(6.8,5,3,4,light)+gem(25,5.1,1.9,3,light);
 const mercy=f('M14 1H18V5H22V8H18V14H14V8H10V5H14Z')+
  shine('M14 1H16V7L14 6ZM10 5H22L16 6.7H10Z')+
  pair(f('M1.2 12.3Q6 12 6.8 20L14.9 23.5V30.5L6 27 2 22Z')+
   shine('M1.2 12.3Q5 12 6.8 20L4.8 19.6ZM6 20 14.9 23.5V26L9.2 24Z')+
   bevel('M2 22 6 27 14.9 30.5V28.5L7 25Z'))+
  rim('M16 23Q7.5 17.8 8.2 13.7C9 9 14 10.4 16 12.8C18 10.4 23 9 23.8 13.7Q24.5 17.8 16 23Z',red,1.8)+
  f('M10 14Q12 10.5 16 14V21Z',ruby)+star(16,16.3,4.5,5,light)+gem(16,27.7,2.4,3.3,jade);
 return {riposte,fireproof,reservoir,longlight,vault,vengeance,grounded,deepfreeze,purity,mercy};
}
