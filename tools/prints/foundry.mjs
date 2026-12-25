// The Ember Foundry: iron, soot and running metal.
import * as k from './kit.mjs';
const {W,H,ink,petrol,deep,teal,jade,sage,pale,gold,leaf,shine,bole,umber,red,blaze,wine,ivory,bone,iron}=k;
const hush={base:'#091214',low:'#10201f',high:'#182c29'};
const soot='#120b0a',ember='#4a140b';

function works({stars=0,halls=true,y=300,base=640}={}){
 k.sky({top:soot,low:'#38110a',tint:'#5a170c',stars,dust:260});
 if(halls)k.dim([-70,150,370,590,810,1030,1250,1470,1690],y,base,{w:30,back:'#1d0c09',color:'#2a2420',cap:'#4d4436',shade:ink,glass:'#d8521a'});
}
// Iron plates underfoot, with metal running in the seams.
function floor(y,{hot=.4}={}){
 const s=k.box(-10,y,W+20,H-y+10);k.fill(s,'#161a18');k.hatch(s,{angle:.02,gap:9,w:4,tone:(u,v)=>.5-v*.2,color:ink});
 for(let r=0,v=y;v<H;r++){const h=22+r*13;k.stroke([[-10,v],[W+10,v]],ink,6);k.stroke([[-10,v+3],[W+10,v+3]],r%2?bole:gold,1.8);for(let x=(r%2)*90-40;x<W;x+=180+r*22){k.stroke([[x,v],[x-(836-x)*.05,v+h]],ink,5);k.bead(x+12,v+11,2.6);k.bead(x+150,v+11,2.6)}v+=h}
 k.nicks(s,240,bole,11,.1);if(hot)k.nicks(s,200*hot,blaze,13,.1);
}
function melt(pts,w){const p=k.curve(pts,14),f=t=>w*(.9+.25*Math.sin(t*19));k.cut(p,t=>f(t)+13,ink);k.cut(p,t=>f(t)+5,wine);k.cut(p,f,blaze);k.cut(p,t=>f(t)*.62,'#f79a26');k.cut(p.map(([x,y])=>[x-w*.08,y]),t=>f(t)*.28,shine)}
function stack(x,y,w,h,{smoke=true,hot=true}={}){
 const s=k.shape([[x-w*.5,y],[x-w*.4,y-h],[x+w*.4,y-h],[x+w*.5,y]]);
 k.carve(s,{base:red,shade:wine,light:blaze,tone:'round',angle:1.57,gap:7,w:4,lw:5});k.stones(s,{course:22,long:38,c:ink,w:2.2});k.stones(s,{course:22,long:38,c:leaf,w:1,gaps:.7});
 for(const t of [.02,.36,.7])k.band([[x-w*(.5-t*.1),y-h*t-8],[x+w*(.5-t*.1),y-h*t-8]],18,{motif:'bead',ground:iron,step:16});
 k.plate(k.box(x-w*.52,y-h-34,w*1.04,38));k.band([[x-w*.52,y-h-16],[x+w*.52,y-h-16]],16,{motif:'gem',ground:wine});
 k.fill(k.disc(x,y-h-34,w*.5,w*.12),ink);if(hot){k.fill(k.disc(x,y-h-34,w*.44,w*.09),blaze);k.fill(k.disc(x,y-h-34,w*.3,w*.05),leaf)}
}
export const plates={
 // The furnace lion.
 cindermane(){
  works({stars:0,y:270,base:680});const cx=1050,cy=372;
  k.halo(cx,cy-20,356,{rim:blaze,rays:0});
  k.blazeRing(cx,cy,170,330,30,{a:2.5,b:6.92});k.blazeRing(cx,cy,140,230,26,{a:2.3,b:7.1});
  // Ribbed iron shoulders over a lit furnace.
  const body=k.shape('M'+(cx-520)+' 830C'+(cx-520)+' 640 '+(cx-380)+' 520 '+(cx-190)+' 520H'+(cx+190)+'C'+(cx+380)+' 520 '+(cx+520)+' 640 '+(cx+520)+' 830Z');k.plate(body,{lw:6});
  k.mirrored(cx,()=>{for(let i=0;i<4;i++){const b=k.curve([[cx+170+i*74,560+i*8],[cx+262+i*70,612+i*18],[cx+300+i*66,740],[cx+290+i*70,830]],12);k.cut(b,()=>22,ink);k.cut(b,()=>14,gold);k.cut(b.map(([x,y])=>[x-3,y]),()=>4,shine)}});
  const grate=k.shape('M'+(cx-150)+' 830V680A150 120 0 0 1 '+(cx+150)+' 680V830Z');k.fill(grate,blaze);k.within(grate,()=>k.fire(cx,840,320,250,{n:9,wind:0}));for(let i=-3;i<=3;i++)k.beam([cx+i*44,570+Math.abs(i)**2*7],[cx+i*44,830],9,{c:'#39423e',d:iron,l:sage});k.line(grate,ink,24);k.line(grate,gold,15);k.line(grate,shine,3);
  // Horns.
  k.mirrored(cx,()=>{const h=k.curve([[cx+86,214],[cx+170,110],[cx+280,110],[cx+324,204],[cx+276,282],[cx+216,250],[cx+226,196]],12);k.cut(h,t=>80*(1-t*.86)+10,ink);k.cut(h,t=>80*(1-t*.86),'#2b2a25');k.cut(h.map(([x,y])=>[x-5,y-7]),t=>22*(1-t*.8),'#6a6350');for(let i=4;i<h.length-6;i+=4){const [a,b]=h[i],[c,d]=h[i+1],m=Math.atan2(d-b,c-a)+1.57,r=40*(1-i/h.length*.86);k.cut([[a-Math.cos(m)*r,b-Math.sin(m)*r],[a+Math.cos(m+.3)*4,b+Math.sin(m+.3)*4],[a+Math.cos(m)*r,b+Math.sin(m)*r]],5,i%8?ink:gold)}});
  // Ears and mask.
  k.mirrored(cx,()=>{k.carve(k.shape(k.curve([[cx+118,262],[cx+168,206],[cx+206,226],[cx+196,290],[cx+146,322]],8)),{base:gold,shade:bole,lw:5});k.carve(k.shape(k.curve([[cx+140,274],[cx+170,238],[cx+186,250],[cx+176,284],[cx+150,302]],8)),{base:wine,shade:ink,lw:3})});
  const face=k.sym(cx,[[cx,196],[cx+70,204],[cx+136,262],[cx+158,350],[cx+142,432],[cx+118,500],[cx+76,566],[cx,590]]);
  k.carve(face,{base:'#e2b455',shade:bole,light:ivory,tone:(u,v)=>Math.abs(u-.5)*1.5-.12+v*.18,angle:1.4,gap:6,w:3.6,lw:6,nick:60});
  // Mouth, open and lit from inside.
  const mouth=k.sym(cx,[[cx,478],[cx+44,470],[cx+82,450],[cx+92,494],[cx+66,552],[cx,570]]);k.fill(mouth,wine);k.within(mouth,()=>{k.fill(k.disc(cx,560,52,40),blaze);k.fill(k.disc(cx,566,34,26),leaf);k.hatch(mouth,{angle:1.57,gap:9,w:4,tone:(u,v)=>.7-v,color:ink})});k.line(mouth,ink,5);
  k.mirrored(cx,()=>{for(const [x,y,h,w] of [[cx+58,462,64,22],[cx+30,474,24,13],[cx+12,476,20,11]])k.carve(k.shape([[x-w/2,y],[x+w/2,y-3],[x-2,y+h]]),{base:'#fff0c8',shade:bone,lw:3.4,gap:4});for(const [x,y,h,w] of [[cx+48,556,44,19],[cx+20,570,20,12]])k.carve(k.shape([[x-w/2,y],[x+w/2,y-4],[x,y-h]]),{base:'#fff0c8',shade:bone,lw:3.4,gap:4})});
  // Muzzle and nose.
  k.mirrored(cx,()=>{const m=k.shape(k.curve([[cx-1,404],[cx+46,402],[cx+94,430],[cx+92,466],[cx+44,482],[cx-1,470]],9));k.carve(m,{base:ivory,shade:bole,tone:'down',angle:.4,gap:5,w:2.6,lw:4.6});for(const [a,b] of [[34,432],[52,428],[70,436],[40,450],[60,448],[78,452]])k.fill(k.disc(cx+a,b,2.6),ink);for(let i=0;i<4;i++)k.cut(k.curve([[cx+70,434+i*7],[cx+150,418+i*18],[cx+222,424+i*30]],8),t=>4*(1-t)+1,i%2?shine:ivory)});
  k.stroke([[cx,420],[cx,476]],ink,5);
  k.carve(k.sym(cx,[[cx,288],[cx+26,300],[cx+30,350],[cx+40,392],[cx,396]]),{base:'#eec069',shade:bole,light:ivory,tone:'right',angle:1.5,gap:5,lw:4.4});
  k.carve(k.sym(cx,[[cx,384],[cx+34,378],[cx+42,392],[cx+20,416],[cx,424]]),{base:umber,shade:ink,light:bole,tone:'down',lw:4,gap:4});
  k.mirrored(cx,()=>{const e=k.shape('M'+(cx+34)+' 352Q'+(cx+62)+' 312 '+(cx+118)+' 306Q'+(cx+110)+' 350 '+(cx+64)+' 360Q'+(cx+46)+' 362 '+(cx+34)+' 352Z');k.fill(e,ink);k.line(e,ink,6);k.within(e,()=>{k.fill(k.disc(cx+76,336,24),blaze);k.fill(k.disc(cx+76,336,15),leaf);k.fill(k.disc(cx+76,336,4,15),ink)});
   const b=k.shape('M'+(cx+22)+' 338Q'+(cx+60)+' 282 '+(cx+140)+' 278Q'+(cx+122)+' 302 '+(cx+74)+' 312Q'+(cx+44)+' 322 '+(cx+22)+' 338Z');k.carve(b,{base:ivory,shade:bole,tone:'down',lw:4.4,gap:5});for(let i=0;i<4;i++)k.cut(k.curve([[cx+8+i*10,280-i*3],[cx+12+i*13,250-i*4],[cx+8+i*17,226]],6),4,bole)});
  k.crown(cx,214,104,{h:58});
  // Beard of flame.
  for(const [x,h] of [[-44,80],[44,84],[0,104]])k.at(cx+x,560,1,()=>k.tongue(0,0,h,40),Math.PI);
  // Paws on the step.
  floor(806);
  k.mirrored(cx,()=>{const x=cx+356;const p=k.shape('M'+(x-104)+' 848C'+(x-128)+' 780 '+(x-96)+' 706 '+x+' 700C'+(x+96)+' 706 '+(x+128)+' 780 '+(x+104)+' 848Z');k.blazeRing(x,740,60,130,9,{a:3.3,b:6.1});k.plate(p,{lw:6});for(let i=-1;i<=2;i++){const t=x-26+i*52-26;k.plate(k.shape('M'+(t-26)+' 850C'+(t-34)+' 800 '+(t-20)+' 772 '+t+' 772C'+(t+20)+' 772 '+(t+34)+' 800 '+(t+26)+' 850Z'),{lw:4.6});k.carve(k.shape('M'+(t-12)+' 830Q'+t+' 818 '+(t+12)+' 830Q'+(t+7)+' 872 '+t+' 888Q'+(t-7)+' 872 '+(t-12)+' 830Z'),{base:ivory,shade:bone,lw:4,gap:4})}k.band([[x-100,742],[x+100,742]],24,{motif:'rose',ground:wine,mark:shine})});
  k.sparks(cx,300,1100,600,70);k.quiet({...hush,y:650,x:760});k.company(cx-2,926,112,{wind:.9});
 },
 // The golem of the bellows, breathing out.
 bellows(){
  works({y:280,base:690});const cx=1040;k.halo(cx,300,262,{rim:blaze,rays:34});floor(730);
  const cone=(x,y,u)=>k.at(x,y,1,()=>{
   const top=k.shape(k.curve([[0,-20],[80,-96],[210,-128],[300,-96],[326,-20]],9)),low=k.shape(k.curve([[0,20],[80,96],[210,128],[300,96],[326,20]],9));
   const skin=k.shape([[10,-14],[90,-86],[210,-116],[300,-84],[322,0],[300,84],[210,116],[90,86],[10,14]]);k.carve(skin,{base:umber,shade:ink,light:bole,tone:u=>Math.abs(Math.sin(u*22))*.9-.2,angle:1.57,gap:6,w:4,lw:5});
   for(let i=1;i<6;i++){const q=i/6;k.stroke(k.curve([[6,0],[90,-70+q*140],[210,-104+q*208],[312,-70+q*140]],8),i%2?gold:ink,i%2?2.6:6)}
   for(const [s,d] of [[top,-1],[low,1]]){k.carve(s,{base:red,shade:wine,light:blaze,tone:'right',angle:.4*d,gap:7,w:4,lw:5.4});k.within(s,()=>k.line(s,leaf,13));k.line(s,ink,5);k.rosette(206,d*68,30,leaf,wine,8);k.rosette(120,d*44,17,leaf,wine,6);k.rosette(276,d*58,15,leaf,wine,6)}
   k.gilt(k.shape([[8,-18],[-62,-10],[-62,10],[8,18]]));k.beam([322,0],[384,0],18);
  },u);
  // Legs of brick, then the body with a furnace door.
  const b=k.shape('M'+(cx-150)+' 440H'+(cx+150)+'L'+(cx+230)+' 770H'+(cx-230)+'Z');
  cone(cx+158,560,.16);k.g.save();k.g.translate(2*cx,0);k.g.scale(-1,1);cone(cx+158,560,.16);k.g.restore();
  k.carve(b,{base:iron,shade:ink,light:'#55625a',tone:'round',angle:1.5,gap:7,w:5,lw:6,nick:40});for(const u of [-1,1])for(const q of [.34,.72])k.stroke([[cx+u*150*q,440],[cx+u*230*q,770]],gold,4);
  k.band([[cx-156,448],[cx+156,448]],34,{motif:'rose',ground:wine,mark:shine});k.band([[cx-226,752],[cx+226,752]],36,{motif:'gem',ground:wine});
  const door=k.shape('M'+(cx-92)+' 734V620A92 92 0 0 1 '+(cx+92)+' 620V734Z');k.fill(door,blaze);k.within(door,()=>k.fire(cx,748,200,210,{n:8,wind:0}));k.line(door,ink,24);k.line(door,gold,15);k.line(door,shine,3);k.rivets([[cx-92,730],[cx-92,620],...k.ring(cx,620,92,92,Math.PI,Math.PI*2,20),[cx+92,730]],26,4.4);
  // Head like a chess rook.
  k.fire(cx,176,150,210,{n:7,wind:.05});
  const h=k.shape('M'+(cx-104)+' 440L'+(cx-92)+' 196H'+(cx+92)+'L'+(cx+104)+' 440Z');k.plate(h,{lw:6});
  for(let i=-2;i<=2;i++)k.carve(k.box(cx+i*48-17,130,34,40),{base:gold,shade:bole,lw:4});k.band([[cx-124,184],[cx+124,184]],36,{motif:'bead',ground:red,step:26});
  k.mirrored(cx,()=>{const l=k.curve([[cx+98,236],[cx+158,246],[cx+166,340],[cx+104,408]],10);k.cut(l,()=>30,ink);k.cut(l,()=>21,gold);k.cut(l.map(([x,y])=>[x-4,y-3]),()=>6,shine);
   const e=k.shape([[cx+22,300],[cx+72,276],[cx+78,308],[cx+34,320]]);k.fill(e,leaf);k.line(e,ink,6);k.fill(k.disc(cx+52,302,7),'#fff8d8');k.beam([cx+14,290],[cx+82,256],13,{c:gold,d:bole,l:shine})});
  const m=k.box(cx-66,346,132,56);k.fill(m,blaze);k.within(m,()=>k.fill(k.disc(cx,376,46,24),leaf));for(let i=0;i<=5;i++)k.beam([cx-66+i*26.4,344],[cx-66+i*26.4,404],8,{c:'#39423e',d:iron,l:sage});k.line(m,ink,6);
  for(const [x,y] of [[cx-470,730],[cx+490,740]])k.at(x,y,1,()=>k.brazier(0,40,1.1,{h:120}));
  k.sparks(cx,220,900,420,50);k.quiet({...hush,y:640,x:830});k.company(cx+150,902,120,{wind:.95});
 },
 // An eye that boils in its own pot.
 crucible(){
  works({y:300,base:700});const cx=1050,cy=400;floor(742);
  k.halo(cx,300,300,{rim:blaze,rays:36});
  for(const u of [-1,1])k.chain([[cx+u*150,-20],[cx+u*236,320]],36);
  k.fire(cx,800,620,330,{n:15,wind:0});
  const pot=k.shape('M'+(cx-262)+' 350C'+(cx-286)+' 560 '+(cx-160)+' 706 '+cx+' 710C'+(cx+160)+' 706 '+(cx+286)+' 560 '+(cx+262)+' 350Z');k.carve(pot,{base:iron,shade:ink,light:'#5a665c',tone:'ball',angle:1.1,gap:7,w:5,lw:7,nick:60});
  k.within(pot,()=>{k.band(k.curve([[cx-290,470],[cx,560],[cx+290,470]],16),44,{motif:'vine',ground:wine});k.band(k.curve([[cx-230,600],[cx,676],[cx+230,600]],16),24,{motif:'bead',ground:wine,step:19});for(let i=-3;i<=3;i++)k.stroke(k.curve([[cx+i*76,380],[cx+i*74,540],[cx+i*36,710]],9),gold,4)});k.line(pot,ink,7);
  // Metal over the lip.
  for(const [x,l,w] of [[-196,170,26],[-120,96,20],[70,130,24],[150,220,30],[214,90,18]])melt([[cx+x,350],[cx+x*.99,350+l*.5],[cx+x*.94,350+l]],w);
  k.fill(k.disc(cx,346,270,74),ink);k.fill(k.disc(cx,344,250,62),blaze);k.fill(k.disc(cx,346,220,48),'#f79a26');
  // The eye and its iron lid.
  const eye=k.disc(cx,284,156,132);k.carve(eye,{base:'#fff0cd',shade:bone,tone:'ball',angle:1,gap:6,w:3,lw:6});
  for(let i=0;i<22;i++){const a=i/22*6.283,p=k.curve([[cx+Math.cos(a)*150,284+Math.sin(a)*126],[cx+Math.cos(a+.1)*118,284+Math.sin(a+.1)*100],[cx+Math.cos(a-.05)*(88+i%3*8),284+Math.sin(a-.05)*(76+i%3*7)]],6);k.cut(p,t=>5*(1-t)+1,red)}
  k.fill(k.disc(cx,290,76),ink);k.fill(k.disc(cx,290,70),blaze);for(let i=0;i<40;i++){const a=i/40*6.283;k.cut([[cx+Math.cos(a)*20,290+Math.sin(a)*20],[cx+Math.cos(a)*44,290+Math.sin(a)*44],[cx+Math.cos(a)*68,290+Math.sin(a)*68]],4.4,i%3?leaf:wine)}
  k.fill(k.disc(cx,290,17,52),ink);k.fill(k.disc(cx-26,262,11,14),'#fff');
  const lid=k.shape('M'+(cx-184)+' 262C'+(cx-170)+' 90 '+(cx+170)+' 90 '+(cx+184)+' 262Q'+cx+' 176 '+(cx-184)+' 262Z');k.plate(lid,{lw:6});k.band(k.curve([[cx-184,260],[cx-90,216],[cx,204],[cx+90,216],[cx+184,260]],12),28,{motif:'bead',ground:red,step:22});k.gilt(k.disc(cx,132,24));k.gilt(k.disc(cx,96,15));
  k.stroke(k.ring(cx,350,266,72,.02,Math.PI-.02,50),ink,34);k.band(k.ring(cx,350,266,72,.0,Math.PI,50),28,{motif:'rose',ground:wine,mark:shine,step:30});
  for(const u of [-1,1]){k.gilt(k.disc(cx+u*272,352,30));k.gilt(k.disc(cx+u*272,352,14))}
  k.sparks(cx,240,1000,460,60);k.quiet({...hush,y:650,x:830});k.company(1430,886,118,{wind:.9});k.brazier(1590,850,1.05);
 },
 // The gantry over the slag river.
 gantry(){
  works({halls:false,stars:16});
  k.halo(1090,250,214,{rim:blaze,rays:34,core:true});
  for(const [x,h,w] of [[150,520,110],[360,430,90],[1430,560,130],[1600,470,110],[640,330,80]])stack(x,760,w,h);
  for(const [x,y,w] of [[150,206,60],[360,296,52],[1430,166,70],[1600,256,58]])k.smoke([[x,y],[x-30,y-90],[x+40,y-190],[x-60,y-300]],w,{color:'#5b4a3c',dark:'#1d1210'});
  floor(700,{hot:.8});melt([[1700,742],[1400,800],[1180,770],[960,860],[760,960]],74);
  // Bridge and trestles.
  const Y=440;for(const x of [560,1010,1490])for(const u of [-1,1])k.beam([x,Y+30],[x+u*76,800],24,{c:'#3a423d',d:iron,l:sage});for(const x of [560,1010,1490])for(const y of [540,640,730])k.beam([x-(y-Y)*.21,y],[x+(y-Y)*.21,y],13,{c:gold,d:bole,l:shine});
  for(const x of [785,1250])for(const [a,b] of [[-220,-20],[220,20]])k.beam([x+a,Y+110],[x+b,Y+14],15,{c:'#3a423d',d:iron,l:sage});
  k.band([[430,Y+22],[1690,Y+22]],52,{motif:'gem',ground:wine,step:44});k.beam([430,Y-14],[1690,Y-14],18);for(let x=450;x<1690;x+=62)k.beam([x,Y-14],[x,Y-66],6);k.beam([430,Y-66],[1690,Y-66],7);k.rivets([[440,Y+50],[1690,Y+50]],36,5);
  // Trolley, hook and a glowing ingot.
  k.gear(1250,Y-100,74,{turn:.2});k.gear(1346,Y-62,40,{teeth:10,spokes:5});k.chain([[1250,Y+40],[1250,Y+176]],30);
  const hook=k.curve([[1250,Y+168],[1252,Y+206],[1282,Y+226],[1278,Y+262],[1240,Y+268],[1222,Y+244]],9);k.cut(hook,t=>27-t*9,ink);k.cut(hook,t=>17-t*7,gold);
  k.glow(1250,Y+318,130,'255,120,30',.5);const ing=k.shape([[1176,Y+290],[1324,Y+290],[1350,Y+350],[1150,Y+350]]);k.carve(ing,{base:'#f79a26',shade:red,light:shine,tone:'down',angle:.1,gap:6,w:4,lw:6});k.stroke([[1184,Y+290],[1244,Y+262]],ink,8);k.stroke([[1316,Y+290],[1262,Y+262]],ink,8);
  // An anvil beetle on the rails.
  k.at(1520,Y-70,1.12,()=>{for(const u of [-1,1])for(let i=0;i<3;i++){const l=k.curve([[u*30,-22],[u*(70+i*22),-60+i*14],[u*(84+i*24),40]],7);k.cut(l,()=>14,ink);k.cut(l,()=>7,gold)}const s=k.shape('M-84 0C-96 -72 -40 -104 0 -104C40 -104 96 -72 84 0Z');k.carve(s,{base:red,shade:wine,light:blaze,tone:'ball',gap:6,w:4,lw:5.4});k.stroke([[0,-104],[0,0]],ink,6);for(const u of [-1,1])k.rosette(u*42,-48,17,leaf,wine);k.plate(k.shape('M-42 6L-30 -40H30L42 6L20 26H-20Z'));for(const u of [-1,1])k.bead(u*16,-12,6,leaf);k.gilt(k.shape('M-54 -104H54L36 -124H-66Z'));});
  k.company(860,Y-14,122,{wind:1});k.sparks(1250,700,560,260,50);k.quiet({...hush,y:640,x:800});
 },
 // Molten gold poured into a mould shaped like a crown.
 casting(){
  works({y:260,base:640});floor(640,{hot:.8});
  k.halo(1130,250,228,{rim:blaze,rays:30});
  k.beam([560,60],[1700,40],34,{c:'#3a423d',d:iron,l:sage});k.rivets([[570,60],[1690,40]],40,6);k.gear(1130,56,66,{turn:.1});k.gear(1240,72,42,{teeth:10,spokes:5});
  for(const x of [1010,1254])k.chain([[x,90],[x,256]],30);
  k.at(1130,320,1,()=>{const s=k.shape('M-190 -96H190L150 120Q0 172 -150 120Z');k.fill(k.disc(0,-96,190,46),ink);k.fill(k.disc(0,-94,172,36),blaze);k.fill(k.disc(0,-92,140,24),leaf);k.carve(s,{base:iron,shade:ink,light:'#5a665c',tone:'round',angle:1.5,gap:7,w:5,lw:7,nick:40});k.band(k.curve([[-188,-84],[0,-40],[188,-84]],14),36,{motif:'vine',ground:wine});k.band(k.curve([[-160,70],[0,112],[160,70]],14),28,{motif:'bead',ground:wine,step:21});k.plate(k.shape([[-190,-96],[-262,-118],[-240,-60],[-182,-40]]));k.at(0,18,1,()=>{k.rosette(0,0,44,leaf,wine,9)})},-.3);
  melt([[882,300],[862,350],[858,470],[860,650],[858,742]],46);k.glow(862,740,220,'255,130,40',.5);
  // The mould, already half full.
  const mx=900,my=768;k.carve(k.shape([[mx-290,my-60],[mx+290,my-60],[mx+350,my+84],[mx-350,my+84]]),{base:'#4b2d1d',shade:ink,light:bole,tone:'down',angle:.08,gap:7,w:4,lw:6,nick:70});
  const cr=k.shape([[mx-190,my+52],[mx-240,my-34],[mx-130,my+4],[mx-92,my-46],[mx-40,my+2],[mx,my-50],[mx+40,my+2],[mx+92,my-46],[mx+130,my+4],[mx+240,my-34],[mx+190,my+52]]);k.line(cr,ink,26);k.line(cr,wine,18);k.fill(cr,blaze);k.within(cr,()=>{k.hatch(cr,{angle:.1,gap:9,w:7,tone:()=>.6,color:'#f79a26'});k.hatch(cr,{angle:-.1,gap:17,w:6,tone:()=>.5,color:shine})});
  melt([[mx+230,my+30],[1290,810],[1420,776],[1700,800]],34);
  k.sparks(870,700,460,220,70);
  k.plate(k.box(1440,520,230,250));k.band([[1430,526],[1680,526]],30,{motif:'gem',ground:wine});const v=k.disc(1556,652,74);k.gilt(v);k.gear(1556,652,60,{teeth:12,spokes:5});k.fill(k.shape('M1548 652A10 10 0 1 1 1564 652L1570 680H1542Z'),ink);
  k.company(1330,724,124,{wind:.9});k.quiet({...hush,y:640,x:800});
 },
 // The forge, one blow from finished.
 forge(){
  works({y:280,base:680});const cx=1060;floor(700);k.halo(cx,300,280,{rim:blaze,rays:40});
  for(const [x,b] of [[520,760],[1600,760]]){const s=k.shape([[x-150,b],[x-150,430],[x-70,330],[x+70,330],[x+150,430],[x+150,b]]);k.carve(s,{base:red,shade:wine,light:blaze,gap:7,w:4,lw:6});k.stones(s,{course:28,long:52,c:ink,w:2.6});const o=k.shape('M'+(x-90)+' '+b+'V560A90 90 0 0 1 '+(x+90)+' 560V'+b+'Z');k.fill(o,ink);k.within(o,()=>k.fire(x,b+6,210,270,{n:8,wind:0}));k.line(o,ink,20);k.line(o,gold,12);k.voussoirs(x,560,96,24,{alt:wine})}
  // Anvil on its block.
  k.carve(k.box(cx-120,700,240,130),{base:bole,shade:umber,light:gold,tone:'round',angle:1.55,gap:7,w:4,lw:6});k.band([[cx-124,734],[cx+124,734]],20,{motif:'bead',ground:iron,step:19});
  const an=k.shape('M'+(cx-330)+' 540Q'+(cx-230)+' 548 '+(cx-170)+' 590Q'+(cx-130)+' 620 '+(cx-100)+' 626Q'+(cx-90)+' 660 '+(cx-140)+' 704H'+(cx+140)+'Q'+(cx+90)+' 660 '+(cx+104)+' 622H'+(cx+220)+'V530H'+(cx-190)+'Q'+(cx-260)+' 526 '+(cx-330)+' 540Z');k.plate(an,{light:'#8a9484',lw:7});k.stroke([[cx-186,533],[cx+216,533]],shine,5);k.band([[cx-96,672],[cx+96,672]],24,{motif:'gem',ground:wine});
  // The blade and the hammer above it.
  k.glow(cx-40,512,210,'255,140,40',.5);const bl=k.shape([[cx-420,506],[cx-350,488],[cx+170,488],[cx+170,528],[cx-350,528]]);k.carve(bl,{base:'#f79a26',shade:red,light:shine,tone:u=>1-u*1.4,angle:.02,gap:6,w:4,lw:5});k.stroke([[cx-380,507],[cx+168,507]],shine,5);k.gilt(k.box(cx+168,462,24,92));k.beam([cx+192,508],[cx+290,508],22);k.gilt(k.disc(cx+306,508,20));
  k.at(cx-10,236,1,()=>{k.beam([40,-10],[430,-150],32);k.rivets([[90,-28],[420,-146]],46,5);const h=k.shape('M-70 -120H70Q92 -110 88 -60V74Q92 116 74 130H-74Q-92 116 -88 74V-60Q-92 -110 -70 -120Z');k.plate(h,{light:'#8a9484',lw:7});k.band([[-90,-76],[90,-76]],26,{motif:'bead',ground:wine,step:20});k.band([[-90,82],[90,82]],26,{motif:'bead',ground:wine,step:20});k.rosette(0,4,46,leaf,wine,9)},-.12);
  k.star(cx-50,470,120,shine,16);k.sparks(cx-50,440,760,340,110);
  for(let i=0;i<18;i++){const a=k.vary(3.3,6.1),r=k.vary(110,360);k.cut([[cx-50+Math.cos(a)*r*.5,480+Math.sin(a)*r*.4],[cx-50+Math.cos(a)*r*.8,480+Math.sin(a)*r*.66],[cx-50+Math.cos(a)*r,480+Math.sin(a)*r*.7]],4,k.pick([leaf,blaze,shine]))}
  k.quiet({...hush,y:640,x:830});k.company(1390,884,122,{wind:.9});
 },
 // Black hills, one cart, and something that lives in the soot.
 coal(){
  works({y:230,base:600,stars:0});k.halo(1080,240,190,{rim:blaze,rays:28,core:true});
  const heap=(x,y,w,h)=>{const top=k.curve([[x-w/2,y],[x-w*.28,y-h*.55],[x-w*.05,y-h],[x+w*.16,y-h*.84],[x+w/2,y]],12),s=k.shape(top);k.fill(s,ink);k.within(s,()=>{for(let i=0;i<w*h/430;i++){const px=x+k.vary(-.5,.5)*w,py=y-k.rnd()*h,r=k.vary(9,24),n=5+Math.floor(k.rnd()*3),a=k.rnd()*6,p=Array.from({length:n},(_,q)=>[px+Math.cos(a+q*6.283/n)*r*k.vary(.75,1.1),py+Math.sin(a+q*6.283/n)*r*k.vary(.6,.95)]);const c=k.shape(p);k.fill(c,k.pick(['#171c1b','#202725','#0e1413']));k.line(c,ink,3.6);k.stroke([p[0],p[1],p[2]],k.pick([gold,bole,'#5a665c','#5a665c']),2);k.stroke([p[0],[px,py],p[3]],'#39423e',1.6)}});k.stroke(top,ink,6);k.stroke(top.map(([a,b])=>[a,b-4]),gold,1.8)};
  heap(480,760,840,330);heap(1520,760,760,440);
  // The wraith: a hood of smoke with two coals in it.
  k.smoke([[1080,740],[1010,600],[1130,470],[1040,330],[1160,200],[1080,40]],250,{color:'#4a4038',dark:'#130d0c',strands:7});
  const hd=k.shape('M1070 330C960 340 930 460 950 560C970 640 1000 690 990 760H1190C1170 690 1200 640 1212 560C1226 450 1180 336 1070 330Z');k.carve(hd,{base:'#1a1413',shade:ink,light:'#6a5746',tone:'round',angle:1.6,gap:7,w:5,lw:6});
  k.fill(k.disc(1078,470,72,86),ink);k.stroke(k.ring(1078,470,76,90),gold,4);k.eyes(1078,466,44,'#ff8a2a');for(const u of [-1,1]){k.glow(1078+u*36,462,56,'255,110,20',.5);k.fill(k.disc(1078+u*36,461,8),shine)}k.cut(k.curve([[1046,516],[1078,502],[1110,516]],8),7,blaze);
  heap(1080,850,980,170);
  for(const u of [-1,1])for(let f=0;f<4;f++){const l=k.curve([[1078+u*110,620],[1078+u*(170+f*24),640+f*10],[1078+u*(176+f*30),726+f*4]],8);k.cut(l,t=>26-t*18,ink);k.cut(l,t=>15-t*13,'#4a4038')}
  floor(836,{hot:.9});for(const y of [872,910]){k.stroke([[700,y],[1700,y-26]],ink,15);k.stroke([[700,y],[1700,y-26]],gold,7)}
  k.at(1450,872,1.1,()=>{k.plate(k.shape([[-120,-130],[120,-130],[86,-20],[-86,-20]]));k.band([[-120,-128],[120,-128]],24,{motif:'gem',ground:wine});k.rosette(0,-74,30,leaf,wine);for(const x of [-52,52])k.gear(x,-6,33,{teeth:10,spokes:5});k.fire(0,-132,190,110,{n:8})});
  k.company(1180,900,124,{wind:.8,lamp:true});k.quiet({...hush,y:650,x:800});k.sparks(1100,560,900,500,50);
 },
 // Looking up the great flue.
 chimney(){
  works({halls:false,stars:26});k.halo(1010,250,226,{rim:blaze,rays:36,core:true});
  for(const [x,h,w] of [[120,420,90],[330,520,110],[560,390,80],[1610,620,150]])stack(x,800,w,h);
  for(const [x,y,w] of [[120,340,46],[330,240,58],[560,370,44]])k.smoke([[x,y],[x+40,y-80],[x-20,y-170],[x+60,y-300]],w,{color:'#5b4a3c',dark:'#1d1210'});
  floor(760,{hot:.8});
  stack(1180,860,300,600);
  k.smoke([[1180,212],[1100,150],[1230,70],[1080,0],[1200,-90]],190,{color:'#6a5746',dark:'#1d1210',strands:7});
  k.eyes(1150,84,40,'#ff8a2a');k.eyes(560,250,18,'#ff8a2a');
  const o=k.shape('M1096 850V744A84 84 0 0 1 1264 744V850Z');k.fill(o,ink);k.within(o,()=>k.fire(1180,858,210,240,{n:9,wind:0}));k.line(o,ink,24);k.line(o,gold,14);k.voussoirs(1180,744,90,30,{alt:wine});
  // A stair that winds about the stack.
  for(let r=0;r<3;r++){const p=k.curve([[1010-r*-9,650-r*170],[1090,694-r*170],[1200,668-r*170],[1350-r*9,566-r*166]],12);k.stroke(p,ink,24);k.stroke(p,umber,15);k.stroke(p.map(([x,y])=>[x,y-5]),gold,4);k.walk(p,25,(x,y)=>k.beam([x,y-4],[x,y-40],4));k.stroke(p.map(([x,y])=>[x,y-40]),ink,8);k.stroke(p.map(([x,y])=>[x,y-40]),leaf,3)}
  k.company(1196,494,96,{wind:1,lamp:true});
  for(let i=0;i<4;i++){const y=250+i*120;k.lantern(1010+i*-2,y,.9)}
  melt([[1700,836],[1500,874],[1350,850],[1180,890],[940,960]],50);k.quiet({...hush,y:650,x:800});k.sparks(1180,420,700,700,70);
 }
};
