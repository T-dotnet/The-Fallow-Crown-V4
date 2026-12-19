// Tiny painted studies of the objects carried on the battlefield. Each
// bevel has separate light and shadow planes. No document-wide paint
// servers, so a piece can sit in the shop and the fitting room together.
import {icon} from './icons.mjs';

const ink='#182032',wine='#572526',umber='#813e21',bronze='#b76526',
 gold='#e9a33c',leaf='#ffd97b',gleam='#fff5bc',milk='#ffffee',
 iron='#385477',silver='#94b9cb',ice='#d9f8f5',blue='#163760',lapis='#246b93',
 jade='#11736e',turquoise='#53d9bd',red='#9f2023',vermilion='#fa4924',rose='#ff9262',
 plum='#402347',violet='#795c9f',hide='#623020',leather='#ac5a30';
const edge=(c,w)=>c?' stroke="'+c+'" stroke-width="'+w+'"':'';
const p=(d,c,s,w=1)=>'<path d="'+d+'" fill="'+c+'"'+edge(s,w)+'/>';
const line=(d,c,w=1)=>p(d,'none',c,w);
const o=(x,y,r,c,s,w=1,h=r)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+c+'"'+edge(s,w)+'/>';
const g=(t,a)=>'<g transform="'+t+'">'+a+'</g>';
const at=(x,y,a)=>g('translate('+x+' '+y+')',a);
const turn=(n,a)=>g('rotate('+n+')',a);
const both=a=>a+g('scale(-1 1)',a);
const fan=(n,a)=>Array.from({length:n},(_,i)=>turn(i*360/n,a)).join('');
const cut=(d,light=leaf,shade=umber,w=4)=>line(d,shade,w)+line(d,light,w*.56);
const ruby=[red,vermilion,rose],aqua=[jade,turquoise,ice],amber=[bronze,gold,gleam],azure=[blue,lapis,ice];
function jewel(x,y,r,[a,b,c]=ruby){
 return g('translate('+x+' '+y+') scale('+(r/5)+')',
  o(0,0,5,a,leaf,1.15)+p('M-4 0 -2-3 2-4 4 0 1 3 -2 2Z',b)+
  p('M-4 0 -2-3 2-4 0-1Z',c)+p('M-1 1 4 0 1 3Z',a)+o(-1.8,-2,1,milk));
}
function star(x,y,r,c=gleam,b=gold){
 return g('translate('+x+' '+y+') scale('+(r/10)+')',
  p('M0-10 2-2 10 0 2 2 0 10 -2 2 -10 0 -2-2Z',b)+p('M-10 0 -2-2 0-10 0 0 2 2 0 10Z',c));
}
function haft(y,c=hide){
 return p('M-2.9 '+y+'H2.9L2.5 31 0 34 -2.5 31Z',c,gold,1.3)+
  line('M-1.8 '+(y+1)+'V29',leaf,.85)+
  line('M-2.4 25 2 22 M-2.4 20 2 17 M-2.4 15 2 12 M-2.4 30 2 27',bronze,1.5)+
  line('M-3 29H3',leaf,2.4)+p('M-3 30 2 30 0 34Z',gold);
}
function ward(stone){
 return p('M-16 13V4H-12V7H-9V4H-6V8H6V4H9V7H12V4H16V13H10V11H6L0 16 -6 11H-10V13Z',gold,umber,1.4)+
  line('M-15 11V5M-11 8H-7V5M-4 9H10V8H13V5H15',gleam,1.45)+
  p('M-15 13H-10V11H-15ZM15 13H10V11H15Z',bronze)+jewel(0,10,5,stone);
}
const blades={
 sword:()=>turn(42,haft(10)+
  p('M0-36 4-24 6 4 5 10H-5L-6 4 -4-24Z',silver,ice,1.45)+
  p('M0-36 -1-21 -1 9H-5L-4 1 -3-22Z',milk)+
  p('M0-32 4 7 0 10 -2 6Z',iron)+line('M0-20V3',gold,1.55)+
  p('M-15 17 -13 10Q-11 6 0 6T13 10L15 17 10 15Q9 10 0 12Q-9 10 -10 15Z',gold,umber,1.5)+
  line('M-14 14Q-12 7 0 7T14 14',gleam,1.7)+star(0,8,9)+jewel(0,9,4.5,aqua)+jewel(0,31,3.4)+star(-4,-17,4,milk,silver)),
 sabre:()=>turn(34,haft(9,wine)+
  p('M-5 10Q-9-15 10-34Q4-14 6 3L4 10Z',blue,leaf,1.3)+
  p('M10-34Q-5-14 -2 9H-6Q-8-14 10-34Z',ice)+
  p('M10-34Q2-14 3 6L5 3Q4-12 10-34Z',silver)+
  line('M1-13 0-9 2-7 -1-4 1 0 -1 4',vermilion,2)+
  cut('M10 8Q19 24 3 30',leaf,bronze,4.5)+
  p('M-13 4Q-2 10 11 5L14 10Q1 16 -12 10Z',gold,umber,1.35)+
  line('M-12 5Q-2 11 11 6',gleam,1.45)+jewel(0,10,4.6)+jewel(0,30,3.5)),
 vesper:()=>turn(43,haft(10,blue)+
  p('M0-36 6-23 5-14 8-4 5 9H-5L-8-4 -5-14 -6-23Z',silver,ice,1.3)+
  p('M0-33 4-22 2-14 5-4 0 9 -5-4 -2-14 -4-22Z',blue)+
  p('M0-32 -1-16 -4-22ZM-3-14 -5-4 -7-5Z',milk)+
  p('M0-26 1.8-21 0-17 -1.8-21ZM0-14 2-10 0-6 -2-10Z',turquoise)+
  both(p('M0 7Q12 5 10-7L15-11Q20 8 0 14Z',gold,umber,1.4)+
   line('M2 9Q14 4 11-6L14-9',gleam,1.45)+o(13,-3,1.7,jade))+
  star(0,6,10)+jewel(0,7,5,aqua)+
  p('M-5 32Q-3 30 -3 27Q0 24 3 27Q3 30 5 32L0 34Z',gold,leaf,1.3)+o(0,33,1.9,ruby[1])),
 edict:()=>turn(38,haft(10,wine)+
  p('M0-34 9-22 6-18 7 0 10 3 7 11H-7L-10 3 -7 0 -6-18 -9-22Z',bronze,leaf,1.5)+
  p('M0-34V6L-8 4 -5-18 -8-22Z',leaf)+p('M0-29 5-21 3-17 5 3 0 9Z',gold)+
  p('M0-30 -1-16 -7-22Z',gleam)+line('M0-17V-3M-3-10H3',umber,1.8)+
  cut('M-15 5Q-15 12 -7 9H7Q15 12 15 5',gold,umber,5)+
  line('M-15 5Q-15 11 -7 8H7Q15 11 15 5',gleam,1.2)+
  p('M1 10Q13 12 18 22L12 20 10 25Q6 15 1 15Z',red,rose,1.15)+
  o(1,10,7,red,wine,1.3)+o(1,10,5,vermilion,rose,1.3)+star(1,10,4)),
 watchblade:()=>turn(41,haft(9,blue)+
  p('M0-36 6-25 6 7H-6V-25Z',silver,ice,1.45)+
  p('M0-33 -4-23 -5 4H-1Z',milk)+p('M0-32 4-23 3 6H-3L-3-23Z',blue)+
  line('M0-25V2',gold,1.65)+line('M3-17V5',lapis,1.5)+ward(ruby)+jewel(0,31,3.4,azure)),
 hornblade:()=>turn(32,haft(9,jade)+
  p('M-8 9Q-10-20 13-32Q4-18 8 7L4 11Z',leaf,bronze,1.7)+
  p('M-6 7Q-9-16 12-31Q-1-15 3 4Z',milk)+
  p('M9-27Q0-13 7 7L3 8Q-2-12 9-27Z',gold)+
  p('M6-23Q-2-15 1-9Q3-5 -1-2Q-3 4 2 7L-4 7Q-7 0 -3-4Q0-7 -3-10Q-4-14 6-23Z',jade)+
  line('M-3 2Q-3-1 0-4M-2-13Q-1-10 0-9',turquoise,1.3)+
  ward(aqua)+jewel(0,31,3.4,aqua))
};

// The openwork heads keep their piercings, even in the smallest inventory.
function bow(x,y,r){
 return o(x,y,r,'none',umber,5.7)+o(x,y,r,'none',gold,4.1)+
  at(x,y,line('M-'+r+' 0Q-'+r+' -'+r+' 0 -'+r,gleam,1.75));
}
const staves={
 sceptre:()=>turn(30,haft(-5)+
  cut('M0-4C-10 4 9 7 0 15M0 0C7 4 -7 9 0 14',leaf,bronze,3.4)+
  at(0,-15,fan(8,p('M-2-12 0-19 2-12 5-14 4-10Z',leaf))+
   o(0,0,12.5,'none',bronze,4.9)+o(0,0,12.5,'none',leaf,2.6)+
   line('M-12 1Q-13-10 -2-13',milk,1.6)+
   p('M0-11 7-2 0 10 -7-2Z',jade,leaf,1.6)+p('M0-10V7L-6-2Z',turquoise)+
   p('M0-10 6-2 -6-2Z',ice)+star(0,-1,4,milk,turquoise))+
  both(cut('M0 4Q10 1 11-7',leaf,bronze,4))+
  jewel(0,3,3.6)+o(0,30,3,vermilion,leaf,1.2)),
 nightstar:()=>turn(31,haft(1,plum)+
  p('M-3 24 -4-4H4L3 24Z',violet,gold,1.5)+line('M-1 19V1',ice,1)+
  both(cut('M0 8Q12 4 15-12',gold,umber,4.6))+
  at(0,-12,
   p('M-4-12 0-23 4-12 17-6 14 6 0 16 -14 6 -17-6Z',gold,leaf,1.3)+
   o(0,0,14,plum,bronze,2)+o(0,0,12,'none',leaf,1.35)+
   turn(45,star(0,0,14,milk,silver))+star(0,0,17,milk,ice)+jewel(0,0,4.7,aqua))+
  jewel(0,6,3.5,azure)+p('M0 18 2 21 0 25 -2 21Z',leaf)),
 keylance:()=>turn(37,haft(-13)+
  p('M-3-13H3V12H-3Z',gold,umber,1.35)+line('M-1-11V10',gleam,1.65)+
  p('M1-9H17V-4H13V-6H9V-2H15V2H9V6H13V4H17V10H1Z',gold,umber,1.6)+
  line('M2-8H16M8-5V7H14M10-1H14M-4 10H4',gleam,1.55)+
  bow(-6,-19,6)+bow(6,-19,6)+bow(0,-27,6)+
  jewel(0,-17,4.2)+line('M-4-10H4M-4 13H4',leaf,2.45)),
 lance:()=>turn(33,haft(-10,blue)+
  p('M-1-9Q11-15 18-5T27 2Q17 7 11 0T0-2Z',red,rose,1.2)+
  p('M4-9Q12-12 16-5L21 1Q14-5 11-4Z',vermilion)+
  p('M-1-5Q-14-8 -18 1T-24 8Q-15 11 -8 2L-2 2Z',blue,silver,1.25)+
  line('M-5-3Q-12-3 -16 5',lapis,2.45)+
  p('M0-36 7-16 0-6 -7-16Z',silver,ice,1.5)+p('M0-34V-9L-6-16Z',milk)+
  p('M0-28 4-16 0-10 -3-16Z',blue)+line('M0-25V-11',gold,1.6)+
  cut('M-6-6H6M-4 2H4',leaf,bronze,3.65)+jewel(0,-6,3.7,aqua)),
 hook:()=>turn(32,haft(-5)+
  p('M-4 5Q-15-5 -15-16A16 16 0 0 1 16-19Q19-6 6-6L11-15Q11-24 3-24Q-7-24 -6-14L4 1Z',jade,leaf,1.7)+
  p('M-4-2Q-17-13 -10-24T10-28Q-3-31 -10-20Q-13-12 -4-2Z',turquoise)+
  p('M7-6C21-5 19-27 5-30Q17-21 7-6Z',ice)+
  p('M-12-22 -9-31 -4-29 0-35 5-30Z',gold,leaf,1.3)+
  line('M-4 2 -10-11Q-15-24 0-28',gold,1.8)+
  jewel(-11,-16,3.3)+jewel(0,3,4.35,aqua)+cut('M-4 8H4',leaf,bronze,3.7)),
 sickle:()=>turn(25,at(-6,0,haft(1,red))+
  p('M-8 8 -19-1 -14-3 -22-11 -16-11 -20-20 -14-18 -13-27 -9-23 -3-31 -2-26Q13-31 23-11C8-22 -10-15 -2 0Z',gold,leaf,1.35)+
  p('M-7 5Q-21-10 -9-21Q3-31 18-15Q-7-26 -6-2Z',red,umber,1.45)+
  p('M-4 5Q-15-9 -6-17Q6-25 23-11C6-20 -4-13 -1-3Z',iron,ink,1.4)+
  p('M-3 6C-12-15 5-21 23-11C8-18 -3-11 0-1Z',ice)+
  line('M-14-8Q-14-14 -9-19L-3-22',vermilion,2.1)+
  o(-12,-5,1.6,leaf)+o(-10,-16,1.6,gleam)+o(0,-22,1.6,leaf)+
  jewel(-6,5,5.5)+jewel(-6,30,3.5,amber)),
 mallet:()=>turn(30,haft(-7)+
  p('M-5-21V-27L0-31 5-27V-21Z',gold,leaf,1.3)+
  p('M-19-23H19V-5H-19Z',red,bronze,2)+
  p('M-19-23H19V-18H-19Z',vermilion)+p('M-19-8H19V-4H-19Z',wine)+
  both(p('M11-24 19-26 22-23V-5L19-2 11-4Z',iron,leaf,1.45)+
   p('M12-23 18-25V-4L12-5Z',bronze)+p('M12-23 18-25V-19L12-18Z',leaf)+
   line('M14-20V-9M20-23V-10',gleam,1.3))+
  line('M-13-22H12M-11-6H11',leaf,1.6)+
  at(0,-14,turn(45,star(0,0,12))+star(0,0,13)+o(0,0,8,wine,gold,2.3)+jewel(0,0,5.4))+
  cut('M-5 0H5M-4 5H4',leaf,bronze,4)),
 quill:()=>turn(32,
  p('M0-35C-9-28 -16-19 -12-8L-8-4 -12-6 -10 3 -5 8 -9 7Q-7 14 0 17Q11 9 12 1L7 4 13-4V-14L9-11 11-18Q7-29 0-35Z',jade,leaf,1.4)+
  p('M0-34C-9-25 -13-18 -10-11L0-1 -6-15 0-8Z',turquoise)+
  p('M0-27 7-20 0-10ZM-10-3 -1 5 -1 10ZM9-9 1 0 1 5Z',turquoise)+
  line('M-4-23 -1-17M-9-13 0-3 9-16M-7 6 0 13 9 4',ice,1.2)+
  p('M0-34 2 22 -2 34 -2 14Z',gold,umber,1)+
  line('M0-26V26',gleam,1.5)+jewel(0,13,3.8,aqua)+cut('M-4 18H4',leaf,bronze,3.6))
};

// Raised shield rims catch the window on one side. The broken lower
// reflection keeps the outline legible against either velvet colour.
function disk(c=blue){
 return o(0,1,27.5,bronze,umber,1.5)+o(0,0,27,gold,leaf,1.2)+
  o(0,0,24,c,ink,2.6)+o(0,0,22.8,'none',leaf,1.25)+
  line('M-26 3A26 26 0 0 1 1-26M10 24Q22 19 25 8',gleam,1.85);
}
function key(){
 return p('M-2-6H2V5H9V9H2V12H6V16H2L0 19 -2 16Z',gold,umber,1.3)+
  line('M-1-3V14M1 6H8M1 13H5',gleam,1.4)+cut('M-5 0H5',leaf,bronze,3.6)+
  bow(0,-9,6.4)+jewel(0,-9,2.7);
}
function wheat(){
 return line('M0-21V12',gold,1.6)+
  p('M0-24Q5-18 0-13Q-4-17 0-24Z',leaf,bronze,1)+
  both([0,6,12].map(y=>at(0,y,p('M0-9Q7-10 7-17Q1-17 0-9Z',gold,umber,1)+
   p('M0-9Q7-10 7-17Z',gleam))).join(''));
}
const bucklers={
 sun:()=>disk()+
  fan(8,p('M-3-8 0-21 3-8 6-14 6-6 0-4Z',gold,bronze,.8)+
   p('M-3-8 0-21 0-7ZM2-8 6-14 4-7Z',gleam)+p('M5-17 7-19 8-16 7-14Z',leaf))+
  fan(4,p('M0-28 3-25 0-23 -3-25Z',vermilion,leaf,.9))+
  o(0,0,8.5,blue,leaf,2)+jewel(0,0,5.7,aqua)+star(-17,-17,4,milk,leaf),
 kite:()=>p('M0-19 -12-29 -10-21Q-27-17 -24-5Q-21 17 0 29Q21 17 24-5Q27-17 10-21L12-29Z',gold,leaf,1.35)+
  p('M0-16Q-24-22 -21-4Q-18 14 0 26Q18 14 21-4Q24-22 0-16Z',blue,umber,1.55)+
  p('M0-15Q-10-19 -19-12Q-21 4 0 23Z',lapis)+
  both([0,6,12,18].map((y,i)=>at(0,y,g('scale('+(1-i*.155)+' 1)',
   p('M1-4Q12-8 19-13Q17-3 2 1Z',gold,umber,1.1)+p('M1-4Q12-8 19-13L14-7Z',gleam)))).join('')+
   jewel(13,-13,2.8,aqua))+
  p('M0-22 5-7 0 24 -5-7Z',gold,leaf,1)+line('M0 1V14',gleam,1.8)+
  jewel(0,-6,6)+jewel(0,9,3,aqua),
 mirror:()=>fan(12,p('M-7-22Q0-35 7-22L0-18Z',silver,ice,1.35))+
  o(0,0,24,blue,iron,2)+o(0,0,22.2,'none',ice,1.7)+
  p('M-18-11Q-1-31 18-10L-18 11Q-24-2 -18-11Z',lapis)+
  p('M5-19C-23-15 -24 18 3 19Q16 18 19 7C-4 19 -14-10 5-19Z',silver,ice,1.25)+
  p('M5-19C-14-17 -20 4 -7 11Q2 18 14 11C-5 17 -11-10 5-19Z',milk)+
  at(8,-5,turn(45,star(0,0,9,ice,silver))+star(0,0,12,milk,turquoise)+jewel(0,0,3.3,aqua))+
  star(-20,-17,5,ice,milk)+star(-3,23,4,milk,leaf),
 reliquary:()=>disk('#114449')+
  both(line('M0 24Q-19 21 -23 2M0 19Q-14 18 -18 5',gold,1.4)+
   o(-16,15,2,leaf,bronze)+o(-21,-9,2,turquoise,leaf)+
   [-1,0,1].map(i=>turn((i+2)*18,p('M-3-10Q-4-15 2-21Q1-16 3-13L0-7Z',gold,bronze,.9)+
    p('M0-16 2-11 0-8 -1-11Z',gleam))).join(''))+
  p('M0-9Q-5-14 1-23Q8-15 0-9Z',vermilion,leaf,1.5)+
  p('M0 16C-2 11 -20 4 -14-6Q-9-14 0-7Q9-14 14-6C20 4 2 11 0 16Z',red,leaf,2)+
  p('M0-6 9-7 12-1 0 13 -12-1 -9-7Z',vermilion)+p('M0-6 6 0 0 11 -5 0Z',gold)+
  p('M-12-3 -8-7 -3-6 -6-3Z',gleam)+star(0,0,5,milk,gleam)+jewel(0,22,4,aqua),
 pavise:()=>p('M-22-19Q0-36 22-19L20 24 0 29 -20 24Z',bronze,leaf,1.55)+
  p('M-19-17Q0-32 19-17L17 22 0 26 -17 22Z',red,umber,1.6)+
  p('M-12-21 0-25V25L-12 22Z',vermilion)+
  both(line('M-6-21V23M-18-15V22',wine,1.5)+cut('M-14-21V23',gold,umber,5)+
   line('M-15-20V20',gleam,1.25)+[-16,1,18].map(y=>o(-14,y,2,leaf,umber,1)).join(''))+
  line('M-20-18Q0-33 20-18M-18 22 0 26 18 22',gleam,1.7)+at(0,2,wheat())+jewel(0,16,4.5,amber),
 briar:()=>fan(12,p('M-8-20 0-29 8-20 0-15Z',plum,leaf,1.2)+p('M0-28 3-22 0-18Z',gold))+
  o(0,0,21,plum,gold,1.6)+
  fan(6,p('M0-12Q-7-17 0-24Q6-16 0-12Z',jade,leaf,1.1)+p('M0-23V-13Q-5-17 0-23Z',turquoise)+
   p('M1-10Q7-21 13-18Q6-16 9-11L5-14Z',gold))+
  p('M0-6C-16-14 -16 6 -6 13Q-4 15 0 13Q8 18 12 4Q15-12 0-6Z',red,leaf,1.75)+
  p('M-9-3Q-6-7 -2-3Q5-6 8-3Q7 7 0 10Q-10 10 -9-3Z',vermilion)+
  line('M-7 2Q-8-1 -5-2',gleam,2.2)+
  p('M0-5Q-12-7 -10-14Q-3-15 0-5Q0-16 10-13Q10-7 0-5Z',jade,leaf,1.3),
 rime:()=>o(0,0,20,lapis,ice,1.4)+
  fan(6,p('M-5-15 -9-20 -4-20 0-29 4-20 9-20 5-15 9-10 0 0 -8-8Z',silver,ice,1.6)+
   p('M0-28 3-17 0-10 -3-17Z',ice)+p('M0-28V-11L3-17Z',turquoise)+
   p('M8-18 2-9 0 0 9-10Z',lapis)+line('M0-17V-4M-7-17 0-10 7-17',milk,1.5))+
  p('M0-12 9 0 0 12 -9 0Z',jade,ice,2)+p('M0-11V9L-7 0Z',turquoise)+
  star(0,0,6,milk,ice)+star(-17,10,5),
 chime:()=>o(0,0,22,blue,bronze,4,27)+o(0,-1,22,'none',leaf,1.8,27)+
  both(line('M13-13Q22-3 16 7M16-15Q24-6 19 10',turquoise,1.65))+
  bow(0,-16,4)+
  p('M-15 10C-6 4 -14-13 0-13S6 4 15 10Q0 20 -15 10Z',gold,umber,1.6)+
  p('M0-12Q-8-12 -7 5H-2Z',gleam)+p('M7-7 10 5 4 6Z',bronze)+
  o(0,10,14,wine,leaf,1.7,3.7)+o(0,15,4,gold,leaf,1.3)+
  line('M-10 5Q0 2 10 5',umber,2.1)+line('M-1-13 3-5 -2-1 2 4 -1 12',blue,4.2)+
  line('M-1-13 3-5 -2-1 2 4 -1 12',turquoise,1.8)+star(2,-5,4,milk,ice),
 sheaf:()=>fan(16,p('M-5-23Q0-36 5-23L0-19Z',gold,leaf,1.15))+
  o(0,0,24.5,wine,umber,1.4)+o(0,0,21.5,red,leaf,1.4)+
  fan(8,o(0,-25,2.45,jade,leaf,1))+
  both(turn(29,at(1,5,g('scale(.82)',wheat())))+
   p('M-3 5 -14 14 -8 13 -7 19Z',gold,leaf,.85))+
  at(0,1,wheat())+line('M0 4V17',leaf,2.8)+
  both(p('M0 6Q-17-6 -14 7Q-9 12 0 6Z',red,leaf,1.6))+
  jewel(0,5,4.5),
 comb:()=>p('M0-29 25-14V14L0 29 -25 14V-14Z',gold,leaf,1.8)+
  p('M0-25 21-12V12L0 25 -21 12V-12Z',bronze,umber,1.65)+
  fan(6,p('M0-24 7-20V-12L0-8 -7-12V-20Z',gold,umber,1.3)+
   line('M-6-13V-20L0-23',gleam,1.35))+
  both(p('M0 1Q-21 11 -18-8Q-12-16 0 1Z',ice,ink,1.75)+
   p('M-15-8 -3 0 -14-2Z',silver)+line('M0-6Q-1-12 -6-14',ink,1.9))+
  p('M0-5Q-14 0 0 16Q14 0 0-5Z',leaf,ink,2)+
  p('M1-4Q8 0 0 15L-1 6Z',gold)+
  p('M-6 1H6V4H-6ZM-5 8H5L3 11H-3Z',ink)+o(0,-6,4.3,ink)+o(-1,-8,1.5,gleam)+
  line('M-4-1 -3 5M-17-11 -3-20M3 20 15 13',gleam,1.35),
 rainshield:()=>o(0,0,23,iron,silver,3,28)+o(0,-1,22,blue,ice,1.5,27)+
  g('scale(.77 1)',fan(8,p('M0 0 -8-19Q0-34 8-19Z',lapis,silver,1.55)+
   p('M0 0V-24L-7-18Z',jade)+p('M0-22 6-17 0-8Z',turquoise)+
   line('M-7-18Q0-32 7-18',milk,1.5)))+
  p('M0-17C3-8 11-2 10 5A10 10 0 0 1 -10 5Q-11 1 0-17Z',blue,ice,1.9)+
  p('M0-13Q18 13 0 12Q-13 12 0-13Z',turquoise)+
  p('M0-13Q-1 1 -5 7Q-8 3 0-13Z',milk)+star(4,6,4,milk,ice)+star(-13,-21,5,milk,silver),
 watchshield:()=>p('M-16-25H16L24-18Q25 15 0 29Q-25 15 -24-18Z',gold,leaf,1.4)+
  p('M-14-22H14L21-16Q21 13 0 25Q-21 13 -21-16Z',blue,umber,2)+
  p('M-13-21H0V22Q-19 10 -20-15Z',lapis)+
  both(line('M-14 7V-9Q-14-19 0-20',leaf,1.5)+
   o(-20,-16,2.5,vermilion,leaf,1.2)+o(-18,3,2.4,red,leaf,1.25))+
  line('M-21-18 -15-23H9M18 7Q11 19 1 25',gleam,1.6)+key(),
 ringguard:()=>o(0,0,27,leather,leaf,2)+o(0,0,25,hide,umber,1.6)+
  fan(16,line('M-3-25 3-21 M3-25 -3-21',leaf,1.15))+
  o(0,0,20,bronze,gold,1.6)+o(0,-.8,17.5,blue,gleam,1.65)+
  fan(4,o(0,-23,3.2,gold,umber,1.3)+o(-.6,-24,1.5,gleam))+
  g('scale(.83)',key())+line('M-24 4Q-27-9 -15-20',gleam,1.3),
 fenhide:()=>p('M-14-22Q0-16 14-22L24-9 28 13 22 9 24 20 13 16 10 24 0 20 -10 24 -13 16 -24 20 -22 9 -28 13 -24-9Z',hide,bronze,1.9)+
  p('M-11-13Q0 2 11-13L22 16 9 12 0 19 -9 12 -22 16Z',wine)+
  both(p('M-6-7 -8 13 -12 22 -14 12 -22 16 -16-2Z',leather,hide,1.6)+
   p('M-6-7 -11 12 -14 18 -14 8Z',gold)+
   p('M-15-24Q-9-9 0-12L0-4 -11 1 -10-5 -19 4 -18-4 -28-1 -25-12 -21-16 -24-17Z',leather,umber,1.7)+
   p('M-16-23 -24-13 -19-15 -23-7 -13-14 -13-8 -8-11Z',leaf)+
   line('M-17-23 -24-16M-11-14 -7-10M-18-3 -14-8M-19 2 -22 9',gold,1.55)+
   line('M-12-22Q-6-19 0-20',gold,2))+
  line('M-12-9Q0 1 12-9M-8-2Q0 4 8-2',leaf,1.65)+
  star(0,-8,10)+jewel(0,-8,5.8,aqua)
};

// Provisions and companion fittings.
function stopper(){
 return p('M-8-27H8L6-17H-6Z',leather,leaf,1.5)+line('M-4-25V-19M0-23V-20',bronze,2)+
  p('M-9-20H9V-11H-9Z',gold,umber,1.3)+line('M-9-19H9M-9-13H9',gleam,1.5);
}
function boot(){
 return p('M-10-19H10L7 3Q8 10 20 12Q25 15 22 21H-9L-10 14 -7 6Z',leather,umber,1.6)+
  p('M-9-17H-1L-4 4 -1 11 14 19H-9L-7 5Z',hide)+
  p('M-10 16Q11 21 23 16V22H1L-2 20V23H-11Z',ink,gold,1.35)+
  p('M-12-22H12L10-11 -11-14Z',blue,gold,1.55)+
  p('M-11-21 8-21 -10-16Z',lapis)+p('M1-12 7-11 4-1 1-2ZM6 10 17 13 21 16 12 15Z',bronze)+
  line('M-11-21H9M3-7Q0 8 17 13M9 17H20',leaf,1.5)+
  line('M-7 5 8 2',hide,5)+p('M-1 1 7 0V6L0 7Z',wine,leaf,1.8);
}
const supplies={
 tonic:()=>turn(13,stopper()+
  p('M-8-12Q-8-8 -16-4Q-24 4 -15 22Q0 29 15 22Q24 4 16-4Q8-8 8-12Z',wine,leaf,1.75)+
  p('M-16 1Q-6-2 3 1Q9 3 16-1L14 16 9 21H-10L-14 16Z',vermilion)+
  p('M-14 7Q4 15 15 4L12 18 3 22H-7Z',bronze)+p('M-12 14Q0 22 12 14L8 21H-7Z',gold)+
  line('M-13 1Q-15 3 -13 9M8-7 12-4',milk,2.4)+
  p('M7-16Q18-17 22-8L15-10 18-3Q14-6 7-10Z',red,rose,1.2)+
  o(0,8,8,wine,gold,1.8)+p('M-2 2H2V6H6V10H2V14H-2V10H-6V6H-2Z',gleam)),
 salt:()=>both(turn(35,p('M-7 7 -7-17 0-23 7-17 7 9Z',iron,silver,1.5)+
  p('M-7-17 0-22V2Z',ice)+p('M0-19 6-15V2Z',lapis)))+
  p('M-10-13 0-28 10-13 8 8H-8Z',violet,ice,1.6)+
  p('M0-27 -9-12 3-9Z',milk)+p('M-9-12 3-9 -2 4Z',silver)+
  p('M-23-1Q0 10 23-1L18 11 11 22H-11L-18 11Z',blue,leaf,1.6)+
  line('M-18 7Q0 17 18 7M-13 22H13',gold,2.6)+
  p('M-3 1H9L3 9H8L-6 24 -2 13H-8Z',leaf,umber,1.45)+star(16,-15,6,milk,ice),
 balm:()=>both(turn(35,p('M0-5Q-15-19 3-29Q9-18 0-5Z',jade,turquoise,1.3)+
  p('M-3-10Q-11-19 3-29Z',turquoise)+line('M-2-6 1-22',leaf,1.4)))+
  p('M-16-6Q-24 1 -20 18Q-17 27 17 21Q23 11 20 0L15-6Z',jade,leaf,1.6)+
  p('M-18 1 -11-2 -9 19 -16 17Z',turquoise)+
  o(0,-7,19,bronze,leaf,1.6,6)+o(0,-10,19,gold,gleam,1.3,5)+o(0,-10,15,gleam,bronze,1.35,3.4)+
  line('M-15 18Q0 23 15 18',leaf,1.7)+o(1,9,9,blue,gold,1.6)+
  p('M-5 15Q-5 4 7 3Q7 14 -5 15Z',turquoise)+line('M-6 16 3 8',gleam,1.45),
 flask:()=>turn(-16,cut('M-6-14Q-28-22 -23 4T-9 20',gold,umber,4)+
  stopper()+o(0,7,19,leather,leaf,1.65)+
  p('M-17 12Q0 25 15 0Q24 15 3 25Q-11 25 -17 12Z',hide)+
  o(0,7,15,'none',gold,1.4)+line('M-14-6 13 18M-13 18 14-6',hide,5)+
  line('M-14-6 13 18M-13 18 14-6',gold,1.2)+
  jewel(0,7,6,amber)+line('M-9-13H9M-6-9H6',leaf,2.4)),
 grip:()=>turn(37,
  p('M-8-22H8V22H-8Z',hide,gold,1.65)+
  [0,7,14,21,28].map(y=>at(0,y,p('M-9-21Q0-13 10-15V-8Q-1-6 -9-14Z',leather,wine,1.45)+
   line('M-8-20Q1-14 9-14',leaf,1.25))).join('')+
  both(p('M-13-24H0V-18H-14L-17-20Z',gold,umber,1.4)+line('M-14-23H0',gleam,1.4))+
  jewel(0,-20,4.6,aqua)+p('M-10 18H10V24L0 29 -10 24Z',gold,umber,1.55)+
  line('M-10 19H10M-5 24 5 24',gleam,1.75)),
 lens:()=>turn(36,at(0,-6,o(0,0,21,bronze,leaf,1.6)+o(0,0,18,blue,ink,2)+
  o(0,-1,17,lapis,gold,1.3)+p('M-15 5Q3 9 15-6Q14 15 -2 15Q-12 14 -15 5Z',blue)+
  p('M-15-2Q-8-22 10-12L-12 6Z',turquoise)+p('M-8 7 9-9 11-6 -3 8Z',silver)+
  star(-5,-7,9,milk,ice)+star(9,5,4,ice,turquoise)+
  line('M-19-4Q-15-19 0-20',gleam,2))+
  cut('M0 15V19',leaf,bronze,7)+bow(0,24,5.5)),
 boots:()=>at(-13,-4,g('scale(.85)',turn(10,boot())))+at(5,4,turn(-7,boot()))
};

// Balance the longer blades and tools after rotation. These optical insets
// include the outer stroke, so the flared maul head and toe clear the crop.
const pose={
 sabre:[-3,-3],sceptre:[-3,.5,.96],hook:[-3,1,.96],mallet:[-5,1,.93],
 quill:[0,1],sickle:[-2,.8],lance:[1,.8,.98],nightstar:[-3,.5,.97],
 keylance:[-2,1],hornblade:[-3,-4],watchshield:[0,-1],salt:[0,2],
 balm:[0,-1,1.1],flask:[2,0],grip:[-1,1],lens:[-1,0],boots:[-2,-1]
};
const studies={...blades,...staves,...bucklers,...supplies};
const collection=new Map();
export function emblem(id){
 if(typeof id!=='string'||!Object.hasOwn(studies,id))return icon(id);
 if(!collection.has(id)){
  const [x,y,scale=1]=pose[id]||[0,0];
  const t='translate('+(32+x)+' '+(32+y)+')'+(scale===1?'':' scale('+scale+')');
  collection.set(id,'<svg class="treasure" aria-hidden="true" viewBox="0 0 64 64">'+
   '<g transform="'+t+'" stroke-linecap="round" stroke-linejoin="round">'+studies[id]()+'</g></svg>');
 }
 return collection.get(id);
}
