// The Drowned Crypt: flooded vaults, candles and bone.
import * as k from './kit.mjs';
const {W,H,ink,petrol,deep,teal,jade,sage,pale,gold,leaf,shine,bole,umber,red,blaze,wine,ivory,bone,blue}=k;

export const plates={
 othrak(){
  k.sky({stars:20});k.dim([-60,130,320,510,700,890,1080,1270,1460,1650,1840],330,720);k.arcade([-30,330,690],300,760,{w:52});k.arcade([1500,1860],300,760,{w:52});
  // The halo, his candles and the gravestones around it.
  const cx=1080;
  for(let i=0;i<11;i++){const a=Math.PI*(1.06+i*.088),x=cx+Math.cos(a)*392,y=330+Math.sin(a)*392;k.at(x,y,1,()=>{k.carve(k.shape('M-27 40V-10A27 27 0 0 1 27 -10V40Z'),{base:sage,shade:deep,light:pale,lw:3.6,nick:12});k.cross(0,22,38)},a+Math.PI/2)}
  k.halo(cx,330,352,{rays:44});
  // Shoulders like a church roof, in red vestments.
  const body=k.shape('M'+(cx-560)+' 760C'+(cx-520)+' 520 '+(cx-330)+' 470 '+(cx-150)+' 440H'+(cx+150)+'C'+(cx+330)+' 470 '+(cx+520)+' 520 '+(cx+560)+' 760Z');
  k.carve(body,{base:red,shade:wine,light:blaze,tone:(u,v)=>Math.abs(Math.sin(u*17))*.8-.18+v*.2,angle:1.6,gap:7,w:4,lw:5});
  k.within(body,()=>{for(let r=0;r<5;r++)for(let i=0;i<24;i++){const x=cx-540+i*47+(r%2?23:0),y=505+r*44+Math.abs(x-cx)*.13;const f=k.shape('M'+(x-23)+' '+(y-26)+'Q'+(x-20)+' '+(y+14)+' '+x+' '+(y+22)+'Q'+(x+20)+' '+(y+14)+' '+(x+23)+' '+(y-26)+'Z');k.carve(f,{base:r%2?wine:red,shade:wine,light:blaze,tone:'down',gap:5,lw:2.6});k.stroke([[x,y-16],[x,y+13]],gold,1.8)}});
  for(const u of [-1,1]){k.band(k.curve([[cx+u*96,452],[cx+u*150,560],[cx+u*132,770]],12),44,{motif:'rose',ground:deep,mark:shine})}
  // Skull.
  const face=()=>{
   const hood=k.shape('M'+cx+' 96C'+(cx-190)+' 110 '+(cx-206)+' 330 '+(cx-150)+' 480Q'+cx+' 560 '+(cx+150)+' 480C'+(cx+206)+' 330 '+(cx+190)+' 110 '+cx+' 96Z');
   k.carve(hood,{base:wine,shade:ink,light:red,tone:'ball',angle:1.2,gap:7,w:4,lw:5});k.within(hood,()=>k.line(hood,leaf,14));k.line(hood,ink,5);
   k.skull(cx,316,232,{eye:'#8fe6c6'});
   // Beard of worn silver threads.
   for(let i=-9;i<=9;i++){const x=cx+i*9,l=k.curve([[x,480],[x+i*1.5,535],[x+Math.sin(i)*9,590-Math.abs(i)*7]],8);k.cut(l,9,ink);k.cut(l,5.6,i%3?ivory:bone)}
  };
  face();
  // The mitre.
  const m=k.shape('M'+(cx-132)+' 236C'+(cx-150)+' 120 '+(cx-96)+' 40 '+cx+' -30C'+(cx+96)+' 40 '+(cx+150)+' 120 '+(cx+132)+' 236Q'+cx+' 186 '+(cx-132)+' 236Z');
  k.carve(m,{base:ivory,shade:bone,tone:'right',angle:1.4,gap:7,lw:5,nick:60});
  k.within(m,()=>{k.band([[cx,-30],[cx,215]],40,{motif:'gem',ground:red});for(const u of [-1,1])for(let i=0;i<4;i++)k.rosette(cx+u*(56+i*7),74+i*38,15,gold,bole)});k.line(m,ink,5);
  k.band(k.curve([[cx-134,226],[cx-70,196],[cx,186],[cx+70,196],[cx+134,226]],12),36,{motif:'rose',ground:red,mark:shine});
  k.cross(cx,0,1);
  // Grave hands holding the front step.
  k.sea(690,{rows:6,amp:15,y1:H});
  k.wall(cx-610,742,1290,52,{course:24,long:80,base:sage,shade:teal});k.wall(cx-700,794,1390,48,{course:22,long:90,base:sage,shade:deep});k.stroke([[cx-612,742],[cx+680,742]],leaf,4);
  for(const u of [-1,1]){
   const hx=cx+u*330,sl=k.shape([[hx+u*170,560],[hx+u*30,612],[hx-u*32,650],[hx+u*30,716],[hx+u*96,700],[hx+u*250,650]]);
   k.carve(sl,{base:red,shade:wine,light:blaze,tone:'down',gap:6,lw:5});k.band([[hx-u*34,646],[hx+u*36,722]],26,{motif:'bead',ground:deep,step:17});
   for(let f=0;f<5;f++){
    const bx=hx-u*(30-f*22),by=664+f*11,tx=hx-u*(138-f*50),l=k.curve([[bx,by],[(bx+tx)/2-u*16,by-14-(2-Math.abs(f-2))*9],[tx,728],[tx-u*3,772]],9);
    k.cut(l,t=>30-t*12,ink);k.cut(l,t=>22-t*11,ivory);k.cut(l.map(([a,b])=>[a+4,b+3]),t=>7-t*4,bole);
    for(const q of [9,18])k.carve(k.disc(l[q][0],l[q][1],13,11),{base:ivory,shade:bole,tone:'ball',lw:3.6,gap:4});
    k.carve(k.shape([[tx-9,764],[tx+9,764],[tx-u*4,800]]),{base:gold,shade:bole,lw:3.4,gap:4});
   }
  }
  for(const u of [-1,1])for(let i=0;i<3;i++)k.candle(cx+u*(470+i*46),742-(i%2)*2,20,70+((i*37)%50),{cold:true,wax:ivory});
  k.quiet({y:640,x:860});
  k.glint(cx,850,930,260);
  k.company(690,846,92,{wind:.8});
 },
 // A bell that listens, let down into a well of black water.
 cistern(){
  k.sky({stars:26});
  k.dim([200,400,600,800,1000,1200,1400,1600,1800],250,640,{w:24});
  k.arcade([60,430],300,700,{w:54});k.arcade([1290,1660],300,700,{w:54});
  k.halo(860,300,268);
  k.sea(585,{rows:9,amp:17,curl:.9});
  // Well kerb.
  k.fill(k.disc(860,690,356,92),ink);
  k.band(k.ring(860,690,336,82,0,Math.PI*2,90),46,{ground:red,motif:'rose',mark:shine,step:34});
  k.fill(k.disc(860,694,300,60),'#031416');for(let i=0;i<6;i++)k.stroke(k.ring(860,694,280-i*44,54-i*9),i%2?teal:gold,2.4);
  k.chain([[860,-20],[860,140]],34);
  const bell=k.shape('M860 150C800 152 780 190 776 250C770 380 740 470 684 560Q860 616 1036 560C980 470 950 380 944 250C940 190 920 152 860 150Z');
  k.carve(bell,{base:'#6d5a1d',shade:ink,light:gold,tone:'round',angle:1.5,gap:6,w:4,lw:6,nick:90});
  k.band(k.curve([[776,262],[860,282],[944,262]],14),30,{ground:deep,motif:'gem',mark:shine});
  k.band(k.curve([[722,498],[860,534],[998,498]],14),36,{ground:deep,motif:'rose',mark:shine});
  k.band(k.curve([[686,556],[860,606],[1034,556]],14),24,{ground:red,motif:'bead',step:19});
  // A great ear cast in the bronze.
  k.at(860,392,1.05,()=>{
   const e=k.shape('M6 -84C-44 -92 -66 -48 -56 -4C-50 24 -34 34 -32 60C-30 88 6 94 22 70C32 54 28 40 40 22C62 -8 62 -76 6 -84Z');
   k.carve(e,{base:k.ivory,shade:bole,tone:'ball',angle:1,gap:6,lw:5,nick:16});
   for(const [l,w] of [[[[-34,14],[-42,-30],[-14,-64],[22,-56],[34,-22],[18,14]],9],[[[-18,22],[-20,-14],[2,-34],[14,-12],[0,16],[4,44]],7]]){k.cut(k.curve(l,9),w,bole);k.cut(k.curve(l,9),w*.45,ink)}
   k.fill(k.shape('M-14 18Q-20 -6 -2 -14Q6 0 -4 28Z'),ink);
  });
  // The clapper just touches the surface.
  k.stroke([[860,600],[860,650]],ink,16);k.stroke([[860,600],[860,650]],gold,9);k.gilt(k.disc(860,660,26));k.ripples(860,690,60,{n:5});
  for(const [x,y,n] of [[1180,700,4],[1480,790,5]]){k.gilt(k.shape([[x-64,y],[x+64,y],[x+40,y+34],[x-40,y+34]]));k.candles(x,y,n,{w:15,h:72})}
  k.glint(1480,830,930,200);k.glint(1190,740,860,120);
  k.quiet({y:650,x:800});
  k.wall(1130,882,330,34,{base:sage,shade:deep,course:18,long:60});k.stroke([[1130,882],[1460,882]],leaf,3.4);k.company(1290,880,118,{wind:.7,lamp:true});
 },
 // Shelves of the patient dead, and the ploughman's horned skull among them.
 ossuary(){
  k.sky({stars:6});
  const back=k.box(0,0,W,800);k.wall(-10,-10,W+20,800,{base:sage,shade:deep,course:34,long:80});k.hatch(back,{angle:.6,gap:9,w:6,tone:(u,v)=>.55+Math.abs(u-.62)*.7,color:deep});
  const cell=(x,y,r)=>{
   const s=k.shape([[x-r,y+r*.95],...k.ring(x,y,r,r,Math.PI,Math.PI*2,24),[x+r,y+r*.95]]);k.fill(s,ink);
   k.within(s,()=>{for(const [a,b,q] of [[-.44,.1,.9],[.44,.1,.9],[0,-.3,.9],[-.55,.62,.98],[.55,.62,.98],[0,.56,1.05]])k.skull(x+a*r,y+b*r,r*q*.62,{jaw:false,tilt:k.vary(-.16,.16)})});
   k.band([[x-r,y+r],...k.ring(x,y,r*1.04,r*1.04,Math.PI,Math.PI*2,30),[x+r,y+r]],20,{motif:'bead',step:22,ground:red});
   const l=k.box(x-r*1.24,y+r*.94,r*2.48,20);k.carve(l,{base:ivory,shade:bone,nick:8});
  };
  for(const y of [90,310,530])for(const x of [110,330,550])cell(x,y,82);
  for(const y of [90,310,530])for(const x of [1560,1790])cell(x,y,82);
  const cx=1070;
  // His own niche, gold behind him.
  const n=k.shape([[cx-330,800],...k.ring(cx,330,330,330,Math.PI,Math.PI*2,50),[cx+330,800]]);k.fill(n,petrol);
  k.within(n,()=>{k.halo(cx,330,262,{rays:30})});
  k.voussoirs(cx,330,374,40,{alt:red});k.band([[cx-350,800],...k.ring(cx,330,350,350,Math.PI,Math.PI*2,60),[cx+350,800]],48,{motif:'vine'});
  // Horns first, then the skull and its hanging bells.
  k.mirrored(cx,()=>{
   const h=k.curve([[cx+70,262],[cx+190,276],[cx+282,190],[cx+262,60],[cx+226,14]],14);
   k.cut(h,t=>86*(1-t*.86)+8,ink);k.cut(h,t=>86*(1-t*.86),ivory);k.cut(h.map(([a,b])=>[a+8,b+10]),t=>34*(1-t*.8),bone);
   for(let i=5;i<h.length-5;i+=4){const [a,b]=h[i],[c,d]=h[i+1],m=Math.atan2(d-b,c-a)+1.57,r=43*(1-i/h.length*.86);k.cut([[a-Math.cos(m)*r,b-Math.sin(m)*r],[a+Math.cos(m+.3)*4,b+Math.sin(m+.3)*4],[a+Math.cos(m)*r,b+Math.sin(m)*r]],4,bole)}
   k.band([[cx+126,236],[cx+134,318]],24,{motif:'bead',ground:red,step:16});
   k.chain([[cx+236,262],[cx+236,392]],17);k.at(cx+236,392,1,()=>{k.gilt(k.shape('M-10 0C-26 14 -20 44 -36 64H36C20 44 26 14 10 0Z'),{gap:4});k.gilt(k.disc(0,72,9))});
  });
  k.skull(cx,350,250,{eye:'#8fe6c6'});
  k.stroke(k.ring(cx,176,92,22),ink,17);k.stroke(k.ring(cx,176,92,22),gold,11);k.stroke(k.ring(cx,174,92,22),shine,3);
  for(let i=-2;i<=2;i++)k.skull(cx+i*124,712+Math.abs(i)*3,104,{tilt:i*.05});
  k.carve(k.box(cx-392,764,784,34),{base:ivory,shade:bone,nick:60,lw:4});k.band([[cx-392,806],[cx+392,806]],26,{motif:'gem'});
  k.calm(812);
  for(const [x,y,c] of [[cx-430,806,6],[cx+440,806,6]]){k.gilt(k.shape([[x-76,y-30],[x+76,y-30],[x+44,y+14],[x-44,y+14]]));k.candles(x,y-30,c,{w:17,h:90})}
  for(const x of [cx-430,cx,cx+440])k.glint(x,826,935,190);
  k.quiet({y:610,x:900});
 },
 // A priest's cope still standing at its prayers, with nobody inside.
 vestry(){
  k.sky({stars:30});
  k.dim([-90,110,310,510,710,910,1110,1310,1510,1710],280,700,{w:26});
  k.arcade([90,520],330,770,{w:56});k.arcade([1430,1860],330,770,{w:56});
  const cx=980;k.halo(cx,238,236,{rays:36});
  // The empty hood, then the open cope.
  const cope=k.shape('M'+(cx-60)+' 262C'+(cx-190)+' 280 '+(cx-250)+' 420 '+(cx-300)+' 560C'+(cx-340)+' 680 '+(cx-390)+' 740 '+(cx-420)+' 800H'+(cx+420)+'C'+(cx+390)+' 740 '+(cx+340)+' 680 '+(cx+300)+' 560C'+(cx+250)+' 420 '+(cx+190)+' 280 '+(cx+60)+' 262Z');
  k.carve(cope,{base:red,shade:wine,light:blaze,tone:(u,v)=>Math.abs(Math.sin(u*14+v))*.95-.25,angle:1.75,gap:7,w:5,lw:6});
  k.within(cope,()=>{
   for(let r=0;r<6;r++)for(let i=-5;i<=5;i++){const x=cx+i*(52+r*17)+(r%2?26:0),y=350+r*84;k.rosette(x,y,22,leaf,wine,8);k.cross(x+36,y+52,18,gold)}
   for(const u of [-1,1])for(const a of [150,240,330])k.cut(k.curve([[cx+u*90,300],[cx+u*a*.8,520],[cx+u*a*1.15,800]],14),9,wine);
   k.fill(k.shape([[cx-34,250],[cx+34,250],[cx+98,810],[cx-98,810]]),ink);
   k.hatch(k.shape([[cx-34,250],[cx+34,250],[cx+98,810],[cx-98,810]]),{angle:1.57,gap:13,w:4,tone:()=>.42,color:deep});
  });
  k.line(cope,ink,6);
  for(const u of [-1,1])k.band(k.curve([[cx+u*44,268],[cx+u*62,520],[cx+u*112,800]],14),46,{motif:'rose',ground:deep,mark:shine});
  k.band(k.curve([[cx-420,788],[cx-250,808],[cx-110,800]],12),38,{motif:'vine',ground:deep});k.band(k.curve([[cx+110,800],[cx+250,808],[cx+420,788]],12),38,{motif:'vine',ground:deep});
  const hood=k.shape('M'+cx+' 82C'+(cx-104)+' 92 '+(cx-116)+' 210 '+(cx-92)+' 290Q'+cx+' 330 '+(cx+92)+' 290C'+(cx+116)+' 210 '+(cx+104)+' 92 '+cx+' 82Z');
  k.carve(hood,{base:red,shade:wine,light:blaze,tone:'ball',angle:1.3,gap:6,w:4,lw:6});
  const gap=k.shape('M'+cx+' 126C'+(cx-66)+' 132 '+(cx-72)+' 210 '+(cx-58)+' 268Q'+cx+' 296 '+(cx+58)+' 268C'+(cx+72)+' 210 '+(cx+66)+' 132 '+cx+' 126Z');
  k.fill(gap,ink);k.line(gap,ink,22);k.line(gap,gold,14);k.line(gap,shine,3);k.fill(gap,ink);k.star(cx,206,30,'#b9f2dd');
  // A pectoral icon hangs where the heart would be.
  k.chain(k.curve([[cx-52,300],[cx-34,400],[cx,440],[cx+34,400],[cx+52,300]],10),13);k.gilt(k.disc(cx,480,44));k.line(k.disc(cx,480,36),red,5);k.cross(cx,508,56,shine);
  // A row of braziers, the nearest unlit, and censers on their chains.
  k.sea(770,{rows:5,amp:9});
  k.wall(cx-520,798,1240,40,{base:sage,shade:deep,course:20,long:70});k.stroke([[cx-520,798],[cx+720,798]],leaf,4);
  for(const [x,lit] of [[cx-474,true],[cx+470,true],[cx+640,true]])k.brazier(x,800,1.02,{lit,h:130});
  k.censer(610,240,1.25);k.censer(1332,190,1.25);
  k.smoke([[1332,160],[1310,110],[1352,60],[1320,-10]],22,{strands:3});
  k.quiet({y:640,x:900});for(const x of [cx-474,cx+470,cx+640])k.glint(x,852,935,140);
  k.company(cx+140,846,104,{wind:.6});
 },
 // The stair that nobody lit, going down past the water.
 stair(){
  k.sky({stars:40});k.dim([-60,150,360,570,780,990,1200,1410,1620,1830],210,560,{w:24,light:false});
  k.arcade([860,1210,1560,1910],230,540,{w:46});
  k.sea(540,{rows:10,amp:16,curl:.7});
  // The steps turn toward us as they drop from the upper right.
  for(let i=0;i<13;i++){
   const t=i/12,x=k.mix(1500,560,t**.9),y=k.mix(384,812,t),w=k.mix(330,640,t),h=k.mix(26,52,t);
   const top=k.shape([[x,y],[x+w,y-h*.35],[x+w+h*.8,y+h*.35],[x-h*.7,y+h*.8]]),face=k.shape([[x-h*.7,y+h*.8],[x+w+h*.8,y+h*.35],[x+w+h*.8,y+h*1.5],[x-h*.7,y+h*2]]);
   k.carve(face,{base:i>10?teal:sage,shade:deep,tone:()=>.35+t*.3,angle:1.4,gap:7,w:4,lw:4});k.stones(face,{course:h*1.2,long:90,c:ink,w:2});
   k.carve(top,{base:i>10?sage:ivory,shade:bone,tone:u=>.8-u,angle:.1,gap:6,lw:3.6,nick:26});k.stroke([[x-h*.7,y+h*.8],[x+w+h*.8,y+h*.35]],leaf,3.4);
  }
  // A landing, and the hound that keeps it: candles down its back.
  const land=k.shape([[690,752],[1380,730],[1430,792],[640,816]]);k.carve(k.shape([[640,816],[1430,792],[1430,846],[640,872]]),{base:teal,shade:deep,angle:1.4,gap:8,w:4,lw:4});k.carve(land,{base:sage,shade:teal,light:pale,angle:.05,gap:7,tone:'down',lw:4,nick:40});k.stroke([[640,816],[1430,792]],leaf,4);
  k.at(1010,640,1.5,()=>{
   const leg=(l,w,c)=>{const p=k.curve(l,8);k.cut(p,t=>w*(1-t*.5)+6,ink);k.cut(p,t=>w*(1-t*.5),c);const [x,y]=l.at(-1);k.carve(k.shape('M'+(x-9)+' '+(y+4)+'Q'+(x-4)+' '+(y-10)+' '+(x+8)+' '+(y-6)+'L'+(x+20)+' '+(y+4)+'Z'),{base:c,shade:bole,lw:3,gap:4})};
   leg([[-96,4],[-124,40],[-104,66],[-112,96]],34,bone);leg([[74,0],[96,44],[88,96]],24,bone);
   const b=k.shape('M-126 10C-138 -34 -104 -62 -60 -58C-14 -54 24 -76 60 -84C84 -96 92 -120 112 -128C108 -104 104 -60 98 -30C92 6 70 30 40 24C6 14 -30 -6 -62 8C-80 34 -118 38 -126 10Z');
   k.carve(b,{base:ivory,shade:bole,tone:(u,v)=>v*1.05-.25,angle:1.1,gap:5.4,w:3.4,lw:5,nick:30});
   for(let i=0;i<7;i++)k.cut(k.curve([[-26+i*15,-58-i*3],[-16+i*15,-24-i*2],[-24+i*15,2+i*3]],7),4.4,bole);
   leg([[-104,8],[-140,42],[-128,64],[-142,94]],38,ivory);leg([[62,4],[70,48],[60,98]],27,ivory);
   k.cut(k.curve([[-118,-12],[-162,-30],[-186,-74],[-168,-110]],10),t=>17-t*12,ink);k.cut(k.curve([[-118,-12],[-162,-30],[-186,-74],[-168,-110]],10),t=>10-t*8,ivory);
   for(let i=0;i<7;i++)k.candle(-102+i*25,-50-[2,6,6,6,10,18,26][i],11,[30,42,34,50,38,46,34][i]);
   // Head low, jaws open.
   k.carve(k.shape('M104 -112L86 -160Q116 -150 126 -122Z'),{base:bone,shade:bole,lw:4,gap:4});
   k.carve(k.shape('M116 -74Q150 -58 190 -46Q176 -34 144 -40Q114 -46 104 -66Z'),{base:ivory,shade:bole,lw:4.4,gap:5});
   const h=k.shape('M92 -92C96 -122 122 -134 146 -118C160 -108 190 -98 206 -84Q208 -70 194 -70Q160 -72 136 -64Q110 -58 92 -92Z');k.carve(h,{base:ivory,shade:bole,tone:'down',angle:.5,gap:5,w:3,lw:5,nick:9});
   k.fill(k.shape('M130 -64Q164 -72 194 -69L180 -52Q150 -56 126 -60Z'),wine);for(let i=0;i<6;i++){k.fill(k.shape([[138+i*10,-68],[145+i*10,-69],[142+i*10,-57]]),'#fff3cf');k.fill(k.shape([[136+i*8,-52],[142+i*8,-50],[140+i*8,-60]]),'#fff3cf')}
   k.carve(k.shape('M118 -118L120 -168Q142 -144 144 -118Z'),{base:ivory,shade:bole,lw:4,gap:4});
   k.fill(k.shape('M140 -100Q152 -110 166 -98Q152 -92 140 -100Z'),ink);k.fill(k.disc(154,-100,4.4),blaze);k.fill(k.disc(204,-82,6,5),ink);
   k.band(k.curve([[74,-92],[94,-66],[104,-40]],7),15,{motif:'bead',ground:red,step:11});
  });
  k.company(1540,376,116,{wind:.8,lamp:true});
  k.chain([[1385,-10],[1385,186]],18);k.lantern(1385,200,1.7);
  k.quiet({y:600,x:860});k.glint(1010,872,935,280);
 },
 // The nave, with a drowned organ and one boat between the columns.
 nave(){
  k.sky({stars:22});const cx=1010;
  k.dim([410,610,810,1010,1210,1410,1610],220,600,{w:22});
  k.halo(cx,268,226,{rays:32});
  // Organ pipes under the halo.
  for(let i=-7;i<=7;i++){const h=430-Math.abs(i)**1.35*20,x=cx+i*36,s=k.shape('M'+(x-15)+' 640V'+(640-h)+'Q'+x+' '+(620-h)+' '+(x+15)+' '+(640-h)+'V640Z');k.gilt(s,{tone:'round',angle:1.57,gap:4});k.fill(k.shape([[x-9,560],[x+9,560],[x+5,532],[x-5,532]]),ink);k.stroke([[x-15,664-h],[x+15,664-h]],ink,3)}
  k.band([[cx-290,470],[cx-150,424],[cx,404],[cx+150,424],[cx+290,470]],32,{motif:'vine'});k.band([[cx-290,612],[cx+290,612]],38,{motif:'rose',ground:deep,mark:shine});
  // Columns shrinking toward the altar.
  for(const [d,w,t,b] of [[400,40,318,640]]){for(const x of [cx-d,cx+d])k.column(x,t,b,w,{shaft:d===400?red:ivory,wet:true})}
  k.sea(620,{rows:9,amp:16,curl:.8});k.glint(cx,634,930,330,{n:60});
  for(const [x,b,w] of [[230,780,78],[1660,820,92]]){k.arch(x-360,x,204,{w:60});k.arch(x,x+360,204,{w:60});k.column(x,300,b,w,{shaft:red,wet:true});k.ripples(x,b,w*.9)}
  // The boat.
  k.at(1070,800,1.25,()=>{k.company(0,-4,96,{wind:.9,lamp:true});const s=k.shape('M-170 -34Q-150 26 -90 32H96Q150 26 184 -46Q150 -14 110 -10H-104Q-146 -12 -170 -34Z');k.carve(s,{base:k.bole,shade:umber,light:gold,tone:'down',angle:.05,gap:6,w:3.4,lw:5});k.stroke(k.curve([[-168,-32],[-104,-9],[110,-9],[182,-44]],10),leaf,4);k.ripples(0,34,150,{n:3})});
  k.quiet({y:650,x:760});
 },
 // Kings asleep in stone. One lid has moved.
 tombs(){
  k.sky({stars:20});k.dim([-60,160,380,600,820,1040,1260,1480,1700],250,560,{w:26});
  k.arcade([20,440,860,1280,1700],270,560,{w:50});
  k.halo(1070,290,196,{core:true,rays:28});
  k.calm(540);
  const tomb=(x,y,s,open)=>k.at(x,y,s,()=>{
   const f=k.box(-230,-70,460,130);k.carve(f,{base:sage,shade:deep,tone:'right',angle:1.4,gap:8,w:4,lw:5,nick:40});
   for(let i=-2;i<=2;i++){k.opening(i*84,46,50,92,{light:false,frame:4});k.rosette(i*84,-2,17,gold,bole);k.cross(i*84,44,28,gold)}
   k.band([[-240,-76],[240,-76]],28,{motif:'vine'});k.carve(k.box(-250,58,500,24),{base:ivory,shade:bone,nick:24,lw:4});
   const lid=()=>{k.carve(k.shape([[-246,-92],[246,-92],[214,-128],[-214,-128]]),{base:ivory,shade:bone,tone:'right',angle:.2,gap:6,lw:4.6,nick:40});
    // The sleeping king, crowned, hands folded.
    const b=k.shape('M-120 -128C-110 -172 -60 -186 20 -180C110 -174 170 -168 200 -150L204 -128Z');k.carve(b,{base:ivory,shade:bone,tone:u=>Math.abs(Math.sin(u*12))*.8-.2,angle:.2,gap:6,w:3,lw:4});for(let i=0;i<5;i++)k.cut(k.curve([[-60+i*50,-178],[-40+i*50,-154],[-56+i*52,-130]],6),4,bole);
    k.carve(k.disc(-148,-150,30,25),{base:ivory,shade:bone,tone:'down',lw:4,gap:5});k.at(-176,-150,1,()=>k.crown(0,0,52,{h:40}),-1.5);k.cut(k.curve([[-158,-160],[-150,-158],[-142,-161]],5),3,ink);k.cut(k.curve([[-126,-138],[-108,-128],[-96,-134]],5),13,bone);
    k.stroke([[-60,-172],[60,-174]],ink,9);k.stroke([[-60,-172],[60,-174]],leaf,5);k.stroke([[-34,-184],[-34,-160]],leaf,5)};
   if(open){k.fill(k.box(-214,-128,428,40),ink);k.at(56,-16,1,lid,.12);
    // A crawling hand comes over the edge.
    const l=[[-176,-96],[-190,-140],[-172,-180],[-140,-196]];for(let f=0;f<5;f++){const p=k.curve([[-160+f*14,-118],[-186+f*26,-156-(f%4?16:0)],[-196+f*32,-108-(f===0?20:0)],[-200+f*33,-84]],8);k.cut(p,t=>17-t*7,ink);k.cut(p,t=>11-t*5,ivory);for(const q of [8,16])k.carve(k.disc(...p[q],7,6),{base:ivory,shade:bole,lw:2.6,gap:3})}}
   else lid();
  });
  tomb(520,610,.62);tomb(1560,610,.62);tomb(1130,740,1.16,true);
  for(const [x,y,n,c] of [[800,690,5,true],[1480,770,6,true],[330,630,3,true]]){k.gilt(k.shape([[x-60,y],[x+60,y],[x+36,y+28],[x-36,y+28]]));k.candles(x,y,n,{w:15,h:76,cold:c,wax:ivory})}
  k.quiet({y:650,x:900});for(const x of [800,1130,1480])k.glint(x,850,935,170);
  k.wall(1230,898,340,34,{base:sage,shade:deep,course:18,long:60});k.stroke([[1230,898],[1570,898]],leaf,3.4);k.company(1390,896,124,{wind:.7});
 },
 // Where the ferry ties up under the river.
 landing(){
  k.sky({stars:46});k.cloud(60,96,520,{h:80});k.cloud(1240,72,420,{h:64,dir:1});
  k.halo(1060,330,250);
  k.dim([620,800,980,1160,1340,1520,1700],330,600,{w:24});
  k.arcade([1000,1330,1660,1990],330,640,{w:54});
  k.sea(560,{rows:11,amp:19,curl:1});k.glint(1060,570,800,240);
  // The ferry, its ferryman robed in rope.
  k.at(700,650,1.5,()=>{
   k.person(40,-2,150,{cloak:sage,dark:deep,light:pale,hood:true,arm:'staff',wind:.3});for(let i=0;i<5;i++)k.stroke(k.ring(39,-108+i*17,27+i*2,7,0,3.14,14),bone,4.6);
   const s=k.shape('M-190 -66C-176 6 -130 30 -80 34H96C150 28 186 -10 204 -92C176 -34 140 -14 100 -12H-90C-140 -14 -168 -34 -190 -66Z');k.carve(s,{base:red,shade:wine,light:blaze,tone:'down',angle:.05,gap:6,w:3.4,lw:5.4});k.band(k.curve([[-172,-34],[-92,-6],[100,-6],[186,-50]],12),16,{motif:'bead',step:14,ground:deep});
   const p=k.curve([[204,-92],[214,-128],[196,-146],[182,-128],[194,-116]],8);k.cut(p,t=>15-t*8,ink);k.cut(p,t=>9-t*5,leaf);k.lantern(-168,-112,.8);k.stroke([[-168,-56],[-168,-116]],gold,4);k.ripples(0,36,170,{n:4});
  });
  // The mooring stage with its lamps and a bell post.
  for(let i=0;i<7;i++){const x=960+i*120;k.stroke([[x,700],[x+6,930]],ink,30);k.stroke([[x,700],[x+6,930]],umber,21);k.stroke([[x-5,700],[x+1,930]],bole,5)}
  const deck=k.shape([[860,690],[1700,650],[1700,762],[900,800]]);k.carve(deck,{base:bole,shade:umber,light:gold,tone:(u,v,x)=>Math.sin(x/9)*.5,angle:1.4,gap:8,w:4,lw:5});for(let i=0;i<15;i++)k.stroke([[880+i*58,690-i*2.8],[912+i*58,800-i*2.6]],ink,4);k.stroke([[860,690],[1700,650]],leaf,4);
  k.stroke([[1300,680],[1300,330]],ink,28);k.stroke([[1300,680],[1300,330]],bole,19);k.stroke([[1294,680],[1294,330]],gold,4);k.stroke([[1300,350],[1470,350]],ink,24);k.stroke([[1300,350],[1470,350]],bole,16);k.stroke([[1312,440],[1400,352]],ink,16);k.stroke([[1312,440],[1400,352]],bole,9);
  k.chain([[1440,352],[1440,440]],18);k.lantern(1440,452,1.9);
  k.cut(k.curve([[890,560],[1000,664],[1110,680]],10),10,ink);k.cut(k.curve([[890,560],[1000,664],[1110,680]],10),5,bone);
  k.company(1140,722,136,{wind:.9});
  k.quiet({y:690,x:860});
 }
};
