// Battle-size echoes of the painted panels in the summons gallery. Each
// carries the identifying prop of its larger portrait. The field can tint
// the raised metal without tinting a face or the ground behind a feather.
export function summonIcons({f,s,g,ring,gem,star,petals,pair,ink,light,ruby,jade}){
 const red='#9b241e',sea='#106672',lapis='#1a385c',claret='#60203a',bronze='#b46329';
 const rim=(d,fill,w=1.65)=>f(d,fill)+s(d,w);
 const disc=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
 const bead=(x,y,r)=>gem(x,y,r,r*1.13)+gem(x,y,r*.64,r*.76,ruby)+gem(x-.23*r,y-.23*r,.23*r,.26*r,light);
 const ripple=f('M1 26Q4 28 9 26T17 26T25 26L31 25Q27 30 22 28T13 28T4 28Z',jade)+
  f('M9 30Q12 29 17 30L23 30Q18 33 9 30Z');

 // Vesna's closed eyes, red veil and crown mirror the apse in Glassfen.
 const vesna=disc(16,14,11.6,bronze)+ring(16,14,11.6,1.65)+
  pair(f('M1 15 5 19 6 23 11 24 12 29 4 25Z')+f('M2 17 5 19 6 23Z',light))+
  rim('M6 29 9 13Q10 7 16 7T23 13L26 29 16 26Z',sea)+
  f('M7 24Q11 20 10 12Q11 7 16 7T22 12Q21 20 25 24L16 21Z',claret)+
  f('M11 12Q16 10 21 12L20 17 16 20 12 17Z',light)+s('M12 14 14.6 14.8M20 14 17.4 14.8',1.32,ink)+
  f('M10 11 7 3 13 6 16 .45 19 6 25 3 22 11Q16 9 10 11Z')+
  f('M7 3 13 6 16 .45 16 8Z',light)+bead(16,7,3.3)+star(16,25.6,5.4,5.8,light)+gem(16,25.6,2.2,2.6,jade);

 // A sickle crossing the toothed grain wheel, distinct from a hand weapon.
 const harvest=petals(10,f('M13 1.1H19L20 6H12Z')+f('M13 1.1H19L13 3.6Z',light))+
  disc(16,16,11.9,red)+ring(16,16,11.8,1.7)+petals(6,s('M16 16V5',1.35))+
  disc(16,16,5.8,claret)+ring(16,16,6.3,1.2)+
  s('M5 28 24 9',5,ink)+s('M5 28 24 9',3.1)+
  f('M1 19Q6 2 27 8L26 15Q14 9 1 19Z',ink)+f('M1 19Q6 2 27 8L26 13Q13 8 1 19Z')+
  f('M1 19Q9 6 26 10L26 13Q13 8 1 19Z',light)+gem(23,10,4.3,4.4)+gem(23,10,2.45,2.65,jade);

 const deluge=pair(rim('M16 19 6 18 2 6 8 11 10 4 14 10 16 1',lapis,1.75)+
  f('M4 8 8 12 14 15 6 15Z',jade)+
  f('M7 20Q1 27 7 28Q13 27 7 20Z',jade)+f('M7 22Q4.5 26 7 26Z',light))+
  s('M5 17Q16 21 27 17',2.4)+gem(16,12.5,6.1,8)+gem(16,12.5,4.25,5.8,sea)+star(16,13,3.2,4.6,light)+
  rim('M16 21C6 34 26 34 16 21Z',sea,1.45)+f('M16 23Q11 29 16 29Z',jade);

 const veyrahour=pair(f('M13 16Q5 9 .4 3Q1 11 9 16L1 13Q3 20 10 20L3 21 11 26Z')+
  f('M.4 3 9 12 4 10ZM2 14 9 18 5 18Z',light))+
  disc(16,16.5,11.25,claret)+ring(16,16.5,10.95,2.3)+ring(16,16.5,8.5,1,bronze)+
  g('translate(0 .5)',petals(8,s('M16 6.3V8.1',1.6,light)))+
  s('M12 11 16 16.5 23 14',2.3,light)+gem(16,16.5,3.1,3.3,jade)+
  f('M10 2 14 3 16 .4 18 3 22 2 20 6H12Z')+bead(16,27,3.9);

 // The small firebird has two curved wings, a profile head and an ember
 // suspended at the tail. The silhouette stays legible in the turn queue.
 const summon=pair(rim('M15 24Q3 22 1.5 4L8 10 7 5 13 12Z',red)+
  f('M2 5Q4 16 13 17L5 10ZM3 15Q5 21 14 21Z',ruby)+
  f('M1.5 4 11 14Q4 11 1.5 4ZM2 14 12 19Q5 18 2 14ZM5 21 13 22 8 26Z'))+
  f('M16 31Q7 21 14 11L12 2 16 5 19 .8 19 5 24 8 18 9Q24 19 16 31Z')+
  f('M12 2 16 5 19 .8 16 10Q11 15 13 21L16 31Q7 21 14 11Z',light)+
  disc(17.6,6.9,1.1,ink)+f('M16 27Q10 21 16 14Q22 21 16 27Z',ruby)+gem(16,21,1.9,3.7,light);

 const bastion=rim('M6 23V15Q16 1 26 15V23H21V17Q16 11 11 17V23Z',red)+
  pair(f('M2 16 2 6H5V9H7V4H10V9H12V6H14V17Z')+f('M2 11H13L5 14Z',bronze)+
   rim('M1.3 16 7.5 13 15.6 16Q16 24 8 30Q1 25 1.3 16Z',sea,1.9)+
   f('M3.4 17 8 15V27Q4 23 3.4 17Z',lapis)+star(8,21,3.5,5,light))+
  star(16,5.5,4.3,5.3,light)+bead(16,17,3.4);

 const harbour=disc(14,12,9.6,bronze)+ring(14,12,9.6,1.6)+
  rim('M5 21 10 10Q14 2 18 10L23 21Z',sea)+
  f('M10.8 13Q14 7 17.2 13L15.3 16H12.7Z',ink)+f('M14 8 9 18 6.8 19Z',jade)+
  s('M28 4 17 24',2.7,ink)+s('M28 4 17 24',1.5,light)+gem(23.1,13.2,2.1,2.7)+
  rim('M1.6 17Q15 24 30.6 15L25 24H8Z',red)+f('M3 18 13 21 21 22 9 22Z',ruby)+ripple;

 const river=disc(16,10,7.55,ruby)+ring(16,10,7.5,1.5)+
  pair(rim('M1.4 7 12 12V18L2.5 24Z',red,1.65)+
   f('M1 6 12 10V13L1 9ZM4 12 6 13 6 19 4 21Z')+f('M2 7 11 10 6 10Z',light))+
  f('M12 12H20Q20 19 30 23Q20 26 16 24Q10 26 2 23Q12 19 12 12Z',sea)+
  pair(f('M12 13H14Q14 22 5 23Q11 19 12 13Z',jade))+s('M16 13V21',1.8,light)+
  star(16,10.1,5.8,7.4,light)+ripple;

 // Tovin's shield was cut from a ferry hull. Follow the wood grain with
 // the little gilded prow and let the current cross the lower bevel.
 const oath=f('M16 1 29 6Q29 24 16 31Q3 24 3 6Z')+
  f('M16 4 26 8Q26 22 16 28Q6 22 6 8Z',lapis)+f('M6 8 16 4V28Q6 22 6 8Z',sea)+
  f('M3 6 16 1 9 6 6 12Z',light)+f('M16 31Q29 24 29 6L25 19Z',bronze)+
  f('M5 14 12 16 9 9 18 14 26 10 20 19H11Z')+star(17,10,3.3,4.6,light)+
  f('M7 21Q12 19 16 21Q20 23 25 19Q23 24 17 24Q12 22 7 21Z',jade);
 return {vesna,harvest,deluge,veyrahour,summon,bastion,harbour,river,oath};
}
