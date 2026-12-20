// These pieces also appear above the chapter doors and in battle results.
// Keep their paint self-contained even inside an HTML document with a base URL.
const gold='#f5c46b',sun='#ef962a',sea='#197c97',red='#b23c24';
const milk='#fff3c4',ink='#10172e',ice='#92f8fc',slate='#344568',amber='#efb655',rose='#ff7241',violet='#a774ec';
const p=(d,c=gold,s='none',w=1.5)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const pen=(d,c=milk,w=1.5)=>p(d,'none',c,w);
const dot=(x,y,r,c=milk,s='none',w=1.5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const mirror=art=>art+'<g transform="translate(100 0) scale(-1 1)">'+art+'</g>';
const shaft=p('M18 77 69 26 74 31 23 82Z',gold,ink,2)+pen('M22 76 61 37',milk,1)+
 [0,5,10,15].map(i=>pen('M'+(21+i)+' '+(72-i)+'l7 7',red,2.4)).join('')+dot(20,80,5.5,red,gold,2)+dot(20,80,1.8);
const body=p('M24 23 37 19Q50 34 63 19L76 23 65 63 71 76 50 91 29 76 35 63Z',slate,gold,3)+
 p('M26 27Q50 42 74 27L63 65 50 75 37 65Z',ink,gold,2)+
 mirror(p('M50 72 35 59 29 37 50 46Z','#4a6072')+
  pen('M50 72 36 61M50 77 34 67M50 82 32 72M50 87 30 77',amber,2));
const circle=(col,core)=>dot(50,50,32,col,gold,4)+dot(50,50,26,ink,milk,1.5)+
 Array.from({length:12},(_,i)=>'<g transform="rotate('+(i*30)+' 50 50)">'+
  p('M46 22 50 10 54 22 50 27Z',gold,ink,1)+dot(50,21,2.4,core)+'</g>').join('');
const star=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r*.1+')">'+p('M0-10 2-2 10 0 2 2 0 10-2 2-10 0-2-2Z',milk)+'</g>';
const pictures={
 quarry:{
  weapon:shaft+'<g transform="rotate(45 62 37)">'+
   p('M36 21H88L94 28V46L88 52H36L30 46V28Z',slate,gold,3)+
   mirrorHammer()+
   p('M50 18 62 12 74 18V53L62 60 50 53Z',gold,ink,2)+dot(62,36,11,red,ink,2)+dot(62,36,7,sun,milk)+star(62,36,6)+'</g>',
  armour:body+mirror(p('M36 17 20 17 8 34 13 44 31 45 39 30Z',red,gold,3)+
   p('M28 15 13 22 10 33 31 31 36 23Z',slate,gold,1.8)+dot(23,25,4,sun,milk,1.3)+pen('M14 37 30 36',amber,2.7))+
   p('M50 28 66 44 50 68 34 44Z',gold,ink,2)+dot(50,45,10,red,ink,1.5)+dot(50,45,6.6,sun)+star(50,45,6),
  gem:circle(red,rose)+p('M50 23 70 35 76 54 60 73 40 73 24 54 30 35Z',red,gold,2)+
   p('M50 23 64 41 59 62 40 60 34 43Z',sun,milk,1.4)+pen('M30 35 34 43 24 54 40 60 40 73M64 41 70 35M76 54 59 62 60 73',amber,2)+
   p('M34 43 50 23 48 52Z',rose)+star(43,39,9)
 },
 rimeway:{
  weapon:shaft+p('M48 51Q56 24 90 10L78 37 56 56Z',ice,milk,2)+
   p('M54 49 90 10 72 39 57 53Z',sea)+pen('M56 49 83 19',milk,1.6)+
   p('M38 31Q39 50 51 51Q59 63 76 56L64 68 50 61 43 54 35 47Z',gold,ink,2)+
   dot(51,51,6,sea,milk,1.8)+star(51,51,5)+star(66,20,6),
  armour:body+mirror(p('M14 13 24 22 33 11 38 26 32 46 12 55 18 42 7 44 15 31Z',sea,milk,2)+
   p('M14 13 24 22 33 11 27 33 12 55 23 33Z',ice)+pen('M33 37 22 46M30 28 32 18',milk,1.5)+
   pen('M50 66 40 52V34M40 43 32 31M40 49 34 43',gold,2.6))+
   p('M50 23 57 44 50 62 43 44Z',sea,milk,2)+star(50,44,7),
  gem:circle(sea,ice)+p('M50 19 75 49 50 81 25 49Z',ice,milk,2)+
   mirror(p('M50 21 41 49 50 80 26 49Z',sea)+p('M41 49H50V80Z','#488ad0')+
    pen('M26 49H50M41 49 50 31',milk,1.6))+star(50,47,14)
 },
 daybreak:{
  weapon:shaft+pen('M22 78 71 29',ink,2.1)+pen('M40 60 66 34',rose,1.3)+
   p('M14 56Q24 8 68 19L84 29 77 43Q47 15 14 56Z','#ecf6e8',gold,2.2)+
   p('M19 48Q38 13 68 24L76 35Q45 21 19 48Z',slate)+
   p('M27 37Q41 20 61 24L68 30Q46 25 27 37Z',red)+pen('M26 40Q45 23 68 30',rose,1.6)+
   p('M59 21 74 13 82 22 71 39 61 33Z',gold,ink,1.8)+dot(69,28,7.5,red,ink,1.6)+star(69,28,5.8)+
   p('M52 51 71 45 63 55 54 54 55 64 43 70 48 56Z',gold,ink,1.2)+star(26,35,5),
  armour:body+
   mirror(p('M50 41 36 16 21 8 24 22 10 16 13 29 5 41 18 42 13 56 26 52 24 64 41 53Z',ink,gold,2.3)+
    p('M35 21 46 41 38 47 28 54 33 41 19 49 25 36 13 37 22 26 31 33Z',slate)+
    p('M21 21 41 38 32 42 28 35 17 31 24 31Z',gold)+
    pen('M18 45 24 39M25 51 32 45M34 52 41 45',milk,1.5)+dot(34,36,3.8,red,milk,1.3))+
   p('M50 26Q71 46 50 71Q29 46 50 26Z',red,gold,2.2)+
   p('M50 32Q62 44 49 61Q41 46 50 32Z',sun,milk,1.5)+star(50,44,6),
  gem:circle(ink,rose)+mirror(p('M47 76 35 70 24 53 33 57 29 37 42 52Z',gold,ink,1.7)+
   p('M45 68 37 61 35 49Z',rose))+
   p('M52 78Q20 61 49 19Q76 40 52 78Z',red,milk,2.7)+
   p('M50 72 41 55 43 36 49 22 49 46 56 59Z',sun)+
   p('M54 68 53 51 48 38 51 23 56 40 61 44Z',rose)+
   pen('M51 71Q56 60 49 47T49 23',milk,2)+star(49,43,9)+star(56,58,4)
 },
 stormlift:{
  weapon:shaft+p('M40 58Q65 44 87 9Q93 39 56 69Z',gold,milk,1.7)+
   p('M48 60Q74 44 87 9Q86 40 57 65Z',violet)+
   p('M48 60 68 42 62 44 82 23 72 40 79 35 53 62Z',ice)+
   p('M27 33 49 52 68 72 52 67 58 79 39 63 45 61 31 51 40 51Z',gold,ink,1.7)+
   dot(47,58,6,sea,milk,2)+star(47,58,5)+star(78,47,5),
  armour:body+mirror(p('M39 27 15 12 20 26 6 22 15 38 8 39 27 54 36 39Z','#58467b',gold,2)+
   p('M15 12 35 29 30 34ZM6 22 30 34 26 40ZM8 39 28 42 26 48Z',ice)+
   pen('M26 29 36 32M23 39 31 39M18 44 28 48',milk,1.7))+
   p('M50 29 65 43 50 67 35 43Z',violet,gold,2)+p('M55 32 40 48H49L45 62 60 42H52Z',milk),
  gem:circle('#472d70',violet)+dot(50,50,23,sea,milk,2)+
   p('M29 52Q66 29 72 49Q57 69 32 62Z',violet)+p('M66 31 32 52 48 52 38 72 68 45H55Z',gold,milk,1.3)+
   star(38,37,8)+star(61,62,5)
 }
};
function mirrorHammer(){
 const mark=p('M32 24H43V49H32Z',ink,gold,2)+pen('M35 28H40M35 33H40M35 38H40M35 43H40',amber,1.8);
 return mark+'<g transform="translate(124 0) scale(-1 1)">'+mark+'</g>';
}
export function rewardPlate(id,slot){
 const art=pictures[id]?.[slot];
 if(!art)return '';
 return '<svg class="hq-plate" viewBox="0 0 100 100" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">'+
  dot(50,50,47,ink,gold,1.7)+dot(50,50,43,'#112542','#946341',1.2)+
  mirror(star(14,32,3)+star(19,72,3)+dot(29,14,1.3,amber)+dot(28,85,1.3,amber))+
  art+pen('M7 57A43 43 0 0 1 54 7M67 90A43 43 0 0 0 92 59',milk,1)+'</svg>';
}
