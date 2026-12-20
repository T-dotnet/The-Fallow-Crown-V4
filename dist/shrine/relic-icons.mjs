// Battle standards and breakable parts. Keep the metal in currentColor so
// the telegraph, sealed and spent states can still tint the entire shape.
const ink='var(--sigil-ink,#15232d)',light='var(--sigil-highlight,#fff2bf)';
const jade='var(--sigil-jade,#80dec9)',ruby='var(--sigil-ruby,#fa7043)';
const bronze='#b86428',lapis='#203956',vermilion='#a2211d';
const face=(d,fill='currentColor')=>`<path fill="${fill}" d="${d}"/>`;
const line=(d,width,color=ink)=>`<path fill="none" stroke="${color}" stroke-width="${width}" d="${d}"/>`;
const wheel=(r,fill='currentColor')=>`<circle cx="16" cy="16" r="${r}" fill="${fill}"/>`;
const turn=(n,blade)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${360*i/n} 16 16)">${blade}</g>`).join('');

// The older campaign uses the same four part IDs for both colossi.
// Only build the cuts for the current board.
export function relicIcon(cuts,id){
 if(!cuts||!Object.hasOwn(cuts,id))return '';
 return '<svg width="1em" height="1em" class="sigil bh-relic" aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none" stroke-linejoin="round" stroke-linecap="round">'+cuts[id]+'</svg>';
}

export function relicCuts(thresher=false){
 if(!thresher)return {
  bell:line('M13 7V5a3 3 0 0 1 6 0V7',2.5,'currentColor')+
   face('M3 24 6 19 7 12C8 2 24 2 25 12L26 19 29 24V26H3ZM12 27H20Q16 35 12 27Z')+
   face('M7 21 9 12Q10 7 16 7L12 13 11 19ZM4 23 25 23 7 24Z',light)+
   face('M19 7Q24 9 24 14L26 21H20ZM19 25 27 23V25Z',bronze)+
   line('M7 19Q16 17.5 25 19M5 22Q16 20 27 22',1.5)+
   face('M16 8 20 13 16 18 12 13Z',lapis)+face('M16 10 18 13 16 16 14 13Z',jade),
  hammer:face('M3 15 3 7 5 4H10L12 2H17L19 4H23L24 6H28L30 9 28 19 24 24V30H8V24L2 18Z')+
   face('M4 10 8 10 8 6 10 6 10 13 4 14ZM11 10 16 9 17 4 17 12 11 13ZM18 10 22 11 23 6 23 14 18 13ZM24 12 29 10 27 16 24 16ZM12 21 24 15 27 19 22 23Z',bronze)+
   face('M4 8 5 5H10L5 7ZM11 6 13 3H17L12 5ZM18 8 19 5H23L19 7ZM24 10 25 7H28Z',light)+
   line('M10 5V13M17 4V12M23 6V14M4 14Q11 12 17 13L20 16 13 18 10 21M8 23H24',1.8)+
   face('M3 16 12 14 17 16 10 17 7 20Z',light)+face('M10 25H22V28H10Z',vermilion)+
   face('M16 23 20 26.5 16 30 12 26.5Z')+face('M16 24 18.5 26.5 16 29 13.5 26.5Z',ruby),
  censer:line('M4 18 16 2 28 18M16 3V12',2.1,'currentColor')+
   face('M16 1 20 4 16 8 12 4ZM3 17H29L26 23 19 27 20 30H12L13 27 6 23Z')+
   face('M9 18C8 14 15 13 14 8Q20 10 19 14L22 11Q25 15 23 18Z',ruby)+
   face('M13 18 16 12 19 18ZM3 17H29L4 19ZM8 22 13 25 11 22Z',light)+
   face('M5 20H27L24 23 16 26 8 23Z',vermilion)+
   face('M8 20H24L21 22 16 24 11 22Z',ruby)+line('M5 20H27',1.6)+
   face('M16 18 20 22 16 26 12 22Z')+face('M16 20 18 22 16 24 14 22Z',lapis),
  halo:turn(8,face('M16 .5 18.5 6H13.5Z')+face('M16 .5V6H13.5Z',light))+
   wheel(11.7)+wheel(9,ink)+wheel(7.5)+wheel(5.7,lapis)+
   face('M16 8 18 14 22 16 18 18 16 24 14 18 10 16 14 14Z',jade)+
   face('M16 11 18 16 16 20 14 16Z',light)+line('M6 14Q8 6 16 6',1.7,light),
  heart:face('M16 30 4 18 1 11 5 4 12 3 16 7 20 3 27 4 31 11 28 18Z')+
   face('M16 27 6 17 4 11 7 6 12 6 16 10 20 6 25 6 28 11 26 17Z',vermilion)+
   face('M4 11 7 6H12L16 10 10 14ZM16 10 20 6H25L28 11 22 14ZM10 14 16 11 22 14 16 26Z',ruby)+
   line('M5 11 10 14 16 10 22 14 27 11M10 14 16 26 22 14',1.3,'#701a20')+
   face('M3 10 5 4 12 3 6 6ZM8 6 12 6 8 10 5 10ZM16 12 18 16 16 21 14 16Z',light)
 };
 return {
  // A sheaf in a toothed mill wheel, repeated on the Thresher's standard.
  bell:turn(8,face('M14 1H18L19 6H13Z'))+wheel(13)+wheel(10.5,ink)+
   line('M5 12Q7 6 13 5',1.8,light)+line('M16 12V24',2,'currentColor')+
   face('M16 6Q22 11 16 14 10 11 16 6ZM9 11Q15 11 16 17 10 17 9 11ZM23 11Q17 11 16 17 22 17 23 11ZM9 17Q15 17 16 23 10 23 9 17ZM23 17Q17 17 16 23 22 23 23 17Z')+
   face('M16 7 17 10 16 13 15 10ZM9 11 14 14 15 16ZM9 17 14 20 15 22Z',light),
  hammer:face('M20 22C3 27-5 7 10 2Q20-1 28 8C12 1 6 14 19 16L23 19 30 26 28 30 25 31 17 22Z')+
   face('M7 20C-3 8 12-5 27 7 12 0 4 10 7 20Z',light)+
   face('M27 7C12 1 6 14 19 16L16 20C1 14 13 0 27 7Z',bronze)+
   face('M20 21 23 19 29 26 26 29Z',vermilion)+
   line('M21 25 25 21M24 28 28 24',1.6,'currentColor')+
   face('M19 14 24 19 19 24 14 19Z',ink)+face('M19 15 23 19 19 23 15 19Z')+
   face('M19 17 21 19 19 21 17 19Z',ruby),
  censer:face('M3 29 5 9H7V4H13V9H19V2H25V9H27L29 29Z')+
   face('M7 6H13V8H7ZM19 4H25V6H19ZM6 12H9L6 26H4ZM23 12H26L28 26H25Z',bronze)+
   face('M3 8H29V11H3ZM2 26H30V30H2Z')+
   face('M3 8H29L3 10ZM2 26H30L2 28Z',light)+
   face('M7 26V20a9 9 0 0 1 18 0V26Z',ink)+
   face('M11 26Q8 22 12 18L13 21Q17 18 15 13Q21 16 19 21L22 18Q24 23 21 26Z',ruby)+
   face('M13 26 17 19 19 26Z',light),
  halo:turn(5,face('M14 14Q6 6 16 1L24 4Q17 6 18 15Z')+
   face('M14 13Q7 5 16 1L20 3Q13 4 14 13Z',light)+
   face('M16 13Q14 6 24 4Q17 6 18 15Z',bronze))+
   wheel(6,ink)+wheel(4.5)+wheel(3,vermilion)+face('M16 13 18 16 16 19 14 16Z',ruby),
  heart:turn(8,face('M13 1H19L20 8H12Z')+face('M13 1H19L13 4Z',light))+
   wheel(12)+wheel(9,ink)+wheel(7,lapis)+
   face('M8 21 18 11 24 10 24 16 14 26 8 27Z')+
   face('M8 21 18 11 24 10 13 20Z',light)+
   face('M8 26 13 23 24 13 24 16 14 26Z',bronze)+
   face('M14 16 20 10 22 12 16 18Z',ink)+wheel(5)+wheel(3.5,ink)+
   face('M16 13 19 16 16 19 13 16Z',jade)
 };
}
