// The six orders and the book of Arts share the same cuts as Mara’s
// fittings. Leave the main metal in currentColor for selected and spent
// orders. The bronze on the turned edges stays warm under the jade light.
export function commandIcons({f,s,g,ring,gem,star,petals,pair,ink,light,ruby,jade}){
 const bronze='#b86428',lapis='#233f65',madder='#982721',sea='#0b6d72';
 const cabochon=(x,y,w,h,color,shine)=>g(`translate(${x} ${y}) scale(${w} ${h})`,
  f('M0-1 1 0 0 1-1 0Z')+f('M0-.74 .71 0 0 .74-.71 0Z',color)+
  f('M0-.74V0H-.71ZM0 .74 .71 0 .2 .19Z',shine)+f('M0-.74-.27-.12-.71 0Z',light));

 // A winged boot, with the turned toe and a brass heel cut into the sole.
 const move=
  f('M14 3.5 25 6 21 16.8 25.7 21Q29.7 20.6 31 24.1L30.3 27Q27 29 22 28L15.3 25.8 14.4 29H7L7.6 23Z')+
  f('M15 7 22.2 8.6 18.5 17.4 25 23 22 25.3 14 22.2 10 23Z',madder)+
  f('M17 8 21.8 9 17.8 17.3 21 21.6 15.4 18.4Z',ruby,.85)+
  f('M13 2.6 26.8 5.4 25 10.7 11.5 7.5ZM9 22.2Q16 21 23 25L30 24.4 27 27 22 27 15 24 9 25Z')+
  f('M13 2.6 26.8 5.4 13.4 5ZM24.6 24.1Q27 20.4 30 23.7Z',light)+
  f('M12.8 6 25.4 9.2 25 10.7 11.5 7.5ZM8 26H14L13.6 28H8Z',bronze)+
  s('M10 24Q14 23 21 26L29.7 25.7M17 11 21 12.5M16 14 20 15.4',1.2,ink,.82)+
  f('M.7 4.4C6 7.2 15.7 5.8 15.6 17.1Q12.4 13.6 8.4 12.4Q2.4 11.1.7 4.4ZM2 12Q9 12.9 13.1 17.4Q5.3 18.6 2 12ZM4 18Q8.1 19.2 12 18.9Q8 23.5 4 18Z')+
  f('M.7 4.4C6 7.2 14 6 15.4 15Q11 10.6 7 10.2ZM2 12Q8 13 11 16Q6.3 14.9 2 12ZM4 18 10 19 7 20Z',light)+
  cabochon(14.2,18.1,3.8,4.2,sea,jade)+star(24.5,5.4,2.9,4.2,light);

 // Light follows the left bevel of the blade. The little silk knot below
 // the quillon trails away from the direction of the blow.
 const strike=
  f('M12.5 21Q20 18 24 21T31 19Q29 27 22 24Q26 27 29 26Q23 32 18 25L13 23Z',madder)+
  f('M13 21Q19 17.6 24 21Q28 22.5 31 19Q29 25 23 22.9Q17 20 13 23Z',ruby)+
  f('M15 20Q20 17.2 25.4 21.3Q20 19.2 15 21.3ZM18 24Q23 29 28 26.5Q22 31 18 24Z')+
  f('M8 18 22.4 3.8 31 1 28.2 9.6 14 24Z')+
  f('M9.5 18 23 4.6 30 2 12 21Z',light)+
  f('M12 21 29.6 2.5 26.1 9 13.8 21.7Z',lapis)+
  f('M14 20 29.6 2.5 25.4 9Z',jade,.82)+
  f('M4 25 10.1 18.8 13.2 22 7 28Z')+
  s('M6 24 9 25M8 22 11 23',1.2,ink)+
  f('M2 14.7 5.9 13.4Q9.4 20.9 18.6 25.8L17.5 30 14 28.9 14.5 26.4Q8 23 5.2 17.4L3.4 18Z')+
  f('M5.9 13.4Q9.4 20.9 18.6 25.8Q9 23.5 5.9 13.4Z',light)+
  f('M3.4 18 5.2 17.4Q8 23 14.5 26.4L14 28.9 12.8 26.8Q6 23 3.4 18Z',bronze)+
  cabochon(10.6,21.2,4,4,sea,jade)+cabochon(4.5,27.4,3.8,3.9,madder,ruby)+
  star(8.2,7,4.4,5.5,light)+star(23,5.6,4,4.7,light);

 // Four long facets and a shard of river glass. The open arcs stop
 // short of the crystal tips so the silhouette survives at twenty pixels.
 const magic=
  s('M5 11Q6.5 6.5 11 5M21 27Q25.5 25.5 27 21',1.8)+
  gem(6.9,7,3.1,3.5)+gem(25.1,25,3.1,3.5)+
  f('M6.9 4.8 8.7 7 6.9 9.2 5.1 7ZM25.1 22.8 26.9 25 25.1 27.2 23.3 25Z',ruby)+
  star(25.6,6.4,4.5,5.6)+star(6.4,25.6,4.5,5.6)+
  f('M16 .4 20.3 11.7 31.6 16 20.3 20.3 16 31.6 11.7 20.3 .4 16 11.7 11.7Z')+
  f('M16 .4V16L11.7 11.7ZM31.6 16H16L20.3 11.7ZM16 31.6V16L20.3 20.3ZM.4 16H16L11.7 20.3Z',bronze,.87)+
  f('M16 .4 19 10.4 16 13ZM31.6 16 21.6 19 19 16ZM16 31.6 13 21.6 16 19ZM.4 16 10.4 13 13 16Z',light)+
  gem(16,16,7,7,ink)+gem(16,16,5.2,5.2,sea)+
  f('M16 10.8 21.2 16 16 16 10.8 16ZM16 21.2 21.2 16 17.5 17.5Z',jade)+star(15.3,15.3,3.4,4.5,light);

 // An illuminated gospel opens for the entire school of Arts. When a
 // specific art is chosen its own sign can take the book's place.
 const arts=
  f('M1 12.9Q8.6 12 16 18Q23.4 12 31 12.9V28Q23 26.8 16 31Q9 26.8 1 28Z')+
  f('M2.6 15Q10 15 16 20Q22 15 29.4 15V26Q22 25 16 29Q10 25 2.6 26Z',madder)+
  f('M14.4 17H17.6V25H14.4Z',bronze)+
  pair(f('M3.8 10.2Q10 10.4 15.2 16.7V26.3Q10.5 22.7 3.8 22.9Z')+
   f('M3.8 10.2Q10 10.4 15.2 16.7Q10.5 14.4 3.8 14Z',light)+
   f('M5.5 15.4Q10 15.4 14.3 19.8Q9 17.1 5.5 16.9ZM5.5 18.8Q10 18.7 13.3 22.9Q9 20.7 5.5 20.2Z',ink,.87))+
  f('M16 16Q8 13.2 10.4 6.4L13.1 8.1Q12.2 4 17 .5Q16.6 5 20 7.2L21.6 5Q24 13.1 16 16Z',ruby)+
  f('M16 16Q10 13.2 13 9L15.1 10.3 16.7 5Q22 10.9 16 16Z')+
  star(16,11.6,3.2,5,light)+cabochon(16,25.6,3.7,4.5,sea,jade);

 // A heater shield carries the same split lily as the road armour.
 const guard=
  f('M16 .8Q21 4.6 29.5 5.9L28.6 15.5Q27.6 24.2 16 31.4Q4.4 24.2 3.4 15.5L2.5 5.9Q11 4.6 16 .8Z')+
  f('M16 .8Q10.6 4.9 2.5 5.9L6.2 8.3 16 4.2ZM16 31.4Q24.2 25.8 27 19L23.6 21.2Z',light)+
  f('M16 31.4Q4.4 24.2 3.4 15.5L6 13.9 10.6 23.3ZM16 4.2 25.8 8.3 29.5 5.9Z',bronze)+
  f('M16 4Q22 7.6 26.9 8L26 15Q24.9 22.4 16 28Q7.1 22.4 6 15L5.1 8Q10 7.6 16 4Z',ink)+
  f('M16 5Q10 8.5 6.4 8.9L7.2 15Q8.2 21.8 16 26.6Z',lapis)+
  f('M16 5Q20.5 8 25.5 8.9Q25.5 16 21.5 20.6L16 26.6Z',sea,.75)+
  f('M16 6.1 20.1 12.8 17.9 15.6 16 25.7 14.1 15.6 11.9 12.8Z')+
  pair(f('M15.5 16.5Q15.4 10.4 7.9 10.4Q8.2 16.5 15.5 16.5ZM15 17 10 17 12 20.4Z')+
   f('M7.9 10.4Q15 11 15.5 16.5Z',light))+
  f('M16 6.1 11.9 12.8 16 15Z',light)+gem(16,15.7,4.3,4.5,ink)+
  cabochon(16,15.7,3.4,3.9,madder,ruby)+star(5,7.2,3.7,4.2,light);

 // A travelling satchel, shut with a single cut turquoise. Keep the
 // opening in the handle wide enough to see the enamel behind it.
 const bag=
  s('M9 10V6Q9 2.7 16 2.7T23 6V10',3.3)+s('M10 4Q12 2 17 2',1.2,light)+
  f('M3.2 10 7 7.5H25L28.8 10 31 25.4 28 29.8H4L1 25.4Z')+
  f('M5.7 11H26.3L28.6 25 26.4 27.5H5.6L3.4 25Z',madder)+
  f('M5 17 16 21.4 27 17 27.8 22.5 16 25.8 4 21.5Z',ink,.69)+
  f('M6.9 14H10L9.1 28H5.8ZM22 14H25.1L26.2 28H22.9Z')+
  f('M3 9Q16 6.4 29 9L28 17.4Q16 25.4 4 17.4Z',ink)+
  f('M2.4 8.3Q16 5.1 29.6 8.3L28.7 15.9Q16 24.2 3.3 15.9Z')+
  f('M5 10Q16 7.3 27 10L26.4 14.9Q16 21.4 5.6 14.9Z',madder)+
  f('M5 10Q16 7.3 27 10Q8 10.9 5.6 14.9Z',ruby)+
  f('M6.3 13.8Q11 13.3 13 16.9 8 16 6.3 13.8ZM25.7 13.8Q21 13.3 19 16.9 24 16 25.7 13.8Z')+
  f('M3 10 2.4 8.3Q13 5.7 23 7.3L8 8.3ZM4 28H14L6 29Z',light)+
  f('M17 20 28.7 15.9 25 19 18 22ZM21 29.8H28L31 25.4Z',bronze)+
  gem(16,18.8,6.4,7.7,ink)+cabochon(16,18.8,5.3,6.4,sea,jade)+star(15,17.8,2.2,3.7,light);

 // A waist of clear glass separates falling sand from its reflection.
 const end=
  f('M5.2 4H26.8Q26.7 10.7 20 16Q26.7 21.3 26.8 28H5.2Q5.3 21.3 12 16Q5.3 10.7 5.2 4Z')+
  f('M8 5H24Q23.5 11.5 17.9 15.4V16.6Q23.5 20.5 24 27H8Q8.5 20.5 14.1 16.6V15.4Q8.5 11.5 8 5Z',ink)+
  f('M8 5H19Q13.5 10 15 15ZM14.1 16.6Q11.9 20.8 15.8 26H8Q8.5 20.5 14.1 16.6Z',lapis)+
  f('M10 8.1H22Q21 11.2 16 15Q11 11.2 10 8.1ZM9.4 25.6 16 20.8 22.6 25.6Z',light)+
  f('M12.8 9 19.8 9.3 16 13.7ZM16 20.8 22.6 25.6H16Z',ruby)+
  s('M16 15V17.4',1.3,light)+gem(16,19.2,.9,1,light)+
  f('M3 1.5H29L27.6 6.4H4.4ZM4.4 25.6H27.6L29 30.5H3Z')+
  f('M3 1.5H29L26.5 3.4H4.2ZM4.4 25.6H27.6L16 27H4Z',light)+
  f('M4 5H28L27.6 6.4H4.4ZM4.9 29H27.1L29 30.5H3Z',bronze)+
  gem(16,28,3.3,2.2,ink)+gem(16,28,2,1.4,jade)+
  pair(star(4.6,16,3.6,4.9,light));

 return {move,strike,magic,arts,guard,bag,end};
}
