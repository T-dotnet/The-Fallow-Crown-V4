// The four sieges, under an open sky.
import * as k from './kit.mjs';
const {W,H,ink,petrol,deep,teal,jade,sage,pale,gold,leaf,shine,bole,umber,red,blaze,wine,ivory,bone,blue,night,iron}=k;
function shot(x0,y0,x1,y1,h,{fire=true,s=1}={}){
 const p=Array.from({length:30},(_,i)=>{const t=i/29;return[k.mix(x0,x1,t),k.mix(y0,y1,t)-Math.sin(t*Math.PI)*h]}),n=p.length;
 if(fire){k.cut(p,t=>2+t*17*s,ink);k.cut(p,t=>1+t*12*s,red);k.cut(p,t=>t*7*s,blaze);k.cut(p,t=>t*3*s,shine)}
 const [x,y]=p[n-1];if(fire)k.blazeRing(x,y,12*s,38*s,9,{w:18*s});k.carve(k.disc(x,y,19*s,17*s),{base:fire?umber:ivory,shade:ink,light:gold,tone:'ball',lw:4,gap:4});
}
// Church of the old kind: white walls, blind arches and a cluster of domes.
function church(x,y,s,{door=true,lit=true}={}){k.at(x,y,s,()=>{
 for(const [dx,r,c] of [[-96,30,'blue'],[96,30,'teal']])k.onion(dx,-300,r,{color:c,drum:62});
 const b=k.box(-150,-240,300,240);k.wall(-150,-240,300,240,{course:22,long:46});
 for(let i=0;i<3;i++){const cx=-100+i*100;const z=k.shape([[cx-50,-236],...k.ring(cx,-240,50,44,Math.PI,Math.PI*2,20),[cx+50,-236]]);k.carve(z,{base:ivory,shade:bone,lw:3.4});k.stroke(k.ring(cx,-240,48,42,Math.PI,Math.PI*2,20),leaf,4);k.rosette(cx,-250,13,red,bone);if(i!==1||!door)k.opening(cx,-110,28,96,{light:lit,frame:4});for(const u of [-50,50]){k.stroke([[cx+u,-236],[cx+u,0]],ink,7);k.stroke([[cx+u,-236],[cx+u,0]],bone,3.4)}}
 k.band([[-150,-86],[150,-86]],18,{motif:'gem'});
 k.onion(0,-372,62,{color:'gold',drum:92});for(const [dx,r,c] of [[-58,25,'teal'],[58,25,'blue']])k.onion(dx,-306,r,{color:c,drum:42});
 if(door){const d=k.opening(0,0,66,124,{light:false,frame:7});k.within(d,()=>k.carve(d,{base:bole,shade:umber,light:gold,tone:'right',angle:1.57,gap:6}));for(const q of [-90,-34])k.band([[-33,q],[33,q]],12,{motif:'bead',step:10,ground:iron});k.line(d,ink,4)}
})}
function trebuchet(x,y,s){k.at(x,y,s,()=>{for(const u of [-40,40]){k.beam([u-70,0],[u,-170],16);k.beam([u+70,0],[u,-170],16)}k.beam([-150,-4],[150,-4],18);k.beam([-120,-60],[250,-330],17);k.plate(k.shape([[-164,-74],[-86,-74],[-94,10],[-154,10]]),{lw:5});k.band([[-164,-66],[-86,-66]],14,{motif:'bead',ground:wine,step:12});k.gilt(k.disc(0,-168,18));k.stroke([[250,-330],[300,-270],[250,-250]],ink,6);k.stroke([[250,-330],[300,-270],[250,-250]],bone,3);for(const u of [-104,104])k.gear(u,6,30,{teeth:1,spokes:6})})}
export const plates={
 // Harrow Keep, from the river, with the siege already on its walls.
 keep(){
  k.sky({stars:46});k.cloud(80,120,560,{h:110});k.cloud(1700,150,330,{h:84,dir:-1});k.halo(1110,300,278,{rays:0});
  k.hill([[-20,560],[180,470],[360,520],[560,450],[760,480],[900,440]],{capH:18});k.crag([[640,560],[900,500],[1700,500],[1700,820],[620,820]],{base:'#4a6b3d',light:sage});for(const [x,y,h] of [[60,560,150],[130,540,120],[250,520,170],[330,540,110]])k.cypress(x,y,h);
  for(const [x,y,s,c] of [[760,470,.8,'#d8801f'],[1610,420,.95,blaze],[1510,330,.7,'#d8801f']])k.tree(x,y,s,{color:c});
  // The great tower and the hall at the top.
  k.tower(960,420,104,170,{roof:'tent',color:'teal'});k.tower(1370,430,110,190,{roof:'tent',color:'red'});
  church(1160,470,.72,{door:false});
  k.wall(880,404,600,116,{course:22,long:52});k.merlons(880,404,600,{size:20});for(let i=0;i<7;i++)k.opening(930+i*84,486,24,54,{frame:3});k.band([[880,512],[1480,512]],22,{motif:'vine'});
  // The inner wall.
  k.tower(810,610,92,150,{roof:'onion',color:'blue'});k.tower(1550,620,96,180,{roof:'tent',color:'teal'});
  k.wall(780,540,820,120,{base:ivory,course:24,long:60});k.merlons(780,540,820,{size:22});for(const x of [900,1040,1300,1440])k.opening(x,626,26,54,{light:x%200?true:false,frame:3});
  const g1=k.opening(1170,660,84,104,{light:false,frame:8});for(let i=-2;i<3;i++)k.stroke([[1170+i*16,660],[1170+i*16,566]],gold,4);
  // Lower wall in red brick, breached on the left.
  k.wall(1010,668,680,130,{base:red,shade:wine,course:17,long:36});k.merlons(1010,668,680,{size:24,base:red,shade:wine,tail:true});
  k.wall(610,680,190,118,{base:red,shade:wine,course:17,long:36});k.merlons(610,680,170,{size:24,base:red,shade:wine,tail:true});
  const gap=k.shape([[790,700],[830,740],[850,790],[960,792],[976,744],[1012,694],[1012,800],[780,800]]);k.carve(gap,{base:umber,shade:ink,light:bole,tone:'down',lw:5});for(let i=0;i<34;i++){const x=k.vary(780,1030),y=k.vary(748,806),r=k.vary(8,22);k.carve(k.shape([[x-r,y+r*.4],[x-r*.5,y-r*.7],[x+r*.6,y-r*.6],[x+r,y+r*.5]]),{base:i%3?red:ivory,shade:i%3?wine:bone,lw:3,gap:4})}
  k.fire(900,770,190,150,{n:7});
  for(const [x,c] of [[610,'teal'],[1180,'teal'],[1390,'red'],[1660,'teal']])k.tower(x,806,x===1180||x===1390?92:104,176,{base:red,shade:wine,roof:x===1180||x===1390?'merlon':'tent',color:c,windows:1});
  const g2=k.shape('M1240 804V730A45 45 0 0 1 1330 730V804Z');k.carve(g2,{base:bole,shade:umber,light:gold,tone:'right',angle:1.57,gap:7,lw:6});k.voussoirs(1285,730,48,18,{});for(const y of [742,784])k.band([[1240,y],[1330,y]],13,{motif:'bead',ground:iron,step:11});
  // The river and the company's bank.
  k.sea(790,{rows:7,amp:13,curl:.7});for(const x of [900,1285,1660])k.glint(x,808,900,120);
  k.crag([[860,872],[980,852],[1240,846],[1500,850],[1700,838],[1700,960],[800,960]],{base:'#4a6b3d',face:deep,light:sage});
  // Siege tower and stone thrower.
  k.at(1540,866,.98,()=>{k.carve(k.shape([[-74,0],[-56,-262],[56,-262],[74,0]]),{base:bole,shade:umber,light:gold,tone:'right',angle:1.57,gap:8,w:5,lw:6});for(const y of [-62,-130,-198])k.beam([-76+(-y)*.07,y],[76-(-y)*.07,y],13);k.merlons(-60,-262,120,{size:20,base:bole,shade:umber});for(const y of [-96,-164])k.opening(0,y+22,30,42,{light:true,bars:false});k.banner(0,-330,110,42,{});k.pole(0,-262,80,6);for(const u of [-50,50])k.gear(u,4,28,{teeth:1,spokes:6})});
  trebuchet(1120,880,.62);
  shot(1270,680,1010,350,170,{s:1.1});shot(700,560,820,470,90,{fire:true,s:.8});
  k.quiet({y:640,x:840});k.company(1330,896,112,{wind:1});k.flag(1420,890,170,84,red);
 },
 // The Red Gate, shut.
 gate(){
  k.sky({stars:50});k.cloud(60,130,520,{h:104});k.cloud(1330,96,380,{h:84,dir:1});const cx=1070;k.halo(cx,250,250,{rays:38});
  k.hill([[-20,600],[200,500],[420,560],[640,480]],{capH:0,cap:null});for(const [x,h] of [[70,150],[150,190],[240,130],[400,140]])k.cypress(x,600,h);
  for(const [x,y,s,c] of [[590,560,.9,blaze],[1590,540,1,'#d8801f']])k.tree(x,y,s,{color:c});
  // The hall and its dome behind the wall.
  k.wall(cx-150,320,300,220,{course:22,long:48});k.merlons(cx-150,320,300,{size:20});for(const x of [-90,90])k.opening(cx+x,450,40,86,{frame:5});k.onion(cx,224,66,{color:'blue',drum:98});
  // Curtain wall and the two great towers.
  const brick={base:red,shade:wine};
  k.wall(470,500,1220,310,{...brick,course:20,long:44});k.merlons(470,500,1220,{size:27,...brick,tail:true});k.band([[470,540],[1690,540]],24,{motif:'gem',ground:deep});
  for(const x of [560,680,1460,1580])k.opening(x,680,34,86,{frame:5,light:x%40===0});
  k.tower(470,820,140,400,{...brick,roof:'tent',color:'teal',windows:3});k.tower(1660,820,150,420,{...brick,roof:'tent',color:'teal',windows:3});for(const [x,w,h] of [[470,140,400],[1660,150,420]]){k.quoins(x-w/2,820-h,w,h,{size:20});k.band([[x-w/2,560],[x+w/2,560]],20,{motif:'gem',ground:deep})}
  for(const u of [-1,1]){const x=cx+u*232;k.tower(x,828,176,392,{...brick,roof:'merlon',windows:2});k.quoins(x-88,452,176,376,{size:21});for(const y of [500,642])k.band([[x-88,y],[x+88,y]],22,{motif:y===500?'vine':'bead',ground:deep,step:18});k.at(x,574,1,()=>{k.gilt(k.disc(0,0,40));k.cross(0,28,54,wine)})}
  // Gatehouse.
  k.wall(cx-146,446,292,380,{...brick,course:20,long:44});k.merlons(cx-150,446,300,{size:28,...brick,tail:true});k.band([[cx-146,486],[cx+146,486]],28,{motif:'vine',ground:deep});
  const g=k.shape([[cx-112,832],[cx-112,664],...k.ring(cx,664,112,112,Math.PI,Math.PI*2,30),[cx+112,664],[cx+112,832]]);k.carve(g,{base:bole,shade:umber,light:gold,tone:'right',angle:1.57,gap:9,w:6,lw:7});k.within(g,()=>{for(let i=-4;i<=4;i++)k.stroke([[cx+i*26,540],[cx+i*26,832]],ink,4);for(const y of [636,712,788])k.band([[cx-112,y],[cx+112,y]],24,{motif:'bead',ground:iron,step:19});k.stroke([[cx,540],[cx,832]],ink,8)});k.line(g,ink,7);k.voussoirs(cx,664,118,34,{alt:null});k.band(k.ring(cx,664,168,168,Math.PI,Math.PI*2,50),24,{motif:'bead',ground:wine,step:20});
  // Boiling oil comes down on even rounds.
  for(const u of [-1,1]){k.at(cx+u*96,436,1,()=>{const p=k.shape('M-40 -44H40Q42 6 0 10Q-42 6 -40 -44Z');k.plate(p,{lw:5});k.fill(k.disc(0,-44,40,11),leaf);k.band([[-42,-44],[42,-44]],12,{motif:'bead',ground:wine,step:10})},u*.62);const p=k.curve([[cx+u*132,430],[cx+u*142,500],[cx+u*138,640],[cx+u*140,806]],12);k.cut(p,t=>22-t*8+Math.sin(t*17)*3,ink);k.cut(p,t=>14-t*6+Math.sin(t*17)*3,umber);k.cut(p,t=>8-t*3+Math.sin(t*17)*2,gold);k.cut(p.map(([x,y])=>[x-2,y]),t=>2.6,shine);k.spray(cx+u*140,818,70,36,8)}
  // Moat, drawbridge and ram.
  k.sea(816,{rows:5,amp:9,curl:.5});const br=k.shape([[cx-116,826],[cx+116,826],[cx+190,960],[cx-190,960]]);k.carve(br,{base:bole,shade:umber,light:gold,tone:(u,v)=>Math.sin(v*30)*.5,angle:.02,gap:9,w:5,lw:6});for(let i=1;i<6;i++)k.stroke([[cx-116-i*13,826+i*23],[cx+116+i*13,826+i*23]],ink,5);
  k.at(cx,884,1,()=>{const r=k.shape([[-150,-96],[0,-150],[150,-96],[132,-78],[0,-124],[-132,-78]]);for(const u of [-1,1])k.beam([u*118,-88],[u*126,18],14);k.carve(r,{base:umber,shade:ink,light:bole,tone:'right',gap:6,lw:5});k.chain([[-60,-104],[-40,-52]],14);k.chain([[60,-104],[40,-52]],14);k.carve(k.disc(0,-40,50,46),{base:bole,shade:umber,light:gold,tone:'ball',lw:6,gap:6});k.stroke(k.ring(0,-40,34,31),umber,3);k.stroke(k.ring(0,-40,18,16),umber,3);k.band(k.ring(0,-40,48,44,0,6.283,40),13,{motif:'bead',ground:iron,step:13});for(const u of [-1,1])k.gear(u*126,22,27,{teeth:1,spokes:6})});
  k.quiet({y:650,x:830});k.crag([[1330,900],[1450,874],[1700,862],[1700,960],[1290,960]],{base:'#4a6b3d',light:sage});k.company(1490,904,120,{wind:1});k.flag(1600,890,200,92,red);
 },
 // The Abbey of the Nine Bells, and the one that matters.
 abbey(){
  k.sky({stars:60});k.cloud(70,110,480,{h:96});k.halo(800,300,262,{rays:40});
  k.hill([[-20,600],[160,520],[340,556],[560,470],[760,520]],{capH:0,cap:null});for(const [x,y,h] of [[50,600,170],[120,590,130],[200,570,200],[290,570,140],[400,560,170]])k.cypress(x,y,h);
  k.crag([[400,650],[620,628],[1000,628],[1240,640],[1240,850],[380,850]],{base:'#4a6b3d',light:sage});
  church(800,668,1.16);
  // Cloister on both sides of the church.
  for(const [a,b] of [[470,640],[960,1130]]){k.wall(a,560,b-a,130,{course:20,long:44});for(let i=0;i<3;i++)k.opening(a+(b-a)*(i+.5)/3,688,34,74,{light:true,frame:4});k.carve(k.shape([[a-14,560],[b+14,560],[b-16,512],[a+16,512]]),{base:red,shade:wine,light:blaze,tone:'right',angle:1.2,gap:7,lw:5});k.stroke([[a-14,560],[b+14,560]],leaf,5)}
  k.tower(470,692,84,190,{roof:'onion',color:'teal'});
  // The belfry stands close, cut by the edge of the print.
  const x=1390,bw=430;k.tree(1130,720,1.05,{color:'#d8801f'});
  k.wall(x-bw/2,560,bw,300,{course:30,long:74});for(const u of [-120,0,120])k.opening(x+u,720,52,124,{frame:7});k.band([[x-bw/2,590],[x+bw/2,590]],36,{motif:'vine'});k.band([[x-bw/2,786],[x+bw/2,786]],26,{motif:'gem',ground:deep});
  const o=k.shape([[x-170,560],[x-170,240],...k.ring(x,240,170,170,Math.PI,Math.PI*2,40),[x+170,240],[x+170,560]]);k.wall(x-bw/2,40,bw,524,{course:30,long:74});k.fill(o,'#04191c');k.within(o,()=>{for(let i=0;i<14;i++)k.star(x+k.vary(-150,150),k.vary(90,520),k.vary(5,14))});
  k.beam([x-180,190],[x+180,190],30);
  // The great bell.
  k.at(x,0,1,()=>{const b=k.shape('M0 196C-62 198 -82 236 -86 300C-92 410 -112 470 -158 522Q0 566 158 522C112 470 92 410 86 300C82 236 62 198 0 196Z');k.gilt(k.disc(0,556,30));k.carve(b,{base:gold,shade:bole,light:shine,tone:'round',angle:1.5,gap:6,w:4,lw:7,nick:80});k.band(k.curve([[-86,302],[0,322],[86,302]],12),28,{motif:'gem',ground:deep,mark:shine});k.band(k.curve([[-126,470],[0,506],[126,470]],12),34,{motif:'rose',ground:wine,mark:shine});k.halo(0,392,48,{rim:red,core:true});k.stroke(k.curve([[-150,524],[0,562],[150,524]],12),shine,5)});
  k.voussoirs(x,240,174,30,{alt:red});k.band([[x-190+4,566],[x-190+4,240],...k.ring(x,240,186,186,Math.PI,Math.PI*2,0),[x+186,240],[x+186,566]].filter((p,i,a)=>i<2||i>a.length-3).slice(0,2),22,{motif:'bead',ground:wine,step:18});k.band([[x+186,240],[x+186,566]],22,{motif:'bead',ground:wine,step:18});
  k.band([[x-bw/2-10,552],[x+bw/2+10,552]],34,{motif:'rose',ground:deep,mark:shine});k.band([[x-bw/2-10,26],[x+bw/2+10,26]],44,{motif:'vine'});
  // Barred church door and the outer wall.
  k.at(800,668,1.16,()=>{for(const q of [-30,-62,-94])k.beam([-48,q],[48,q-6],11);k.chain([[-44,-100],[44,-22]],13)});
  k.wall(430,770,760,70,{course:20,long:50});k.merlons(430,770,760,{size:20});
  const gt=k.shape('M890 842V772A62 62 0 0 1 1014 772V842Z');k.fill(gt,ink);k.voussoirs(952,772,64,20,{alt:red});k.onion(952,706,20,{drum:18});
  k.crag([[380,850],[800,836],[1200,838],[1700,826],[1700,960],[380,960]],{base:'#4a6b3d',light:sage});
  k.quiet({y:640,x:760});k.company(1000,896,118,{wind:.9});k.tree(1600,880,.8,{color:blaze});
 },
 // Veil Falls: three drops, two crossings and a shrine at the source.
 falls(){
  k.sky({stars:50});k.cloud(60,110,500,{h:100});k.cloud(1380,92,330,{h:78});const cx=1090;k.halo(cx,170,196,{rays:34,core:true});
  k.hill([[-20,600],[170,500],[330,540],[520,440],[700,470],[900,430]],{capH:20});for(const [x,y,h] of [[60,600,190],[140,570,150],[240,560,210],[340,570,150],[440,520,170]])k.cypress(x,y,h);
  const rock={base:'#7f8f7c',face:'#2c4a44',light:ivory};
  k.crag([[800,300],[cx,256],[1380,300],[1500,470],[1640,640],[1700,830],[560,830],[640,640]],{base:'#2c4a44',face:deep,light:'#7f8f7c'});
  // Shrine at the top.
  k.crag([[760,330],[850,262],[1010,250],[1190,250],[1340,262],[1430,330],[1450,470],[740,470]],rock);
  k.mirrored(cx,()=>{k.tree(cx+214,262,.74,{color:'#d8801f',lean:.25})});
  k.arch(cx-74,cx+74,170,{w:28,ground:blue});for(const u of [-1,1])k.column(cx+u*74,206,256,28,{wet:true});k.fill(k.shape([[cx-54,256],[cx-54,170],...k.ring(cx,170,54,54,Math.PI,Math.PI*2,20),[cx+54,170],[cx+54,256]]),'#0a3a3a');k.glow(cx,200,80,'190,240,220',.5);k.star(cx,196,44,'#eafff4',16);k.onion(cx,90,22,{color:'blue',drum:14});
  const tier=(y,h,w,tw)=>{
   k.crag([[cx-w*.5,y+6],[cx-w*.34,y-10],[cx-tw*.62,y],[cx-tw*.55,y+h],[cx-w*.56,y+h+20]],rock);k.crag([[cx+tw*.62,y],[cx+w*.34,y-10],[cx+w*.52,y+4],[cx+w*.6,y+h+20],[cx+tw*.55,y+h]],rock);
   for(const u of [-1,1]){const t=k.curve([[cx+u*tw*.6,y+2],[cx+u*w*.34,y-10],[cx+u*w*.52,y+4]],10);k.cut(t,()=>19,ink);k.cut(t,()=>13,'#5f7d3e');k.cut(t.map(([a,b])=>[a,b-3]),()=>4,leaf)}
   k.fall(k.shape(k.curve([[cx-tw*.5,y-4],[cx-tw*.52,y+h*.5],[cx-tw*.62,y+h]],8).concat(k.curve([[cx+tw*.62,y+h],[cx+tw*.52,y+h*.5],[cx+tw*.5,y-4]],8))),{n:tw*.7});k.spray(cx,y+h+8,tw*1.5,34,Math.round(tw/7))};
  tier(300,140,740,120);tier(462,150,900,170);tier(640,170,1080,230);
  // Two crossings.
  for(const [y,w] of [[452,190],[626,260]]){const p=k.curve([[cx-w,y],[cx-w*.4,y+14],[cx+w*.4,y+14],[cx+w,y]],12);for(const o of [0,-44]){const q=p.map(([a,b])=>[a,b+o]);k.stroke(q,ink,o?8:26);k.stroke(q,o?bone:umber,o?4:18);if(!o)k.stroke(q.map(([a,b])=>[a,b-5]),gold,4)}k.walk(p,22,(a,b,_,i)=>{k.stroke([[a,b-9],[a,b+9]],ink,3.4);if(i%3===0)k.beam([a,b],[a,b-46],6)});for(const u of [-1,1])k.beam([cx+u*w,y+18],[cx+u*w,y-62],14)}
  // Ladders on the cliff.
  for(const [x,y,h] of [[820,470,120],[1390,470,130],[740,650,150],[1500,655,160]]){for(const u of [-13,13])k.stroke([[x+u,y+h],[x+u,y-18]],ink,9);for(const u of [-13,13])k.stroke([[x+u,y+h],[x+u,y-18]],bole,4.4);for(let v=y-6;v<y+h;v+=17){k.stroke([[x-14,v],[x+14,v]],ink,7);k.stroke([[x-14,v],[x+14,v]],gold,3)}}
  for(const [x,y,s,c] of [[668,474,.8,blaze],[1545,470,.85,'#d8801f'],[600,660,.95,'#d8801f'],[1640,668,1.05,blaze]])k.tree(x,y,s,{color:c});
  // The heron that guards the pools.
  k.at(1330,618,1.25,()=>{for(const u of [-6,8])k.stroke([[u,-2],[u+3,34]],ink,5);k.carve(k.shape('M-54 6C-30 -36 14 -44 36 -20Q30 10 -8 12Q-34 12 -54 6Z'),{base:ivory,shade:bone,tone:'down',lw:4,gap:5});const n=k.curve([[24,-18],[46,-44],[26,-70],[42,-92]],9);k.cut(n,t=>16-t*5,ink);k.cut(n,t=>10-t*4,ivory);k.carve(k.shape([[34,-100],[50,-98],[92,-84],[48,-86]]),{base:leaf,shade:bole,lw:3,gap:4});k.cut([[36,-98],[16,-108],[-4,-104]],6,red)});
  k.sea(806,{rows:7,amp:14,curl:1,foam:1});k.spray(cx,824,330,44,34);k.glint(cx,850,930,260);
  k.crag([[1330,880],[1440,850],[1700,838],[1700,960],[1270,960]],{base:'#4a6b3d',light:sage});
  k.quiet({y:650,x:820});k.company(1500,886,122,{wind:1});
 }
};
