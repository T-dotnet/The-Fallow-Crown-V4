// Painted tablets. The gold ground, beads and metalwork are shared
// by the little doorways in the index and the large frontispieces.
const gold='url(#sg-gold)',sun='url(#sg-sun)',sea='url(#sg-sea)',red='url(#sg-red)';
const milk='#fff3c4',amber='#efb655',ink='#10172e',claret='#7e2027',jade='#7af2d4';
const p=(d,c=gold,s='none',w=1.6)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const pen=(d,s=milk,w=1.6)=>p(d,'none',s,w);
const dot=(x,y,r,c=milk,s='none',w=1.5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const g=(t,shape)=>'<g transform="'+t+'">'+shape+'</g>';
const pair=shape=>shape+g('translate(120 0) scale(-1 1)',shape);
const rays=(n,x,y,shape)=>Array.from({length:n},(_,i)=>g('rotate('+(360*i/n)+' '+x+' '+y+')',shape)).join('');
const star=(x,y,s,c=milk)=>g('translate('+x+' '+y+') scale('+s/10+')',p('M0-10 2-2 9 0 2 2 0 10-2 2-9 0-2-2Z',c));
const sky=(x,y,r)=>dot(x,y,r,sun,amber,2)+dot(x,y,r-4,'none',milk,.9);
const wing=pair(p('M54 68C32 65 34 40 14 29Q13 42 21 51L14 48Q15 60 26 66L19 65Q25 77 44 78Z',gold,ink,2)+
 p('M48 69 20 40Q26 57 48 69M44 70 21 55Q26 66 44 70M43 74 26 68Q30 74 43 74Z','#9f481f'));
const ripples=pen('M19 83Q31 75 43 83T67 83T91 83Q96 87 101 85M26 92Q35 86 43 92T61 92T79 92T95 92M40 99Q49 93 58 99T77 99',jade,2.4);
const stalk=pen('M60 99V55',amber,3)+p('M60 61Q48 55 60 40Q72 55 60 61Z')+
 [0,10,20].map(y=>g('translate(0 '+y+')',pair(p('M59 72Q46 70 46 56Q59 58 59 72Z',gold,claret,1)))).join('');
const tablets={
 vesna:sky(60,47,26)+rays(12,60,47,p('M58 25 60 17 62 25Z',milk))+
  pair(p('M60 68 42 65 35 74 23 62 19 69Q30 93 43 92L38 102H60Z',red,amber,2)+
   p('M25 67 19 68Q12 60 18 51L22 59 26 57Z',milk)+pen('M25 75 30 70M37 84 46 72',amber,2))+
  p('M33 76Q44 65 43 47Q47 27 60 27Q73 27 77 47Q76 65 87 76L72 72 80 103 60 99 40 103 48 72Z',sea,milk,2)+
  pair(p('M60 70Q39 65 48 45L51 53Q47 70 60 70M38 74Q44 69 45 63L49 69Z',gold)+
   pen('M51 74 46 97M54 77 52 96',jade,1.3))+
  p('M49 44Q60 37 71 44L69 56Q60 70 51 56Z','#ffdc99','#6d3029',1.8)+
  p('M49 44 45 30 54 35 60 23 66 35 75 30 71 44Q60 40 49 44Z',gold,claret,1.6)+
  pen('M53 49 57 49M63 49H67M59 56H61',ink,2)+dot(60,36,3.8,red,milk)+star(60,82,12)+dot(60,82,3,red),
 harvest:rays(12,59,61,p('M53 34 54 21H64L65 34Z',amber,claret,2))+
  dot(59,61,31,claret,gold,4)+rays(6,59,61,pen('M59 61V31',gold,4))+
  dot(59,61,15,ink,gold,3)+g('translate(68 46) scale(.52) translate(-60 -50)',stalk)+
  p('M26 95 78 39 85 45 36 102Z',red,amber,2.6)+pen('M32 96 79 46',milk,1.8)+
  p('M22 62Q43 1 98 39L94 55Q51 31 22 62Z',gold,ink,2)+
  p('M22 62Q54 22 96 47L95 54Q48 34 22 62Z',milk)+
  dot(82,44,8,sea,milk,2)+star(82,44,6)+star(32,45,5)+star(60,23,4),
 deluge:sky(60,49,21)+
  pair(p('M60 71Q44 74 32 68L23 38 39 50 43 35 55 50 60 24Z',gold,ink,2)+
   p('M58 66 35 63 29 48 39 56 44 44Z',sea)+dot(23,37,3,milk)+dot(43,34,2.5,milk)+
   p('M33 89Q23 88 33 73Q43 88 33 89Z',jade,milk)+
   p('M45 95Q37 94 45 83Q53 94 45 95Z',sea,milk))+
  p('M29 65Q60 75 91 65L86 74Q60 84 34 74Z',sea,gold,3)+
  p('M60 40 72 58 60 73 48 58Z',sea,milk,2)+star(60,57,9)+
  p('M60 103Q45 101 60 82Q75 101 60 103Z',jade,milk,2)+star(60,23,8),
 veyrahour:dot(60,61,37,'#42376a',gold,2.8)+rays(12,60,61,pen('M60 26V32',milk,2.4))+wing+
  p('M42 35Q39 51 56 61Q38 74 42 88H78Q82 74 64 61Q81 51 78 35Z','#342758',gold,3)+
  p('M47 44Q60 49 73 44L60 61ZM46 85Q52 76 60 74Q68 76 74 85Z',gold)+
  pen('M60 60V74',milk,2)+p('M36 31H84L81 38H39ZM36 91H84L81 84H39Z')+
  pair(p('M32 42H37V81H32L30 62Z',gold)+dot(35,62,3,jade))+star(60,22,6)+star(60,99,6),
 summon:sky(60,42,18)+pair(p('M52 78C17 78 11 49 17 22L33 41 29 26 50 46 55 74Z',red,amber,2.2)+
   p('M45 64 19 33Q26 58 45 64M46 69 21 55Q26 68 46 69M48 58 35 39Q36 52 48 58Z',gold)+
   p('M60 66 32 88 49 83 42 99 59 87Z',red,amber,2))+
  p('M59 103Q51 86 45 68Q45 54 56 42L51 23 62 31 69 24 68 34 80 41 66 44Q84 65 59 103Z',gold,claret,2)+
  p('M59 93Q48 73 59 49Q77 67 59 93Z',red)+p('M59 83Q54 73 61 62Q68 72 59 83Z',milk)+
  dot(64,37,2.3,ink)+star(73,17,5)+star(25,77,5),
 bastion:sky(60,51,25)+p('M36 81V51Q60 24 84 51V81H73V60A13 13 0 0 0 47 60V81Z',red,gold,3)+
  pair(p('M20 85 23 49 19 45V31H26V37H32V30H38V37H44V31H49V45L44 49 46 85Z',gold,ink,2)+
   p('M26 49H42L40 81H25Z',claret)+pen('M32 53V64M22 40H45',milk,2.5)+
   p('M60 62 37 54 19 66Q19 88 40 98Q55 85 60 62Z',sea,gold,3)+
   p('M38 60 39 91Q26 83 24 69Z','#254056')+star(38,75,10))+
  p('M60 52 69 63 60 73 51 63Z',red,milk,2)+star(60,32,8),
 harbour:sky(61,46,26)+g('translate(34 53) scale(.57) translate(-60 -50)',stalk)+
  p('M39 78 49 52Q49 36 60 33Q72 37 71 52L80 78Z',sea,gold,2.5)+
  p('M53 51Q60 40 67 51L63 59H57Z',ink,amber)+
  pen('M90 28 57 95',gold,4)+dot(77,54,4,milk)+
  p('M12 61Q40 77 87 66L105 56Q99 82 79 87H38Q19 81 12 61Z',claret,gold,2.7)+
  pen('M24 72Q60 86 94 69',amber,2)+star(60,77,7)+ripples,
 river:sky(60,46,21)+rays(12,60,46,p('M58 23 60 16 62 23Z',milk))+
  p('M46 52H74Q73 71 104 89Q61 106 16 89Q47 67 46 52Z',sea,milk,1.7)+
  pair(p('M14 39 45 49 42 69 19 82Z',red,gold,2)+
   p('M15 34 48 43 48 52 14 44Z',gold)+pen('M26 51V71M35 54V64',milk,2)+
   p('M55 56Q56 74 33 83Q49 68 50 54Z',jade))+
  ripples+pen('M60 53V74',milk,3.5)+star(60,46,16),
 kamen:sky(60,49,32)+rays(16,60,49,p('M57 22 60 14 63 22Z',milk))+
  pair(p('M60 62 34 55 18 68 18 87 36 99 60 104Z',red,amber,2)+
   p('M17 79 21 66 35 62 47 76 41 92 31 94Z','#40465a',gold,2.1)+
   pen('M32 68 39 76 34 87 24 83 23 72Z',amber,1.4)+
   p('M30 71 35 77 30 84 26 77Z',red,milk,1)+pen('M38 61 48 94 55 100',milk,1.6))+
  p('M39 42 46 28 74 28 81 42 78 64 69 84 60 93 51 84 42 64Z','#24203a',gold,2)+
  pair(p('M60 45 39 42 39 57 45 70 49 59 56 65 60 61Z','#96604a')+
   p('M39 53 53 61 47 55 45 47Z','#e7ad61')+
   p('M41 49 56 51 58 57 49 56Z',ink)+
   p('M46 51 55 53 53 55 48 54Z',milk)+
   p('M60 63 51 60 44 66 48 75 55 70 60 73Z',gold,ink,1.2)+
   pen('M50 72 56 82M56 74 59 87',amber,1.8))+
  p('M60 48 65 60 60 64 55 60Z',gold,ink,1.3)+
  p('M38 47 34 29 44 34 49 23 60 34 71 23 76 34 86 29 82 47Q60 43 38 47Z',gold,claret,1.7)+
  p('M60 17 70 37 60 48 50 37Z',red,milk,1.9)+star(60,36,8)+
  pair(dot(43,41,2.1,claret)+dot(49,40,1.6,claret)+star(24,49,5))+star(60,97,5,amber),
 iney:sky(60,56,29)+rays(12,60,56,p('M58 31 60 22 62 31Z',milk))+
  pair(p('M60 74 45 73 32 90 43 86 37 99 55 94 60 103Z',sea,milk,1.8)+
   p('M49 59Q37 50 19 53Q25 67 46 68Z','#d4ffe7',ink,2)+
   p('M45 64 27 56Q31 64 45 64Z','#148b9c')+
   pen('M51 58Q23 44 31 27M31 43 21 40 18 34M30 34 25 25M39 50V35L43 28M49 54V38',ink,5.1)+
   pen('M51 58Q23 44 31 27M31 43 21 40 18 34M30 34 25 25M39 50V35L43 28M49 54V38',gold,3.8)+
   p('M34 33 31 20 27 33Z',milk)+p('M42 35 44 22 38 33Z',milk)+
   star(19,31,4)+star(50,34,4)+star(29,78,6,jade))+
  p('M40 60 50 51 60 53 70 51 80 60 73 72 66 90 60 94 54 90 47 72Z','#b6efef',ink,2)+
  pair(p('M42 59 56 64 57 81 49 73 52 69Z','#297795')+
   p('M44 62 55 65 53 69 48 68Z',ink)+dot(51,66,1.3,milk)+
   pen('M45 58 54 60M52 72 56 83',milk,2))+
  p('M60 48 65 58 60 72 55 58Z',sea,milk,1.4)+
  p('M54 85Q60 82 66 85L60 90Z',ink)+star(60,58,5)+star(60,31,12)+star(60,99,5,jade),
 volnya:sky(60,47,24)+pair(p('M52 65Q23 59 19 28L35 40 32 28 50 46Z','#4a306e',gold,2.2)+
   p('M48 66Q32 61 16 47Q19 68 42 75L30 76 48 86Z',red,amber,2.1)+
   pen('M46 59 26 41 34 55M40 68 23 57M40 46 36 37',milk,1.6)+
   p('M33 78 23 77 26 84 16 95 33 84 30 81Z',gold))+
  p('M68 45C115 94 43 64 45 87Q42 102 83 80Q80 108 45 100C17 93 31 69 62 67Q77 64 62 57Z',sea,milk,2)+
  pen('M73 56Q89 71 59 74T39 95M51 95 64 94 74 90',jade,2)+
  pen('M49 73 52 78 47 83M60 69 63 73 60 79M71 66 75 71 72 76',gold,2.2)+
  p('M60 53 39 26 50 33 46 21 61 32 78 21 73 35 85 32 69 56Z',gold,ink,1.8)+
  p('M37 50 52 35 66 38 77 50 70 61 51 65 45 56Z',sea,milk,1.8)+
  p('M38 47 57 43 52 51 43 54Z',ink)+dot(47,48,2.9,amber)+
  p('M56 47 68 51 58 53 54 62 40 59 49 56Z',gold)+
  p('M51 45 59 36 67 43 62 43 58 53Z',milk)+
  p('M47 58 28 67 36 68 22 77 47 66 39 65Z',milk)+star(62,23,6)+star(93,74,5,jade),
 hunger:sky(60,52,32)+rays(18,60,52,p('M58 25 60 15 62 25Z',milk))+
  pair(p('M28 99Q5 79 21 44Q14 79 45 83Z','#dde8d7',amber,1.8)+
   p('M33 95Q15 79 21 59Q22 77 40 85Z','#58727e')+
   p('M56 96Q14 84 19 48L30 58 26 39 40 52 39 31 58 51Z',gold,ink,2)+
   p('M23 58 43 74 34 58 53 74 51 80 38 80Z','#9a4a20')+
   [0,1,2,3].map(i=>g('translate('+(24+3*i)+' '+(54+8*i)+') rotate(-45)',p('M0 9Q-9 4 0-6Q8 5 0 9Z',gold,claret,1)+pen('M0 6V-2',milk,1))).join('')+
   p('M60 42 47 38 32 24 33 47 26 61 38 59 30 74 45 71 42 87 59 102Z',ink,gold,2.3)+
   p('M37 33 45 42 37 48ZM47 43 56 51 53 58 42 51 32 54Z','#41566c')+
   p('M33 61 48 62 43 73 54 70 55 88 47 79 48 67 36 71 41 64Z','#526475')+
   p('M37 48 51 53 58 61 51 64 43 58Z',gold)+p('M43 54 53 58 52 61 47 60Z',red,milk,1.3)+
   p('M39 54 49 58 44 61Z',ink)+
   pen('M36 29 42 42M53 62 50 67 50 71',amber,1.4))+
  p('M60 38 68 48 60 60 52 48Z',gold,ink,1.3)+p('M60 40 63 48 60 55 57 48Z',red)+
  p('M60 58 68 72 65 79 60 76 55 79 52 72Z','#b57a45',gold,1.3)+
  p('M53 72H67L60 79Z',ink)+p('M47 78 60 82 73 78 60 99Z',red,ink,1.6)+
  pair(p('M49 78 55 81 53 89Z',milk)+star(21,48,4))+star(60,28,9)+star(60,90,6),
 oath:pair(p('M20 29 27 24 86 83 95 84 104 98 90 101 78 91 78 86Z',gold,ink,2))+
  p('M60 26Q42 40 25 39V58Q25 81 60 99Q95 81 95 58V39Q78 40 60 26Z',gold,claret,2)+
  p('M60 33Q45 43 32 44V58Q32 78 60 92Q88 78 88 58V44Q75 43 60 33Z',sea,ink,2)+
  p('M60 34V91Q33 74 33 58V44Q48 42 60 34Z','#192d4a')+
  pen('M38 65Q45 60 52 65T66 65T80 65M44 73Q50 69 56 73T70 73',jade,2.5)+
  star(60,51,14)+dot(60,51,4,red,milk)+star(60,22,6)
};

const gradient=(id,stops,radial=false)=>{
 const tag=radial?'radialGradient':'linearGradient';
 return '<'+tag+' id="sg-'+id+'" '+(radial?'':'x2=".42" y2="1"')+'>'+
  stops.map((c,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>';
};
const panel=p('M5 108V56Q5 26 37 16L60 3 83 16Q115 26 115 56V108L104 119H16Z',ink,gold,3)+
 p('M10 105V56Q10 30 39 20L60 8 81 20Q110 30 110 56V105L102 114H18Z','url(#sg-night)','#ad783c',1.5)+
 pair(p('M11 92 31 112H19L11 104Z',gold)+pen('M14 97V53Q14 36 33 25M27 109H56','#9d6441',1.3)+
  dot(19,104,4,red,milk)+dot(19,104,1,milk)+star(34,22,4,amber))+
 rays(24,60,62,dot(60,18,1.1,'#c69656'))+star(60,11,5)+p('M60 104 70 110 60 116 50 110Z',gold)+dot(60,110,2,red);

export function definitions(){
 return '<svg class="artwork" aria-hidden="true" focusable="false" width="0" height="0"><defs>'+
  gradient('gold',['#fff5b4','#c88338','#ffe794','#f8c460','#92531f','#ffeab3'])+
  gradient('red',['#ea7741','#bc3324','#791a2e'])+gradient('sea',['#62c6cd','#176b83','#133f58'])+
  gradient('sun',['#fff3b1','#ed9132','#bb4123'],true)+gradient('night',['#254969','#102343','#091530'],true)+
  '<g id="sg-frame">'+panel+'</g>'+
  Object.entries(tablets).map(([id,art])=>'<g id="sg-'+id+'">'+art+'</g>').join('')+'</defs></svg>';
}
export function portrait(order){
 return '<svg aria-hidden="true" focusable="false" class="portrait" viewBox="0 0 120 124" stroke-linejoin="round" stroke-linecap="round">'+
  '<use href="#sg-frame"/><use href="#sg-'+order+'"/></svg>';
}

// The campaign uses a <base> URL and may replace its hash during a fitting.
// Repeat the painted paths here so a preview never depends on a fragment URL.
export function tablet(order){
 if(!Object.hasOwn(tablets,order))return '';
 const art=(panel+tablets[order]).replaceAll(gold,'#efbb66').replaceAll(sun,'#d28234')
  .replaceAll(sea,'#207994').replaceAll(red,'#b53827').replaceAll('url(#sg-night)','#14284b');
 return '<svg aria-hidden="true" focusable="false" class="portrait" viewBox="0 0 120 124" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>';
}

// Fine leafwork for the header, central rule and corners of the case.
export function leafwork(){
 const stem=pen('M5 13Q14 3 30 13T62 13Q82 2 102 13M34 14Q50 5 57 8',amber,1.25)+
  p('M16 9Q22-1 35 6L23 10ZM40 16Q50 7 62 14L48 19ZM66 11Q76 1 89 6L74 10Z')+
  star(7,12,4)+dot(32,13,2.3,milk)+dot(65,11,2,amber)+star(96,10,4);
 return '<svg class="leafwork" aria-hidden="true" viewBox="0 0 240 24">'+stem+
  g('translate(240 0) scale(-1 1)',stem)+p('M102 13 120 1 138 13 120 23Z',gold)+
  p('M111 13 120 5 129 13 120 20Z',red)+star(120,12,6)+'</svg>';
}
export function corner(){
 return '<svg class="corner" aria-hidden="true" viewBox="0 0 50 50">'+
  p('M0 0H50L22 6 13 15 6 22 0 50Z',ink,amber,1)+p('M2 2H36L15 7 7 15 2 36Z')+
  p('M2 8 9 2 16 8 9 16Z',red,milk,1)+star(9,8,5)+dot(23,3,1.5,milk)+dot(3,23,1.5,milk)+'</svg>';
}
const controls={
 back:'M17 5 9 12 17 19M10 12H22M5 10 3 12 5 14',
 previous:'M6 4V20M19 5 10 12 19 19',next:'M18 4V20M5 5 14 12 5 19',
 replay:'M4 10A8.3 8.3 0 1 1 6 18M4 4V10H10',
 expand:'M9 4H4V9M15 4H20V9M4 15V20H9M15 20H20V15',
 shrink:'M4 9H9V4M15 4V9H20M4 15H9V20M15 20V15H20',
 link:'M8 16 16 8M9 8 13 4A5 5 0 0 1 20 11L16 15M8 9 4 13A5 5 0 0 0 11 20L15 16',
 tick:'M4 13 10 19 21 5',spark:'M12 2 14 9 21 12 14 15 12 22 10 15 3 12 10 9Z',
 focus:'M12 2 20 12 12 22 4 12Z M12 7 15 12 12 17 9 12Z'
};
export function icon(name){
 const fill=name==='play'?'M6 3 21 12 6 21Z':name==='pause'?'M5 4H10V20H5ZM14 4H19V20H14Z':'';
 return '<svg class="glyph" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+
  (fill?p(fill,'currentColor'):pen(controls[name],'currentColor',2))+'</svg>';
}
