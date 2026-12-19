// Miniatures drawn on a 48-unit ground. A broad silhouette stays readable
// on a phone. Smaller cuts and beads come through on the larger tablets.
const leaf='url(#bh-leaf) #f7c974',gold='#fed783',light='#fff4c9',ochre='#bf7332';
const ink='#0b1830',red='#aa3028',jade='#72e7cf',teal='#126769';
const path=(d,fill=leaf,stroke='none',w=1.6)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const pen=(d,color=light,w=2)=>path(d,'none',color,w);
const dot=(x,y,r,fill=gold,stroke='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const reflect=(shape,w=48)=>shape+'<g transform="translate('+w+' 0) scale(-1 1)">'+shape+'</g>';
const turn=(shape,n,c=24)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+(360*i/n)+' '+c+' '+c+')">'+shape+'</g>').join('');
const star=(x,y,r=5,color=light)=>'<path transform="translate('+x+' '+y+') scale('+r/6+')" d="M0-6 1.5-1.6 6 0 1.5 1.6 0 6-1.5 1.6-6 0-1.5-1.6Z" fill="'+color+'"/>';
const svg=(art,cls='v3-enamel',box='0 0 48 48',stretch='')=>'<svg class="'+cls+'" viewBox="'+box+'" aria-hidden="true" focusable="false"'+stretch+'>'+art+'</svg>';
const cross=path('M22 7H26V12H31V16H26V23H22V16H17V12H22Z',light);
const flame=path('M24 42C4 40 7 22 17 15Q16 22 19 24Q17 12 27 3Q24 14 32 19L33 13Q46 35 24 42Z',red,gold,2)+
 path('M24 39Q13 35 19 25L21 30Q25 23 25 17Q37 33 24 39Z',gold)+star(24,33,5);
const icons={
 move:path('M9 33Q17 31 16 25L12 8 30 4 33 9 30 14 29 24Q29 28 39 30L44 34 41 39H16L12 42H5L4 37Z','#8a2929',gold,2.4)+
  path('M12 9 30 4 33 9 14 15ZM7 36Q21 39 44 34L41 40H15L12 42H5Z')+
  pen('M16 19 27 15M17 24 27 20M16 29 28 25',light,2.4)+star(32,32,4)+
  path('M3 16 12 18 13 22Q5 21 3 16M2 23 12 25 10 29Q4 28 2 23',jade),
 strike:path('M13 30 32 7 45 3 41 16 18 35Z',light,gold,1.3)+
  path('M16 33 45 3 41 16 18 35Z',ochre)+pen('M17 32 40 8',light,1.4)+
  path('M4 23 9 21 23 35 26 41 21 43 7 29ZM5 39 13 31 17 35 9 43Z')+
  dot(7,41,4,red,gold)+dot(14,32,3.8,teal,light)+star(15,9,5)+star(38,28,4,jade),
 arts:turn(path('M24 3Q32 12 24 21Q16 12 24 3Z',teal,gold,1.9)+path('M24 4 24 19 21 12Z',jade),6)+
  dot(24,24,10,ink,gold)+star(24,24,13)+dot(24,24,3.2,red,gold)+turn(dot(24,1.8,1.5,light),6),
 bag:path('M13 17 9 8 19 10 24 4 29 10 39 7 35 17C46 24 47 39 35 42Q24 45 13 42C1 39 2 24 13 17Z',red,gold,2.2)+
  reflect(path('M16 20Q11 31 14 39Q4 33 16 20',ochre)+pen('M12 13 17 17 10 22',light,1.4))+
  pen('M11 16Q24 19 37 16M13 20Q24 22 35 20',gold,2.3)+
  path('M24 21 32 30 24 40 16 30Z',teal,light)+star(24,30,6),
 guard:path('M24 3Q30 8 42 9V21Q42 36 24 45Q6 36 6 21V9Q18 8 24 3Z',teal,gold,2.5)+
  path('M24 8V40Q10 32 10 21V12Q19 11 24 8Z',ink)+
  path('M24 10 28 19 37 22 28 25 24 36 20 25 11 22 20 19Z',gold)+
  dot(24,22,4,red,light)+reflect(dot(12,15,1.5,light)+dot(14,29,1.3,jade)),
 end:path('M10 5H38L35 11Q34 17 27 24Q34 31 35 37L38 43H10L13 37Q14 31 21 24Q14 17 13 11Z',ink,gold,2.6)+
  path('M15 12H33L24 23ZM16 36 24 28 32 36Z',light)+pen('M9 6H39M9 42H39M24 23V32',gold,2.6)+
  reflect(path('M6 17 11 24 6 31 3 24Z',gold)),
 camera:pen('M5 18V7H16M32 7H43V18M5 30V41H16M32 41H43V30',gold,3)+
  path('M4 24Q24 2 44 24Q24 46 4 24Z',ink,light,2.2)+dot(24,24,8.5,teal,gold)+star(24,24,7),
 forecast:path('M6 39 19 13 24 4 29 13 42 39Z','#87252a',gold,2.3)+
  path('M21 15H27L25.4 28H22.6Z',light)+dot(24,33,2.4,light)+reflect(star(8,12,4,gold)),
 list:path('M5 42 17 23Q17 10 44 4Q43 17 32 25L32 20Q30 27 17 30Z',leaf)+
  pen('M13 35 38 10',ink,2)+pen('M20 33H41M14 40H41',light,2.6),
 auto:reflect(path('M2 31Q4 8 21 6L20 12Q8 14 2 31M3 32 12 27 14 33 22 37 22 43Q9 42 3 32',leaf))+
  path('M18 14 35 24 18 34Z',jade,light,1.4),
 menu:pen('M6 12H42M6 24H42M6 36H42',gold,3.3)+
  path('M30 7 35 12 30 17 25 12ZM15 19 20 24 15 29 10 24ZM28 31 33 36 28 41 23 36Z',light),
 heart:path('M24 42Q2 25 5 15Q10 2 24 14Q38 2 43 15Q46 25 24 42Z','#bd4032',gold,2)+
  path('M9 19Q10 8 20 15Q13 14 9 19Z',light)+star(25,24,7),
 tide:pen('M4 22Q10 14 18 21T32 22T45 19M4 31Q10 23 18 30T32 31T45 28M6 39Q11 32 18 38T32 39T43 37',jade,2.9)+
  path('M15 15A10 10 0 0 1 35 15Z',gold)+star(25,10,4),
 I:path('M10 29H38L34 35 37 43H11L14 35Z',teal,gold,2)+pen('M8 30H40M14 36H34M18 43V35M30 43V35',light,2.2)+
  '<g transform="translate(5 0) scale(.8 .69)">'+flame+'</g>',
 II:pen('M24 45V16M20 42Q5 37 5 19M28 42Q43 37 43 19',gold,2.2)+
  path('M24 3Q17 12 24 18Q31 12 24 3',light)+
  reflect([0,8,16].map(t=>'<path transform="translate(0 '+t+')" d="M12 10Q20 11 22 21Q14 19 12 10" fill="'+gold+'"/>').join('')),
 III:dot(24,26,17,ink,gold)+turn(path('M24 7 26 12 22 12Z',leaf),8,24)+
  pen('M24 14V25L33 30',light,2.5)+dot(24,25,2.8,jade,gold)+
  path('M13 3 20 7 24 2 28 7 35 3 33 10H15Z',gold),
 IV:reflect(path('M21 22Q11 9 3 6Q5 20 16 24L6 21Q10 28 19 29L15 34 23 30Z',gold)+
  pen('M8 13 19 21',ochre,1.7))+
  path('M20 17 23 7 27 5 33 10 27 11 28 20 32 30 27 29 29 42 24 38 19 44 21 30 17 31Z',light)+star(24,24,5,red),
 V:path('M6 17 17 24 24 13 31 24 42 17 38 36H10Z',leaf)+cross+
  pen('M10 40H38',light,3)+path('M24 22 29 29 24 35 19 29Z',teal)+reflect(dot(6,15,2.4,light)+dot(14,29,2.3,red))
};
const art=Object.fromEntries(Object.entries(icons).map(([id,shape])=>[id,svg(shape)]));
export const enamel=id=>art[id];
const flourish=reflect(path('M5 23Q13 9 26 17Q17 16 5 23M13 27Q16 16 31 20Q20 22 13 27M17 14Q23 3 32 10Q25 11 17 14M26 18Q29 10 37 12Q35 17 26 18Z')+
 pen('M3 25Q23 4 40 14Q48 18 50 9',gold,1.2)+dot(35,10,2.3,jade,gold),100);
// Raised gilded kokoshnik around each portrait. Leave the painted face clear.
export const crownFrame=svg(
 path('M5 88V46Q4 26 25 23Q41 20 50 5Q59 20 75 23Q96 26 95 46V88L88 95H12Z','none',leaf,4)+
 pen('M10 86V47Q10 31 29 27Q44 23 50 12Q56 23 71 27Q90 31 90 47V86L86 90H14Z',light,1.1)+
 flourish+path('M50 0 57 9 50 21 43 9Z',gold)+path('M50 4 53 9 50 15 47 9Z',red)+
 reflect(dot(8,71,3.1,teal,light)+dot(8,55,2.3,gold),100),'v3-crown','0 0 100 100');
export const nimbus=svg(
 dot(50,50,43,'none',leaf)+dot(50,50,39,'none',light)+
 '<circle cx="50" cy="50" r="41" fill="none" stroke="'+gold+'" stroke-width="2.6" stroke-dasharray="1.8 3.15"/>'+
 turn(path('M50 1Q60 7 50 15Q40 7 50 1Z',ink,gold,1.6)+path('M50 3 53 8 50 12 47 8Z',jade)+
  path('M43 10Q33 10 32 4Q38 3 43 10M57 10Q67 10 68 4Q62 3 57 10Z',leaf),8,50),'v3-nimbus','0 0 100 100');
export const corner=svg(flourish+star(50,9,8),'v3-fleur','0 0 100 30');
