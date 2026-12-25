// The Hollow Court: ivory, night blue and a king who is not there.
import * as k from './kit.mjs';
const {W,H,ink,petrol,deep,teal,jade,sage,pale,gold,leaf,shine,bole,umber,red,blaze,wine,ivory,bone,blue,night,iron}=k;
const hush={base:'#041222',low:'#0a2238',high:'#113250'};
const steel='#8fa6a6',dusk='#143a57';
function hall({stars=80,dim=true,y=280,base=640,light=false}={}){
 k.sky({top:'#050f1c',low:'#0b2c48',tint:'#123c5c',stars});
 if(dim)k.dim([-80,130,340,550,760,970,1180,1390,1600,1810],y,base,{w:26,back:'#08213a',color:dusk,cap:steel,shade:night,light});
}
// A chequered floor running to a point behind the subject.
function chequer(cx,y,{n=11,rows=9}={}){
 const at=(u,v)=>{const d=v**1.9;return[cx+u*k.mix(74,250,d),y+(H-y+20)*d]};
 for(let r=0;r<rows;r++)for(let c=-n;c<n;c++){
  const a=at(c,r/rows),b=at(c+1,r/rows),d=at(c+1,(r+1)/rows),e=at(c,(r+1)/rows);if(d[0]<-20||e[0]>W+20)continue;
  const s=k.shape([a,b,d,e]),on=(r+c)%2;k.fill(s,on?'#c9b98a':'#0c2c42');
  k.hatch(s,{angle:on?.1:.05,gap:6,w:2.6,tone:()=>on?.36+Math.abs(c)/n*.4:.5,color:on?bone:night});if(!on)k.hatch(s,{angle:.08,gap:11,w:1.8,tone:()=>.3,color:dusk});k.line(s,ink,2.6);if(on)k.nicks(s,5,umber,8,.1);
 }
 k.stroke([[0,y],[W,y]],ink,6);k.stroke([[0,y+3],[W,y+3]],leaf,2.4);
}
function frame(x,y,w,h,{oval=false,t=30}={}){
 if(oval){k.band(k.ring(x,y,w/2,h/2,0,6.283,80),t,{ground:wine,motif:'rose',mark:shine,step:t*.9});return}
 const p=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2],[x-w/2,y-h/2]];for(let i=0;i<4;i++)k.band([p[i],p[i+1]],t,{ground:wine,motif:'vine'});for(let i=0;i<4;i++){k.gilt(k.disc(...p[i],t*.72));k.rosette(...p[i],t*.42)}
}
function sword(x,y,h,{turn=0,w=h*.075,blade=ivory}={}){k.at(x,y,1,()=>{const s=k.shape([[-w/2,0],[-w*.4,-h*.86],[0,-h],[w*.4,-h*.86],[w/2,0]]);k.carve(s,{base:blade,shade:steel,tone:'right',angle:1.57,gap:4,lw:4});k.stroke([[0,0],[0,-h*.9]],ink,2.4);k.gilt(k.box(-w*1.9,-4,w*3.8,w*.55));k.beam([0,w*.5],[0,w*3],w*.55);k.gilt(k.disc(0,w*3.4,w*.5))},turn)}
export const plates={
 // An empty hood under a crown that floats.
 hollow(){
  hall({stars:70,y:300,base:700});const cx=1060;
  k.halo(cx,330,346,{rim:blue,rays:0});
  for(let i=0;i<14;i++){const a=i/14*6.283+.2;if(Math.sin(a)>.55)continue;sword(cx+Math.cos(a)*372,330+Math.sin(a)*372,150,{turn:a+Math.PI/2,w:19})}
  // Storm about the shoulders.
  for(const [a,b,c] of [[-430,150,-1],[470,120,1]]){let p=[[cx+a,b-150]];for(let i=0;i<7;i++)p.push([p.at(-1)[0]+k.vary(20,60)*-c*(i%2?-.7:1),p.at(-1)[1]+k.vary(40,72)]);k.stroke(p,ink,17);k.stroke(p,gold,10);k.stroke(p,'#fff6cf',4)}
  const robe=k.sym(cx,[[cx,300],[cx+150,340],[cx+300,420],[cx+400,560],[cx+470,720],[cx+560,860],[cx+430,880],[cx,890]]);
  k.carve(robe,{base:'#173d63',shade:night,light:'#4d7c96',tone:(u,v)=>Math.abs(Math.sin(u*19+v*2))*.95-.25,angle:1.7,gap:7,w:5,lw:7});
  k.within(robe,()=>{for(let r=0;r<7;r++)for(let i=-8;i<=8;i++){const x=cx+i*(56+r*9)+(r%2?30:0),y=400+r*74;(i+r)%3?k.star(x,y,13,gold):k.rosette(x,y,17,leaf,night,8)}});
  // Feathered collar.
  k.mirrored(cx,()=>{for(let r=0;r<3;r++)for(let i=0;i<9;i++){const t=i/8,x=cx+30+t*(270+r*24),y=390+r*42+t*t*(120+r*8);const f=k.shape('M'+(x-22)+' '+(y-24)+'Q'+(x-16)+' '+(y+28)+' '+(x+8)+' '+(y+44)+'Q'+(x+26)+' '+(y+18)+' '+(x+22)+' '+(y-24)+'Z');k.carve(f,{base:r%2?night:'#1f4f78',shade:ink,light:'#6d98a8',tone:'down',gap:5,lw:3.2});k.stroke([[x-2,y-14],[x+6,y+30]],gold,1.8)}});
  // The robe hangs open on nothing but weather.
  const open=k.shape([[cx-34,470],[cx+34,470],[cx+104,892],[cx-104,892]]);k.fill(open,'#030a12');k.within(open,()=>{for(let i=0;i<34;i++){k.g.fillStyle=k.pick([leaf,shine,steel]);k.g.beginPath();k.g.arc(cx+k.vary(-90,90),k.vary(480,880),k.vary(1,2.6),0,7);k.g.fill()}k.star(cx,600,46,shine);k.star(cx-30,720,20);k.star(cx+42,790,26)});
  for(const u of [-1,1])k.band(k.curve([[cx+u*38,466],[cx+u*66,660],[cx+u*116,890]],12),40,{motif:'rose',ground:red,mark:shine});
  const hood=k.sym(cx,[[cx,92],[cx+92,108],[cx+150,210],[cx+156,320],[cx+116,430],[cx,474]]);k.carve(hood,{base:'#1f4f78',shade:night,light:'#6d98a8',tone:'ball',angle:1.3,gap:7,w:5,lw:7});
  const face=k.sym(cx,[[cx,150],[cx+66,164],[cx+104,250],[cx+100,340],[cx+66,410],[cx,436]]);k.line(face,ink,34);k.line(face,gold,24);k.line(face,bole,10);k.line(face,shine,3);k.fill(face,'#01060b');k.hatch(face,{angle:.4,gap:13,w:3,tone:(u,v)=>v*.6-.2,color:'#0b2c48'});
  k.mirrored(cx,()=>{const e=k.shape('M'+(cx+20)+' 306Q'+(cx+48)+' 262 '+(cx+84)+' 246Q'+(cx+78)+' 304 '+(cx+20)+' 306Z');k.glow(cx+54,282,60,'205,232,255',.34);k.fill(e,'#f4fbff');k.line(e,steel,2.4)});
  k.stroke([[cx-46,372],[cx-30,356],[cx-14,374],[cx,358],[cx+14,374],[cx+30,356],[cx+46,372]],'#e8f6ff',6);
  k.crown(cx,136,226,{h:112,gems:blue});
  // Chains of office, and the hands that hold them.
  k.mirrored(cx,()=>{k.chain(k.curve([[cx+140,430],[cx+250,560],[cx+300,700],[cx+286,790]],12),36);
   for(let f=0;f<5;f++){const l=k.curve([[cx+350,700],[cx+330-f*30,694+f*7],[cx+292-f*36+20,768],[cx+290-f*37+24,832]],8);k.cut(l,t=>30-t*16,ink);k.cut(l,t=>20-t*13,ivory);for(const q of [8,16])k.carve(k.disc(...l[q],11,10),{base:ivory,shade:bole,lw:3.4,gap:4})}
   const sl=k.shape(k.curve([[cx+300,560],[cx+430,640],[cx+470,760],[cx+392,764],[cx+318,706],[cx+280,640],[cx+300,560]],8));k.carve(sl,{base:'#1f4f78',shade:night,light:'#6d98a8',tone:'down',gap:7,w:4,lw:6});k.band([[cx+316,712],[cx+396,770]],26,{motif:'bead',ground:red,step:18})});
  chequer(cx,846,{rows:4});k.quiet({...hush,y:650,x:790});k.company(cx+4,928,110,{wind:1});
 },
 // Two rows of columns, and the knight who has lost more than his crown.
 colonnade(){
  hall({stars:90,dim:false});const cx=1040;k.halo(cx,300,220,{rim:blue,rays:34});
  chequer(cx,560,{rows:10});
  for(const [d,t,b,w] of [[210,330,592,30],[330,270,640,46],[520,180,716,70],[800,50,850,108]]){k.mirrored(cx,()=>{k.band(k.ring(cx+d+w*1.9,t-w*1.25,w*1.9,w*1.9,Math.PI,Math.PI*2,40),w*.6,{ground:blue,motif:'vine'});k.column(cx+d,t,b,w)})}
  // The knight.
  const K=()=>{
   k.mirrored(0,()=>{const c=k.shape(k.curve([[60,-300],[150,-190],[190,-20],[150,30],[60,16]],9));k.carve(c,{base:red,shade:wine,light:blaze,tone:(u,v)=>Math.abs(Math.sin(u*12))*.8-.1,angle:1.7,gap:6,w:4,lw:5})});
   k.mirrored(0,()=>{k.carve(k.shape([[8,-120],[74,-126],[62,20],[14,20]]),{base:ivory,shade:steel,tone:'round',angle:1.5,gap:5,lw:5});k.gilt(k.disc(40,-56,22));k.carve(k.shape('M6 26V8H66L86 26Z'),{base:ivory,shade:steel,lw:4})});
   const sk=k.sym(0,[[0,-176],[90,-170],[118,-84],[60,-96],[30,-74],[0,-92]]);k.carve(sk,{base:blue,shade:night,light:steel,tone:(u)=>Math.abs(Math.sin(u*14))*.8-.1,angle:1.6,gap:5,lw:5});
   const b=k.sym(0,[[0,-352],[70,-348],[112,-290],[104,-220],[74,-164],[0,-156]]);k.carve(b,{base:ivory,shade:steel,light:'#fff6da',tone:'round',angle:1.4,gap:6,w:4,lw:6,nick:20});k.stroke([[0,-350],[0,-158]],ink,4);k.gilt(k.disc(0,-262,40));k.star(0,-262,38,wine,8);k.star(0,-262,26,shine,8);k.band([[-84,-168],[84,-168]],24,{motif:'bead',ground:wine});
   k.mirrored(0,()=>{for(let i=2;i>=0;i--)k.carve(k.shape(k.curve([[78,-346+i*30],[130,-350+i*30],[166,-306+i*32],[158,-272+i*34],[96,-290+i*30],[78,-346+i*30]],7)),{base:ivory,shade:steel,tone:'down',gap:5,lw:4.6});k.rosette(124,-318,17,leaf,wine);
    const a=k.curve([[140,-256],[160,-210],[126,-176],[60,-172]],8);k.cut(a,t=>54-t*10,ink);k.cut(a,t=>42-t*9,ivory);k.cut(a.map(([x,y])=>[x+8,y+6]),t=>12,steel)});
   // The gorget is empty.
   k.fill(k.disc(0,-354,54,17),ink);k.stroke(k.ring(0,-354,56,18),ink,18);k.stroke(k.ring(0,-354,56,18),gold,11);k.stroke(k.ring(0,-357,56,18),shine,2.6);
   sword(0,-196,-250,{w:-30});k.gilt(k.disc(-14,-178,19));k.gilt(k.disc(16,-168,19));
  };
  k.at(cx,752,1.12,K);k.glow(cx,250,150,'255,226,140',.4);k.crown(cx,282,150,{gems:blue});for(const u of [-1,0,1])k.chain([[cx+u*50,294],[cx+u*50,336]],13);
  k.quiet({...hush,y:640,x:800});k.company(cx+330,900,118,{wind:.8});
 },
 // A strongroom, and a chest that has not eaten.
 treasury(){
  hall({stars:20,y:240,base:620});const cx=1090;
  // Round door behind the hoard.
  k.fill(k.disc(cx,300,300),ink);k.halo(cx,300,290,{rim:blue});k.gear(cx,300,196,{teeth:20,spokes:8,turn:.1});k.rivets(k.ring(cx,300,256,256,0,6.283,60),50,8);k.band(k.ring(cx,300,306,306,0,6.283,90),36,{ground:blue,motif:'gem',mark:shine});
  const heap=(x,y,w,h,n)=>{const top=k.curve([[x-w/2,y],[x-w*.25,y-h*.6],[x,y-h],[x+w*.27,y-h*.62],[x+w/2,y]],12),s=k.shape(top);k.fill(s,bole);k.within(s,()=>{for(let i=0;i<n;i++){const t=i/n,px=x+k.vary(-.5,.5)*w,py=y-h*1.02+t*h*1.1,r=k.vary(10,15);const c=k.disc(px,py,r,r*k.vary(.45,.95));k.fill(c,ink);k.fill(k.disc(px,py-1,r-2.4,(r-2.4)*.72),k.pick([gold,leaf,leaf,gold,shine]));k.stroke(k.ring(px,py-1,r*.5,r*.32),bole,1.8)}});k.stroke(top,ink,6);
   for(let i=0;i<w/44;i++){const u=k.vary(-.42,.42),q=1-Math.abs(u)*2;const px=x+u*w,py=y-h*q*k.vary(.15,.9),r=k.vary(9,17);k.carve(k.shape([[px-r,py],[px-r*.4,py-r*.8],[px+r*.4,py-r*.8],[px+r,py],[px,py+r]]),{base:k.pick([red,blue,jade]),shade:ink,light:ivory,gap:5,lw:3.4})}};
  chequer(cx,620,{rows:8});heap(560,760,560,190,420);heap(1500,790,700,310,760);
  k.crown(1500,500,150,{gems:blue});k.at(1330,600,1,()=>sword(0,0,210,{turn:.5}));k.at(1650,560,1,()=>sword(0,0,200,{turn:-.3}));k.gilt(k.shape('M560 600C528 600 524 552 520 520H640C636 552 632 600 600 600V626H620V640H540V626H560Z'));k.band([[520,526],[640,526]],18,{motif:'bead',ground:red});
  // The chest.
  k.at(1010,820,1.12,()=>{
   const lid=k.shape('M-216 -196C-216 -330 -150 -372 0 -372C150 -372 216 -330 216 -196Z');k.carve(lid,{base:wine,shade:ink,light:red,tone:'ball',angle:.1,gap:7,w:5,lw:7});for(const x of [-150,0,150])k.band(k.curve([[x,-198],[x*.98,-290],[x*.86,-366]],8),30,{motif:'bead',ground:iron,step:18});k.band([[-216,-204],[216,-204]],30,{motif:'gem',ground:iron});
   const mouth=k.shape([[-208,-190],[208,-190],[200,-92],[-200,-92]]);k.fill(mouth,'#1a0605');k.glow(0,-130,190,'236,74,20',.5);const t=k.shape(k.curve([[-70,-110],[-20,-140],[60,-128],[110,-70],[96,20],[60,44],[30,10],[26,-50],[-20,-80],[-70,-110]],8));
   for(let i=0;i<11;i++){const x=-190+i*38;k.carve(k.shape([[x-18,-190],[x+18,-190],[x,-190+k.vary(44,62)]]),{base:'#fff0c8',shade:bone,lw:4,gap:4})}
   const eye=(x,y,r)=>{k.carve(k.disc(x,y,r*1.2,r),{base:'#fff0cd',shade:bone,tone:'ball',lw:4,gap:4});k.fill(k.disc(x,y,r*.62),blue);k.fill(k.disc(x,y,r*.2,r*.5),ink);k.fill(k.disc(x-r*.2,y-r*.25,r*.13),'#fff')};
   const b=k.box(-216,-92,432,130);k.carve(b,{base:wine,shade:ink,light:red,tone:'right',angle:.05,gap:7,w:5,lw:7});for(const x of [-150,150])k.band([[x,-92],[x,38]],30,{motif:'bead',ground:iron,step:18});k.band([[-216,-88],[216,-88]],30,{motif:'gem',ground:iron});k.band([[-216,28],[216,28]],26,{motif:'bead',ground:iron});
   for(let i=0;i<10;i++){const x=-172+i*38;k.carve(k.shape([[x-17,-100],[x+17,-100],[x,-100-k.vary(34,50)]]),{base:'#fff0c8',shade:bone,lw:4,gap:4})}
   k.carve(t,{base:red,shade:wine,light:blaze,tone:'right',gap:6,w:4,lw:5});eye(-86,-292,31);eye(84,-288,37);eye(4,-326,20);
   k.gilt(k.disc(-20,-22,26));k.fill(k.shape('M-26 -26A8 8 0 1 1 -14 -26L-10 -2H-30Z'),ink);
  });
  heap(1010,940,900,72,330);k.quiet({...hush,y:640,x:830});k.company(1420,900,120,{wind:.8});
 },
 // Three high seats with mirrors where the judges should be.
 tribunal(){
  hall({stars:70,y:250,base:640});const cx=1060;k.halo(cx,250,240,{rim:blue,rays:36});
  // The scales hang over all of them.
  const seat=(x,y,s)=>k.at(x,y,s,()=>{
   const back=k.shape([[-120,0],[-120,-330],...k.ring(0,-330,120,150,Math.PI,Math.PI*2,24),[120,-330],[120,0]]);k.carve(back,{base:red,shade:wine,light:blaze,tone:'right',angle:1.5,gap:7,w:4,lw:6});
   k.band([[-120,0],[-120,-330],...k.ring(0,-330,120,150,Math.PI,Math.PI*2,30),[120,-330],[120,0]],28,{ground:blue,motif:'rose',mark:shine,step:27});
   // Robes sitting upright.
   const r=k.sym(0,[[0,-250],[58,-236],[96,-150],[112,-40],[150,60],[0,70]]);k.carve(r,{base:'#1d2b33',shade:ink,light:steel,tone:u=>Math.abs(Math.sin(u*13))*.9-.2,angle:1.65,gap:6,w:4,lw:6});k.band([[0,-232],[0,66]],26,{motif:'gem',ground:wine});
   const m=k.disc(0,-316,64,84);k.fill(m,'#9fc0c4');k.hatch(m,{angle:.8,gap:9,w:5,tone:(u,v)=>noiseBand(u+v),color:'#e9f4ea'});k.hatch(m,{angle:.8,gap:8,w:4,tone:(u,v)=>u+v-1.1,color:blue});k.stroke([[-22,-372],[2,-330],[-16,-306],[14,-258]],ink,2.6);k.stroke([[2,-330],[36,-340]],ink,2);
   k.band(k.ring(0,-316,68,88,0,6.283,60),19,{ground:wine,motif:'bead',step:15});k.crown(0,-398,84,{h:44,gems:blue});
   for(const u of [-1,1]){k.carve(k.box(u*150-24,-80,48,150),{base:ivory,shade:bone,lw:5,nick:12});k.gilt(k.disc(u*150,-92,30));k.star(u*150,-92,24,wine,8)}
  });
  k.wall(420,700,1300,200,{base:sage,shade:night,course:30,long:90});
  seat(cx-330,690,.86);seat(cx+330,690,.86);
  k.wall(cx-210,640,420,260,{base:ivory,shade:bone,course:32,long:80});k.band([[cx-216,646],[cx+216,646]],32,{ground:blue,motif:'vine'});seat(cx,622,1.06);
  k.band([[420,716],[cx-214,716]],32,{ground:blue,motif:'vine'});k.band([[cx+214,716],[1690,716]],32,{ground:blue,motif:'vine'});
  for(const x of [560,1540])k.brazier(x,712,.86);
  // Scales on the front of the bench: a crown against a heart.
  k.at(cx,872,.92,()=>{k.beam([0,20],[0,-160],16);k.beam([-170,-130],[170,-160],14);k.gilt(k.disc(0,-166,20));for(const [x,y,f] of [[-170,-130,()=>k.crown(0,-10,60,{gems:blue})],[170,-160,()=>k.carve(k.shape('M0 -4C-34 -30 -28 -62 -8 -56Q0 -52 0 -44Q0 -52 8 -56C28 -62 34 -30 0 -4Z'),{base:red,shade:wine,light:blaze,gap:4,lw:3.6})]]){k.g.save();k.g.translate(x,y+94);k.stroke([[-44,0],[0,-92],[44,0]],ink,5);k.stroke([[-44,0],[0,-92],[44,0]],leaf,2.2);f();k.gilt(k.shape('M-54 -4H54Q44 26 0 28Q-44 26 -54 -4Z'));k.g.restore()}});
  chequer(cx,886,{rows:3});k.quiet({...hush,y:640,x:800});k.company(1440,924,112,{wind:.7});
 },
 // The carpet leads to the throne, and the throne is awake.
 throne(){
  hall({stars:60,y:230,base:560});const cx=1050;k.halo(cx,270,330,{rim:red,rays:40});
  chequer(cx,600,{rows:9});
  // Throne.
  const back=k.sym(cx,[[cx,40],[cx+60,84],[cx+150,120],[cx+200,210],[cx+196,420],[cx+190,640],[cx,644]]);k.carve(back,{base:red,shade:wine,light:blaze,tone:'round',angle:1.55,gap:7,w:5,lw:7});
  k.within(back,()=>{for(let r=0;r<8;r++)for(let i=-3;i<=3;i++)k.rosette(cx+i*62+(r%2?31:0),130+r*70,15,gold,wine,8)});
  const edge=k.curve([[cx,40],[cx+60,84],[cx+150,120],[cx+200,210],[cx+196,420],[cx+190,640]],12);k.mirrored(cx,()=>{k.band(edge,40,{ground:blue,motif:'rose',mark:shine});for(let i=0;i<5;i++){const a=-1.45+i*.36,x=cx+Math.cos(a)*230,y=200+Math.sin(a)*150;k.at(x,y,1,()=>k.gilt(k.shape([[-15,8],[0,-92],[15,8]])),a+1.57)}});
  k.gilt(k.disc(cx,52,38));k.star(cx,52,36,wine,8);k.star(cx,52,24,shine,8);
  // The great eye.
  const lids=k.shape('M'+(cx-168)+' 292Q'+(cx-80)+' 176 '+cx+' 176Q'+(cx+80)+' 176 '+(cx+168)+' 292Q'+(cx+80)+' 396 '+cx+' 396Q'+(cx-80)+' 396 '+(cx-168)+' 292Z');k.line(lids,ink,32);k.line(lids,gold,21);k.line(lids,shine,4);k.carve(lids,{base:'#fff0cd',shade:bone,tone:'ball',gap:6,w:3,lw:6});
  k.within(lids,()=>{for(let i=0;i<20;i++){const u=i%2?1:-1,y=236+i*6;k.cut(k.curve([[cx+u*170,y],[cx+u*125,y+k.vary(-9,9)],[cx+u*k.vary(80,104),y+k.vary(-13,13)]],7),t=>4.6*(1-t)+1,red)}k.fill(k.disc(cx,286,80),ink);k.fill(k.disc(cx,286,73),leaf);for(let i=0;i<44;i++){const a=i/44*6.283;k.cut([[cx+Math.cos(a)*18,286+Math.sin(a)*18],[cx+Math.cos(a)*46,286+Math.sin(a)*46],[cx+Math.cos(a)*71,286+Math.sin(a)*71]],4.4,i%3?gold:bole)}k.fill(k.disc(cx,286,16,60),ink);k.fill(k.disc(cx-28,256,11,14),'#fff')});
  k.mirrored(cx,()=>{for(const [x,y,r] of [[96,440,20],[54,500,14],[130,520,16]]){k.carve(k.disc(cx+x,y,r*1.35,r),{base:'#fff0cd',shade:bone,lw:5,gap:4});k.fill(k.disc(cx+x,y,r*.6),leaf);k.fill(k.disc(cx+x,y,r*.18,r*.55),ink)}});
  // Arms and seat.
  k.mirrored(cx,()=>{k.carve(k.shape(k.curve([[cx+150,470],[cx+262,462],[cx+296,510],[cx+286,690],[cx+176,690],[cx+150,470]],8)),{base:red,shade:wine,light:blaze,tone:'right',gap:7,w:4,lw:6});k.gilt(k.disc(cx+262,500,38));k.star(cx+262,500,32,wine,8);k.skull(cx+206,452,66);for(let i=0;i<4;i++)k.carve(k.shape([[cx+196+i*24,682],[cx+216+i*24,682],[cx+204+i*24,722]]),{base:ivory,shade:bone,lw:4,gap:4})});
  const seat=k.sym(cx,[[cx,556],[cx+150,560],[cx+186,604],[cx+180,668],[cx,680]]);k.carve(seat,{base:red,shade:wine,light:blaze,tone:'down',angle:.1,gap:7,w:5,lw:6});k.band([[cx-184,670],[cx+184,670]],34,{ground:blue,motif:'vine'});
  // Steps and carpet.
  for(let i=0;i<4;i++){const w=330+i*66,y=700+i*36;k.carve(k.box(cx-w,y,w*2,37),{base:i%2?'#c9b98a':ivory,shade:bone,tone:'right',angle:.04,gap:7,lw:4.4,nick:50});k.stroke([[cx-w,y+2],[cx+w,y+2]],leaf,3)}
  const cp=k.shape([[cx-92,692],[cx+92,692],[cx+250,H+6],[cx-250,H+6]]);k.carve(cp,{base:red,shade:wine,light:blaze,tone:(u,v)=>.12+Math.abs(Math.sin(v*21))*.5,angle:.03,gap:7,w:4,lw:5});for(const u of [-1,1])k.band([[cx+u*82,692],[cx+u*228,H+6]],24,{motif:'bead',ground:blue,step:20});
  for(const [d,y,s] of [[400,690,.86],[520,800,1.12]])k.mirrored(cx,()=>k.brazier(cx+d,y,s));
  k.quiet({...hush,y:640,x:780});k.company(cx,908,120,{wind:1});
 },
 // Portraits of the same absent king, all the way down.
 gallery(){
  hall({stars:14,dim:false});k.wall(-10,-10,W+20,730,{base:'#143a57',shade:night,course:40,long:110,joint:ink});k.hatch(k.box(0,0,W,730),{angle:1.57,gap:26,w:3,tone:()=>.4,color:gold});
  k.band([[0,712],[W,712]],44,{ground:wine,motif:'vine'});k.band([[0,20],[W,20]],36,{ground:wine,motif:'gem'});
  const king=(w,h,{eyes=false,bust=red,c=gold}={})=>{
   const s=k.box(-w/2,-h/2,w,h);k.fill(s,petrol);k.hatch(s,{angle:.6,gap:9,w:4,tone:(u,v)=>.6-v*.4,color:deep});
   k.within(s,()=>{const r=w*.36;k.halo(0,-h*.1,r,{rim:blue});const b=k.sym(0,[[0,h*.06],[w*.16,h*.1],[w*.4,h*.2],[w*.5,h*.52],[0,h*.54]]);k.carve(b,{base:bust,shade:bust===red?wine:night,light:bust===red?blaze:steel,tone:u=>Math.abs(Math.sin(u*11))*.8-.15,angle:1.6,gap:6,w:4,lw:5});k.band(k.curve([[-w*.3,h*.16],[0,h*.3],[w*.3,h*.16]],10),w*.075,{motif:'bead',ground:deep});
    const f=k.sym(0,[[0,-h*.3],[w*.14,-h*.27],[w*.19,-h*.12],[w*.13,h*.03],[0,h*.09]]);k.fill(f,ink);k.line(f,gold,5);if(eyes)k.eyes(0,-h*.11,w*.09,'#f4fbff');k.crown(0,-h*.24,w*.34,{gems:blue})});
   k.line(s,ink,5)};
  for(const [x,y,w,h,o] of [[250,250,200,270,{bust:blue}],[560,300,240,330,{}],[1500,270,230,310,{bust:blue}]]){k.stroke([[x-w*.3,y-h/2],[x,40],[x+w*.3,y-h/2]],leaf,3);k.at(x,y,1,()=>king(w,h,o));frame(x,y,w+22,h+22,{t:30})}
  const cx=1040;k.stroke([[cx-120,120],[cx,40],[cx+120,120]],leaf,5);k.at(cx,376,1,()=>king(400,520,{eyes:true}));frame(cx,376,430,550,{t:46});
  // One hand has come through the canvas.
  for(let f=0;f<5;f++){const l=k.curve([[cx+70,560],[cx+46+f*20,600+Math.abs(f-2)*4],[cx+34+f*26,650],[cx+36+f*26,702-(f%4?0:14)]],8);k.cut(l,t=>27-t*13,ink);k.cut(l,t=>18-t*11,ivory);for(const q of [8,16])k.carve(k.disc(...l[q],10,9),{base:ivory,shade:bole,lw:3,gap:4})}
  k.band([[cx+40,556],[cx+126,556]],26,{motif:'bead',ground:wine,step:17});
  chequer(cx,734,{rows:6});for(const x of [790,1300])k.at(x,770,1,()=>{k.beam([0,0],[0,-150],11);k.gilt(k.shape([[-44,-154],[44,-154],[26,-130],[-26,-130]]));k.candles(0,-154,3,{w:14,h:58,spread:27,wax:ivory});k.gilt(k.box(-32,-4,64,14))});
  k.quiet({...hush,y:640,x:830});k.company(1500,884,126,{wind:.6,lamp:true});
 },
 // The door that ushers you in.
 antechamber(){
  hall({stars:40,y:250,base:680});const cx=1050;chequer(cx,740,{rows:6});
  k.arcade([330,640],320,760,{w:58,ground:blue,wet:false});k.arcade([1460,1770],320,760,{w:58,ground:blue,wet:false});k.halo(cx,210,300,{rim:blue,rays:40});
  const o=k.shape([[cx-230,770],[cx-230,300],...k.ring(cx,300,230,250,Math.PI,Math.PI*2,40),[cx+230,300],[cx+230,770]]);
  k.fill(o,ink);const d=k.shape([[cx-190,766],[cx-190,304],...k.ring(cx,304,190,206,Math.PI,Math.PI*2,40),[cx+190,304],[cx+190,766]]);k.carve(d,{base:'#173d63',shade:night,light:'#4d7c96',tone:'right',angle:1.56,gap:7,w:5,lw:6});k.within(d,()=>{for(const x of [-95,0,95])k.stroke([[cx+x,80],[cx+x,770]],ink,5);for(const y of [420,560,700])for(const x of [-142,-48,48,142]){k.stroke([...k.ring(cx+x,y-10,34,46,0,6.283,30)],gold,4);k.rosette(cx+x,y-10,18,leaf,night,8)}});
  k.voussoirs(cx,300,236,40,{ry:1.07,alt:blue});k.band([[cx-212,772],[cx-212,300],...k.ring(cx,300,212,230,Math.PI,Math.PI*2,50),[cx+212,300],[cx+212,772]],40,{ground:wine,motif:'rose',mark:shine});
  // Knocker: a lion with a face that is nearly a man's.
  k.blazeRing(cx,262,54,62,18,{w:34});for(let i=0;i<14;i++){const a=i/14*6.283;k.gilt(k.disc(cx+Math.cos(a)*76,262+Math.sin(a)*80,20))}
  const f=k.sym(cx,[[cx,186],[cx+52,200],[cx+66,262],[cx+48,318],[cx,340]]);k.gilt(f,{lw:5});k.mirrored(cx,()=>{const e=k.shape('M'+(cx+12)+' 256Q'+(cx+30)+' 236 '+(cx+48)+' 246Q'+(cx+34)+' 264 '+(cx+12)+' 256Z');k.fill(e,'#e8f6ff');k.line(e,ink,4);k.cut(k.curve([[cx+8,238],[cx+30,222],[cx+54,232]],7),7,bole);k.cut(k.curve([[cx+4,296],[cx+20,290],[cx+36,304]],7),5,bole)});k.carve(k.shape([[cx-6,250],[cx+6,250],[cx+13,286],[cx-13,286]]),{base:leaf,shade:bole,lw:3.4,gap:4});
  k.stroke(k.ring(cx,364,56,60,-.3,3.44,40),ink,30);k.stroke(k.ring(cx,364,56,60,-.3,3.44,40),gold,20);k.stroke(k.ring(cx-3,361,56,60,-.1,3.2,40),shine,5);
  // His arms grow out of the frame and carry the lights.
  k.mirrored(cx,()=>{const l=k.curve([[cx+216,430],[cx+300,440],[cx+350,540],[cx+330,610]],12);k.cut(l,t=>52-t*20,ink);k.cut(l,t=>40-t*18,'#1d2b33');k.cut(l.map(([x,y])=>[x+6,y-6]),t=>8,steel);k.band([[cx+316,586],[cx+350,592]],26,{motif:'bead',ground:wine,step:14});k.gilt(k.shape([[cx+264,650],[cx+404,650],[cx+376,676],[cx+292,676]]));for(let i=0;i<4;i++){const q=k.curve([[cx+330,606],[cx+296+i*24,622],[cx+288+i*30,668]],7);k.cut(q,t=>15-t*7,ink);k.cut(q,t=>9-t*5,ivory)}k.candles(cx+338,650,3,{w:17,h:84,spread:40,wax:ivory,cold:true})});
  k.crown(cx,72,130,{gems:blue});k.quiet({...hush,y:650,x:790});k.company(cx+10,888,124,{wind:.6,lamp:true});
 },
 // The dome stands open, and the stars are being counted.
 observatory(){
  k.sky({top:'#050f1c',low:'#0b2c48',tint:'#123c5c',stars:120,dust:420});const cx=1100;
  // Constellations: a crown and a scythe.
  const link=(p)=>{k.stroke(p,steel,2);p.forEach(([x,y],i)=>k.star(x,y,i%2?17:25,shine))};link([[210,210],[250,110],[330,180],[400,80],[470,170],[550,96],[590,206],[210,210]]);link([[700,70],[760,190],[730,300],[640,350]]);
  k.halo(1290,196,150,{rim:blue,rays:30,core:true});
  // Ribs of the open dome.
  for(const [r,c] of [[640,ivory],[560,steel]]){k.band(k.ring(cx,720,r,r*.98,Math.PI,Math.PI*1.36,40),38,{ground:blue,motif:'vine'});k.band(k.ring(cx,720,r,r*.98,Math.PI*1.7,Math.PI*2,40),38,{ground:blue,motif:'vine'})}
  k.wall(cx-690,690,1400,110,{base:ivory,shade:bone,course:28,long:80});k.band([[cx-690,694],[cx+700,694]],34,{ground:wine,motif:'rose',mark:shine});chequer(cx,800,{rows:4});
  // The telescope.
  k.beam([cx+30,560],[cx-80,800],26);k.beam([cx+30,560],[cx+140,800],26);k.beam([cx+30,560],[cx+30,800],22);
  k.at(cx+20,530,1,()=>{
   k.gilt(k.shape([[-300,-34],[-90,-50],[-90,50],[-300,34]]),{tone:(u,v)=>v*1.3-.2,angle:.02});k.carve(k.shape([[-96,-66],[140,-84],[140,84],[-96,66]]),{base:blue,shade:night,light:steel,tone:(u,v)=>v*1.2-.2,angle:.03,gap:7,w:5,lw:6});k.gilt(k.shape([[134,-104],[390,-124],[390,124],[134,104]]),{tone:(u,v)=>v*1.3-.2,angle:.02});
   for(const [x,h] of [[-300,44],[-94,70],[136,108]])k.band([[x,-h],[x,h]],26,{ground:wine,motif:'bead',step:19});for(let i=-2;i<3;i++)k.star(24,i*30,13,leaf);
   k.fill(k.disc(392,0,42,132),ink);k.stroke(k.ring(392,0,42,130),gold,15);k.fill(k.disc(394,0,30,112),'#7fb0c4');k.hatch(k.disc(394,0,30,112),{angle:1.2,gap:8,w:4,tone:(u,v)=>.8-v*1.2,color:'#eef8ee'});k.star(396,-40,40,'#fff');k.gilt(k.shape([[-300,-18],[-352,-26],[-352,26],[-300,18]]));k.gilt(k.disc(20,0,30));k.rosette(20,0,20);
  },-.5);
  // An armillary sphere.
  k.at(620,650,1,()=>{for(const [rx,ry,t] of [[104,104,0],[104,32,.4],[104,40,-.7],[34,104,.2]])k.at(0,-70,1,()=>{k.stroke(k.ring(0,0,rx,ry),ink,15);k.stroke(k.ring(0,0,rx,ry),gold,9);k.stroke(k.ring(-1,-2,rx,ry),shine,2)},t);k.gilt(k.disc(0,-70,26));k.beam([0,36],[0,130],13);k.gilt(k.shape([[-50,142],[50,142],[26,118],[-26,118]]))});
  k.quiet({...hush,y:660,x:800});k.company(1430,900,122,{wind:.8});
 }
};
const noiseBand=q=>Math.sin(q*9)*.6+.1;
